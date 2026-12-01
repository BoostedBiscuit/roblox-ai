// Balete Drive sets (stylized approximation): the road in New Manila lined with balete trees (twisted trunks, wide canopies,
// hanging aerial roots), dim streetlights, mansions behind gates; 1950s cars, the patrol car, the yellow taxi; the car interior
// with its rearview mirror; a 1950s street, a porch, a 1950s newsroom; the lolo under the moon.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Look, V3 } from "../engine/Stage";
import { LAYER_FX } from "../engine/Stage";
import { Box, Cyl, Lamp, Roof, Sign, Window } from "../engine/kit";
import { painted, planks, sky, rng, roofSlate, shade } from "../engine/tex";
import { drawToon } from "../engine/draw";
import { C } from "./cast";

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };

// ---------- looks ----------
export const LOOKS: Record<string, Look> = {
  night: { sky: sky("#05081a", "#121c44", "#2a3768", "#18224e", true), fog: "#1c2650", fogNear: 8, fogFar: 62,
    sun: { pos: [-14, 22, 18], color: "#8fa4ff", intensity: 0.9, shadow: 40 }, hemi: { sky: "#5f77d8", ground: "#1a1838", intensity: 0.55 },
    ambient: 0.1, exposure: 1.6, aperture: 0.45, warm: "#ffae5a", cool: "#3a40c8", vignette: 0.68, saturation: 1.0, ink: 0.25 },
  day: { sky: sky("#3a7ad8", "#7ab2f0", "#d8e8ff", "#ffffff"), fog: "#c8dcf0", fogNear: 40, fogFar: 160,
    sun: { pos: [16, 20, 10], color: "#fff0d8", intensity: 3.2, shadow: 40 }, hemi: { sky: "#a8c8ff", ground: "#3a3a78", intensity: 1.0 },
    ambient: 0.1, exposure: 1.05, aperture: 0.4, warm: "#ffb347", cool: "#4a55a8", vignette: 0.45, saturation: 1.15, ink: 0.25 },
  fifties: { sky: sky("#d9b27a", "#ecd2a2", "#f6e8c8", "#fff4e0"), fog: "#e6cfa6", fogNear: 30, fogFar: 140,
    sun: { pos: [14, 16, 12], color: "#ffd9a0", intensity: 3.0, shadow: 40 }, hemi: { sky: "#ffe2b0", ground: "#6a4a4a", intensity: 1.0 },
    ambient: 0.12, exposure: 1.05, aperture: 0.4, warm: "#ffb070", cool: "#8a5a6a", vignette: 0.6, saturation: 0.7, ink: 0.25 },
  fiftiesNight: { sky: sky("#0a0c1a", "#1e2440", "#3a3e5a", "#2a2e48", true), fog: "#2a2c44", fogNear: 8, fogFar: 60,
    sun: { pos: [-14, 22, 18], color: "#b4b8d8", intensity: 0.8, shadow: 40 }, hemi: { sky: "#7a7fa8", ground: "#22202e", intensity: 0.5 },
    ambient: 0.1, exposure: 1.6, aperture: 0.45, warm: "#ffb070", cool: "#4a4a8a", vignette: 0.7, saturation: 0.55, ink: 0.25 },
  flashback: { sky: sky("#06070e", "#141826", "#262c3e", "#1c2030", true), fog: "#1a1e2c", fogNear: 6, fogFar: 48,
    sun: { pos: [-14, 22, 18], color: "#9aa4c8", intensity: 0.7, shadow: 40 }, hemi: { sky: "#6a72a0", ground: "#1a1824", intensity: 0.45 },
    ambient: 0.08, exposure: 1.3, aperture: 0.5, warm: "#ff8a6a", cool: "#3a4a8a", vignette: 0.82, saturation: 0.35, ink: 0.25 },
  room50: { fog: "#3a2414", fogNear: 10, fogFar: 40, sun: { pos: [4, 10, 6], color: "#ffd9a8", intensity: 1.4, shadow: 12 },
    hemi: { sky: "#ffd2a0", ground: "#3a2a3a", intensity: 0.75 }, ambient: 0.12, exposure: 1.35, aperture: 0.5, warm: "#ffa040", cool: "#5a3a6a", vignette: 0.65, saturation: 0.75, ink: 0.25 },
  car: { fog: "#0a0e22", fogNear: 6, fogFar: 50, sun: { pos: [-14, 22, 18], color: "#8fa4ff", intensity: 0.5, shadow: 20 },
    hemi: { sky: "#4a5ab8", ground: "#14122a", intensity: 0.6 }, ambient: 0.12, exposure: 1.65, aperture: 0.55, warm: "#ffae5a", cool: "#3a40c8", vignette: 0.8, saturation: 0.95, ink: 0.2 },
  lolo: { fog: "#141a38", fogNear: 20, fogFar: 70, sun: { pos: [0, 10, 14], color: "#fff0cc", intensity: 1.6, shadow: 10 },
    hemi: { sky: "#7a88d8", ground: "#1a1838", intensity: 0.7 }, ambient: 0.12, exposure: 1.25, aperture: 0.35, warm: "#ffd27a", cool: "#3a40c8", vignette: 0.6, saturation: 1.05, ink: 0.25 },
};

