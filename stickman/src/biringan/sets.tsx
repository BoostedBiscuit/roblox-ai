// Biringan sets (stylized, not to scale): Samar at night (coconut palms, hills, a river, two small towns) with the golden city
// that comes and goes; a paper map; the 1960s port with crates addressed to Biringan; a Manila sala; the golden room where the
// girl writes home; the river with the banca and Carolina; a ferry crossing at night; the historian's study with the old deed;
// a Spanish-era sitio with nipa huts and rice paddies. Lolo Berting's moonlit spot comes from the Balete Short.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Look, V3 } from "../engine/Stage";
import { LAYER_FX } from "../engine/Stage";
import { Box, Cyl, Sign, Window } from "../engine/kit";
import { painted, planks, sky, rng, shade, water } from "../engine/tex";

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ---------- looks ----------
export const LOOKS: Record<string, Look> = {
  night: { sky: sky("#03050f", "#0c1430", "#1c2850", "#121a3c", true), fog: "#141c3c", fogNear: 14, fogFar: 90,
    sun: { pos: [-14, 22, 18], color: "#8fa4ff", intensity: 1.2, shadow: 50 }, hemi: { sky: "#5f77d8", ground: "#1c1c40", intensity: 0.8 },
    ambient: 0.14, exposure: 2.1, aperture: 0.4, warm: "#ffbe5a", cool: "#3a40c8", vignette: 0.66, saturation: 1.0, ink: 0.25 },
  city: { sky: sky("#0a0612", "#2a1630", "#6a3a2a", "#3a2030", true), fog: "#2a1a24", fogNear: 20, fogFar: 110,
    sun: { pos: [10, 18, 14], color: "#ffd08a", intensity: 1.2, shadow: 30 }, hemi: { sky: "#ffcf7a", ground: "#2a1630", intensity: 0.75 },
    ambient: 0.14, exposure: 1.45, aperture: 0.45, warm: "#ffc060", cool: "#6a3a9a", vignette: 0.6, saturation: 1.15, ink: 0.2 },
  sixties: { sky: sky("#c9a26a", "#e2c898", "#f2e2c0", "#fff2dc"), fog: "#dcc4a0", fogNear: 30, fogFar: 150,
    sun: { pos: [14, 18, 12], color: "#ffd9a0", intensity: 3.0, shadow: 40 }, hemi: { sky: "#ffe2b0", ground: "#5a4a4a", intensity: 1.0 },
    ambient: 0.12, exposure: 1.05, aperture: 0.4, warm: "#ffb070", cool: "#7a5a6a", vignette: 0.6, saturation: 0.62, ink: 0.25 },
  manila: { sky: sky("#5a8ac8", "#9ac0e8", "#e8eef4", "#ffffff"), fog: "#d8e0e8", fogNear: 30, fogFar: 140,
    sun: { pos: [14, 18, 12], color: "#fff0d0", intensity: 3.0, shadow: 40 }, hemi: { sky: "#b8d0ff", ground: "#5a4a5a", intensity: 1.0 },
    ambient: 0.12, exposure: 1.05, aperture: 0.4, warm: "#ffb070", cool: "#5a5aa8", vignette: 0.55, saturation: 0.8, ink: 0.25 },
  room: { fog: "#3a2414", fogNear: 10, fogFar: 40, sun: { pos: [4, 10, 6], color: "#ffd9a8", intensity: 1.3, shadow: 12 },
    hemi: { sky: "#ffd2a0", ground: "#3a2a3a", intensity: 0.75 }, ambient: 0.12, exposure: 1.3, aperture: 0.5, warm: "#ffa040", cool: "#5a3a6a", vignette: 0.62, saturation: 0.8, ink: 0.25 },
  gold: { fog: "#3a2410", fogNear: 10, fogFar: 40, sun: { pos: [4, 10, 6], color: "#ffd27a", intensity: 1.4, shadow: 12 },
    hemi: { sky: "#ffcf7a", ground: "#4a2a1a", intensity: 0.9 }, ambient: 0.16, exposure: 1.35, aperture: 0.5, warm: "#ffc060", cool: "#7a4a5a", vignette: 0.6, saturation: 1.1, ink: 0.2 },
  river: { sky: sky("#03050c", "#0a1226", "#16223e", "#0e1830", true), fog: "#16203a", fogNear: 6, fogFar: 46,
    sun: { pos: [-14, 22, 18], color: "#9ab0ff", intensity: 1.2, shadow: 40 }, hemi: { sky: "#5a70c8", ground: "#181c3a", intensity: 0.8 },
    ambient: 0.14, exposure: 2.2, aperture: 0.45, warm: "#ffd27a", cool: "#3a4ac8", vignette: 0.72, saturation: 0.95, ink: 0.22 },
  sea: { sky: sky("#02040c", "#0a1028", "#1a2448", "#101a38", true), fog: "#121a36", fogNear: 20, fogFar: 160,
    sun: { pos: [-14, 22, 18], color: "#8fa4ff", intensity: 0.7, shadow: 40 }, hemi: { sky: "#5a70c8", ground: "#10142a", intensity: 0.5 },
    ambient: 0.1, exposure: 1.6, aperture: 0.35, warm: "#ffc060", cool: "#3a40c8", vignette: 0.68, saturation: 1.0, ink: 0.22 },
  study: { fog: "#1a120c", fogNear: 6, fogFar: 26, sun: { pos: [3, 8, 5], color: "#ffd9a8", intensity: 0.5, shadow: 10 },
    hemi: { sky: "#8a6a5a", ground: "#1a1218", intensity: 0.45 }, ambient: 0.08, exposure: 1.5, aperture: 0.55, warm: "#ffb050", cool: "#4a3a6a", vignette: 0.75, saturation: 0.9, ink: 0.22 },
  spanish: { sky: sky("#d8a860", "#ecca8a", "#f6e6c0", "#fff2d8"), fog: "#e4c898", fogNear: 30, fogFar: 140,
    sun: { pos: [16, 14, 10], color: "#ffcf8a", intensity: 3.0, shadow: 40 }, hemi: { sky: "#ffdca0", ground: "#5a4a3a", intensity: 1.0 },
    ambient: 0.12, exposure: 1.05, aperture: 0.4, warm: "#ffa850", cool: "#8a5a5a", vignette: 0.62, saturation: 0.55, ink: 0.25 },
  dusk: { sky: sky("#0a0814", "#2a1a3a", "#7a4a3a", "#3a2236", true), fog: "#3a2a40", fogNear: 8, fogFar: 60,
    sun: { pos: [-16, 8, 10], color: "#ff9a6a", intensity: 0.9, shadow: 40 }, hemi: { sky: "#8a6ab8", ground: "#1a1424", intensity: 0.55 },
    ambient: 0.1, exposure: 1.5, aperture: 0.45, warm: "#ffc060", cool: "#5a3aa8", vignette: 0.7, saturation: 0.85, ink: 0.22 },
  lolo: { fog: "#141a38", fogNear: 20, fogFar: 70, sun: { pos: [0, 10, 14], color: "#fff0cc", intensity: 1.6, shadow: 10 },
    hemi: { sky: "#7a88d8", ground: "#1a1838", intensity: 0.7 }, ambient: 0.12, exposure: 1.25, aperture: 0.35, warm: "#ffd27a", cool: "#3a40c8", vignette: 0.6, saturation: 1.05, ink: 0.25 },
};

