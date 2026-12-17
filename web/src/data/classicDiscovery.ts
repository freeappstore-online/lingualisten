import type { TextTemplate } from "./texts";
import { catalogueMetadata } from "./catalogueMetadata";

/** Browsing aliases identify a tale, never a translation or passage alignment. */
const famousTitles = [
  ["Little Red-Cap", "Little Red Riding Hood", "Красная Шапочка"],
  ["Snow-white", "Snow White", "雪霙"],
  ["Little Briar-Rose", "Sleeping Beauty", "玫瑰花萼"],
  ["Hansel and Gretel"], ["Cinderella", "Cinderella, or the Little Glass Slipper"],
  ["Puss in Boots", "The Master Cat; or, Puss in Boots"], ["Rumpelstiltskin", "Rumpelstiltzkin"],
  ["The Brave Little Tailor"], ["The Ugly Duckling"], ["The Selfish Giant"],
  ["The Nightingale and the Rose"], ["The Tortoise and the Hare"],
  ["The Fox and the Grapes"], ["The Emperor’s New Clothes"], ["The Little Match Girl"],
  ["Filipok", "Филипок"], ["The Lion and the Dog", "Лев и собачка"],
  ["A Chameleon", "Хамелеон"], ["Vanka", "Ванька"], ["Fat and Thin", "Толстый и тонкий"],
  ["Misery", "Тоска"], ["The Death of a Government Clerk", "Смерть чиновника"],
  ["A Horsey Name", "Лошадиная фамилия"], ["A Malefactor", "Злоумышленник"],
  ["The Jump", "Прыжок"], ["The Three Hermits"], ["Little Girls Wiser than Old People"],
  ["The Two Brothers and the Gold"], ["Ilyas"],
];
export const normalizeCatalogueSearch = (text: string) => text.normalize("NFKD")
  .replace(/\p{M}/gu, "").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const titles = (text: TextTemplate) => [text.title, ...Object.values(text.translationCredits ?? {}).map(c => c.title)]
  .flatMap(title => title.split("·")).map(normalizeCatalogueSearch);
const aliasCache = new WeakMap<TextTemplate, string[][]>();
const searchCache = new WeakMap<TextTemplate, string>();
function matchingAliases(text: TextTemplate) {
  const cached = aliasCache.get(text);
  if (cached) return cached;
  const values = titles(text);
  const found = famousTitles.filter(aliases => aliases.some(alias => {
    const normalized = normalizeCatalogueSearch(alias);
    return values.includes(normalized);
  }));
  aliasCache.set(text, found);
  return found;
}
export function catalogueSearchText(text: TextTemplate) {
  const cached = searchCache.get(text);
  if (cached) return cached;
  const search = normalizeCatalogueSearch([text.title, text.author, ...Object.values(text.translationCredits ?? {}).map(c => c.title),
    ...matchingAliases(text).flat()].join(" "));
  searchCache.set(text, search);
  return search;
}
export function classicDiscoveryRank(text: TextTemplate, learningLanguage: string) {
  if (!catalogueMetadata(text).labels.includes("Classics")) return 1000;
  const group = matchingAliases(text)[0];
  if (!group) return 100;
  // Give available famous source editions priority, while keeping other classics visible.
  return famousTitles.indexOf(group) - (text.translations[learningLanguage]?.length ? 100 : 0);
}