// ---------- balete trees ----------
// one tree: a knot of twisted trunks with buttress roots, a wide dark canopy that leans over the road; aerial roots are added by the road (instanced)
type TreeAt = { x: number; z: number; s: number; lean: number; seed: number };
const Balete: React.FC<{ at: TreeAt; leaf: string; bark: string; sway: number }> = ({ at, leaf, bark, sway }) => {
  const t = useT();
  const r = rng(at.seed);
  const trunks = useMemo(() => Array.from({ length: 5 }, () => ({ dx: (r() - 0.5) * 1.4, dz: (r() - 0.5) * 1.4, rad: 0.35 + r() * 0.45, tilt: (r() - 0.5) * 0.35 })), [r]);
  const blobs = useMemo(() => Array.from({ length: 6 }, (_, i) => ({ x: (r() - 0.5) * 7 + at.lean * 2.5, y: 8.5 + r() * 2.5, z: (r() - 0.5) * 6, s: 3 + r() * 2.2 })), [r, at.lean]);
  const sw = Math.sin(t * 0.9 + at.seed) * 0.02 * sway;
  return (
    <group position={[at.x, 0, at.z]} scale={at.s}>
      {trunks.map((k, i) => <Cyl key={i} r={k.rad} r2={k.rad * 0.6} h={8} pos={[k.dx, 4, k.dz]} rot={[k.tilt, i, k.tilt * 0.6]} color={shade(bark, 0.85 + (i % 3) * 0.08)} seg={9} />)}
      {[0, 1, 2, 3].map((i) => <Cyl key={"b" + i} r={1.1} r2={0.2} h={1.6} pos={[Math.cos(i * 1.6) * 0.9, 0.8, Math.sin(i * 1.6) * 0.9]} color={shade(bark, 0.8)} seg={6} />)}
      <group rotation={[0, 0, sw]}>
        {blobs.map((b, i) => (
          <mesh key={"c" + i} position={[b.x, b.y, b.z]} scale={[b.s, b.s * 0.55, b.s]} castShadow receiveShadow>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={shade(leaf, 0.85 + (i % 3) * 0.1)} roughness={1} flatShading />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// hanging aerial roots under every canopy: one instanced mesh for the whole road (cheap to render)
const Roots: React.FC<{ trees: TreeAt[]; color: string }> = ({ trees, color }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const out: { p: V3; len: number; r: number }[] = [];
    trees.forEach((tr) => { const r = rng(tr.seed + 99); for (let i = 0; i < 26; i++) { const len = (2.5 + r() * 5) * tr.s; out.push({ p: [tr.x + ((r() - 0.5) * 8 + tr.lean * 2.6) * tr.s, 8.2 * tr.s - len / 2, tr.z + (r() - 0.5) * 6 * tr.s], len, r: 0.03 + r() * 0.04 }); } });
    return out;
  }, [trees]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    items.forEach((it, i) => { m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(it.r / 0.05, it.len, it.r / 0.05)); ref.current!.setMatrixAt(i, m); });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow>
      <cylinderGeometry args={[0.05, 0.05, 1, 5]} />
      <meshStandardMaterial color={color} roughness={1} />
    </instancedMesh>
  );
};

// ---------- mansions behind high walls ----------
const Mansion: React.FC<{ pos: V3; rotY?: number; color: string; seed: number; lit?: number; old?: boolean }> = ({ pos, rotY = 0, color, seed, lit = 0.3, old }) => {
  const r = rng(seed);
  const w = 14 + r() * 4, h = 7.5, d = 10;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[w, h, d]} pos={[0, h / 2, 0]} map={painted(color, [3, 2], 900)} />
      <Roof w={w} d={d} h={3} pos={[0, h, 0]} over={0.5} map={roofSlate(old ? "#6a3a2e" : "#5a4a4a", [w / 4, 1.5])} />
      {[0, 1].map((f) => [-1, -0.33, 0.33, 1].map((k, i) => <Window key={f + "_" + i} w={1.3} h={1.8} pos={[k * (w / 2 - 1.6), 2 + f * 3.4, d / 2 + 0.01]} lit={r() < lit} panes={[2, 2]} />))}
      {[-2, 2].map((x) => <Cyl key={"col" + x} r={0.25} h={3.2} pos={[x, 1.6, d / 2 + 1.4]} color="#efe9dc" seg={10} />)}
      <Box size={[5.6, 0.3, 2.4]} pos={[0, 3.3, d / 2 + 1.1]} color="#efe9dc" />
    </group>
  );
};
// the high wall along the road with a gate (iron bars)
const Wall: React.FC<{ x: number; z0: number; z1: number; gateZ: number; side: number }> = ({ x, z0, z1, gateZ, side }) => (
  <group>
    <Box size={[0.5, 2.8, gateZ - 2.2 - z0]} pos={[x, 1.4, (z0 + gateZ - 2.2) / 2]} map={painted("#cfc6b4", [6, 1], 600)} />
    <Box size={[0.5, 2.8, z1 - gateZ - 2.2]} pos={[x, 1.4, (gateZ + 2.2 + z1) / 2]} map={painted("#cfc6b4", [6, 1], 600)} />
    {[-2.2, 2.2].map((dz) => <Box key={dz} size={[0.8, 3.4, 0.8]} pos={[x, 1.7, gateZ + dz]} color="#bdb3a0" />)}
    {Array.from({ length: 11 }).map((_, i) => <Cyl key={"bar" + i} r={0.035} h={2.6} pos={[x, 1.3, gateZ - 1.9 + i * 0.38]} color="#1e1e24" seg={5} />)}
    <Box size={[0.08, 0.08, 4]} pos={[x, 2.5, gateZ]} color="#1e1e24" />
    <Box size={[0.08, 0.08, 4]} pos={[x, 0.4, gateZ]} color="#1e1e24" />
  </group>
);

