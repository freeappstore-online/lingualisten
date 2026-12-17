import type { TextTemplate } from '../data/texts';
import { storyAuthorName } from '../data/authors';
import { SUPPORTED_LANGUAGES } from '../data/languages';

const UNKNOWN = 'Not recorded';
const originalLanguages: Record<string, { code: string; label: string; evidence: string }> = {
  'Brothers Grimm': { code: 'de', label: 'German', evidence: 'https://donum.uliege.be/handle/2268.1/14745' },
  'Hans Christian Andersen': { code: 'da', label: 'Danish', evidence: 'https://www.kb.dk/e-mat/dod/130014824392.pdf' },
  'Charles Perrault': { code: 'fr', label: 'French', evidence: 'https://www.gutenberg.org/ebooks/20972' },
  'Saki': { code: 'en', label: 'English', evidence: 'https://www.gutenberg.org/ebooks/269' },
  'Oscar Wilde': { code: 'en', label: 'English', evidence: 'https://www.gutenberg.org/ebooks/902' },
  'Robert Frost': { code: 'en', label: 'English', evidence: 'https://www.gutenberg.org/ebooks/29345' },
};

/** Work provenance is independent of the selected reading language and cultural origin. */
export function workMetadata(text: TextTemplate) {
  const author = storyAuthorName(text);
  const original = originalLanguages[author];
  const russian = text.id.startsWith('classic-russian-') && ['Leo Tolstoy', 'Anton Chekhov'].includes(author);
  const aesop = author === 'Aesop';
  return {
    author,
    originalLanguage: original?.label ?? (russian ? 'Russian' : UNKNOWN),
    originalCode: original?.code ?? (russian ? 'ru' : undefined),
    languageEvidence: original?.evidence ?? (russian ? text.translationCredits?.ru?.url ?? text.source?.url : undefined),
    tradition: aesop ? 'Ancient Greek fable tradition; the earliest language and written edition of this individual tale are not recorded.' : undefined,
    // Only imported work-level dates with their evidence; never a collection date.
    firstPublished: text.publication?.sourceUrl ? text.publication.firstPublished : undefined,
    dateEvidence: text.publication?.firstPublished ? text.publication.sourceUrl : undefined,
  };
}

/** The credit for this language owns its translator and source, never another language's credit. */
export function readingEdition(text: TextTemplate, language: string) {
  const credit = text.translationCredits?.[language];
  const work = workMetadata(text);
  const generated = /machine.generated|model.generated|AI.generated|OpenAI|OPUS-MT/i.test(`${credit?.translator ?? ''} ${credit?.note ?? ''}`);
  const historicalChinese = language === 'zh' && /Classical Chinese/i.test(credit?.note ?? '');
  const label = historicalChinese ? 'Classical Chinese (simplified script)' : SUPPORTED_LANGUAGES.find(item => item.code === language)?.name ?? language;
  const publication = text.publication;
  const sourceLanguage = !generated && (language === 'en' || language === 'ru' || historicalChinese);
  return {
    language: label,
    label: generated ? 'AI-generated translation based on the source edition' : credit?.title && !sourceLanguage ? credit.title : publication?.editionLabel ?? (text.id === 'road-not-taken' && language === 'en' ? 'Mountain Interval (catalogue selection)' : text.source?.name ?? UNKNOWN),
    year: sourceLanguage ? publication?.editionYear ?? (text.id === 'road-not-taken' && language === 'en' ? 1916 : undefined) : undefined,
    translator: credit?.translator ?? (language === 'en' && text.source?.name.includes('George Fyler Townsend') ? 'George Fyler Townsend' : work.originalCode === language ? 'Original language (no translator)' : UNKNOWN),
    editor: language === 'en' && /Andrew Lang/.test(publication?.editionLabel ?? '') ? 'Andrew Lang' : UNKNOWN,
    sourceUrl: credit?.url ?? text.source?.url ?? (text.id === 'road-not-taken' && language === 'en' ? 'https://www.gutenberg.org/ebooks/29345' : undefined),
    note: credit?.note,
    generated,
  };
}
