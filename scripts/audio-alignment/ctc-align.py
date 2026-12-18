"""Source-reference multilingual alignment. Diagnostics only; never audio certification."""
import hashlib,json,pathlib,re,subprocess,urllib.request,wave
import jieba, numpy as np, torch,torchaudio,uroman
from pypinyin import lazy_pinyin
from torchaudio.pipelines import MMS_FA
out=pathlib.Path('word-alignment-results');out.mkdir(exist_ok=True)
rows=json.load(open('scripts/audio-alignment/fox-recordings.json'))
torch.set_num_threads(2)
model=MMS_FA.get_model(dl_kwargs={'progress':False}).eval(); tokenizer=MMS_FA.get_tokenizer();aligner=MMS_FA.get_aligner();roman=uroman.Uroman()
results=[]
for i,row in enumerate(rows):
    if row['lang']!='zh':continue
    text=row['text'];artifact=row['artifact'];raw=urllib.request.urlopen(urllib.request.Request(artifact['url'],headers={'User-Agent':'LinguaListen-alignment/1'}),timeout=90).read()
    assert hashlib.sha256(raw).hexdigest()==artifact['sha256'],'Artifact changed'
    encoded=out/f'{i}.m4a';encoded.write_bytes(raw)
    pcm=subprocess.check_output(['ffmpeg','-v','error','-i',str(encoded),'-ar','16000','-ac','1','-f','f32le','-'])
    waveform=torch.from_numpy(np.frombuffer(pcm,dtype='<f4').copy()).unsqueeze(0)
    words=[]
    for word,start,end in jieba.tokenize(text):
        normalized=row.get('pronunciationOverrides',{}).get(word,re.sub('[^a-z\x27]','', ''.join(lazy_pinyin(word)).lower()))
        if normalized:words.append({'text':word,'from':len(text[:start].encode('utf-16-le'))//2,'to':len(text[:end].encode('utf-16-le'))//2,'normalized':normalized})
    with torch.inference_mode(): emission,_=model(waveform)
    spans=aligner(emission[0],tokenizer([w['normalized'] for w in words]))
    ratio=waveform.shape[1]/16000/emission.shape[1]
    measured=[]
    for word,tokens in zip(words,spans):
        assert tokens
        weight=sum(t.end-t.start for t in tokens)
        score=sum(t.score*(t.end-t.start) for t in tokens)/weight
        measured.append({**word,'start':tokens[0].start*ratio,'end':tokens[-1].end*ratio,'score':score,'minTokenScore':min(t.score for t in tokens)})
    control_spans=aligner(emission[0],tokenizer(['music']*len(words)))
    control_scores=[sum(t.score*(t.end-t.start) for t in spans)/sum(t.end-t.start for t in spans) for spans in control_spans]
    control_mean=sum(control_scores)/len(control_scores)
    pronunciation_comparison=[]
    if row.get('pronunciationOverrides'):
        default_words=[re.sub('[^a-z\x27]','', ''.join(lazy_pinyin(w['text'])).lower()) for w in words]
        default_spans=aligner(emission[0],tokenizer(default_words))
        for word,default,tokens in zip(measured,default_words,default_spans):
            if default==word['normalized']:continue
            weight=sum(t.end-t.start for t in tokens)
            pronunciation_comparison.append({'text':word['text'],'expected':word['normalized'],'expectedScore':word['score'],'romanizerDefault':default,'defaultScore':sum(t.score*(t.end-t.start) for t in tokens)/weight})
    report={'negativeControlMeanScore':control_mean,'pronunciationOverrides':row.get('pronunciationOverrides',{}),'pronunciationComparison':pronunciation_comparison,'language':row['lang'],'text':text,'artifact':artifact,'duration':waveform.shape[1]/16000,'method':'MMS_FA CTC source-reference alignment + pypinyin0.53.0/jieba0.42.1','modelLicense':'CC-BY-NC4.0 (research diagnostics)','words':measured,'minimumWordScore':min(w['score'] for w in measured),'meanWordScore':sum(w['score'] for w in measured)/len(measured)}
    results.append(report)
    (out/'alignment.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
    print(json.dumps({'index':i,'words':len(measured),'minScore':report['minimumWordScore'],'meanScore':report['meanWordScore']},ensure_ascii=False),flush=True)
