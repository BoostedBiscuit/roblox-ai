// Cast lineup (check the drawings): npx remotion still src/index.ts DiplomatCast out/cast.png
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { drawToon, ToonPose } from "../engine/draw";
import { MASCOT } from "../channel/mascot";
import { C } from "./cast";
const POSES: Record<string, Partial<ToonPose>> = { tony: { back: true }, soldier: {}, mom: { eyes: "sad" }, kid: { eyes: "wide", mouth: "o", fx: "sweat" }, bellhop: { mouth: "grin" }, guestM: { fx: "!" , eyes: "wide", mouth: "o" }, worker: { fx: "steam", eyes: "angry", mouth: "frown" }, tourist: { fx: "?", eyes: "curious", mouth: "o" } };
export const DiplomatCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const h = delayRender("cast");
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#cfd6e6"; g.fillRect(0, 0, 1920, 1080);
    const off = document.createElement("canvas"); off.width = 768; off.height = 1024; const o = off.getContext("2d")!;
    const all = [["mascot", MASCOT], ...Object.entries(C)] as const;
    all.forEach(([k, spec], i) => {
      const x = (i % 10) * 192, y = Math.floor(i / 10) * 540;
      drawToon(o, spec, { t: 0.5, ...(POSES[k] ?? {}) } as ToonPose);
      g.drawImage(off, x - 10, y + 20, 212, 283 * 1.65);
      g.fillStyle = "#161212"; g.font = "700 22px Montserrat"; g.textAlign = "center"; g.fillText(k, x + 96, y + 530);
    });
    continueRender(h);
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={1080} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
