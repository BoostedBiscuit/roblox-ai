// Cover (thumbnail): the golden city over the Samar night (end of shot 2) + the title, inside the safe zone
// (nothing in the bottom 20 % or the right 15 %). Render: npx remotion still src/index.ts BiringanCover out/biringan-cover.png
import React from "react";
import { AbsoluteFill, Freeze, useVideoConfig } from "remotion";
import { BiringanShot, shotSpans } from "./Episode";

const ink = (u: number) => ({ WebkitTextStroke: `${u}px #0c0a10`, paintOrder: "stroke fill" as const, textShadow: `0 ${u * 0.6}px ${u * 1.2}px rgba(0,0,0,0.6)` });
export const BiringanCover: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = shotSpans(fps).find((x) => x.id === 2)!;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Freeze frame={Math.max(0, s.nominal - 6)}><BiringanShot id={2} /></Freeze>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,18,0.85) 0%, rgba(4,6,18,0.4) 34%, rgba(4,6,18,0) 50%, rgba(4,6,18,0) 70%, rgba(4,6,18,0.55) 100%)" }} />
      <div style={{ position: "absolute", top: 170, left: 70, right: 170, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, lineHeight: 1.0 }}>
        <div style={{ fontSize: 100, color: "#ffffff", ...ink(14) }}>ANG LUNGSOD</div>
        <div style={{ fontSize: 100, color: "#ffffff", ...ink(14) }}>NA WALA</div>
        <div style={{ fontSize: 116, color: "#ffc93c", ...ink(16) }}>SA MAPA</div>
        <div style={{ marginTop: 26, fontSize: 44, letterSpacing: 2, lineHeight: 1.25, color: "#f2e6c8", ...ink(7) }}>BIRINGAN, SAMAR</div>
      </div>
    </AbsoluteFill>
  );
};
