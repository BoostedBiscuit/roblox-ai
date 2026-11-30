// The page's profile picture: mascot A close-up, curious face, the magnifying glass making the raised-brow eye huge, on his yellow.
// Square 1080 x 1080; everything important sits inside the circle the apps crop to.
// Render: npx remotion still src/index.ts ProfilePic out/profile-picture.png
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { drawToon } from "../engine/draw";
import { MASCOT, MASCOT_BG } from "../channel/mascot";

export const ProfilePic: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const h = delayRender("profile picture");
    const g = ref.current!.getContext("2d")!, S = 1080, r = S / 2, cx = r, cy = r;
    const off = document.createElement("canvas"); off.width = 768; off.height = 1024;
    const info = drawToon(off.getContext("2d")!, MASCOT, { eyes: "curious", mouth: "o", t: 0.5 });
    const headR = 940 * 0.16, side = headR * 3.75, sx = 384 - side / 2, sy = info.headY - side * 0.5;
    g.fillStyle = MASCOT_BG; g.fillRect(0, 0, S, S);
    const glow = g.createRadialGradient(cx, cy * 0.9, 40, cx, cy, r * 1.1); glow.addColorStop(0, "rgba(255,255,255,0.35)"); glow.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = glow; g.fillRect(0, 0, S, S);
    g.drawImage(off, sx, sy, side, side, 0, 0, S, S);
    const k = S / side, map = (x: number, y: number) => [(x - sx) * k, (y - sy) * k];
    const [ex, ey] = map(384 + headR * 0.36, info.headY - headR * 0.05), lr = r * 0.34, z = 1.55;
    g.save(); g.beginPath(); g.arc(ex, ey, lr, 0, Math.PI * 2); g.clip();
    g.fillStyle = "#fbfaf6"; g.fillRect(ex - lr, ey - lr, 2 * lr, 2 * lr);
    g.translate(ex, ey); g.scale(z, z); g.translate(-ex, -ey); g.drawImage(off, sx, sy, side, side, 0, 0, S, S);
    g.restore();
    g.fillStyle = "rgba(190,225,255,0.16)"; g.beginPath(); g.arc(ex, ey, lr, 0, Math.PI * 2); g.fill();
    g.lineCap = "round";
    g.strokeStyle = "#161212"; g.lineWidth = 64; g.beginPath(); g.moveTo(ex + lr * 0.72, ey + lr * 0.72); g.lineTo(ex + lr * 1.95, ey + lr * 1.95); g.stroke();
    g.strokeStyle = "#8a5a2a"; g.lineWidth = 38; g.beginPath(); g.moveTo(ex + lr * 1.05, ey + lr * 1.05); g.lineTo(ex + lr * 1.95, ey + lr * 1.95); g.stroke();
    g.strokeStyle = "#161212"; g.lineWidth = 26; g.beginPath(); g.arc(ex, ey, lr, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 14; g.beginPath(); g.arc(ex, ey, lr * 0.74, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
    continueRender(h);
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1080} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
