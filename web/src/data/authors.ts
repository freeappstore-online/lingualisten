import { TEXT_TEMPLATES, type TextTemplate } from "./texts";
import { catalogueMetadata } from "./catalogueMetadata";

export interface Portrait {
  src: string;
  alt: string;
  credit: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}
export interface AuthorCountry {
  code: string;
  name: string;
}
export const AUTHOR_COUNTRIES = {
  dk: { code: "dk", name: "Denmark" },
  de: { code: "de", name: "Germany" },
  ie: { code: "ie", name: "Ireland" },
  ug: { code: "ug", name: "Uganda" },
  gb: { code: "gb", name: "United Kingdom" },
  us: { code: "us", name: "United States" },
  ru: { code: "ru", name: "Russia" },
  fr: { code: "fr", name: "France" },
} satisfies Record<string, AuthorCountry>;
export interface AuthorProfile {
  id: string;
  name: string;
  countries?: AuthorCountry[];
  countryNote?: string;
  biography?: string;
  dates?: string;
  sources?: { title: string; url: string }[];
  portrait?: Portrait;
}
const commons = "https://commons.wikimedia.org/wiki/File:";
const pd = "https://creativecommons.org/publicdomain/mark/1.0/";
const curated: Record<string, Omit<AuthorProfile, "id" | "name">> = {
  "Charles Perrault": {
    countries: [AUTHOR_COUNTRIES.fr],
    countryNote: "French literary association; the English collection credits him separately from its editor.",
    dates: "1628–1703",
    biography: "Charles Perrault was a French writer and member of the Académie française. His Mother Goose tales helped establish familiar literary versions of Cinderella, Sleeping Beauty, Little Red Riding Hood and Puss in Boots. The library credits the English source edition separately.",
    sources: [{ title: "Château de Versailles: Charles Perrault", url: "https://en.chateauversailles.fr/discover/history/great-characters/charles-perrault" }, { title: "Académie française", url: "https://www.academie-francaise.fr/les-immortels/charles-perrault" }],
  },
  "Leo Tolstoy": {
    countries: [AUTHOR_COUNTRIES.ru],
    countryNote: "Russian literary association; not a claim about present-day citizenship.",
    dates: "1828–1910",
    biography: "Leo Tolstoy was a Russian writer associated with Yasnaya Polyana. Alongside his novels, he wrote fables, children's stories and moral tales. The library includes complete short source editions, with Leo Wiener credited separately for the English translations.",
    sources: [{ title: "Yasnaya Polyana museum: Tolstoy's home", url: "https://artsandculture.google.com/story/take-a-tour-through-tolstoy-s-home/sgUBH6aQhs50cA" }, { title: "Library of Congress: Leo Tolstoy", url: "https://www.loc.gov/item/2012647142/" }, { title: "Leo Wiener source edition", url: "https://www.gutenberg.org/ebooks/38025" }],
  },
  "Anton Chekhov": {
    countries: [AUTHOR_COUNTRIES.ru],
    countryNote: "Russian writer and physician; a historical literary association.",
    dates: "1860–1904",
    biography: "Anton Chekhov was a Russian short-story writer, playwright and physician. His compact stories often follow ordinary encounters, social embarrassment and difficult human relationships. The library retains complete Russian originals rather than retellings.",
    sources: [{ title: "Brandeis University: Anton Chekhov biography", url: "https://www.people.brandeis.edu/~teuber/chekhovbio" }, { title: "Journal of Medical Biography: Chekhov as physician", url: "https://pubmed.ncbi.nlm.nih.gov/17641791/" }],
  },
  "Cornelius Gulere": {
    countries: [AUTHOR_COUNTRIES.ug],
    countryNote:
      "Professional and literary association: Uganda Christian University. This does not assert citizenship.",
    biography:
      "Cornelius Wambi Gulere is a writer and researcher whose work includes Lusoga children’s books, poetry and studies of riddling. His university publications describe his involvement in community libraries and African Storybook. The catalogue retains the shorter credit name used by the story sources.",
    sources: [
      {
        title:
          "Uganda Christian University: Riddling, Word-Play and Language Growth",
        url: "https://ucudir.ucu.ac.ug/server/api/core/bitstreams/20f7863b-96aa-4fd1-ba32-62d30e9f61aa/content",
      },
    ],
  },
  "Ursula Nafula": {
    biography:
      "Ursula Nafula is credited as an author and translator of African Storybook texts, including My First Pair of Shoes. These source credits document her contribution to the stories; a fuller verified personal biography is not recorded here.",
    sources: [
      {
        title: "African Storybook: My First Pair of Shoes",
        url: "https://www.africanstorybook.org/newviewer/index.php?bt=3&dual=false&id=10446",
      },
    ],
  },
  "Letta Machoga": {
    biography:
      "Letta Machoga is credited as the writer of I Like to Read!, an African Storybook work also distributed in translated editions by Storybooks Canada. Further verified biographical details are not recorded in this catalogue.",
    sources: [
      {
        title: "Storybooks Canada: I Like to Read! source credit",
        url: "https://storybookscanada.ca/editions/booklet/bn/bn-0087_read-booklet.pdf",
      },
    ],
  },
  Aesop: {
    biography:
      "Aesop is the traditional name associated with a large body of ancient Greek fables. Ancient writers mention him, but his historical identity remains uncertain. The tales passed through many tellers and later collections; they should not be read as the work of a securely documented modern author.",
    sources: [
      {
        title: "University of Edinburgh: Aesop",
        url: "https://exhibitions.ed.ac.uk/exhibitions/aesops-fables/aesop",
      },
    ],
  },
  "Robert Frost": {
    countries: [AUTHOR_COUNTRIES.us],
    countryNote:
      "American poet; see the Academy of American Poets biography below.",
    dates: "1874–1963",
    biography:
      "Robert Frost was an American poet whose work often explores rural New England, ordinary speech and difficult choices. He received four Pulitzer Prizes for poetry. The Road Not Taken appeared in his 1916 collection Mountain Interval.",
    sources: [
      {
        title: "Academy of American Poets",
        url: "https://poets.org/poet/robert-frost",
      },
      {
        title: "Mountain Interval source edition",
        url: "https://www.gutenberg.org/ebooks/29345",
      },
    ],
  },
  Saki: {
    countries: [AUTHOR_COUNTRIES.gb],
    countryNote:
      "British writer. This is a literary association, not his birthplace in present-day Myanmar.",
    dates: "1870–1916",
    biography:
      "Saki was the pen name of Hector Hugh Munro, a British writer and journalist. His short fiction uses sharp wit, social satire and unexpected reversals. Beasts and Super-Beasts gathers stories about Edwardian manners, animals and the unruly forces beneath respectable appearances.",
    sources: [
      {
        title: "The Encyclopedia of Science Fiction: Saki",
        url: "https://sf-encyclopedia.com/entry/saki",
      },
      {
        title: "Beasts and Super-Beasts",
        url: "https://www.gutenberg.org/ebooks/269",
      },
    ],
    portrait: {
      src: "/authors/saki.jpg",
      alt: "Portrait of Hector Hugh Munro, known as Saki, published in 1915",
      credit:
        "Photographer unrecorded; The War Illustrated, 31 July 1915. Resized from Wikimedia Commons.",
      sourceUrl: commons + "Hector_Hugh_Munro.jpg",
      license: "Public domain",
      licenseUrl: pd,
    },
  },
  "Oscar Wilde": {
    countries: [AUTHOR_COUNTRIES.ie],
    countryNote:
      "Irish writer born in Dublin; see the biographical sources below.",
    dates: "1854–1900",
    biography:
      "Oscar Wilde was an Irish writer born in Dublin who became a prominent figure in London literary life. He wrote poems, essays, fairy tales, a novel and plays. His fairy tales combine lyrical fantasy with questions about generosity, beauty and suffering. The Happy Prince and Other Tales was first collected in 1888.",
    sources: [
      {
        title: "BBC: Oscar Wilde",
        url: "https://downloads.bbc.co.uk/rmhttp/worldservice/learningenglish/blue_plaque/wilde.pdf",
      },
      {
        title: "The Happy Prince source",
        url: "https://www.gutenberg.org/ebooks/902",
      },
    ],
    portrait: {
      src: "/authors/wilde.jpg",
      alt: "Oscar Wilde photographed by Napoleon Sarony in 1882",
      credit:
        "Napoleon Sarony, 1882. The Metropolitan Museum of Art, Open Access. Resized.",
      sourceUrl: "https://www.metmuseum.org/art/collection/search/283247",
      license: "Public domain",
      licenseUrl:
        "https://www.metmuseum.org/about-the-met/policies-and-documents/open-access",
    },
  },
  "Brothers Grimm": {
    countries: [AUTHOR_COUNTRIES.de],
    countryNote:
      "German scholars and tale collectors; see GRIMMWELT Kassel below.",
    dates: "Jacob 1785–1863 · Wilhelm 1786–1859",
    biography:
      "Jacob and Wilhelm Grimm were German scholars, linguists and collectors of tales. Their Children’s and Household Tales brought together stories from a range of contributors and written traditions. They also worked on the German Dictionary. Their collection changed through successive editions, and English versions have their own translators and publication histories.",
    sources: [
      {
        title: "GRIMMWELT Kassel: The Brothers Grimm",
        url: "https://www.grimmwelt.de/en/journal/the-brothers-grimm/",
      },
    ],
    portrait: {
      src: "/authors/grimm.jpg",
      alt: "Jacob and Wilhelm Grimm in an 1855 painted double portrait",
      credit:
        "Elisabeth Jerichau-Baumann, 1855. Resized from Wikimedia Commons.",
      sourceUrl: commons + "Grimm.jpg",
      license: "Public domain",
      licenseUrl: pd,
    },
  },
  "Hans Christian Andersen": {
    countries: [AUTHOR_COUNTRIES.dk],
    countryNote: "Danish writer; see the Royal Danish Library biography below.",
    dates: "1805–1875",
    biography:
      "Hans Christian Andersen was a Danish writer born in Odense. He moved to Copenhagen as a teenager and pursued theatre before becoming an author. Alongside the fairy tales for which he is best known, he wrote novels, poetry, drama, travel books and accounts of his own life. His stories were translated internationally during his lifetime.",
    sources: [
      {
        title: "Royal Danish Library: The life of Hans Christian Andersen",
        url: "https://www.kb.dk/en/inspiration/hans-christian-andersens-manuscripts-and-letters/life-hans-christian-andersen",
      },
    ],
    portrait: {
      src: "/authors/andersen.jpg",
      alt: "Hans Christian Andersen photographed by Thora Hallager in 1869",
      credit: "Thora Hallager, 1869. Resized from Wikimedia Commons.",
      sourceUrl: commons + "Hans_Christian_Andersen_by_Thora_Hallager_1869.jpg",
      license: "Public domain",
      licenseUrl: pd,
    },
  },
};
export const authorId = (name: string) => encodeURIComponent(name);
export function storyAuthorName(story: TextTemplate) {
  return catalogueMetadata(story).author;
}
export function authorProfile(name: string): AuthorProfile {
  return { id: authorId(name), name, ...curated[name] };
}
export function authorStories(name: string) {
  return TEXT_TEMPLATES.filter((story) => storyAuthorName(story) === name);
}
export function authorDirectory() {
  return [...new Set(TEXT_TEMPLATES.map(storyAuthorName))]
    .map(authorProfile)
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Country associations are explicit biography metadata, never inferred from a story's origin. */
export function authorCountryGroups(authors = authorDirectory()) {
  const groups = new Map<
    string,
    { code: string; name: string; authors: AuthorProfile[] }
  >();
  for (const author of authors) {
    const countries = author.countries?.length
      ? author.countries
      : [{ code: "unrecorded", name: "Country not recorded / traditions" }];
    for (const country of countries) {
      const group = groups.get(country.code) ?? { ...country, authors: [] };
      if (!group.authors.some((entry) => entry.id === author.id))
        group.authors.push(author);
      groups.set(country.code, group);
    }
  }
  return [...groups.values()].sort((a, b) =>
    a.code === "unrecorded"
      ? 1
      : b.code === "unrecorded"
        ? -1
        : a.name.localeCompare(b.name),
  );
}
