// Music + ambience + sound effects, all made in code (free, no licence worries).
// Usage: node scripts/sound.mjs ep1   -> public/ep1/bed.wav (everything except the voice)
// Uploaded music: "musicFile": "audio/music/song.mp3" (+ "musicFrom": seconds to skip), looped if short. Otherwise
// music styles ("mood" in sound.json): none = light pizzicato · "eerie" · "musicbox" · "heartbeat" · "piano" · "dark"
// Reads episodes/<ep>/timing.json (shot start times) and episodes/<ep>/sound.json:
//   { "bpm": 108, "key": "D", "music": 0.16, "amb": { "<shot id>": "wind" | "pub" | "room" | "desk" },
//     "sfx": [ { "shot": 12, "at": 0.9, "type": "coin" }, ... ] }
import fs from "node:fs";
import { spawnSync as run } from "node:child_process";
import path from "node:path";

const ep = process.argv[2] || "ep1";
const SR = 44100;
const T = JSON.parse(fs.readFileSync(path.join("episodes", ep, "timing.json"), "utf8"));
const S = JSON.parse(fs.readFileSync(path.join("episodes", ep, "sound.json"), "utf8"));
const TAIL = 0.7, total = T.total + TAIL, N = Math.ceil(total * SR);
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const shotStart = (id) => { const i = T.shots.findIndex((s) => s.id === id); return i <= 0 ? 0 : T.shots[i].start; };
const shotEnd = (id) => { const i = T.shots.findIndex((s) => s.id === id); return i + 1 < T.shots.length ? T.shots[i + 1].start : total; };
const add = (buf, t0, gain = 1, pan = 0) => { const o = Math.round(t0 * SR); const gl = gain * Math.min(1, 1 - pan), gr = gain * Math.min(1, 1 + pan);
  for (let i = 0; i < buf.length && o + i < N; i++) if (o + i >= 0) { L[o + i] += buf[i] * gl; R[o + i] += buf[i] * gr; } };

// ---- instruments ----
const pluck = (f, dur = 0.6, bright = 0.5) => { // Karplus-Strong pizzicato
  const n = Math.round(dur * SR), p = Math.max(2, Math.round(SR / f)), d = new Float32Array(p), out = new Float32Array(n);
  for (let i = 0; i < p; i++) d[i] = rnd() * 2 - 1;
  let idx = 0, last = 0;
  for (let i = 0; i < n; i++) { const v = d[idx]; const nv = (v * bright + last * (1 - bright)) * 0.996; last = v; d[idx] = nv; out[i] = v * Math.exp(-i / (SR * dur * 0.35)); idx = (idx + 1) % p; }
  return out;
};
const bell = (f, dur = 1.2) => { const n = Math.round(dur * SR), o = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; o[i] = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 6)) * Math.exp(-t * 3.2) * Math.min(1, t * 400); } return o; };
const noise = (dur, shape) => { const n = Math.round(dur * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = (rnd() * 2 - 1) * shape(i / SR, dur); return o; };
const lowpass = (x, fc) => { const a = 1 - Math.exp((-2 * Math.PI * fc) / SR); let y = 0; const o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); o[i] = y; } return o; };
const bandpass = (x, lo, hi) => { const l = lowpass(x, hi), h = lowpass(l, lo); return l.map((v, i) => v - h[i]); };
const tone = (f0, f1, dur, decay = 8) => { const n = Math.round(dur * SR), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = f0 + (f1 - f0) * (t / dur); ph += (2 * Math.PI * f) / SR; o[i] = Math.sin(ph) * Math.exp(-t * decay) * Math.min(1, t * 300); } return o; };

