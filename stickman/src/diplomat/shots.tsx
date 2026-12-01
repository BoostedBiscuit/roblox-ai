// Diplomat Hotel (Tagalog) shot list: one entry per shot in episodes/diplomat/shots.json. The mascot is the only character.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { CamKeys, Look, V3 } from "../engine/Stage";
import { Toon } from "../engine/Toon";
import type { ToonPose } from "../engine/draw";
import { Box, Sign, Cyl } from "../engine/kit";
import { MASCOT } from "../channel/mascot";
import { C } from "./cast";
import { Hill, Corridor, Lobby, Marker, Opener, LOOKS, inside } from "./sets";

// tr = how this shot comes in: "whip" (default: whip pan with motion blur), "dissolve" (5-frame blend) or "cut"; dir = whip direction [x, y]
export type Shot = { look: Look; cam: CamKeys; focus: number; Body: React.FC<{ dur: number }>; tr?: "whip" | "dissolve" | "cut"; dir?: [number, number] };
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const B = (fn: (t: number, dur: number) => React.ReactNode): React.FC<{ dur: number }> => ({ dur }) => { const t = useT(); return <>{fn(t, dur)}</>; };
const P: React.FC<{ who: keyof typeof C; pos: V3; pose?: Omit<ToonPose, "t">; path?: { from: V3; to: V3; start?: number; end?: number }; seed?: number }> = ({ who, pos, pose, path, seed }) => <Toon spec={C[who]} pose={pose} pos={pos} path={path} seed={seed} />;
const Me: React.FC<{ pos: V3; pose?: Omit<ToonPose, "t">; path?: { from: V3; to: V3; start?: number; end?: number } }> = ({ pos, pose, path }) => <Toon spec={MASCOT} pose={pose} pos={pos} path={path} />;

const L = LOOKS;
const inRetreat = inside("sepia"), inWar = inside("war", { exposure: 1.2 }), inDark = inside("ruin", { exposure: 1.45 }), inHotel = inside("hotel", { exposure: 1.4, saturation: 1.15 }), inLobbyNight = inside("ruin", { exposure: 1.5 });

// the closed front door: chain, padlock, SARADO sign (door face at z = 8.22)
const Chained: React.FC = () => (
  <group position={[0, 0, 8.26]}>
    {Array.from({ length: 13 }).map((_, i) => <mesh key={i} position={[-0.78 + i * 0.13, 1.42 - Math.sin((i / 12) * Math.PI) * 0.2, 0.03]} rotation={[0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2]}><torusGeometry args={[0.07, 0.022, 6, 12]} /><meshStandardMaterial color="#8a8a92" metalness={0.5} roughness={0.4} /></mesh>)}
    <Box size={[0.26, 0.3, 0.1]} pos={[0.05, 1.18, 0.06]} color="#6a6a72" />
    <Sign lines={["SARADO"]} pos={[0, 2.15, 0.05]} w={1.3} h={0.48} bg="#e9e1cf" fg="#9a1f1a" />
  </group>
);

