// Jeepney sets (stylized): Lolo Berting's inuman at night (table, bottles, shot glass, pulutan, a hanging bulb, a parol);
// a modern Manila street; the jeepney (outside + inside) and the army jeep it came from (it can be stretched, roofed, seated,
// painted, step by step); pre-war Manila with an auto calesa; Manila in ruins; the army depot; the mechanics' workshop;
// the 1953 talyer with a calesa; the 1964 New York World's Fair (a globe, the Philippine pavilion, the flag).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Look, V3 } from "../engine/Stage";
import { LAYER_FX } from "../engine/Stage";
import { Box, Cyl, Fire, Sign, Window } from "../engine/kit";
import { Horse } from "../engine/Toon";
import { painted, planks, sky, rng, shade, cobbles } from "../engine/tex";
import { Smoke } from "../diplomat/sets";
import { LOOKS as BL } from "../balete/sets";
import { drawToon } from "../engine/draw";
import type { ToonPose } from "../engine/draw";
import { C as CAST } from "./cast";

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const k01 = (x: number) => Math.min(1, Math.max(0, x));
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

// ---------- looks ----------
export const LOOKS: Record<string, Look> = {
  inuman: { sky: sky("#04060f", "#10183a", "#24305a", "#18224e", true), fog: "#141a34", fogNear: 10, fogFar: 50,
    sun: { pos: [-10, 18, 14], color: "#9aa8ff", intensity: 0.7, shadow: 20 }, hemi: { sky: "#6a78c8", ground: "#2a1e2a", intensity: 0.55 },
    ambient: 0.12, exposure: 1.55, aperture: 0.4, warm: "#ffb24a", cool: "#3a40c8", vignette: 0.66, saturation: 1.05, ink: 0.25 },
  street: { sky: sky("#3a7ad8", "#7ab2f0", "#e0ecff", "#ffffff"), fog: "#d0e0f0", fogNear: 40, fogFar: 160,
    sun: { pos: [16, 22, 10], color: "#fff0d8", intensity: 3.2, shadow: 40 }, hemi: { sky: "#a8c8ff", ground: "#4a3a5a", intensity: 1.0 },
    ambient: 0.12, exposure: 1.05, aperture: 0.4, warm: "#ffb347", cool: "#4a55a8", vignette: 0.45, saturation: 1.2, ink: 0.25 },
  jeepIn: { fog: "#3a3040", fogNear: 10, fogFar: 40, sun: { pos: [6, 12, -6], color: "#fff0d8", intensity: 1.6, shadow: 10 },
    hemi: { sky: "#fff2dc", ground: "#4a3a4a", intensity: 1.0 }, ambient: 0.2, exposure: 1.2, aperture: 0.45, warm: "#ffb347", cool: "#5a4aa8", vignette: 0.55, saturation: 1.15, ink: 0.2 },
  prewar: BL.fifties,
  war: { sky: sky("#2a1210", "#5a2a18", "#a85a2a", "#3a2a2a"), fog: "#5a3a2a", fogNear: 12, fogFar: 70,
    sun: { pos: [-14, 10, 10], color: "#ff9a5a", intensity: 1.8, shadow: 40 }, hemi: { sky: "#c87a4a", ground: "#2a1a1a", intensity: 0.7 },
    ambient: 0.12, exposure: 1.5, aperture: 0.4, warm: "#ff8a3a", cool: "#4a2a4a", vignette: 0.7, saturation: 0.6, ink: 0.25 },
  depot: { sky: sky("#b8a88a", "#d8c8a8", "#efe4cc", "#fff4e0"), fog: "#d8c8a8", fogNear: 30, fogFar: 140,
    sun: { pos: [14, 18, 12], color: "#ffe0b0", intensity: 3.0, shadow: 40 }, hemi: { sky: "#ffe2b0", ground: "#5a4a3a", intensity: 1.0 },
    ambient: 0.12, exposure: 1.05, aperture: 0.4, warm: "#ffb070", cool: "#6a5a6a", vignette: 0.6, saturation: 0.6, ink: 0.25 },
  shop: { fog: "#3a2a1c", fogNear: 10, fogFar: 40, sun: { pos: [4, 10, 6], color: "#ffd9a8", intensity: 1.4, shadow: 12 },
    hemi: { sky: "#ffd2a0", ground: "#3a2a3a", intensity: 0.8 }, ambient: 0.14, exposure: 1.3, aperture: 0.45, warm: "#ffa040", cool: "#5a3a6a", vignette: 0.6, saturation: 0.8, ink: 0.25 },
  fifties: BL.fifties,
  fair: { sky: sky("#4a8ae0", "#8ac0f0", "#e8f2ff", "#ffffff"), fog: "#d8e6f4", fogNear: 40, fogFar: 160,
    sun: { pos: [14, 20, 12], color: "#fff4e0", intensity: 3.1, shadow: 40 }, hemi: { sky: "#b8d0ff", ground: "#5a4a5a", intensity: 1.0 },
    ambient: 0.12, exposure: 1.05, aperture: 0.4, warm: "#ffb070", cool: "#5a5aa8", vignette: 0.5, saturation: 0.85, ink: 0.25 },
};