// ---- music: light pizzicato, I-V-vi-IV ----
const KEYS = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.0, A: 440.0 };
const root = KEYS[S.key || "D"] / 2, semi = (n) => root * 2 ** (n / 12);
const prog = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]];
const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19];
const beat = 60 / (S.bpm || 108);
const mus = { L: new Float32Array(N), R: new Float32Array(N) };
const addM = (buf, t0, g, pan = 0) => { const o = Math.round(t0 * SR); for (let i = 0; i < buf.length && o + i < N; i++) { mus.L[o + i] += buf[i] * g * (1 - Math.max(0, pan)); mus.R[o + i] += buf[i] * g * (1 + Math.min(0, pan)); } };
let mel = 4;
if (S.musicFile) {   // the owner's uploaded track instead of code-made music: "musicFile": "audio/music/x.mp3", "musicFrom": seconds to skip
  const bin = run("ffmpeg", ["-version"]).status === 0 ? ["ffmpeg"] : ["npx", "remotion", "ffmpeg"];
  const r = run(bin[0], [...bin.slice(1), "-v", "error", "-ss", String(S.musicFrom || 0), "-stream_loop", "-1", "-i", S.musicFile, "-t", String(total), "-af", "loudnorm=I=-16:TP=-2", "-ac", "2", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error("could not read " + S.musicFile + ": " + r.stderr);
  const f = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length / 4);
  for (let i = 0; i < N && 2 * i + 1 < f.length; i++) { mus.L[i] += f[2 * i]; mus.R[i] += f[2 * i + 1]; }
} else if (S.mood === "musicbox") {   // a broken music box: a minor lullaby (harmonic minor), a little out of tune and wobbling, over a low drone
  const box = (f, dur = 1.4) => { const n = Math.round(dur * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, w = 1 + 0.006 * Math.sin(2 * Math.PI * 0.6 * t);
    o[i] = (Math.sin(2 * Math.PI * f * w * t) + 0.45 * Math.sin(2 * Math.PI * f * 3.01 * t) * Math.exp(-t * 9) + 0.25 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 14)) * Math.exp(-t * 3.5) * Math.min(1, t * 900); } return o; };
  const bars = [[0, 3, 7, 12, 10, 7, 3, 7], [-4, 0, 3, 8, 7, 3, 0, 3], [-7, -4, 0, 5, 3, 0, -4, 0], [-5, -1, 2, 7, 5, 2, -1, 2]];
  let k = 0;
  for (let t = 0.2; t < total - 1; t += beat / 2, k++) {
    if (rnd() < 0.08) continue;   // a tooth missing now and then
    addM(box(semi(bars[Math.floor(k / 8) % 4][k % 8] + 12) * (1 + (rnd() - 0.5) * 0.006)), t, 0.16, k % 2 ? 0.25 : -0.25);
  }
  for (let i = 0; i < N; i++) { const t = i / SR, v = (Math.sin(2 * Math.PI * semi(-12) * t) + 0.5 * Math.sin(2 * Math.PI * semi(-5) * t)) * 0.035 * (0.7 + 0.3 * Math.sin(t * 0.4)); mus.L[i] += v; mus.R[i] += v; }
} else if (S.mood === "heartbeat") {   // slow heartbeat + a low drone that keeps rising + a high, out-of-tune shiver every few bars
  const period = 60 / (S.bpm || 64);
  for (let t = 0.3; t < total - 0.5; t += period) { addM(tone(62, 38, 0.28, 14), t, 0.55); addM(tone(62, 38, 0.28, 14), t + 0.22, 0.38); }
  for (let i = 0; i < N; i++) { const t = i / SR, rise = Math.min(1, t / total), f = semi(-24) * (1 + rise * 0.06);
    const v = (Math.sin(2 * Math.PI * f * t) + 0.6 * Math.sin(2 * Math.PI * f * 1.06 * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.01 * t)) * (0.025 + 0.045 * rise); mus.L[i] += v; mus.R[i] += v * 0.95; }
  for (let t = 6; t < total - 2; t += 8 + rnd() * 4) { const n = Math.round(2.5 * SR), o = new Float32Array(n);
    for (let i = 0; i < n; i++) { const tt = i / SR; o[i] = (Math.sin(2 * Math.PI * semi(27) * tt) + Math.sin(2 * Math.PI * semi(28) * tt) + Math.sin(2 * Math.PI * semi(28.3) * tt)) * Math.sin((Math.PI * tt) / 2.5) ** 2 * (1 + 0.3 * Math.sin(tt * 37)); }
    addM(o, t, 0.03, rnd() - 0.5); }
} else if (S.mood === "piano") {   // a lonely low piano: minor notes and small clashing clusters, lots of space between them
  const pno = (f, dur = 3.5) => { const n = Math.round(dur * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; let v = 0;
    for (let h = 1; h <= 6; h++) v += (Math.sin(2 * Math.PI * f * h * (1 + 0.0004 * h * h) * t) * Math.exp(-t * (1.1 + h * 0.7))) / h; o[i] = v * Math.min(1, t * 300); } return o; };
  const pool = [[-12], [-12, -11], [-9], [-5], [-7, -6], [0], [-2], [-24, -12], [3], [-4]];
  for (let t = 0.3; t < total - 1; t += beat * (2 + Math.floor(rnd() * 3))) for (const n of pool[Math.floor(rnd() * pool.length)]) addM(pno(semi(n)), t, 0.22, (rnd() - 0.5) * 0.6);
} else if (S.mood === "dark") {   // dark ambience: a deep sub drone, wind that swells, metal scraping far away, a distant boom now and then
  for (let i = 0; i < N; i++) { const t = i / SR, v = (Math.sin(2 * Math.PI * 44 * t) + 0.5 * Math.sin(2 * Math.PI * 66.3 * t)) * 0.05 * (0.6 + 0.4 * Math.sin(t * 0.23)); mus.L[i] += v; mus.R[i] += v; }
  const wind = lowpass(noise(total, (t) => 0.5 + 0.5 * Math.sin(t * 0.35) ** 2), 380); for (let i = 0; i < wind.length && i < N; i++) { mus.L[i] += wind[i] * 0.22; mus.R[i] += wind[i] * 0.2; }
  for (let t = 3; t < total - 2; t += 5 + rnd() * 5) { const d = 1.8; addM(bandpass(noise(d, (tt) => Math.sin((Math.PI * tt) / d) ** 3), 1800 + rnd() * 1500, 3800 + rnd() * 1500), t, 0.18, rnd() - 0.5); }
  for (let t = 9; t < total - 2; t += 11 + rnd() * 6) addM(tone(55, 30, 2.5, 1.6), t, 0.3);
} else if (S.mood === "eerie") {   // slow minor drone (i-VI-iv-V), detuned sines breathing in and out, a few far-away bell notes
  const roots = [0, -4, 5, -5], penta = [0, 3, 5, 7, 10, 12, 15];
  const barLen = 4 * beat * 2, pad = (f, t) => Math.sin(2 * Math.PI * f * t) + 0.55 * Math.sin(2 * Math.PI * f * 1.498 * t + 1) + 0.35 * Math.sin(2 * Math.PI * f * 2.004 * t + 2) + 0.25 * Math.sin(2 * Math.PI * f * 0.5 * t);
  for (let i = 0; i < N; i++) {
    const t = i / SR, k = t / barLen, b0 = Math.floor(k) % 4, b1 = (b0 + 1) % 4, x = Math.min(1, Math.max(0, (k % 1 - 0.85) / 0.15));
    const breath = 0.6 + 0.4 * Math.sin(2 * Math.PI * 0.07 * t);
    const v = (pad(semi(roots[b0] - 12), t) * (1 - x) + pad(semi(roots[b1] - 12), t) * x) * breath * 0.09;
    mus.L[i] += v * (0.9 + 0.1 * Math.sin(t * 0.31)); mus.R[i] += v * (0.9 + 0.1 * Math.cos(t * 0.29));
  }
  for (let t = beat * 2; t < total - 1; t += beat * 2) if (rnd() < 0.35) addM(bell(semi(penta[Math.floor(rnd() * penta.length)] + 12), 2.2), t, 0.1, rnd() - 0.5);
} else
for (let bar = 0, t = 0; t < total; bar++, t = bar * 4 * beat) {
  const ch = prog[bar % 4];
  addM(pluck(semi(ch[0] - 12), 0.9, 0.35), t, 0.9); addM(pluck(semi(ch[0] - 12), 0.9, 0.35), t + 2 * beat, 0.7);
  for (const b of [1, 3]) for (const n of ch) addM(pluck(semi(n), 0.25, 0.6), t + b * beat, 0.28, n % 2 ? 0.3 : -0.3);
  for (let e = 0; e < 8; e++) {
    if (rnd() < 0.3) continue;
    mel = Math.max(2, Math.min(scale.length - 1, mel + Math.floor(rnd() * 3) - 1));
    const n = e % 2 === 0 ? ch[Math.floor(rnd() * 3)] + 12 : scale[mel] + 12;
    addM(pluck(semi(n), 0.3, 0.7), t + e * beat * 0.5, 0.34, 0.15);
  }
  if (bar % 2 === 1) addM(bell(semi(ch[2] + 24), 1.4), t + 3.5 * beat, 0.12, -0.2);
}
// small room reverb on the music
for (const ch of [mus.L, mus.R]) for (const [dt, g] of [[0.031, 0.35], [0.053, 0.28], [0.079, 0.2], [0.113, 0.14]]) { const d = Math.round(dt * SR); for (let i = N - 1; i >= d; i--) ch[i] += ch[i - d] * g; }
const fadeIn = 0.15 * SR, fadeOut = 1.2 * SR;
for (let i = 0; i < N; i++) { const k = Math.min(1, i / fadeIn, (N - i) / fadeOut); L[i] += mus.L[i] * k * (S.music ?? 0.16); R[i] += mus.R[i] * k * (S.music ?? 0.16); }