// ---------- the road ----------
// runs along z (cars drive toward -z). scroll = metres the whole world slides toward +z (to fake driving from inside the car)
// inWorld = things that belong to the road (they slide with it when scroll is used); children stay put (the car you are in)
export const BaleteDrive: React.FC<{ day?: boolean; fifties?: boolean; middleTree?: boolean; lamps?: boolean; mansions?: boolean; scroll?: number; inWorld?: React.ReactNode; children?: React.ReactNode }> = ({ day, fifties, middleTree, lamps = true, mansions = true, scroll = 0, inWorld, children }) => {
  const L = 120;
  const trees = useMemo(() => { const r = rng(7), out: TreeAt[] = []; for (let z = -L / 2; z < L / 2; z += 13) for (const side of [-1, 1]) out.push({ x: side * (6.2 + r() * 1.2), z: z + (side > 0 ? 6 : 0) + r() * 3, s: 0.95 + r() * 0.35, lean: -side * (0.6 + r() * 0.4), seed: Math.round(r() * 1000) }); return out; }, []);
  const leaf = day ? "#3f6a34" : fifties ? "#4a5a3a" : "#1e3a2e", bark = day ? "#6a5a4a" : "#3a342e";
  const z = ((scroll % 26) + 26) % 26;   // the trees repeat every 26 m, so a long drive loops seamlessly
  const zw = scroll;                       // people on the road slide the full distance
  return (
    <group>
      <group position={[0, 0, z]}>
        <Box size={[7.2, 0.06, L]} pos={[0, 0.03, 0]} map={painted(day ? "#4a4a50" : "#2a2a30", [2, 30], 700)} shadow={false} />
        {Array.from({ length: L / 4 }).map((_, i) => <Box key={"cl" + i} size={[0.14, 0.02, 1.8]} pos={[0, 0.07, -L / 2 + i * 4]} color={fifties ? "#e9e2cc" : "#e8c430"} shadow={false} />)}
        {[-1, 1].map((sd) => <Box key={"verge" + sd} size={[12, 0.04, L]} pos={[sd * 9.6, 0.02, 0]} map={painted(day ? "#5f8a3a" : "#24362a", [6, 40], 700)} shadow={false} />)}
        {[-1, 1].map((sd) => <Box key={"curb" + sd} size={[0.25, 0.18, L]} pos={[sd * 3.7, 0.09, 0]} color={day ? "#b8b2a6" : "#4a4a54"} shadow={false} />)}
        {trees.map((tr, i) => <Balete key={i} at={tr} leaf={leaf} bark={bark} sway={day ? 0.5 : 1} />)}
        <Roots trees={trees} color={day ? "#5a4a3a" : "#2a2420"} />
        {lamps ? [-39, -13, 13, 39].map((lz, i) => <Lamp key={"lamp" + i} pos={[i % 2 ? 4.4 : -4.4, 0, lz]} light={day ? 0 : 14} dist={14} on={!day} />) : null}
        {mansions ? <>
          <Wall x={-10.5} z0={-L / 2} z1={L / 2} gateZ={-8} side={-1} />
          <Wall x={10.5} z0={-L / 2} z1={L / 2} gateZ={14} side={1} />
          <Mansion pos={[-21, 0, -8]} rotY={Math.PI / 2} color={fifties ? "#e9dcc0" : "#e6e1d6"} seed={3} lit={day ? 0 : 0.35} old={fifties} />
          <Mansion pos={[21, 0, 14]} rotY={-Math.PI / 2} color={fifties ? "#d8c8a8" : "#d9d4c8"} seed={8} lit={day ? 0 : 0.25} old={fifties} />
          <Mansion pos={[-21, 0, 26]} rotY={Math.PI / 2} color="#cfd8d0" seed={11} lit={day ? 0 : 0.2} old={fifties} />
        </> : null}
        {middleTree ? <Balete at={{ x: 0, z: -18, s: 1.45, lean: 0, seed: 4242 }} leaf={leaf} bark={bark} sway={0.5} /> : null}
      </group>
      <group position={[0, 0, zw]}>{inWorld}</group>
      {children}
    </group>
  );
};