// ---------- textures ----------
let SIDE: Record<string, THREE.Texture> = {};
// the jeepney's painted side: stripes, stars, a name plate
const sideTex = (name: string) => SIDE[name] ?? (SIDE[name] = canvasTex(1024, 256, (g) => {
  g.fillStyle = "#e8e4dc"; g.fillRect(0, 0, 1024, 256);
  const bands = ["#c8322c", "#f2c418", "#2a5aa8", "#2a8a4a"];
  bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, 150 + i * 22, 1024, 14); });
  g.fillStyle = "#2a5aa8"; g.beginPath(); g.moveTo(0, 0); g.lineTo(1024, 0); g.lineTo(1024, 40); g.quadraticCurveTo(512, 70, 0, 40); g.fill();
  for (let i = 0; i < 9; i++) { const x = 60 + i * 115, y = 105; g.fillStyle = i % 2 ? "#f2c418" : "#c8322c"; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, a = (k / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); }
  g.fillStyle = "#1a1a2a"; g.textAlign = "center"; g.font = "italic 900 50px Georgia"; g.fillText(name, 512, 80);
}));
const OLIVE = "#4a5a32";
let STAR: THREE.Texture | null = null;
const starTex = () => STAR ?? (STAR = canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = "#f2f0ea"; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 44 : 110, a = (k / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.fill(); }));
let GRILLE: THREE.Texture | null = null;
const grilleTex = () => GRILLE ?? (GRILLE = canvasTex(256, 128, (g) => { g.fillStyle = OLIVE; g.fillRect(0, 0, 256, 128); g.fillStyle = "#141414"; for (let i = 0; i < 9; i++) g.fillRect(28 + i * 23, 18, 11, 92); }));
let FLAG: THREE.Texture | null = null;
// the Philippine flag: blue over red, a white triangle at the hoist with the sun and three stars
const flagTex = () => FLAG ?? (FLAG = canvasTex(512, 256, (g) => {
  g.fillStyle = "#0038a8"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#ce1126"; g.fillRect(0, 128, 512, 128);
  g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(0, 0); g.lineTo(222, 128); g.lineTo(0, 256); g.closePath(); g.fill();
  g.fillStyle = "#fcd116"; g.beginPath(); g.arc(74, 128, 22, 0, 7); g.fill();
  g.strokeStyle = "#fcd116"; g.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(74 + Math.cos(a) * 28, 128 + Math.sin(a) * 28); g.lineTo(74 + Math.cos(a) * 44, 128 + Math.sin(a) * 44); g.stroke(); }
  const star = (x: number, y: number) => { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 10, a = (k / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); };
  star(20, 24); star(20, 232); star(196, 128);
}));
export const Flag: React.FC<{ pos: V3; s?: number; rotY?: number }> = ({ pos, s = 1, rotY = 0 }) => {
  const t = useT();
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      <Cyl r={0.04} h={3.4} pos={[0, 1.7, 0]} color="#d8d8e0" seg={8} />
      <mesh position={[0.62, 3.0, 0]} rotation={[0, Math.sin(t * 2) * 0.12, Math.sin(t * 3) * 0.02]}><planeGeometry args={[1.2, 0.6, 8, 1]} /><meshStandardMaterial map={flagTex()} side={THREE.DoubleSide} roughness={0.9} /></mesh>
    </group>
  );
};

// ---------- wheels ----------
const Wheel: React.FC<{ pos: V3; spin: number; r?: number }> = ({ pos, spin, r = 0.42 }) => (
  <group position={pos} rotation={[spin, 0, Math.PI / 2]}>
    <Cyl r={r} h={0.3} color="#141418" seg={16} />
    <Cyl r={r * 0.55} h={0.32} color="#b8b8c0" seg={12} />
    <Box size={[0.32, 0.06, r * 1.1]} color="#2a2a2e" shadow={false} />
  </group>
);

// ---------- the army jeep (front = -z). stretch 0..1 slides the back half 1.8 m back and fills the gap (the mechanics' trick) ----------
export const ArmyJeep: React.FC<{ pos: V3; rotY?: number; speed?: number; stretch?: number; color?: string; star?: boolean }> = ({ pos, rotY = 0, speed = 0, stretch = 0, color = OLIVE, star = true }) => {
  const t = useT(); const spin = -t * speed * 2.4; const d = 1.8 * stretch;
  const body = painted(color, [1, 1], 200);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[1.2, 0.15, 3.2 + d]} pos={[0, 0.45, d / 2]} color="#2a2a22" />
      {/* front: hood, grille, lights, fenders */}
      <Box size={[1.22, 0.45, 1.1]} pos={[0, 0.86, -1.05]} map={body} />
      <mesh position={[0, 0.82, -1.61]}><planeGeometry args={[1.0, 0.5]} /><meshStandardMaterial map={grilleTex()} /></mesh>
      {[-0.42, 0.42].map((x) => <mesh key={x} position={[x, 0.86, -1.615]}><circleGeometry args={[0.09, 14]} /><meshStandardMaterial color="#fff6d8" emissive="#ffe8a8" emissiveIntensity={0.4} /></mesh>)}
      {[-1, 1].map((sd) => <Box key={sd} size={[0.36, 0.06, 1.0]} pos={[sd * 0.72, 0.76, -1.05]} map={body} />)}
      {star ? <mesh position={[0, 1.092, -1.05]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.6, 0.6]} /><meshStandardMaterial map={starTex()} transparent alphaTest={0.5} /></mesh> : null}
      {/* windshield */}
      <group position={[0, 1.1, -0.45]} rotation={[-0.12, 0, 0]}>
        <Box size={[1.36, 0.06, 0.06]} pos={[0, 0.62, 0]} map={body} /><Box size={[1.36, 0.06, 0.06]} pos={[0, 0, 0]} map={body} />
        {[-0.66, 0.66].map((x) => <Box key={x} size={[0.06, 0.64, 0.06]} pos={[x, 0.31, 0]} map={body} />)}
        <mesh position={[0, 0.31, 0]}><planeGeometry args={[1.26, 0.56]} /><meshStandardMaterial color="#9ab8d8" transparent opacity={0.35} roughness={0.1} /></mesh>
      </group>
      {/* seats */}
      {[-0.32, 0.32].map((x) => <group key={x}><Box size={[0.42, 0.12, 0.42]} pos={[x, 0.86, -0.05]} color="#3a3a2a" /><Box size={[0.42, 0.42, 0.1]} pos={[x, 1.1, 0.18]} color="#3a3a2a" /></group>)}
      {/* the middle that the mechanics add */}
      {d > 0.01 ? <Box size={[1.5, 0.55, d]} pos={[0, 0.78, 0.05 + d / 2 - 0.5 + 0.5]} map={painted(shade(color, 1.08), [1, 1], 200)} /> : null}
      {/* back half (moves) */}
      <group position={[0, 0, d]}>
        <Box size={[1.5, 0.55, 1.4]} pos={[0, 0.78, 0.75]} map={body} />
        {[-1, 1].map((sd) => <Box key={sd} size={[0.3, 0.06, 0.9]} pos={[sd * 0.72, 1.08, 0.9]} map={body} />)}
        <group position={[0, 0.95, 1.5]} rotation={[Math.PI / 2, 0, 0]}><Cyl r={0.36} h={0.24} color="#141418" seg={16} /><Cyl r={0.18} h={0.26} color="#5a5a4a" seg={10} /></group>
        {[-0.75, 0.75].map((x) => <Wheel key={x} pos={[x, 0.42, 0.95]} spin={spin} />)}
      </group>
      {[-0.75, 0.75].map((x) => <Wheel key={"f" + x} pos={[x, 0.42, -1.05]} spin={spin} />)}
    </group>
  );
};