// ---------- canvas textures (made once) ----------
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
// a tower facade: dark amber with golden windows
const towerTex = (seed: number) => canvasTex(256, 512, (g) => {
  const r = rng(seed);
  g.fillStyle = "#3a2410"; g.fillRect(0, 0, 256, 512);
  for (let y = 10; y < 512; y += 26) for (let x = 12; x < 256; x += 30) {
    const lit = r(); g.fillStyle = lit < 0.7 ? "#ffd36a" : lit < 0.85 ? "#fff0b8" : "#5a3a18"; g.fillRect(x, y, 18, 16);
  }
});
// aged paper with handwriting (the deed); only the reported words are legible, the rest is illegible script
const scribble = (g: CanvasRenderingContext2D, r: () => number, x: number, y: number, w: number, col: string) => {
  g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y);
  for (let k = 0; k < w; k += 9) g.quadraticCurveTo(x + k + 4, y - 9 - r() * 10, x + k + 9, y + (r() - 0.5) * 6);
  g.stroke();
};
const agedPaper = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number) => {
  g.fillStyle = "#e6d2a0"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) { const x = r() * w, y = r() * h, s = 40 + r() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, "rgba(140,90,40,0.18)"); gr.addColorStop(1, "rgba(140,90,40,0)"); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
  g.strokeStyle = "rgba(120,80,40,0.5)"; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
};

// a soft round glow (radial gradient), for halos
let HALO: THREE.Texture | null = null;
const halo = () => HALO ?? (HALO = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }));
// ---------- the golden city (glows, fades in/out; on = towers appearing one by one) ----------
export const GlowCity: React.FC<{ pos: V3; scale?: number; vis?: number; on?: number; seed?: number; rotY?: number }> = ({ pos, scale = 1, vis = 1, on = 1, seed = 5, rotY = 0 }) => {
  const t = useT();
  const towers = useMemo(() => { const r = rng(seed); return Array.from({ length: 15 }, (_, i) => ({ x: -21 + i * 3 + (r() - 0.5) * 1.2, z: (r() - 0.5) * 8 - Math.abs(i - 7) * 0.8, w: 1.8 + r() * 1.8, h: 9 + r() * 18 * (1 - Math.abs(i - 7) / 12), tex: towerTex(seed * 31 + i), spire: r() < 0.55 })); }, [seed]);
  const order = useMemo(() => { const r = rng(seed + 7), o = towers.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }, [towers, seed]);   // the order the towers light up
  return (
    <group position={pos} scale={scale} rotation={[0, rotY, 0]}>
      {towers.map((tw, i) => {
        const k = order.indexOf(i) / towers.length, a = clamp01((on - k) * 6) * vis * (0.88 + 0.12 * Math.sin(t * 3 + i * 1.7));
        if (a <= 0.01) return null;
        return (
          <group key={i} position={[tw.x, 0, tw.z]}>
            <mesh position={[0, tw.h / 2, 0]} layers={LAYER_FX}><boxGeometry args={[tw.w, tw.h, tw.w]} /><meshBasicMaterial map={tw.tex} color="#ffffff" transparent opacity={a} fog={false} depthWrite={a > 0.95} /></mesh>
            {tw.spire ? <mesh position={[0, tw.h + 1.6, 0]} layers={LAYER_FX}><coneGeometry args={[tw.w * 0.45, 3.2, 4]} /><meshBasicMaterial color="#ffcf5a" transparent opacity={a} fog={false} /></mesh> : null}
            <mesh position={[0, tw.h + (tw.spire ? 3.4 : 0.3), 0]} layers={LAYER_FX}><sphereGeometry args={[0.25, 10, 8]} /><meshBasicMaterial color="#fff6d0" transparent opacity={a} fog={false} /></mesh>
          </group>
        );
      })}
      {/* the halo over the city */}
      <mesh position={[0, 10, -6]} layers={LAYER_FX}><planeGeometry args={[80, 44]} /><meshBasicMaterial map={halo()} color="#ffb24a" transparent opacity={0.4 * vis * on} fog={false} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      <mesh position={[0, 3, -5]} layers={LAYER_FX}><planeGeometry args={[70, 14]} /><meshBasicMaterial map={halo()} color="#ffd27a" transparent opacity={0.35 * vis * on} fog={false} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    </group>
  );
};

