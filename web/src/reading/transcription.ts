import { transcribeMandarin } from './transcribe';
const voices: Record<string,string> = {en:'en-US',ru:'ru',fr:'fr',es:'es',de:'de',pt:'pt',it:'it'};
const engines = new Map<string, Promise<import('ephone').ephoneModule>>();
const cache = new Map<string,string>();
export async function transcribePassage(text: string, language: string): Promise<string> {
  const normalized = text.normalize('NFC').trim();
  if (!normalized) return '';
  if (language === 'zh') return transcribeMandarin(normalized);
  const voice = voices[language];
  if (!voice) throw new Error('Unsupported transcription language');
  const key = `${language}\0${normalized}`;
  if (cache.has(key)) return cache.get(key)!;
  const family = language === 'en' ? 'en_us' : language === 'ru' ? 'zlx' : language === 'de' ? 'gmw' : 'roa';
  if (!engines.has(family)) engines.set(family, import('ephone').then(({default:create,en_us,roa,gmw,zlx}) => create(({en_us,roa,gmw,zlx})[family])).catch(error=>{engines.delete(family);throw error;}));
  const module = await engines.get(family)!;
  module.setVoice(voice);
  // eSpeak can mistake title-cased story animals (Fox, Wolf) for initialisms.
  const spoken = language === 'en' ? normalized.replace(/\b[A-Z]+(?:\s+[A-Z]+)+\b/g, words=>words.toLowerCase()).replace(/\b[A-Z][a-z]+\b/g, word=>word.toLowerCase()) : normalized;
  const ipa = module.textToIpa(spoken).trim();
  if (!ipa) throw new Error('No transcription produced');
  cache.set(key,ipa);
  return ipa;
}
