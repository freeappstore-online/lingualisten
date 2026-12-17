import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TEXT_TEMPLATES, type TextTemplate } from '../data/texts';
import archivedData from '../data/catalogue.json';
import { readingEdition, workMetadata } from './workMetadata';
import { StoryDetails } from '../components/StoryDetails';
const archivedStorybooks = archivedData as import("../data/texts").TextTemplate[];
const find = (test: (text: TextTemplate) => boolean) => TEXT_TEMPLATES.find(test)!;
it('separates the German original from Hunt English and anonymous Classical Chinese Snow White editions', () => {
  const en = find(t => t.title === 'Snow White' && !!t.translations.en);
  const zh = find(t => t.id === 'classic-grimm-shixie-snow-white');
  for (const text of [en, zh]) {
    expect(workMetadata(text).originalLanguage).toBe('German');
    expect(workMetadata(text).languageEvidence).toMatch(/^https:/);
    expect(workMetadata(text).firstPublished).toBeUndefined();
  }
  expect(readingEdition(en, 'en')).toMatchObject({ translator: 'Margaret Hunt', year: 1884 });
  expect(readingEdition(zh, 'zh')).toMatchObject({ language: 'Classical Chinese (simplified script)', year: 1915 });
  expect(readingEdition(zh, 'zh').translator).toContain('Anonymous');
});
it('does not infer an African Storybook original from import order, culture, or selected language', () => {
  const text = archivedStorybooks.find(t => !!t.translations.zh)!;
  expect(workMetadata(text).originalLanguage).toBe('Not recorded');
  expect(workMetadata(text).firstPublished).toBeUndefined();
  expect(readingEdition(text, 'zh').translator).toBe(text.translationCredits!.zh.translator);
  expect(readingEdition(text, 'zh').year).toBeUndefined();
});
it('distinguishes Aesopic tradition from a verified first written language/date', () => {
  const text = find(t => t.id.startsWith('aesop-') && !t.id.startsWith('aesop-linshu-'));
  expect(workMetadata(text)).toMatchObject({ originalLanguage: 'Not recorded', firstPublished: undefined });
  expect(workMetadata(text).tradition).toContain('Ancient Greek');
  expect(readingEdition(text, 'en').translator).toBe('George Fyler Townsend');
});
it('credits Lang as editor and records translator unknown; Andersen translators keep their edition dates', () => {
  const perrault = find(t => t.author === 'Charles Perrault');
  expect(workMetadata(perrault).originalLanguage).toBe('French');
  expect(readingEdition(perrault, 'en')).toMatchObject({ editor: 'Andrew Lang', translator: 'Not recorded', year: 1889 });
  const andersen = find(t => t.translationCredits?.en?.translator === 'Hans Lien Brækstad');
  expect(workMetadata(andersen).originalLanguage).toBe('Danish');
  expect(readingEdition(andersen, 'en').year).toBe(1900);
});
it('renders current-language generation credit and review note without inheriting the source edition year', () => {
  const text: TextTemplate = { ...find(t => t.title === 'Snow White' && !!t.translations.en) };
  text.translations = { ...text.translations, zh: ['示例'] };
  text.translationCredits = { ...text.translationCredits, zh: { title: '示例', author: text.author, translator: 'GPT-6 / OpenAI assistant', url: 'https://example.org/provenance', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', note: 'AI-assisted sample; not human-reviewed.' } };
  expect(readingEdition(text, 'zh')).toMatchObject({ generated: true, year: undefined });
  const html = renderToStaticMarkup(<StoryDetails template={text} learnLang="zh" knownLang="en" />);
  expect(html).toContain('Original work');
  expect(html).toContain('Current reading');
  expect(html).toContain('not human-reviewed');
  expect(html).toContain('AI-generated translation');
  expect(html).toContain('Margaret Hunt');
  expect(html).toContain('Not recorded');
});
it('keeps a Russian work distinct from its Wiener 1904 English edition', () => {
  const text: TextTemplate = {
    ...find(t => t.author === 'Leo Tolstoy'),
    id: 'classic-russian-tolstoy-en-example',
    translations: { en: ['Source edition example.'] },
    publication: { editionYear: 1904, editionLabel: 'Leo Wiener translation, 1904', sourceUrl: 'https://www.gutenberg.org/ebooks/38025' },
    translationCredits: { en: { title: 'Example', author: 'Leo Tolstoy', translator: 'Leo Wiener', url: 'https://www.gutenberg.org/ebooks/38025', license: 'Public domain', licenseUrl: 'https://www.gutenberg.org/policy/license.html' } },
    source: { name: 'Fables for Children', url: 'https://www.gutenberg.org/ebooks/38025', license: 'Public domain', licenseUrl: 'https://www.gutenberg.org/policy/license.html' },
  };
  expect(workMetadata(text)).toMatchObject({ originalLanguage: 'Russian', languageEvidence: 'https://www.gutenberg.org/ebooks/38025', firstPublished: undefined });
  expect(readingEdition(text, 'en')).toMatchObject({ language: 'English', translator: 'Leo Wiener', year: 1904 });
});
