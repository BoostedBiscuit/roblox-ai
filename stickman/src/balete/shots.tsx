// Balete Drive shot list: one entry per shot in episodes/balete/shots.json (33 shots in 10 narrated scenes).
// tr = how the shot comes in: "whip" (default), "dissolve" (time / place jumps) or "cut" (the scares).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { CamKeys, Look, V3 } from "../engine/Stage";
import { Toon } from "../engine/Toon";
import type { ToonPose } from "../engine/draw";
import { C, POSE } from "./cast";
import { LOOKS, BaleteDrive, Car, CarInside, Street50, SpinningPaper, Porch, Newsroom, LoloNight, Shoe } from "./sets";

export type Shot = { look: Look; cam: CamKeys; focus: number; Body: React.FC<{ dur: number }>; tr?: "whip" | "dissolve" | "cut"; dir?: [number, number] };
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const B = (fn: (t: number, dur: number) => React.ReactNode): React.FC<{ dur: number }> => ({ dur }) => { const t = useT(); return <>{fn(t, dur)}</>; };
type Path = { from: V3; to: V3; start?: number; end?: number };
const P: React.FC<{ who: keyof typeof C; pos: V3; pose?: Omit<ToonPose, "t">; path?: Path; seed?: number; h?: number }> = ({ who, pos, pose, path, seed, h }) =>
  <Toon spec={C[who]} pose={{ ...(POSE[who] ?? {}), ...pose }} pos={pos} path={path} seed={seed} h={h} />;
const L = LOOKS;
const black: Look = { fog: "#000000", fogNear: 0.1, fogFar: 0.2, exposure: 0.0, vignette: 0, ink: 0 };

// the lolo under the moon, lecturing
const Lolo: React.FC<{ pose?: Omit<ToonPose, "t"> }> = ({ pose }) => <LoloNight><P who="lolo" pos={[0, 0, 0]} pose={{ talk: true, ...pose }} /></LoloNight>;
// inside a moving car: the road slides past; who drives, and (optionally) someone on the road ahead
const Inside: React.FC<{ t: number; kind: "patrol" | "taxi"; fifties?: boolean; speed?: number; driver?: keyof typeof C; dpose?: Omit<ToonPose, "t">; mirror?: boolean; mirrorDim?: number; road?: React.ReactNode }> =
  ({ t, kind, fifties, speed = 8, driver, dpose, mirror, mirrorDim, road }) => (
    <BaleteDrive fifties={fifties} scroll={t * speed} inWorld={road}>
      <CarInside kind={kind} lady={mirror} mirrorDim={mirrorDim}>
        {driver ? <P who={driver} pos={[-0.42, 0.2, 0.12]} pose={{ sit: true, ...dpose }} h={1.7} /> : null}
      </CarInside>
    </BaleteDrive>
  );