// ---- ambience per shot ----
for (const [id, kind] of Object.entries(S.amb || {})) {
  const a = shotStart(+id), b = shotEnd(+id), d = b - a + 0.15;
  if (kind === "wind") { const w = lowpass(noise(d, (t) => (0.6 + 0.4 * Math.sin(t * 1.3 + +id)) * Math.min(1, t / 0.08, (d - t) / 0.1)), 500); add(w, a, 0.22 * 0.4, -0.1); /* 2026-11-05: softer wind, no hiss layer */ }
  // 2026-11-05 user: the pub sounded noisy. Now a soft, low murmur only (no glass clinks), much quieter.
  if (kind === "pub") { const m = lowpass(noise(d, (t) => (0.75 + 0.25 * Math.sin(t * 2.1)) * Math.min(1, t / 0.15, (d - t) / 0.2)), 420); add(m, a, 0.14); }
  if (kind === "room") { add(lowpass(noise(d, (t) => Math.min(1, t / 0.08, (d - t) / 0.1)), 300), a, 0.12); }
  if (kind === "desk") add(lowpass(noise(d, (t) => Math.min(1, t / 0.08, (d - t) / 0.1)), 200), a, 0.06);
  if (kind === "night" || kind === "nightIn") {   // crickets (chirp trains) + wind through leaves; "nightIn" = heard from inside a car (duller)
    const k = kind === "night" ? 1 : 0.35;
    for (let c = 0; c < 4; c++) { const f = 3900 + c * 450 + rnd() * 200; const n = Math.round(d * SR), o = new Float32Array(n);
      for (let i = 0; i < n; i++) { const tt = i / SR, train = Math.sin(2 * Math.PI * (1.6 + c * 0.3) * tt + c) > 0.2 ? 1 : 0, pulse = Math.max(0, Math.sin(2 * Math.PI * 30 * tt)) ** 3;
        o[i] = Math.sin(2 * Math.PI * f * tt) * train * pulse * Math.min(1, tt / 0.1, (d - tt) / 0.1); }
      add(o, a, 0.012 * k, (c % 2 ? 0.5 : -0.5)); }
    const leaves = bandpass(noise(d, (t) => (0.4 + 0.6 * Math.sin(t * 0.9 + +id) ** 2) * Math.min(1, t / 0.1, (d - t) / 0.12)), 700, 3200);
    add(leaves, a, 0.05 * (kind === "night" ? 1 : 0.4), 0.2);
  }
  if (kind === "river" || kind === "sea") {   // water: "river" = lapping (brighter, faster), "sea" = a slow, deep swell under a ship
    const sea = kind === "sea", w = lowpass(noise(d, (t) => (0.5 + 0.5 * Math.sin(t * (sea ? 0.55 : 1.8) + +id) ** 2) * Math.min(1, t / 0.15, (d - t) / 0.15)), sea ? 260 : 650);
    add(w, a, sea ? 0.3 : 0.16, -0.1);
    if (!sea) for (let tt = 0.3; tt < d - 0.3; tt += 0.7 + rnd() * 0.9) add(bandpass(noise(0.12, (x, dd) => (1 - x / dd) ** 2), 500, 1600), a + tt, 0.05, (rnd() - 0.5) * 0.8);   // little plops
  }
  if (kind === "car") { const hum = new Float32Array(Math.round(d * SR)); for (let i = 0; i < hum.length; i++) { const tt = i / SR; hum[i] = (Math.sin(2 * Math.PI * 48 * tt) + 0.5 * Math.sin(2 * Math.PI * 96 * tt + 1)) * Math.min(1, tt / 0.1, (d - tt) / 0.1); }
    add(hum, a, 0.05); add(lowpass(noise(d, (t) => Math.min(1, t / 0.1, (d - t) / 0.1)), 300), a, 0.08); }
}

