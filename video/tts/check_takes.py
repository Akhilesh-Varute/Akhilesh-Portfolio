"""Check every voiceover take by ear-proxy: transcribe it with Whisper and compare it with the script line,
then measure pace, leading/trailing silence and peak level. Writes public/vo/review.json and picks a take per line.
Run from video/:  .tts/Scripts/python.exe tts/check_takes.py
"""
import json
import re
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

vo = Path("public/vo")
takes = json.loads((vo / "takes.json").read_text())
model = WhisperModel("small.en", device="cpu", compute_type="int8")

norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()
# Whisper writes numbers as digits; the script spells some out
NUM = {"2": "two", "113": "a hundred and thirteen", "8": "eight", "7": "seven", "6": "six"}


def words(s: str) -> list[str]:
    for d, w in NUM.items():
        s = re.sub(rf"\b{d}\b", w, s)
    return norm(s)


review = {}
for key, t in sorted(takes.items(), key=lambda kv: (kv[1]["line"], kv[1]["take"])):
    audio, sr = sf.read(vo / t["file"])
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    segs, _ = model.transcribe(str(vo / t["file"]), language="en", beam_size=5)
    heard = " ".join(s.text.strip() for s in segs)
    match = SequenceMatcher(None, words(t["text"]), words(heard)).ratio()
    loud = np.where(np.abs(audio) > 0.02)[0]
    lead = loud[0] / sr if len(loud) else 0
    tail = (len(audio) - loud[-1]) / sr if len(loud) else 0
    speech = (loud[-1] - loud[0]) / sr if len(loud) else 0
    wps = len(norm(t["text"])) / speech if speech else 0
    review[key] = {**t, "heard": heard, "match": round(match, 3), "speech_s": round(speech, 2),
                   "words_per_s": round(wps, 2), "lead_s": round(lead, 2), "tail_s": round(tail, 2),
                   "peak": round(float(np.abs(audio).max()), 3)}
    print(f"{key}: match {match:.2f}  {wps:.1f} w/s  peak {np.abs(audio).max():.2f}  | {heard}", flush=True)

# a pick per line: the closest transcript first, then the pace nearest a calm narration (about 2.7 words a second)
picks = {}
for n in sorted({r["line"] for r in review.values()}):
    rows = [r for r in review.values() if r["line"] == n]
    best = max(rows, key=lambda r: (round(r["match"], 2), -abs(r["words_per_s"] - 2.7)))
    picks[n] = best["file"]
(vo / "review.json").write_text(json.dumps({"takes": review, "picks": picks}, indent=1))
print("picks:", picks)