// ---------- the jeepney (front = -z, 5.6 m). roof/decor 0..1 drop in, seats on/off, paint "olive" or "color" ----------
export const Jeepney: React.FC<{ pos: V3; rotY?: number; speed?: number; roof?: number; seats?: boolean; decor?: number; paint?: "olive" | "color"; name?: string; children?: React.ReactNode }> =
  ({ pos, rotY = 0, speed = 0, roof = 1, seats = true, decor = 1, paint = "color", name = "LOLO BERTING EXPRESS", children }) => {
  const t = useT(); const spin = -t * speed * 2.4;
  const col = paint === "color";
  const hood = painted(col ? "#d8dce4" : OLIVE, [1, 1], 200);
  const side = col ? sideTex(name) : painted(OLIVE, [2, 1], 200);
  const drop = (1 - k01(roof)) ** 2 * 3;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[1.3, 0.16, 5.4]} pos={[0, 0.48, 0.2]} color="#2a2a26" />
      {/* hood + grille + lights + chrome bumper */}
      <Box size={[1.4, 0.5, 1.3]} pos={[0, 0.92, -2.0]} map={hood} />
      <mesh position={[0, 0.88, -2.66]}><planeGeometry args={[1.1, 0.52]} /><meshStandardMaterial map={grilleTex()} color={col ? "#e8ecf4" : "#ffffff"} metalness={col ? 0.5 : 0} roughness={col ? 0.3 : 0.9} /></mesh>
      {[-0.48, 0.48].map((x) => <mesh key={x} position={[x, 0.92, -2.665]}><circleGeometry args={[0.1, 14]} /><meshStandardMaterial color="#fff6d8" emissive="#ffe8a8" emissiveIntensity={0.5} /></mesh>)}
      <Box size={[1.9, 0.14, 0.16]} pos={[0, 0.5, -2.75]} color="#d8dae0" rough={0.3} />
      {[-1, 1].map((sd) => <Box key={sd} size={[0.38, 0.07, 1.1]} pos={[sd * 0.8, 0.8, -2.0]} map={hood} />)}
      {/* passenger body: painted lower panel, open windows, pillars */}
      <Box size={[1.85, 0.75, 4.2]} pos={[0, 1.05, 0.65]} map={side} />
      <Box size={[1.75, 0.5, 4.1]} pos={[0, 1.67, 0.65]} color="#2a2026" />
      {[-0.9, 0.9].map((x) => [-1.3, -0.3, 0.7, 1.7, 2.7].map((z) => <Box key={x + "_" + z} size={[0.06, 0.55, 0.08]} pos={[x, 1.68, z]} color={col ? "#d8dae0" : OLIVE} />))}
      {/* windshield */}
      <mesh position={[0, 1.6, -1.45]} rotation={[-0.1, 0, 0]}><planeGeometry args={[1.6, 0.6]} /><meshStandardMaterial color="#9ab8d8" transparent opacity={0.45} roughness={0.1} /></mesh>
      {/* the roof drops in */}
      {roof > 0 ? <group position={[0, drop, 0]}>
        <Box size={[2.0, 0.12, 5.0]} pos={[0, 2.0, 0.45]} map={col ? painted("#e8e4dc", [2, 1], 200) : painted(OLIVE, [2, 1], 200)} />
        <Box size={[2.04, 0.3, 0.12]} pos={[0, 2.12, -2.02]} color={col ? "#c8322c" : OLIVE} />
        {col ? <Sign lines={["QUIAPO · BACLARAN"]} pos={[0, 2.14, -2.09]} rotY={Math.PI} w={1.6} h={0.24} bg="#f2ead6" fg="#1a1a2a" /> : null}
      </group> : null}
      {/* benches inside (seen through the windows / the back door) */}
      {seats ? [-0.6, 0.6].map((x) => <Box key={"bench" + x} size={[0.36, 0.12, 3.6]} pos={[x, 1.1, 0.8]} color="#8a2a2a" />) : null}
      {/* back door opening + step */}
      <mesh position={[0, 1.35, 2.76]}><planeGeometry args={[0.8, 1.2]} /><meshStandardMaterial color="#1a1418" /></mesh>
      <Box size={[0.9, 0.06, 0.3]} pos={[0, 0.55, 2.9]} color="#d8dae0" />
      {/* palamuti: chrome horses on the hood, side mirrors, antennas with little flags */}
      {decor > 0 ? <group scale={k01(decor * 1.4)}>
        {[-0.42, 0.42].map((x) => <Horse key={x} pos={[x, 1.17, -2.1]} rotY={Math.PI / 2} size={0.42} color="#d8dce8" />)}
        {[-1, 1].map((sd) => <group key={sd}><Cyl r={0.015} h={0.4} pos={[sd * 0.98, 1.3, -1.6]} rot={[0, 0, sd * 0.5]} color="#d8dae0" seg={6} /><Box size={[0.08, 0.16, 0.06]} pos={[sd * 1.1, 1.48, -1.6]} color="#d8dae0" /></group>)}
        {[-1, 1].map((sd) => <group key={"ant" + sd}><Cyl r={0.012} h={1.1} pos={[sd * 0.95, 2.6, -1.95]} color="#d8dae0" seg={5} /><mesh position={[sd * 0.95 + 0.12, 3.05, -1.95]} rotation={[0, 0, Math.sin(t * 6 + sd) * 0.2]}><planeGeometry args={[0.24, 0.14]} /><meshStandardMaterial color={sd > 0 ? "#c8322c" : "#f2c418"} side={THREE.DoubleSide} /></mesh></group>)}
      </group> : null}
      {[-0.82, 0.82].map((x) => [-2.0, 1.7].map((z) => <Wheel key={x + "_" + z} pos={[x, 0.42, z]} spin={spin} />))}
      {children}
    </group>
  );
};

