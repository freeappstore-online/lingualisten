// Reproduce complete short works from pinned, source-owned public-domain editions.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { sourceListeningGroups } from "./source-listening-groups.mjs";
import { createRequire } from "node:module";
const require = createRequire(new URL("../web/package.json", import.meta.url));
const { Window } = await import(require.resolve("happy-dom"));
const root = new URL("../", import.meta.url);
const sources = [
  {
    id: 269,
    key: "saki",
    author: "Saki",
    collection: "Beasts and Super-Beasts",
    expected: 36,
    selector: "h2",
    skip: ["AUTHOR’S NOTE"],
    editionYear: 1914,
    editionLabel: "John Lane, The Bodley Head, 1914",
    origin: ["british-literature", "British literary tradition"],
    region: "British classics",
  },
  {
    id: 902,
    key: "wilde",
    author: "Oscar Wilde",
    collection: "The Happy Prince, and Other Tales",
    expected: 5,
    selector: "h2",
    skip: ["Contents."],
    editionYear: 1910,
    editionLabel:
      "David Nutt, seventh impression, 1910 (collection first edition 1888)",
    origin: ["united-kingdom-publication", "United Kingdom (publication)"],
    region: "European classics",
  },
  {
    id: 5314,
    key: "grimm",
    author: "Brothers Grimm",
    translator: "Margaret Hunt",
    collection: "Household Tales by Brothers Grimm",
    expected: 211,
    selector: "h3",
    editionYear: 1884,
    editionLabel: "Margaret Hunt English translation, 1884",
    editionEvidence: "https://donum.uliege.be/handle/2268.1/14587",
    origin: ["german-literature", "German literary tradition"],
    region: "European classics",
  },
  {
    id: 27000,
    key: "andersen",
    author: "Hans Christian Andersen",
    translator: "H. W. Dulcken",
    collection: "What the Moon Saw: and Other Tales",
    expected: 45,
    selector: "h2",
    editionYear: 1866,
    editionLabel: "George Routledge and Sons, H. W. Dulcken translation, 1866",
    origin: ["danish-literature", "Danish literary tradition"],
    region: "European classics",
  },
];
const clean = (text) => text.replace(/\s+/gu, " ").trim();
const titleCase = (title) =>
  title === title.toUpperCase()
    ? title
        .toLowerCase()
        .replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase())
        .replace(/\b(And|The|Of|In|On|A|To|Or|With)\b/g, (m, word, offset) =>
          offset > title.search(/\p{L}/u) ? m.toLowerCase() : m,
        )
    : title;
