// Cover (thumbnail): the jeepney up close on a Manila street (shot 33, "igalang n'yo ang jeep!") + the title, inside the safe zone
// (nothing in the bottom 20 % or the right 15 %). Render: npx remotion still src/index.ts JeepneyCover out/jeepney-cover.png
import React from "react";
import { AbsoluteFill, Freeze, useVideoConfig } from "remotion";
import { JeepneyShot, shotSpans } from "./Episode";

const ink = (u: number) => ({ WebkitTextStroke: `${u}px #0c0a10`, paintOrder: "stroke fill" as const, textShadow: `0 ${u * 0.6}px ${u * 1.2}px rgba(0,0,0,0.6)` });
export const JeepneyCover: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = shotSpans(fps).find((x) => x.id === 33)!;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Freeze frame={Math.max(0, s.nominal - 6)}><JeepneyShot id={33} /></Freeze>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,18,0.85) 0%, rgba(4,6,18,0.4) 34%, rgba(4,6,18,0) 50%, rgba(4,6,18,0) 70%, rgba(4,6,18,0.55) 100%)" }} />
      <div style={{ position: "absolute", top: 170, left: 70, right: 170, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, lineHeight: 1.0 }}>
        <div style={{ fontSize: 100, color: "#ffffff", ...ink(14) }}>SAAN GALING</div>
        <div style={{ fontSize: 112, color: "#ffc93c", ...ink(16) }}>ANG JEEP?</div>
        <div style={{ marginTop: 26, fontSize: 52, letterSpacing: 2, lineHeight: 1.2, color: "#ff5a4a", ...ink(8) }}>GALING 'YAN SA GIYERA!</div>
      </div>
    </AbsoluteFill>
  );
};

// option B: the apo laughing in the jeepney with her fare (shot 35, "Bayad po!") + the same title
export const JeepneyCover2: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = shotSpans(fps).find((x) => x.id === 35)!;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Freeze frame={Math.max(0, s.nominal - 6)}><JeepneyShot id={35} /></Freeze>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,18,0.85) 0%, rgba(4,6,18,0.4) 34%, rgba(4,6,18,0) 50%, rgba(4,6,18,0) 70%, rgba(4,6,18,0.55) 100%)" }} />
      <div style={{ position: "absolute", top: 1080, left: 70, right: 170, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, lineHeight: 1.0 }}>
        <div style={{ fontSize: 100, color: "#ffffff", ...ink(14) }}>SAAN GALING</div>
        <div style={{ fontSize: 112, color: "#ffc93c", ...ink(16) }}>ANG JEEP?</div>
        <div style={{ marginTop: 26, fontSize: 52, letterSpacing: 2, lineHeight: 1.2, color: "#ff5a4a", ...ink(8) }}>GALING 'YAN SA GIYERA!</div>
      </div>
    </AbsoluteFill>
  );
};