// ---------- inside the jeepney (camera at the back, looking forward) ----------
export const JeepInside: React.FC<{ scroll?: number; children?: React.ReactNode }> = ({ scroll = 0, children }) => {
  const shops = useMemo(() => { const r = rng(5); return Array.from({ length: 14 }, (_, i) => ({ z: -i * 6, c: ["#e8c25a", "#c86a5a", "#6a9ac8", "#8ac86a", "#d8a8c8"][i % 5], h: 3 + r() * 5 })); }, []);
  const z = ((scroll % 6) + 6) % 6;
  return (
    <group>
      {/* the world going by outside the windows */}
      <group position={[0, -0.6, z]}>
        <Box size={[60, 0.1, 120]} pos={[0, 0, -40]} map={painted("#5a5a62", [6, 12], 400)} shadow={false} />
        {[-1, 1].map((sd) => shops.map((s, i) => <Box key={sd + "_" + i} size={[4, s.h, 5]} pos={[sd * 6.5, s.h / 2, s.z]} map={painted(s.c, [1, 1], 200)} shadow={false} />))}
      </group>
      {/* floor, benches, roof, pillars, the front cab */}
      <Box size={[1.9, 0.08, 4.4]} pos={[0, 0.5, 0]} map={painted("#6a5a5a", [1, 2], 200)} />
      {[-0.62, 0.62].map((x) => <group key={x}><Box size={[0.42, 0.14, 4.0]} pos={[x, 0.95, 0.1]} color="#8a2a2a" /><Box size={[0.42, 0.42, 4.0]} pos={[x, 0.7, 0.1]} color="#5a1e1e" /><Box size={[0.08, 0.7, 4.2]} pos={[x * 1.5, 1.4, 0]} map={sideTex("LOLO BERTING EXPRESS")} /></group>)}
      <Box size={[2.0, 0.1, 4.6]} pos={[0, 2.12, 0]} map={painted("#e8e4dc", [1, 2], 200)} />
      {[-0.95, 0.95].map((x) => [-1.6, -0.6, 0.4, 1.4].map((zz) => <Box key={x + "_" + zz} size={[0.06, 0.4, 0.06]} pos={[x, 1.9, zz]} color="#d8dae0" />))}
      {[-0.4, 0.4].map((x) => <Cyl key={x} r={0.02} h={4.2} pos={[x, 2.0, 0]} rot={[Math.PI / 2, 0, 0]} color="#d8dae0" seg={6} />)}
      <Box size={[1.9, 1.0, 0.1]} pos={[0, 1.0, -2.2]} color="#2a2a30" />
      <mesh position={[0, 1.65, -2.25]}><planeGeometry args={[1.6, 0.55]} /><meshStandardMaterial color="#cfe6ff" emissive="#9ac0e8" emissiveIntensity={0.6} /></mesh>
      <Sign lines={["GOD BLESS OUR TRIP"]} pos={[0, 2.0, -2.18]} w={1.2} h={0.16} bg="#1a1a2a" fg="#f2c418" />
      <pointLight position={[0, 1.9, 0]} intensity={4} distance={6} color="#fff0d8" />
      {children}
    </group>
  );
};

// ---------- the inuman: a table outside the house at night, under a bulb, with a parol ----------
const Bottle: React.FC<{ pos: V3; kind?: "beer" | "gin" }> = ({ pos, kind = "beer" }) => kind === "gin" ? (
  <group position={pos}><Box size={[0.09, 0.2, 0.09]} pos={[0, 0.1, 0]} color="#b8d8c0" /><Cyl r={0.022} h={0.06} pos={[0, 0.23, 0]} color="#b8d8c0" seg={8} /><Cyl r={0.025} h={0.02} pos={[0, 0.27, 0]} color="#c8322c" seg={8} /></group>
) : (
  <group position={pos}><Cyl r={0.04} h={0.2} pos={[0, 0.1, 0]} color="#6a3a14" seg={10} /><Cyl r={0.016} r2={0.04} h={0.06} pos={[0, 0.23, 0]} color="#6a3a14" seg={10} /><Cyl r={0.016} h={0.04} pos={[0, 0.28, 0]} color="#6a3a14" seg={8} /></group>
);
const Parol: React.FC<{ pos: V3 }> = ({ pos }) => {
  const t = useT();
  const tex = useMemo(() => canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = "#ffcf3a"; g.strokeStyle = "#c8322c"; g.lineWidth = 10; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 46 : 118, a = (k / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }), []);
  const fl = 0.85 + 0.15 * Math.sin(t * 4);
  return (
    <group position={pos} rotation={[0, 0, Math.sin(t * 1.1) * 0.06]}>
      <mesh layers={LAYER_FX}><planeGeometry args={[0.9, 0.9]} /><meshBasicMaterial map={tex} transparent alphaTest={0.4} side={THREE.DoubleSide} color={new THREE.Color(fl, fl, fl)} /></mesh>
      {[-0.15, 0, 0.15].map((x, i) => <mesh key={i} position={[x, -0.6 - (i % 2) * 0.12, 0]} layers={LAYER_FX}><planeGeometry args={[0.05, 0.5]} /><meshBasicMaterial color={i % 2 ? "#c8322c" : "#f2c418"} side={THREE.DoubleSide} /></mesh>)}
      <pointLight position={[0, 0, 0.4]} intensity={3 * fl} distance={5} color="#ffcf6a" />
    </group>
  );
};
export const Inuman: React.FC<{ glass?: V3; children?: React.ReactNode }> = ({ glass = [0.1, 0.86, -0.1], children }) => {
  const t = useT();
  const sw = Math.sin(t * 1.3) * 0.04;
  return (
    <group>
      <Box size={[24, 0.1, 20]} pos={[0, -0.05, -2]} map={painted("#5a5a5e", [6, 5], 400)} shadow={false} />
      {/* the house + sari-sari store behind */}
      <Box size={[14, 4.6, 0.3]} pos={[0, 2.3, -4]} map={painted("#6a5a4c", [4, 1], 400)} />
      <Window w={1.6} h={1.3} pos={[-3.6, 2.5, -3.84]} lit panes={[2, 2]} />
      <group position={[2.6, 0, -3.84]}>
        <Box size={[3.2, 1.2, 0.2]} pos={[0, 1.5, 0.1]} map={planks("#8a6a4a")} />
        <mesh position={[0, 2.5, 0.05]}><planeGeometry args={[2.8, 1.0]} /><meshStandardMaterial color="#3a2a1a" emissive="#ffb24a" emissiveIntensity={0.25} /></mesh>
        {Array.from({ length: 9 }).map((_, i) => <Box key={i} size={[0.04, 1.0, 0.04]} pos={[-1.3 + i * 0.32, 2.5, 0.12]} color="#5a5a5a" shadow={false} />)}
        <Sign lines={["SARI-SARI STORE"]} pos={[0, 3.35, 0.12]} w={3.0} h={0.5} bg="#c8322c" fg="#fff4d6" />
      </group>
      <Parol pos={[-1.6, 3.0, -1.6]} />
      {/* table, monobloc chairs, the bulb */}
      <Box size={[1.6, 0.06, 0.9]} pos={[0, 0.8, -0.1]} map={planks("#7a5233")} />
      {[[-0.72, -0.48], [0.72, -0.48], [-0.72, 0.28], [0.72, 0.28]].map(([x, z], i) => <Box key={i} size={[0.06, 0.8, 0.06]} pos={[x, 0.4, z]} color="#3a2416" />)}
      {[[-1.25, -0.1], [1.25, -0.1], [0, -0.95]].map(([x, z], i) => <group key={"ch" + i} position={[x, 0, z]}><Box size={[0.5, 0.06, 0.5]} pos={[0, 0.45, 0]} color="#f2f0ea" />{[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([a, b], k) => <Box key={k} size={[0.04, 0.45, 0.04]} pos={[a, 0.22, b]} color="#e8e6e0" />)}</group>)}
      <group position={[0, 3.2, -0.1]} rotation={[sw, 0, sw * 0.6]}>
        <Cyl r={0.008} h={1.2} pos={[0, 0.6, 0]} color="#1a1a1a" seg={4} />
        <mesh position={[0, -0.05, 0]} layers={LAYER_FX}><sphereGeometry args={[0.09, 14, 10]} /><meshBasicMaterial color="#fff2c0" /></mesh>
        <pointLight position={[0, -0.15, 0]} intensity={14} distance={8} color="#ffcf8a" />
      </group>
      {/* on the table: gin, beers, the shot glass going around, pulutan */}
      <Bottle pos={[-0.35, 0.83, -0.25]} kind="gin" />
      <Bottle pos={[0.45, 0.83, -0.3]} /><Bottle pos={[0.6, 0.83, -0.15]} /><Bottle pos={[0.3, 0.83, 0.05]} />
      <Cyl r={0.025} r2={0.03} h={0.07} pos={[glass[0], glass[1] + 0.035, glass[2]]} color="#d8e8f0" seg={10} />
      <group position={[-0.1, 0.84, 0.12]}>
        <Cyl r={0.17} h={0.03} pos={[0, 0, 0]} color="#f4f1ea" seg={20} />
        {Array.from({ length: 14 }).map((_, i) => <mesh key={i} position={[Math.cos(i * 2.4) * 0.09 * ((i % 3) / 3 + 0.4), 0.035, Math.sin(i * 2.4) * 0.09 * ((i % 3) / 3 + 0.4)]}><sphereGeometry args={[0.02, 6, 5]} /><meshStandardMaterial color="#b8803a" /></mesh>)}
      </group>
      {children}
    </group>
  );
};

