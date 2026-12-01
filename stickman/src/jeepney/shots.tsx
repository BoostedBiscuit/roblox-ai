// Jeepney shot list: one entry per shot in episodes/jeepney/shots.json (32 shots: the LANS intro, then 8 narrated scenes).
// Lolo Berting tells it at an inuman (the owner's style); the story is acted out in between, following the owner's "eksena" notes.
// tr = how the shot comes in: "whip" (default), "dissolve" (time / place jumps) or "cut" (the punches).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { CamKeys, Look, V3 } from "../engine/Stage";
import { Toon } from "../engine/Toon";
import type { ToonPose } from "../engine/draw";
import { Street50, Car } from "../balete/sets";
import { C, POSE } from "./cast";
import { LOOKS, Inuman, Street, Jeepney, JeepInside, AutoCalesa, Ruins, Depot, ArmyJeep, Workshop, Sparks, Calesa, Fair, Flag } from "./sets";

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

export const SHOTS: Record<number, Shot> = {
  // INTRO · the LANS gag: "This is Berting!!" — "Lo, hindi ka si LANS." — "Ay, ganern??" — "Oh sya,"
  1: { look: L.inuman, focus: 2.6, cam: { from: [0, 1.42, 2.3], to: [0, 1.45, 1.7], lookFrom: [0, 1.3, -0.95], fov: 46, ease: "out" },
    Body: B(() => <Table lolo={{ armL: "wave", eyes: "happy", mouth: "grin", talk: false, fx: undefined }} apo={{}} />) },
  2: { look: L.inuman, focus: 2.4, cam: { from: [0.5, 1.5, 3.2], to: [0.95, 1.5, 2.8], lookFrom: [1.95, 1.3, 0.9], fov: 44 },
    Body: B(() => <Table lolo={{ armL: "wave", eyes: "happy", mouth: "grin", talk: false, fx: undefined }} b2={laughing} apo={{ talk: true }} />) },
  3: { look: L.inuman, focus: 2.0, tr: "cut", cam: { from: [0, 1.46, 1.25], to: [0, 1.45, 1.0], lookFrom: [0, 1.4, -0.95], fov: 44, sway: 0.3 },
    Body: B(() => <Table lolo={{ eyes: "curious", mouth: "o", fx: "?", talk: false }} />) },
  4: { look: L.inuman, focus: 3.4, cam: { from: [2.4, 1.8, 3.2], to: [1.6, 1.7, 2.6], lookFrom: [0, 1.1, -0.5], fov: 50 },
    Body: B(() => <Table lolo={{ armL: "shrug", eyes: "half", fx: undefined }} b1={laughing} b2={laughing} apo={{ eyes: "dot", mouth: "smile" }} />) },
  // 1 · "Hoy, mga apo!" (hook text on screen) — the jeepney you ride every day — everyone on their phones
  5: { look: L.inuman, focus: 2.2, dir: [0, 1], cam: { from: [0, 1.5, 2.4], to: [0, 1.5, 1.7], lookFrom: [0, 1.35, -0.95], fov: 46, ease: "out" },
    Body: B(() => <Table lolo={{ armL: "point", eyes: "angry", fx: "vein" }} b1={{ eyes: "wide", mouth: "o", look: 1 }} b2={{ eyes: "wide", mouth: "o", look: -1 }} />) },
  6: { look: L.street, focus: 12, tr: "dissolve", cam: { from: [2.6, 1.6, 6], to: [1.8, 1.7, 3.4], lookFrom: [-1.8, 1.5, -22], lookTo: [-1.8, 1.4, -6], fov: 50 },
    Body: B((t) => { const z = -30 + t * 7; return <Street>
      <Jeepney pos={[-1.8, 0, z]} rotY={Math.PI} speed={7} />
      <P who="lolo" pos={[-2.25, 0.62, z + 1.75]} pose={{ sit: true, eyes: "angry", mouth: "frown", fx: undefined }} h={1.6} />
    </Street>; }) },
  7: { look: L.street, focus: 3.6, cam: { from: [1.5, 1.1, -1.6], to: [1.0, 1.2, -0.8], lookFrom: [-1.0, 1.2, -4.2], fov: 48 },
    Body: B((t) => <Street><Jeepney pos={[-1.0, 0, -7 + t * 1.2]} rotY={Math.PI} speed={1.2} /></Street>) },
  8: { look: L.jeepIn, focus: 2.4, cam: { from: [0, 1.45, 2.7], to: [0, 1.42, 2.25], lookFrom: [0, 1.2, -1.5], fov: 54 },
    Body: B((t) => <JeepInside scroll={t * 6}>
      <P who="pass1" pos={[-0.62, 0.7, -1.0]} pose={{ sit: true, armR: "hold", prop: "phone", eyes: "half", mouth: "flat" }} seed={1} />
      <P who="pass2" pos={[0.62, 0.7, -0.4]} pose={{ sit: true, armR: "hold", prop: "phone", eyes: "half", mouth: "smile" }} seed={2} />
      <P who="pass3" pos={[-0.62, 0.7, 0.4]} pose={{ sit: true, armR: "hold", prop: "phone", eyes: "half", mouth: "flat" }} seed={3} />
      <P who="lolo" pos={[0.62, 0.7, 0.9]} pose={{ sit: true, eyes: "angry", fx: "vein", look: -1 }} />
    </JeepInside>) },
  // 2 · before the war: the auto calesa in Manila
  9: { look: L.prewar, focus: 7, tr: "dissolve", cam: { from: [-4, 2, 9], to: [-1, 2.2, 8], lookFrom: [-3, 1.5, 0], lookTo: [1, 1.5, 0], fov: 52, ease: "linear" },
    Body: B((t) => <Street50>
      <AutoCalesa pos={[-9 + t * 4, 0, 2]} rotY={-Math.PI / 2} speed={4} />
      <P who="man30" pos={[0, 0, 0]} path={{ from: [2, 0, -2.6], to: [-1, 0, -2.6], start: 0, end: 3 }} />
    </Street50>) },
  10: { look: L.prewar, focus: 4.4, cam: { from: [1.4, 1.6, 6.6], to: [0.8, 1.6, 5.8], lookFrom: [-0.6, 1.4, 2], fov: 50 },
    Body: B((t) => { const x = -2.4 + t * 1.0; return <Street50>
      <AutoCalesa pos={[x, 0, 2]} rotY={-Math.PI / 2} speed={1} />
      <P who="man30" pos={[x - 0.45, 0.8, 1.7]} pose={{ sit: true, eyes: "happy", mouth: "smile" }} />
      <P who="woman30" pos={[x - 0.45, 0.8, 2.3]} pose={{ sit: true, eyes: "dot", mouth: "smile" }} seed={2} />
    </Street50>; }) },
  11: { look: L.prewar, focus: 3.2, cam: { from: [0.9, 1.5, 5.2], to: [0.4, 1.45, 4.6], lookFrom: [-0.4, 1.3, 2], fov: 46 },
    Body: B(() => <Street50>
      <AutoCalesa pos={[-0.6, 0, 2]} rotY={-Math.PI / 2} />
      <P who="man30" pos={[-1.05, 0.8, 1.7]} pose={{ sit: true, eyes: "wide", mouth: "o", fx: "sweat" }} />
      <P who="woman30" pos={[-1.05, 0.8, 2.3]} pose={{ sit: true, eyes: "dot", mouth: "flat", armL: "hips" }} seed={2} />
      <P who="civ1" pos={[-0.2, 0.8, 2.0]} pose={{ sit: true, eyes: "wide", mouth: "wavy" }} seed={3} h={1.55} />
    </Street50>) },
  // 3 · the war: almost everything destroyed; afterwards, nothing to ride
  12: { look: L.war, focus: 14, tr: "dissolve", cam: { from: [2, 3, 12], to: [0.5, 3.6, 8], lookFrom: [0, 3, -20], fov: 54 },
    Body: B(() => <Ruins />) },
  13: { look: L.war, focus: 12, cam: { from: [-3, 6, 10], to: [2, 8, -2], lookFrom: [0, 1, -14], lookTo: [0, 1, -28], fov: 54, ease: "inout" },
    Body: B(() => <Ruins />) },
  14: { look: L.war, focus: 5, cam: { from: [-1.6, 1.6, 6], to: [-0.6, 1.7, 4.8], lookFrom: [0, 1.3, -1], fov: 50 },
    Body: B(() => <Ruins burning={false}>
      <Car kind="vintage" color="#2a2622" pos={[3.2, 0.2, -3]} rotY={0.6} lights={false} />
      <P who="civ1" pos={[0, 0, 0]} path={{ from: [-2.5, 0, 0.6], to: [0.2, 0, 0.4], start: 0, end: 3.2 }} pose={{ armR: "hold", prop: "bundle", eyes: "sad", mouth: "frown" }} />
      <P who="civ2" pos={[0, 0, 0]} path={{ from: [-3.4, 0, -0.4], to: [-0.8, 0, -0.6], start: 0, end: 3.2 }} pose={{ eyes: "sad", mouth: "frown" }} seed={2} />
    </Ruins>) },
  15: { look: L.inuman, focus: 2.0, tr: "cut", cam: { from: [0.2, 1.5, 1.6], to: [0, 1.48, 1.3], lookFrom: [0, 1.35, -0.95], fov: 44, sway: 0.5 },
    Body: B(() => <Table lolo={{ eyes: "angry", mouth: "open", armL: "up", fx: "vein", talk: false }} b1={{ eyes: "wide", mouth: "o", look: 1 }} />) },
  // 4 · what the Americans left behind: hundreds of military jeeps… and the Filipinos thought…
  16: { look: L.depot, focus: 14, tr: "dissolve", cam: { from: [8, 5, 14], to: [5, 4.4, 10], lookFrom: [0, 0.8, -6], fov: 52 },
    Body: B(() => <Depot />) },
  17: { look: L.depot, focus: 4, cam: { from: [-8.5, 1.4, 1.8], to: [5.5, 1.6, 1.6], lookFrom: [-6, 0.9, -4], lookTo: [8, 0.9, -4], fov: 52, ease: "linear" },
    Body: B(() => <Depot />) },
  18: { look: L.shop, focus: 3.6, cam: { from: [3.6, 1.7, 4.2], to: [2.8, 1.6, 3.4], lookFrom: [0, 1.1, 0], fov: 50 },
    Body: B(() => <Workshop>
      <ArmyJeep pos={[0, 0, 0]} />
      <P who="mek1" pos={[1.5, 0, 0.6]} pose={{ eyes: "curious", mouth: "flat", armL: "hips", fx: "?" }} />
      <P who="mek2" pos={[-1.6, 0, 0.9]} pose={{ eyes: "half", mouth: "wavy", armR: "point" }} seed={2} />
    </Workshop>) },
  // 5 · stretched, seats, a roof, decorations… a passenger vehicle. That's Pinoy ingenuity!
  19: { look: L.shop, focus: 9.5, cam: { from: [10, 1.9, 0.3], to: [9.4, 1.9, 0.3], lookFrom: [0, 1.0, 0.3], fov: 54 },
    Body: B((t) => <Workshop noSide>
      <ArmyJeep pos={[0, 0, -0.4]} stretch={k01(t / 0.9)} />
      <Sparks pos={[0.8, 0.9, 0.2]} on={t < 1.4} />
      <P who="mek1" pos={[1.6, 0, 2.2]} pose={{ armR: "point", eyes: "happy", mouth: "grin" }} />
      <P who="mek2" pos={[1.6, 0, -2.4]} pose={{ armL: "point", eyes: "wide", mouth: "o" }} seed={2} />
    </Workshop>) },
  20: { look: L.shop, focus: 6, cam: { from: [5.0, 2.6, 4.4], to: [4.2, 2.3, 3.6], lookFrom: [0, 1.2, 0], fov: 52 },
    Body: B((t) => <Workshop>
      <Jeepney pos={[0, 0, 0]} seats={t > 0.4} roof={k01((t - 0.8) / 0.5)} decor={k01((t - 1.5) / 0.4)} paint={t > 1.6 ? "color" : "olive"} />
      <Sparks pos={[1.0, 1.6, -0.5]} on={t > 0.8 && t < 1.5} />
      <P who="mek1" pos={[1.8, 0, 2.6]} pose={{ armR: "up", eyes: "happy", mouth: "grin" }} />
      <P who="mek2" pos={[-1.8, 0, 2.4]} pose={{ armR: "hold", prop: "plank", eyes: "dot", mouth: "smile" }} seed={2} />
    </Workshop>) },
  21: { look: L.shop, focus: 5, cam: { from: [2.6, 1.6, 7], to: [1.8, 1.6, 6.2], lookFrom: [0, 1.2, 0], fov: 50 },
    Body: B((t) => <Workshop open>
      <Jeepney pos={[0, 0, Math.min(2.5, t * 1.4)]} rotY={Math.PI} speed={t < 1.8 ? 1.4 : 0} />
      <P who="mek1" pos={[2.2, 0, 3.2]} pose={{ armR: "wave", eyes: "happy", mouth: "grin" }} />
      <P who="pass2" pos={[0, 0, 0]} path={{ from: [3.6, 0, 5.4], to: [1.4, 0, 4.6], start: 0.4, end: 2.0 }} pose={{ eyes: "happy", mouth: "smile" }} seed={3} />
    </Workshop>) },
  22: { look: L.inuman, focus: 2.6, cam: { from: [-0.4, 1.6, 2.5], to: [0, 1.55, 1.9], lookFrom: [0, 1.3, -0.8], fov: 48 },
    Body: B(() => <Table lolo={{ armL: "up", eyes: "happy", mouth: "grin", fx: undefined, talk: false }} b1={{ ...laughing, armR: "up" }} b2={{ ...laughing, armL: "up" }} />) },
  // 6 · 1953: a former calesa driver, Leonardo Sarao (from behind), opens a workshop; the Sarao jeepney with horses on the hood
  23: { look: L.fifties, focus: 6, tr: "dissolve", cam: { from: [-2.2, 1.8, 8.6], to: [-0.8, 1.9, 7.6], lookFrom: [-0.3, 1.5, 1.6], fov: 52 },
    Body: B(() => <Street50>
      <Calesa pos={[0.8, 0, 1.6]} rotY={-Math.PI / 2} />
      <P who="kutsero" pos={[-1.2, 0, 2.3]} pose={{ back: true }} />
    </Street50>) },
  24: { look: L.shop, focus: 6, cam: { from: [3, 1.8, 8], to: [1.6, 1.8, 6.6], lookFrom: [0, 2.2, -3], fov: 50 },
    Body: B(() => <Workshop sign={["SARAO", "TALYER"]} open>
      <ArmyJeep pos={[-1.2, 0, -1.6]} rotY={0.3} />
      <P who="kutsero" pos={[0.6, 0, 1.8]} pose={{ back: true }} />
      <Calesa pos={[4.2, 0, 3.6]} rotY={Math.PI} />
    </Workshop>) },
  25: { look: L.shop, focus: 5, cam: { from: [-4, 1.8, 5], to: [-2.4, 1.7, 4], lookFrom: [0, 1.3, -0.5], fov: 50, ease: "linear" },
    Body: B(() => <Workshop sign={["SARAO", "TALYER"]}>
      <Jeepney pos={[0, 0, -0.6]} rotY={0.25} name="SARAO" />
      <Sparks pos={[-1.0, 0.8, 0.8]} />
      <P who="mek1" pos={[-1.6, 0, 1.3]} pose={{ armR: "hold", prop: "plank" }} />
      <P who="mek2" pos={[1.8, 0, 1.6]} pose={{ armR: "point", eyes: "happy", mouth: "smile" }} seed={2} />
    </Workshop>) },
  26: { look: L.shop, focus: 2.2, cam: { from: [1.9, 1.55, -3.6], to: [1.4, 1.48, -3.1], lookFrom: [0, 1.3, -2.1], fov: 44 },
    Body: B(() => <Workshop sign={["SARAO", "TALYER"]}><Jeepney pos={[0, 0, 0]} name="SARAO" /></Workshop>) },
  // 7 · the 1964 New York World's Fair: a symbol of the Filipino
  27: { look: L.fair, focus: 20, tr: "dissolve", cam: { from: [10, 4, 16], to: [6, 4.4, 12], lookFrom: [-6, 6, -24], lookTo: [0, 3, -8], fov: 52, ease: "inout" },
    Body: B(() => <Fair>
      <Jeepney pos={[2, 0.3, -1]} rotY={-Math.PI / 2 + 0.3} name="SARAO" />
      <P who="man64" pos={[0, 0, 0]} path={{ from: [6, 0, 5], to: [4, 0, 3], start: 0, end: 2.5 }} />
      <P who="woman64" pos={[0, 0, 0]} path={{ from: [7, 0, 5.6], to: [5, 0, 3.6], start: 0.2, end: 2.7 }} seed={2} />
    </Fair>) },
  28: { look: L.fair, focus: 5, cam: { from: [-2, 1.8, 6.5], to: [0, 1.8, 5.6], lookFrom: [1.5, 1.4, -1], fov: 50, ease: "linear" },
    Body: B(() => <Fair>
      <Jeepney pos={[2, 0.3, -1]} rotY={-Math.PI / 2 + 0.3} name="SARAO" />
      <P who="man64" pos={[-0.6, 0, 2.2]} pose={{ eyes: "wide", mouth: "o", fx: "!", armR: "point" }} />
      <P who="woman64" pos={[0.6, 0, 2.6]} pose={{ eyes: "happy", mouth: "smile", armL: "wave" }} seed={2} />
      <P who="man30" pos={[3.6, 0, 2.4]} pose={{ eyes: "happy", mouth: "grin" }} seed={3} />
      <Flag pos={[5.4, 0.3, -0.4]} s={0.7} />
    </Fair>) },
  // 8 · so next time you ride… respect the jeep! And pay right! "Bayad po!"
  29: { look: L.inuman, focus: 2.2, cam: { from: [0.3, 1.5, 2.2], to: [0, 1.48, 1.6], lookFrom: [0, 1.35, -0.95], fov: 46, ease: "out" },
    Body: B(() => <Table lolo={{ armL: "point", eyes: "half", fx: undefined }} b1={{ eyes: "dot", mouth: "flat", look: 1 }} b2={{ eyes: "dot", mouth: "flat", look: -1 }} />) },
  30: { look: L.street, focus: 4.5, tr: "dissolve", cam: { from: [2.6, 1.4, -1], to: [2.0, 1.5, -2.2], lookFrom: [-1.0, 1.3, -6], fov: 50 },
    Body: B(() => <Street><Jeepney pos={[-1.0, 0, -6.5]} rotY={Math.PI} /></Street>) },
  31: { look: L.jeepIn, focus: 2.0, cam: { from: [0.15, 1.45, 2.2], to: [0.05, 1.42, 1.8], lookFrom: [-0.35, 1.25, -0.4], fov: 52 },
    Body: B((t) => <JeepInside scroll={t * 5}>
      <P who="lolo" pos={[-0.62, 0.7, -0.2]} pose={{ sit: true, armL: "point", armR: "hold", prop: "coin", propHand: "R", eyes: "half", fx: undefined }} />
      <P who="pass2" pos={[0.62, 0.7, -0.8]} pose={{ sit: true, armR: "hold", prop: "phone", eyes: "half", mouth: "flat" }} seed={2} />
      <P who="pass1" pos={[0.62, 0.7, 0.4]} pose={{ sit: true, eyes: "dot", mouth: "smile" }} seed={1} />
    </JeepInside>) },
  32: { look: L.jeepIn, focus: 1.5, tr: "cut", cam: { from: [-0.3, 1.45, 1.4], to: [-0.45, 1.42, 1.1], lookFrom: [-0.62, 1.4, -0.2], fov: 46, sway: 0.4 },
    Body: B(() => <JeepInside scroll={0}>
      <P who="lolo" pos={[-0.62, 0.7, -0.2]} pose={{ sit: true, armL: "up", armR: "hold", prop: "coin", eyes: "angry", mouth: "open", fx: "vein", talk: true }} />
    </JeepInside>) },
};
