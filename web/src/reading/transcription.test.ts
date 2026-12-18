import {expect,it} from 'vitest';
import {transcribePassage} from './transcription';
it('produces Mandarin pinyin and genuine IPA in every other supported language',async()=>{
 expect(await transcribePassage('你好','zh')).toBe('nǐ hǎo');
 const samples={en:'Hello world',ru:'Добрый день',fr:'Bonjour',es:'Hola',de:'Guten Tag',pt:'Olá',it:'Buongiorno'};
 for(const [language,text]of Object.entries(samples)) {
  const ipa=await transcribePassage(text,language);
  expect(ipa,language).toMatch(/[ˈˌəʊɜɔʲɡɪɑɛ]/);
  expect(ipa,language).not.toBe(text);
  expect(await transcribePassage(text,language)).toBe(ipa);
 }
},20000);
it('does not substitute another language for an unsupported transcription',async()=>{
 await expect(transcribePassage('hello','unknown')).rejects.toThrow('Unsupported');
});

it('pronounces title-cased story animals rather than spelling them as initials',async()=>{
 expect(await transcribePassage('Fox','en')).toBe(await transcribePassage('fox','en'));
 expect(await transcribePassage('A FAMISHED FOX saw grapes.','en')).toBe(await transcribePassage('A famished fox saw grapes.','en'));
});
