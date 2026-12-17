import{expect,it}from'vitest';import{createHash}from'node:crypto';import{readFileSync}from'node:fs';import raw from './famousFairyTales.json';import{TEXT_TEMPLATES,type TextTemplate}from'./texts';import{catalogueMetadata}from'./catalogueMetadata';const data=raw as unknown as TextTemplate[];
it('includes complete famous English tales with identifiable source traditions and no invented translations',()=>{
 expect(data).toHaveLength(11);for(const title of ['Snow White','Sleeping Beauty','Cinderella','Puss in Boots','Rumpelstiltskin','Hansel and Gretel','The Ugly Duckling',"The Emperor's New Clothes",'The Little Match Girl'])expect(data.some(t=>t.title===title)).toBe(true);
 for(const t of data){expect(Object.keys(t.translations)).toEqual(['en']);const ps=t.translations.en!;expect(ps.length).toBeGreaterThan(2);expect(ps.join(' ').split(/\s+/u).length).toBeLessThanOrEqual(5000);expect(ps.every(p=>!/^\(\d+\)/u.test(p)&&!p.includes('mw-parser-output')&&!p.includes('Project Gutenberg'))).toBe(true);expect(catalogueMetadata(t).labels).toContain('Classics');}
 expect(new Set(TEXT_TEMPLATES.map(t=>t.id)).size).toBe(TEXT_TEMPLATES.length);
 expect(data.find(t=>t.title==='The Little Match Girl')!.translations.en!.join(' ')).toContain('Over in a corner between two houses');
 expect(data.find(t=>t.title==="The Emperor's New Clothes")!.translations.en!.join(' ')).toContain('said the two vagabonds');
 expect(data.find(t=>t.title==='Snow White')!.translations.en!.at(-1)).toContain('red-hot shoes');
 expect(data.find(t=>t.title==='The Ugly Duckling')!.translations.en!.at(-1)).toContain('when I was an ugly duckling');
 expect(data.filter(t=>t.author==='Hans Christian Andersen').every(t=>t.translationCredits!.en.translator==='Hans Lien Brækstad')).toBe(true);
 expect(catalogueMetadata(data.find(t=>t.title==='Cinderella')!).origin!.id).toBe('french-literature');
});
it('verifies source captures and generated fingerprints',()=>{const dir=new URL('../../../scripts/sources/',import.meta.url);const manifest=JSON.parse(readFileSync(new URL('famous-fairytales-provenance.json',dir),'utf8'));const hash=(s:string)=>createHash('sha256').update(s).digest('hex');for(const s of manifest.sources)expect(hash(readFileSync(new URL(s.file,dir),'utf8'))).toBe(s.sha256);for(const t of manifest.entries)expect(hash(JSON.stringify(data.find(e=>e.id===t.id)!.translations))).toBe(t.sha256);});