// ---------- a modern Manila street: buildings, shop signs, electric posts with tangled wires ----------
export const Street: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const blds = useMemo(() => { const r = rng(9), out: { x: number; z: number; w: number; h: number; c: string; sign: string }[] = [];
    const signs = ["CARINDERIA", "VULCANIZING", "SARI-SARI STORE", "PANCITERIA", "BAKERY", "BOTIKA", "LOAD DITO", "TAILORING"];
    for (let i = 0; i < 8; i++) for (const sd of [-1, 1]) out.push({ x: sd * (7.5 + r() * 1.5), z: 14 - i * 8 - (sd > 0 ? 4 : 0), w: 6, h: 5 + r() * 6, c: ["#e8d8b8", "#c8d8e8", "#e8c8b8", "#d8e8c8", "#e8e0c8"][Math.floor(r() * 5)], sign: signs[(i * 2 + (sd > 0 ? 1 : 0)) % signs.length] }); return out; }, []);
  return (
    <group>
      <Box size={[9, 0.06, 140]} pos={[0, 0.03, -40]} map={painted("#4a4a52", [2, 30], 600)} shadow={false} />
      {Array.from({ length: 34 }).map((_, i) => <Box key={"cl" + i} size={[0.14, 0.02, 1.8]} pos={[0, 0.07, 26 - i * 4]} color="#f2f0ea" shadow={false} />)}
      {[-1, 1].map((sd) => <Box key={"walk" + sd} size={[3, 0.2, 140]} pos={[sd * 6, 0.1, -40]} map={cobbles("#a8a29a", [2, 40])} shadow={false} />)}
      {blds.map((b, i) => <group key={i} position={[b.x + Math.sign(b.x) * 2, 0, b.z]}>
        <Box size={[4, b.h, b.w]} pos={[0, b.h / 2, 0]} map={painted(b.c, [1, 2], 300)} />
        {[1.8, 4.2].filter((y) => y < b.h - 0.6).map((y) => <Window key={y} w={1.4} h={1.0} pos={[-Math.sign(b.x) * 2.01, y + 0.6, 0]} rotY={-Math.sign(b.x) * Math.PI / 2} lit={false} panes={[2, 2]} />)}
        <Sign lines={[b.sign]} pos={[-Math.sign(b.x) * 2.06, 3.0, 0]} rotY={-Math.sign(b.x) * Math.PI / 2} w={3.6} h={0.6} bg={["#c8322c", "#2a5aa8", "#2a8a4a", "#d8a83a"][i % 4]} fg="#fff4d6" />
      </group>)}
      {/* electric posts + wires */}
      {Array.from({ length: 6 }).map((_, i) => <group key={"post" + i}><Cyl r={0.12} h={8} pos={[4.9, 4, 14 - i * 12]} color="#8a8a8a" seg={8} /><Box size={[1.6, 0.1, 0.1]} pos={[4.9, 7.6, 14 - i * 12]} color="#5a5a5a" /></group>)}
      {[7.3, 7.6, 7.9].map((y, k) => Array.from({ length: 5 }).map((_, i) => <mesh key={y + "_" + i} position={[4.9 + (k - 1) * 0.5, y - 0.25, 8 - i * 12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 12, 4]} /><meshStandardMaterial color="#1a1a1a" /></mesh>))}
      {children}
    </group>
  );
};

