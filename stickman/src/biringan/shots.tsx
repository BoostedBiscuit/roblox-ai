// Biringan shot list: one entry per shot in episodes/biringan/shots.json (38 shots in 10 narrated scenes).
// tr = how the shot comes in: "whip" (default), "dissolve" (time / place jumps) or "cut" (the punches).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { CamKeys, Look, V3 } from "../engine/Stage";
import { Toon } from "../engine/Toon";
import type { ToonPose } from "../engine/draw";
import { LoloNight, Street50 } from "../balete/sets";
import { C, POSE } from "./cast";
import { LOOKS, Samar, CityPlaza, MapTable, Port60, Crate, Sala, Envelope, GoldRoom, Letter, River, Banca, WaterGlow, Ferry, Study, Sitio, Ring, GlowCity } from "./sets";

export type Shot = { look: Look; cam: CamKeys; focus: number; Body: React.FC<{ dur: number }>; tr?: "whip" | "dissolve" | "cut"; dir?: [number, number] };
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const B = (fn: (t: number, dur: number) => React.ReactNode): React.FC<{ dur: number }> => ({ dur }) => { const t = useT(); return <>{fn(t, dur)}</>; };
const k01 = (x: number) => Math.min(1, Math.max(0, x));
type Path = { from: V3; to: V3; start?: number; end?: number };
const P: React.FC<{ who: keyof typeof C; pos: V3; pose?: Omit<ToonPose, "t">; path?: Path; seed?: number; h?: number; yaw?: number; light?: number }> = ({ who, pos, pose, path, seed, h, yaw, light }) =>
  <Toon spec={C[who]} pose={{ ...(POSE[who] ?? {}), ...pose }} pos={pos} path={path} seed={seed} h={h} yaw={yaw} light={light} />;