const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
const stories = [];
const provenance = [];
const metadata = {};
function sentences(content) {
  const result = [];
  for (const { segment } of segmenter.segment(content)) {
    const text = segment.trim();
    if (!text) continue;
    if (
      result.length &&
      /\b(?:Mr|Mrs|Ms|Dr|St|Prof|Rev|Capt|Col|Gen)\.$/u.test(result.at(-1))
    )
      result[result.length - 1] += " " + text;
    else result.push(text);
  }
  return result;
}
for (const source of sources) {
  const file = `scripts/sources/classics-pg${source.id}.html`;
  const bytes = await readFile(new URL(file, root));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const window = new Window();
  const doc = window.document;
  doc.write(bytes.toString("utf8"));
  doc
    .querySelectorAll(
      "header,footer,.pg-boilerplate,.pg-end-separator,.pagenum,.figcenter,.footnotes,.footnote,.fnanchor,script,style",
    )
    .forEach((n) => n.remove());
  const headings = [...doc.querySelectorAll(source.selector)].filter((n) =>
    source.key === "grimm"
      ? n.querySelector('a[id^="chap"]') &&
        /^(?:\d+\*?\s|Legend \d+\s)/.test(clean(n.textContent))
      : source.key === "andersen"
        ? !!n.querySelector("a[id]")
        : !source.skip.includes(clean(n.textContent)),
  );
  if (headings.length !== source.expected)
    throw new Error(
      `Expected ${source.expected} ${source.key} tales, found ${headings.length}: ${headings.map((n) => clean(n.textContent))}`,
    );
  const narratives = new Map(headings.map((heading) => [heading, []]));
  const headingSet = new Set(headings);
  let activeHeading;
  const append = (text) => {
    if (activeHeading) narratives.get(activeHeading).push(text);
  };
  function visit(node) {
    if (headingSet.has(node)) {
      activeHeading = node;
      return;
    }
    if (node.nodeType === 3) {
      append(node.textContent);
      return;
    }
    const block = /^(P|DIV|BLOCKQUOTE|PRE|H[1-6]|LI|BR|HR)$/.test(
      node.tagName ?? "",
    );
    if (block) append("\n");
    for (const child of node.childNodes) visit(child);
    if (block) append("\n");
  }
  visit(doc.body);
  const excluded = [];
  let included = 0;
  for (const [index, heading] of headings.entries()) {
    const title = titleCase(
      clean(heading.textContent)
        .replace(/^(?:Legend )?\d+\*?\s+/, "")
        .replace(/\.$/, ""),
    );
    const next = headings[index + 1];
    // A single ordered traversal retains narrative text outside paragraphs,
    // including songs and internal headings, without duplicating descendants.
    const content = clean(narratives.get(heading).join(""));
    const words = content.split(/\s+/u).length;
    if (words < 10) throw new Error(`Incomplete ${source.key} ${title}`);
    if (
      source.key === "grimm" &&
      /^(The Jew Among Thorns|The Good Bargain)$/.test(title)
    ) {
      excluded.push({
        title,
        words,
        reason:
          "Omitted from this learning selection because of antisemitic stereotypes.",
      });
      continue;
    }
    if (words > 3000) {
      excluded.push({
        title,
        words,
        reason:
          "Complete work exceeds the 3,000-word short-reading limit; not excerpted.",
      });
      continue;
    }
    const digest = createHash("sha256").update(content).digest("hex");
    const slug = title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id = `classic-${source.key}-${slug}-${digest.slice(0, 8)}`;
    const url = `https://www.gutenberg.org/ebooks/${source.id}`;
    const anchor =
      heading.querySelector("a[id]")?.id ??
      heading.previousElementSibling?.querySelector("a[id]")?.id;
    const textUrl = `https://www.gutenberg.org/cache/epub/${source.id}/pg${source.id}-images.html${anchor ? "#" + anchor : ""}`;
    stories.push({
      id,
      title,
      author: source.author,
      category: "story",
      publication: {
        ...(source.editionYear ? { editionYear: source.editionYear } : {}),
        editionLabel: source.editionLabel,
        sourceUrl: source.editionEvidence ?? url,
      },
      translations: { en: id === "classic-grimm-little-red-cap-6fd57228" ? (() => {
        const paragraphs = [...heading.closest(".chapter").querySelectorAll("p")].map(p => clean(p.textContent));
        const result = [];
        for (const paragraph of paragraphs) {
          if (/^(?:\*\s*)+$/u.test(paragraph)) result.push(paragraph);
          else if (result.length && /^(?:\*\s*)+$/u.test(result.at(-1))) result[result.length - 1] += " " + paragraph;
          else result.push(paragraph);
        }
        if (result.join(" ") !== content) throw new Error("Red-Cap paragraph source drift");
        return result;
      })() : sourceListeningGroups(id, sentences(content)) },
      translationCredits: {
        en: {
          title,
          author: source.author,
          ...(source.translator ? { translator: source.translator } : {}),
          url: textUrl,
          license: "Public domain",
          licenseUrl: "https://www.gutenberg.org/policy/license.html",
        },
      },
      source: {
        name: source.collection,
        url,
        license: "Public domain",
        licenseUrl: "https://www.gutenberg.org/policy/license.html",
        note: `Complete standalone tale from the credited collection, not an excerpt or a serialized book chapter. Paragraph whitespace normalized; page numbers, illustration captions and footnote markers omitted; story wording retained.`,
      },
    });
    metadata[id] = {
      labels: [
        "Classics",
        source.region,
        ...(source.key === "saki" ? ["European classics"] : []),
        ...(source.key === "grimm" || source.key === "andersen"
          ? ["Fairy tales"]
          : []),
      ],
      origin: {
        id: source.origin[0],
        label: source.origin[1],
        kind: source.key === "wilde" ? "country" : "culture",
        basis:
          source.key === "wilde"
            ? "The imported edition was published by David Nutt in London in 1910, as stated on its title page. This is publication provenance, not a claim about the author’s nationality or where each tale was composed."
            : `The source classifies ${source.author} in this literary tradition; this is not a claim about the language of this translation, birthplace or story setting.`,
        sourceUrl: url,
      },
    };
    included++;
  }
  provenance.push({
    id: source.id,
    author: source.author,
    collection: source.collection,
    snapshot: file,
    download: `https://www.gutenberg.org/cache/epub/${source.id}/pg${source.id}-images.html`,
    sourceUrl: `https://www.gutenberg.org/ebooks/${source.id}`,
    sha256,
    sourceWorks: headings.length,
    included,
    excluded,
  });
  window.happyDOM.abort();
  console.log(
    `${source.author}: ${included} complete tales, ${excluded.length} excluded by selection`,
  );
}
await writeFile(
  new URL("web/src/data/classics.json", root),
  JSON.stringify(stories, null, 2) + "\n",
);
await writeFile(
  new URL("web/src/data/classicsMetadata.json", root),
  JSON.stringify(metadata, null, 2) + "\n",
);
await writeFile(
  new URL("scripts/sources/classics-provenance.json", root),
  JSON.stringify(
    {
      version: 1,
      maxWords: 3000,
      transformations:
        "Retain all narrative blocks including songs/verse and internal headings, normalize whitespace with block/verse separators, split sentences with Intl.Segmenter. Exclude complete tales above length limit rather than truncate.",
      sources: provenance,
    },
    null,
    2,
  ) + "\n",
);
console.log(`${stories.length} complete short classics imported.`);
