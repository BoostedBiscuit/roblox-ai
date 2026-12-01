// A sheet showing the character moves learned from the owner's reference (2026-12-01) on our own cast:
// 3/4 head turns, the purple rage fill + steam, teeth, lean, side-eye, crouch, suspenders + bandana. Render: npx remotion still src/index.ts StyleDemo out/style-demo.png --frame=20
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { drawToon, ToonSpec, ToonPose } from "../engine/draw";
import { C as J } from "../jeepney/cast";

const PANELS: { label: string; spec: ToonSpec; pose: Omit<ToonPose, "t"> }[] = [
  { label: "turn -0.7 (3/4 view)", spec: J.lolo, pose: { turn: -0.7, eyes: "dot", mouth: "frown", armR: "hold", prop: "crook", talk: true } },
  { label: "rage 0.5 (filling)", spec: J.lolo, pose: { rage: 0.5, eyes: "angry", mouth: "teeth", armR: "hold", prop: "crook" } },
  { label: "rage 1 + steam + teeth", spec: J.lolo, pose: { rage: 1, eyes: "angry", mouth: "teeth", armL: "hips", armR: "hold", prop: "crook" } },
  { label: "turn 0.7 + teeth grin", spec: J.apo, pose: { turn: 0.7, eyes: "happy", mouth: "teeth", armL: "wave" } },
  { label: "lean + side-eye", spec: J.apo, pose: { lean: -0.22, eyes: "half", look: 1, mouth: "flat", armL: "hips" } },
  { label: "crouch + suspenders + bandana", spec: { ...J.mek2, suspenders: "#c8322c", bandana: "#c8322c" }, pose: { crouch: true, eyes: "curious", mouth: "o", armR: "point", turn: 0.4 } },
];
export const StyleDemo: React.FC = () => {
  const frame = useCurrentFrame(), { fps, width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!, off = document.createElement("canvas"); off.width = 768; off.height = 1024;
    g.fillStyle = "#f2ead8"; g.fillRect(0, 0, width, height);
    const pw = width / PANELS.length;
    PANELS.forEach((P, i) => {
      drawToon(off.getContext("2d")!, P.spec, { ...P.pose, t: frame / fps + i * 0.7 });
      g.drawImage(off, i * pw + (pw - 300) / 2, 120, 300, 400);
      g.fillStyle = "#1a1a1a"; g.font = "700 22px Arial"; g.textAlign = "center"; g.fillText(P.label, i * pw + pw / 2, 560);
    });
  }, [frame, fps, width, height]);
  return <AbsoluteFill><canvas ref={ref} width={width} height={height} /></AbsoluteFill>;
};