// ---------- coconut palm ----------
export const Palm: React.FC<{ pos: V3; h?: number; lean?: number; rotY?: number; leaf?: string; trunk?: string }> = ({ pos, h = 7, lean = 0.15, rotY = 0, leaf = "#2a4a2a", trunk = "#5a4a3a" }) => {
  const t = useT();
  const top: V3 = [Math.sin(lean) * h, h, 0];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Cyl r={0.22} r2={0.16} h={h} pos={[top[0] / 2, h / 2, 0]} rot={[0, 0, -lean]} color={trunk} seg={7} />
      <group position={top} rotation={[0, 0, Math.sin(t * 0.8 + pos[0]) * 0.04]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <group key={i} rotation={[0, (i / 8) * Math.PI * 2, 0]}>
            <group rotation={[0.55 + (i % 2) * 0.25, 0, 0]}><Box size={[0.42, 0.05, 2.6]} pos={[0, 0, 1.3]} color={shade(leaf, 0.85 + (i % 3) * 0.1)} /></group>
          </group>
        ))}
        <mesh><sphereGeometry args={[0.35, 8, 6]} /><meshStandardMaterial color="#4a3a22" roughness={1} /></mesh>
      </group>
    </group>
  );
};
const Bush: React.FC<{ pos: V3; s?: number; color?: string }> = ({ pos, s = 1, color = "#1e3a26" }) => (
  <mesh position={pos} scale={[s * 1.6, s, s * 1.4]} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={color} roughness={1} flatShading /></mesh>
);
// a small house with lit windows (towns at night)
const Hut: React.FC<{ pos: V3; rotY?: number; color?: string; lit?: boolean; seed?: number }> = ({ pos, rotY = 0, color = "#c8b08a", lit = true }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Box size={[3, 2.4, 2.6]} pos={[0, 1.2, 0]} map={painted(color, [1, 1], 300)} />
    <mesh position={[0, 3.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[2.5, 1.4, 4]} /><meshStandardMaterial color="#5a3a2a" roughness={1} flatShading /></mesh>
    <Window w={0.8} h={0.8} pos={[-0.7, 1.4, 1.31]} lit={lit} panes={[2, 2]} />
    <Box size={[0.7, 1.5, 0.08]} pos={[0.7, 0.75, 1.31]} color="#3a2416" />
  </group>
);

// ---------- Samar at night: hills, palms, a river, two towns, the city (optional) ----------
export const Samar: React.FC<{ river?: boolean; towns?: boolean; city?: { vis?: number; on?: number; pos?: V3; scale?: number }; path?: boolean; children?: React.ReactNode }> = ({ river = true, towns = false, city, path = false, children }) => {
  const t = useT();
  const palms = useMemo(() => { const r = rng(11), out: { p: V3; h: number; lean: number; ry: number }[] = [];
    for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 90, z = -r() * 70 + 12; if (river && Math.abs(x) < 6) continue; if (path && Math.abs(x) < 2.5 && z > -30) continue; out.push({ p: [x, 0, z], h: 6 + r() * 5, lean: (r() - 0.5) * 0.5, ry: r() * 6 }); } return out; }, [river, path]);
  const bushes = useMemo(() => { const r = rng(12); return Array.from({ length: 30 }, () => ({ p: [(r() - 0.5) * 80, 0.3, -r() * 60 + 10] as V3, s: 0.6 + r() * 1.2 })).filter((b) => !(river && Math.abs(b.p[0]) < 6) && !(path && Math.abs(b.p[0]) < 2.5)); }, [river, path]);
  const wtr = water("#0e2238", [3, 30]);
  if (river) wtr.offset.set(0, (t * 0.05) % 1);
  return (
    <group>
      <Box size={[220, 0.1, 160]} pos={[0, -0.05, -40]} map={painted("#14261c", [20, 16], 600)} shadow={false} />
      {river ? <mesh position={[0, 0.02, -30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 120]} /><meshStandardMaterial map={wtr} roughness={0.25} metalness={0.2} color="#9ab0d8" /></mesh> : null}
      {path ? <Box size={[2.2, 0.04, 60]} pos={[0, 0.02, -18]} map={painted("#3a2e24", [2, 12], 400)} shadow={false} /> : null}
      {/* hills far away */}
      {[[-60, -95, 26], [-20, -110, 34], [30, -100, 28], [70, -90, 24]].map(([x, z, s], i) => <mesh key={"hill" + i} position={[x, -s * 0.35, z]} scale={[s * 1.6, s * 0.8, s]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#0c1628" roughness={1} flatShading /></mesh>)}
      {palms.map((p, i) => <Palm key={i} pos={p.p} h={p.h} lean={p.lean} rotY={p.ry} leaf="#1e3a26" trunk="#3a3028" />)}
      {bushes.map((b, i) => <Bush key={"b" + i} pos={b.p} s={b.s} />)}
      {towns ? <>
        {[[-16, -4], [-20, -10], [-13, -14], [-24, 0]].map(([x, z], i) => <Hut key={"g" + i} pos={[x, 0, z]} rotY={0.4 + i} seed={i} />)}
        {[[16, -30], [21, -36], [13, -40], [24, -26]].map(([x, z], i) => <Hut key={"p" + i} pos={[x, 0, z]} rotY={-0.4 - i} seed={10 + i} />)}
        <group position={[-11, 0, 0]}><Cyl r={0.08} h={3} pos={[-1.4, 1.5, 0]} color="#3a2416" seg={6} /><Cyl r={0.08} h={3} pos={[1.4, 1.5, 0]} color="#3a2416" seg={6} /><Sign lines={["GANDARA"]} pos={[0, 2.8, 0.05]} w={3.4} h={0.8} bg="#1e4a32" fg="#f3e7c4" /></group>
        <group position={[11, 0, -24]}><Cyl r={0.08} h={3} pos={[-1.6, 1.5, 0]} color="#3a2416" seg={6} /><Cyl r={0.08} h={3} pos={[1.6, 1.5, 0]} color="#3a2416" seg={6} /><Sign lines={["PAGSANGHAN"]} pos={[0, 2.8, 0.05]} w={3.8} h={0.8} bg="#1e4a32" fg="#f3e7c4" /></group>
        <pointLight position={[-17, 4, -6]} intensity={30} distance={22} color="#ffb35c" />
        <pointLight position={[18, 4, -32]} intensity={30} distance={22} color="#ffb35c" />
        <pointLight position={[-11, 4.5, 2]} intensity={14} distance={10} color="#ffd9a0" />
        <pointLight position={[11, 4.5, -22]} intensity={14} distance={10} color="#ffd9a0" />
      </> : null}
      {city ? <GlowCity pos={city.pos ?? [0, 0, -70]} scale={city.scale ?? 1} vis={city.vis ?? 1} on={city.on ?? 1} /> : null}
      {city && (city.vis ?? 1) * (city.on ?? 1) > 0.05 ? <pointLight position={[0, 14, -55]} intensity={60 * (city.vis ?? 1) * (city.on ?? 1)} distance={80} color="#ffb24a" /> : null}
      {children}
    </group>
  );
};

// ---------- the golden city up close: a plaza between the towers ----------
export const CityPlaza: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Box size={[60, 0.1, 60]} pos={[0, -0.05, -10]} map={painted("#b8904a", [12, 12], 600)} shadow={false} />
    {Array.from({ length: 9 }).map((_, i) => <Box key={"tile" + i} size={[0.08, 0.02, 40]} pos={[-8 + i * 2, 0.01, -8]} color="#e8c25a" shadow={false} />)}
    {[-1, 1].map((sd) => Array.from({ length: 4 }).map((_, i) => (
      <group key={sd + "_" + i} position={[sd * (7 + (i % 2) * 2), 0, -4 - i * 7]}>
        <mesh position={[0, 9, 0]}><boxGeometry args={[4, 18, 4]} /><meshStandardMaterial map={towerTex(40 + i + (sd > 0 ? 10 : 0))} emissive="#ffffff" emissiveMap={towerTex(40 + i + (sd > 0 ? 10 : 0))} emissiveIntensity={0.9} roughness={0.6} /></mesh>
        <mesh position={[0, 19.6, 0]}><coneGeometry args={[1.8, 3.2, 4]} /><meshStandardMaterial color="#e8c25a" emissive="#ffb24a" emissiveIntensity={0.4} /></mesh>
      </group>
    )))}
    {/* a fountain of light in the middle */}
    <group position={[0, 0, -6]}>
      <Cyl r={1.6} h={0.5} pos={[0, 0.25, 0]} color="#e8d8a8" />
      <Cyl r={0.25} h={2.2} pos={[0, 1.4, 0]} color="#f2e2b0" />
      <mesh position={[0, 2.7, 0]} layers={LAYER_FX}><sphereGeometry args={[0.45, 16, 12]} /><meshBasicMaterial color="#fff2c0" /></mesh>
      <pointLight position={[0, 2.7, 0]} intensity={14} distance={14} color="#ffcf7a" />
    </group>
    <GlowCity pos={[0, 0, -40]} scale={1.2} seed={9} />
    {children}
  </group>
);

// ---------- the map of Samar (stylized: only the two towns, not to scale) ----------
export const MapTable: React.FC<{ pin?: number; children?: React.ReactNode }> = ({ pin = 0, children }) => {
  const tex = useMemo(() => canvasTex(1024, 1024, (g) => {
    const r = rng(3); agedPaper(g, 1024, 1024, r);
    g.fillStyle = "#4a2a12"; g.textAlign = "center"; g.font = "900 78px Georgia"; g.fillText("SAMAR", 512, 110);
    g.fillStyle = "#b8cfd8"; g.fillRect(40, 140, 944, 840);                 // sea
    g.fillStyle = "#d8c08a"; g.strokeStyle = "#4a2a12"; g.lineWidth = 6;    // the land (a stylized blob)
    g.beginPath(); g.moveTo(180, 180); g.bezierCurveTo(420, 120, 760, 160, 880, 300); g.bezierCurveTo(960, 520, 900, 760, 760, 900); g.bezierCurveTo(520, 980, 260, 930, 160, 760); g.bezierCurveTo(80, 560, 70, 300, 180, 180); g.fill(); g.stroke();
    g.strokeStyle = "#5a8ab0"; g.lineWidth = 9; g.beginPath(); g.moveTo(400, 300); g.bezierCurveTo(460, 420, 560, 480, 620, 640); g.stroke();   // a river
    const town = (x: number, y: number, name: string) => { g.fillStyle = "#4a2a12"; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.font = "800 34px Georgia"; g.fillText(name, x, y - 26); };
    town(400, 300, "GANDARA"); town(620, 660, "PAGSANGHAN");
    g.setLineDash([14, 12]); g.strokeStyle = "#8a2a1a"; g.lineWidth = 5; g.beginPath(); g.ellipse(500, 480, 120, 80, 0.6, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#8a2a1a"; g.font = "900 110px Georgia"; g.fillText("?", 500, 518);
  }), []);
  const t = useT();
  const k = clamp01(pin * 1), drop = (1 - k) ** 2 * 0.6;
  return (
    <group>
      <Box size={[3.4, 0.12, 2.4]} pos={[0, 0.94, 0]} map={planks("#6a4a32", [1, 1])} />
      {[[-1.5, -1], [1.5, -1], [-1.5, 1], [1.5, 1]].map(([x, z], i) => <Box key={i} size={[0.12, 0.9, 0.12]} pos={[x, 0.45, z]} color="#3a2416" />)}
      <mesh position={[0, 1.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2.0, 2.0]} /><meshStandardMaterial map={tex} roughness={0.95} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.15} /></mesh>
      {/* the red pin at Pagsanghan + its label (shot 30) */}
      {pin > 0 ? <group position={[0.211, 1.0 + drop, 0.289]}>
        <Cyl r={0.008} h={0.16} pos={[0, 0.08, 0]} color="#d8d8e0" seg={6} />
        <mesh position={[0, 0.17, 0]}><sphereGeometry args={[0.04, 12, 10]} /><meshStandardMaterial color="#d8282a" emissive="#a81a1a" emissiveIntensity={0.4} /></mesh>
        {k >= 1 ? <Sign lines={["SITIO DE BERINGAN?"]} pos={[0, 0.32 + Math.sin(t * 3) * 0.01, 0]} rotY={0} w={0.5} h={0.1} bg="#f4ecd8" fg="#8a1a12" /> : null}
      </group> : null}
      <Box size={[12, 0.05, 10]} pos={[0, 0, 0]} map={planks("#4a3222", [4, 4])} shadow={false} />
      <pointLight position={[0.4, 2.4, 1.0]} intensity={4} distance={5} color="#ffd9a0" />
      {children}
    </group>
  );
};

// ---------- the 1960s port: a cargo ship, a crane, crates from the U.S.A. addressed to Biringan ----------
export const Crate: React.FC<{ pos: V3; rotY?: number; s?: number; label?: boolean }> = ({ pos, rotY = 0, s = 1, label = true }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={s}>
    <Box size={[1.4, 1.1, 1.1]} pos={[0, 0.55, 0]} map={planks("#a8834e", [1, 1])} />
    {[-0.5, 0.5].map((y) => <Box key={y} size={[1.44, 0.08, 1.14]} pos={[0, 0.55 + y * 0.9, 0]} color="#6a4a2a" />)}
    <Sign lines={["MADE IN U.S.A."]} pos={[0, 0.78, 0.56]} w={1.1} h={0.26} bg="#a8834e" fg="#1a1410" />
    {label ? <Sign lines={["DELIVER TO:", "BIRINGAN", "SAMAR"]} pos={[0, 0.38, 0.565]} w={0.8} h={0.42} bg="#f2ead6" fg="#1a1410" /> : null}
  </group>
);
export const Port60: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const t = useT();
  const sea = water("#3a5a6a", [8, 8]); sea.offset.set((t * 0.01) % 1, (t * 0.02) % 1);
  const swing = Math.sin(t * 1.2) * 0.05;
  return (
    <group>
      <mesh position={[0, -0.6, -20]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 120]} /><meshStandardMaterial map={sea} roughness={0.4} /></mesh>
      <Box size={[40, 0.6, 12]} pos={[0, -0.3, 4]} map={planks("#7a6a52", [10, 3])} />
      {[-14, -6, 2, 10].map((x) => <Cyl key={x} r={0.22} h={0.6} pos={[x, 0.3, -1.6]} color="#2a2a2e" seg={10} />)}
      {/* the cargo ship */}
      <group position={[0, -0.6, -9]}>
        <Box size={[34, 5, 7]} pos={[0, 2.5, 0]} map={painted("#5a2a22", [6, 1], 400)} />
        <Box size={[34.2, 0.7, 7.2]} pos={[0, 5.2, 0]} color="#e9e2cc" />
        <Box size={[7, 4, 5.5]} pos={[10, 7.6, 0]} map={painted("#efe9dc", [2, 1], 300)} />
        {[0, 1, 2, 3].map((i) => <Window key={i} w={0.8} h={0.7} pos={[7.4 + i * 1.7, 8.2, 2.76]} lit={false} panes={[1, 1]} />)}
        <Cyl r={0.8} h={3.4} pos={[11, 11.2, 0]} color="#c8322c" />
        <Cyl r={0.12} h={9} pos={[-8, 9.6, 0]} color="#3a3a3e" />
        <Sign lines={["M/V ORIENT STAR"]} pos={[-10, 3.6, 3.52]} w={6} h={0.8} bg="#5a2a22" fg="#efe9dc" />
      </group>
      {/* the crane with a crate on its cable */}
      <group position={[-12, 0, 0]}>
        <Box size={[1.2, 12, 1.2]} pos={[0, 6, 0]} map={painted("#c8a03a", [1, 4], 300)} />
        <Box size={[14, 0.8, 0.8]} pos={[5, 12, 0]} rot={[0, 0, 0.12]} map={painted("#c8a03a", [4, 1], 300)} />
        <group position={[10.5, 12.6, 0]} rotation={[0, 0, swing]}>
          <Cyl r={0.03} h={6} pos={[0, -3, 0]} color="#1a1a1e" seg={5} />
          <Crate pos={[0, -7.1, 0]} label={false} />
        </group>
      </group>
      {/* crates on the pier */}
      <Crate pos={[2, 0, 2]} /><Crate pos={[3.5, 0, 2.2]} rotY={-0.1} /><Crate pos={[2.7, 1.1, 2.1]} rotY={0.08} />
      <Crate pos={[6, 0, 3]} rotY={0.2} /><Crate pos={[-2.5, 0, 3.4]} rotY={-0.25} />
      {children}
    </group>
  );
};

