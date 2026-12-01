// Narration with ElevenLabs (the channel's voice; the free Kokoro version is kept as scripts/voice-kokoro.mjs).
// Usage: node scripts/voice.mjs ep2 [voice_id] [speed]        add --dry to only count the characters (nothing is sent), --only=1,5 for just those scenes
// Voice + settings: voice.json. Key: ELEVENLABS_API_KEY (never written to any file).
// Reads episodes/<ep>/shots.json (each shot: "text", optional "say" = how it is spoken, "_" joins words, e.g. "eighteen_seventy-five" for "1875",
//   optional "pause" = extra seconds of silence after the shot, no credits),
// writes (same files as the Kokoro version, so the rest of the skill is unchanged):
//   public/<ep>/voice.wav       the whole narration, no dead air (gap between lines from voice.json)
//   episodes/<ep>/timing.json   per shot: start, end (s) + per word: start, end (for one-word captions), from ElevenLabs' own timestamps
// Per shot (read from the first shot of each scene): "voice" = another ElevenLabs voice_id for that scene (a second speaker),
//   "pitch" (on any shot) = semitones to shift just that shot's part of the clip after generation (no credits; length and timestamps
//   unchanged), e.g. only the word "Lans!" in "This is Lans!".
// Every clip is cached in episodes/<ep>/voice/ (keyed by text + voice + settings): re-running never spends credits on unchanged lines.
// Credit guard: characters sent are logged in ../credits.json (repo root, shared with the other series); stops before MAX_CHARS (default 5000).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2), DRY = args.includes("--dry"), pos = args.filter((a) => !a.startsWith("--"));
const ONLY = (args.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);   // --only=1,5: generate just these scenes
const ep = pos[0] || "ep1";
// voice.json for the channel; episodes/<ep>/voice.json (if any) overrides it for one video (e.g. a different narrator)
const epCfg = path.join("episodes", ep, "voice.json");
const cfg = { ...JSON.parse(fs.readFileSync("voice.json", "utf8")), ...(fs.existsSync(epCfg) ? JSON.parse(fs.readFileSync(epCfg, "utf8")) : {}) };
const voiceId = pos[1] || cfg.narrator.voice_id, speed = Number(pos[2] || cfg.speed), tempo = Number(cfg.tempo || 1), GAP = Number(cfg.gap ?? 0.06);
const SR = 44100, CREDITS = path.join("..", "credits.json"), MAX = parseInt(process.env.MAX_CHARS || "5000", 10);
const shots = JSON.parse(fs.readFileSync(path.join("episodes", ep, "shots.json"), "utf8"));
const clipDir = path.join("episodes", ep, "voice");
const ffmpeg = (a, opts = {}) => { const bin = spawnSync("ffmpeg", ["-version"]).status === 0 ? ["ffmpeg"] : ["npx", "remotion", "ffmpeg"];
  const r = spawnSync(bin[0], [...bin.slice(1), "-hide_banner", "-loglevel", "error", ...a], { maxBuffer: 1 << 30, ...opts }); if (r.status !== 0) throw new Error("ffmpeg failed: " + r.stderr); return r.stdout; };

