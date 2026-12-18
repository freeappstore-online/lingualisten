"""Compare both pronunciations against the same GHA waveform, not a generated transcript.

Research diagnostics only. MMS_FA (CC-BY-NC 4.0) is never bundled in the app.
Run in the same pinned uv environment as ctc-align.py; inputs are the untouched
mandarin-pronunciation-probes GHA artifact and its hash-bound manifest.
"""
import argparse
import hashlib
import json
import os
import pathlib
import re
import subprocess

import certifi
import jieba
import numpy as np
import torch
from pypinyin import lazy_pinyin
from torchaudio.pipelines import MMS_FA

os.environ.setdefault("SSL_CERT_FILE", certifi.where())
parser = argparse.ArgumentParser()
parser.add_argument("corpus", type=pathlib.Path)
parser.add_argument("output", type=pathlib.Path)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
manifest = json.loads((args.corpus / "manifest.json").read_text())
torch.set_num_threads(2)
model = MMS_FA.get_model(dl_kwargs={"progress": False}).eval()
tokenizer, aligner, labels = MMS_FA.get_tokenizer(), MMS_FA.get_aligner(), MMS_FA.get_labels()
results = []
for row in manifest["cases"]:
    source = args.corpus / row["file"]
    assert hashlib.sha256(source.read_bytes()).hexdigest() == row["sha256"], "WAV hash changed"
    text = row["text"]
    words = []
    for word, start, end in jieba.tokenize(text):
        roman = re.sub("[^a-z']", "", "".join(lazy_pinyin(word)).lower())
        if roman:
            words.append({"text": word, "normalized": roman, "from": start, "to": end})
    pcm = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(source), "-ar", "16000", "-ac", "1", "-f", "f32le", "-",
    ])
    waveform = torch.from_numpy(np.frombuffer(pcm, dtype="<f4").copy()).unsqueeze(0)
    with torch.inference_mode():
        emission, _ = model(waveform)
    ratio = waveform.shape[1] / 16000 / emission.shape[1]
    comparisons = []
    for reading in ["goubuzhao", "goubuzhe"]:
        reference = [reading if w["text"] == "够不着" else w["normalized"] for w in words]
        spans = aligner(emission[0], tokenizer(reference))
        for word, tokens in zip(words, spans):
            if word["text"] != "够不着":
                continue
            weight = sum(t.end - t.start for t in tokens)
            comparisons.append({
                "reference": reading,
                "score": sum(t.score * (t.end - t.start) for t in tokens) / weight,
                "minTokenScore": min(t.score for t in tokens),
                "start": tokens[0].start * ratio,
                "end": tokens[-1].end * ratio,
                "tokens": [{"label": labels[t.token], "start": t.start * ratio,
                            "end": t.end * ratio, "score": t.score} for t in tokens],
            })
    if "够不着" in text:
        assert len(comparisons) == 2, "Phrase was not represented as one comparison unit"
    report = {**row, "duration": waveform.shape[1] / 16000, "comparisons": comparisons,
              "platformSourceCommit": manifest["platformSourceCommit"],
              "method": "MMS_FA CTC alignment: competing references on identical audio emissions",
              "modelLicense": "CC-BY-NC 4.0, research diagnostics only"}
    results.append(report)
    (args.output / "comparison.json").write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"id": row["id"], "frontend": row["frontend"],
                      "comparisons": [{k: c[k] for k in ["reference", "score", "minTokenScore"]}
                                      for c in comparisons]}, ensure_ascii=False), flush=True)