// ---------- cars (front = -z) ----------
export type CarKind = "vintage" | "patrol" | "taxi";
const Wheel: React.FC<{ pos: V3; spin: number; white?: boolean }> = ({ pos, spin, white }) => (
  <group position={pos} rotation={[spin, 0, Math.PI / 2]}>
    <Cyl r={0.36} h={0.28} color="#141418" seg={16} />
    <Cyl r={white ? 0.26 : 0.18} h={0.3} color={white ? "#f2efe6" : "#9a9aa2"} seg={12} />
    <Box size={[0.3, 0.06, 0.4]} color="#2a2a2e" shadow={false} />
  </group>
);
export const Car: React.FC<{ kind: CarKind; pos: V3; rotY?: number; color?: string; lights?: boolean; speed?: number; doorOpen?: number; children?: React.ReactNode }> = ({ kind, pos, rotY = 0, color, lights = true, speed = 0, doorOpen = 0, children }) => {
  const t = useT();
  const body = color ?? (kind === "taxi" ? "#f2c418" : kind === "patrol" ? "#1a1c22" : "#5a7a8a");
  const vintage = kind !== "taxi", spin = -t * speed * 2.8;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* lower body + rounded fenders (1950s) */}
      <Box size={[1.9, 0.62, 4.6]} pos={[0, 0.62, 0]} map={painted(body, [1, 1], 200)} />
      {vintage ? [-1.55, 1.35].map((fz) => [-1, 1].map((sd) => <Cyl key={fz + "_" + sd} r={0.5} h={0.5} pos={[sd * 0.78, 0.66, fz]} rot={[0, 0, Math.PI / 2]} color={shade(body, 0.95)} seg={14} />)) : null}
      {kind === "patrol" ? [-1, 1].map((sd) => <Box key={"door" + sd} size={[0.02, 0.5, 1.6]} pos={[sd * 0.96, 0.66, 0.1]} color="#f2f0ea" />) : null}
      {kind === "patrol" ? [-1, 1].map((sd) => <Sign key={"pol" + sd} lines={["POLICE"]} pos={[sd * 0.985, 0.7, 0.1]} rotY={sd * Math.PI / 2} w={1.1} h={0.24} bg="#f2f0ea" fg="#1a1c22" />) : null}
      {/* cabin + glass */}
      <Box size={[1.7, 0.6, vintage ? 2.1 : 2.4]} pos={[0, 1.22, vintage ? 0.25 : 0.1]} map={painted(body, [1, 1], 200)} />
      <mesh position={[0, 1.24, vintage ? -0.82 : -1.12]} rotation={[-0.35, 0, 0]}><planeGeometry args={[1.5, 0.6]} /><meshStandardMaterial color="#1a2238" roughness={0.2} metalness={0.3} side={THREE.DoubleSide} /></mesh>
      {[-1, 1].map((sd) => <mesh key={"win" + sd} position={[sd * 0.86, 1.25, vintage ? 0.25 : 0.1]} rotation={[0, sd * Math.PI / 2, 0]}><planeGeometry args={[vintage ? 1.8 : 2.1, 0.42]} /><meshStandardMaterial color="#1a2238" roughness={0.2} /></mesh>)}
      {/* bumpers, lights */}
      <Box size={[2.0, 0.16, 0.18]} pos={[0, 0.42, -2.35]} color="#d8dae0" />
      <Box size={[2.0, 0.16, 0.18]} pos={[0, 0.42, 2.35]} color="#d8dae0" />
      {[-0.68, 0.68].map((x) => <mesh key={"hl" + x} position={[x, 0.72, -2.31]}><circleGeometry args={[0.15, 14]} /><meshStandardMaterial color="#fff6d8" emissive="#ffe8a8" emissiveIntensity={lights ? 3 : 0.2} /></mesh>)}
      {[-0.7, 0.7].map((x) => <mesh key={"tl" + x} position={[x, 0.7, 2.31]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.11, 12]} /><meshStandardMaterial color="#ff3a2a" emissive="#ff2a1a" emissiveIntensity={lights ? 2.5 : 0.3} /></mesh>)}
      {lights ? <pointLight position={[0, 1.0, -5]} intensity={18} distance={16} color="#fff1cc" /> : null}
      {lights ? <mesh position={[0, 0.7, -8]} rotation={[-Math.PI / 2, 0, 0]} layers={LAYER_FX}><planeGeometry args={[4.5, 11]} /><meshBasicMaterial color="#fff1cc" transparent opacity={0.08} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh> : null}
      {kind === "patrol" ? <><Box size={[0.5, 0.18, 0.3]} pos={[0, 1.62, 0.25]} color="#c8282a" /><pointLight position={[0, 1.8, 0.25]} intensity={2 + Math.max(0, Math.sin(t * 9)) * 6} distance={6} color="#ff3a2a" /></> : null}
      {kind === "taxi" ? <Sign lines={["TAXI"]} pos={[0, 1.66, 0.3]} w={0.7} h={0.26} bg="#1a1a1a" fg="#f2c418" /> : null}
      {/* rear door swinging open (the lady gets in) */}
      {doorOpen > 0 ? <group position={[-0.95, 0.9, 0.9]} rotation={[0, -doorOpen * 1.1, 0]}><Box size={[0.08, 0.95, 1.2]} pos={[0, 0, -0.6]} map={painted(body, [1, 1], 100)} /></group> : null}
      {[-1.45, 1.45].map((wz) => [-0.88, 0.88].map((wx) => <Wheel key={wz + "_" + wx} pos={[wx, 0.36, wz]} spin={spin} white={vintage} />))}
      {children}
    </group>
  );
};