// ---- sound effects ----
const FX = {
  engine: (c) => { const d = c.dur || 3, n = Math.round(d * SR), o = new Float32Array(n); let ph = 0;   // a car engine passing / running (rises and falls)
    for (let i = 0; i < n; i++) { const tt = i / SR, env = Math.sin((Math.PI * tt) / d) ** 0.8, f = 38 + 18 * env; ph += (2 * Math.PI * f) / SR;
      o[i] = (Math.sign(Math.sin(ph)) * 0.3 + Math.sin(ph * 2) * 0.4 + Math.sin(ph * 0.5) * 0.3) * env; } const nz = lowpass(noise(d, (t) => Math.sin((Math.PI * t) / d) ** 0.8), 500); return lowpass(o, 700).map((v, i) => v + nz[i] * 0.5); },
  door: () => { const th = tone(110, 50, 0.3, 14), cl = bandpass(noise(0.05, (t, d) => 1 - t / d), 1500, 5000); const o = new Float32Array(Math.round(0.4 * SR)); for (let i = 0; i < th.length; i++) o[i] += th[i]; for (let i = 0; i < cl.length; i++) o[Math.round(0.02 * SR) + i] += cl[i] * 1.2; return o; },
  typewriter: (c) => { const d = c.dur || 2, o = new Float32Array(Math.round(d * SR)); let t = 0; while (t < d - 0.1) { const k = bandpass(noise(0.03, (tt, dd) => (1 - tt / dd) ** 2), 1800, 6000), at = Math.round(t * SR); for (let i = 0; i < k.length && at + i < o.length; i++) o[at + i] += k[i] * (0.7 + rnd() * 0.5); t += 0.07 + rnd() * 0.12; }
    const b = bell(2093, 0.8); const at = Math.round((d - 0.15) * SR); for (let i = 0; i < b.length && at + i < o.length; i++) o[at + i] += b[i] * 0.25; return o; },
  screech: () => { const d = 1.3, n = Math.round(d * SR), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const tt = i / SR, f = 1250 - 300 * (tt / d) + 40 * Math.sin(tt * 38); ph += (2 * Math.PI * f) / SR; o[i] = Math.sin(ph) * Math.min(1, tt / 0.04) * (1 - tt / d) ** 0.6; }
    const nz = bandpass(noise(d, (t) => (1 - t / d) ** 0.7), 1800, 4200); return o.map((v, i) => v * 0.6 + nz[i] * 0.7); },
  drone: (c) => { const d = c.dur || 2.5, n = Math.round(d * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) { const tt = i / SR, env = Math.min(1, tt / (d * 0.8)) ** 2 * Math.min(1, (d - tt) / 0.06);
    o[i] = (Math.sin(2 * Math.PI * 41 * tt) + 0.7 * Math.sin(2 * Math.PI * 61.7 * tt) + 0.4 * Math.sin(2 * Math.PI * 82.5 * tt)) * env; } return o; },
  boom: () => { const o = tone(70, 28, 1.6, 2.2); const n = lowpass(noise(1.4, (t, d) => Math.exp(-t * 3) * Math.min(1, t / 0.005)), 600); return o.map((v, i) => v * 1.2 + (n[i] || 0) * 1.4); },
  chain: () => { const o = new Float32Array(Math.round(0.8 * SR)); for (let k = 0; k < 9; k++) { const c = bell(1800 + rnd() * 1400, 0.12); const at = Math.round((k * 0.07 + rnd() * 0.03) * SR); for (let i = 0; i < c.length && at + i < o.length; i++) o[at + i] += c[i] * (0.5 + rnd() * 0.5); } return o; },
  creak: () => { const n = Math.round(1.1 * SR), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = 180 + 120 * Math.sin(t * 5) + 60 * Math.sin(t * 13); ph += (2 * Math.PI * f) / SR; o[i] = (Math.sign(Math.sin(ph)) * 0.4 + Math.sin(ph * 3) * 0.3) * Math.sin((Math.PI * t) / 1.1) ** 2 * (rnd() < 0.25 ? 0.4 : 1); } return lowpass(o, 1800); },
  step: () => { const o = tone(140, 70, 0.14, 26); const n = lowpass(noise(0.08, (t, d) => 1 - t / d), 1200); return o.map((v, i) => v + (n[i] || 0) * 0.5); },
  ding: () => { const a = bell(2093, 1.6), b2 = bell(2093 * 2.7, 0.8); return a.map((v, i) => v + (b2[i] || 0) * 0.25); },
  whoosh: () => lowpass(noise(0.45, (t, d) => Math.sin((Math.PI * t) / d) ** 2), 1400),
  coin: () => { const o = bell(2637, 0.6); const b = bell(3520, 0.5); return o.map((v, i) => v + (b[i] || 0) * 0.6); },
  pop: () => tone(900 + rnd() * 500, 300, 0.09, 30),
  thump: () => { const o = tone(120, 45, 0.35, 9); const n = lowpass(noise(0.12, (t, d) => 1 - t / d), 900); return o.map((v, i) => v + (n[i] || 0) * 0.8); },
  knock: () => tone(260, 180, 0.12, 35),
  tick: () => tone(1800, 1500, 0.05, 60),
  hoof: () => { const o = tone(380, 220, 0.08, 45); return o.map((v) => v * 0.9); },
  chatter: () => { const o = new Float32Array(Math.round(0.9 * SR)); for (let k = 0; k < 14; k++) { const c = tone(2000 + rnd() * 300, 1600, 0.02, 120); o.set(c.map((v, i) => v + (o[Math.round(k * 0.06 * SR) + i] || 0)), Math.round(k * 0.06 * SR)); } return o; },
  bite: () => lowpass(noise(0.12, (t, d) => (1 - t / d) * (t < 0.01 ? t / 0.01 : 1)), 2500),
  honk: () => { const d = 0.5, n = Math.round(d * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, env = Math.min(1, t / 0.01, (d - t) / 0.05); o[i] = (Math.sign(Math.sin(2 * Math.PI * 415 * t)) + Math.sign(Math.sin(2 * Math.PI * 523 * t))) * 0.5 * env; } return lowpass(o, 2400); },   // a jeepney horn (two tones)
  paddle: () => bandpass(noise(0.4, (t) => Math.exp(-t * 11) * Math.min(1, t / 0.015)), 250, 1600),
  paper: (c) => { const d = c.dur || 0.8, o = new Float32Array(Math.round(d * SR)); for (let t = 0; t < d - 0.08; t += 0.03 + rnd() * 0.07) { const k = bandpass(noise(0.05, (tt, dd) => (1 - tt / dd) ** 1.5), 2000, 7000), at = Math.round(t * SR); for (let i = 0; i < k.length && at + i < o.length; i++) o[at + i] += k[i] * (0.5 + rnd() * 0.5); } return o; },
  shimmer: () => { const o = new Float32Array(Math.round(1.6 * SR)); [0, 4, 7, 12, 16].forEach((n, k) => { const b = bell(semi(n + 24), 1.2); for (let i = 0; i < b.length && i + k * 3000 < o.length; i++) o[i + k * 3000] += b[i] * 0.6; }); return o; },
};
// 2026-11-05 user: effects were too loud -> all about 5 dB lower
const SFXK = 0.4;   // 2026-11-05 user (2nd time): effects still too loud → 0.56 → 0.4
const GAIN = { engine: 0.55 * SFXK, door: 0.7 * SFXK, typewriter: 0.4 * SFXK, screech: 0.35 * SFXK, drone: 0.8 * SFXK, boom: 0.9 * SFXK, chain: 0.3 * SFXK, creak: 0.3 * SFXK, step: 0.45 * SFXK, ding: 0.35 * SFXK, whoosh: 0.35 * SFXK, coin: 0.25 * SFXK, pop: 0.12 * SFXK, thump: 0.6 * SFXK, knock: 0.35 * SFXK, tick: 0.18 * SFXK, hoof: 0.22 * SFXK, chatter: 0.12 * SFXK, bite: 0.25 * SFXK, shimmer: 0.12 * SFXK, paddle: 0.5 * SFXK, paper: 0.18 * SFXK, honk: 0.12 * SFXK };
for (const c of S.sfx || []) {
  const t0 = shotStart(c.shot) + (c.at || 0);
  const n = c.repeat || 1;
  for (let k = 0; k < n; k++) add(FX[c.type](c), t0 + k * (c.every || 0.25) + (c.jitter ? rnd() * c.jitter : 0), (c.gain ?? 1) * GAIN[c.type], c.pan || 0);
}

