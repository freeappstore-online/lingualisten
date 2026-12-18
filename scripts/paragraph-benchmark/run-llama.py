"""Local-only whole-paragraph translation; no target draft is supplied to the model."""
import hashlib,json,pathlib,time,urllib.request,os
ROOT=pathlib.Path(__file__).resolve().parents[2]
OUT=ROOT/'docs/paragraph-benchmark'
def api(path,body=None):
    req=urllib.request.Request('http://127.0.0.1:11435/api/'+path,data=None if body is None else json.dumps(body).encode(),headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=900) as r:return json.load(r)
inputs=json.loads((OUT/'inputs.json').read_text())
model=os.environ.get('BENCHMARK_MODEL','llama3.2:latest')
filename=os.environ.get('BENCHMARK_OUTPUT','llama-raw.json')
report={'model':model,'runtime':api('version'),'models':api('tags'),'settings':{'temperature':0,'seed':37,'num_ctx':4096,'num_predict':int(os.environ.get('BENCHMARK_MAX_TOKENS','1600')),'num_thread':6},'status':'running','results':[]}
for work in inputs['works']:
    if os.environ.get('BENCHMARK_WORK_ID') and work['id']!=os.environ['BENCHMARK_WORK_ID']:continue
    context='\n\n'.join(work['sourceParagraphs'])
    for index,source in enumerate(work['sourceParagraphs']):
        system='You are a careful English to Simplified Chinese literary translator. Read the whole story for context. Translate ONLY the requested complete paragraph faithfully into fluent modern Mandarin. Preserve all facts, dialogue, negation and causal relations. Do not summarize, explain, add a title or add any other text. Output only the Chinese paragraph.'
        prompt=f'Complete source story (context):\n{context}\n\nTranslate this complete paragraph (number {index+1}):\n{source}'
        if os.environ.get('BENCHMARK_SINGLE_COPY') and context==source:prompt=f'Translate this complete source story paragraph into Simplified Chinese:\n{source}'
        req={'model':model,'stream':True,'messages':[{'role':'system','content':system},{'role':'user','content':prompt}],'options':report['settings'],'keep_alive':'10m'}
        start=time.monotonic()
        chunks=[];content='';resp=None
        partial={'workId':work['id'],'paragraphIndex':index,'request':req,'status':'running','chunks':chunks,'partialText':content}
        path=OUT/(filename.replace('-raw.json','-partial.json'))
        path.write_text(json.dumps(partial,ensure_ascii=False,indent=2)+'\n')
        try:
            http=urllib.request.Request('http://127.0.0.1:11435/api/chat',data=json.dumps(req).encode(),headers={'Content-Type':'application/json'})
            with urllib.request.urlopen(http,timeout=900) as stream:
                for line in stream:
                    chunk=json.loads(line);chunks.append(chunk);content+=chunk.get('message',{}).get('content','')
                    partial.update(partialText=content,elapsedSeconds=time.monotonic()-start)
                    path.write_text(json.dumps(partial,ensure_ascii=False,indent=2)+'\n')
                    if time.monotonic()-start>900:raise TimeoutError('900-second paragraph deadline')
                    if chunk.get('error'):raise RuntimeError(chunk['error'])
                    if chunk.get('done'):
                        resp={**chunk,'message':{'role':'assistant','content':content}};break
            if resp is None:raise RuntimeError('Stream ended without done response')
            partial['status']='completed'
        except Exception as error:
            partial.update(status='failed',error=str(error));path.write_text(json.dumps(partial,ensure_ascii=False,indent=2)+'\n');raise
        path.write_text(json.dumps(partial,ensure_ascii=False,indent=2)+'\n')
        item={'workId':work['id'],'paragraphIndex':index,'source':source,'sourceSha256':hashlib.sha256(source.encode()).hexdigest(),'request':req,'response':resp,'elapsedSeconds':time.monotonic()-start}
        report['results'].append(item)
        (OUT/filename).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
        print(work['id'],index,resp.get('done_reason'),resp['message']['content'],flush=True)

report['status']='completed'
report['expectedParagraphs']=sum(len(w['sourceParagraphs']) for w in inputs['works'] if not os.environ.get('BENCHMARK_WORK_ID') or w['id']==os.environ['BENCHMARK_WORK_ID'])
(OUT/filename).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
