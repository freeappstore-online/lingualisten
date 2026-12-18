// Segmentation is structural only: never zip sentence counts to infer meaning.
import {readFile,writeFile} from 'node:fs/promises';
const out=new URL('../../docs/paragraph-benchmark/',import.meta.url);
function spans(text,language){return [...new Intl.Segmenter(language,{granularity:'sentence'}).segment(text)].map((s,i)=>({id:i,start:s.index,end:s.index+s.segment.length,text:s.segment}));}
const result={method:'Intl.Segmenter sentence boundaries; UTF-16 half-open offsets; no translation or semantic alignment inferred.',models:[]};
for(const file of ['opus-raw.json','llama-raw.json','qwen-raw.json','qwen7-dog-raw.json']){
 let data;try{data=JSON.parse(await readFile(new URL(file,out),'utf8'))}catch(e){if(e.code==='ENOENT')continue;throw e}
 result.models.push({file,model:data.model,paragraphs:data.results.map(r=>{const target=r.target??r.response.message.content;return {workId:r.workId,paragraphIndex:r.paragraphIndex,source:r.source,target,sourceSentences:spans(r.source,'en'),targetSentences:spans(target,'zh')}})});
}
await writeFile(new URL('sentence-spans.json',out),JSON.stringify(result,null,2)+'\n');
