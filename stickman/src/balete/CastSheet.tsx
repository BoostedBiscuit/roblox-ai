// Cast lineup: npx remotion still src/index.ts BaleteCast out/balete-cast.png
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { drawToon, ToonPose } from "../engine/draw";
import { C, POSE } from "./cast";
const EXTRA: Record<string, Partial<ToonPose>> = { captain: { eyes: "wide", mouth: "o", fx: "sweat" }, reporter: { armR: "hold", prop: "notebook", mouth: "grin" }, friend: { eyes: "sad", mouth: "frown" }, driver: { eyes: "wide", mouth: "wavy", fx: "sweat" }, man50: { fx: "!", eyes: "wide", mouth: "o" }, woman50: { talk: true }, newsboy: { armR: "hold", prop: "newspaper", paper: "BALITA" } };
export const BaleteCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const h = delayRender("cast");
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#1e2440"; g.fillRect(0, 0, 1920, 1080);
    const off = document.createElement("canvas"); off.width = 768; off.height = 1024; const o = off.getContext("2d")!;
    // the lolo big, like the owner's drawing, then everyone else
    drawToon(o, C.lolo, { t: 0.5, ...POSE.lolo, fx: "vein" } as ToonPose); g.drawImage(off, 20, 40, 480, 640);
    drawToon(o, C.lolo, { t: 0.5, ...POSE.lolo, fx: "cough" } as ToonPose); g.drawImage(off, 20, 560, 330, 440);
    const rest = Object.keys(C).filter((k) => k !== "lolo");
    rest.forEach((k, i) => { const x = 470 + (i % 5) * 290, y = Math.floor(i / 5) * 520; drawToon(o, C[k], { t: 0.5, ...(POSE[k] ?? {}), ...(EXTRA[k] ?? {}) } as ToonPose); g.drawImage(off, x, y + 10, 300, 400);
      g.fillStyle = "#e9e4d8"; g.font = "700 26px Montserrat"; g.textAlign = "center"; g.fillText(k, x + 150, y + 450); });
    continueRender(h);
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={1080} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