// ---- final mix: voice at a loud, clear level, everything else BED_DB under it, soft limiter ----
const readWav = (f) => { const b = fs.readFileSync(f); let o = 12, fmt = null, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12) }; if (id === "data") data = b.subarray(o + 8, o + 8 + sz); o += 8 + sz + (sz % 2); }
  const n = data.length / 2 / fmt.ch, x = new Float32Array(n); for (let i = 0; i < n; i++) { let v = 0; for (let c = 0; c < fmt.ch; c++) v += data.readInt16LE((i * fmt.ch + c) * 2); x[i] = v / fmt.ch / 32768; } return { x, sr: fmt.sr }; };
const V = readWav(path.join("public", ep, "voice.wav"));
const vox = new Float32Array(N); for (let i = 0; i < N; i++) { const p = (i * V.sr) / SR, j = Math.floor(p), f = p - j; vox[i] = j + 1 < V.x.length ? V.x[j] * (1 - f) + V.x[j + 1] * f : 0; }
const med = (a) => { const F = Math.round(SR * 0.05), d = []; for (let i = 0; i + F <= a.length; i += F) { let s = 0; for (let j = 0; j < F; j++) s += a[i + j] ** 2; const db = 10 * Math.log10(s / F + 1e-12); if (db > -50) d.push(db); } d.sort((a, b) => a - b); return d[Math.floor(d.length / 2)] ?? -60; };
const bedMono = new Float32Array(N); for (let i = 0; i < N; i++) bedMono[i] = (L[i] + R[i]) / 2;
const vg = 10 ** ((-17 - med(vox)) / 20), bg = 10 ** ((-17 - (S.bedDb ?? 17) - med(bedMono)) / 20);
const ML = new Float32Array(N), MR = new Float32Array(N);
const lim = (v) => (Math.abs(v) < 0.7 ? v : Math.sign(v) * (0.7 + 0.28 * Math.tanh((Math.abs(v) - 0.7) / 0.28)));
// "silence": [{ "shot": 31, "at": -0.7, "len": 0.7 }] = no music/ambience/effects there (e.g. the breath before the last line)
const hush = new Float32Array(N).fill(1);
for (const w of S.silence || []) { const a0 = shotStart(w.shot) + (w.at || 0), a1 = a0 + (w.len || 0.6); for (let i = Math.max(0, Math.round((a0 - 0.05) * SR)); i < Math.min(N, Math.round((a1 + 0.05) * SR)); i++) { const t = i / SR; hush[i] = Math.min(hush[i], Math.max(0, Math.min(1, Math.max((a0 - t) / 0.05, (t - a1) / 0.05)))); } }
// "duckDb": the bed drops this many dB while the voice is speaking (fast in, slow out), so every word stays clear
const duck = new Float32Array(N).fill(1);
if (S.duckDb) { const depth = 1 - 10 ** (-S.duckDb / 20), att = Math.exp(-1 / (0.015 * SR)), rel = Math.exp(-1 / (0.3 * SR)); let env = 0;
  const peak = vox.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1;
  for (let i = 0; i < N; i++) { const x = Math.abs(vox[i]) / peak; env = x > env ? att * env + (1 - att) * x : rel * env + (1 - rel) * x; duck[i] = 1 - depth * Math.min(1, env / 0.12); } }
