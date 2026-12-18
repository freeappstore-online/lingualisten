import { authorProfile } from './authors';
import { catalogueMetadata } from './catalogueMetadata';
import { catalogueSearchText, normalizeCatalogueSearch } from './classicDiscovery';
import type { TextTemplate } from './texts';

export type LibraryFilterKey = 'type' | 'coverage' | 'length' | 'author' | 'label' | 'origin';
export type LibraryFilterValues = Record<LibraryFilterKey, string>;
export const DEFAULT_LIBRARY_FILTERS: LibraryFilterValues = { type: 'all', coverage: 'catalogue', length: 'all', author: 'all', label: 'all', origin: 'all' };
export const FILTER_NAMES: Record<LibraryFilterKey, string> = {type:'Type',coverage:'Catalogue view',length:'Length',author:'Author',label:'Label',origin:'Country / cultural origin'};
export const hasTranslationPair = (text: TextTemplate, learn: string, known: string) =>
  !!text.translations[learn] && text.translations[known]?.length === text.translations[learn]?.length;
const keys = Object.keys(DEFAULT_LIBRARY_FILTERS) as LibraryFilterKey[];
export const readingLanguage = (text: TextTemplate, learn: string, known: string) => text.translations[learn] ? learn : text.translations[known] ? known : text.translations.en ? 'en' : Object.keys(text.translations)[0];
export const textLength = (passages: string[], language: string) => language === 'zh' ? Array.from(passages.join('').replace(/\s/gu,'')).length : passages.join(' ').split(/\s+/u).length;
interface FilterRow { text: TextTemplate; values: Record<LibraryFilterKey, string[]> }
/** Search/collection form the base. Every facet and result uses the same predicate. */
export function filterContext(texts: TextTemplate[], learn: string, known: string, query: string): FilterRow[] {
  const search = normalizeCatalogueSearch(query);
  return texts.filter(text => catalogueSearchText(text).includes(search)).map(text => {
    const metadata = catalogueMetadata(text), language = readingLanguage(text,learn,known);
    const size = textLength(text.translations[language]!,language);
    return {text,values:{type:[text.category],author:[metadata.author],label:metadata.labels,
      origin:[metadata.origin?.id ?? 'unknown',...(authorProfile(metadata.author).countries ?? []).map(c=>'author-country:'+c.code)],
      length:size<=100?['tiny']:size<=300?['brief']:[],
      coverage:['catalogue',...(text.translations[learn]?['all']:[]),...(hasTranslationPair(text,learn,known)?['bilingual']:[])]}};
  });
}
export function matchesLibraryFilters(row: FilterRow, filters: LibraryFilterValues): boolean {
  return keys.every(key => filters[key] === DEFAULT_LIBRARY_FILTERS[key] || row.values[key].includes(filters[key]));
}
export const filterCount = (rows: FilterRow[], filters: LibraryFilterValues) => rows.filter(row=>matchesLibraryFilters(row,filters)).length;
/** Keep the greatest compatible subset. A new choice wins ties and is retained when possible. */
export function recoverFilters(rows: FilterRow[], filters: LibraryFilterValues, latest?: LibraryFilterKey): LibraryFilterValues {
  if (!rows.length || filterCount(rows,filters)) return filters;
  const active = keys.filter(key=>filters[key]!==DEFAULT_LIBRARY_FILTERS[key]);
  const priority: LibraryFilterKey[] = ['coverage','author','type','label','origin','length'];
  const keepLatest = latest && filterCount(rows,{...DEFAULT_LIBRARY_FILTERS,[latest]:filters[latest]})>0;
  let best = {...DEFAULT_LIBRARY_FILTERS}, bestScore = -1;
  for (let mask=0;mask<2**active.length;mask++) {
    const candidate = {...DEFAULT_LIBRARY_FILTERS};
    let score=0;
    active.forEach((key,index)=>{if(mask & (1<<index)){candidate[key]=filters[key];score+=100 + (6-priority.indexOf(key));}});
    if (keepLatest && candidate[latest!]!==filters[latest!]) continue;
    if (score>bestScore && filterCount(rows,candidate)){best=candidate;bestScore=score;}
  }
  return best;
}
