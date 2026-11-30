// Diplomat Hotel sets (stylized approximation, not architectural accuracy): Dominican Hill with pines, the building through its eras
// (1913 construction, retreat house, World War II, 1945 damage, hotel, closed ruin, heritage park), its corridor, the lobby, the marker.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Look, V3 } from "../engine/Stage";
import { LAYER_FX } from "../engine/Stage";
import { Box, Cyl, Ground, Sign } from "../engine/kit";
import { painted, planks, sky, rng, cobbles } from "../engine/tex";

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };

// ---------- looks ----------
export const LOOKS: Record<string, Look> = {
  sepia: { sky: sky("#e9c88a", "#f3dcae", "#fbefd6", "#fff6e6"), fog: "#efdcb8", fogNear: 30, fogFar: 150,
    sun: { pos: [14, 16, 12], color: "#ffd9a0", intensity: 3.0, shadow: 34 }, hemi: { sky: "#ffe2b0", ground: "#7a5a4a", intensity: 1.0 },
    ambient: 0.12, exposure: 1.05, aperture: 0.4, warm: "#ffb070", cool: "#8a5a6a", ink: 0.25, vignette: 0.55, saturation: 0.72 },
  war: { sky: sky("#5a6274", "#7d8596", "#a7adb8", "#c3c7cf"), fog: "#8f97a6", fogNear: 18, fogFar: 95,
    sun: { pos: [-10, 14, 10], color: "#d8dcef", intensity: 1.7, shadow: 34 }, hemi: { sky: "#a9b4cc", ground: "#3a3448", intensity: 0.8 },
    ambient: 0.12, exposure: 1.1, aperture: 0.4, warm: "#e0c0a0", cool: "#3a4a8a", ink: 0.25, vignette: 0.7, saturation: 0.45 },
  hotel: { sky: sky("#0b1230", "#26306a", "#5a5a9a", "#2e3570", true), fog: "#2a2f5e", fogNear: 25, fogFar: 120,
    sun: { pos: [-14, 22, 18], color: "#a9bcff", intensity: 1.3, shadow: 34 }, hemi: { sky: "#7f97ff", ground: "#4a2f6a", intensity: 0.7 },
    ambient: 0.12, exposure: 1.3, aperture: 0.45, warm: "#ffae5a", cool: "#4b46d8", ink: 0.25, vignette: 0.6, saturation: 1.2 },
  ruin: { sky: sky("#070b1c", "#18224a", "#3a4a7a", "#1e2a55", true), fog: "#2b3866", fogNear: 10, fogFar: 70,
    sun: { pos: [-14, 22, 18], color: "#9fb4ff", intensity: 1.2, shadow: 34 }, hemi: { sky: "#6f87e8", ground: "#2a2050", intensity: 0.65 },
    ambient: 0.1, exposure: 1.3, aperture: 0.45, warm: "#c8b0ff", cool: "#3a40c8", ink: 0.25, vignette: 0.72, saturation: 0.95 },
  warDusk: { sky: sky("#1a1f33", "#3a4058", "#6a6f80", "#4a5068", true), fog: "#444a60", fogNear: 14, fogFar: 80,
    sun: { pos: [-10, 14, 10], color: "#aab4d8", intensity: 1.0, shadow: 34 }, hemi: { sky: "#7a86a8", ground: "#2a2438", intensity: 0.6 },
    ambient: 0.1, exposure: 1.2, aperture: 0.45, warm: "#e0c0a0", cool: "#3a4a8a", ink: 0.25, vignette: 0.75, saturation: 0.5 },
  opener: { fog: "#FFC93C", fogNear: 30, fogFar: 90, sun: { pos: [3, 8, 6], color: "#fff4e0", intensity: 2.2, shadow: 6 }, hemi: { sky: "#fff2d0", ground: "#c88a2a", intensity: 1.0 },
    ambient: 0.15, exposure: 1.0, aperture: 0.2, warm: "#ffb070", cool: "#a86a2a", ink: 0.25, vignette: 0.3, saturation: 1.1 },
  park: { sky: sky("#2f6fd6", "#6fa6f0", "#cfe2ff", "#ffffff"), fog: "#c6d8f0", fogNear: 40, fogFar: 170,
    sun: { pos: [16, 18, 12], color: "#ffe2b8", intensity: 3.3, shadow: 34 }, hemi: { sky: "#a8c8ff", ground: "#5a7a4a", intensity: 1.05 },
    ambient: 0.1, exposure: 1.05, aperture: 0.4, warm: "#ffb070", cool: "#5a3fc8", ink: 0.25, vignette: 0.45, saturation: 1.22 },
  dawn: { sky: sky("#3a3f7a", "#c97a8a", "#ffc89a", "#ffd8c0"), fog: "#c89aa0", fogNear: 25, fogFar: 120,
    sun: { pos: [20, 6, -10], color: "#ffb48a", intensity: 2.2, shadow: 34 }, hemi: { sky: "#ffb8a8", ground: "#4a3a6a", intensity: 0.9 },
    ambient: 0.12, exposure: 1.15, aperture: 0.4, warm: "#ff9a6a", cool: "#5a4ab8", ink: 0.25, vignette: 0.55, saturation: 1.05 },
};
// interiors: same grades, tighter fog
export const inside = (k: keyof typeof LOOKS, extra: Partial<Look> = {}): Look => ({ ...LOOKS[k], fogNear: 6, fogFar: 40, sun: { pos: [6, 10, 4], color: LOOKS[k].sun!.color, intensity: (LOOKS[k].sun!.intensity) * 0.5, shadow: 10 }, ...extra });

