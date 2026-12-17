import type { TextTemplate } from "./texts";
import classicsMetadata from "./classicsMetadata.json";

export interface CatalogueOrigin {
  id: string;
  label: string;
  kind: "country" | "culture" | "region";
  basis: string;
  sourceUrl: string;
}
export interface CatalogueMetadata {
  author: string;
  labels: string[];
  origin?: CatalogueOrigin;
}

const traditions: Record<
  string,
  { id: string; label: string; kind: CatalogueOrigin["kind"] }
> = {
  "Ghanaian folktale": { id: "ghana", label: "Ghana", kind: "country" },
  "Mozambican folktale": {
    id: "mozambique",
    label: "Mozambique",
    kind: "country",
  },
  "South African Folktale": {
    id: "south-africa",
    label: "South Africa",
    kind: "country",
  },
  "South African traditional": {
    id: "south-africa",
    label: "South Africa",
    kind: "country",
  },
  "Ugandan folktale": { id: "uganda", label: "Uganda", kind: "country" },
  "Indian Folktale": { id: "india", label: "India", kind: "country" },
  "Southern African Folktale": {
    id: "southern-africa",
    label: "Southern Africa (region)",
    kind: "region",
  },
  "Zulu folktale": { id: "zulu", label: "Zulu tradition", kind: "culture" },
  "Traditional San story": {
    id: "san",
    label: "San tradition",
    kind: "culture",
  },
};

/** Editorial annotations stay separate from reproducible source imports and narration input. */
export function catalogueMetadata(text: TextTemplate): CatalogueMetadata {
  if (text.id.startsWith("classic-famous-")) {
    const origin = text.author === "Hans Christian Andersen" ? ["danish-literature", "Danish literary tradition"] : text.author === "Charles Perrault" ? ["french-literature", "French literary tradition"] : ["german-literature", "German literary tradition"];
    return { author: text.author, labels: ["Classics", "European classics", "Fairy tales"], origin: { id: origin[0], label: origin[1], kind: "culture", basis: "Literary source tradition credited by this edition; not the English translator's nationality or the story setting.", sourceUrl: text.source!.url } };
  }
  if (text.id.startsWith("classic-grimm-shixie-")) return {
    author: "Brothers Grimm",
    labels: ["Classics", "European classics", "Fairy tales", "Classical Chinese", "Historical translations"],
    origin: {
      id: "german-literature", label: "German literary tradition", kind: "culture",
      basis: "A Grimm tale in a separately credited historical Chinese edition; this is the original literary tradition, not the translation language or story setting.",
      sourceUrl: text.source!.url,
    },
  };
  if (text.id.startsWith("classic-russian-")) {
    const grimm = text.author === "Brothers Grimm";
    return {
      author: text.author,
      labels: ["Classics", "European classics", ...(grimm ? ["Fairy tales"] : ["Russian classics"]), ...(text.category === "fable" ? ["Folklore"] : [])],
      origin: {
        id: grimm ? "german-literature" : "russian-literature",
        label: grimm ? "German literary tradition" : "Russian literary tradition",
        kind: "culture",
        basis: grimm ? "A German Grimm tale in a separately credited Russian translation; translation language does not determine origin." : "Russian source-author literary tradition, not the language of this edition or story setting.",
        sourceUrl: text.source!.url,
      },
    };
  }
  if (text.id.startsWith("aesop-linshu-"))
    return {
      author: "Aesop",
      labels: [
        "Classics",
        "Folklore",
        "Classical Chinese",
        "Historical translations",
      ],
      origin: {
        id: "greek-tradition",
        label: "Greek tradition (ancient)",
        kind: "culture",
        basis:
          "The historical Chinese edition attributes these fables to Aesop. This identifies the credited tradition, not the location or language of this translation.",
        sourceUrl: text.source!.url,
      },
    };
  const classic = (
    classicsMetadata as Record<
      string,
      { labels: string[]; origin: CatalogueOrigin }
    >
  )[text.id];
  if (classic) return { author: text.author, ...classic };
  const aesop = text.id.startsWith("aesop-") || text.id === "tortoise-hare";
  const author = aesop ? "Aesop" : text.author;
  const labels: string[] = [];
  let origin: CatalogueOrigin | undefined;
  if (aesop) {
    labels.push("Classics", "European classics", "Folklore");
    origin = {
      id: "greek-tradition",
      label: "Greek tradition (ancient)",
      kind: "culture",
      basis:
        "Aesopic Greek fable tradition, as classified by the source collection; not a claim about a modern country or each tale’s earliest invention.",
      sourceUrl: "https://www.gutenberg.org/ebooks/21",
    };
  }
  if (text.id.startsWith("asp-")) labels.push("African Storybook");
  if (
    /folktale|traditional|folklore/i.test(text.author) &&
    !labels.includes("Folklore")
  )
    labels.push("Folklore");
  if (text.category === "proverb") labels.push("Sayings");
  const tradition = traditions[text.author];
  if (tradition && text.source)
    origin = {
      ...tradition,
      basis: `The original source credits this work as “${text.author}”. This identifies its attributed tradition, not the translator’s location or the story’s setting.`,
      sourceUrl: text.translationCredits?.en?.url ?? text.source.url,
    };
  if (text.id === "road-not-taken") {
    labels.push("Classics");
    origin = {
      id: "united-states",
      label: "United States (publication)",
      kind: "country",
      basis:
        "Published in the American poetry collection Mountain Interval, issued by Henry Holt in New York. This is publication provenance, not a claim about where the poem was written.",
      sourceUrl: "https://www.gutenberg.org/ebooks/29345",
    };
  }
  return { author, labels, origin };
}