// ---------- inside the car: driver's view; the rearview mirror shows the back seat (drawn), with or without her ----------
const MirrorImage: React.FC<{ lady: boolean; dim?: number }> = ({ lady, dim = 1 }) => {
  const t = useT();
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = 640; c.height = 240; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return { c, tx }; }, []);
  const off = useMemo(() => { const c = document.createElement("canvas"); c.width = 768; c.height = 1024; return c; }, []);
  const g = tex.c.getContext("2d")!;
  g.fillStyle = "#0b1024"; g.fillRect(0, 0, 640, 240);
  g.fillStyle = "#1c2a5a"; g.fillRect(60, 18, 520, 110);                     // rear window, the road behind
  g.fillStyle = "rgba(255,220,150,0.6)"; g.beginPath(); g.arc(470 + Math.sin(t) * 6, 70, 10, 0, 7); g.fill();   // a far streetlight
  g.fillStyle = "#4a1e1e"; g.beginPath(); g.roundRect(20, 120, 600, 140, 30); g.fill();       // back seat
  g.strokeStyle = "#2a0e0e"; g.lineWidth = 6; g.beginPath(); g.moveTo(320, 125); g.lineTo(320, 240); g.stroke();
  if (lady) { drawToon(off.getContext("2d")!, C.lady, { t: 0 }); g.drawImage(off, 0, 80, 768, 600, 200, 6, 240, 188); }
  g.fillStyle = `rgba(0,0,0,${1 - dim})`; g.fillRect(0, 0, 640, 240);
  tex.tx.needsUpdate = true;
  return <mesh position={[0, 0, 0.032]} scale={[-1, 1, 1]}><planeGeometry args={[0.52, 0.19]} /><meshBasicMaterial map={tex.tx} toneMapped={false} /></mesh>;
};
export const CarInside: React.FC<{ kind: CarKind; lady?: boolean; mirrorDim?: number; backLady?: boolean; children?: React.ReactNode }> = ({ kind, lady = false, mirrorDim = 1, backLady = false, children }) => {
  const trim = kind === "taxi" ? "#2a2a30" : "#3a2a22", dash = kind === "taxi" ? "#1c1c22" : "#4a3a2a";
  return (
    <group>
      <Box size={[1.9, 0.5, 0.7]} pos={[0, 0.95, -1.1]} color={dash} />
      <mesh position={[-0.42, 1.25, -0.62]} rotation={[-1.0, 0, 0]}><torusGeometry args={[0.22, 0.03, 8, 24]} /><meshStandardMaterial color="#141414" /></mesh>
      {[-0.95, 0.95].map((x) => <Box key={"pil" + x} size={[0.1, 0.9, 0.1]} pos={[x, 1.65, -1.25]} rot={[-0.4, 0, 0]} color={trim} />)}
      <Box size={[2.0, 0.08, 2.6]} pos={[0, 2.1, 0]} color={trim} />
      {[-1, 1].map((sd) => <Box key={"door" + sd} size={[0.08, 0.9, 2.6]} pos={[sd * 1.0, 0.85, 0]} color={trim} />)}
      <Box size={[0.75, 0.9, 0.2]} pos={[-0.42, 0.95, 0.42]} color="#4a1e1e" />
      <Box size={[0.75, 0.9, 0.2]} pos={[0.42, 0.95, 0.42]} color="#4a1e1e" />
      <Box size={[1.8, 0.45, 0.7]} pos={[0, 0.55, 1.4]} color="#4a1e1e" />
      <Box size={[1.8, 0.8, 0.2]} pos={[0, 1.05, 1.75]} color="#4a1e1e" />
      {backLady ? <group position={[0.35, 0.35, 1.35]}><DrawnPerson who="lady" /></group> : null}
      {/* the rearview mirror */}
      <group position={[0, 1.88, -0.95]} rotation={[0.08, 0, 0]}>
        <Box size={[0.58, 0.24, 0.05]} color="#141414" />
        <MirrorImage lady={lady} dim={mirrorDim} />
        <Box size={[0.04, 0.14, 0.04]} pos={[0, 0.17, -0.02]} color="#141414" />
      </group>
      <pointLight position={[0, 1.2, -0.9]} intensity={0.8} distance={3} color={kind === "taxi" ? "#7ad8ff" : "#ffc27a"} />
      {children}
    </group>
  );
};
// a drawn person as a small fixed card (for the back seat)
const DrawnPerson: React.FC<{ who: keyof typeof C }> = ({ who }) => {
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = 768; c.height = 1024; drawToon(c.getContext("2d")!, C[who], { t: 0, sit: true }); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; }, [who]);
  return <mesh position={[0, 0.75, 0]}><planeGeometry args={[1.1, 1.5]} /><meshStandardMaterial map={tex} alphaTest={0.5} side={THREE.DoubleSide} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.5} /></mesh>;
};