// ---------- small pieces ----------
const Pine: React.FC<{ pos: V3; s?: number; c?: string }> = ({ pos, s = 1, c = "#2f5a3a" }) => (
  <group position={pos} scale={s}>
    <Cyl r={0.22} h={1.6} pos={[0, 0.8, 0]} color="#5a3a26" seg={7} />
    <Cyl r={1.7} r2={0} h={2.6} pos={[0, 2.4, 0]} color={c} seg={7} />
    <Cyl r={1.35} r2={0} h={2.2} pos={[0, 3.6, 0]} color={c} seg={7} />
    <Cyl r={0.95} r2={0} h={1.9} pos={[0, 4.7, 0]} color={c} seg={7} />
  </group>
);

type WinState = "lit" | "dim" | "dark" | "broken" | "boarded";
const winGlass = (s: WinState) => (s === "lit" ? { c: "#ffc773", e: "#ffae4a", i: 1.6 } : s === "dim" ? { c: "#c9d6ea", e: "#7a8fb8", i: 0.35 } : { c: "#141a2e", e: "#000000", i: 0 });
// arched window: rectangle + half disc, frame, sill
export const ArchWin: React.FC<{ pos: V3; w?: number; h?: number; state?: WinState; frame?: string }> = ({ pos, w = 1.0, h = 1.5, state = "dim", frame = "#efe6d2" }) => {
  const g = winGlass(state);
  return (
    <group position={pos}>
      <mesh position={[0, 0, 0.01]}><planeGeometry args={[w, h]} /><meshStandardMaterial color={g.c} emissive={g.e} emissiveIntensity={g.i} roughness={0.3} /></mesh>
      <mesh position={[0, h / 2, 0.01]}><circleGeometry args={[w / 2, 20, 0, Math.PI]} /><meshStandardMaterial color={g.c} emissive={g.e} emissiveIntensity={g.i} roughness={0.3} /></mesh>
      <mesh position={[0, h / 2, 0.04]}><ringGeometry args={[w / 2, w / 2 + 0.1, 20, 1, 0, Math.PI]} /><meshStandardMaterial color={frame} /></mesh>
      <Box size={[0.08, h, 0.1]} pos={[-w / 2 - 0.04, 0, 0.04]} color={frame} />
      <Box size={[0.08, h, 0.1]} pos={[w / 2 + 0.04, 0, 0.04]} color={frame} />
      <Box size={[w + 0.3, 0.1, 0.22]} pos={[0, -h / 2 - 0.05, 0.08]} color={frame} />
      {state !== "broken" && state !== "boarded" ? <Box size={[0.05, h + w / 2, 0.06]} pos={[0, 0.1, 0.04]} color={frame} shadow={false} /> : null}
      {state === "broken" ? <mesh position={[w * 0.18, h * 0.1, 0.03]} rotation={[0, 0, 0.6]}><planeGeometry args={[w * 0.5, h * 0.35]} /><meshStandardMaterial color="#9fb0d0" transparent opacity={0.5} /></mesh> : null}
      {state === "boarded" ? <>
        <Box size={[w + 0.3, 0.22, 0.06]} pos={[0, 0.25, 0.1]} rot={[0, 0, 0.25]} map={planks("#8a6a4a")} />
        <Box size={[w + 0.3, 0.22, 0.06]} pos={[0, -0.35, 0.1]} rot={[0, 0, -0.2]} map={planks("#7a5a3a")} />
      </> : null}
    </group>
  );
};

