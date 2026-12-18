import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const out=new URL('../../docs/paragraph-benchmark/',import.meta.url);
const inputs=JSON.parse(await readFile(new URL('inputs.json',out),'utf8'));
const spans=JSON.parse(await readFile(new URL('sentence-spans.json',out),'utf8'));
for(const model of spans.models){
 const raw=JSON.parse(await readFile(new URL(model.file,out),'utf8'));
 assert.equal(model.paragraphs.length,raw.results.length);
 if(raw.status==='completed') assert.equal(raw.results.length,raw.expectedParagraphs??inputs.works.reduce((n,w)=>n+w.sourceParagraphs.length,0));
 for(const [i,p]of model.paragraphs.entries()){
  assert.equal(p.target,raw.results[i].target??raw.results[i].response.message.content);
  const original=inputs.works.find(w=>w.id===p.workId).sourceParagraphs[p.paragraphIndex];
  assert.equal(p.source,original);assert.equal(raw.results[i].sourceSha256,createHash('sha256').update(original).digest('hex'));
  for(const lang of ['source','target']){
   const units=p[lang+'Sentences'];assert.equal(units.map(s=>s.text).join(''),p[lang]);let offset=0;
   for(const s of units){assert.equal(s.start,offset);assert.equal(s.text,p[lang].slice(s.start,s.end));offset=s.end;}assert.equal(offset,p[lang].length);
  }
 }
}
console.log('Exact source hashes and complete sentence-span reconstruction passed; no semantic acceptance inferred.');
