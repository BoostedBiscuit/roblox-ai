// Mascot look sheet: three options for the channel's one character + how each looks as a round profile picture.
// Render: npx remotion still src/index.ts MascotSheet out/mascots.png
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { drawToon, ToonSpec, ToonPose } from "../engine/draw";

type Option = { key: string; name: string; note: string; bg: string; spec: ToonSpec; pose: Omit<ToonPose, "t"> };
export const MASCOTS: Option[] = [
  { key: "A", name: "Salakot", note: "Filipino at|first glance", bg: "#FFC93C",
    spec: { hat: "salakot", hatColor: "#d9b25e", band: "#8a5a2a", coat: "#2f6f8f", scarf: "#d8423a", hair: "#2a1e16" },
    pose: { armR: "point", eyes: "curious", mouth: "o" } },
  { key: "B", name: "Flashlight", note: "for mystery &|night stories", bg: "#2EC4B6",
    spec: { hat: "bucket", hatColor: "#5a6b3a", band: "#3a4526", coat: "#f2b52c", buttons: "#3a3f4a", hair: "#2a1e16" },
    pose: { armR: "point", prop: "flashlight", eyes: "curious", mouth: "o" } },
  { key: "C", name: "Question cap", note: "the \"?\" doubles|as the logo", bg: "#FF6B6B",
    spec: { hat: "cap", hatColor: "#d8423a", band: "#ffffff", coat: "#2b4a8a", vest: "#f2f0ea", hair: "#2a1e16" },
    pose: { armR: "shrug", prop: "magnifier", eyes: "curious", mouth: "o" } },
];

const fontReady = async () => {
  for (let i = 0; i < 200; i++) {
    if ([...(document.fonts as unknown as Iterable<FontFace>)].some((f) => f.family.replace(/"/g, "") === "Montserrat" && f.weight === "900" && f.status === "loaded")) return;
    await new Promise((r) => setTimeout(r, 50));
  }
};

export const MascotSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const h = delayRender("drawing the mascot sheet");
    (async () => {
      await fontReady();
      const g = ref.current!.getContext("2d")!, W = 1080;
      g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, W, 1920);
      g.fillStyle = "#161212"; g.textAlign = "center"; g.textBaseline = "alphabetic";
      g.font = "900 64px Montserrat"; g.fillText("Pick the mascot", W / 2, 120);
      g.font = "700 34px Montserrat"; g.fillStyle = "#555"; g.fillText("one character, every video · also the profile picture", W / 2, 172);
      const off = document.createElement("canvas"); off.width = 768; off.height = 1024; const o = off.getContext("2d")!;
      MASCOTS.forEach((m, i) => {
        const x0 = 20 + i * 350, cw = 340;
        // full body on its colour card
        g.save(); g.fillStyle = m.bg; g.beginPath(); g.roundRect(x0, 220, cw, 620, 36); g.fill(); g.clip();
        drawToon(o, m.spec, { ...m.pose, t: 0.5 });
        const reach = m.pose.armR === "point" ? 40 : 0;   // pointing arms reach far right: shift the figure left so the hand stays on the card
        g.drawImage(off, x0 + cw / 2 - 200 - reach, 290, 400, 533);
        g.restore();
        g.fillStyle = "#161212"; g.font = "900 64px Montserrat"; g.fillText(m.key, x0 + cw / 2, 915);
        g.font = "900 36px Montserrat"; g.fillText(m.name, x0 + cw / 2, 962);
        g.font = "600 25px Montserrat"; g.fillStyle = "#555"; m.note.split("|").forEach((ln, j) => g.fillText(ln, x0 + cw / 2, 1000 + j * 31));
        // profile picture: head close-up in a circle, magnifier over the raised-brow eye
        const r = 160, cx = x0 + cw / 2, cy = 1260;
        const info = drawToon(o, m.spec, { eyes: "curious", mouth: "o", t: 0.5 });
        const headR = 940 * 0.16, side = headR * 3.5, sx = 384 - side / 2, sy = info.headY - side * 0.52;
        g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
        g.fillStyle = m.bg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
        const k = (2 * r) / side, map = (x: number, y: number) => [cx - r + (x - sx) * k, cy - r + (y - sy) * k];
        g.drawImage(off, sx, sy, side, side, cx - r, cy - r, 2 * r, 2 * r);
        const [ex, ey] = map(384 + headR * 0.36, info.headY - headR * 0.05), lr = r * 0.36, z = 1.55;
        g.save(); g.beginPath(); g.arc(ex, ey, lr, 0, Math.PI * 2); g.clip();
        g.fillStyle = "#fbfaf6"; g.fillRect(ex - lr, ey - lr, 2 * lr, 2 * lr);
        g.translate(ex, ey); g.scale(z, z); g.translate(-ex, -ey); g.drawImage(off, sx, sy, side, side, cx - r, cy - r, 2 * r, 2 * r);
        g.restore();
        g.fillStyle = "rgba(190,225,255,0.18)"; g.beginPath(); g.arc(ex, ey, lr, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#161212"; g.lineCap = "round"; g.lineWidth = 22; g.beginPath(); g.moveTo(ex + lr * 0.72, ey + lr * 0.72); g.lineTo(ex + lr * 2.1, ey + lr * 2.1); g.stroke();
        g.strokeStyle = "#8a5a2a"; g.lineWidth = 12; g.beginPath(); g.moveTo(ex + lr * 1.05, ey + lr * 1.05); g.lineTo(ex + lr * 2.1, ey + lr * 2.1); g.stroke();
        g.strokeStyle = "#161212"; g.lineWidth = 9; g.beginPath(); g.arc(ex, ey, lr, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 5; g.beginPath(); g.arc(ex, ey, lr * 0.75, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
        g.restore();
        g.strokeStyle = "#161212"; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
        // the same circle at real profile-picture size
        g.save(); g.beginPath(); g.arc(cx, 1580, 44, 0, Math.PI * 2); g.clip(); g.drawImage(ref.current!, cx - r, cy - r, 2 * r, 2 * r, cx - 44, 1580 - 44, 88, 88); g.restore();
        g.lineWidth = 3; g.beginPath(); g.arc(cx, 1580, 44, 0, Math.PI * 2); g.stroke();
      });
      g.fillStyle = "#555"; g.font = "600 27px Montserrat";
      g.fillText("profile picture (round crop)", W / 2, 1470);
      g.fillText("at real size on a phone", W / 2, 1670);
      continueRender(h);
    })();
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