// rising smoke puffs
export const Smoke: React.FC<{ pos: V3; n?: number; s?: number; dark?: boolean }> = ({ pos, n = 14, s = 1, dark = true }) => {
  const t = useT();
  const r = useMemo(() => rng(Math.round(pos[0] * 13 + pos[2] * 7)), [pos]);
  const puffs = useMemo(() => Array.from({ length: n }, () => ({ ph: r(), x: (r() - 0.5) * 2, z: (r() - 0.5) * 2, sz: 0.7 + r() * 0.8 })), [n, r]);
  return (
    <group position={pos} scale={s}>
      {puffs.map((p, i) => { const k = (p.ph + t * 0.12) % 1; return (
        <mesh key={i} position={[p.x + k * 2.5, k * 9, p.z]} layers={LAYER_FX}>
          <sphereGeometry args={[p.sz * (0.6 + k * 1.6), 10, 8]} />
          <meshBasicMaterial color={dark ? "#3c3a44" : "#d9d6e2"} transparent opacity={0.55 * (1 - k)} depthWrite={false} fog />
        </mesh>); })}
    </group>
  );
};

// searchlight: a sweeping translucent cone
export const Searchlight: React.FC<{ pos: V3; speed?: number }> = ({ pos, speed = 0.6 }) => {
  const t = useT();
  return (
    <group position={pos} rotation={[0, Math.sin(t * speed) * 0.9, 0]}>
      <mesh rotation={[-1.15, 0, 0]} position={[0, 0, -9]} layers={LAYER_FX}>
        <coneGeometry args={[2.6, 20, 24, 1, true]} />
        <meshBasicMaterial color="#e9eeff" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
};

// ---------- the hill + the building ----------
export type Era = "build" | "retreat" | "war" | "bombed" | "repair" | "hotel" | "closing" | "ruin" | "park";
const BW = 26, BH = 7.6, BD = 12; // building width, height, depth; front face at z = BD / 2

export const Building: React.FC<{ era: Era; lightsOff?: number }> = ({ era, lightsOff = -1 }) => {
  const t = useT();
  const wall = era === "ruin" || era === "closing" ? "#b9b6b0" : era === "war" || era === "bombed" ? "#bdbcc0" : "#e6e1d6";
  const trim = era === "ruin" ? "#7a4a3e" : "#a8553f";
  const wallTex = painted(wall, [6, 2], 1400);
  const built = era === "build" ? 0.62 : 1; // 1913: walls still going up
  const h = BH * built;
  const xs: number[] = []; for (let x = -11.7; x <= 11.8; x += 2.6) if (Math.abs(x) > 3.4) xs.push(+x.toFixed(2));
  const rows = era === "build" ? [2.0] : [2.0, 5.3];
  const state = (i: number, row: number): WinState => {
    if (era === "hotel") return (i * 7 + row * 3) % 5 === 0 ? "dim" : "lit";
    if (era === "closing") { const k = i + row * xs.length; return lightsOff >= 0 && t > lightsOff + k * 0.07 ? "dark" : "lit"; }
    if (era === "ruin") return (i + row) % 4 === 0 ? "boarded" : (i * 3 + row) % 5 === 0 ? "broken" : "dark";
    if (era === "bombed" && i >= xs.length - 3) return "broken";
    return "dim";
  };
  return (
    <group>
      {/* main block (the right wing is broken in 1945) */}
      <Box size={[BW, h, BD]} pos={[0, h / 2, 0]} map={wallTex} />
      <Box size={[BW + 0.3, 0.9, BD + 0.3]} pos={[0, 0.45, 0]} color={trim} />
      {era !== "build" ? <>
        <Box size={[BW + 0.5, 0.35, BD + 0.5]} pos={[0, BH + 0.17, 0]} color={trim} />
        <Box size={[BW + 0.2, 0.7, 0.3]} pos={[0, BH + 0.7, BD / 2]} map={wallTex} />
      </> : null}
      {rows.map((y, row) => xs.map((x, i) => <ArchWin key={row + "_" + i} pos={[x, y, BD / 2 + 0.01]} state={state(i, row)} />))}
      {/* portico with the arched door */}
      {era !== "build" ? <group position={[0, 0, BD / 2]}>
        <Box size={[6.4, BH + 1.6, 2.2]} pos={[0, (BH + 1.6) / 2, 1.1]} map={wallTex} />
        <Box size={[6.7, 0.35, 2.5]} pos={[0, BH + 1.75, 1.1]} color={trim} />
        <mesh position={[0, 1.6, 2.22]}><planeGeometry args={[2.2, 3.2]} /><meshStandardMaterial color={era === "hotel" ? "#ffcf8a" : "#1a1420"} emissive={era === "hotel" ? "#ffae4a" : "#000"} emissiveIntensity={era === "hotel" ? 1.2 : 0} /></mesh>
        <mesh position={[0, 3.2, 2.22]}><circleGeometry args={[1.1, 20, 0, Math.PI]} /><meshStandardMaterial color={era === "hotel" ? "#ffcf8a" : "#1a1420"} emissive={era === "hotel" ? "#ffae4a" : "#000"} emissiveIntensity={era === "hotel" ? 1.2 : 0} /></mesh>
        <mesh position={[0, 3.2, 2.25]}><ringGeometry args={[1.1, 1.35, 20, 1, 0, Math.PI]} /><meshStandardMaterial color={trim} /></mesh>
        <ArchWin pos={[0, 6.0, 2.22]} w={1.2} h={1.4} state={era === "hotel" ? "lit" : era === "ruin" ? "broken" : "dim"} />
        {/* rooftop stone cross */}
        <Box size={[0.36, 2.6, 0.36]} pos={[0, BH + 3.2, 1.1]} color="#d8d3c8" />
        <Box size={[1.5, 0.36, 0.36]} pos={[0, BH + 3.7, 1.1]} color="#d8d3c8" />
        {era === "hotel" || era === "closing" || era === "ruin" ? (
          <Sign lines={["DIPLOMAT HOTEL"]} pos={[0, 4.8, 2.3]} w={4.2} h={0.75} bg={era === "ruin" ? "#4a3a36" : "#7a2a22"} fg={era === "ruin" ? "#9a8f86" : "#ffe9c0"} />
        ) : null}
        {era === "hotel" ? <pointLight position={[0, 4.6, 4]} intensity={30} distance={14} color="#ffb35c" /> : null}
      </group> : null}
      {/* 1913: scaffolding; after the war: repair scaffolding on the right wing */}
      {era === "build" || era === "repair" ? <Scaffold x0={era === "build" ? -BW / 2 : 5} x1={BW / 2} h={era === "build" ? h + 1.2 : BH + 0.6} /> : null}
      {era === "bombed" || era === "repair" ? <>
        <mesh position={[BW / 2 - 3, BH - 0.8, BD / 2 + 0.02]}><circleGeometry args={[2.1, 9]} /><meshStandardMaterial color="#141018" /></mesh>
        {Array.from({ length: 14 }).map((_, i) => { const r = rng(i + 5); return <Box key={"rb" + i} size={[0.3 + r() * 0.8, 0.25 + r() * 0.5, 0.3 + r() * 0.7]} pos={[BW / 2 - 5 + r() * 6, 0.2, BD / 2 + 0.8 + r() * 2.5]} rot={[r(), r() * 3, r()]} color={["#a9a6a0", "#8a8680", "#6a5a52"][i % 3]} />; })}
      </> : null}
      {era === "bombed" ? <Smoke pos={[BW / 2 - 3, BH, BD / 2 - 1]} s={1.2} /> : null}
      {era === "war" ? <Smoke pos={[-30, 0, -25]} s={2.2} /> : null}
    </group>
  );
};

const Scaffold: React.FC<{ x0: number; x1: number; h: number }> = ({ x0, x1, h }) => {
  const poles: JSX.Element[] = [];
  for (let x = x0; x <= x1 + 0.01; x += 2.6) {
    poles.push(<Cyl key={"p" + x} r={0.07} h={h} pos={[x, h / 2, BD / 2 + 1.3]} color="#8a6a44" seg={6} />);
    poles.push(<Cyl key={"q" + x} r={0.07} h={h} pos={[x, h / 2, BD / 2 + 2.4]} color="#8a6a44" seg={6} />);
  }
  for (let y = 1.8; y < h; y += 2.4) {
    poles.push(<Box key={"b" + y} size={[x1 - x0, 0.12, 1.3]} pos={[(x0 + x1) / 2, y, BD / 2 + 1.85]} map={planks("#9a7a52")} />);
    poles.push(<Cyl key={"r" + y} r={0.05} h={x1 - x0} pos={[(x0 + x1) / 2, y + 1.0, BD / 2 + 2.4]} rot={[0, 0, Math.PI / 2]} color="#8a6a44" seg={6} />);
  }
  return <group>{poles}</group>;
};

// the whole hill: plateau, slopes, pines, road + gate, Baguio far away in the fog
export const Hill: React.FC<{ era: Era; lightsOff?: number; gateWire?: boolean; searchlight?: boolean; parkSign?: boolean; children?: React.ReactNode }> = ({ era, lightsOff, gateWire, searchlight, parkSign, children }) => {
  const grass = painted(era === "war" || era === "bombed" ? "#5f6a52" : era === "ruin" || era === "closing" ? "#3f5a4a" : "#6f9a4a", [30, 30], 1200);
  const pines = useMemo(() => {
    const r = rng(77), out: { p: V3; s: number }[] = [];
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = 19 + r() * 30; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 2 && (d < 38 || Math.abs(x) < 22)) continue; /* keep the lawn and the view in front of the building clear */ out.push({ p: [x, d > 30 ? -(d - 30) * 0.356 : 0, z], s: 0.9 + r() * 0.8 }); }
    return out;
  }, []);
  const city = useMemo(() => { const r = rng(9), out: { p: V3; s: V3; c: string }[] = []; for (let i = 0; i < 90; i++) { const a = Math.PI + 0.3 + r() * 2.5, d = 80 + r() * 50; out.push({ p: [Math.cos(a) * d, -16 + r() * 8, Math.sin(a) * d], s: [2 + r() * 3, 2 + r() * 5, 2 + r() * 3], c: ["#e8d8c0", "#d88a6a", "#a8c0d8", "#f0e0a0", "#c8a8d0"][i % 5] }); } return out; }, []);
  const pineC = era === "war" || era === "bombed" ? "#3f4a42" : era === "ruin" || era === "closing" ? "#22382f" : era === "build" || era === "retreat" ? "#4a6a3a" : "#2f5a3a";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><circleGeometry args={[30.2, 48]} /><meshStandardMaterial map={grass} roughness={1} /></mesh>
      <Cyl r={75} r2={30} h={16} pos={[0, -8.02, 0]} map={grass} seg={40} />
      <Ground map={painted("#55704a", [40, 40])} size={400} y={-16} />
      {/* road down the hill toward the camera side, low wall + gate posts */}
      <Box size={[4.2, 0.06, 22.4]} pos={[0, 0.03, BD / 2 + 13.2]} map={cobbles("#8f8a82", [3, 14])} shadow={false} />
      {[-2.6, 2.6].map((x) => <Box key={"gp" + x} size={[0.8, 2.6, 0.8]} pos={[x, 1.3, BD / 2 + 14]} map={painted("#cfc8ba")} />)}
      {[-1, 1].map((sd) => <Box key={"wall" + sd} size={[16, 1.0, 0.5]} pos={[sd * 11, 0.5, BD / 2 + 14]} map={painted("#cfc8ba", [4, 1])} />)}
      {gateWire ? <group>{[0.7, 1.3, 1.9].map((y) => <Box key={"w" + y} size={[5.2, 0.04, 0.04]} pos={[0, y, BD / 2 + 14]} color="#2a2a30" shadow={false} />)}
        {[-1.3, 0, 1.3].map((x) => <Cyl key={"wp" + x} r={0.05} h={2.2} pos={[x, 1.1, BD / 2 + 14]} color="#3a3a40" seg={5} />)}</group> : null}
      {parkSign ? <group position={[5.4, 0, BD / 2 + 15.5]} rotation={[0, -0.35, 0]}>
        <Cyl r={0.12} h={2.4} pos={[-1.6, 1.2, 0]} color="#5a3a26" seg={8} /><Cyl r={0.12} h={2.4} pos={[1.6, 1.2, 0]} color="#5a3a26" seg={8} />
        <Sign lines={["DOMINICAN", "HERITAGE HILL", "AND NATURE PARK"]} pos={[0, 2.25, 0.05]} w={3.4} h={1.6} bg="#2f5a3a" fg="#fff4d6" />
      </group> : null}
      <Building era={era} lightsOff={lightsOff} />
      {pines.map((p, i) => <Pine key={i} pos={p.p} s={p.s} c={pineC} />)}
      {city.map((b, i) => <Box key={"c" + i} size={b.s} pos={b.p} color={b.c} shadow={false} />)}
      {searchlight ? <Searchlight pos={[8, 9, BD / 2 + 3]} /> : null}
      {era === "hotel" ? [-3.4, 3.4].map((x) => <group key={"el" + x} position={[x, 2.6, BD / 2 + 2.4]}><mesh><sphereGeometry args={[0.28, 12, 10]} /><meshStandardMaterial color="#ffe0a0" emissive="#ffb347" emissiveIntensity={3} /></mesh><pointLight intensity={8} distance={8} color="#ffb35c" /></group>) : null}
      {children}
    </group>
  );
};

