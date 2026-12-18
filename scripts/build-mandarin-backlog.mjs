// Run with node --experimental-strip-types scripts/build-mandarin-backlog.mjs.
import { readFile, writeFile } from 'node:fs/promises';
import { TEXT_TEMPLATES } from '../web/src/data/texts.ts';

const english = TEXT_TEMPLATES.filter(text => text.translations.en);
const ready = english.filter(text => text.translations.zh?.length === text.translations.en.length);
const manifest = JSON.parse(await readFile(new URL('./translation-runner/manifest.json', import.meta.url), 'utf8'));
const priorities = new Map(manifest.works.map(work => [work.id, work.priority]));
const missing = english.filter(text => !ready.includes(text)).map(text => ({
  id: text.id,
  title: text.title,
  author: text.author,
  englishWords: text.translations.en.join(' ').split(/\s+/u).length,
  passages: text.translations.en.length,
  sourceUrl: text.translationCredits?.en?.url ?? text.source?.url ?? null,
  status: 'awaiting_translation',
  ...(priorities.has(text.id) ? { generationPriority: priorities.get(text.id), generationSchedule: 'Paused legacy automation; capable LLM drafting and separate review required (#62)' } : {}),
})).sort((a, b) => (b.generationPriority ?? 0) - (a.generationPriority ?? 0) || a.englishWords - b.englishWords || a.id.localeCompare(b.id));
const backlog = {
  version: 1,
  pair: { source: 'en', target: 'zh-Hans', spokenTarget: 'Mandarin' },
  priority: 'P1: English–Mandarin before further language expansion',
  order: 'Editorial familiar-title batch first (Little Red-Cap, four Aesop fables); then shortest English works and stable story ID. No measured popularity claim.',
  englishWorks: english.length,
  alignedMandarinWorks: ready.length,
  awaitingTranslation: missing.length,
  readyIds: ready.map(text => text.id).sort(),
  acceptance: [
    'Use capable LLM assistants to translate complete paragraphs with full-story context into modern Simplified Mandarin, then freeze the draft before mapping.',
    'Retain source author, translator credit and a compatible redistribution license.',
    'Map complete sentences by meaning, allowing many-to-many groups, and require separate complete-text and mapping model review before publication; model review is not human verification.',
    'Queue dedicated TTS only for the final published, reviewed text and reader playback units; queued clips are not ready recordings.',
  ],
  items: missing.map((item, index) => ({ rank: index + 1, ...item })),
};
await writeFile(new URL('../docs/mandarin-translation-backlog.json', import.meta.url), JSON.stringify(backlog, null, 2) + '\n');
console.log(`${ready.length} English–Mandarin works ready; ${missing.length} English works awaiting translation.`);
