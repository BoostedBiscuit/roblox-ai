// Cover (thumbnail): shot 2 (the mascot in front of the dark hotel) + the hook as a title, inside the safe zone
// (nothing in the bottom 20 % or the right 15 %). Render: npx remotion still src/index.ts DiplomatCover out/cover.png --frame=30
import React from "react";
import { AbsoluteFill } from "remotion";
import { DiplomatShot } from "./Episode";
import { MASCOT_BG } from "../channel/mascot";

const ink = (u: number) => ({ WebkitTextStroke: `${u}px #111014`, paintOrder: "stroke fill" as const, textShadow: `0 ${u * 0.6}px ${u}px rgba(0,0,0,0.5)` });
export const DiplomatCover: React.FC = () => (
  <AbsoluteFill>
    <DiplomatShot id={2} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,8,25,0.75) 0%, rgba(5,8,25,0.35) 38%, rgba(5,8,25,0) 55%)" }} />
    <div style={{ position: "absolute", top: 200, left: 60, right: 162, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900 }}>
      <div style={{ fontSize: 44, letterSpacing: 4, color: MASCOT_BG, ...ink(8) }}>DIPLOMAT HOTEL · BAGUIO</div>
      <div style={{ fontSize: 132, lineHeight: 1.0, color: "#ffffff", marginTop: 22, ...ink(16) }}>14 NA TAON<br />LANG NAGING<br /><span style={{ color: MASCOT_BG }}>HOTEL</span></div>
    </div>
  </AbsoluteFill>
);
