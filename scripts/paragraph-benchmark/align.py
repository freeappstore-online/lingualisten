"""Posthoc mapping of frozen translations; syntax/coverage is not semantic approval."""
import json,pathlib,time,urllib.request,os
OUT=pathlib.Path(__file__).resolve().parents[2]/'docs/paragraph-benchmark'
data=json.loads((OUT/'sentence-spans.json').read_text())
p=next(p for m in data['models'] if m['file']=='opus-raw.json' for p in m['paragraphs'] if 'dog-and-the-shadow' in p['workId'])
if os.environ.get('ALIGNMENT_INPUT'):p=json.loads((OUT/os.environ['ALIGNMENT_INPUT']).read_text())
prompt='Align these fixed English and Chinese sentences by meaning. Never rewrite texts. Return ONLY JSON: {"groups":[{"sourceIds":[0],"targetIds":[0]}],"unmatchedSourceIds":[],"unmatchedTargetIds":[],"semanticProblems":[]}. Zero-based IDs; each must appear exactly once in groups or unmatched lists. Allow many-to-many groups. Do not assume matching counts imply matching meaning. Identify mistranslations in semanticProblems.\nEnglish:\n'+json.dumps([{'id':s['id'],'text':s['text']} for s in p['sourceSentences']],ensure_ascii=False)+'\nChinese:\n'+json.dumps([{'id':s['id'],'text':s['text']} for s in p['targetSentences']],ensure_ascii=False)
request={'model':os.environ.get('ALIGNMENT_MODEL','qwen2.5:1.5b'),'stream':True,'format':'json','messages':[{'role':'user','content':prompt}],'options':{'temperature':0,'seed':37,'num_ctx':4096,'num_predict':700,'num_thread':6},'keep_alive':'0s'}
start=time.monotonic()
req=urllib.request.Request('http://127.0.0.1:11435/api/chat',data=json.dumps(request).encode(),headers={'Content-Type':'application/json'})
content='';response=None
checkpoint=OUT/(os.environ.get('ALIGNMENT_OUTPUT','alignment-probe-raw.json').replace('-raw.json','-partial.json'))
try:
 with urllib.request.urlopen(req,timeout=900) as stream:
  for line in stream:
   chunk=json.loads(line);content+=chunk.get('message',{}).get('content','')
   checkpoint.write_text(json.dumps({'status':'running','request':request,'partialText':content,'elapsedSeconds':time.monotonic()-start},ensure_ascii=False,indent=2)+'\n')
   if time.monotonic()-start>900:raise TimeoutError('900-second alignment deadline')
   if chunk.get('error'):raise RuntimeError(chunk['error'])
   if chunk.get('done'):
    response={**chunk,'message':{'role':'assistant','content':content}};break
 if response is None:raise RuntimeError('Alignment stream ended without done response')
except Exception as error:
 failure={'status':'failed','paragraph':p,'request':request,'elapsedSeconds':time.monotonic()-start,'error':str(error),'partialText':content}
 (OUT/os.environ.get('ALIGNMENT_OUTPUT','alignment-probe-raw.json')).write_text(json.dumps(failure,ensure_ascii=False,indent=2)+'\n')
 raise
result={'method':'Local Qwen posthoc mapping; no translation rewriting; structural checks are NOT semantic approval.','paragraph':p,'request':request,'response':response,'elapsedSeconds':time.monotonic()-start}
try:
 parsed=json.loads(response['message']['content']);result['parsed']=parsed
 for key in ['source','target']:
  ids=[i for g in parsed.get('groups',[]) for i in g.get(key+'Ids',[])]+parsed.get('unmatched'+key.title()+'Ids',[])
  result[key+'ExactlyOnceCoverage']=sorted(ids)==list(range(len(p[key+'Sentences'])))
 if p.get('expectedGroups'):
  canonical=lambda gs:sorted((tuple(sorted(g['sourceIds'])),tuple(sorted(g['targetIds']))) for g in gs)
  result['expectedGroupingMatch']=canonical(parsed['groups'])==canonical(p['expectedGroups'])
except (ValueError,TypeError,KeyError) as error:result['parseError']=str(error)
(OUT/os.environ.get('ALIGNMENT_OUTPUT','alignment-probe-raw.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)

if checkpoint.exists():
 saved=json.loads(checkpoint.read_text())
 if saved['partialText']==response['message']['content']:checkpoint.unlink()