// ---------- 1950s street: shops, a newsstand ----------
export const Street50: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const shops = [["BOTICA", "#c8504a"], ["PANADERIA", "#4a7aa8"], ["SASTRERIA", "#5a8a5a"], ["SARI-SARI STORE", "#d8a83a"], ["RELOJERIA", "#8a5a8a"]];
  return (
    <group>
      <Box size={[60, 0.06, 12]} pos={[0, 0.03, 4]} map={painted("#9a8a78", [10, 2], 600)} shadow={false} />
      <Box size={[60, 0.2, 4]} pos={[0, 0.1, -4]} map={painted("#c8bca8", [12, 1], 300)} />
      {shops.map(([name, col], i) => (
        <group key={i} position={[-16 + i * 8, 0, -8]}>
          <Box size={[7.6, 7, 4]} pos={[0, 3.5, 0]} map={painted(i % 2 ? "#e9dcc0" : "#e2d2b4", [2, 2], 600)} />
          <Box size={[7.8, 0.4, 1.8]} pos={[0, 3.3, 2.6]} color={col} />
          <Sign lines={[name]} pos={[0, 4.2, 2.05]} w={5.4} h={0.9} bg={col} fg="#fff4d6" />
          <Window w={2.2} h={1.8} pos={[-1.8, 1.5, 2.01]} lit={false} panes={[2, 2]} />
          <Box size={[1.4, 2.6, 0.1]} pos={[2.0, 1.3, 2.02]} color="#5a3a26" />
          <Window w={1.4} h={1.4} pos={[-1.8, 5.4, 2.01]} lit={false} panes={[2, 2]} /><Window w={1.4} h={1.4} pos={[1.8, 5.4, 2.01]} lit={false} panes={[2, 2]} />
        </group>
      ))}
      {/* newsstand with stacks of papers */}
      <group position={[5, 0, -1.5]}>
        <Box size={[2.4, 1.0, 1.2]} pos={[0, 0.5, 0]} map={planks("#7a5233")} />
        {[-0.7, 0, 0.7].map((x) => <Box key={x} size={[0.6, 0.18, 0.8]} pos={[x, 1.1, 0]} color="#efe8d6" />)}
        <Cyl r={0.05} h={2.2} pos={[-1.15, 1.1, -0.55]} color="#3a2416" seg={6} /><Cyl r={0.05} h={2.2} pos={[1.15, 1.1, -0.55]} color="#3a2416" seg={6} />
        <Box size={[2.8, 0.1, 1.5]} pos={[0, 2.25, -0.2]} color="#a8322c" />
      </group>
      {children}
    </group>
  );
};

