// Jeepney shot list: one entry per shot in episodes/jeepney/shots.json (35 shots: the apo's intro, then 8 narrated scenes).
// Lolo Berting is sick in bed, so his apo tells it from his bedside (the owner's change, 2026-12-01); the story is acted out in between,
// following the owner's "eksena" notes. (The inuman table is kept for when Lolo tells the story himself.)
// tr = how the shot comes in: "whip" (default), "dissolve" (time / place jumps) or "cut" (the punches).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { CamKeys, Look, V3 } from "../engine/Stage";
import { Toon } from "../engine/Toon";
import type { ToonPose } from "../engine/draw";
import { Street50, Car } from "../balete/sets";
import { C, POSE } from "./cast";
import { LOOKS, Inuman, Bedroom, Street, Jeepney, JeepInside, AutoCalesa, Ruins, Depot, ArmyJeep, Workshop, Sparks, Calesa, Fair, Flag } from "./sets";

export type Shot = { look: Look; cam: CamKeys; focus: number; Body: React.FC<{ dur: number }>; tr?: "whip" | "dissolve" | "cut"; dir?: [number, number] };
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const B = (fn: (t: number, sec: number) => React.ReactNode): React.FC<{ dur: number }> => ({ dur }) => { const t = useT(); return <>{fn(t, dur / 30)}</>; };
const k01 = (x: number) => Math.min(1, Math.max(0, x));
type Path = { from: V3; to: V3; start?: number; end?: number };
const P: React.FC<{ who: keyof typeof C; pos: V3; pose?: Omit<ToonPose, "t">; path?: Path; seed?: number; h?: number; yaw?: number; light?: number }> = ({ who, pos, pose, path, seed, h, yaw, light }) =>
  <Toon spec={C[who]} pose={{ ...(POSE[who] ?? {}), ...pose }} pos={pos} path={path} seed={seed} h={h} yaw={yaw} light={light} />;
const L = LOOKS;

// the inuman table: Lolo in the middle, his two buddies, (optionally) the apo filming
type Pose = Omit<ToonPose, "t">;
const Table: React.FC<{ lolo?: Pose; b1?: Pose; b2?: Pose; apo?: boolean | Pose }> = ({ lolo, b1, b2, apo }) => (
  <Inuman>
    <P who="lolo" pos={[0, 0.45, -0.95]} pose={{ sit: true, talk: true, ...lolo }} />
    <P who="barkada1" pos={[-1.25, 0.45, -0.1]} pose={{ sit: true, eyes: "dot", mouth: "smile", look: 1, ...b1 }} seed={2} />
    <P who="barkada2" pos={[1.25, 0.45, -0.1]} pose={{ sit: true, eyes: "dot", mouth: "smile", look: -1, ...b2 }} seed={3} />
    {apo ? <P who="apo" pos={[1.95, 0, 0.9]} pose={typeof apo === "object" ? apo : {}} seed={4} /> : null}
  </Inuman>
);
const laughing: Pose = { eyes: "happy", mouth: "grin" };

// the apo hosts from Lolo's bedside (Lolo is sick: the owner's change). She stands (or sits) to the right of his bed.
const Bedside: React.FC<{ apo?: Pose; apoPos?: V3; lolo?: Pose; thermo?: boolean }> = ({ apo, apoPos = [0.95, 0, 1.0], lolo, thermo }) => (
  <Bedroom lolo={lolo} thermo={thermo}><P who="apo" pos={apoPos} pose={{ talk: true, ...apo }} seed={4} /></Bedroom>
);