export const SHOTS: Record<number, Shot> = {
  // 1 · HOOK: midnight, empty Balete Drive, a lone taxi coming up the road (hook text on screen for 2 s)
  1: { look: L.night, focus: 14, cam: { from: [1.6, 1.1, 7], to: [1.1, 1.5, 2.5], lookFrom: [0.2, 1.8, -30], lookTo: [-0.6, 1.4, -22], fov: 52, ease: "inout" },
    Body: B((t) => <BaleteDrive><Car kind="taxi" pos={[-1.8, 0, -46 + t * 9]} rotY={Math.PI} speed={9} /></BaleteDrive>) },
  2: { look: L.night, focus: 9, cam: { from: [3.6, 1.4, 10], to: [2.6, 3.8, 3.5], lookFrom: [-0.6, 1.0, -2], lookTo: [-1.2, 2.2, -12], fov: 54 },
    Body: B((t) => <BaleteDrive><Car kind="taxi" pos={[1.8, 0, 2 - t * 7]} speed={7} /></BaleteDrive>) },
  3: { look: L.car, focus: 0.9, cam: { from: [0.85, 1.5, -0.45], to: [0.8, 1.48, -0.3], lookFrom: [-0.42, 1.0, 0.1], fov: 64 },
    Body: B((t) => <Inside t={t} kind="taxi" driver="driver" dpose={{ eyes: "wide", mouth: "wavy", fx: "sweat", look: -1 }} />) },
  4: { look: L.lolo, focus: 2.2, dir: [0, 1], cam: { from: [0, 1.5, 2.9], to: [0, 1.55, 2.2], lookFrom: [0, 1.25, 0], fov: 46, ease: "out" },
    Body: B(() => <Lolo pose={{ fx: "vein", eyes: "angry" }} />) },
  // 2 · New Manila by day: mansions behind gates, the road of giant baletes; in the old days one stood in the middle of the road
  5: { look: L.day, focus: 12, tr: "dissolve", cam: { from: [3.2, 2.0, 3], to: [2.2, 2.8, -1.5], lookFrom: [-10, 2.4, -8], lookTo: [-14, 4, -8], fov: 54 },
    Body: B(() => <BaleteDrive day><P who="driver2" pos={[-9.4, 0, -10.6]} pose={{ eyes: "dot", mouth: "flat" }} /></BaleteDrive>) },
  6: { look: L.day, focus: 30, cam: { from: [0.6, 4.6, 22], to: [-0.4, 3.2, 9], lookFrom: [0, 3.4, -20], lookTo: [0, 2.6, -30], fov: 54, ease: "inout", sway: 0.3 },
    Body: B(() => <BaleteDrive day />) },
  7: { look: L.fifties, focus: 16, tr: "dissolve", cam: { from: [4.6, 2.2, 9], to: [3.6, 3.6, 2.5], lookFrom: [0, 4.5, -18], lookTo: [0, 7, -18], fov: 54 },
    Body: B((t) => <BaleteDrive fifties middleTree lamps={false}><Car kind="vintage" color="#7a2a2a" pos={[2.0, 0, 4 - t * 6]} speed={6} lights={false} /></BaleteDrive>) },
  // 3 · the 1950s: the street buzzes, newspapers spin in, everyone talks about the White Lady
  8: { look: L.fifties, focus: 6, cam: { from: [-5, 1.6, 7.5], to: [0.8, 1.6, 6.8], lookFrom: [-3, 1.4, 0], lookTo: [1.6, 1.4, 0], fov: 52, ease: "linear" },
    Body: B(() => <Street50>
      <P who="man50" pos={[-2.4, 0, 0.4]} pose={{ fx: "!", eyes: "wide", mouth: "o", look: 1 }} />
      <P who="woman50" pos={[-1.2, 0, 0.9]} pose={{ talk: true, armR: "point", eyes: "wide" }} seed={2} />
      <P who="woman50b" pos={[0.2, 0, 0.5]} pose={{ eyes: "wide", mouth: "o", fx: "sweat" }} seed={3} />
      <P who="newsboy" pos={[3.0, 0, 1.1]} pose={{ armR: "hold", prop: "newspaper", paper: "BALITA", talk: true, eyes: "happy" }} seed={4} />
    </Street50>) },
  9: { look: L.fifties, focus: 3.2, cam: { from: [0, 2.0, 6.4], to: [0, 2.0, 6.0], lookFrom: [0, 2.0, 3], fov: 50 },
    Body: B(() => <Street50>
      <P who="man50" pos={[-2.4, 0, 0.4]} pose={{ eyes: "wide", mouth: "o" }} /><P who="woman50" pos={[-1.2, 0, 0.9]} pose={{ talk: true }} seed={2} />
      <SpinningPaper pos={[-0.15, 2.05, 3.2]} t0={0} head="MULTO SA|BALETE DRIVE!" />
      <SpinningPaper pos={[0.25, 1.95, 3.45]} t0={0.75} title="BALITANG GABI" head="BABAENG|NAKAPUTI?" />
    </Street50>) },
  10: { look: L.fifties, focus: 3.0, cam: { from: [-0.2, 2.0, 6.0], to: [0, 2.0, 5.1], lookFrom: [0, 1.95, 2], fov: 50, ease: "out" },
    Body: B(() => <Street50>
      <P who="man50" pos={[-1.6, 0, 0.6]} pose={{ armR: "hold", prop: "newspaper", paper: "ANG BALITA", fx: "!", eyes: "wide", mouth: "o" }} />
      <P who="woman50b" pos={[1.4, 0, 0.8]} pose={{ eyes: "wide", mouth: "o" }} seed={3} />
      <SpinningPaper pos={[0, 2.0, 2.4]} t0={-1} head="ANG WHITE LADY|NG BALETE|DRIVE" />
    </Street50>) },
  // 4 · night, the 1950s: a police captain on patrol; a woman in white by the road, thumbing a ride
  11: { look: L.fiftiesNight, focus: 7, tr: "dissolve", cam: { from: [-2.0, 1.3, 12], to: [-1.5, 1.7, 3], lookFrom: [1.8, 0.9, 4], lookTo: [1.8, 1.0, -5], fov: 52, ease: "linear" },
    Body: B((t) => <BaleteDrive fifties><Car kind="patrol" pos={[1.8, 0, 8 - t * 8]} speed={8} /></BaleteDrive>) },
  12: { look: L.car, focus: 0.9, cam: { from: [0.85, 1.5, -0.45], to: [0.8, 1.48, -0.3], lookFrom: [-0.42, 1.0, 0.1], fov: 64 },
    Body: B((t) => <Inside t={t} kind="patrol" fifties driver="captain" dpose={{ eyes: "half", mouth: "flat", look: -1 }} />) },
  13: { look: L.car, focus: 12, cam: { from: [-0.42, 1.52, 0.15], to: [-0.4, 1.5, 0.05], lookFrom: [0.6, 1.1, -20], fov: 54 },
    Body: B((t) => <Inside t={t} kind="patrol" fifties speed={6} road={<P who="lady" pos={[3.0, 0, -24]} pose={{ armR: "point" }} />} />) },
  14: { look: L.fiftiesNight, focus: 3.2, cam: { from: [1.2, 1.5, 4.6], to: [1.0, 1.55, 3.4], lookFrom: [3.0, 1.45, 0], fov: 46, ease: "linear" },
    Body: B(() => <BaleteDrive fifties><P who="lady" pos={[3.0, 0, 0]} pose={{ armR: "point" }} /><pointLight position={[1.4, 1.2, 6]} intensity={12} distance={12} color="#fff1cc" /></BaleteDrive>) },
  // 5 · he lets her in… and she is gone
  15: { look: L.fiftiesNight, focus: 6, cam: { from: [-3.6, 1.6, 4.6], to: [-3.0, 1.6, 3.7], lookFrom: [1.4, 1.0, 0.6], fov: 52 },
    Body: B((t) => <BaleteDrive fifties><Car kind="patrol" pos={[2.4, 0, 0]} doorOpen={Math.min(1, t * 1.5)} /><P who="lady" pos={[0.9, 0, 1.0]} /></BaleteDrive>) },
  16: { look: L.car, focus: 1.3, cam: { from: [0.3, 1.78, 0.75], to: [0.2, 1.8, 0.5], lookFrom: [0, 1.86, -0.95], fov: 42 },
    Body: B((t) => <Inside t={t} kind="patrol" fifties driver="captain" dpose={{ eyes: "dot", mouth: "flat" }} mirror />) },
  17: { look: L.car, focus: 0.75, tr: "cut", cam: { from: [0.06, 1.78, -0.22], to: [0.05, 1.8, -0.3], lookFrom: [0, 1.88, -0.95], fov: 44 },
    Body: B((t) => <Inside t={t} kind="patrol" fifties mirror={false} />) },
  18: { look: L.car, focus: 1.0, cam: { from: [0.4, 1.5, -0.78], to: [0.35, 1.5, -0.7], lookFrom: [-0.38, 1.2, 0.45], fov: 64 },
    Body: B((t) => <Inside t={t} kind="patrol" fifties speed={3} driver="captain" dpose={{ eyes: "wide", mouth: "o", fx: "!", shiver: true, look: 1 }} />) },
  // 6 · a young reporter; the White Lady's friend on her porch
  19: { look: L.fifties, focus: 5, tr: "dissolve", cam: { from: [-6, 1.6, 6], to: [-1.5, 1.6, 5.6], lookFrom: [-3.5, 1.4, 1], lookTo: [0.2, 1.4, 1.4], fov: 52, ease: "linear" },
    Body: B(() => <Street50><P who="reporter" pos={[0, 0, 0]} path={{ from: [-4.5, 0, 1.2], to: [0.4, 0, 1.5], start: 0, end: 2.6 }} pose={{ armR: "hold", prop: "notebook", eyes: "dot", mouth: "smile" }} /></Street50>) },
  20: { look: L.fifties, focus: 3.6, cam: { from: [2.4, 1.6, 2.6], to: [1.8, 1.55, 1.8], lookFrom: [-0.2, 1.35, -2], fov: 52 },
    Body: B(() => <Porch><P who="friend" pos={[-1.3, 0.5, -2.4]} pose={{ sit: true, talk: true, eyes: "sad" }} /><P who="reporter" pos={[1.1, 0.5, -1.4]} pose={{ armR: "hold", prop: "notebook", eyes: "dot", mouth: "flat", look: -1 }} /></Porch>) },
  21: { look: L.fifties, focus: 1.6, cam: { from: [-0.4, 1.35, -0.4], to: [-0.6, 1.33, -0.7], lookFrom: [-1.3, 0.95, -2.4], fov: 50 },
    Body: B(() => <Porch><P who="friend" pos={[-1.3, 0.5, -2.4]} pose={{ sit: true, talk: true, eyes: "sad", mouth: "frown" }} /></Porch>) },
  // 7 · flashback (no violence): a car speeding away into the fog; one white shoe on the asphalt
  22: { look: L.flashback, focus: 8, tr: "dissolve", cam: { from: [0.6, 0.55, 6], to: [0.4, 0.6, 4.5], lookFrom: [-0.4, 0.8, -20], fov: 52 },
    Body: B((t) => <BaleteDrive fifties><Car kind="vintage" color="#2a2a30" pos={[-1.2, 0, 2 - t * 15]} speed={15} /></BaleteDrive>) },
  23: { look: L.flashback, focus: 1.3, cam: { from: [1.0, 0.3, 0.85], to: [0.88, 0.26, 0.62], lookFrom: [0.6, 0.06, 0], fov: 44 },
    Body: B((t) => <BaleteDrive fifties><Shoe pos={[0.6, 0, 0]} /><pointLight position={[1.0, 1.4, 1.0]} intensity={2.2} distance={4} color="#c8d0ff" /><Car kind="vintage" color="#2a2a30" pos={[-1.2, 0, -38 - t * 10]} speed={10} /></BaleteDrive>) },
  24: { look: L.flashback, focus: 20, cam: { from: [0.5, 1.2, 4], to: [0.3, 1.3, -2], lookFrom: [0, 1.0, -40], fov: 52, ease: "linear" },
    Body: B((t) => <BaleteDrive fifties><Shoe pos={[0.6, 0, 0]} /><Car kind="vintage" color="#2a2a30" pos={[-1.2, 0, -50 - t * 10]} speed={10} /></BaleteDrive>) },
  // 8 · today: taxi drivers who won't drive it after midnight; something in the mirror; someone crossing
  25: { look: L.car, focus: 0.9, tr: "dissolve", cam: { from: [0.85, 1.5, -0.45], to: [0.8, 1.48, -0.3], lookFrom: [-0.42, 1.0, 0.1], fov: 64 },
    Body: B((t) => <Inside t={t} kind="taxi" driver="driver2" dpose={{ eyes: "wide", mouth: "frown", fx: "sweat", look: 1 }} />) },
  26: { look: L.car, focus: 0.55, cam: { from: [0.05, 1.8, -0.42], to: [0.03, 1.82, -0.52], lookFrom: [0, 1.88, -0.95], fov: 38 },
    Body: B((t) => <Inside t={t} kind="taxi" mirror mirrorDim={0.45} />) },
  27: { look: L.car, focus: 9, tr: "cut", cam: { from: [-0.42, 1.52, 0.15], to: [-0.4, 1.5, 0.08], lookFrom: [0, 1.1, -20], fov: 54 },
    Body: B((t) => <Inside t={t} kind="taxi" speed={6} road={<P who="lady" pos={[0, 0, 0]} path={{ from: [-5, 0, -11], to: [5, 0, -11 - 0], start: 0.15, end: 0.95 }} />} />) },
  // 9 · the twist: some say a reporter with nothing to write made it all up
  28: { look: L.room50, focus: 5, tr: "dissolve", cam: { from: [3.2, 2.3, 5.2], to: [2.2, 2.0, 3.6], lookFrom: [-0.4, 1.2, -1.2], fov: 52 },
    Body: B(() => <Newsroom>
      <P who="reporter" pos={[-2.4, 0, -0.5]} pose={{ sit: true, armL: "hold", armR: "hold", eyes: "half", mouth: "grin" }} />
      <P who="man50" pos={[1.6, 0, -0.5]} pose={{ sit: true, armL: "hold", armR: "hold", eyes: "dot", mouth: "flat" }} seed={2} />
    </Newsroom>) },
  29: { look: L.room50, focus: 1.8, cam: { from: [-1.5, 1.5, 1.6], to: [-1.75, 1.45, 1.1], lookFrom: [-2.4, 1.05, -0.5], fov: 50, ease: "out" },
    Body: B(() => <Newsroom><P who="reporter" pos={[-2.4, 0, -0.5]} pose={{ sit: true, armL: "hold", armR: "hold", eyes: "half", mouth: "grin", look: 1 }} /></Newsroom>) },
  30: { look: L.lolo, focus: 2.2, cam: { from: [0.25, 1.5, 2.7], to: [0, 1.55, 2.1], lookFrom: [0, 1.25, 0], fov: 46, ease: "out" },
    Body: B(() => <Lolo pose={{ fx: "cough", eyes: "angry" }} />) },
  // 10 · today, midnight: the yellow taxi on Balete Drive… push in on the mirror: she is in the back seat. Black.
  31: { look: L.night, focus: 7, tr: "dissolve", cam: { from: [-2.6, 1.2, 10], to: [-2.0, 1.7, 4.5], lookFrom: [1.8, 1.0, 2], lookTo: [1.8, 1.1, -4], fov: 52 },
    Body: B((t) => <BaleteDrive><Car kind="taxi" pos={[1.8, 0, 4 - t * 7]} speed={7} /></BaleteDrive>) },
  32: { look: L.car, focus: 0.7, cam: { from: [0.25, 1.72, 0.2], to: [0.03, 1.84, -0.55], lookFrom: [0, 1.87, -0.95], fov: 44, ease: "linear" },
    Body: B((t) => <Inside t={t} kind="taxi" speed={6} driver="driver" dpose={{ eyes: "dot", mouth: "flat" }} mirror />) },
  33: { look: black, focus: 5, tr: "cut", cam: { from: [0, 1, 5], to: [0, 1, 4.9], lookFrom: [0, 1, 0], fov: 50 },
    Body: B(() => null) },
};
