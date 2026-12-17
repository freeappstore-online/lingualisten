// Run with node --experimental-strip-types scripts/build-mandarin-backlog.mjs.
import { writeFile } from 'node:fs/promises';
import { TEXT_TEMPLATES } from '../web/src/data/texts.ts';

const english = TEXT_TEMPLATES.filter(text => text.translations.en);
const ready = english.filter(text => text.translations.zh?.length === text.translations.en.length);
const missing = english.filter(text => !ready.includes(text)).map(text => ({
  id: text.id,
  title: text.title,
  author: text.author,
  englishWords: text.translations.en.join(' ').split(/\s+/u).length,
  passages: text.translations.en.length,
  sourceUrl: text.translationCredits?.en?.url ?? text.source?.url ?? null,
  status: 'awaiting_translation',
})).sort((a, b) => a.englishWords - b.englishWords || a.id.localeCompare(b.id));
const backlog = {
  version: 1,
  pair: { source: 'en', target: 'zh-Hans', spokenTarget: 'Mandarin' },
  priority: 'P1: English–Mandarin before further language expansion',
  order: 'Shortest English works first, then stable story ID',
  englishWorks: english.length,
  alignedMandarinWorks: ready.length,
  awaitingTranslation: missing.length,
  readyIds: ready.map(text => text.id).sort(),
  acceptance: [
    'Translate every source passage into Simplified Chinese for spoken Mandarin; preserve passage order and meaning.',
    'Retain source author, translator credit and a compatible redistribution license.',
    'Review Mandarin accuracy and alignment before publishing or requesting narration.',
    'Only actual published translations may enter the shared narration queue; pending records are not translated content.',
  ],
  items: missing.map((item, index) => ({ rank: index + 1, ...item })),
};
await writeFile(new URL('../docs/mandarin-translation-backlog.json', import.meta.url), JSON.stringify(backlog, null, 2) + '\n');
console.log(`${ready.length} English–Mandarin works ready; ${missing.length} English works awaiting translation.`);
