#!/usr/bin/env python3
"""Makes the vendor voices with OpenAI text-to-speech and saves them as game/audio/<id>.mp3.
Only lines that have no mp3 yet are made. No packages needed (Python 3 standard library).

  OPENAI_API_KEY=sk-... python3 tools/make_audio.py              # make every missing line
  OPENAI_API_KEY=sk-... python3 tools/make_audio.py --only lupe_ # only ids starting with "lupe_"
  OPENAI_API_KEY=sk-... python3 tools/make_audio.py --redo lupe_greet_am,rosa_bye   # remake these
Optional: OPENAI_API_BASE (default https://api.openai.com/v1), TTS_MODEL (default gpt-4o-mini-tts)."""
import argparse, json, os, sys, time, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument("--only", default="", help="only ids that start with this text")
ap.add_argument("--redo", default="", help="comma-separated ids to remake even if they exist")
a = ap.parse_args()

key = os.environ.get("OPENAI_API_KEY", "").strip()
if not key:
    sys.exit("Set OPENAI_API_KEY first (in GitHub: Settings > Secrets and variables > Actions).")
base = os.environ.get("OPENAI_API_BASE", "https://api.openai.com/v1").rstrip("/")
model = os.environ.get("TTS_MODEL", "gpt-4o-mini-tts")
data = json.load(open(os.path.join(ROOT, "game", "data.json"), encoding="utf-8"))
out = os.path.join(ROOT, "game", "audio"); os.makedirs(out, exist_ok=True)
redo = {x.strip() for x in a.redo.split(",") if x.strip()}
bad = redo - set(data["lines"])
if bad: sys.exit("Unknown line id(s): " + ", ".join(sorted(bad)))

todo = [i for i in data["lines"] if i in redo or (i.startswith(a.only) and not os.path.isfile(os.path.join(out, i + ".mp3")))]
print(f"{len(todo)} of {len(data['lines'])} lines to make")

def speak(i):
    L = data["lines"][i]; V = data["vendors"][L["v"]]
    body = json.dumps({"model": model, "voice": V["voice"], "input": L["es"], "instructions": V["instructions"], "response_format": "mp3"}).encode()
    for attempt in range(5):
        req = urllib.request.Request(base + "/audio/speech", data=body, headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                mp3 = r.read()
            if len(mp3) < 500: raise RuntimeError("answer too small")
            tmp = os.path.join(out, "." + i + ".tmp"); open(tmp, "wb").write(mp3); os.replace(tmp, os.path.join(out, i + ".mp3"))
            return
        except urllib.error.HTTPError as e:
            if e.code in (401, 403): sys.exit(f"OpenAI refused the key (HTTP {e.code}). Check the secret.")
            if e.code == 429 or e.code >= 500: time.sleep(2 + attempt * 3); continue
            sys.exit(f"{i}: OpenAI said HTTP {e.code}")
        except Exception as e:
            time.sleep(2 + attempt * 3)
    sys.exit(f"{i}: gave up after 5 tries")

for n, i in enumerate(todo, 1):
    speak(i)
    if n % 20 == 0 or n == len(todo): print(f"  {n}/{len(todo)}")
print("done")