for (let i = 0; i < N; i++) { const k = bg * hush[i] * duck[i]; ML[i] = lim(vox[i] * vg + L[i] * k); MR[i] = lim(vox[i] * vg + R[i] * k); }
const wr = (f, A, B) => { const b = Buffer.alloc(44 + N * 4); b.write("RIFF", 0); b.writeUInt32LE(36 + N * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, A[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, B[i])) * 32767), 46 + i * 4); } fs.writeFileSync(f, b); };
wr(path.join("public", ep, "mix.wav"), ML, MR);
console.log("mix.wav: voice at -17 dB, bed", S.bedDb ?? 17, "dB under");

// ---- write the bed on its own (peak-safe) ----
let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
const k = pk > 0.95 ? 0.95 / pk : 1;
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * k)) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * k)) * 32767), 46 + i * 4); }
fs.mkdirSync(path.join("public", ep), { recursive: true });
fs.writeFileSync(path.join("public", ep, "bed.wav"), buf);
console.log("bed.wav", total.toFixed(1) + "s", "peak scale", k.toFixed(2));

// ---- optional loudness target: "lufs": -14 in sound.json → mix.wav normalized (true peak -1.5 dB) with ffmpeg ----
if (S.lufs) {
  const { spawnSync } = await import("node:child_process");
  const f = path.join("public", ep, "mix.wav"), tmp = f.replace(/\.wav$/, ".norm.wav");
  const bin = spawnSync("ffmpeg", ["-version"]).status === 0 ? ["ffmpeg"] : ["npx", "remotion", "ffmpeg"];
  const r = spawnSync(bin[0], [...bin.slice(1), "-hide_banner", "-loglevel", "error", "-y", "-i", f, "-af", `loudnorm=I=${S.lufs}:TP=-1.5:LRA=11`, "-ar", "44100", tmp]);
  if (r.status !== 0) throw new Error("loudness step failed: " + r.stderr);
  fs.renameSync(tmp, f);
  console.log(`mix.wav normalized to ${S.lufs} LUFS (true peak -1.5 dB)`);
}