// ---------- Manila: the parents' sala (1960s) and the envelope ----------
export const Envelope: React.FC<{ pos: V3; rot?: V3; s?: number }> = ({ pos, rot = [0, 0, 0], s = 1 }) => {
  const tex = useMemo(() => canvasTex(1024, 640, (g) => {
    g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 1024, 640);
    for (let i = 0; i < 28; i++) { g.fillStyle = i % 2 ? "#c8322c" : "#2a4a9a"; g.save(); g.translate(i * 40, 0); g.transform(1, 0, -0.6, 1, 0, 0); g.fillRect(0, 0, 22, 26); g.fillRect(0, 614, 22, 26); g.restore(); }
    g.strokeStyle = "rgba(120,90,60,0.5)"; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 60); g.lineTo(512, 330); g.lineTo(984, 60); g.stroke();
    g.fillStyle = "#3a2a1a"; g.textAlign = "center"; g.font = "800 46px Georgia"; g.fillText("RETURN ADDRESS:", 512, 410);
    g.font = "italic 900 92px Georgia"; g.fillStyle = "#1a1a4a"; g.fillText("Biringan City", 512, 515);
  }), []);
  return <mesh position={pos} rotation={rot} scale={s} castShadow><planeGeometry args={[0.56, 0.35]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.3} /></mesh>;
};
export const Sala: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Box size={[14, 0.1, 12]} pos={[0, -0.05, 0]} map={planks("#8a5a3a", [5, 4])} />
    <Box size={[14, 4.4, 0.2]} pos={[0, 2.2, -4]} map={painted("#e8dcc0", [4, 1], 500)} />
    <Box size={[0.2, 4.4, 12]} pos={[-6, 2.2, 0]} map={painted("#e2d4b4", [3, 1], 500)} />
    <Window w={2.4} h={1.6} pos={[2.4, 2.3, -3.88]} lit panes={[4, 2]} />
    {/* a framed picture of the daughter */}
    <group position={[-2.4, 2.6, -3.88]}><Box size={[0.9, 1.1, 0.06]} color="#6a4a2a" /><Box size={[0.7, 0.9, 0.02]} pos={[0, 0, 0.04]} color="#d8c8a8" /><mesh position={[0, 0.08, 0.06]}><circleGeometry args={[0.16, 18]} /><meshBasicMaterial color="#f4f0e6" /></mesh><mesh position={[0, -0.24, 0.06]}><circleGeometry args={[0.22, 18, 0, Math.PI]} /><meshBasicMaterial color="#d86a8a" /></mesh></group>
    {/* sofa + coffee table */}
    <Box size={[3.6, 0.5, 1.1]} pos={[-0.6, 0.45, -2.9]} color="#5a7a6a" />
    <Box size={[3.6, 1.0, 0.3]} pos={[-0.6, 0.95, -3.4]} color="#4a6a5a" />
    <Box size={[1.6, 0.08, 0.9]} pos={[-0.4, 0.55, -1.2]} map={planks("#6a4a2a")} />
    {[[-1.1, -1.55], [0.3, -1.55], [-1.1, -0.85], [0.3, -0.85]].map(([x, z], i) => <Box key={i} size={[0.08, 0.5, 0.08]} pos={[x, 0.25, z]} color="#3a2416" />)}
    <pointLight position={[0.5, 3.4, 0.5]} intensity={8} distance={12} color="#ffd9a8" />
    {children}
  </group>
);