// ---------- the corridor (interior, runs along -z from the camera) ----------
export type CorrMode = "retreat" | "refugees" | "dark" | "memorial" | "hotel" | "looted" | "ghost";
export const Corridor: React.FC<{ mode: CorrMode; children?: React.ReactNode }> = ({ mode, children }) => {
  const t = useT();
  const L = 30, W = 3.6, Hc = 3.6;
  const wall = mode === "hotel" ? "#efe2c8" : mode === "retreat" ? "#ece6d8" : "#b8b6b4";
  const floorTex = mode === "hotel" ? planks("#8a5a3a", [2, 10]) : cobbles(mode === "retreat" ? "#c9b89a" : "#7a7470", [2, 12]);
  const flick = (i: number) => (mode === "ghost" || mode === "dark" ? (Math.sin(t * 23 + i * 5) > 0.3 ? 1 : 0.15) : 1);
  const lampsOn = mode === "hotel" || mode === "retreat" || mode === "refugees" || mode === "dark" || mode === "ghost";
  return (
    <group>
      <Box size={[W, 0.1, L]} pos={[0, -0.05, -L / 2 + 2]} map={floorTex} />
      {mode === "hotel" ? <Box size={[1.4, 0.02, L]} pos={[0, 0.01, -L / 2 + 2]} color="#8a2a2a" shadow={false} /> : null}
      <Box size={[W + 0.4, 0.2, L]} pos={[0, Hc, -L / 2 + 2]} map={painted(wall, [2, 8])} />
      {/* left wall with doors */}
      <Box size={[0.2, Hc, L]} pos={[-W / 2, Hc / 2, -L / 2 + 2]} map={painted(wall, [8, 1])} />
      {Array.from({ length: 6 }).map((_, i) => (
        <group key={"d" + i} position={[-W / 2 + 0.12, 0, -2 - i * 4.6]}>
          <Box size={[0.08, 2.3, 1.1]} pos={[0, 1.15, 0]} color={mode === "looted" && i % 2 === 0 ? "#141016" : "#6a3f2a"} />
          <Box size={[0.1, 0.12, 1.3]} pos={[0.02, 2.36, 0]} color="#efe6d2" />
          {mode === "hotel" ? <Box size={[0.03, 0.2, 0.3]} pos={[0.06, 1.85, 0]} color="#d9b25e" /> : null}
        </group>
      ))}
      {/* right side: arches open to the courtyard */}
      {Array.from({ length: 8 }).map((_, i) => (
        <group key={"a" + i} position={[W / 2, 0, -i * 3.6]}>
          <Box size={[0.4, Hc, 0.5]} pos={[0, Hc / 2, 0]} map={painted(wall)} />
          <mesh position={[0.05, 2.55, -1.8]} rotation={[0, -Math.PI / 2, 0]}><ringGeometry args={[1.3, 1.6, 16, 1, 0, Math.PI]} /><meshStandardMaterial color={wall} side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      <mesh position={[W / 2 + 3, 1.8, -L / 2 + 2]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[L, 6]} /><meshBasicMaterial color={mode === "retreat" ? "#fff0d0" : mode === "hotel" ? "#1a1a3a" : mode === "refugees" ? "#9aa0ae" : "#141a36"} /></mesh>
      {/* ceiling lamps */}
      {Array.from({ length: 6 }).map((_, i) => (
        <group key={"l" + i} position={[0, Hc - 0.45, -1 - i * 5]}>
          <Cyl r={0.02} h={0.6} pos={[0, 0.3, 0]} color="#222" seg={4} />
          <mesh><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#fff2c8" emissive="#ffbf6a" emissiveIntensity={lampsOn ? 3 * flick(i) : 0} /></mesh>
          {lampsOn && i < 4 ? <pointLight intensity={(mode === "hotel" ? 6 : 3.5) * flick(i)} distance={7} color={mode === "ghost" ? "#b8c8ff" : "#ffc27a"} /> : null}
        </group>
      ))}
      {/* what the era left in the corridor */}
      {mode === "retreat" ? [-6, -13].map((z) => <group key={"bn" + z} position={[1.2, 0, z]}><Box size={[0.5, 0.45, 1.6]} pos={[0, 0.45, 0]} map={planks("#8a6a44")} /><Box size={[0.08, 0.4, 1.6]} pos={[0.22, 0.85, 0]} map={planks("#7a5a3a")} /></group>) : null}
      {mode === "refugees" ? <Bundles /> : null}
      {mode === "memorial" ? <Candles /> : null}
      {mode === "looted" || mode === "ghost" ? <Debris /> : null}
      {mode === "ghost" ? <Robe pos={[-W / 2 + 0.5, 0, -11]} /> : null}
      {children}
    </group>
  );
};

const Bundles: React.FC = () => {
  const items = useMemo(() => { const r = rng(31), out: { p: V3; s: V3; c: string; k: "box" | "roll" }[] = []; for (let i = 0; i < 16; i++) out.push({ p: [-1.1 + (i % 2) * 2.0 + (r() - 0.5) * 0.3, 0, -2 - i * 1.3], s: [0.5 + r() * 0.4, 0.3 + r() * 0.3, 0.4 + r() * 0.3], c: ["#a8553f", "#d9c89a", "#5a6a8a", "#8a7a5a", "#c8a86a"][i % 5], k: i % 3 === 0 ? "roll" : "box" }); return out; }, []);
  return <group>{items.map((b, i) => b.k === "roll" ? <Cyl key={i} r={0.22} h={1.1} pos={[b.p[0], 0.22, b.p[2]]} rot={[0, 0, Math.PI / 2]} color={b.c} /> : <Box key={i} size={b.s} pos={[b.p[0], b.s[1] / 2, b.p[2]]} color={b.c} />)}
    {[-3, -8, -14].map((z) => <Box key={"mat" + z} size={[1.0, 0.03, 1.9]} pos={[-1.0, 0.02, z]} color="#c8b07a" shadow={false} />)}</group>;
};

const Candles: React.FC = () => {
  const t = useT();
  return <group>{Array.from({ length: 9 }).map((_, i) => (
    <group key={i} position={[(i % 2 ? 0.9 : -0.9), 0, -2.5 - i * 1.6]}>
      <Cyl r={0.06} h={0.3} pos={[0, 0.15, 0]} color="#f4efe2" seg={8} />
      <mesh position={[0, 0.36 + Math.sin(t * 9 + i) * 0.01, 0]}><sphereGeometry args={[0.045, 8, 6]} /><meshStandardMaterial color="#fff0a0" emissive="#ffb347" emissiveIntensity={4} /></mesh>
      {i % 3 === 0 ? <pointLight position={[0, 0.5, 0]} intensity={1.6 + Math.sin(t * 7 + i) * 0.2} distance={4} color="#ffb35c" /> : null}
    </group>))}</group>;
};

const Debris: React.FC = () => {
  const items = useMemo(() => { const r = rng(57); return Array.from({ length: 22 }, (_, i) => ({ p: [(r() - 0.5) * 2.8, 0.03, -1.5 - r() * 22] as V3, s: [0.3 + r() * 0.4, 0.02, 0.4 + r() * 0.3] as V3, ry: r() * 3, c: i % 4 === 0 ? "#6a4a3a" : "#e9e4d6" })); }, []);
  return <group>{items.map((d, i) => <Box key={i} size={d.s} pos={d.p} rot={[0, d.ry, 0]} color={d.c} shadow={false} />)}
    {/* an overturned chair */}
    <group position={[0.9, 0.25, -5]} rotation={[0, 0.6, Math.PI / 2]}><Box size={[0.5, 0.06, 0.5]} pos={[0, 0, 0]} map={planks("#6a4a32")} /><Box size={[0.5, 0.6, 0.06]} pos={[0, 0.3, -0.25]} map={planks("#6a4a32")} />{[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], k) => <Cyl key={k} r={0.03} h={0.45} pos={[x, -0.25, z]} color="#5a3a26" seg={5} />)}</group></group>;
};

// an empty hooded robe hanging on a hook, swaying (the "headless priest" story, told by an object)
const Robe: React.FC<{ pos: V3 }> = ({ pos }) => {
  const t = useT();
  return (
    <group position={pos}>
      <Box size={[0.1, 0.1, 0.4]} pos={[-0.25, 2.55, 0]} color="#3a2a22" />
      <group position={[0, 2.5, 0]} rotation={[Math.sin(t * 1.7) * 0.06, 0, Math.sin(t * 1.3) * 0.08]}>
        <Cyl r={0.55} r2={0.18} h={1.9} pos={[0, -1.05, 0]} color="#3b2f2a" seg={10} />
        <mesh position={[0, -0.12, 0]}><sphereGeometry args={[0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><meshStandardMaterial color="#3b2f2a" side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.18, 0.12]}><circleGeometry args={[0.15, 12]} /><meshBasicMaterial color="#050407" /></mesh>
      </group>
    </group>
  );
};

// ---------- lobby: reception desk, bell, key rack ----------
export const Lobby: React.FC<{ era: "sale" | "hotel" | "night"; keys?: number; paper?: boolean; children?: React.ReactNode }> = ({ era, keys = 12, paper, children }) => {
  const t = useT();
  const lit = era !== "night";
  const wall = era === "night" ? "#8a8a9a" : "#efe2c8";
  return (
    <group>
      <Box size={[12, 0.1, 10]} pos={[0, -0.05, 0]} map={planks(era === "night" ? "#4a3a32" : "#8a5a3a", [4, 4])} />
      <Box size={[12, 3.8, 0.2]} pos={[0, 1.9, -3.2]} map={painted(wall, [4, 1])} />
      <Box size={[0.2, 3.8, 10]} pos={[-5, 1.9, 0]} map={painted(wall, [3, 1])} />
      {/* desk */}
      <Box size={[4.2, 1.1, 0.9]} pos={[0, 0.55, -1.2]} map={planks("#6a3f2a", [2, 1])} />
      <Box size={[4.4, 0.08, 1.1]} pos={[0, 1.14, -1.2]} color="#3a2418" />
      {/* bell */}
      <group position={[0.9, 1.18, -1.0]}><Cyl r={0.12} h={0.03} pos={[0, 0.015, 0]} color="#3a3a3a" seg={14} /><mesh position={[0, 0.06, 0]}><sphereGeometry args={[0.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#d9b25e" metalness={0.6} roughness={0.3} /></mesh></group>
      {/* the 1973 sale: papers + pen + a big key */}
      {paper ? <group position={[-0.6, 1.19, -1.05]}><Box size={[0.42, 0.01, 0.56]} pos={[0, 0, 0]} rot={[0, 0.2, 0]} color="#f4efe2" shadow={false} /><Box size={[0.42, 0.01, 0.56]} pos={[0.08, 0.012, 0.05]} rot={[0, -0.1, 0]} color="#fbf8f0" shadow={false} /><Cyl r={0.012} h={0.3} pos={[0.2, 0.03, 0]} rot={[Math.PI / 2, 0, 0.6]} color="#1a1a2a" seg={6} /></group> : null}
      {/* key rack: hooks, keys only on `keys` hooks */}
      <group position={[0, 2.2, -3.08]}>
        <Box size={[2.6, 1.3, 0.06]} pos={[0, 0, 0]} map={planks("#5a3a26")} />
        {Array.from({ length: 12 }).map((_, i) => { const x = -1.05 + (i % 6) * 0.42, y = i < 6 ? 0.32 : -0.28;
          // `keys` = how many keys are still on the rack; the last one left hangs in the middle of the top row and swings at night
          const order = [2, 3, 1, 4, 0, 5, 8, 9, 7, 10, 6, 11], has = order.indexOf(i) < keys;
          const sw = has && era === "night" ? Math.sin(t * 3.2) * 0.3 : 0; return (
          <group key={i} position={[x, y, 0.05]}>
            <Box size={[0.2, 0.08, 0.015]} pos={[0, 0.14, 0.02]} color="#c9a24a" shadow={false} />
            <Cyl r={0.022} h={0.1} pos={[0, 0, 0.04]} rot={[Math.PI / 2, 0, 0]} color="#d9b25e" seg={6} />
            {has ? <group position={[0, 0, 0.07]} rotation={[0, 0, sw]}><Box size={[0.06, 0.24, 0.02]} pos={[0, -0.15, 0]} color="#e0bc62" /><Box size={[0.13, 0.16, 0.02]} pos={[0, -0.33, 0]} color="#9a2a24" /></group> : null}
          </group>); })}
      </group>
      {era === "hotel" || era === "sale" ? <Sign lines={["RECEPTION"]} pos={[0, 3.2, -3.05]} w={1.8} h={0.42} bg="#7a2a22" fg="#ffe9c0" /> : null}
      <pointLight position={[0, 3.2, 0.5]} intensity={lit ? 10 : 1.2} distance={10} color={lit ? "#ffc27a" : "#9fb4ff"} />
      {!lit ? <pointLight position={[0.2, 2.5, -1.7]} intensity={5} distance={4.5} color="#c8d4ff" /> : null}
      {children}
    </group>
  );
};

// ---------- the 2014 marker ----------
export const Marker: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Box size={[0.9, 1.1, 0.5]} pos={[0, 0.55, 0]} map={painted("#9a948a")} />
    <Box size={[1.5, 1.9, 0.12]} pos={[0, 1.9, 0.12]} rot={[-0.08, 0, 0]} color="#1f3a2a" />
    <Sign lines={["DOMINICAN HILL"]} pos={[0, 2.55, 0.22]} w={1.3} h={0.32} bg="#1f3a2a" fg="#e9d79a" />
    {Array.from({ length: 7 }).map((_, i) => <Box key={i} size={[i % 3 === 2 ? 0.8 : 1.15, 0.05, 0.02]} pos={[0, 2.25 - i * 0.16, 0.2]} color="#c9b87a" shadow={false} />)}
  </group>
);

// the channel opener ("Alam mo ba?"): the mascot on his own yellow, like the profile picture
export const Opener: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <mesh position={[0, 4, -4]}><planeGeometry args={[60, 30]} /><meshStandardMaterial color="#FFC93C" emissive="#FFC93C" emissiveIntensity={0.5} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#f5bd36" /></mesh>
    {children}
  </group>
);