// a newspaper that spins in toward the camera and stops (the classic montage)
export const SpinningPaper: React.FC<{ pos: V3; t0?: number; title?: string; head: string }> = ({ pos, t0 = 0, title = "ANG BALITA", head }) => {
  const t = useT();
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = 512; c.height = 680; const g = c.getContext("2d")!;
    g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 512, 680); g.fillStyle = "#161212"; g.textAlign = "center";
    g.font = "900 64px Georgia"; g.fillText(title, 256, 80); g.fillRect(30, 100, 452, 6);
    g.font = "900 46px Georgia"; head.split("|").forEach((ln, i) => { const w = g.measureText(ln).width; g.save(); g.translate(256, 175 + i * 54); if (w > 470) g.scale(470 / w, 1); g.fillText(ln, 0, 0); g.restore(); });
    g.fillStyle = "#9a9488"; g.fillRect(40, 330, 200, 150); for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(20,20,20,0.5)"; g.fillRect(i < 6 ? 260 : 40, (i < 6 ? 340 : 500) + (i % 6) * 22, i < 6 ? 212 : 432, 8); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; }, [title, head]);
  const k = Math.min(1, Math.max(0, (t - t0) / 0.7)), e = 1 - (1 - k) ** 3;
  return (
    <group position={[pos[0], pos[1], pos[2] - 6 * (1 - e)]} rotation={[0, 0, (1 - e) * Math.PI * 4]} scale={0.25 + 0.75 * e}>
      <mesh><planeGeometry args={[1.5, 2.0]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} /></mesh>
    </group>
  );
};

// ---------- the friend's porch ----------
export const Porch: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Box size={[16, 0.06, 12]} pos={[0, 0.03, 2]} map={painted("#6a8a4a", [4, 3], 500)} shadow={false} />
    <Box size={[10, 0.5, 4]} pos={[0, 0.25, -2]} map={planks("#8a6a4a", [3, 1])} />
    <Box size={[10, 4.4, 0.3]} pos={[0, 2.7, -4]} map={painted("#e2d6bc", [3, 1], 500)} />
    <Window w={1.6} h={1.6} pos={[-2.6, 2.6, -3.84]} lit panes={[2, 2]} /><Window w={1.6} h={1.6} pos={[2.6, 2.6, -3.84]} lit panes={[2, 2]} />
    <Box size={[1.3, 2.4, 0.1]} pos={[0, 1.7, -3.82]} color="#5a3a26" />
    {Array.from({ length: 13 }).map((_, i) => <Box key={i} size={[0.08, 0.9, 0.08]} pos={[-4.8 + i * 0.8, 0.95, -0.1]} color="#efe9dc" />)}
    <Box size={[10, 0.1, 0.12]} pos={[0, 1.4, -0.1]} color="#efe9dc" />
    {[-4.8, 4.8].map((x) => <Cyl key={x} r={0.14} h={4.2} pos={[x, 2.6, -0.1]} color="#efe9dc" seg={8} />)}
    <Box size={[10.6, 0.25, 4.6]} pos={[0, 4.85, -2]} color="#7a3a2e" />
    {[[-4.2, 0.5], [3.8, 0.6]].map(([x, s], i) => <group key={i} position={[x, 0.5, -1]}><Cyl r={0.3 * s} r2={0.38 * s} h={0.5} pos={[0, 0.25, 0]} color="#a8553f" /><mesh position={[0, 0.85, 0]} scale={[0.7, 0.6, 0.7]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#3f6a34" flatShading /></mesh></group>)}
    {children}
  </group>
);

// ---------- 1950s newsroom ----------
const Typewriter: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Box size={[0.55, 0.16, 0.42]} pos={[0, 0.08, 0]} color="#2a2a2e" />
    <Box size={[0.5, 0.08, 0.2]} pos={[0, 0.2, 0.06]} rot={[-0.3, 0, 0]} color="#1a1a1e" />
    <Cyl r={0.05} h={0.6} pos={[0, 0.24, -0.16]} rot={[0, 0, Math.PI / 2]} color="#141414" seg={10} />
    <Box size={[0.32, 0.36, 0.01]} pos={[0, 0.44, -0.18]} rot={[-0.15, 0, 0]} color="#f8f4ea" />
  </group>
);
export const Newsroom: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const t = useT();
  return (
    <group>
      <Box size={[14, 0.1, 12]} pos={[0, -0.05, 0]} map={planks("#6a4a32", [4, 4])} />
      <Box size={[14, 4, 0.2]} pos={[0, 2, -5]} map={painted("#c8b48a", [4, 1], 500)} />
      <Box size={[0.2, 4, 12]} pos={[-6, 2, 0]} map={painted("#c2ae86", [3, 1], 500)} />
      {[-3, 1].map((x) => <group key={x} position={[x, 2.3, -4.88]}><mesh><planeGeometry args={[2.2, 1.6]} /><meshStandardMaterial color="#fff2c8" emissive="#ffd88a" emissiveIntensity={0.9} /></mesh>
        {Array.from({ length: 7 }).map((_, i) => <Box key={i} size={[2.3, 0.06, 0.04]} pos={[0, -0.7 + i * 0.23, 0.04]} color="#8a6a3a" shadow={false} />)}</group>)}
      {[[-2.4, -1.2], [1.6, -1.2], [-2.4, 2.0], [1.6, 2.0]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Box size={[2.2, 0.08, 1.1]} pos={[0, 0.95, 0]} map={planks("#7a5233")} />
          {[[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]].map(([a, b], k) => <Box key={k} size={[0.08, 0.95, 0.08]} pos={[a * 1.0, 0.47, b * 0.45]} color="#4a3020" />)}
          <Typewriter pos={[i % 2 ? 0.3 : -0.3, 0.99, 0]} />
          <Box size={[0.4, 0.12, 0.3]} pos={[0.8, 1.05, 0.2]} color="#efe8d6" />
        </group>
      ))}
      {/* ceiling fan */}
      <group position={[0, 3.6, 0.5]} rotation={[0, t * 6, 0]}>{[0, 1, 2, 3].map((i) => <Box key={i} size={[1.4, 0.03, 0.22]} pos={[Math.cos(i * Math.PI / 2) * 0.7, 0, Math.sin(i * Math.PI / 2) * 0.7]} rot={[0, -i * Math.PI / 2, 0]} color="#3a2a1e" shadow={false} />)}</group>
      <pointLight position={[0, 3.2, 1]} intensity={9} distance={12} color="#ffcf8a" />
      {children}
    </group>
  );
};

