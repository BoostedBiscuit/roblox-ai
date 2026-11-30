// Narration with ElevenLabs (the channel's voice; the free Kokoro version is kept as scripts/voice-kokoro.mjs).
// Usage: node scripts/voice.mjs ep2 [voice_id] [speed]        add --dry to only count the characters (nothing is sent)
// Voice + settings: voice.json. Key: ELEVENLABS_API_KEY (never written to any file).
// Reads episodes/<ep>/shots.json (each shot: "text", optional "say" = how it is spoken, "_" joins words, e.g. "eighteen_seventy-five" for "1875"),
// writes (same files as the Kokoro version, so the rest of the skill is unchanged):
//   public/<ep>/voice.wav       the whole narration, no dead air (gap between lines from voice.json)
//   episodes/<ep>/timing.json   per shot: start, end (s) + per word: start, end (for one-word captions), from ElevenLabs' own timestamps
// Every clip is cached in episodes/<ep>/voice/ (keyed by text + voice + settings): re-running never spends credits on unchanged lines.
// Credit guard: characters sent are logged in ../credits.json (repo root, shared with the other series); stops before MAX_CHARS (default 5000).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2), DRY = args.includes("--dry"), pos = args.filter((a) => !a.startsWith("--"));
const ep = pos[0] || "ep1";
const cfg = JSON.parse(fs.readFileSync("voice.json", "utf8"));
const voiceId = pos[1] || cfg.narrator.voice_id, speed = Number(pos[2] || cfg.speed), tempo = Number(cfg.tempo || 1), GAP = Number(cfg.gap ?? 0.06);
const SR = 44100, CREDITS = path.join("..", "credits.json"), MAX = parseInt(process.env.MAX_CHARS || "5000", 10);
const shots = JSON.parse(fs.readFileSync(path.join("episodes", ep, "shots.json"), "utf8"));
const clipDir = path.join("episodes", ep, "voice");
const ffmpeg = (a, opts = {}) => { const bin = spawnSync("ffmpeg", ["-version"]).status === 0 ? ["ffmpeg"] : ["npx", "remotion", "ffmpeg"];
  const r = spawnSync(bin[0], [...bin.slice(1), "-hide_banner", "-loglevel", "error", ...a], { maxBuffer: 1 << 30, ...opts }); if (r.status !== 0) throw new Error("ffmpeg failed: " + r.stderr); return r.stdout; };

// what is sent to ElevenLabs, and the cache key of each line
const settings = { model_id: cfg.model_id, stability: cfg.stability, similarity_boost: cfg.similarity_boost, style: cfg.style, use_speaker_boost: cfg.use_speaker_boost, speed };
const jobs = shots.map((s) => {
  const tokens = (s.say ?? s.text).trim().split(/\s+/), spoken = tokens.map((t) => t.replace(/_/g, " ")).join(" ");
  const key = crypto.createHash("sha1").update(JSON.stringify({ spoken, voiceId, settings })).digest("hex").slice(0, 10);
  const base = path.join(clipDir, `s${String(s.id).padStart(2, "0")}_${key}`);
  return { s, tokens, spoken, mp3: base + ".mp3", al: base + ".json" };
});
const todo = jobs.filter((j) => !fs.existsSync(j.mp3) || !fs.existsSync(j.al));
const need = todo.reduce((n, j) => n + j.spoken.length, 0);
const credits = (() => { try { return JSON.parse(fs.readFileSync(CREDITS, "utf8")); } catch { return { used: 0, log: [] }; } })();
console.log(`${ep}: ${jobs.length} lines, ${todo.length} to generate = ${need} characters (credits.json: ${credits.used} used, MAX_CHARS ${MAX}), voice ${voiceId}, speed ${speed}`);
if (DRY) process.exit(0);
if (need && credits.used + need > MAX) throw new Error(`CREDIT GUARD: needs ${need} characters, ${credits.used} already used, MAX_CHARS is ${MAX}. Nothing was sent.`);