// ---------- pre-war: the auto calesa (a small motor carriage with a canopy) ----------
export const AutoCalesa: React.FC<{ pos: V3; rotY?: number; speed?: number; color?: string; children?: React.ReactNode }> = ({ pos, rotY = 0, speed = 0, color = "#2a4a3a", children }) => {
  const t = useT(); const spin = -t * speed * 2.6;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[1.3, 0.12, 3.2]} pos={[0, 0.5, 0]} color="#2a2a26" />
      <Box size={[1.0, 0.45, 0.9]} pos={[0, 0.82, -1.15]} map={painted(color, [1, 1], 200)} />
      <Box size={[1.4, 0.5, 2.1]} pos={[0, 0.85, 0.45]} map={painted(shade(color, 1.15), [1, 1], 200)} />
      <Box size={[1.36, 0.12, 2.0]} pos={[0, 1.1, 0.45]} color="#8a2a2a" />
      {[[-0.62, -0.5], [0.62, -0.5], [-0.62, 1.4], [0.62, 1.4]].map(([x, z], i) => <Cyl key={i} r={0.03} h={1.2} pos={[x, 1.65, z]} color="#d8c8a0" seg={6} />)}
      <Box size={[1.5, 0.06, 2.2]} pos={[0, 2.26, 0.45]} map={painted("#e9dcb4", [1, 1], 200)} />
      {[-1, 1].map((sd) => <Box key={sd} size={[0.03, 0.14, 2.2]} pos={[sd * 0.75, 2.18, 0.45]} color="#c8322c" />)}
      {[-0.32, 0.32].map((x) => <mesh key={x} position={[x, 0.84, -1.61]}><circleGeometry args={[0.08, 12]} /><meshStandardMaterial color="#fff6d8" emissive="#ffe8a8" emissiveIntensity={0.3} /></mesh>)}
      {[-0.7, 0.7].map((x) => [-1.15, 0.95].map((z) => <Wheel key={x + "_" + z} pos={[x, 0.44, z]} spin={spin} r={0.44} />))}
      {children}
    </group>
  );
};

// ---------- Manila in ruins after the war ----------
export const Ruins: React.FC<{ burning?: boolean; children?: React.ReactNode }> = ({ burning = true, children }) => {
  const walls = useMemo(() => { const r = rng(13), out: { x: number; z: number; parts: { dx: number; h: number; w: number }[] }[] = [];
    for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { const parts = Array.from({ length: 4 }, (_, k) => ({ dx: -2 + k * 1.3 + r() * 0.3, h: 1 + r() * (k % 2 ? 6 : 3), w: 1.1 + r() * 0.5 })); out.push({ x: sd * 7.5, z: 8 - i * 8 - (sd > 0 ? 3 : 0), parts }); } return out; }, []);
  const rubble = useMemo(() => { const r = rng(14); return Array.from({ length: 70 }, () => ({ p: [(r() - 0.5) * 14, 0.15, 10 - r() * 60] as V3, s: [0.3 + r() * 0.9, 0.2 + r() * 0.5, 0.3 + r() * 0.8] as V3, ry: r() * 3, c: shade("#7a6a5a", 0.7 + r() * 0.5) })); }, []);
  return (
    <group>
      <Box size={[40, 0.1, 120]} pos={[0, -0.05, -30]} map={painted("#5a4a3e", [8, 20], 500)} shadow={false} />
      {walls.map((w, i) => <group key={i} position={[w.x, 0, w.z]}>{w.parts.map((p, k) => <Box key={k} size={[1.2, p.h, w.parts[k].w * 3]} pos={[0, p.h / 2, p.dx * 1.4]} map={painted("#8a7a6a", [1, 1], 300)} />)}</group>)}
      {rubble.map((b, i) => <Box key={"r" + i} size={b.s} pos={b.p} rot={[b.ry * 0.3, b.ry, b.ry * 0.2]} color={b.c} />)}
      {burning ? <><Fire pos={[-5, 0.2, -6]} scale={2.2} light={14} /><Fire pos={[6, 0.2, -18]} scale={2.6} light={14} /><Fire pos={[-4, 0.2, -30]} scale={2} light={10} /></> : null}
      <Smoke pos={[-5, 1, -8]} n={16} s={2.2} /><Smoke pos={[6, 1, -20]} n={16} s={2.6} /><Smoke pos={[-2, 1, -40]} n={14} s={3} />
      {children}
    </group>
  );
};