// ---------- the golden room where she writes; the letter ----------
export const Letter: React.FC<{ pos: V3; rot?: V3; s?: number }> = ({ pos, rot = [-Math.PI / 2, 0, 0], s = 1 }) => {
  const tex = useMemo(() => canvasTex(768, 1024, (g) => {
    g.fillStyle = "#f6efdc"; g.fillRect(0, 0, 768, 1024);
    g.strokeStyle = "rgba(90,120,170,0.35)"; g.lineWidth = 3; for (let y = 160; y < 1000; y += 62) { g.beginPath(); g.moveTo(60, y); g.lineTo(708, y); g.stroke(); }
    g.fillStyle = "#1a2a5a"; g.textAlign = "left"; g.font = "italic 700 54px Georgia";
    g.fillText("Mahal kong Inay at Itay,", 70, 214);
    g.font = "italic 900 86px Georgia"; g.fillText("Masaya ako rito.", 90, 400);
    const r = rng(8); for (let i = 0; i < 6; i++) scribble(g, r, 80, 520 + i * 62, 520 + r() * 100, "rgba(26,42,90,0.75)");
  }), []);
  return <mesh position={pos} rotation={rot} scale={s} receiveShadow><planeGeometry args={[0.42, 0.56]} /><meshStandardMaterial map={tex} roughness={0.9} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} /></mesh>;
};
export const GoldRoom: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const t = useT();
  const fl = 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
  return (
    <group>
      <Box size={[12, 0.1, 10]} pos={[0, -0.05, 0]} map={painted("#a8823e", [4, 4], 600)} />
      <Box size={[12, 5, 0.2]} pos={[0, 2.5, -3.5]} map={painted("#d8b058", [4, 1], 500)} />
      <Box size={[0.2, 5, 10]} pos={[-5, 2.5, 0]} map={painted("#ccA250", [3, 1], 500)} />
      {/* a tall arched window: golden towers outside */}
      <mesh position={[1.6, 2.6, -3.38]}><planeGeometry args={[2.0, 3.0]} /><meshBasicMaterial map={towerTex(77)} color="#ffffff" /></mesh>
      <Box size={[2.2, 0.14, 0.2]} pos={[1.6, 4.15, -3.3]} color="#f2dc9a" /><Box size={[2.3, 0.14, 0.3]} pos={[1.6, 1.05, -3.3]} color="#f2dc9a" />
      <Box size={[0.12, 3.1, 0.2]} pos={[0.55, 2.6, -3.3]} color="#f2dc9a" /><Box size={[0.12, 3.1, 0.2]} pos={[2.65, 2.6, -3.3]} color="#f2dc9a" />
      {/* the writing desk + a candle */}
      <Box size={[1.8, 0.08, 0.9]} pos={[-0.6, 0.92, -1.1]} map={planks("#5a3a1e")} />
      {[[-1.4, -1.45], [0.2, -1.45], [-1.4, -0.75], [0.2, -0.75]].map(([x, z], i) => <Box key={i} size={[0.08, 0.9, 0.08]} pos={[x, 0.45, z]} color="#3a2414" />)}
      <Cyl r={0.04} h={0.22} pos={[0.05, 1.07, -1.3]} color="#f4ecd0" seg={10} />
      <mesh position={[0.05, 1.23 + 0.02 * fl, -1.3]} scale={[1, fl, 1]} layers={LAYER_FX}><coneGeometry args={[0.025, 0.09, 8]} /><meshBasicMaterial color="#ffd36a" /></mesh>
      <pointLight position={[0.05, 1.35, -1.2]} intensity={3 * fl} distance={4} color="#ffb24a" />
      <pointLight position={[1.6, 3, -2]} intensity={6} distance={9} color="#ffcf7a" />
      {children}
    </group>
  );
};