fs.mkdirSync(clipDir, { recursive: true });
for (const j of todo) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("No ELEVENLABS_API_KEY. Nothing was generated.");
  const { model_id, ...vs } = settings;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps`, {
    method: "POST", headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ text: j.spoken, model_id, voice_settings: vs }),
  });
  if (!res.ok) throw new Error(`ElevenLabs HTTP ${res.status} on shot ${j.s.id}: ${(await res.text()).slice(0, 300)}`);
  const r = await res.json();
  fs.writeFileSync(j.mp3, Buffer.from(r.audio_base64, "base64"));
  fs.writeFileSync(j.al, JSON.stringify({ text: j.spoken, alignment: r.alignment }));
  credits.used += j.spoken.length; credits.log.push({ date: new Date().toISOString(), video: "stickman " + ep, line: j.s.id, chars: j.spoken.length });
  fs.writeFileSync(CREDITS, JSON.stringify(credits, null, 2));
  console.log(`  shot ${j.s.id}: ${j.spoken.length} chars generated (credits used: ${credits.used}/${MAX})`);
}

// clip → mono float samples (tempo applied), trimmed of silence; word times from ElevenLabs' character timestamps
const decode = (f) => { const b = ffmpeg(["-i", f, ...(tempo !== 1 ? ["-af", `atempo=${tempo}`] : []), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"]); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const trimRange = (x) => { const F = SR / 100, n = Math.floor(x.length / F), e = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < F; k++) s += x[i * F + k] ** 2; e[i] = Math.sqrt(s / F); }
  const th = Math.max(...e) * 0.04; let a = 0, b = n - 1; while (a < b && e[a] < th) a++; while (b > a && e[b] < th) b--;
  return [Math.max(0, (a - 2) * F), Math.min(x.length, (b + 4) * F)]; };
function tokenTimes(j, al) {
  const ch = al.characters || [], st = al.character_start_times_seconds, en = al.character_end_times_seconds, joined = ch.join("");
  let p = joined === j.spoken ? 0 : Math.max(0, joined.indexOf(j.spoken));
  return j.tokens.map((t) => { const sp = t.replace(/_/g, " "), i0 = p; p += sp.length + 1;
    const core = [...sp].map((c, k) => (/[\p{L}\p{N}]/u.test(c) ? i0 + k : -1)).filter((k) => k >= 0);
    return { start: st[core[0] ?? i0] ?? 0, end: en[core[core.length - 1] ?? i0] ?? 0 }; });
}
const parts = [], timing = []; let t = 0;
for (const j of jobs) {
  const raw = decode(j.mp3), [a, b] = trimRange(raw), x = raw.slice(a, b), dur = x.length / SR, off = a / SR;
  const tt = tokenTimes(j, JSON.parse(fs.readFileSync(j.al, "utf8")).alignment).map((o) => ({ start: o.start / tempo - off, end: o.end / tempo - off }));
  const words = j.s.text.trim().split(/\s+/);
  if (words.length !== tt.length) console.log(`  ⚠ shot ${j.s.id}: "text" has ${words.length} words, "say" has ${tt.length}: caption times spread evenly. Join words in "say" with _ so the counts match.`);
  const starts = words.map((_, i) => tt[words.length === tt.length ? i : Math.floor((i * tt.length) / words.length)].start);
  for (let i = 0; i < starts.length; i++) starts[i] = Math.min(Math.max(0, starts[i], i ? starts[i - 1] + 0.06 : 0), dur);
  const ws = words.map((w, i) => ({ w, start: +(t + starts[i]).toFixed(3), end: +(t + (i + 1 < starts.length ? starts[i + 1] : dur)).toFixed(3) }));
  timing.push({ id: j.s.id, start: +t.toFixed(3), end: +(t + dur).toFixed(3), words: ws });
  parts.push(x, new Float32Array(Math.round(GAP * SR)));
  t += dur + GAP;
  console.log(j.s.id, dur.toFixed(2) + "s", j.s.text);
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
