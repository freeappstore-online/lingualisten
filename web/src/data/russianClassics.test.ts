import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import rawData from './russianClassics.json';
import {TEXT_TEMPLATES,buildBilingualText,type TextTemplate} from './texts';
import {catalogueMetadata} from './catalogueMetadata';
import {authorProfile} from './authors';
const data=rawData as unknown as TextTemplate[];
it('bundles complete recognizable Russian originals and separate credited English source editions',()=>{
 expect(data).toHaveLength(19);
 expect(data.filter(t=>t.translations.ru)).toHaveLength(11);
 expect(data.filter(t=>t.translations.en)).toHaveLength(8);
 for(const title of ['Little Red Riding Hood','A Chameleon','The Death of a Government Clerk','Fat and Thin','Vanka','Filipok','The Three Hermits'])expect(data.some(t=>t.title===title)).toBe(true);
 expect(new Set(TEXT_TEMPLATES.map(t=>t.id)).size).toBe(TEXT_TEMPLATES.length);
 for(const t of data){
  expect(Object.keys(t.translations)).toHaveLength(1);
  const lang=Object.keys(t.translations)[0];const passages=(t.translations as unknown as Record<string,string[]>)[lang];
  expect(passages.length).toBeGreaterThan(1);
  expect(passages.every(p=>p.trim()&&!/{{|}}|\[\[|Категория:|Примечание ВТ|Project Gutenberg/.test(p))).toBe(true);
  expect(catalogueMetadata(t as TextTemplate).labels).toContain('Classics');
  expect(buildBilingualText(t as TextTemplate,lang,lang==='en'?'ru':'en')!.hasKnownTranslation).toBe(false);
 }
 const little=data.find(t=>t.title==='Little Red Riding Hood')!;
 expect(little.translations.ru?.at(-1)).toContain('матушкиного приказания');
 expect(little.translationCredits!.ru?.translator).toContain('Polevoy');
 for(const name of ['Leo Tolstoy','Anton Chekhov']){expect(authorProfile(name).countries?.[0].name).toBe('Russia');expect(authorProfile(name).sources?.length).toBeGreaterThan(0);}
});
it('pins the exact reusable source captures and content fingerprints',()=>{
 const dir=new URL('../../../scripts/sources/',import.meta.url);
 const manifest=JSON.parse(readFileSync(new URL('russian-classics-provenance.json',dir),'utf8'));
 const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
 for(const source of manifest.sources)expect(hash(readFileSync(new URL(source.file,dir),'utf8'))).toBe(source.sha256);
 for(const entry of manifest.entries)expect(hash(JSON.stringify(data.find(t=>t.id===entry.id)!.translations))).toBe(entry.sha256);
});