// ---------- the river between Gandara and Pagsanghan (night, fog): banks of nipa, a banca, Carolina on the water ----------
const Nipa: React.FC<{ pos: V3; s?: number; rotY?: number }> = ({ pos, s = 1, rotY = 0 }) => (
  <group position={pos} scale={s} rotation={[0, rotY, 0]}>
    {Array.from({ length: 7 }).map((_, i) => <group key={i} rotation={[0, (i / 7) * Math.PI * 2, 0]}><group rotation={[0.45 + (i % 2) * 0.2, 0, 0]}><Box size={[0.3, 0.04, 2.6]} pos={[0, 0, 1.3]} color={shade("#1e3a26", 0.9 + (i % 3) * 0.1)} /></group></group>)}
  </group>
);
export const Banca: React.FC<{ pos: V3; rotY?: number; children?: React.ReactNode }> = ({ pos, rotY = 0, children }) => {
  const t = useT();
  return (
    <group position={[pos[0], pos[1] + Math.sin(t * 1.6) * 0.03, pos[2]]} rotation={[Math.sin(t * 1.3) * 0.02, rotY, Math.sin(t * 1.1) * 0.025]}>
      <Box size={[0.8, 0.36, 4.4]} pos={[0, 0.18, 0]} map={painted("#e9e2cc", [1, 2], 200)} />
      <Box size={[0.84, 0.06, 4.44]} pos={[0, 0.38, 0]} color="#2a5a8a" />
      {[-1, 1].map((e) => <mesh key={e} position={[0, 0.22, e * 2.55]} rotation={[e * Math.PI / 2, 0, 0]}><coneGeometry args={[0.38, 0.8, 4]} /><meshStandardMaterial color="#e9e2cc" roughness={1} /></mesh>)}
      {/* outriggers (bamboo) */}
      {[-1, 1].map((sd) => <group key={sd}>{[-1.2, 1.2].map((z) => <Cyl key={z} r={0.04} h={3.0} pos={[sd * 1.4, 0.42, z]} rot={[0, 0, Math.PI / 2]} color="#c8b078" seg={6} />)}<Cyl r={0.07} h={4.2} pos={[sd * 2.85, 0.1, 0]} rot={[Math.PI / 2, 0, 0]} color="#c8b078" seg={6} /></group>)}
      {children}
    </group>
  );
};
export const River: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const t = useT();
  const wtr = water("#0c1c30", [6, 10]); wtr.offset.set((t * 0.02) % 1, 0);
  const banks = useMemo(() => { const r = rng(21), out: { p: V3; s: number; ry: number; palm: boolean }[] = [];
    for (let i = 0; i < 34; i++) { const sd = i % 2 ? 1 : -1; out.push({ p: [sd * (9 + r() * 5), 0.3, 10 - (i / 34) * 80], s: 0.8 + r() * 0.7, ry: r() * 6, palm: r() < 0.35 }); } return out; }, []);
  return (
    <group>
      <mesh position={[0, 0, -20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[24, 100]} /><meshStandardMaterial map={wtr} roughness={0.2} metalness={0.25} color="#8aa0d0" /></mesh>
      {[-1, 1].map((sd) => <Box key={sd} size={[40, 0.6, 100]} pos={[sd * 30, 0.1, -20]} map={painted("#14261c", [10, 20], 500)} shadow={false} />)}
      {banks.map((b, i) => b.palm ? <Palm key={i} pos={[b.p[0], 0.4, b.p[2]]} h={6 + b.s * 3} lean={-Math.sign(b.p[0]) * 0.25} rotY={b.ry} leaf="#1a3424" trunk="#3a3028" /> : <Nipa key={i} pos={b.p} s={b.s} rotY={b.ry} />)}
      {children}
    </group>
  );
};
// Carolina gliding over the water: a soft glow on the water under her
export const WaterGlow: React.FC<{ pos: V3; s?: number }> = ({ pos, s = 1 }) => (
  <group position={pos}>
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} layers={LAYER_FX}><circleGeometry args={[1.4 * s, 32]} /><meshBasicMaterial map={halo()} color="#ffe6a0" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    <mesh position={[0, 0.03, 0.8 * s]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5, 2.2, 1]} layers={LAYER_FX}><circleGeometry args={[1 * s, 24]} /><meshBasicMaterial map={halo()} color="#fff0c0" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    <pointLight position={[0, 1.4, 0.6]} intensity={9 * s} distance={9} color="#ffdc8a" />
  </group>
);

