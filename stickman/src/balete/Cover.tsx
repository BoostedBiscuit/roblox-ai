// Cover (thumbnail): the White Lady in the taxi's rearview mirror (end of shot 32) + the title, inside the safe zone
// (nothing in the bottom 20 % or the right 15 %). Render: npx remotion still src/index.ts BaleteCover out/balete-cover.png
import React from "react";
import { AbsoluteFill, Freeze, useVideoConfig } from "remotion";
import { BaleteShot, shotSpans } from "./Episode";

const ink = (u: number) => ({ WebkitTextStroke: `${u}px #0c0a10`, paintOrder: "stroke fill" as const, textShadow: `0 ${u * 0.6}px ${u * 1.2}px rgba(0,0,0,0.6)` });
export const BaleteCover: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = shotSpans(fps).find((x) => x.id === 32)!;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Freeze frame={Math.max(0, s.nominal - 6)}><BaleteShot id={32} /></Freeze>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,18,0.85) 0%, rgba(4,6,18,0.4) 34%, rgba(4,6,18,0) 50%, rgba(4,6,18,0) 70%, rgba(4,6,18,0.55) 100%)" }} />
      <div style={{ position: "absolute", top: 170, left: 70, right: 170, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, lineHeight: 1.0 }}>
        <div style={{ fontSize: 104, color: "#ffffff", ...ink(14) }}>SINO ANG</div>
        <div style={{ fontSize: 104, color: "#ffffff", ...ink(14) }}>NASA</div>
        <div style={{ fontSize: 118, color: "#ff3b30", ...ink(16) }}>BACKSEAT?</div>
        <div style={{ marginTop: 26, fontSize: 40, letterSpacing: 2, lineHeight: 1.25, color: "#f2e6c8", ...ink(7) }}>ANG WHITE LADY<br />NG BALETE DRIVE</div>
      </div>
    </AbsoluteFill>
  );
};
