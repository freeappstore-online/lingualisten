"""Posthoc mapping of frozen translations; syntax/coverage is not semantic approval."""
import json,pathlib,time,urllib.request
OUT=pathlib.Path(__file__).resolve().parents[2]/'docs/paragraph-benchmark'
data=json.loads((OUT/'sentence-spans.json').read_text())
p=next(p for m in data['models'] if m['file']=='opus-raw.json' for p in m['paragraphs'] if 'dog-and-the-shadow' in p['workId'])
prompt='Align these fixed English and Chinese sentences by meaning. Never rewrite texts. Return ONLY JSON: {"groups":[{"sourceIds":[0],"targetIds":[0]}],"unmatchedSourceIds":[],"unmatchedTargetIds":[],"semanticProblems":[]}. Zero-based IDs; each must appear exactly once in groups or unmatched lists. Allow many-to-many groups. Do not assume matching counts imply matching meaning. Identify mistranslations in semanticProblems.\nEnglish:\n'+json.dumps(p['sourceSentences'],ensure_ascii=False)+'\nChinese:\n'+json.dumps(p['targetSentences'],ensure_ascii=False)
request={'model':'qwen2.5:1.5b','stream':False,'format':'json','messages':[{'role':'user','content':prompt}],'options':{'temperature':0,'seed':37,'num_ctx':4096,'num_predict':700,'num_thread':6},'keep_alive':'0s'}
start=time.monotonic()
req=urllib.request.Request('http://127.0.0.1:11435/api/chat',data=json.dumps(request).encode(),headers={'Content-Type':'application/json'})
with urllib.request.urlopen(req,timeout=900) as r:response=json.load(r)
result={'method':'Local Qwen posthoc mapping; no translation rewriting; structural checks are NOT semantic approval.','paragraph':p,'request':request,'response':response,'elapsedSeconds':time.monotonic()-start}
try:
 parsed=json.loads(response['message']['content']);result['parsed']=parsed
 for key in ['source','target']:
  ids=[i for g in parsed.get('groups',[]) for i in g.get(key+'Ids',[])]+parsed.get('unmatched'+key.title()+'Ids',[])
  result[key+'ExactlyOnceCoverage']=sorted(ids)==list(range(len(p[key+'Sentences'])))
except (ValueError,TypeError,KeyError) as error:result['parseError']=str(error)
(OUT/'alignment-probe-raw.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)