// ---------- the ferry at night: deck, railing, a truck; the sea ----------
export const Truck: React.FC<{ pos: V3; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Box size={[2.3, 2.0, 1.9]} pos={[0, 1.4, -3.2]} map={painted("#2a6a9a", [1, 1], 200)} />
    <mesh position={[0, 1.85, -4.16]}><planeGeometry args={[2.0, 0.8]} /><meshStandardMaterial color="#1a2238" roughness={0.2} /></mesh>
    <Box size={[2.4, 2.6, 5.6]} pos={[0, 1.8, 0.6]} map={painted("#d8d2c4", [2, 1], 300)} />
    {[-3.2, -0.6, 2.4].map((z) => [-1.05, 1.05].map((x) => <Cyl key={z + "_" + x} r={0.45} h={0.35} pos={[x, 0.45, z]} rot={[0, 0, Math.PI / 2]} color="#141418" seg={14} />))}
    {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.95, -4.16]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.16, 14]} /><meshStandardMaterial color="#fff6d8" emissive="#ffe8a8" emissiveIntensity={1.5} /></mesh>)}
  </group>
);
export const Ferry: React.FC<{ city?: { vis?: number; on?: number }; children?: React.ReactNode }> = ({ city, children }) => {
  const t = useT();
  const sea = water("#0a1830", [30, 30]); sea.offset.set((t * 0.004) % 1, (-t * 0.02) % 1);
  return (
    <group rotation={[Math.sin(t * 0.7) * 0.008, 0, Math.sin(t * 0.5) * 0.012]}>
      <mesh position={[0, -2, -60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[600, 400]} /><meshStandardMaterial map={sea} roughness={0.25} metalness={0.3} color="#7a90c0" /></mesh>
      <Box size={[12, 0.5, 30]} pos={[0, -0.25, 4]} map={painted("#5a5e66", [3, 8], 400)} />
      <Box size={[12.8, 2.4, 31]} pos={[0, -1.6, 4]} map={painted("#e9e6de", [3, 1], 300)} />
      <Box size={[12.9, 0.5, 31.1]} pos={[0, -2.6, 4]} color="#2a4a8a" />
      <group position={[0, 0, 18]}><Box size={[11, 3.2, 3.6]} pos={[0, 1.6, 0]} map={painted("#efece4", [2, 1], 300)} />{[-4, -2, 0, 2, 4].map((x) => <Window key={x} w={1.2} h={0.8} pos={[x, 2.2, -1.81]} rotY={Math.PI} lit panes={[2, 1]} />)}</group>
      {[-6, 6].map((x) => <group key={x}>
        <Box size={[0.1, 0.1, 30]} pos={[x, 1.1, 4]} color="#e8e4d8" />
        <Box size={[0.08, 0.08, 30]} pos={[x, 0.6, 4]} color="#e8e4d8" />
        {Array.from({ length: 11 }).map((_, i) => <Box key={i} size={[0.1, 1.1, 0.1]} pos={[x, 0.55, -10.5 + i * 3]} color="#e8e4d8" />)}
        <Box size={[0.4, 1.0, 30]} pos={[x + Math.sign(x) * 0.25, -0.75, 4]} color="#e9e2cc" />
      </group>)}
      {[-8, 4, 14].map((z) => <group key={z}><Cyl r={0.06} h={4} pos={[5.6, 2, z]} color="#3a3a3e" seg={6} /><mesh position={[5.4, 4, z]}><sphereGeometry args={[0.18, 10, 8]} /><meshStandardMaterial color="#fff6e0" emissive="#ffffff" emissiveIntensity={2} /></mesh><pointLight position={[5.2, 3.8, z]} intensity={7} distance={12} color="#e8f0ff" /></group>)}
      <Truck pos={[-2.2, 0, 6]} />
      {city ? <GlowCity pos={[-20, -2, -150]} scale={2.0} vis={city.vis ?? 1} on={city.on ?? 1} rotY={0.2} seed={13} /> : null}
      {city && (city.vis ?? 1) > 0.05 ? <mesh position={[-20, -1.9, -120]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 3, 1]} layers={LAYER_FX}><circleGeometry args={[18, 32]} /><meshBasicMaterial map={halo()} color="#ffb24a" transparent opacity={0.16 * (city.vis ?? 1)} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></mesh> : null}
      {children}
    </group>
  );
};