// ---------- the army depot: rows of left-behind jeeps, a quonset hut ----------
export const Depot: React.FC<{ rows?: number; children?: React.ReactNode }> = ({ rows = 3, children }) => (
  <group>
    <Box size={[80, 0.1, 80]} pos={[0, -0.05, -20]} map={painted("#a89070", [10, 10], 500)} shadow={false} />
    <group position={[-14, 0, -24]} rotation={[0, 0.4, 0]}>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[4, 4, 14, 20, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#8a8a80" side={THREE.DoubleSide} roughness={0.8} /></mesh>
    </group>
    {Array.from({ length: rows }).map((_, r) => Array.from({ length: 6 }).map((_, i) => <ArmyJeep key={r + "_" + i} pos={[-6 + i * 2.4, 0, -2 - r * 5.2]} rotY={0} />))}
    {[-12, 12].map((x) => <group key={x}>{Array.from({ length: 12 }).map((_, i) => <Cyl key={i} r={0.05} h={1.8} pos={[x, 0.9, 6 - i * 3]} color="#6a6a6a" seg={6} />)}</group>)}
    {children}
  </group>
);

// ---------- the mechanics' workshop (stretching a jeep) ----------
export const Sparks: React.FC<{ pos: V3; on?: boolean }> = ({ pos, on = true }) => {
  const t = useT();
  if (!on) return null;
  return (
    <group position={pos}>
      {Array.from({ length: 14 }).map((_, i) => { const k = ((t * 3 + i / 14) % 1), a = i * 2.39; return <mesh key={i} position={[Math.cos(a) * k * 0.6, 0.3 * k - 0.9 * k * k, Math.sin(a) * k * 0.6]} layers={LAYER_FX}><sphereGeometry args={[0.02, 6, 4]} /><meshBasicMaterial color={k < 0.5 ? "#fff6c0" : "#ffa030"} /></mesh>; })}
      <pointLight intensity={1.6 + Math.sin(t * 40) * 0.8} distance={3} color="#bfe0ff" />
    </group>
  );
};
export const Workshop: React.FC<{ sign?: string[]; open?: boolean; noSide?: boolean; children?: React.ReactNode }> = ({ sign, open = false, noSide = false, children }) => (   // noSide: no +x wall (a side-on camera)
  <group>
    <Box size={[16, 0.1, 14]} pos={[0, -0.05, -1]} map={painted("#7a7a76", [4, 4], 400)} shadow={false} />
    <Box size={[16, 5, 0.2]} pos={[0, 2.5, -6]} map={painted("#9a9a92", [6, 2], 400)} />
    {(noSide ? [-1] : [-1, 1]).map((sd) => <Box key={sd} size={[0.2, 5, 12]} pos={[sd * 7, 2.5, -0.5]} map={painted("#8a8a82", [4, 2], 400)} />)}
    {/* tool rack, tires, a work bench */}
    <Box size={[3, 1.2, 0.3]} pos={[-4, 2.2, -5.8]} map={planks("#7a5233")} />
    {Array.from({ length: 6 }).map((_, i) => <Box key={i} size={[0.08, 0.5, 0.04]} pos={[-5.2 + i * 0.45, 2.2, -5.6]} color={["#c8322c", "#2a5aa8", "#3a3a3a"][i % 3]} />)}
    {[0, 1, 2].map((i) => <group key={"tire" + i} position={[4.6, 0.25 + i * 0.32, -4.8]} rotation={[Math.PI / 2, 0, 0]}><Cyl r={0.42} h={0.3} color="#141418" seg={16} /></group>)}
    <Box size={[2.4, 0.9, 0.9]} pos={[-4.2, 0.45, -4.6]} map={planks("#6a4a2a")} />
    {sign ? <Sign lines={sign} pos={[0, 4.2, -5.88]} w={4.2} h={0.9} bg="#1e4a32" fg="#f3e7c4" /> : null}
    {open ? null : <Box size={[16, 0.2, 14]} pos={[0, 5.0, -1]} color="#5a5a56" />}
    <pointLight position={[0, 4, 0]} intensity={30} distance={16} color="#fff0d8" />
    <pointLight position={[3, 3, 4]} intensity={18} distance={14} color="#ffe8c8" />
    {children}
  </group>
);

// ---------- 1953: a calesa (horse carriage) by the talyer ----------
export const Calesa: React.FC<{ pos: V3; rotY?: number; walk?: number }> = ({ pos, rotY = 0, walk = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Horse pos={[0, 0, -2.0]} rotY={Math.PI / 2} size={2.0} walk={walk} color="#7a4a2c" />
    <Box size={[1.3, 0.7, 1.4]} pos={[0, 1.2, 0]} map={painted("#c8322c", [1, 1], 200)} />
    <Box size={[1.4, 0.08, 1.6]} pos={[0, 2.3, 0]} color="#1a1a1a" />
    {[[-0.6, -0.7], [0.6, -0.7], [-0.6, 0.7], [0.6, 0.7]].map(([x, z], i) => <Cyl key={i} r={0.03} h={0.8} pos={[x, 1.9, z]} color="#d8c8a0" seg={6} />)}
    {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.78, 0.9, 0.1]} rotation={[0, 0, Math.PI / 2]}><mesh><torusGeometry args={[0.85, 0.05, 8, 28]} /><meshStandardMaterial color="#3a2414" /></mesh>{Array.from({ length: 6 }).map((_, k) => <mesh key={k} rotation={[0, (k * Math.PI) / 6, 0]}><boxGeometry args={[0.04, 1.7, 0.04]} /><meshStandardMaterial color="#c9a227" /></mesh>)}</group>)}
    {[-0.45, 0.45].map((x) => <Box key={"shaft" + x} size={[0.06, 0.06, 2.2]} pos={[x, 1.0, -1.5]} color="#3a2414" />)}
  </group>
);

// ---------- the 1964 New York World's Fair: a globe, the Philippine pavilion, the jeepney on show ----------
export const Fair: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const t = useT();
  return (
    <group>
      <Box size={[90, 0.1, 80]} pos={[0, -0.05, -20]} map={painted("#d8d2c4", [12, 12], 500)} shadow={false} />
      {/* the big globe on its stand, far behind */}
      <group position={[-12, 0, -34]}>
        <Cyl r={1.2} r2={2.4} h={3} pos={[0, 1.5, 0]} color="#c8c8d0" />
        <group position={[0, 10, 0]} rotation={[0.4, t * 0.15, 0.2]}>
          <mesh><sphereGeometry args={[6.5, 18, 12]} /><meshStandardMaterial color="#b8c0c8" wireframe /></mesh>
          {[0, 1, 2].map((i) => <mesh key={i} rotation={[i * 0.9, i * 0.6, 0.3]}><torusGeometry args={[7.6, 0.07, 6, 64]} /><meshStandardMaterial color="#d8dce4" /></mesh>)}
        </group>
        <Cyl r={9} h={0.3} pos={[0, 0.15, 0]} color="#8ab0d0" />
      </group>
      {/* the Philippine pavilion */}
      <group position={[4, 0, -10]}>
        <Box size={[14, 5, 6]} pos={[0, 2.5, 0]} map={painted("#efe9dc", [3, 1], 300)} />
        <Box size={[15, 0.5, 7]} pos={[0, 5.2, 0]} color="#c8a050" />
        <Sign lines={["PHILIPPINES"]} pos={[0, 4.2, 3.06]} w={6} h={1.0} bg="#0038a8" fg="#fcd116" />
        {[-5, -2.5, 2.5, 5].map((x) => <Cyl key={x} r={0.25} h={4.8} pos={[x, 2.4, 3.4]} color="#efe9dc" seg={10} />)}
        <Flag pos={[-7.5, 0, 4]} /><Flag pos={[7.5, 0, 4]} s={1} />
      </group>
      {/* the platform with rope posts */}
      <Box size={[7.5, 0.3, 4]} pos={[2, 0.15, -1]} color="#5a3a2a" />
      {[[-1.9, 1.2], [5.9, 1.2], [-1.9, -3.2], [5.9, -3.2]].map(([x, z], i) => <Cyl key={i} r={0.05} h={1} pos={[x, 0.5, z]} color="#c9a227" seg={8} />)}
      {[[2, 1.2, 7.8, 0], [2, -3.2, 7.8, 0]].map(([x, z, w], i) => <Box key={"rope" + i} size={[w, 0.04, 0.04]} pos={[x, 0.85, z]} color="#c8322c" shadow={false} />)}
      {children}
    </group>
  );
};