// ---------- the lolo under the moon (like the owner's drawing) ----------
export const LoloNight: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <mesh position={[0, 1.75, -6]} layers={LAYER_FX}><circleGeometry args={[2.0, 48]} /><meshBasicMaterial color="#e8d9a8" toneMapped={false} fog={false} /></mesh>
    <mesh position={[0, 1.75, -6.05]} layers={LAYER_FX}><circleGeometry args={[3.3, 48]} /><meshBasicMaterial color="#4a5aa0" transparent opacity={0.35} toneMapped={false} fog={false} /></mesh>
    {[-1, 1].map((sd) => <group key={sd} position={[sd * 5.6, 0, -6]}>
      <mesh position={[0, 3.6, 0]} scale={[3.6, 2.2, 2]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#0c0e1a" flatShading /></mesh>
      {Array.from({ length: 9 }).map((_, i) => <Cyl key={i} r={0.04} h={2.4 + (i % 3)} pos={[-1.8 + i * 0.45, 2.2 - (i % 3) / 2, 0.6]} color="#0c0e1a" seg={5} />)}
      <Cyl r={0.6} r2={0.4} h={3} pos={[0, 1.5, 0]} color="#0c0e1a" seg={8} />
    </group>)}
    <Box size={[30, 0.05, 20]} pos={[0, 0, 0]} color="#141a30" shadow={false} />
    {children}
  </group>
);

// a single white shoe left on the asphalt
export const Shoe: React.FC<{ pos: V3; rotY?: number }> = ({ pos, rotY = 0.4 }) => (   // a white pump: pointed toe, open top, thin heel
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.045, -0.06]} scale={[0.085, 0.05, 0.16]} castShadow><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#fbfaf6" /></mesh>
    <Box size={[0.13, 0.012, 0.3]} pos={[0, 0.006, 0]} color="#e9e6de" />
    <mesh position={[0, 0.07, 0.07]} scale={[0.07, 0.05, 0.08]} castShadow><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#fbfaf6" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.115, 0.06]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 14]} /><meshBasicMaterial color="#3a3a44" /></mesh>
    <Cyl r={0.014} r2={0.02} h={0.1} pos={[0, 0.05, 0.14]} color="#e9e6de" seg={8} />
    <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.4, 20]} /><meshBasicMaterial color="#000" transparent opacity={0.35} /></mesh>
  </group>
);