// what is sent to ElevenLabs: one request per SENTENCE (shots are joined until one ends with . ? or !), so a sentence split
// over two shots is still read in one breath; the shots are cut apart again with the word timestamps.
const settings = cfg.voice_settings ? { model_id: cfg.model_id, ...cfg.voice_settings } : { model_id: cfg.model_id, stability: cfg.stability, similarity_boost: cfg.similarity_boost, style: cfg.style, use_speaker_boost: cfg.use_speaker_boost, speed };
const TAG = /^\[[^\]]*\]$/;   // eleven_v3 audio tags ([coughs], [angry]…): sent to the voice, never captioned
const groups = []; let cur = [];
const byScene = shots.some((s) => s.scene !== undefined);   // "scene" in shots.json: one request (one audio file) per scene
for (let i = 0; i < shots.length; i++) { const s = shots[i]; cur.push(s);
  const end = byScene ? shots[i + 1]?.scene !== s.scene : /[.?!]["”']?$/.test(s.text.trim());
  if (end) { groups.push(cur); cur = []; } }
if (cur.length) groups.push(cur);
const jobs = groups.map((g) => {
  const parts = g.map((s) => ({ s, tokens: (s.say ?? s.text).trim().split(/\s+/) }));
  const tokens = parts.flatMap((p) => p.tokens), spoken = tokens.map((t) => t.replace(/_/g, " ")).join(" ");
  const vid = g[0].voice || voiceId;   // a second speaker for this scene (see the header)
  const key = crypto.createHash("sha1").update(JSON.stringify({ spoken, voiceId: vid, settings })).digest("hex").slice(0, 10);
  const id = (n) => String(n).padStart(2, "0"), base = path.join(clipDir, byScene ? `scene${id(g[0].scene)}_${key}` : `s${id(g[0].id)}${g.length > 1 ? "-" + id(g[g.length - 1].id) : ""}_${key}`);
  return { parts, tokens, spoken, mp3: base + ".mp3", al: base + ".json", label: byScene ? "scene " + g[0].scene : g.map((s) => s.id).join("+"), scene: g[0].scene, vid };
});
const missing = jobs.filter((j) => !fs.existsSync(j.mp3) || !fs.existsSync(j.al));
const todo = ONLY.length ? missing.filter((j) => ONLY.includes(String(j.scene))) : missing;
const need = todo.reduce((n, j) => n + j.spoken.length, 0);
const credits = (() => { try { return JSON.parse(fs.readFileSync(CREDITS, "utf8")); } catch { return { used: 0, log: [] }; } })();
console.log(`${ep}: ${shots.length} shots in ${jobs.length} sentences, ${todo.length} to generate = ${need} characters (credits.json: ${credits.used} used, MAX_CHARS ${MAX}), voice ${voiceId}, speed ${speed}`);
if (DRY) process.exit(0);
if (need && credits.used + need > MAX) throw new Error(`CREDIT GUARD: needs ${need} characters, ${credits.used} already used, MAX_CHARS is ${MAX}. Nothing was sent.`);

fs.mkdirSync(clipDir, { recursive: true });
for (const j of todo) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("No ELEVENLABS_API_KEY. Nothing was generated.");
  const { model_id, ...vs } = settings;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(j.vid)}/with-timestamps`, {
    method: "POST", headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ text: j.spoken, model_id, voice_settings: vs }),
  });
  if (!res.ok) throw new Error(`ElevenLabs HTTP ${res.status} on ${j.label}: ${(await res.text()).slice(0, 300)}`);
  const r = await res.json();
  if (!r.alignment) throw new Error(`no timestamps came back for ${j.label} (model ${settings.model_id}); captions need them`);
  fs.writeFileSync(j.mp3, Buffer.from(r.audio_base64, "base64"));
  fs.writeFileSync(j.al, JSON.stringify({ text: j.spoken, alignment: r.alignment }));
  credits.used += j.spoken.length; credits.log.push({ date: new Date().toISOString(), video: "stickman " + ep, shots: j.label, chars: j.spoken.length });
  fs.writeFileSync(CREDITS, JSON.stringify(credits, null, 2));
  console.log(`  shots ${j.label}: ${j.spoken.length} chars generated (credits used: ${credits.used}/${MAX})`);
}

// clip → mono float samples (tempo applied), trimmed of silence; word times from ElevenLabs' character timestamps
const decode = (f, pitch = 0) => { const k = 2 ** (pitch / 12), af = [...(pitch ? [`aresample=${SR},asetrate=${SR}*${k},aresample=${SR},atempo=${1 / k}`] : []), ...(tempo !== 1 ? [`atempo=${tempo}`] : [])];
  const b = ffmpeg(["-i", f, ...(af.length ? ["-af", af.join(",")] : []), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"]); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const shiftSeg = (seg, pitch) => {   // pitch-shift a piece of audio, same length (ffmpeg asetrate + atempo)
  const k = 2 ** (pitch / 12), tmp = path.join(clipDir, ".seg.f32");
  fs.writeFileSync(tmp, Buffer.from(seg.buffer, seg.byteOffset, seg.byteLength));
  const b = ffmpeg(["-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", tmp, "-af", `asetrate=${SR}*${k},aresample=${SR},atempo=${1 / k}`, "-f", "f32le", "-"]); fs.unlinkSync(tmp);
  const y = new Float32Array(b.buffer, b.byteOffset, Math.floor(b.length / 4)), out = new Float32Array(seg.length); out.set(y.subarray(0, seg.length)); return out;
};
const trimRange = (x) => { const F = SR / 100, n = Math.floor(x.length / F), e = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < F; k++) s += x[i * F + k] ** 2; e[i] = Math.sqrt(s / F); }
  const th = Math.max(...e) * 0.04; let a = 0, b = n - 1; while (a < b && e[a] < th) a++; while (b > a && e[b] < th) b--;
  return [Math.max(0, (a - 2) * F), Math.min(x.length, (b + 4) * F)]; };
function tokenTimes(j, al) {   // one entry per token; tags get null. Words are found in order in the alignment's letters, so it works
  const ch = al.characters || [], st = al.character_start_times_seconds, en = al.character_end_times_seconds;   // whether or not the alignment includes the tags
  const idx = []; let inTag = false;
  ch.forEach((c, i) => { if (c === "[") inTag = true; if (!inTag && /[\p{L}\p{N}]/u.test(c)) idx.push(i); if (c === "]") inTag = false; });
  const clean = idx.map((i) => ch[i].toLowerCase()).join("");
  let cur = 0;
  return j.tokens.map((t) => {
    if (TAG.test(t)) return null;
    const core = t.replace(/_/g, " ").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    const k = core ? clean.indexOf(core, cur) : -1;
    if (k < 0) return { start: st[idx[Math.min(cur, idx.length - 1)]] ?? 0, end: st[idx[Math.min(cur, idx.length - 1)]] ?? 0 };
    cur = k + core.length;
    return { start: st[idx[k]], end: en[idx[k + core.length - 1]] };
  });
}
if (missing.some((j) => !fs.existsSync(j.mp3) || !fs.existsSync(j.al))) {
  console.log(`generated what was asked; ${missing.filter((j) => !fs.existsSync(j.mp3)).length} scene(s) not generated yet, so voice.wav and timing.json are not built. Per-scene files: ${clipDir}/`);
  process.exit(0);
}
const parts = [], timing = []; let t = 0;
for (const j of jobs) {
  const raw = decode(j.mp3), [a, b] = trimRange(raw), x = raw.slice(a, b), dur = x.length / SR, off = a / SR;
  const tt = tokenTimes(j, JSON.parse(fs.readFileSync(j.al, "utf8")).alignment).map((o) => (o ? { start: Math.max(0, o.start / tempo - off), end: o.end / tempo - off } : null));
  let k = 0;   // first token of each shot
  const firstWord = (k0, n) => tt.slice(k0, k0 + n).find((o) => o);
  const cuts = j.parts.map((p, i) => { const w = firstWord(k, p.tokens.length); const c = { p, k, at: i === 0 || !w ? (i === 0 ? 0 : null) : Math.max(0, w.start - 0.04) }; k += p.tokens.length; return c; });
  cuts.forEach((c, i) => { if (c.at === null) c.at = cuts[i - 1].at + 0.5; });
  cuts.forEach((c, i) => {   // "pitch" on a shot: shift only that shot's samples (10 ms crossfade in and out, no clicks)
    const pitch = Number(c.p.s.pitch || 0); if (!pitch) return;
    const a0 = Math.round(c.at * SR), a1 = Math.min(x.length, Math.round((i + 1 < cuts.length ? cuts[i + 1].at : dur) * SR)), y = shiftSeg(x.slice(a0, a1), pitch), F = Math.min(441, (a1 - a0) >> 2);
    for (let n = 0; n < y.length; n++) { const w = Math.min(1, n / F, (y.length - 1 - n) / F); x[a0 + n] = x[a0 + n] * (1 - w) + y[n] * w; }
  });
  cuts.forEach((c, i) => {
    const end = i + 1 < cuts.length ? cuts[i + 1].at : dur, my = tt.slice(c.k, c.k + c.p.tokens.length).filter((o) => o), words = c.p.s.text.trim().split(/\s+/);
    if (words.length !== my.length) console.log(`  ⚠ shot ${c.p.s.id}: "text" has ${words.length} words, "say" has ${my.length}: caption times spread evenly. Join words in "say" with _ so the counts match.`);
    const starts = words.map((_, w) => (my[words.length === my.length ? w : Math.floor((w * my.length) / words.length)] || { start: c.at }).start);
    for (let w = 0; w < starts.length; w++) starts[w] = Math.min(Math.max(c.at, starts[w], w ? starts[w - 1] + 0.06 : 0), end);
    const ws = words.map((wd, w) => ({ w: wd, start: +(t + starts[w]).toFixed(3), end: +(t + (w + 1 < starts.length ? starts[w + 1] : end)).toFixed(3) }));
    timing.push({ id: c.p.s.id, start: +(t + c.at).toFixed(3), end: +(t + end).toFixed(3), words: ws });
    console.log(c.p.s.id, (end - c.at).toFixed(2) + "s", c.p.s.text);
  });
  const pause = Number(j.parts[j.parts.length - 1].s.pause || 0);   // "pause": extra seconds of silence after this shot (e.g. after "Alam mo ba?")
  parts.push(x, new Float32Array(Math.round((GAP + pause) * SR)));
  t += dur + GAP + pause;
}
const all = new Float32Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
const k = 0.89 / (all.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1);   // peak -1 dB
const buf = Buffer.alloc(44 + all.length * 2);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + all.length * 2, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(all.length * 2, 40);
for (let i = 0; i < all.length; i++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(all[i] * k * 32767))), 44 + i * 2);
fs.mkdirSync(path.join("public", ep), { recursive: true });
fs.writeFileSync(path.join("public", ep, "voice.wav"), buf);
const words = timing.reduce((n, s) => n + s.words.length, 0);
fs.writeFileSync(path.join("episodes", ep, "timing.json"), JSON.stringify({ voice: cfg.narrator.name + " (ElevenLabs " + voiceId + ")", speed, tempo, total: +t.toFixed(3), shots: timing }, null, 1));
console.log(`voice.wav ${t.toFixed(1)} s · ${words} words = ${(words / t).toFixed(2)} words/s (Ricks Clips pace ≈ 3.7)`);
