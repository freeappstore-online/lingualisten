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
const mapping=JSON.parse(await readFile(new URL('opus-reviewed-mapping.json',out),'utf8'));
const mappedModel=spans.models.find(m=>m.file===mapping.modelFile);assert.ok(mappedModel);
for(const work of mapping.works){
 const p=mappedModel.paragraphs.find(p=>p.workId===work.workId&&p.paragraphIndex===work.paragraphIndex);assert.ok(p);
 for(const side of ['source','target']){
  const ids=work.groups.flatMap(g=>g[side+'Ids']);
  assert.ok(ids.every(i=>Number.isInteger(i)&&i>=0&&i<p[side+'Sentences'].length));
  assert.deepEqual(ids.toSorted((a,b)=>a-b),p[side+'Sentences'].map(s=>s.id));
 }
}
for(const probeFile of ['alignment-probe-raw.json','alignment-positive-raw.json','alignment-positive-qwen7-raw.json']){try{
 const probe=JSON.parse(await readFile(new URL(probeFile,out),'utf8'));
 if(probe.parsed)for(const side of ['source','target']){
  const ids=probe.parsed.groups.flatMap(g=>g[side+'Ids']).concat(probe.parsed['unmatched'+side[0].toUpperCase()+side.slice(1)+'Ids']??[]);
  const valid=ids.every(Number.isInteger)&&JSON.stringify(ids.toSorted((a,b)=>a-b))===JSON.stringify(probe.paragraph[side+'Sentences'].map(s=>s.id));
  assert.equal(probe[side+'ExactlyOnceCoverage'],valid);
  if(probe.expectedGroupingMatch!==undefined){
   const canonical=gs=>JSON.stringify(gs.map(g=>[g.sourceIds.toSorted((a,b)=>a-b),g.targetIds.toSorted((a,b)=>a-b)]).toSorted((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
   assert.equal(probe.expectedGroupingMatch,canonical(probe.parsed.groups)===canonical(probe.paragraph.expectedGroups));
  }
 }
}catch(error){if(error.code!=='ENOENT')throw error;}}
console.log('Manual mapping covers every sentence once; automatic probe coverage flags checked independently when present. Neither approves meaning.');