// ---------- Lolo Berting sick in bed (the owner's change): his room at night, the apo hosts from his bedside ----------
// Lolo lies on his back, drawn on a card turned on its side (head on the pillow, to the left), a blanket over him, a wet towel on his forehead.
export const LyingLolo: React.FC<{ pose?: Omit<ToonPose, "t"> }> = ({ pose }) => {
  const t = useT();
  const card = useMemo(() => { const c = document.createElement("canvas"); c.width = 768; c.height = 1024; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return { c, tex }; }, []);
  drawToon(card.c.getContext("2d")!, CAST.lolo, { eyes: "closed", mouth: "wavy", fx: "sweat", ...pose, t });
  card.tex.needsUpdate = true;
  const h = 1.7;
  return (
    <group position={[-0.38, 1.0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <mesh><planeGeometry args={[h * 0.75, h]} /><meshStandardMaterial map={card.tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={1} emissive="#ffffff" emissiveMap={card.tex} emissiveIntensity={0.32} /></mesh>
    </group>
  );
};
LOOKS.bedroom = { fog: "#2a2230", fogNear: 8, fogFar: 30, sun: { pos: [3, 8, 6], color: "#ffd9a8", intensity: 0.9, shadow: 10 },
  hemi: { sky: "#ffd2a0", ground: "#2a2038", intensity: 0.7 }, ambient: 0.14, exposure: 1.45, aperture: 0.45, warm: "#ffb050", cool: "#4a3a8a", vignette: 0.62, saturation: 1.0, ink: 0.22 };
export const Bedroom: React.FC<{ lolo?: Omit<ToonPose, "t">; thermo?: boolean; phone?: boolean; children?: React.ReactNode }> = ({ lolo, thermo = false, phone = true, children }) => {   // thermo: a thermometer in his mouth (fever); phone: his phone glowing on the blanket ("kaka-cellphone")
  const t = useT();
  return (
    <group>
      <Box size={[12, 0.1, 10]} pos={[0, -0.05, 0]} map={planks("#8a6a4a", [4, 3])} />
      <Box size={[12, 4, 0.2]} pos={[0, 2, -1.2]} map={painted("#9ab0a8", [4, 1], 400)} />
      <Box size={[0.2, 4, 10]} pos={[-3.2, 2, 3]} map={painted("#8aa098", [3, 1], 400)} />
      <Window w={1.4} h={1.2} pos={[1.6, 2.1, -1.08]} lit={false} panes={[2, 2]} />
      {[1.0, 2.2].map((x) => <Box key={x} size={[0.5, 1.6, 0.06]} pos={[x, 2.1, -1.02]} map={painted("#c8604a", [1, 1], 200)} />)}
      {/* a picture of young Lolo on the wall */}
      <group position={[-0.4, 2.4, -1.08]}><Box size={[0.6, 0.75, 0.05]} color="#6a4a2a" /><Box size={[0.48, 0.62, 0.02]} pos={[0, 0, 0.03]} color="#d8c8a0" /><mesh position={[0, 0.06, 0.045]}><circleGeometry args={[0.12, 18]} /><meshBasicMaterial color="#f4f0e6" /></mesh></group>
      {/* the bed (head to the left) */}
      <Box size={[0.12, 1.3, 1.3]} pos={[-1.15, 0.65, 0]} map={planks("#5a3a22")} />
      <Box size={[0.1, 0.8, 1.3]} pos={[1.15, 0.4, 0]} map={planks("#5a3a22")} />
      <Box size={[2.2, 0.32, 1.25]} pos={[0, 0.36, 0]} map={planks("#6a4a2a")} />
      <Box size={[2.1, 0.22, 1.15]} pos={[0, 0.63, 0]} color="#f2f0ea" />
      <Box size={[0.5, 0.3, 0.5]} pos={[-0.82, 0.88, -0.32]} color="#e8e4f0" />
      <LyingLolo pose={lolo} />
      <Box size={[1.5, 0.44, 1.18]} pos={[0.27, 0.93, 0]} map={painted("#3a6a9a", [2, 1], 300)} />
      <Box size={[0.13, 0.34, 0.04]} pos={[-0.95, 1.0, 0.05]} color="#ffffff" />
      {thermo ? <group position={[-0.5, 1.05, 0.06]} rotation={[0, 0, -1.05]}><Cyl r={0.012} h={0.24} color="#f4f4f8" seg={8} /><Cyl r={0.016} h={0.04} pos={[0, -0.12, 0]} color="#d8282a" seg={8} /></group> : null}
      {phone ? <group position={[-0.3, 1.27, 0.6]} rotation={[-0.25, 0.2, 0.08]}>
        <Box size={[0.11, 0.2, 0.014]} color="#141418" />
        <mesh position={[0, 0, 0.008]} layers={LAYER_FX}><planeGeometry args={[0.092, 0.175]} /><meshBasicMaterial color="#9fdcff" /></mesh>
        <mesh position={[0, 0.03, 0.009]} layers={LAYER_FX}><planeGeometry args={[0.06, 0.03]} /><meshBasicMaterial color="#ffd36a" /></mesh>
        <pointLight position={[0, 0, 0.25]} intensity={1.2 + Math.sin(t * 5) * 0.2} distance={1.4} color="#9fdcff" />
      </group> : null}
      {/* side table: medicine, a glass of water, a basin with a towel; Lolo's cane against the bed */}
      <group position={[-1.75, 0, 0.1]}>
        <Box size={[0.6, 0.7, 0.5]} pos={[0, 0.35, 0]} map={planks("#7a5233")} />
        <Cyl r={0.04} h={0.14} pos={[-0.15, 0.77, 0]} color="#c8822a" seg={10} /><Cyl r={0.04} h={0.03} pos={[-0.15, 0.855, 0]} color="#f2f0ea" seg={10} />
        <Cyl r={0.04} h={0.12} pos={[0.05, 0.76, 0.1]} color="#cfe6ff" seg={10} />
        <Cyl r={0.16} r2={0.12} h={0.08} pos={[0.12, 0.74, -0.1]} color="#e8e4dc" seg={18} />
        <Cyl r={0.1} h={0.25} pos={[0.1, 1.0, -0.2]} color="#f2e2b0" seg={14} />
        <pointLight position={[0.1, 1.2, 0]} intensity={4 + Math.sin(t * 2) * 0.1} distance={6} color="#ffcf8a" />
      </group>
      <Box size={[0.04, 0.95, 0.04]} pos={[1.28, 0.48, 0.55]} rot={[0, 0, -0.18]} color="#8a5a2a" />
      <pointLight position={[0.5, 2.6, 1.5]} intensity={5} distance={8} color="#ffe0b0" />
      {children}
    </group>
  );
};