// ---------- the historian's study and the old deed ----------
export const Deed: React.FC<{ pos: V3; rot?: V3; s?: number; mark?: number }> = ({ pos, rot = [-Math.PI / 2, 0, 0], s = 1, mark = 0 }) => {
  const tex = useMemo(() => canvasTex(768, 1024, (g) => {
    const r = rng(17); agedPaper(g, 768, 1024, r);
    for (let i = 0; i < 4; i++) scribble(g, r, 70, 110 + i * 46, 600 - r() * 80, "rgba(74,42,18,0.85)");
    g.fillStyle = "#3a1e0a"; g.textAlign = "center"; g.font = "italic 900 74px Georgia"; g.fillText("Sitio de Beringan", 384, 360);
    g.font = "italic 700 52px Georgia"; g.fillText("Pagsanghan", 384, 430);
    for (let i = 0; i < 4; i++) scribble(g, r, 70, 500 + i * 46, 600 - r() * 80, "rgba(74,42,18,0.85)");
    g.font = "italic 900 64px Georgia"; g.fillText("40 pesos", 384, 740);
    for (let i = 0; i < 3; i++) scribble(g, r, 70, 800 + i * 46, 560 - r() * 80, "rgba(74,42,18,0.85)");
    g.strokeStyle = "rgba(74,42,18,0.85)"; g.lineWidth = 4; g.beginPath(); g.moveTo(420, 960); g.bezierCurveTo(470, 900, 520, 990, 580, 930); g.bezierCurveTo(620, 900, 650, 960, 690, 940); g.stroke();
  }), []);
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh receiveShadow><planeGeometry args={[0.6, 0.8]} /><meshStandardMaterial map={tex} roughness={0.95} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.2} /></mesh>
      {/* a yellow marker sweep over "Sitio de Beringan" (shot 29) */}
      {mark > 0 ? <mesh position={[-0.25 + 0.25 * clamp01(mark), 0.118, 0.002]} scale={[clamp01(mark), 1, 1]} layers={LAYER_FX}><planeGeometry args={[0.5, 0.08]} /><meshBasicMaterial color="#ffe14a" transparent opacity={0.45} depthWrite={false} /></mesh> : null}
    </group>
  );
};
export const Magnifier: React.FC<{ pos: V3; rot?: V3 }> = ({ pos, rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <mesh><torusGeometry args={[0.09, 0.012, 8, 32]} /><meshStandardMaterial color="#c9a24a" metalness={0.4} roughness={0.4} /></mesh>
    <mesh><circleGeometry args={[0.09, 24]} /><meshStandardMaterial color="#d8eaff" transparent opacity={0.25} roughness={0.05} /></mesh>
    <Cyl r={0.014} h={0.16} pos={[0, -0.17, 0]} color="#3a2414" seg={8} />
  </group>
);
export const Study: React.FC<{ deed?: { mark?: number }; children?: React.ReactNode }> = ({ deed, children }) => {
  const books = useMemo(() => { const r = rng(31), out: { p: V3; c: string; h: number }[] = [];
    for (let row = 0; row < 5; row++) for (let i = 0; i < 16; i++) out.push({ p: [-3.2 + i * 0.26 + r() * 0.03, 0.5 + row * 0.62, -3.55], c: ["#7a2a24", "#2a4a6a", "#4a6a3a", "#8a6a2a", "#5a3a5a", "#3a3a3a"][Math.floor(r() * 6)], h: 0.4 + r() * 0.15 }); return out; }, []);
  return (
    <group>
      <Box size={[12, 0.1, 10]} pos={[0, -0.05, 0]} map={planks("#4a3222", [4, 4])} />
      <Box size={[12, 4.4, 0.2]} pos={[0, 2.2, -3.8]} map={painted("#3a2e2a", [4, 1], 500)} />
      <Box size={[4.6, 3.4, 0.5]} pos={[-1, 1.7, -3.6]} color="#3a2414" />
      {books.map((b, i) => <Box key={i} size={[0.2, b.h, 0.34]} pos={[b.p[0] + 0.9, b.p[1] + b.h / 2 - 0.15, b.p[2] + 0.2]} color={b.c} shadow={false} />)}
      {/* desk + lamp */}
      <Box size={[2.4, 0.08, 1.2]} pos={[0, 0.92, -0.6]} map={planks("#5a3a1e")} />
      {[[-1.1, -1.1], [1.1, -1.1], [-1.1, -0.1], [1.1, -0.1]].map(([x, z], i) => <Box key={i} size={[0.08, 0.9, 0.08]} pos={[x, 0.45, z]} color="#2a1a10" />)}
      <group position={[0.8, 0.96, -0.95]}>
        <Cyl r={0.1} h={0.04} pos={[0, 0.02, 0]} color="#1a3a2a" />
        <Cyl r={0.015} h={0.42} pos={[0, 0.23, 0]} color="#c9a24a" seg={6} />
        <mesh position={[-0.05, 0.46, 0.04]} rotation={[0.6, 0, 0.3]}><coneGeometry args={[0.13, 0.16, 16, 1, true]} /><meshStandardMaterial color="#1a5a3a" side={THREE.DoubleSide} /></mesh>
        <pointLight position={[-0.1, 0.38, 0.15]} intensity={5} distance={4} color="#ffcf8a" />
      </group>
      {deed ? <Deed pos={[0, 0.965, -0.55]} rot={[-Math.PI / 2, 0, 0.12]} mark={deed.mark ?? 0} /> : null}
      <Magnifier pos={[0.42, 0.98, -0.3]} rot={[-Math.PI / 2, 0, -0.6]} />
      {children}
    </group>
  );
};

// ---------- the Spanish-era sitio: rice paddies, nipa huts (bahay kubo), palms; dusk turns it into legend ----------
export const Kubo: React.FC<{ pos: V3; rotY?: number; glow?: number }> = ({ pos, rotY = 0, glow = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {[[-1.2, -1], [1.2, -1], [-1.2, 1], [1.2, 1]].map(([x, z], i) => <Cyl key={i} r={0.09} h={1.2} pos={[x, 0.6, z]} color="#6a5a3a" seg={6} />)}
    <Box size={[2.8, 0.15, 2.4]} pos={[0, 1.22, 0]} map={planks("#a8885a", [1, 1])} />
    <Box size={[2.6, 1.6, 2.2]} pos={[0, 2.1, 0]} map={planks("#c8a86a", [2, 1], true)} />
    <mesh position={[0, 3.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[2.4, 1.9, 4]} /><meshStandardMaterial color="#8a6a3a" roughness={1} flatShading /></mesh>
    <mesh position={[0.6, 2.15, 1.11]}><planeGeometry args={[0.6, 0.6]} /><meshStandardMaterial color={glow > 0 ? "#ffd36a" : "#2a1e14"} emissive="#ffb24a" emissiveIntensity={glow * 2} /></mesh>
    <Box size={[0.7, 1.2, 0.06]} pos={[-0.6, 1.9, 1.11]} color="#4a3420" />
    <Box size={[0.6, 0.06, 1.0]} pos={[-0.6, 0.9, 1.7]} rot={[0.55, 0, 0]} color="#6a5a3a" />
    {glow > 0 ? <pointLight position={[0.6, 2.2, 1.8]} intensity={4 * glow} distance={6} color="#ffb24a" /> : null}
  </group>
);
export const Coins: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Box size={[1.2, 0.06, 0.7]} pos={[0, 0.9, 0]} map={planks("#7a5233")} />
    {[[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]].map(([x, z], i) => <Box key={i} size={[0.06, 0.9, 0.06]} pos={[x, 0.45, z]} color="#3a2416" />)}
    {[[-0.3, 0], [-0.1, 0.08], [0.1, -0.05], [0.3, 0.04]].map(([x, z], i) => <group key={i} position={[x, 0.93, z]}>{Array.from({ length: 10 }).map((_, k) => <Cyl key={k} r={0.06} h={0.012} pos={[(k % 2) * 0.004, k * 0.013, 0]} color="#d8d8e0" seg={16} />)}</group>)}
  </group>
);
export const Sitio: React.FC<{ glow?: number; stakes?: boolean; coins?: boolean; children?: React.ReactNode }> = ({ glow = 0, stakes = false, coins = false, children }) => {
  const paddies = useMemo(() => { const out: { p: V3; c: string }[] = []; for (let x = -3; x <= 3; x++) for (let z = 0; z < 5; z++) out.push({ p: [x * 6.2, 0, -6 - z * 6.2], c: (x + z) % 2 ? "#6a9a4a" : "#7aa858" }); return out; }, []);
  return (
    <group>
      <Box size={[160, 0.1, 140]} pos={[0, -0.05, -30]} map={painted("#5a7a3a", [16, 14], 500)} shadow={false} />
      {paddies.map((pd, i) => <group key={i} position={pd.p}>
        <Box size={[5.8, 0.06, 5.8]} pos={[0, 0.04, 0]} map={painted(pd.c, [2, 2], 400)} shadow={false} />
        <Box size={[6.2, 0.18, 0.3]} pos={[0, 0.09, 3.0]} color="#6a5a3a" shadow={false} />
        <Box size={[0.3, 0.18, 6.2]} pos={[3.0, 0.09, 0]} color="#6a5a3a" shadow={false} />
      </group>)}
      <Kubo pos={[-9, 0, 4]} rotY={0.5} glow={glow} /><Kubo pos={[-14, 0, -2]} rotY={0.9} glow={glow} /><Kubo pos={[10, 0, 2]} rotY={-0.6} glow={glow} /><Kubo pos={[15, 0, -6]} rotY={-0.3} glow={glow} />
      {[[-18, 6], [-6, 10], [6, 9], [19, 4], [-22, -10], [22, -12], [-4, -40], [8, -44]].map(([x, z], i) => <Palm key={i} pos={[x, 0, z]} h={7 + (i % 3)} lean={(i % 2 ? 1 : -1) * 0.2} rotY={i} leaf="#3f6a34" trunk="#6a5a4a" />)}
      {stakes ? [[-3, -3.2], [3, -3.2], [-3, -9.2], [3, -9.2]].map(([x, z], i) => <Cyl key={"st" + i} r={0.05} h={1.1} pos={[x, 0.55, z]} color="#e9e2cc" seg={6} />) : null}
      {stakes ? <>{[[0, -3.2, 6, 0], [0, -9.2, 6, 0], [-3, -6.2, 0, 6], [3, -6.2, 0, 6]].map(([x, z, w, d], i) => <Box key={"rope" + i} size={[w || 0.02, 0.02, d || 0.02]} pos={[x, 0.95, z]} color="#e9e2cc" shadow={false} />)}</> : null}
      {coins ? <Coins pos={[1.2, 0, 3.6]} /> : null}
      {children}
    </group>
  );
};

// a red ring that pops in around a spot (the missing groove under the nose)
export const Ring: React.FC<{ pos: V3; r?: number; t0?: number }> = ({ pos, r = 0.07, t0 = 0 }) => {
  const t = useT();
  const k = clamp01((t - t0) / 0.25), s = k < 1 ? 1.6 - 0.6 * k : 1 + Math.sin((t - t0) * 7) * 0.04;
  if (t < t0) return null;
  return <mesh position={pos} scale={s} layers={LAYER_FX}><torusGeometry args={[r, r * 0.12, 8, 40]} /><meshBasicMaterial color="#ff2a1a" transparent opacity={k} depthTest={false} /></mesh>;
};