const L = LOOKS;
const Lolo: React.FC<{ pose?: Omit<ToonPose, "t"> }> = ({ pose }) => <LoloNight><P who="lolo" pos={[0, 0, 0]} pose={{ talk: true, ...pose }} /></LoloNight>;
// the helper on the ferry, the river people: shared placements
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export const SHOTS: Record<number, Shot> = {
  // 1 · HOOK: Samar at night, a golden city glowing far beyond the river (hook text on screen for 2 s)
  1: { look: L.night, focus: 40, cam: { from: [0.6, 2.2, 16], to: [0.2, 2.5, 12], lookFrom: [0, 7, -60], fov: 50, ease: "out" },
    Body: B(() => <Samar city={{ vis: 1 }} />) },
  2: { look: L.night, focus: 30, cam: { from: [2, 3, 8], to: [0, 9, -14], lookFrom: [0, 9, -60], lookTo: [0, 12, -60], fov: 52, ease: "inout" },
    Body: B(() => <Samar city={{ vis: 1, pos: [0, 0, -55] }} />) },
  3: { look: L.room, focus: 1.4, cam: { from: [0.05, 2.4, 1.1], to: [0.02, 2.25, 0.9], lookFrom: [0.02, 1.0, -0.06], fov: 62, ease: "out" },
    Body: B(() => <MapTable />) },
  // 2 · Lolo names it; between Gandara and Pagsanghan; you can't see it… unless they want you to
  4: { look: L.lolo, focus: 2.2, dir: [0, 1], cam: { from: [0, 1.5, 2.9], to: [0, 1.55, 2.2], lookFrom: [0, 1.25, 0], fov: 46, ease: "out" },
    Body: B(() => <Lolo pose={{ eyes: "half", fx: undefined }} />) },
  5: { look: L.night, focus: 8, tr: "dissolve", cam: { from: [-13, 3.0, 7.5], to: [8.5, 3.4, -16.5], lookFrom: [-11, 2.6, 0], lookTo: [11, 2.6, -24], fov: 54, ease: "inout" },
    Body: B(() => <Samar towns />) },
  6: { look: L.night, focus: 4, cam: { from: [0.7, 1.5, 2.6], to: [0.4, 1.6, 0.9], lookFrom: [0, 2.6, -30], lookTo: [0, 5, -40], fov: 52 },
    Body: B((t) => <Samar river={false} path city={{ vis: k01((t - 2.0) / 1.3), pos: [0, 0, -62] }}>
      <P who="traveller" pos={[0, 0, 0]} path={{ from: [0, 0, -1.5], to: [0, 0, -4.2], start: 0, end: 2.6 }} pose={{ back: true, fx: t > 2.9 ? "!" : undefined }} />
    </Samar>) },
  // 3 · the engkanto: beautiful, tall, rich; the sign: no groove between nose and lip
  7: { look: L.city, focus: 6, tr: "dissolve", cam: { from: [-2.2, 1.6, 6.4], to: [-0.8, 1.8, 3.8], lookFrom: [-0.5, 1.6, -3], fov: 50 },
    Body: B(() => <CityPlaza>
      <P who="engkantoF" pos={[0, 0, 0]} h={2.15} light={0.6} path={{ from: [-3.5, 0, -2.5], to: [1.2, 0, -2.2], start: 0, end: 3.7 }} />
      <P who="engkantoM" pos={[0, 0, 0]} h={2.3} light={0.6} seed={2} path={{ from: [3.5, 0, -5], to: [-0.5, 0, -4.6], start: 0, end: 3.7 }} />
    </CityPlaza>) },
  8: { look: L.city, focus: 4, cam: { from: [0.6, 1.4, 4.8], to: [0.2, 1.6, 3.8], lookFrom: [0, 1.5, 0], fov: 48 },
    Body: B(() => <CityPlaza>
      <P who="engkantoM" pos={[-0.7, 0, -0.2]} h={2.35} light={0.6} pose={{ armR: "hold", prop: "coin" }} />
      <P who="engkantoF" pos={[0.2, 0, 0]} h={2.2} light={0.6} seed={3} pose={{ armL: "hips" }} />
      <P who="farmer" pos={[0.9, 0, 0.6]} h={1.55} pose={{ eyes: "wide", mouth: "o", look: -1, fx: "sweat" }} />
    </CityPlaza>) },
  9: { look: L.city, focus: 1.8, cam: { from: [0, 1.3, 2.7], to: [0, 1.24, 1.75], lookFrom: [0, 1.2, 0], fov: 40, ease: "out" },
    Body: B(() => <CityPlaza><P who="engkantoF" pos={[0, 0, 0]} yaw={0} light={0.55} /></CityPlaza>) },
  10: { look: L.city, focus: 1.25, cam: { from: [-0.36, 1.2, 1.3], to: [0.36, 1.2, 1.3], lookFrom: [-0.36, 1.16, 0], lookTo: [0.36, 1.16, 0], fov: 38, ease: "inout", sway: 0.2 },
    Body: B(() => <CityPlaza>
      <P who="farmer" pos={[-0.36, 0, -0.05]} yaw={0} pose={{ eyes: "dot", mouth: "flat" }} />
      <P who="engkantoF" pos={[0.36, 0, 0]} yaw={0} light={0.55} />
      <Ring pos={[0.36, 1.148, 0.06]} r={0.055} t0={1.7} />
    </CityPlaza>) },
  // 4 · the 1960s: an American shipment of building materials… addressed to Biringan
  11: { look: L.sixties, focus: 14, tr: "dissolve", cam: { from: [13, 4.5, 18], to: [9, 5.5, 13.5], lookFrom: [-1, 4, -8], fov: 52 },
    Body: B(() => <Port60>
      <P who="docker" pos={[0, 0, 0]} path={{ from: [-3, 0, 5], to: [0.5, 0, 4.4], start: 0, end: 3 }} />
      <P who="docker2" pos={[5.2, 0, 5]} pose={{ armR: "point", talk: true }} seed={2} />
    </Port60>) },
  12: { look: L.sixties, focus: 2.4, cam: { from: [4.0, 1.7, 5.6], to: [3.1, 1.4, 4.6], lookFrom: [2.8, 0.9, 2.2], fov: 46 },
    Body: B(() => <Port60><P who="docker2" pos={[4.9, 0, 3.8]} pose={{ armL: "point", eyes: "wide", mouth: "o" }} seed={2} /></Port60>) },
  13: { look: L.sixties, focus: 2.9, tr: "cut", cam: { from: [2, 0.5, 5.8], to: [2, 0.42, 5.35], lookFrom: [2, 0.4, 2.56], fov: 30, sway: 0.3 },
    Body: B(() => <Port60 />) },
  14: { look: L.sixties, focus: 3.2, cam: { from: [5.2, 1.6, 7.4], to: [4.5, 1.6, 6.4], lookFrom: [3.7, 1.2, 3.6], fov: 50 },
    Body: B(() => <Port60>
      <P who="docker" pos={[3.0, 0, 3.7]} pose={{ armR: "hold", prop: "notebook", eyes: "wide", mouth: "wavy", fx: "?", look: -1 }} />
      <P who="docker2" pos={[4.5, 0, 3.9]} pose={{ armL: "shrug", armR: "shrug", eyes: "sad", mouth: "frown", fx: "?" }} seed={2} />
    </Port60>) },
  // 5 · a young woman from Manila writes home: "Masaya ako rito." Return address: Biringan City
  15: { look: L.manila, focus: 6, tr: "dissolve", cam: { from: [-3.2, 1.6, 7.2], to: [-1, 1.6, 6.2], lookFrom: [-2.2, 1.3, 1.5], lookTo: [0, 1.3, 1.5], fov: 52, ease: "linear" },
    Body: B(() => <Street50><P who="dalaga" pos={[0, 0, 0]} path={{ from: [-4.2, 0, 1.6], to: [0.2, 0, 1.6], start: 0, end: 2.0 }} pose={{ armR: "hold", prop: "suitcase", eyes: "dot", mouth: "smile" }} /></Street50>) },
  16: { look: L.gold, focus: 2.6, cam: { from: [1.3, 1.5, 1.7], to: [0.7, 1.45, 1.1], lookFrom: [-0.6, 1.3, -1.7], fov: 50 },
    Body: B(() => <GoldRoom><P who="dalaga" pos={[-0.6, 0.48, -1.75]} pose={{ sit: true, armR: "hold", prop: "notebook", eyes: "happy", mouth: "smile" }} light={0.4} /></GoldRoom>) },
  17: { look: L.gold, focus: 0.95, cam: { from: [-0.5, 1.95, -0.6], to: [-0.5, 1.85, -0.72], lookFrom: [-0.5, 0.96, -1.08], fov: 45, sway: 0.2 },
    Body: B(() => <GoldRoom><Letter pos={[-0.5, 0.965, -1.08]} /></GoldRoom>) },
  18: { look: L.room, focus: 1.6, cam: { from: [-0.7, 1.32, 0.65], to: [-0.7, 1.28, 0.2], lookFrom: [-0.7, 1.24, -1.25], fov: 40, ease: "out" },
    Body: B(() => <Sala>
      <P who="nanay" pos={[-1.35, 0, -1.9]} pose={{ eyes: "wide", mouth: "o", fx: "!" }} />
      <P who="tatay" pos={[0, 0, -2.0]} pose={{ eyes: "wide", mouth: "wavy", look: -1 }} seed={2} />
      <Envelope pos={[-0.7, 1.24, -1.25]} rot={[0, 0, 0.04]} />
    </Sala>) },
  // 6 · the river between Gandara and Pagsanghan; Carolina walks on it; cross it… and don't say a word
  19: { look: L.river, focus: 6, tr: "dissolve", cam: { from: [2.4, 1.9, 4.5], to: [1.3, 1.7, 2.0], lookFrom: [0, 0.9, -5], fov: 52 },
    Body: B((t) => <River><Banca pos={[0, 0, -3 - t * 0.6]}>
      <P who="bangkero" pos={[0, 0.2, 1.4]} pose={{ sit: true, eyes: "half", mouth: "flat" }} />
      <P who="pasahero" pos={[0, 0.2, -0.4]} pose={{ sit: true, eyes: "wide", mouth: "flat" }} seed={2} />
    </Banca></River>) },
  20: { look: L.river, focus: 8, cam: { from: [-2, 1.4, 2], to: [0, 1.5, 0.6], lookFrom: [-4, 1.5, -8], lookTo: [1.5, 1.6, -8], fov: 48, ease: "linear" },
    Body: B((t, dur) => { const k = k01(t / (dur / 30)), at = lerp([-6, 0.05, -8], [3, 0.05, -8], k); return <River>
      <P who="carolina" pos={at} h={1.95} light={0.55} />
      <WaterGlow pos={[at[0], 0, at[2]]} />
    </River>; }) },
  21: { look: L.river, focus: 5, cam: { from: [5.2, 1.5, 1.2], to: [4.2, 1.4, 0], lookFrom: [0, 0.8, -3], fov: 50 },
    Body: B((t) => <River>
      <Banca pos={[1.5 - t * 0.8, 0, -3]} rotY={Math.PI / 2} />
      <P who="bangkero" pos={[2.9 - t * 0.8, 0.2, -3]} pose={{ sit: true, eyes: "wide", mouth: "flat" }} />
      <P who="pasahero" pos={[1.1 - t * 0.8, 0.2, -3]} pose={{ sit: true, eyes: "wide", mouth: "flat", fx: "sweat" }} seed={2} />
      <P who="carolina" pos={[-7, 0.05, -8]} h={1.95} light={0.55} /><WaterGlow pos={[-7, 0, -8]} />
    </River>) },
  22: { look: L.river, focus: 1.9, tr: "cut", cam: { from: [0.4, 1.32, 2.4], to: [0.4, 1.3, 1.85], lookFrom: [0.4, 1.12, 0], fov: 44, ease: "out" },
    Body: B(() => <River>
      <Banca pos={[0, 0, 0]} rotY={Math.PI / 2} />
      <P who="pasahero" pos={[0.4, 0.22, 0]} pose={{ sit: true, armR: "shush", eyes: "wide", fx: "sweat" }} seed={2} />
      <P who="bangkero" pos={[-1.5, 0.22, -0.3]} pose={{ sit: true, armR: "shush", eyes: "wide" }} />
    </River>) },
  // 7 · a truck helper on the ferry films a skyline of golden lights at sea… for half an hour, then gone
  23: { look: L.sea, focus: 3.2, tr: "dissolve", cam: { from: [0.3, 1.9, -3.4], to: [0, 1.85, -4.4], lookFrom: [-1.2, 2.0, -40], fov: 50 },
    Body: B(() => <Ferry city={{ vis: 1 }}><P who="helper" pos={[-0.5, 0, -7.5]} pose={{ back: true, armR: "up", prop: "phone" }} /></Ferry>) },
  24: { look: L.sea, focus: 30, cam: { from: [28, 7, 30], to: [21, 6, 21], lookFrom: [0, 1, 2], lookTo: [-6, 2, -30], fov: 50 },
    Body: B(() => <Ferry city={{ vis: 1 }}><P who="helper" pos={[-0.5, 0, -7.5]} pose={{ back: true, armR: "up", prop: "phone" }} /></Ferry>) },
  25: { look: L.sea, focus: 60, cam: { from: [0.3, 1.75, -4.6], to: [0.15, 1.75, -5.3], lookFrom: [-16, 5, -150], fov: 38, sway: 0.4 },
    Body: B(() => <Ferry city={{ vis: 1 }}><P who="helper" pos={[-0.4, 0, -7.6]} pose={{ back: true, armR: "up", prop: "phone" }} /></Ferry>) },
  26: { look: L.sea, focus: 3, cam: { from: [1.2, 1.7, -3.0], to: [0.9, 1.7, -3.9], lookFrom: [-0.5, 1.45, -7.6], lookTo: [-0.7, 1.6, -12], fov: 48 },
    Body: B((t) => <Ferry city={{ vis: 1 - k01((t - 0.3) / 1.4) }}><P who="helper" pos={[-0.5, 0, -7.6]} pose={{ armR: "hold", prop: "phone", eyes: "wide", mouth: "o", fx: t > 1.6 ? "?" : undefined }} /></Ferry>) },
  // 8 · the turn: a historian in Samar finds an old Spanish-era deed: "Sitio de Beringan", in Pagsanghan itself
  27: { look: L.study, focus: 2.6, tr: "dissolve", cam: { from: [1.7, 1.85, 2.7], to: [1.0, 1.7, 1.9], lookFrom: [0, 1.1, -0.6], fov: 50 },
    Body: B(() => <Study deed={{}}><P who="historian" pos={[0, 0.45, 0.15]} pose={{ back: true, sit: true }} /></Study>) },
  28: { look: L.study, focus: 1.3, cam: { from: [0.7, 1.75, 0.55], to: [0.3, 1.6, 0.2], lookFrom: [0, 0.96, -0.55], fov: 48 },
    Body: B(() => <Study deed={{}} />) },
  29: { look: L.study, focus: 1.2, tr: "cut", cam: { from: [-0.01, 2.3, -0.3], to: [-0.014, 2.15, -0.42], lookFrom: [-0.014, 0.965, -0.668], fov: 40, sway: 0.15 },
    Body: B((t) => <Study deed={{ mark: k01((t - 0.6) / 0.8) }} />) },
  30: { look: L.room, focus: 0.95, cam: { from: [0.24, 1.9, 1.3], to: [0.22, 1.72, 1.02], lookFrom: [0.21, 1.17, 0.29], fov: 55, ease: "out" },
    Body: B((t) => <MapTable pin={k01(t / 0.4)} />) },
  // 9 · a land sale: three hectares, forty pesos… maybe it was a real village before it became a legend
  31: { look: L.spanish, focus: 4.5, tr: "dissolve", cam: { from: [1.0, 1.6, 6.2], to: [0.6, 1.6, 5.2], lookFrom: [0, 1.3, 1.5], fov: 50 },
    Body: B(() => <Sitio>
      <P who="seller" pos={[-0.75, 0, 1.6]} pose={{ armR: "hold", prop: "newspaper", paper: "ESCRITURA", talk: true }} />
      <P who="buyer" pos={[0.75, 0, 1.5]} pose={{ armL: "point", eyes: "dot", mouth: "smile" }} seed={2} />
    </Sitio>) },
  32: { look: L.spanish, focus: 9, cam: { from: [3.6, 4, 9.5], to: [2.2, 5.6, 6.5], lookFrom: [0.5, 0.6, -5], lookTo: [0, 0.5, -7], fov: 52 },
    Body: B(() => <Sitio stakes coins>
      <P who="buyer" pos={[2.2, 0, 3.8]} pose={{ armR: "hold", prop: "coin", eyes: "dot", mouth: "smile" }} seed={2} />
      <P who="seller" pos={[0.1, 0, 3.4]} pose={{ armL: "point", eyes: "happy", mouth: "smile" }} />
    </Sitio>) },
  33: { look: L.spanish, focus: 7, cam: { from: [-11, 1.9, 14.5], to: [-6.5, 2.1, 14.5], lookFrom: [-11.5, 1.8, 2], lookTo: [-7, 1.8, 2], fov: 52, ease: "linear" },
    Body: B(() => <Sitio>
      <P who="villagerF" pos={[0, 0, 0]} path={{ from: [-13.5, 0, 7.4], to: [-9.5, 0, 7.6], start: 0, end: 2.75 }} pose={{ armR: "hold", prop: "bundle" }} />
      <P who="villagerM" pos={[-7.4, 0, 7.2]} pose={{ armR: "wave", mouth: "smile" }} seed={2} />
      <P who="seller" pos={[-11.2, 0, 6.4]} pose={{ armL: "hips", mouth: "smile" }} seed={3} />
      <P who="buyer" pos={[-5.6, 0, 6.6]} pose={{ talk: true }} seed={4} />
    </Sitio>) },
  34: { look: L.dusk, focus: 12, tr: "dissolve", cam: { from: [-6, 2.4, 15], to: [-6.6, 2.6, 12], lookFrom: [-10, 3, -30], fov: 52 },
    Body: B((t) => <Sitio glow={k01(t / 1.2)}><GlowCity pos={[-14, 0, -80]} vis={0.25 + 0.5 * k01(t / 1.6)} seed={21} /></Sitio>) },
  // 10 · the payoff: the city not on any map is on an old paper… but the lights at night: who lives there now?
  35: { look: L.lolo, focus: 2.0, dir: [0, 1], cam: { from: [0.3, 1.5, 2.6], to: [0, 1.55, 1.95], lookFrom: [0, 1.25, 0], fov: 46, ease: "out" },
    Body: B(() => <Lolo pose={{ eyes: "angry", armL: "point", fx: "vein" }} />) },
  36: { look: L.study, focus: 1.1, cam: { from: [0.55, 1.75, 0.35], to: [0.2, 1.55, -0.05], lookFrom: [-0.01, 0.96, -0.62], fov: 44 },
    Body: B(() => <Study deed={{ mark: 1 }} />) },
  37: { look: L.night, focus: 40, tr: "dissolve", cam: { from: [0, 2, 11], to: [0, 2.3, 8.5], lookFrom: [0, 8, -60], fov: 50 },
    Body: B((t) => <Samar city={{ on: k01(t / 2.0), pos: [0, 0, -62] }} />) },
  38: { look: L.night, focus: 1.6, tr: "cut", cam: { from: [0, 1.65, 4.2], to: [0, 1.52, 1.75], lookFrom: [0, 1.5, 0], fov: 44, ease: "inout" },
    Body: B(() => <Samar river={false} city={{ vis: 1, pos: [0, 0, -62] }}><P who="engkantoM" pos={[0, 0, 0]} h={2.1} yaw={0} light={0.7} pose={{ eyes: "half", mouth: "smile", look: 0 }} /></Samar>) },
};
