"""Source-reference English word times; diagnostic candidates, never audio certification.
MMS model is research-only and is not bundled with the application.
"""
import argparse, hashlib, json, pathlib, re, subprocess, unicodedata, certifi, os
os.environ.setdefault('SSL_CERT_FILE', certifi.where())
import numpy as np
import torch, torchaudio
from torchaudio.pipelines import MMS_FA
p = argparse.ArgumentParser()
p.add_argument('corpus', type=pathlib.Path)
p.add_argument('output', type=pathlib.Path)
p.add_argument('--ids', nargs='+', help='Measure only these case IDs after a targeted audio repair')
args = p.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
manifest = json.loads((args.corpus / 'manifest.json').read_text())
torch.set_num_threads(2)
model = MMS_FA.get_model(dl_kwargs={'progress': False}).eval()
tokenizer, aligner, labels = MMS_FA.get_tokenizer(), MMS_FA.get_aligner(), MMS_FA.get_labels()
summary = []
for row in manifest['cases']:
    if row.get('status') != 'rendered' or row['language'] != 'en': continue
    if args.ids and str(row['id']) not in args.ids: continue
    source = args.corpus / row['file']
    assert hashlib.sha256(source.read_bytes()).hexdigest() == row['sha256'], 'WAV source hash changed'
    text = row['text']; words = []; coverage = set()
    for match in re.finditer(r"[A-Za-z]+(?:['’][A-Za-z]+)*", text):
        start, end = match.span(); coverage.update(range(start, end))
        words.append({'text': match[0], 'from': len(text[:start].encode('utf-16-le')) // 2,
                      'to': len(text[:end].encode('utf-16-le')) // 2,
                      'normalized': match[0].lower().replace('’', "'")})
    assert words and all(i in coverage for i, c in enumerate(text) if unicodedata.category(c)[0] in 'LN'), 'Unrepresented source word'
    pcm = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(source), '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'])
    waveform = torch.from_numpy(np.frombuffer(pcm, dtype='<f4').copy()).unsqueeze(0)
    with torch.inference_mode(): emission, _ = model(waveform)
    spans = aligner(emission[0], tokenizer([w['normalized'] for w in words]))
    ratio = waveform.shape[1] / 16000 / emission.shape[1]; measured = []
    for word, tokens in zip(words, spans):
        assert tokens
        weight = sum(t.end - t.start for t in tokens)
        measured.append({**word, 'start': tokens[0].start * ratio, 'end': tokens[-1].end * ratio,
                         'score': sum(t.score * (t.end - t.start) for t in tokens) / weight,
                         'minTokenScore': min(t.score for t in tokens),
                         'tokens': [{'label': labels[t.token], 'start': t.start * ratio, 'end': t.end * ratio, 'score': t.score} for t in tokens]})
    control = aligner(emission[0], tokenizer(['music'] * len(words)))
    control_scores = [sum(t.score * (t.end - t.start) for t in spans) / sum(t.end - t.start for t in spans) for spans in control]
    duration = waveform.shape[1] / 16000
    for index, word in enumerate(measured):
        assert 0 <= word['start'] < word['end'] <= duration
        if index: assert word['start'] >= measured[index - 1]['end']
    suspect = [w for w in measured if w['score'] < .65 or w['minTokenScore'] < .05]
    report = {'id': row['id'], 'text': text, 'wavSha256': row['sha256'], 'duration': duration,
              'method': 'MMS_FA source-reference CTC alignment', 'modelLicense': 'CC-BY-NC4.0 research diagnostics',
              'torchVersion': torch.__version__, 'torchaudioVersion': torchaudio.__version__,
              'sourceProvenance': {k: manifest.get(k) for k in ['appSourceCommit', 'platformSourceCommit', 'engine', 'model', 'modelVersion', 'voice']},
              'negativeControlMeanScore': sum(control_scores) / len(control_scores),
              'minimumWordScore': min(w['score'] for w in measured),
              'meanWordScore': sum(w['score'] for w in measured) / len(measured),
              'reviewWords': [{'text': w['text'], 'score': w['score'], 'minTokenScore': w['minTokenScore']} for w in suspect], 'words': measured}
    (args.output / f"{row['id']}.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    item = {k: report[k] for k in ['id', 'minimumWordScore', 'meanWordScore', 'negativeControlMeanScore', 'reviewWords']}
    summary.append(item)
    (args.output / 'summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(item, ensure_ascii=False), flush=True)