export const SHOTS: Record<number, Shot> = {
  1: { look: L.bedroom, focus: 2.2, cam: { from: [0.95, 1.45, 3.4], to: [0.95, 1.46, 3.0], lookFrom: [0.95, 1.3, 1.0], fov: 46 },
    Body: B(() => <Bedside apo={{ armR: "up", prop: "phone", eyes: "happy", mouth: "grin" }} />) },
  2: { look: L.bedroom, focus: 1.5, tr: "cut", cam: { from: [0.95, 1.42, 2.6], to: [0.95, 1.42, 2.4], lookFrom: [0.95, 1.36, 1.0], fov: 44, sway: 0.4 },
    Body: B(() => <Bedside apo={{ armR: "up", prop: "phone", eyes: "happy", mouth: "open", talk: false }} />) },
  3: { look: L.bedroom, focus: 2.3, cam: { from: [0.6, 1.45, 3.6], to: [0.7, 1.45, 3.2], lookFrom: [0.9, 1.2, 1.0], fov: 46 },
    Body: B(() => <Bedside apo={{ armL: "wave", armR: "down", prop: "none", eyes: "happy", mouth: "grin" }} />) },
  4: { look: L.bedroom, focus: 3.4, cam: { from: [0.1, 1.75, 4.4], to: [0.15, 1.65, 3.7], lookFrom: [-0.2, 0.95, 0.3], fov: 50 },
    Body: B(() => <Bedside apoPos={[0.4, 0, 1.25]} apo={{ armL: "point", armR: "down", prop: "none", eyes: "happy", mouth: "smile", look: -1 }} />) },
  5: { look: L.bedroom, focus: 2.1, cam: { from: [-0.45, 1.45, 2.4], to: [-0.5, 1.4, 2.05], lookFrom: [-0.55, 0.95, 0], fov: 48 },
    Body: B(() => <Bedside thermo />) },
  6: { look: L.bedroom, focus: 2.5, cam: { from: [0.0, 1.55, 3.6], to: [-0.05, 1.5, 3.2], lookFrom: [-0.2, 1.05, 0.5], fov: 54 },
    Body: B(() => <Bedside apoPos={[0.3, 0, 1.3]} apo={{ armL: "point", armR: "down", prop: "none", eyes: "happy", mouth: "grin", look: -1 }} lolo={{ eyes: "half", mouth: "smile" }} />) },
  7: { look: L.bedroom, focus: 2.2, cam: { from: [1.6, 1.4, 3.0], to: [1.3, 1.35, 2.5], lookFrom: [0.5, 1.0, 0.6], fov: 48 },
    Body: B(() => <Bedside apoPos={[0.95, 0.45, 0.95]} apo={{ sit: true, armL: "wave", armR: "down", prop: "none", eyes: "happy", mouth: "grin" }} />) },
  8: { look: L.bedroom, focus: 2.2, dir: [0, 1], cam: { from: [0.95, 1.45, 3.5], to: [0.95, 1.45, 3.0], lookFrom: [0.95, 1.28, 1.0], fov: 46, ease: "out" },
    Body: B(() => <Bedside apo={{ armL: "wave", armR: "down", prop: "none", eyes: "happy", mouth: "grin" }} />) },
  9: { look: L.street, focus: 12, tr: "dissolve", cam: { from: [2.6, 1.6, 6], to: [1.8, 1.7, 3.4], lookFrom: [-1.8, 1.5, -22], lookTo: [-1.8, 1.4, -6], fov: 50 },
    Body: B((t) => { const z = -30 + t * 7; return <Street>
      <Jeepney pos={[-1.8, 0, z]} rotY={Math.PI} speed={7} />
      <P who="apo" pos={[-2.25, 0.62, z + 1.75]} pose={{ sit: true, eyes: "happy", mouth: "smile", armR: "down", prop: "none" }} h={1.5} />
    </Street>; }) },
  10: { look: L.street, focus: 3.6, cam: { from: [1.5, 1.1, -1.6], to: [1.0, 1.2, -0.8], lookFrom: [-1.0, 1.2, -4.2], fov: 48 },
    Body: B((t) => <Street><Jeepney pos={[-1.0, 0, -7 + t * 1.2]} rotY={Math.PI} speed={1.2} /></Street>) },
  11: { look: L.jeepIn, focus: 2.4, cam: { from: [0, 1.45, 2.7], to: [0, 1.42, 2.25], lookFrom: [0, 1.2, -1.5], fov: 54 },
    Body: B((t) => <JeepInside scroll={t * 6}>
      <P who="pass1" pos={[-0.62, 0.7, -1.0]} pose={{ sit: true, armR: "hold", prop: "phone", eyes: "half", mouth: "flat" }} seed={1} />
      <P who="pass2" pos={[0.62, 0.7, -0.4]} pose={{ sit: true, armR: "hold", prop: "phone", eyes: "half", mouth: "smile" }} seed={2} />
      <P who="pass3" pos={[-0.62, 0.7, 0.4]} pose={{ sit: true, armR: "hold", prop: "phone", eyes: "half", mouth: "flat" }} seed={3} />
      <P who="apo" pos={[0.62, 0.7, 0.9]} pose={{ sit: true, armR: "point", prop: "none", eyes: "half", mouth: "flat", fx: "!", look: -1 }} />
    </JeepInside>) },
  12: { look: L.prewar, focus: 7, tr: "dissolve", cam: { from: [-4, 2, 9], to: [-1, 2.2, 8], lookFrom: [-3, 1.5, 0], lookTo: [1, 1.5, 0], fov: 52, ease: "linear" },
    Body: B((t) => <Street50>
      <AutoCalesa pos={[-9 + t * 4, 0, 2]} rotY={-Math.PI / 2} speed={4} />
      <P who="man30" pos={[0, 0, 0]} path={{ from: [2, 0, -2.6], to: [-1, 0, -2.6], start: 0, end: 3 }} />
    </Street50>) },
  13: { look: L.prewar, focus: 4.4, cam: { from: [1.4, 1.6, 6.6], to: [0.8, 1.6, 5.8], lookFrom: [-0.6, 1.4, 2], fov: 50 },
    Body: B((t) => { const x = -2.4 + t * 1.0; return <Street50>
      <AutoCalesa pos={[x, 0, 2]} rotY={-Math.PI / 2} speed={1} />
      <P who="man30" pos={[x - 0.45, 0.8, 1.7]} pose={{ sit: true, eyes: "happy", mouth: "smile" }} />
      <P who="woman30" pos={[x - 0.45, 0.8, 2.3]} pose={{ sit: true, eyes: "dot", mouth: "smile" }} seed={2} />
    </Street50>; }) },
  14: { look: L.prewar, focus: 3.2, cam: { from: [0.9, 1.5, 5.2], to: [0.4, 1.45, 4.6], lookFrom: [-0.4, 1.3, 2], fov: 46 },
    Body: B(() => <Street50>
      <AutoCalesa pos={[-0.6, 0, 2]} rotY={-Math.PI / 2} />
      <P who="man30" pos={[-1.05, 0.8, 1.7]} pose={{ sit: true, eyes: "wide", mouth: "o", fx: "sweat" }} />
      <P who="woman30" pos={[-1.05, 0.8, 2.3]} pose={{ sit: true, eyes: "dot", mouth: "flat", armL: "hips" }} seed={2} />
      <P who="civ1" pos={[-0.2, 0.8, 2.0]} pose={{ sit: true, eyes: "wide", mouth: "wavy" }} seed={3} h={1.55} />
    </Street50>) },
  15: { look: L.war, focus: 14, tr: "dissolve", cam: { from: [2, 3, 12], to: [0.5, 3.6, 8], lookFrom: [0, 3, -20], fov: 54 },
    Body: B(() => <Ruins />) },
  16: { look: L.war, focus: 12, cam: { from: [-3, 6, 10], to: [2, 8, -2], lookFrom: [0, 1, -14], lookTo: [0, 1, -28], fov: 54, ease: "inout" },
    Body: B(() => <Ruins />) },
  17: { look: L.war, focus: 5, cam: { from: [-1.6, 1.6, 6], to: [-0.6, 1.7, 4.8], lookFrom: [0, 1.3, -1], fov: 50 },
    Body: B(() => <Ruins burning={false}>
      <Car kind="vintage" color="#2a2622" pos={[3.2, 0.2, -3]} rotY={0.6} lights={false} />
      <P who="civ1" pos={[0, 0, 0]} path={{ from: [-2.5, 0, 0.6], to: [0.2, 0, 0.4], start: 0, end: 3.2 }} pose={{ armR: "hold", prop: "bundle", eyes: "sad", mouth: "frown" }} />
      <P who="civ2" pos={[0, 0, 0]} path={{ from: [-3.4, 0, -0.4], to: [-0.8, 0, -0.6], start: 0, end: 3.2 }} pose={{ eyes: "sad", mouth: "frown" }} seed={2} />
    </Ruins>) },
  18: { look: L.bedroom, focus: 1.6, tr: "cut", cam: { from: [0.95, 1.45, 2.8], to: [0.95, 1.44, 2.5], lookFrom: [0.95, 1.33, 1.0], fov: 44, sway: 0.5 },
    Body: B(() => <Bedside apo={{ armL: "up", armR: "up", prop: "none", eyes: "wide", mouth: "o", fx: "!", talk: false }} />) },
  19: { look: L.depot, focus: 14, tr: "dissolve", cam: { from: [8, 5, 14], to: [5, 4.4, 10], lookFrom: [0, 0.8, -6], fov: 52 },
    Body: B(() => <Depot />) },
  20: { look: L.depot, focus: 4, cam: { from: [-8.5, 1.4, 1.8], to: [5.5, 1.6, 1.6], lookFrom: [-6, 0.9, -4], lookTo: [8, 0.9, -4], fov: 52, ease: "linear" },
    Body: B(() => <Depot />) },
  21: { look: L.shop, focus: 3.6, cam: { from: [3.6, 1.7, 4.2], to: [2.8, 1.6, 3.4], lookFrom: [0, 1.1, 0], fov: 50 },
    Body: B(() => <Workshop>
      <ArmyJeep pos={[0, 0, 0]} />
      <P who="mek1" pos={[1.5, 0, 0.6]} pose={{ eyes: "curious", mouth: "flat", armL: "hips", fx: "?" }} />
      <P who="mek2" pos={[-1.6, 0, 0.9]} pose={{ eyes: "half", mouth: "wavy", armR: "point" }} seed={2} />
    </Workshop>) },
  22: { look: L.shop, focus: 9.5, cam: { from: [10, 1.9, 0.3], to: [9.4, 1.9, 0.3], lookFrom: [0, 1.0, 0.3], fov: 54 },
    Body: B((t) => <Workshop noSide>
      <ArmyJeep pos={[0, 0, -0.4]} stretch={k01(t / 0.9)} />
      <Sparks pos={[0.8, 0.9, 0.2]} on={t < 1.4} />
      <P who="mek1" pos={[1.6, 0, 2.2]} pose={{ armR: "point", eyes: "happy", mouth: "grin" }} />
      <P who="mek2" pos={[1.6, 0, -2.4]} pose={{ armL: "point", eyes: "wide", mouth: "o" }} seed={2} />
    </Workshop>) },
  23: { look: L.shop, focus: 6, cam: { from: [5.0, 2.6, 4.4], to: [4.2, 2.3, 3.6], lookFrom: [0, 1.2, 0], fov: 52 },
    Body: B((t) => <Workshop>
      <Jeepney pos={[0, 0, 0]} seats={t > 0.4} roof={k01((t - 0.8) / 0.5)} decor={k01((t - 1.5) / 0.4)} paint={t > 1.6 ? "color" : "olive"} />
      <Sparks pos={[1.0, 1.6, -0.5]} on={t > 0.8 && t < 1.5} />
      <P who="mek1" pos={[1.8, 0, 2.6]} pose={{ armR: "up", eyes: "happy", mouth: "grin" }} />
      <P who="mek2" pos={[-1.8, 0, 2.4]} pose={{ armR: "hold", prop: "plank", eyes: "dot", mouth: "smile" }} seed={2} />
    </Workshop>) },
  24: { look: L.shop, focus: 5, cam: { from: [2.6, 1.6, 7], to: [1.8, 1.6, 6.2], lookFrom: [0, 1.2, 0], fov: 50 },
    Body: B((t) => <Workshop open>
      <Jeepney pos={[0, 0, Math.min(2.5, t * 1.4)]} rotY={Math.PI} speed={t < 1.8 ? 1.4 : 0} />
      <P who="mek1" pos={[2.2, 0, 3.2]} pose={{ armR: "wave", eyes: "happy", mouth: "grin" }} />
      <P who="pass2" pos={[0, 0, 0]} path={{ from: [3.6, 0, 5.4], to: [1.4, 0, 4.6], start: 0.4, end: 2.0 }} pose={{ eyes: "happy", mouth: "smile" }} seed={3} />
    </Workshop>) },
  25: { look: L.bedroom, focus: 2.6, cam: { from: [-0.1, 1.6, 3.8], to: [-0.15, 1.55, 3.3], lookFrom: [-0.2, 1.05, 0.5], fov: 54 },
    Body: B(() => <Bedside apoPos={[0.35, 0, 1.3]} apo={{ armL: "up", armR: "down", prop: "none", eyes: "happy", mouth: "grin" }} lolo={{ eyes: "half", mouth: "smile", fx: undefined }} />) },
  26: { look: L.fifties, focus: 6, tr: "dissolve", cam: { from: [-2.2, 1.8, 8.6], to: [-0.8, 1.9, 7.6], lookFrom: [-0.3, 1.5, 1.6], fov: 52 },
    Body: B(() => <Street50>
      <Calesa pos={[0.8, 0, 1.6]} rotY={-Math.PI / 2} />
      <P who="kutsero" pos={[-1.2, 0, 2.3]} pose={{ back: true }} />
    </Street50>) },
  27: { look: L.shop, focus: 6, cam: { from: [3, 1.8, 8], to: [1.6, 1.8, 6.6], lookFrom: [0, 2.2, -3], fov: 50 },
    Body: B(() => <Workshop sign={["SARAO", "TALYER"]} open>
      <ArmyJeep pos={[-1.2, 0, -1.6]} rotY={0.3} />
      <P who="kutsero" pos={[0.6, 0, 1.8]} pose={{ back: true }} />
      <Calesa pos={[4.2, 0, 3.6]} rotY={Math.PI} />
    </Workshop>) },
  28: { look: L.shop, focus: 5, cam: { from: [-4, 1.8, 5], to: [-2.4, 1.7, 4], lookFrom: [0, 1.3, -0.5], fov: 50, ease: "linear" },
    Body: B(() => <Workshop sign={["SARAO", "TALYER"]}>
      <Jeepney pos={[0, 0, -0.6]} rotY={0.25} name="SARAO" />
      <Sparks pos={[-1.0, 0.8, 0.8]} />
      <P who="mek1" pos={[-1.6, 0, 1.3]} pose={{ armR: "hold", prop: "plank" }} />
      <P who="mek2" pos={[1.8, 0, 1.6]} pose={{ armR: "point", eyes: "happy", mouth: "smile" }} seed={2} />
    </Workshop>) },
  29: { look: L.shop, focus: 2.2, cam: { from: [1.9, 1.55, -3.6], to: [1.4, 1.48, -3.1], lookFrom: [0, 1.3, -2.1], fov: 44 },
    Body: B(() => <Workshop sign={["SARAO", "TALYER"]}><Jeepney pos={[0, 0, 0]} name="SARAO" /></Workshop>) },
  30: { look: L.fair, focus: 20, tr: "dissolve", cam: { from: [10, 4, 16], to: [6, 4.4, 12], lookFrom: [-6, 6, -24], lookTo: [0, 3, -8], fov: 52, ease: "inout" },
    Body: B(() => <Fair>
      <Jeepney pos={[2, 0.3, -1]} rotY={-Math.PI / 2 + 0.3} name="SARAO" />
      <P who="man64" pos={[0, 0, 0]} path={{ from: [6, 0, 5], to: [4, 0, 3], start: 0, end: 2.5 }} />
      <P who="woman64" pos={[0, 0, 0]} path={{ from: [7, 0, 5.6], to: [5, 0, 3.6], start: 0.2, end: 2.7 }} seed={2} />
    </Fair>) },
  31: { look: L.fair, focus: 5, cam: { from: [-2, 1.8, 6.5], to: [0, 1.8, 5.6], lookFrom: [1.5, 1.4, -1], fov: 50, ease: "linear" },
    Body: B(() => <Fair>
      <Jeepney pos={[2, 0.3, -1]} rotY={-Math.PI / 2 + 0.3} name="SARAO" />
      <P who="man64" pos={[-0.6, 0, 2.2]} pose={{ eyes: "wide", mouth: "o", fx: "!", armR: "point" }} />
      <P who="woman64" pos={[0.6, 0, 2.6]} pose={{ eyes: "happy", mouth: "smile", armL: "wave" }} seed={2} />
      <P who="man30" pos={[3.6, 0, 2.4]} pose={{ eyes: "happy", mouth: "grin" }} seed={3} />
      <Flag pos={[5.4, 0.3, -0.4]} s={0.7} />
    </Fair>) },
  32: { look: L.bedroom, focus: 2.0, cam: { from: [1.1, 1.45, 3.4], to: [0.95, 1.45, 2.9], lookFrom: [0.95, 1.28, 1.0], fov: 46, ease: "out" },
    Body: B(() => <Bedside apo={{ armL: "point", armR: "down", prop: "none", eyes: "half", mouth: "smile" }} />) },
  33: { look: L.street, focus: 4.5, tr: "dissolve", cam: { from: [2.6, 1.4, -1], to: [2.0, 1.5, -2.2], lookFrom: [-1.0, 1.3, -6], fov: 50 },
    Body: B(() => <Street><Jeepney pos={[-1.0, 0, -6.5]} rotY={Math.PI} /></Street>) },
  34: { look: L.jeepIn, focus: 2.0, cam: { from: [0.15, 1.45, 2.2], to: [0.05, 1.42, 1.8], lookFrom: [-0.35, 1.25, -0.4], fov: 52 },
    Body: B((t) => <JeepInside scroll={t * 5}>
      <P who="apo" pos={[-0.62, 0.7, -0.2]} pose={{ sit: true, armL: "point", armR: "hold", prop: "coin", propHand: "R", eyes: "half", mouth: "smile", talk: true }} />
      <P who="pass2" pos={[0.62, 0.7, -0.8]} pose={{ sit: true, armR: "hold", prop: "phone", eyes: "half", mouth: "flat" }} seed={2} />
      <P who="pass1" pos={[0.62, 0.7, 0.4]} pose={{ sit: true, eyes: "dot", mouth: "smile" }} seed={1} />
    </JeepInside>) },
  35: { look: L.jeepIn, focus: 1.5, tr: "cut", cam: { from: [-0.3, 1.45, 1.4], to: [-0.45, 1.42, 1.1], lookFrom: [-0.62, 1.4, -0.2], fov: 46, sway: 0.4 },
    Body: B(() => <JeepInside scroll={0}>
      <P who="apo" pos={[-0.62, 0.7, -0.2]} pose={{ sit: true, armL: "up", armR: "hold", prop: "coin", eyes: "happy", mouth: "grin" }} />
    </JeepInside>) },
};
