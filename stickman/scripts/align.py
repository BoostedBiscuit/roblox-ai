"""Word timings for a narration the owner made and uploaded (no ElevenLabs timestamps).
Usage: python3 scripts/align.py <ep> <narration.mp3>  ->  episodes/<ep>/align.json (one entry per spoken token in shots.json, in order)
Offline forced alignment with PocketSphinx (pip install pocketsphinx; its English acoustic model ships inside the package).
Tagalog words get a spelling-to-sound pronunciation in the English phone set; English words use the CMU dictionary.
Audio tags ([coughs], [sighs]...) become an optional [NOISE] slot so the cough or sigh isn't stretched over a word."""
import json, os, re, subprocess, sys
import pocketsphinx as ps

ep, mp3 = sys.argv[1], sys.argv[2]
shots = json.load(open(f"episodes/{ep}/shots.json"))
TAG = re.compile(r"^\[[^\]]*\]$")
ENGLISH = {"taxi", "driver", "drive", "white", "lady", "new", "city", "reporter", "hit", "and", "run"}
SPECIAL = {"mga": "M AH NG AA", "ng": "N AH NG", "quezon": "K EH S OW N", "manila": "M AH N IY L AH"}

def g2p(w):   # Tagalog spelling -> ARPAbet (Tagalog spelling is close to phonetic)
    if w in SPECIAL: return SPECIAL[w]
    out, i = [], 0
    V = {"a": "AA", "e": "EH", "i": "IY", "o": "OW", "u": "UW"}
    C = {"b": "B", "d": "D", "g": "G", "h": "HH", "k": "K", "l": "L", "m": "M", "n": "N", "p": "P", "r": "R", "s": "S",
         "t": "T", "w": "W", "y": "Y", "c": "K", "f": "F", "j": "JH", "v": "V", "z": "Z", "q": "K", "x": "K S"}
    while i < len(w):
        two = w[i:i + 2]
        if two == "ng": out.append("NG"); i += 2; continue
        if two == "ch" or two == "ts": out.append("CH"); i += 2; continue
        c = w[i]
        if c in V: out.append(V[c])
        elif c in C: out.append(C[c])
        i += 1
    return " ".join(out)

# tokens in order: (shot id, index in shot, kind, dict word)
items = []
for s in shots:
    for k, t in enumerate((s.get("say") or s["text"]).split()):
        if TAG.match(t): items.append((s["id"], k, "tag", "[NOISE]")); continue
        for part in t.replace("_", " ").split():
            core = re.sub(r"[^a-z\-]", "", part.lower().replace("’", "'").replace("'", ""))
            for j, piece in enumerate([p for p in core.split("-") if p]):
                items.append((s["id"], k, "word", piece))

wav = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
cmu = {}
for line in open(os.path.join(ps.get_model_path(), "en-us", "cmudict-en-us.dict")):
    w, ph = line.split(" ", 1); cmu.setdefault(w, ph.strip())
dpath = f"episodes/{ep}/align.dict"   # only this video's words, so a Tagalog word never gets an English reading
with open(dpath, "w") as f:
    for w in sorted({w for *_, kind, w in items if kind == "word"}):
        f.write(f"{w} {cmu[w] if w in ENGLISH and w in cmu else g2p(w)}\n")
dec = ps.Decoder(dict=dpath, loglevel="ERROR")
dec.set_align_text(" ".join(w for *_, w in items))
dec.start_utt(); dec.process_raw(wav, full_utt=True); dec.end_utt()
segs = [(sg.word, sg.start_frame / 100, (sg.end_frame + 1) / 100) for sg in dec.seg()]
words = [x for x in segs if x[0] not in ("<s>", "</s>", "<sil>", "[NOISE]", "[SPEECH]")]
nword = sum(1 for i in items if i[2] == "word")
if len(words) != nword: sys.exit(f"alignment failed: {len(words)} of {nword} words placed")

# token times (one per say-token; tags None), pieces of hyphenated words joined back
wi, tok = 0, {}
for sid, k, kind, w in items:
    if kind != "word": continue
    a, b = words[wi][1], words[wi][2]; wi += 1
    t = tok.get((sid, k)); tok[(sid, k)] = (a, b) if not t else (t[0], b)

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], capture_output=True, check=True).stdout
import array; x = array.array("f"); x.frombytes(pcm); SR = 44100; total = len(x) / SR

