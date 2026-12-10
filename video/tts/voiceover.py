"""Generate the v2 voiceover with Chatterbox (MIT, Resemble AI), on the GPU if PyTorch sees one, else the CPU.

Each script line is generated as a few takes with different delivery settings, so the best one can be
picked by ear. Run from video/:  .tts/Scripts/python.exe tts/voiceover.py [line numbers...] [slow]
Uses the GPU when PyTorch sees one.
Outputs: public/vo/line-<n>-take-<k>.wav and public/vo/takes.json (durations and settings).
"""
import json
import sys
import time
from pathlib import Path

import torch
import torchaudio as ta
from chatterbox.tts import ChatterboxTTS

LINES = {
    1: "Your dev servers don't sleep.",
    2: "At two in the morning, they're still running, and still on the bill.",
    3: "EcoScheduler turns them off when nobody needs them.",
    4: "Pick the days and the hours, and it writes the EventBridge rules for you.",
    5: "Weekdays, eight to seven: that's a hundred and thirteen hours off, every week.",
    6: "Each run assumes a role in your AWS account, so there are no stored keys.",
    7: "Try any schedule as a dry run first. Every stop and start is logged.",
    8: "And roles keep admins, developers and finance in their own lane.",
    9: "EcoScheduler. Open source, on GitHub.",
}

# delivery settings per take: (exaggeration, cfg_weight). Lower cfg slows and steadies the read;
# a little more exaggeration adds energy. Chatterbox's tips put narration near 0.5 / 0.5.
TAKES = [(0.5, 0.5), (0.6, 0.4), (0.45, 0.35)]
# "slow" mode: extra takes 4 and 5 with a lower cfg weight, which slows and steadies the read
SLOW_TAKES = [(0.5, 0.3), (0.4, 0.25)]
SEED = 1234

out = Path("public/vo")
out.mkdir(parents=True, exist_ok=True)
manifest_path = out / "takes.json"
manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}

slow = "slow" in sys.argv[1:]
wanted = [int(a) for a in sys.argv[1:] if a.isdigit()] or list(LINES)
takes = list(enumerate(SLOW_TAKES, start=len(TAKES) + 1)) if slow else list(enumerate(TAKES, start=1))
device = "cuda" if torch.cuda.is_available() else "cpu"
torch.set_num_threads(max(1, torch.get_num_threads()))
t0 = time.time()
model = ChatterboxTTS.from_pretrained(device=device)
print(f"model loaded on {device} in {time.time() - t0:.0f}s, sample rate {model.sr}", flush=True)

for n in wanted:
    for k, (exaggeration, cfg) in takes:
        torch.manual_seed(SEED + n * 10 + k)
        t = time.time()
        wav = model.generate(LINES[n], exaggeration=exaggeration, cfg_weight=cfg)
        path = out / f"line-{n}-take-{k}.wav"
        ta.save(str(path), wav, model.sr)
        dur = wav.shape[-1] / model.sr
        manifest[f"{n}-{k}"] = {"line": n, "take": k, "text": LINES[n], "exaggeration": exaggeration, "cfg_weight": cfg,
                                "seconds": round(dur, 2), "file": path.name}
        manifest_path.write_text(json.dumps(manifest, indent=1))
        print(f"line {n} take {k}: {dur:.2f}s audio in {time.time() - t:.0f}s", flush=True)

print(f"done in {time.time() - t0:.0f}s", flush=True)