export const SHOTS: Record<number, Shot> = {
  // 0 · the channel opener: "Alam mo ba?" (the mascot close-up on his yellow, curious face)
  0: { look: L.opener, focus: 2.3, cam: { from: [0, 1.3, 3.0], to: [0, 1.36, 2.2], lookFrom: [0, 1.05, 0], lookTo: [0, 1.12, 0], fov: 45, ease: "out" },
    Body: B(() => <Opener><Me pos={[0, 0, 0]} pose={{ eyes: "curious", talk: true, armR: "point", fx: "?" }} /></Opener>) },
  // 1–2 · today: one continuous flight up the hill at night, two ghost hunters at the gate (shot 2 carries straight on: no transition)
  1: { look: L.ruin, focus: 6, dir: [1, 0], cam: { from: [3, 3.6, 46], to: [1.2, 2.6, 27.5], lookFrom: [0, 3.4, 6], lookTo: [0, 3.0, 12], fov: 50, ease: "inout" },
    Body: B(() => <Hill era="ruin">
      <P who="tourist" pos={[-0.9, 0, 23.4]} pose={{ armR: "point", prop: "flashlight", eyes: "curious", mouth: "o" }} />
      <P who="tourist2" pos={[0.7, 0, 24.1]} pose={{ eyes: "wide", mouth: "wavy", fx: "sweat", shiver: true }} seed={2} />
    </Hill>) },
  2: { look: L.ruin, focus: 4.5, tr: "cut", cam: { from: [1.2, 2.6, 27.5], to: [0.8, 1.9, 25.4], lookFrom: [0, 3.0, 12], lookTo: [0.2, 2.5, 12], fov: 50, fovTo: 46, ease: "out" },
    Body: B(() => <Hill era="ruin">
      <P who="tourist" pos={[0, 0, 0]} path={{ from: [-0.9, 0, 23.4], to: [-0.8, 0, 21.4], start: 0, end: 1.6 }} pose={{ armR: "point", prop: "flashlight", eyes: "curious", mouth: "o", fx: "?" }} />
      <P who="tourist2" pos={[0, 0, 0]} path={{ from: [0.7, 0, 24.1], to: [0.9, 0, 22.2], start: 0.3, end: 2.0 }} pose={{ eyes: "wide", mouth: "wavy", fx: "sweat" }} seed={2} />
      <Me pos={[1.7, 0, 20.8]} pose={{ armL: "point", eyes: "curious", mouth: "o", look: -1 }} />
    </Hill>) },
  // 3–6 · 1913–1915: workers build it, friars move in
  3: { look: L.sepia, focus: 12, cam: { from: [-15, 3.4, 27], to: [-9.5, 2.6, 21.5], lookFrom: [0, 2.4, 8], fov: 52 },
    Body: B(() => <Hill era="build">
      <P who="worker" pos={[0, 0, 0]} path={{ from: [-5.5, 0, 13.2], to: [-0.5, 0, 12.4], start: 0, end: 2.4 }} pose={{ armR: "hold", prop: "plank", eyes: "dot", mouth: "flat" }} />
      <P who="worker2" pos={[3.2, 0, 12.4]} pose={{ armR: "up", eyes: "angry", mouth: "grin", fx: "sweat" }} seed={3} />
      <P who="friar" pos={[-7.4, 0, 15.6]} pose={{ armL: "point", eyes: "dot", mouth: "smile", talk: true }} seed={5} />
    </Hill>) },
  4: { look: L.sepia, focus: 45, dir: [0, 1], cam: { from: [2, 6, 32], to: [0, 27, 64], lookFrom: [0, 3, 2], lookTo: [0, 2, 0], fov: 52, ease: "inout" },
    Body: B(() => <Hill era="build">
      <P who="worker" pos={[0, 0, 0]} path={{ from: [-3, 0, 13], to: [1, 0, 12.5], start: 0, end: 1.4 }} pose={{ armR: "hold", prop: "plank" }} />
      <P who="friar" pos={[-6.5, 0, 15]} pose={{ armL: "point" }} seed={5} />
    </Hill>) },
  5: { look: L.sepia, focus: 7, cam: { from: [7.2, 1.8, 22.5], to: [4.6, 1.9, 19.6], lookFrom: [0, 2.6, 9], fov: 52 },
    Body: B(() => <Hill era="retreat">
      <P who="friar" pos={[0, 0, 0]} path={{ from: [0.1, 0, 9.0], to: [0.9, 0, 13.6], start: 0, end: 2.5 }} pose={{ eyes: "happy", mouth: "smile" }} />
      <P who="friar2" pos={[0, 0, 0]} path={{ from: [-1.1, 0, 8.8], to: [-1.5, 0, 12.9], start: 0.3, end: 2.6 }} pose={{ eyes: "dot", mouth: "smile", talk: true }} seed={4} />
      <P who="nun" pos={[2.7, 0, 12.2]} pose={{ armL: "wave", eyes: "happy", mouth: "grin" }} seed={6} />
    </Hill>) },
  6: { look: inRetreat, focus: 4.5, cam: { from: [0.6, 1.5, 2.4], to: [0.35, 1.5, 0.4], lookFrom: [0, 1.4, -10], fov: 55 },
    Body: B(() => <Corridor mode="retreat">
      <P who="nun" pos={[0, 0, 0]} path={{ from: [-0.5, 0, -9], to: [-0.4, 0, -4.2], start: 0, end: 1.4 }} pose={{ eyes: "happy", mouth: "smile" }} seed={6} />
      <P who="friar2" pos={[0.95, 0, -3.8]} pose={{ armR: "hold", prop: "book", eyes: "half", mouth: "smile" }} seed={4} />
    </Corridor>) },
  // 7–9 · World War II
  7: { look: L.war, focus: 4, dir: [0, -1], cam: { from: [6.5, 2.2, 25], to: [3.2, 1.9, 19.2], lookFrom: [0, 3.2, 6], lookTo: [1.4, 2.0, 15], fov: 52, ease: "out" },
    Body: B(() => <Hill era="war"><P who="friar" pos={[1.5, 0, 15.6]} pose={{ eyes: "wide", mouth: "o", fx: "!", look: -1 }} /></Hill>) },
  8: { look: L.war, focus: 6, cam: { from: [2.1, 1.7, 17.6], to: [1.7, 1.6, 16.6], lookFrom: [0, 1.2, 30], lookTo: [-0.2, 1.1, 28], fov: 52 },
    Body: B(() => <Hill era="war">
      <P who="dad" pos={[0, 0, 0]} path={{ from: [0.6, 0, 30], to: [0.3, 0, 21.6], start: 0, end: 2.2 }} pose={{ walk: 1.6, armR: "hold", prop: "bundle", eyes: "wide", mouth: "o" }} />
      <P who="mom" pos={[0, 0, 0]} path={{ from: [-0.7, 0, 30.2], to: [-0.6, 0, 22.4], start: 0, end: 2.2 }} pose={{ walk: 1.6, armL: "hold", prop: "bundle", propHand: "L", eyes: "sad", mouth: "o" }} seed={2} />
      <P who="kid" pos={[0, 0, 0]} path={{ from: [0.05, 0, 29.6], to: [-0.1, 0, 21.0], start: 0, end: 2.2 }} pose={{ walk: 2, eyes: "wide", mouth: "o", fx: "sweat" }} seed={3} />
      <P who="friar" pos={[-1.5, 0, 19.6]} pose={{ armL: "wave", eyes: "wide", mouth: "open" }} seed={5} />
    </Hill>) },
  9: { look: L.warDusk, focus: 3.4, cam: { from: [-1.1, 1.15, 15.9], to: [-0.9, 1.15, 16.7], lookFrom: [0.3, 1.3, 30], fov: 52 },
    Body: B(() => <Hill era="war" gateWire searchlight>
      <P who="kid" pos={[-1.75, 0, 19.4]} pose={{ eyes: "wide", mouth: "o", fx: "sweat", shiver: true, look: 1 }} seed={3} />
      {[-1.1, 0, 1.1].map((x, i) => <P key={i} who="soldier" pos={[0, 0, 0]} path={{ from: [x, 0, 30.5 + i * 0.4], to: [x, 0, 27.0 + i * 0.4], start: 0, end: 1.6 }} pose={{ walk: 0.8 }} seed={i} />)}
    </Hill>) },
  10: { look: inDark, focus: 4.6, cam: { from: [0.3, 1.5, 2.5], to: [0.2, 1.5, 1.2], lookFrom: [0, 1.4, -12], fov: 55 },
    Body: B(() => <Corridor mode="dark"><Me pos={[0.8, 0, -2.6]} pose={{ eyes: "sad", mouth: "frown" }} /></Corridor>) },
  11: { look: inDark, focus: 5, cam: { from: [0, 0.6, 1.6], to: [0, 0.7, -0.8], lookFrom: [0, 0.4, -10], fov: 55 },
    Body: B(() => <Corridor mode="memorial" />) },
  12: { look: L.war, focus: 22, cam: { from: [24, 6, 35], to: [18, 5, 26.5], lookFrom: [8, 5, 4], fov: 52, sway: 3 },
    Body: B(() => <Hill era="bombed" />) },
  13: { look: L.sepia, focus: 10, cam: { from: [14, 3, 26.5], to: [11, 3, 22.5], lookFrom: [6, 3, 6], fov: 52 },
    Body: B(() => <Hill era="repair"><Me pos={[6.4, 0, 12.6]} pose={{ armL: "hips", armR: "hips", eyes: "happy", mouth: "grin" }} /></Hill>) },
  // 14–17 · 1973: sold, the Diplomat Hotel
  14: { look: inHotel, focus: 1.9, cam: { from: [-0.2, 1.75, 1.0], to: [-0.45, 1.6, 0.4], lookFrom: [-0.6, 1.15, -1.1], fov: 50 },
    Body: B(() => <Lobby era="sale" paper keys={12} />) },
  15: { look: L.hotel, focus: 6, cam: { from: [3.1, 1.8, 21.2], to: [2.2, 2.2, 18.6], lookFrom: [0, 4.2, 8], fov: 54 },
    Body: B(() => <Hill era="hotel"><Me pos={[0.6, 0, 13]} pose={{ armL: "up", armR: "up", eyes: "wide", mouth: "grin" }} /></Hill>) },
  16: { look: inHotel, focus: 3.4, cam: { from: [2.6, 1.6, 4.5], to: [2.2, 1.6, 3.6], lookFrom: [0.5, 1.4, -1], fov: 52 },
    Body: B(() => <Lobby era="hotel" keys={12}><Me pos={[1.2, 0, 0.4]} pose={{ eyes: "curious", mouth: "o", look: -1 }} /></Lobby>) },
  17: { look: inHotel, focus: 2.6, cam: { from: [1.0, 1.5, 3.4], to: [1.15, 1.5, 2.9], lookFrom: [1.2, 1.35, 0.4], fov: 50 },
    Body: B(() => <Lobby era="hotel" keys={12}><Me pos={[1.2, 0, 0.4]} pose={{ armR: "hold", prop: "newspaper", paper: "BALITA", eyes: "wide", mouth: "o" }} /></Lobby>) },
  // 18–20 · the end of the hotel
  18: { look: L.hotel, focus: 13, cam: { from: [-9, 5.2, 31], to: [-7, 4.6, 27], lookFrom: [0, 4, 6], fov: 52 },
    Body: B(() => <Hill era="closing" lightsOff={0.3}><Me pos={[-1.0, 0, 14]} pose={{ eyes: "sad", mouth: "frown" }} /></Hill>) },
  19: { look: L.ruin, focus: 3.5, cam: { from: [1.6, 1.8, 13], to: [1.0, 1.7, 11.5], lookFrom: [0, 1.8, 8.2], fov: 50 },
    Body: B(() => <Hill era="ruin"><Chained /></Hill>) },
  20: { look: inDark, focus: 3.5, cam: { from: [1.0, 1.5, 3], to: [0.8, 1.5, 1.8], lookFrom: [-0.2, 1.2, -8], fov: 55 },
    Body: B(() => <Corridor mode="looted"><Me pos={[0.6, 0, -1.5]} pose={{ armR: "point", prop: "flashlight", eyes: "wide", mouth: "flat", look: -1 }} /></Corridor>) },
  // 21–23 · the stories
  21: { look: L.ruin, focus: 10, cam: { from: [-6, 4, 34], to: [-3.5, 3, 28], lookFrom: [0, 4, 8], fov: 52 },
    Body: B(() => <Hill era="ruin"><Me pos={[0.8, 0, 18.0]} pose={{ armR: "point", prop: "flashlight", eyes: "curious", mouth: "o" }} /></Hill>) },
  22: { look: inDark, focus: 9, cam: { from: [0.8, 1.4, 1.0], to: [0.5, 1.5, -3.5], lookFrom: [-1.2, 1.6, -11], fov: 50 },
    Body: B(() => <Corridor mode="ghost" />) },
  23: { look: inDark, focus: 3, cam: { from: [0.6, 1.4, 1.6], to: [0.5, 1.45, 0.9], lookFrom: [0.4, 1.4, -1.6], fov: 50 },
    Body: B(() => <Corridor mode="ghost"><Me pos={[0.4, 0, -1.6]} pose={{ armR: "point", prop: "flashlight", eyes: "wide", mouth: "o", shiver: true }} /></Corridor>) },
  // 24–26 · "Alam mo kasi": the war, not the hotel
  24: { look: L.park, focus: 6, cam: { from: [-1.2, 2.0, 25], to: [-0.8, 1.9, 23.2], lookFrom: [0.6, 3.0, 10], fov: 52 },
    Body: B(() => <Hill era="park" parkSign><Me pos={[-0.4, 0, 17.5]} pose={{ armL: "point", eyes: "dot", mouth: "smile", talk: true }} /></Hill>) },
  25: { look: L.war, focus: 24, cam: { from: [-14, 5, 32], to: [-10, 4.5, 27], lookFrom: [0, 4, 4], fov: 52 },
    Body: B(() => <Hill era="war" />) },
  26: { look: L.dawn, focus: 45, cam: { from: [-30, 18, 60], to: [-22, 14, 48], lookFrom: [0, 3, 4], fov: 50 },
    Body: B(() => <Hill era="ruin" />) },
  // 27–30 · 2005, 2014, today
  27: { look: L.park, focus: 6.5, cam: { from: [6.8, 1.9, 29.5], to: [6.4, 1.8, 28], lookFrom: [5.8, 1.9, 21.8], fov: 52 },
    Body: B(() => <Hill era="park" parkSign><Me pos={[7.4, 0, 22.6]} pose={{ eyes: "happy", mouth: "smile", look: -1 }} /></Hill>) },
  28: { look: L.park, focus: 3.6, cam: { from: [-3.2, 1.8, 26.8], to: [-3.8, 1.9, 25.6], lookFrom: [-5.2, 2.0, 22], fov: 52 },
    Body: B(() => <Hill era="park" parkSign><Marker pos={[-5.6, 0, 22]} /><Me pos={[-4.1, 0, 22.7]} pose={{ eyes: "curious", mouth: "o", look: -1 }} /></Hill>) },
  29: { look: L.park, focus: 30, cam: { from: [-10, 6, 44], to: [-6, 5, 36], lookFrom: [0, 4, 6], fov: 52 },
    Body: B(() => <Hill era="park" parkSign><Marker pos={[-5.6, 0, 22]} /></Hill>) },
  30: { look: L.park, focus: 4.2, cam: { from: [0, 1.6, 18.8], to: [0, 1.7, 18.0], lookFrom: [0, 2.6, 8], fov: 60 },
    Body: B(() => <Hill era="park" parkSign><Me pos={[0, 0, 14]} pose={{ armR: "wave", eyes: "happy", mouth: "grin" }} /></Hill>) },
  // 31–32 · the twist: the keys never came back
  31: { look: inLobbyNight, focus: 3.5, cam: { from: [3.5, 1.6, 5], to: [2.8, 1.6, 4], lookFrom: [0, 1.6, -2], fov: 52 },
    Body: B(() => <Lobby era="night" keys={1}><Me pos={[0, 0, 0]} path={{ from: [2.6, 0, 2.2], to: [1.1, 0, 0.3], start: 0, end: 1.6 }} pose={{ eyes: "curious", mouth: "o" }} /></Lobby>) },
  32: { look: inLobbyNight, focus: 2.4, cam: { from: [1.6, 1.7, 2.8], to: [-0.15, 2.15, -0.9], lookFrom: [0.7, 1.4, -1.0], lookTo: [-0.21, 2.3, -3.08], fov: 52, ease: "inout" },
    Body: B(() => <Lobby era="night" keys={1}><Me pos={[1.6, 0, 0.6]} pose={{ armL: "point", eyes: "wide", mouth: "o", shiver: true }} /></Lobby>) },
};