# scenes: each cut right after the previous scene's last word, so a sigh or cough before a scene's first word stays with that scene
scenes = sorted({s["scene"] for s in shots})
first = {sc: min(tok[(s["id"], k)][0] for s in shots if s["scene"] == sc for k in range(len(s["say"].split())) if (s["id"], k) in tok) for sc in scenes}
last = {sc: max(tok[(s["id"], k)][1] for s in shots if s["scene"] == sc for k in range(len(s["say"].split())) if (s["id"], k) in tok) for sc in scenes}
bound = {scenes[0]: 0.0}
for a, b in zip(scenes, scenes[1:]): bound[b] = round(min(last[a] + 0.15, first[b] - 0.05), 3)
send = {sc: (bound[scenes[i + 1]] if i + 1 < len(scenes) else total) for i, sc in enumerate(scenes)}

out = f"episodes/{ep}/voice"; os.makedirs(out, exist_ok=True)
for sc in scenes:   # one audio file per scene (cut from the owner's upload)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ss", f"{bound[sc]:.3f}", "-to", f"{send[sc]:.3f}", "-c:a", "libmp3lame", "-b:a", "192k", f"{out}/scene{sc:02d}.mp3"], check=True)

timing = []
for i, s in enumerate(shots):
    toks = s["say"].split(); my = [tok[(s["id"], k)] for k in range(len(toks)) if (s["id"], k) in tok]
    sc = s["scene"]; firstOfScene = i == 0 or shots[i - 1]["scene"] != sc
    start = bound[sc] if firstOfScene else max(0, my[0][0] - 0.04)
    timing.append({"id": s["id"], "start": round(start, 3), "my": my, "text": s["text"].split()})
for i, t in enumerate(timing):
    end = timing[i + 1]["start"] if i + 1 < len(timing) else total
    ws, my = t.pop("text"), t.pop("my")
    if len(ws) != len(my): print(f"  ! shot {t['id']}: {len(ws)} caption words vs {len(my)} spoken")
    st = [my[min(len(my) - 1, j * len(my) // len(ws))][0] for j in range(len(ws))]
    t["end"] = round(end, 3)
    t["words"] = [{"w": w, "start": round(st[j], 3), "end": round(st[j + 1] if j + 1 < len(st) else min(end, my[-1][1] + 0.25), 3)} for j, w in enumerate(ws)]
json.dump({"voice": "Lolo (grumpy), ElevenLabs grK1yPBFfxnBMCVO5jbS, made and uploaded by the owner", "aligned": "PocketSphinx forced alignment (scripts/align.py)",
           "total": round(total, 3), "scenes": [{"scene": sc, "start": bound[sc], "end": round(send[sc], 3)} for sc in scenes], "shots": timing},
          open(f"episodes/{ep}/timing.json", "w"), indent=1)

# voice.wav: the upload as is (its own pauses), peak -1 dB
import struct, wave
pk = max(abs(v) for v in x) or 1; g = 0.89 / pk
os.makedirs(f"public/{ep}", exist_ok=True)
with wave.open(f"public/{ep}/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(array.array("h", (max(-32768, min(32767, int(v * g * 32767))) for v in x)).tobytes())

# tag check (measured, not heard): is there sound where a cough/sigh/wheeze tag sits; is [shouting]/[quietly] louder/quieter than the line before
def rms(a, b):
    seg = x[int(a * SR):int(b * SR)]; return (sum(v * v for v in seg) / max(1, len(seg))) ** 0.5
def db(v): import math; return 20 * math.log10(max(v, 1e-9) / pk)
def audible(a, b):   # seconds above -30 dB (re peak) in 20 ms frames
    n, F = 0, int(0.02 * SR)
    for f in range(int(a * SR), int(b * SR) - F, F):
        if db(rms(f / SR, (f + F) / SR)) > -30: n += 1
    return n * 0.02
flat = []
for s in shots:
    for k, t in enumerate(s["say"].split()): flat.append((s["scene"], t, tok.get((s["id"], k))))
rep = []
for i, (sc, t, tt) in enumerate(flat):
    if tt is not None: continue
    prev = next((f[2] for f in reversed(flat[:i]) if f[2]), (0, 0)); nxt = next((f[2] for f in flat[i + 1:] if f[2]), (total, total))
    a, b = prev[1], nxt[0]
    nxt_words = [f[2] for f in flat[i + 1:] if f[2]][:3]; prv_words = [f[2] for f in flat[:i] if f[2]][-3:]
    lv = lambda ws: db(rms(ws[0][0], ws[-1][1])) if ws else None
    rep.append({"scene": sc, "tag": t, "gap": [round(a, 2), round(b, 2)], "sound_in_gap_s": round(audible(a, b), 2),
                "level_after_db": round(lv(nxt_words), 1) if nxt_words else None, "level_before_db": round(lv(prv_words), 1) if prv_words else None})
json.dump({"segments": segs, "tags": rep}, open(f"episodes/{ep}/align.json", "w"), indent=0)
for r in rep: print(r)
print(f"total {total:.2f} s, {len(scenes)} scene files in {out}/, timing.json + public/{ep}/voice.wav written")
