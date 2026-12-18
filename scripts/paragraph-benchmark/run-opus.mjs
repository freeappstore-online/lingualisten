// User-authorized local benchmark; never publishes translations.
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const root=new URL('../../',import.meta.url), out=new URL('docs/paragraph-benchmark/',root);
const files=JSON.parse(await readFile(new URL('../translation-runner/model-files.json',import.meta.url),'utf8'));
const revision='046f55aec303cdee3e0318604406d4df20f1e8ea';
const base=join(tmpdir(),'lingualisten-37-models'),modelPath=join(base,'opus-mt-en-zh');
for(const file of files){
 const path=join(modelPath,file.path);let bytes;
 try{bytes=await readFile(path)}catch{}
 if(!bytes || bytes.length!==file.bytes || createHash('sha256').update(bytes).digest('hex')!==file.sha256){
   const r=await fetch(`https://huggingface.co/Xenova/opus-mt-en-zh/resolve/${revision}/${file.path}`);if(!r.ok)throw Error(`download ${r.status}`);
   bytes=Buffer.from(await r.arrayBuffer());
   if(bytes.length!==file.bytes||createHash('sha256').update(bytes).digest('hex')!==file.sha256)throw Error(`integrity ${file.path}`);
   await mkdir(join(path,'..'),{recursive:true});await writeFile(path,bytes);
 }
 console.log('verified',file.path);
}
const t=await import('../translation-runner/node_modules/@huggingface/transformers/dist/transformers.node.mjs');
t.env.allowRemoteModels=false;t.env.localModelPath=base+'/';
const tokenizer=await t.AutoTokenizer.from_pretrained('opus-mt-en-zh',{local_files_only:true});
const model=await t.AutoModelForSeq2SeqLM.from_pretrained('opus-mt-en-zh',{local_files_only:true,dtype:'q8',device:'cpu',session_options:{intraOpNumThreads:4,interOpNumThreads:1}});
const inputs=JSON.parse(await readFile(new URL(process.env.INPUT??'inputs.json',out),'utf8'));
const report={model:'Xenova/opus-mt-en-zh',revision,files,runtime:'@huggingface/transformers 3.8.1',device:'cpu',dtype:'q8',generation:{max_new_tokens:384,do_sample:false,num_beams:Number(process.env.BEAMS??1)},context:'Complete requested paragraph only; no instruction/story-context channel.',status:'running',results:[]};
for(const work of inputs.works.filter(w=>!process.env.WORK_ID||w.id===process.env.WORK_ID))for(const [index,source]of work.sourceParagraphs.entries()){
 const input=tokenizer(`>>cmn_Hans<< ${source}`,{truncation:false,padding:false});const tokens=input.input_ids.data.length;
 if(tokens>512)throw Error(`Refusing truncation of ${tokens} tokens`);
 const start=performance.now();const output=await model.generate({...input,...report.generation});const ids=Array.from(output.data,Number);
 const item={workId:work.id,paragraphIndex:index,source,sourceSha256:createHash('sha256').update(source).digest('hex'),inputTokens:tokens,outputTokenIds:ids,eosSeen:ids.slice(1).includes(model.config.eos_token_id),target:tokenizer.decode(ids,{skip_special_tokens:true}).normalize('NFC').trim(),elapsedSeconds:(performance.now()-start)/1000};
 report.results.push(item);await writeFile(new URL(process.env.OUTPUT??'opus-raw.json',out),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(item));
}
report.status='completed';report.expectedParagraphs=report.results.length;await writeFile(new URL(process.env.OUTPUT??'opus-raw.json',out),JSON.stringify(report,null,2)+'\n');
await model.dispose();
