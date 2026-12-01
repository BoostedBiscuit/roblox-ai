// 2D cartoon people drawn in code (the measured style: round white head ~1/3 of the height, small hat,
// dot eyes + thick brows, bean-shaped coat, thin black stick limbs, round white hands, ink outline everywhere).
// Drawn fresh every frame, so walking, blinking, talking and props are just numbers.

export type Hat = "none" | "top" | "bowler" | "flatcap" | "stripecap" | "cabbie" | "boater" | "helmet" | "salakot" | "bucket" | "cap" | "hood" | "veil" | "pillbox" | "fedora";
export type Eyes = "dot" | "wide" | "closed" | "half" | "angry" | "happy" | "sad" | "curious";
export type Mouth = "smile" | "flat" | "open" | "frown" | "o" | "grin" | "wavy" | "teeth"; // teeth = gritted / grinning teeth
export type Arm = "down" | "hips" | "wave" | "point" | "hold" | "up" | "cross" | "shrug" | "drink" | "warm" | "shush"; // shush = hand over the mouth
export type Prop = "none" | "newspaper" | "mug" | "teacup" | "sandwich" | "coin" | "cane" | "whip" | "plate" | "flashlight" | "magnifier" | "bundle" | "plank" | "book" | "suitcase" | "notebook" | "crook" | "phone"; // phone = held up, screen glowing (filming)

export type ToonSpec = {
  hat: Hat; hatColor?: string; band?: string;
  coat: string; vest?: string; scarf?: string; buttons?: string;
  hair?: string; moustache?: boolean; whiskers?: boolean; beard?: boolean; glasses?: boolean;
  height?: number; // 0.6 (child) .. 1.0
  robe?: boolean; // long robe to the feet (friars), rope belt
  dress?: string; // skirt colour below the coat
  longHair?: string; // hair falling behind the head to the shoulders
  silhouette?: boolean | string; // the whole figure one dark colour, faceless (soldiers, looters)
  ghost?: boolean; // pale, see-through-looking blue
  old?: boolean; // wrinkles, a nose line, cheek lines
  bushyBrows?: string; // thick brows in this colour (grumpy old man)
  wisps?: string; // three thin hair wisps on a bald head
  moustacheColor?: string; // moustache colour (default: hair)
  hairFace?: string; // long hair hanging over the whole face (the White Lady)
  wide?: number; // body width factor
  nose?: boolean; // a small nose line (for close-ups)
  philtrum?: boolean; // the groove between nose and lip (two short lines); engkanto have none
  glow?: string; // a soft colour wash over the whole figure (enchanted beings), e.g. "rgba(255,214,120,0.22)"
  suspenders?: string; // two straps over the coat
  bandana?: string; // a knotted neckerchief with white dots
};
export type ToonPose = {
  t: number; // seconds (drives blink, idle, walk)
  walk?: number; // 0 = stand, 1 = walk cycle speed
  eyes?: Eyes; mouth?: Mouth; talk?: boolean;
  armL?: Arm; armR?: Arm; prop?: Prop; propHand?: "L" | "R";
  look?: number; // -1 .. 1 pupils left/right
  shiver?: boolean; sit?: boolean;
  paper?: string; // newspaper title (default THE GLOBE)
  back?: boolean; // seen from behind: no face, hair over the back of the head
  fx?: "sweat" | "!" | "?" | "steam" | "vein" | "cough"; // acting marks around the head (vein = red anger mark, cough = puffs)
  // 2026-12-01, learned from the owner's reference ("Why Perfect Railroads Don't Work"): techniques only, our own characters
  turn?: number; // -1 .. 1: the face slides across the round head (3/4 view), hair shows on the far side
  rage?: number; // 0 .. 1: the face fills with purple from the chin up; above 0.6, steam puffs pulse on both sides
  lean?: number; // radians: the whole figure leans (around the feet); talking adds a small sway
  crouch?: boolean; // knees bent, feet on the ground (inspecting something low)
};

const INK = "#161212";
const LW = 9;

const darker = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`;
};

function hand(g: CanvasRenderingContext2D, x: number, y: number, r = 15) {
  g.fillStyle = "#fbfaf6"; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
}

function limb(g: CanvasRenderingContext2D, pts: number[][], w = LW) {
  g.strokeStyle = INK; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  else for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.stroke();
}

function drawProp(g: CanvasRenderingContext2D, p: Prop, x: number, y: number, t: number, side = 1, paper = "THE GLOBE") {
  if (p === "newspaper") x += side < 0 ? 0 : -124;
  g.lineWidth = 6; g.strokeStyle = INK;
  if (p === "newspaper") {
    g.save(); g.translate(x + 62, y - 10); g.rotate(-0.08);
    g.fillStyle = "#efe8d6"; g.fillRect(-70, -95, 140, 170); g.strokeRect(-70, -95, 140, 170);
    g.fillStyle = INK; g.font = "900 22px Georgia"; g.textAlign = "center"; g.fillText(paper, 0, -62);
    g.fillRect(-55, -50, 110, 4);
    for (let i = 0; i < 7; i++) { g.fillStyle = "rgba(20,20,20,0.55)"; g.fillRect(-55, -36 + i * 14, i % 3 === 2 ? 70 : 110, 6); }
    g.restore();
  } else if (p === "mug") {
    g.fillStyle = "#d9c89a"; g.beginPath(); g.roundRect(x - 22, y - 50, 44, 58, 6); g.fill(); g.stroke();
    g.fillStyle = "#fff8e6"; g.beginPath(); g.ellipse(x, y - 52, 26, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(x + 26, y - 22, 14, -1.2, 1.2); g.stroke();
  } else if (p === "teacup") {
    g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(x - 26, y - 34); g.quadraticCurveTo(x - 24, y + 4, x, y + 4); g.quadraticCurveTo(x + 24, y + 4, x + 26, y - 34); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(x, y + 8, 36, 8, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    for (let i = 0; i < 2; i++) { // steam
      g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 5;
      g.beginPath(); const sx = x - 8 + i * 16; g.moveTo(sx, y - 44);
      g.bezierCurveTo(sx - 12, y - 64 - Math.sin(t * 3 + i) * 6, sx + 12, y - 80, sx, y - 100); g.stroke();
    }
  } else if (p === "sandwich") {
    g.fillStyle = "#e9c27a"; g.beginPath(); g.moveTo(x - 40, y + 10); g.lineTo(x + 40, y + 10); g.lineTo(x, y - 40); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#7cb24a"; g.fillRect(x - 30, y - 2, 60, 7);
    g.fillStyle = "#d65a4a"; g.fillRect(x - 24, y + 4, 48, 5);
  } else if (p === "coin") {
    g.fillStyle = "#f2c64b"; g.beginPath(); g.arc(x, y - 12, 18, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (p === "cane") {
    limb(g, [[x, y], [x + 6, y + 260]], 10);
  } else if (p === "whip") {
    limb(g, [[x, y], [x + 30, y - 160]], 6);
    limb(g, [[x + 30, y - 160], [x + 100 + Math.sin(t * 4) * 20, y - 200], [x + 150, y - 140]], 3);
  } else if (p === "flashlight") {   // pointing up and out, with a soft beam
    g.save(); g.translate(x, y); g.rotate(side * 0.9 - 0.15);
    const beam = g.createLinearGradient(0, -40, 0, -330);
    beam.addColorStop(0, "rgba(255,244,190,0.55)"); beam.addColorStop(1, "rgba(255,244,190,0)");
    g.fillStyle = beam; g.beginPath(); g.moveTo(-16, -44); g.lineTo(-95, -330); g.lineTo(95, -330); g.lineTo(16, -44); g.closePath(); g.fill();
    g.fillStyle = "#3a3f4a"; g.beginPath(); g.roundRect(-11, -20, 22, 62, 6); g.fill(); g.stroke();
    g.fillStyle = "#c9ccd4"; g.beginPath(); g.moveTo(-12, -18); g.lineTo(-19, -46); g.lineTo(19, -46); g.lineTo(12, -18); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#fff6c8"; g.beginPath(); g.ellipse(0, -46, 19, 6, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
  } else if (p === "magnifier") {   // magnifying glass held up beside the head
    g.save(); g.translate(x, y);
    limb(g, [[0, 0], [side * -14, -70]], 12);
    g.fillStyle = "rgba(190,225,255,0.35)"; g.lineWidth = 10;
    g.beginPath(); g.arc(side * -24, -120, 48, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 6; g.beginPath(); g.arc(side * -24, -120, 34, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
    g.restore();
  } else if (p === "bundle") {   // cloth bundle with a knot on top
    g.fillStyle = "#c8a86a"; g.beginPath(); g.ellipse(x, y + 8, 62, 50, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#a8885a"; g.beginPath(); g.ellipse(x - 6, y - 40, 22, 14, -0.4, 0, Math.PI * 2); g.ellipse(x + 16, y - 42, 18, 12, 0.5, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 40, y - 10); g.quadraticCurveTo(x, y + 20, x + 44, y - 6); g.stroke();
  } else if (p === "plank") {   // a long plank carried across the body
    g.save(); g.translate(x, y); g.rotate(-0.35 * side); g.fillStyle = "#c89a5a"; g.fillRect(-190, -16, 380, 32); g.strokeRect(-190, -16, 380, 32);
    g.strokeStyle = "rgba(90,50,20,0.5)"; g.lineWidth = 3; for (let i = -150; i < 190; i += 70) { g.beginPath(); g.moveTo(i, -8); g.lineTo(i + 40, 6); g.stroke(); } g.restore();
  } else if (p === "book") {
    g.fillStyle = "#7a2a24"; g.beginPath(); g.roundRect(x - 44, y - 58, 88, 62, 6); g.fill(); g.stroke();
    g.fillStyle = "#f4efe2"; g.fillRect(x - 38, y - 52, 36, 50); g.fillRect(x + 2, y - 52, 36, 50); g.strokeRect(x - 38, y - 52, 76, 50);
  } else if (p === "suitcase") {
    g.fillStyle = "#8a5a3a"; g.beginPath(); g.roundRect(x - 50, y + 4, 100, 74, 8); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - 16, y + 4); g.lineTo(x - 16, y - 10); g.lineTo(x + 16, y - 10); g.lineTo(x + 16, y + 4); g.stroke();
    g.fillStyle = "#d9b25e"; g.fillRect(x - 46, y + 30, 92, 8);
  } else if (p === "notebook") {
    g.fillStyle = "#f4efe2"; g.beginPath(); g.roundRect(x - 34, y - 70, 68, 84, 5); g.fill(); g.stroke();
    g.strokeStyle = "rgba(60,60,90,0.6)"; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x - 24, y - 50 + i * 13); g.lineTo(x + 24, y - 50 + i * 13); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = "#c9a24a"; g.save(); g.translate(x + 40, y - 40); g.rotate(0.5); g.fillRect(-5, -40, 10, 70); g.strokeRect(-5, -40, 10, 70); g.restore();
  } else if (p === "crook") {   // walking cane with a hooked handle, held in the hand, resting on the ground
    g.lineCap = "round";
    limb(g, [[x, y - 40], [x + 6, y + 280]], 20); g.strokeStyle = "#8a5a2a"; g.lineWidth = 11; g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + 6, y + 280); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 20; g.beginPath(); g.moveTo(x, y - 40); g.bezierCurveTo(x, y - 110, x + 70, y - 110, x + 70, y - 50); g.stroke();
    g.strokeStyle = "#8a5a2a"; g.lineWidth = 11; g.beginPath(); g.moveTo(x, y - 40); g.bezierCurveTo(x, y - 110, x + 70, y - 110, x + 70, y - 50); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 6;
  } else if (p === "phone") {   // a phone held up (filming): dark body, glowing screen, small lens dot
    g.fillStyle = "#1a1a22"; g.beginPath(); g.roundRect(x - 26, y - 92, 52, 96, 9); g.fill(); g.stroke();
    g.fillStyle = "#9fdcff"; g.beginPath(); g.roundRect(x - 19, y - 84, 38, 78, 4); g.fill();
    g.fillStyle = "#ffd36a"; g.fillRect(x - 15, y - 56, 30, 10); g.fillRect(x - 10, y - 66, 6, 10); g.fillRect(x + 3, y - 72, 7, 16);
  } else if (p === "plate") {
    g.fillStyle = "#f4f1ea"; g.beginPath(); g.ellipse(x, y - 4, 48, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#c98b4a"; g.beginPath(); g.ellipse(x - 8, y - 14, 22, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }
}

// Draws one character into a 768 x 1024 canvas (room for pointing arms); feet stand on y = 1000.
export function drawToon(g: CanvasRenderingContext2D, s: ToonSpec, p: ToonPose) {
  g.clearRect(0, 0, 768, 1024);
  g.save();
  { const sway = p.talk ? Math.sin(p.t * 4.3) * 0.025 : 0, a = (p.lean ?? 0) + sway; if (a) { g.translate(384, 1000); g.rotate(a); g.translate(-384, -1000); } }
  const H = 940 * (s.height ?? 1), cx = 384, ground = 1000;
  const W = s.wide ?? 1;
  const walk = p.walk ?? 0, ph = p.t * 7.5 * (walk || 1);
  const bob = walk ? Math.abs(Math.sin(ph)) * 10 : Math.sin(p.t * 2.2) * 3;
  const shiverX = p.shiver ? Math.sin(p.t * 60) * 3 : 0;
  const sit = !!p.sit;

  const headR = H * 0.16;
  const turn = Math.max(-1, Math.min(1, p.turn ?? 0)), fo = turn * headR * 0.42;   // 3/4 view: features slide this far
  const legLen = sit ? H * 0.2 : p.crouch ? H * 0.2 : H * 0.34;
  const hipY = ground - legLen - bob * 0.3;
  const torsoH = H * 0.3, torsoW = H * 0.22 * W;
  const torsoTop = hipY - torsoH + 12;
  const neckY = torsoTop + 6;
  const headY = torsoTop - headR * 0.82 - bob * 0.2;
  const hx = cx + shiverX;

  // ---- legs ----
  const legSpread = torsoW * 0.22;
  if (s.robe) { for (const side of [-1, 1]) { const sw = walk ? Math.sin(ph + (side > 0 ? Math.PI : 0)) * 18 : 0; g.fillStyle = INK; g.beginPath(); g.ellipse(cx + side * legSpread + sw + 12, ground - 6, 25, 11, 0, 0, Math.PI * 2); g.fill(); } }
  else for (const side of [-1, 1]) {
    const sw = walk ? Math.sin(ph + (side > 0 ? Math.PI : 0)) : 0;
    const fx = cx + side * legSpread + sw * 46, fy = ground - (walk ? Math.max(0, Math.cos(ph + (side > 0 ? Math.PI : 0))) * 18 : 0);
    if (p.crouch && !sit) {   // knees bent outward, feet flat on the ground
      const kx = cx + side * (legSpread + 70), ky = hipY + (ground - hipY) * 0.35;
      limb(g, [[cx + side * legSpread, hipY - 4], [kx, ky], [cx + side * (legSpread + 26), ground - 6]]);
      g.fillStyle = INK; g.beginPath(); g.ellipse(cx + side * (legSpread + 26) + 12, ground - 6, 25, 11, 0, 0, Math.PI * 2); g.fill();
    } else if (sit) {
      const kx = cx + side * legSpread + 60, ky = hipY + 6;
      limb(g, [[cx + side * legSpread, hipY - 4], [kx, ky], [kx + 6, ground - 6]]);
      g.fillStyle = INK; g.beginPath(); g.ellipse(kx + 22, ground - 4, 24, 11, 0, 0, Math.PI * 2); g.fill();
    } else {
      limb(g, [[cx + side * legSpread, hipY - 4], [(cx + side * legSpread + fx) / 2 + sw * 8, (hipY + fy) / 2], [fx, fy - 6]]);
      g.fillStyle = INK; g.beginPath(); g.ellipse(fx + 12, fy - 6, 25, 11, 0, 0, Math.PI * 2); g.fill();
    }
  }

  // ---- arms (behind/around the body): shoulder points ----
  const shY = torsoTop + torsoH * 0.18;
  const arm = (side: -1 | 1, a: Arm) => {
    const sx = hx + side * torsoW * 0.42, sy = shY;
    const swing = walk ? Math.sin(ph + (side < 0 ? 0 : Math.PI)) * 40 : Math.sin(p.t * 2.2 + side) * 4;
    let ex: number, ey: number, hx2: number, hy: number;
    const L = H * 0.27;
    switch (a) {
      case "hips": ex = sx + side * 62; ey = sy + L * 0.45; hx2 = sx + side * 18; hy = sy + L * 0.8; break;
      case "wave": { const w = Math.sin(p.t * 9) * 18; ex = sx + side * 84; ey = sy - 24; hx2 = sx + side * 112 + w; hy = sy - L * 0.85; break; }
      case "point": ex = sx + side * L * 0.5; ey = sy - 6; hx2 = sx + side * L * 0.95; hy = sy - 30; break;
      case "hold": ex = sx + side * 52; ey = sy + L * 0.55; hx2 = sx + side * 16 + side * -60; hy = sy + L * 0.42; break;
      case "up": ex = sx + side * 78; ey = sy - L * 0.45; hx2 = sx + side * 104; hy = sy - L * 0.98; break;
      case "cross": ex = sx + side * 40; ey = sy + L * 0.45; hx2 = cx - side * torsoW * 0.15; hy = sy + L * 0.35; break;
      case "shrug": ex = sx + side * 66; ey = sy + L * 0.2; hx2 = sx + side * 100; hy = sy - 10; break;
      case "drink": ex = sx + side * 60; ey = sy + L * 0.4; hx2 = hx + side * headR * 0.55; hy = headY + headR * 0.75; break;
      case "warm": ex = sx + side * 46; ey = sy + L * 0.5; hx2 = cx + side * 18; hy = sy + L * 0.25; break;
      case "shush": ex = sx + side * 58; ey = sy + L * 0.42; hx2 = hx + side * 6; hy = headY + headR * 0.78; break;
      default: ex = sx + side * 18 + swing * 0.3; ey = sy + L * 0.5; hx2 = sx + side * 14 + swing; hy = sy + L;
    }
    return { sx, sy, ex, ey, hx: hx2, hy };
  };
  const aL = arm(-1, p.armL ?? "down"), aR = arm(1, p.armR ?? "down");
  const front = (a: Arm) => ["hold", "cross", "drink", "warm", "shush"].includes(a);
  const drawArm = (A: ReturnType<typeof arm>) => { limb(g, [[A.sx, A.sy], [A.ex, A.ey], [A.hx, A.hy]]); };
  if (!front(p.armL ?? "down")) { drawArm(aL); hand(g, aL.hx, aL.hy); }
  if (!front(p.armR ?? "down")) { drawArm(aR); hand(g, aR.hx, aR.hy); }

  // ---- body (bean coat) ----
  g.lineWidth = LW; g.strokeStyle = INK;
  const bx = hx - torsoW / 2;
  const grd = g.createLinearGradient(bx, 0, bx + torsoW, 0);
  grd.addColorStop(0, s.coat); grd.addColorStop(0.7, s.coat); grd.addColorStop(1, darker(s.coat, 0.72));
  g.fillStyle = grd;
  if (s.robe) {
    g.beginPath(); g.moveTo(bx + torsoW * 0.12, torsoTop + torsoW * 0.1); g.quadraticCurveTo(hx, torsoTop - 14, bx + torsoW * 0.88, torsoTop + torsoW * 0.1);
    g.lineTo(hx + torsoW * 0.72, ground - 8); g.quadraticCurveTo(hx, ground + 4, hx - torsoW * 0.72, ground - 8); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#c9b27a"; g.lineWidth = 7; g.beginPath(); g.moveTo(hx - torsoW * 0.5, hipY - 10); g.lineTo(hx + torsoW * 0.5, hipY - 10); g.moveTo(hx + 10, hipY - 10); g.lineTo(hx + 18, hipY + 80); g.stroke();
    g.strokeStyle = INK; g.lineWidth = LW;
  } else { g.beginPath(); g.roundRect(bx, torsoTop, torsoW, torsoH + 18, [torsoW * 0.42, torsoW * 0.42, torsoW * 0.3, torsoW * 0.3]); g.fill(); g.stroke(); }
  if (s.dress) {
    g.fillStyle = s.dress; g.beginPath(); g.moveTo(bx + 6, hipY - 24); g.lineTo(bx + torsoW - 6, hipY - 24); g.lineTo(hx + torsoW * 0.78, hipY + legLen * 0.55); g.quadraticCurveTo(hx, hipY + legLen * 0.62, hx - torsoW * 0.78, hipY + legLen * 0.55); g.closePath(); g.fill(); g.stroke();
  }
  if (s.vest) {
    g.fillStyle = s.vest;
    g.beginPath(); g.moveTo(hx - torsoW * 0.2, torsoTop + 8); g.lineTo(hx, torsoTop + torsoH * 0.55); g.lineTo(hx + torsoW * 0.2, torsoTop + 8);
    g.lineTo(hx + torsoW * 0.16, torsoTop + torsoH + 10); g.lineTo(hx - torsoW * 0.16, torsoTop + torsoH + 10); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke();
  }
  // lapels
  g.lineWidth = 5; g.strokeStyle = INK;
  if (!s.robe && !p.back) {
  g.beginPath(); g.moveTo(hx - torsoW * 0.22, torsoTop + 10); g.lineTo(hx - 4, torsoTop + torsoH * 0.5); g.moveTo(hx + torsoW * 0.22, torsoTop + 10); g.lineTo(hx + 4, torsoTop + torsoH * 0.5); g.stroke();
  // buttons
  g.fillStyle = s.buttons ?? "#e9c35a";
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(hx + 2, torsoTop + torsoH * (0.58 + i * 0.13), 7, 0, Math.PI * 2); g.fill(); g.lineWidth = 3; g.stroke(); }
  }
  if (s.suspenders && !p.back) { g.strokeStyle = s.suspenders; g.lineWidth = 10; g.lineCap = "round"; for (const side of [-1, 1]) { g.beginPath(); g.moveTo(hx + side * torsoW * 0.3, torsoTop + 10); g.lineTo(hx + side * torsoW * 0.22, torsoTop + torsoH + 12); g.stroke(); } g.strokeStyle = INK; }
  if (s.bandana && !p.back) { g.fillStyle = s.bandana; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(hx - torsoW * 0.32, neckY + 2); g.lineTo(hx + torsoW * 0.32, neckY + 2); g.lineTo(hx, neckY + torsoH * 0.32); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#fbfaf6"; for (const [dx, dy] of [[-20, 14], [0, 30], [18, 12], [-6, 52], [8, 72]]) { g.beginPath(); g.arc(hx + dx, neckY + dy, 4, 0, Math.PI * 2); g.fill(); } }
  if (s.scarf) {
    g.fillStyle = s.scarf; g.lineWidth = 5;
    g.beginPath(); g.ellipse(hx, neckY + 6, torsoW * 0.3, 18, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(hx + 8, neckY + 8, 26, 70, 8); g.fill(); g.stroke();
  }

  if (front(p.armL ?? "down")) { drawArm(aL); }
  if (front(p.armR ?? "down")) { drawArm(aR); }

  // ---- head ----
  if (s.longHair) {   // hair behind the head + a lock on each side down to the shoulders (never under the chin)
    g.fillStyle = s.longHair; g.strokeStyle = INK; g.lineWidth = 6;
    g.save(); g.beginPath(); g.rect(hx - headR * 1.4, headY - headR * 1.4, headR * 2.8, headR * 2.25); g.clip();
    g.beginPath(); g.ellipse(hx, headY + headR * 0.08, headR * 1.15, headR * 1.12, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
    for (const side of [-1, 1]) { g.beginPath(); g.roundRect(side > 0 ? hx + headR * 0.72 : hx - headR * 1.14, headY - headR * 0.1, headR * 0.42, headR * 1.45, headR * 0.2); g.fill(); g.stroke(); }
  }
  if (s.hat === "hood" || s.hat === "veil") { g.fillStyle = s.hat === "veil" ? "#1d1b24" : (s.hatColor ?? s.coat); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(hx, headY + headR * 0.05, headR * 1.24, headR * 1.22, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  g.fillStyle = "#fbfaf6"; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.ellipse(hx, headY, headR * 1.04, headR, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // soft cheek shade
  const sh = g.createRadialGradient(hx - headR * 0.3, headY - headR * 0.4, headR * 0.2, hx, headY, headR * 1.05);
  sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(120,110,150,0.22)");
  g.fillStyle = sh; g.beginPath(); g.ellipse(hx, headY, headR * 0.98, headR * 0.94, 0, 0, Math.PI * 2); g.fill();

  // rage: the face fills with purple from the chin up
  if ((p.rage ?? 0) > 0 && !p.back) { const lv = Math.min(1, p.rage!), yTop = headY + headR - 2 * headR * lv;
    g.save(); g.beginPath(); g.ellipse(hx, headY, headR * 1.04 - 4, headR - 4, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = "#8a3ac8"; g.fillRect(hx - headR * 1.2, yTop, headR * 2.4, headR * 2.4); g.restore();
    g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(hx, headY, headR * 1.04, headR, 0, 0, Math.PI * 2); g.stroke(); }
  // 3/4 view: the far side of the head shows hair
  if (turn && s.hair && !p.back) { g.save(); g.beginPath(); g.ellipse(hx, headY, headR * 1.04, headR, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = s.hair; const sx = hx - Math.sign(turn) * headR * (1.05 - 0.25 * Math.abs(turn)); g.beginPath(); g.ellipse(sx, headY - headR * 0.15, headR * 0.32 * Math.abs(turn) + 6, headR * 0.7, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(hx, headY, headR * 1.04, headR, 0, 0, Math.PI * 2); g.stroke(); }
  // old man: hair wisps on the bald head, forehead wrinkles, cheek lines, nose line
  if (s.wisps) { g.strokeStyle = s.wisps; g.lineWidth = 10; g.lineCap = "round"; for (const k of [-1, 0, 1]) { g.beginPath(); const bx0 = hx + k * headR * 0.28, by0 = headY - headR * 0.98; g.moveTo(bx0, by0); g.bezierCurveTo(bx0 - 18, by0 - 40, bx0 + 4, by0 - 70, bx0 + 26 + k * 4, by0 - 72); g.stroke(); } }
  if (s.old) { g.strokeStyle = "#5a5a5a"; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath(); g.moveTo(hx - headR * 0.55, headY - headR * 0.62); g.quadraticCurveTo(hx, headY - headR * 0.72, hx + headR * 0.55, headY - headR * 0.62); g.stroke();
    g.beginPath(); g.moveTo(hx - headR * 0.38, headY - headR * 0.5); g.quadraticCurveTo(hx, headY - headR * 0.57, hx + headR * 0.38, headY - headR * 0.5); g.stroke();
    g.strokeStyle = "#8a8a8a"; g.lineWidth = 5; for (const side of [-1, 1]) { g.beginPath(); g.moveTo(hx + side * headR * 0.72, headY + headR * 0.15); g.quadraticCurveTo(hx + side * headR * 0.8, headY + headR * 0.3, hx + side * headR * 0.72, headY + headR * 0.45); g.stroke(); }
    if (!p.back) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(hx + fo - 4, headY + headR * 0.02); g.quadraticCurveTo(hx + fo + 22, headY + headR * 0.16, hx + fo + 2, headY + headR * 0.3); g.stroke(); } }
  // hair tufts at the sides
  if (s.hair) {
    g.fillStyle = s.hair; g.lineWidth = 5;
    for (const side of [-1, 1]) {
      g.beginPath(); g.moveTo(hx + side * headR * 0.98, headY - headR * 0.35);
      g.quadraticCurveTo(hx + side * headR * 1.15, headY + headR * 0.1, hx + side * headR * 0.86, headY + headR * 0.35);
      g.quadraticCurveTo(hx + side * headR * 0.7, headY - headR * 0.1, hx + side * headR * 0.98, headY - headR * 0.35); g.fill(); g.stroke();
    }
  }
  if (s.whiskers) {
    g.fillStyle = "#e8e3da"; g.lineWidth = 5;
    for (const side of [-1, 1]) {
      g.beginPath(); g.moveTo(hx + side * headR * 0.95, headY - headR * 0.2);
      g.quadraticCurveTo(hx + side * headR * 1.25, headY + headR * 0.55, hx + side * headR * 0.45, headY + headR * 0.8);
      g.quadraticCurveTo(hx + side * headR * 0.75, headY + headR * 0.2, hx + side * headR * 0.95, headY - headR * 0.2); g.fill(); g.stroke();
    }
  }

  // ---- face (or the back of the head) ----
  if (p.back) { g.save(); g.beginPath(); g.ellipse(hx, headY, headR * 1.04, headR, 0, 0, Math.PI * 2); g.clip(); g.fillStyle = s.hair ?? "#2a1e16"; g.fillRect(hx - headR * 1.2, headY - headR * 1.2, headR * 2.4, headR * 1.95); g.restore();
    g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(hx, headY, headR * 1.04, headR, 0, 0, Math.PI * 2); g.stroke(); }
  const blink = (p.t % 3.7) < 0.12;
  const eyes: Eyes = blink ? "closed" : p.eyes ?? "dot";
  const ex = headR * 0.36 * (1 - 0.18 * Math.abs(turn)), ey = headY - headR * 0.05, look = (p.look ?? 0) * 6 + fo;
  g.fillStyle = INK; g.strokeStyle = INK;
  if (!p.back) for (const side of [-1, 1]) {
    const x = hx + side * ex + look;
    if (eyes === "curious" && side > 0) { g.fillStyle = "#fff"; g.lineWidth = 5; g.beginPath(); g.arc(x, ey, 21, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + look * 0.5 - 3, ey + 2, 9, 0, Math.PI * 2); g.fill(); }
    else if (eyes === "curious") { g.beginPath(); g.ellipse(x, ey + 2, 8.5, 8, 0, 0, Math.PI * 2); g.fill(); }
    else if (eyes === "closed") { g.lineWidth = 6; g.beginPath(); g.moveTo(x - 13, ey); g.lineTo(x + 13, ey); g.stroke(); }
    else if (eyes === "happy") { g.lineWidth = 6; g.beginPath(); g.arc(x, ey + 6, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else if (eyes === "wide") { g.fillStyle = "#fff"; g.lineWidth = 5; g.beginPath(); g.arc(x, ey, 20, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + look * 0.5, ey, 8, 0, Math.PI * 2); g.fill(); }
    else if (eyes === "half") { g.beginPath(); g.ellipse(x, ey + 3, 9, 7, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(x - 15, ey - 3); g.lineTo(x + 15, ey - 3); g.stroke(); }
    else { g.beginPath(); g.ellipse(x, ey, 8.5, 11.5, 0, 0, Math.PI * 2); g.fill(); }
    // brows
    g.lineWidth = 8; g.lineCap = "round";
    const by = ey - headR * 0.3;
    if (s.bushyBrows) {   // thick grey slabs, inner ends down (grumpy)
      g.save(); g.translate(x - side * 2, by - 8); g.rotate(side * 0.28); g.fillStyle = s.bushyBrows; g.strokeStyle = INK; g.lineWidth = 6;
      g.beginPath(); g.roundRect(-34, -14, 68, 26, 6); g.fill(); g.stroke(); g.restore(); g.fillStyle = INK; g.strokeStyle = INK; continue;
    }
    g.beginPath();
    if (eyes === "angry") { g.moveTo(x - side * 16, by - 6); g.lineTo(x + side * 14, by + 8); }
    else if (eyes === "sad") { g.moveTo(x - side * 16, by + 6); g.lineTo(x + side * 14, by - 6); }
    else if (eyes === "wide") { g.moveTo(x - 14, by - 10); g.quadraticCurveTo(x, by - 18, x + 14, by - 10); }
    else if (eyes === "curious") { if (side > 0) { g.moveTo(x - 16, by - 18); g.quadraticCurveTo(x, by - 34, x + 16, by - 20); } else { g.moveTo(x - 15, by + 4); g.lineTo(x + 14, by + 8); } }
    else { g.moveTo(x - 14, by); g.lineTo(x + 14, by - 2); }
    g.stroke();
  }
  // nose + philtrum (close-ups)
  if (s.nose && !p.back) { g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo((hx + fo) - 3, headY + headR * 0.06); g.quadraticCurveTo((hx + fo) + 20, headY + headR * 0.2, (hx + fo) - 2, headY + headR * 0.27); g.stroke(); }
  if (s.philtrum && !p.back && !s.moustache) { g.strokeStyle = "#6a5a5a"; g.lineWidth = 5; g.lineCap = "round"; for (const side of [-1, 1]) { g.beginPath(); g.moveTo((hx + fo) + side * 7, headY + headR * 0.3); g.lineTo((hx + fo) + side * 9, headY + headR * 0.4); g.stroke(); } }
  // moustache
  if (s.moustache && !p.back) {
    g.fillStyle = s.moustacheColor ?? s.hair ?? "#4a2f22"; g.lineWidth = s.old ? 7 : 4; const mk = s.old ? 1.35 : 1;
    for (const side of [-1, 1]) {
      g.beginPath(); g.moveTo((hx + fo), headY + headR * 0.28 * mk);
      g.quadraticCurveTo((hx + fo) + side * headR * 0.32 * mk, headY + headR * 0.15 * mk, (hx + fo) + side * headR * 0.52 * mk, headY + headR * 0.36 * mk);
      g.quadraticCurveTo((hx + fo) + side * headR * 0.28 * mk, headY + headR * 0.45 * mk, (hx + fo), headY + headR * 0.36 * mk); g.fill(); g.stroke();
    }
  }
  // mouth
  let mouth: Mouth = p.mouth ?? "smile";
  if (p.back) mouth = "none" as Mouth;
  if (p.talk) mouth = Math.sin(p.t * 22) > 0.1 ? "open" : "flat";
  const my = headY + headR * (s.moustache ? (s.old ? 0.66 : 0.52) : 0.42);
  g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = "#6b1e1e";
  g.beginPath();
  if (mouth === "smile") { g.arc((hx + fo), my - 14, 18, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  else if (mouth === "grin") { g.moveTo((hx + fo) - 24, my - 6); g.quadraticCurveTo((hx + fo), my + 22, (hx + fo) + 24, my - 6); g.closePath(); g.fill(); g.stroke(); }
  else if (mouth === "open") { g.ellipse((hx + fo), my, 13, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else if (mouth === "o") { g.ellipse((hx + fo), my, 9, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else if (mouth === "frown") { g.arc((hx + fo), my + 14, 16, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else if (mouth === "wavy") { g.moveTo((hx + fo) - 18, my); g.quadraticCurveTo((hx + fo) - 9, my - 8, (hx + fo), my); g.quadraticCurveTo((hx + fo) + 9, my + 8, (hx + fo) + 18, my); g.stroke(); }
  else if (mouth === "teeth") { const tx = (hx + fo); g.fillStyle = "#fbfaf6"; g.beginPath(); g.roundRect(tx - 34, my - 17, 68, 34, 8); g.fill(); g.stroke(); g.lineWidth = 4; for (const dx of [-17, 0, 17]) { g.beginPath(); g.moveTo(tx + dx, my - 17); g.lineTo(tx + dx, my + 17); g.stroke(); } g.beginPath(); g.moveTo(tx - 34, my); g.lineTo(tx + 34, my); g.stroke(); }
  else if ((mouth as string) !== "none") { g.moveTo((hx + fo) - 14, my); g.lineTo((hx + fo) + 14, my); g.stroke(); }
  if (s.beard) {
    g.fillStyle = s.hair ?? "#5a3a26"; g.lineWidth = 5;
    g.beginPath(); g.moveTo((hx + fo) - headR * 0.6, headY + headR * 0.5); g.quadraticCurveTo((hx + fo), headY + headR * 1.5, (hx + fo) + headR * 0.6, headY + headR * 0.5);
    g.quadraticCurveTo((hx + fo), headY + headR * 0.85, (hx + fo) - headR * 0.6, headY + headR * 0.5); g.fill(); g.stroke();
  }
  if (s.glasses && !p.back) { const gr = s.old ? 34 : 20; g.lineWidth = s.old ? 7 : 5; for (const side of [-1, 1]) { g.beginPath(); g.arc(hx + side * ex + look, ey, gr, 0, Math.PI * 2); g.stroke(); } if (s.old) { g.beginPath(); g.moveTo(hx - ex + gr + look, ey - 4); g.quadraticCurveTo(hx + look, ey - 14, hx + ex - gr + look, ey - 4); g.stroke(); } }

  // ---- hat ----
  const hc = s.hatColor ?? "#2a2a33";
  const top = headY - headR * 0.78;
  g.lineWidth = 7; g.strokeStyle = INK;
  if (s.hat === "top") {
    g.fillStyle = hc; g.beginPath(); g.roundRect(hx - headR * 0.62, top - headR * 1.15, headR * 1.24, headR * 1.2, 6); g.fill(); g.stroke();
    if (s.band) { g.fillStyle = s.band; g.fillRect(hx - headR * 0.62 + 4, top - headR * 0.3, headR * 1.24 - 8, headR * 0.2); }
    g.fillStyle = hc; g.beginPath(); g.ellipse(hx, top + 2, headR * 1.0, headR * 0.17, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (s.hat === "bowler") {
    g.fillStyle = hc; g.beginPath(); g.ellipse(hx, top + 4, headR * 1.05, headR * 0.17, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hx - headR * 0.72, top + 2); g.bezierCurveTo(hx - headR * 0.75, top - headR * 0.85, hx + headR * 0.75, top - headR * 0.85, hx + headR * 0.72, top + 2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.ellipse(hx - headR * 0.25, top - headR * 0.4, headR * 0.16, headR * 0.1, -0.5, 0, Math.PI * 2); g.fill();
  } else if (s.hat === "flatcap" || s.hat === "stripecap") {
    g.fillStyle = hc; g.beginPath();
    g.moveTo(hx - headR * 0.95, top + headR * 0.25); g.bezierCurveTo(hx - headR * 0.9, top - headR * 0.55, hx + headR * 0.9, top - headR * 0.6, hx + headR * 1.0, top + headR * 0.2);
    g.quadraticCurveTo(hx + headR * 1.45, top + headR * 0.35, hx + headR * 1.25, top + headR * 0.42); g.lineTo(hx - headR * 0.95, top + headR * 0.32); g.closePath(); g.fill(); g.stroke();
    if (s.hat === "stripecap") {
      g.save(); g.clip(); g.strokeStyle = s.band ?? "#e8e4dc"; g.lineWidth = 7;
      for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(hx + i * 22, top - headR); g.quadraticCurveTo(hx + i * 26, top, hx + i * 28, top + headR * 0.5); g.stroke(); }
      g.restore(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    }
  } else if (s.hat === "cabbie") {
    g.fillStyle = hc; g.beginPath(); g.roundRect(hx - headR * 0.85, top - headR * 0.45, headR * 1.7, headR * 0.6, [headR * 0.3, headR * 0.3, 4, 4]); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.ellipse(hx + headR * 0.3, top + headR * 0.17, headR * 0.7, headR * 0.12, 0.05, 0, Math.PI * 2); g.fill();
    if (s.band) { g.fillStyle = s.band; g.fillRect(hx - headR * 0.82, top - headR * 0.05, headR * 1.64, headR * 0.12); }
  } else if (s.hat === "helmet") {
    g.fillStyle = hc; g.beginPath(); g.ellipse(hx, top + 6, headR * 0.95, headR * 0.15, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hx - headR * 0.72, top + 4); g.bezierCurveTo(hx - headR * 0.8, top - headR * 1.25, hx + headR * 0.8, top - headR * 1.25, hx + headR * 0.72, top + 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = hc; g.beginPath(); g.arc(hx, top - headR * 0.98, headR * 0.12, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = s.band ?? "#d9d9e0"; g.beginPath(); g.moveTo(hx, top - headR * 0.6); g.lineTo(hx + headR * 0.18, top - headR * 0.3); g.lineTo(hx, top - headR * 0.05); g.lineTo(hx - headR * 0.18, top - headR * 0.3); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
  } else if (s.hat === "hood" || s.hat === "veil") {   // cloth framing the face: the top of the hood over the forehead
    const hcol = s.hat === "veil" ? "#1d1b24" : (s.hatColor ?? s.coat);
    g.save(); g.beginPath(); g.rect(hx - headR * 1.4, headY - headR * 1.4, headR * 2.8, headR * 1.12); g.clip();
    g.fillStyle = hcol; g.beginPath(); g.ellipse(hx, headY + headR * 0.05, headR * 1.24, headR * 1.22, 0, 0, Math.PI * 2); g.ellipse(hx, headY + headR * 0.3, headR * 0.92, headR * 0.98, 0, 0, Math.PI * 2); g.fill("evenodd");
    g.restore(); g.strokeStyle = s.hat === "veil" ? "#f4f1ea" : INK; g.lineWidth = s.hat === "veil" ? 16 : 7;
    g.beginPath(); g.ellipse(hx, headY + headR * 0.3, headR * 0.92, headR * 0.98, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.strokeStyle = INK; g.lineWidth = 7;
  } else if (s.hat === "fedora") {   // 1950s fedora: pinched crown, band, wide brim
    g.fillStyle = hc; g.beginPath(); g.ellipse(hx, top + 6, headR * 1.12, headR * 0.2, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hx - headR * 0.68, top + 4); g.lineTo(hx - headR * 0.6, top - headR * 0.55); g.quadraticCurveTo(hx, top - headR * 0.4, hx + headR * 0.6, top - headR * 0.55); g.lineTo(hx + headR * 0.68, top + 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = s.band ?? "#2a2a2a"; g.fillRect(hx - headR * 0.66, top - headR * 0.16, headR * 1.32, headR * 0.16);
  } else if (s.hat === "pillbox") {   // bellhop's cap
    g.save(); g.translate(hx + headR * 0.25, top - headR * 0.05); g.rotate(0.18); g.fillStyle = hc; g.beginPath(); g.roundRect(-headR * 0.42, -headR * 0.42, headR * 0.84, headR * 0.46, 6); g.fill(); g.stroke();
    g.fillStyle = s.band ?? "#e9c35a"; g.fillRect(-headR * 0.42 + 4, -headR * 0.12, headR * 0.84 - 8, headR * 0.1); g.restore();
  } else if (s.hat === "salakot") {   // Filipino salakot: wide woven cone with a knob on top
    const bw = headR * 1.6, by2 = top + headR * 0.3, pk = top - headR * 0.78;
    g.fillStyle = hc; g.beginPath(); g.moveTo(hx - bw, by2);
    g.quadraticCurveTo(hx - bw * 0.45, top - headR * 0.12, hx, pk); g.quadraticCurveTo(hx + bw * 0.45, top - headR * 0.12, hx + bw, by2);
    g.quadraticCurveTo(hx, by2 + headR * 0.2, hx - bw, by2); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip(); g.strokeStyle = darker(hc, 0.72); g.lineWidth = 4;
    for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(hx, pk); g.lineTo(hx + (i / 6) * bw * 1.05, by2 + headR * 0.2); g.stroke(); }
    for (const k of [0.38, 0.7]) { g.beginPath(); g.ellipse(hx, pk + (by2 - pk) * k + headR * 0.08, bw * k * 0.98, headR * 0.12 * k, 0, 0, Math.PI); g.stroke(); }
    g.restore(); g.lineWidth = 7; g.strokeStyle = INK;
    g.fillStyle = s.band ?? darker(hc, 0.6); g.beginPath(); g.arc(hx, pk + 4, headR * 0.1, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (s.hat === "bucket") {
    g.fillStyle = hc; g.beginPath(); g.roundRect(hx - headR * 0.78, top - headR * 0.6, headR * 1.56, headR * 0.78, [headR * 0.42, headR * 0.42, 4, 4]); g.fill(); g.stroke();
    if (s.band) { g.fillStyle = s.band; g.fillRect(hx - headR * 0.78 + 4, top - headR * 0.04, headR * 1.56 - 8, headR * 0.13); }
    g.fillStyle = darker(hc, 0.85); g.beginPath(); g.moveTo(hx - headR * 0.8, top + headR * 0.12); g.lineTo(hx - headR * 1.18, top + headR * 0.42);
    g.quadraticCurveTo(hx, top + headR * 0.56, hx + headR * 1.18, top + headR * 0.42); g.lineTo(hx + headR * 0.8, top + headR * 0.12); g.closePath(); g.fill(); g.stroke();
  } else if (s.hat === "cap") {   // baseball cap, front view, "?" logo
    g.fillStyle = hc; g.beginPath(); g.moveTo(hx - headR * 0.9, top + headR * 0.26);
    g.bezierCurveTo(hx - headR * 0.92, top - headR * 0.72, hx + headR * 0.92, top - headR * 0.72, hx + headR * 0.9, top + headR * 0.26); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = s.band ?? "#ffffff"; g.font = `900 ${Math.round(headR * 0.5)}px Montserrat, Arial Black, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", hx, top - headR * 0.14);
    g.fillStyle = darker(hc, 0.78); g.beginPath(); g.ellipse(hx, top + headR * 0.3, headR * 0.82, headR * 0.17, 0, 0, Math.PI); g.lineTo(hx - headR * 0.82, top + headR * 0.3); g.fill(); g.stroke();
    g.fillStyle = hc; g.beginPath(); g.arc(hx, top - headR * 0.5, headR * 0.07, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (s.hat === "boater") {
    g.fillStyle = hc; g.beginPath(); g.ellipse(hx, top + 2, headR * 1.15, headR * 0.16, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(hx - headR * 0.6, top - headR * 0.4, headR * 1.2, headR * 0.42, 4); g.fill(); g.stroke();
    if (s.band) { g.fillStyle = s.band; g.fillRect(hx - headR * 0.6 + 3, top - headR * 0.12, headR * 1.2 - 6, headR * 0.12); }
  }

  // props held in hand
  const prop = p.prop ?? "none";
  if (prop !== "none") {
    const H2 = (p.propHand ?? "R") === "R" ? aR : aL;
    drawProp(g, prop, H2.hx, H2.hy, p.t, (p.propHand ?? "R") === "R" ? 1 : -1, p.paper);
  }
  if (front(p.armL ?? "down")) hand(g, aL.hx, aL.hy);
  if (front(p.armR ?? "down")) hand(g, aR.hx, aR.hy);
  for (const [A, a] of [[aL, p.armL], [aR, p.armR]] as const) if (a === "shush") {   // the index finger, straight up across the lips
    g.fillStyle = "#fbfaf6"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(A.hx - 9, headY + headR * 0.22, 18, A.hy - (headY + headR * 0.22), 9); g.fill(); g.stroke(); }
  for (const [A, a] of [[aL, p.armL], [aR, p.armR]] as const) if (["up", "wave"].includes(a ?? "")) { drawArm(A); hand(g, A.hx, A.hy); }
  // acting marks around the head
  if (p.fx === "sweat") { g.fillStyle = "#8fd0ff"; g.strokeStyle = INK; g.lineWidth = 5; const x = hx + headR * 0.98, y = headY - headR * 0.45 + ((p.t * 40) % 30); g.beginPath(); g.moveTo(x, y - 26); g.quadraticCurveTo(x + 18, y, x, y + 10); g.quadraticCurveTo(x - 18, y, x, y - 26); g.fill(); g.stroke(); }
  if (p.fx === "!" || p.fx === "?") { g.font = `900 ${Math.round(headR * 0.95)}px Montserrat, Arial Black, sans-serif`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = p.fx === "!" ? "#e8412c" : "#ffd23f";
    const x = hx + headR * 0.95, y = top - headR * 0.35 + Math.sin(p.t * 9) * 4; g.strokeText(p.fx, x, y); g.fillText(p.fx, x, y); }
  if ((p.rage ?? 0) > 0.6 && !p.back) for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {   // steam puffs pulse on both sides
    const k = (p.t * 2.2 + i / 3 + (side > 0 ? 0.5 : 0)) % 1, x = hx + side * (headR * (1.05 + i * 0.28) + k * 14), y = headY - headR * (0.7 + i * 0.12) - k * 18, r = headR * (0.16 + 0.08 * Math.sin(k * Math.PI));
    g.globalAlpha = 1 - k * 0.6; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); g.globalAlpha = 1; }
  if (p.fx === "steam") for (let i = 0; i < 3; i++) { const k = (p.t * 1.6 + i / 3) % 1, x = hx + (i - 1) * headR * 0.7 + Math.sin(k * 6 + i) * 10, y = top - headR * 0.2 - k * headR * 1.1, r = headR * (0.22 + k * 0.25);
    g.globalAlpha = 1 - k; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke(); g.globalAlpha = 1; }
  if (s.hairFace) {   // long black hair hanging over the whole face down to the chest, ragged ends
    g.fillStyle = s.hairFace; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(hx - headR * 1.1, headY - headR * 0.2); g.quadraticCurveTo(hx - headR * 1.08, headY - headR * 1.12, hx, headY - headR * 1.06); g.quadraticCurveTo(hx + headR * 1.08, headY - headR * 1.12, hx + headR * 1.1, headY - headR * 0.2);
    const bottom = torsoTop + torsoH * 0.55; g.lineTo(hx + headR * 0.95, bottom);
    for (let i = 8; i >= 0; i--) { const xx = hx - headR * 0.95 + (i / 8) * headR * 1.9; g.lineTo(xx, bottom + (i % 2 ? 26 : 0) + Math.sin(p.t * 1.3 + i) * 3); }
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(hx + i * headR * 0.22, headY - headR * 0.9); g.lineTo(hx + i * headR * 0.26, bottom - 10); g.stroke(); }
  }
  if (p.fx === "vein") { g.strokeStyle = "#e0402c"; g.lineWidth = 9; g.lineCap = "round"; const vx = hx + headR * 0.58, vy = headY - headR * 0.7;
    for (const [a1, a2] of [[0.2, 1.35], [1.8, 2.95], [3.35, 4.5], [4.9, 6.05]]) { g.beginPath(); g.arc(vx + Math.cos((a1 + a2) / 2) * 22, vy + Math.sin((a1 + a2) / 2) * 22, 16, a1 + Math.PI, a2 + Math.PI); g.stroke(); } }
  if (p.fx === "cough") for (let i = 0; i < 3; i++) { const k = (p.t * 1.4 + i / 3) % 1, r2 = 10 + i * 7 + k * 8; g.globalAlpha = 1 - k * 0.7; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(hx - headR * (1.05 + i * 0.22 + k * 0.2), headY + headR * (0.3 - i * 0.18 - k * 0.15), r2, 0, Math.PI * 2); g.fill(); g.stroke(); g.globalAlpha = 1; }
  if (s.glow) { g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = s.glow; g.fillRect(0, 0, 768, 1024); g.restore(); }
  if (s.silhouette || s.ghost) { g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = s.ghost ? "rgba(200,215,255,0.62)" : typeof s.silhouette === "string" ? s.silhouette : "#1b1a26"; g.fillRect(0, 0, 768, 1024); g.restore(); }
  g.restore();
  return { headTopY: top - headR, headY, hipY };
}

// A cartoon horse (side view), drawn in the same ink style. Faces right.
export function drawHorse(g: CanvasRenderingContext2D, t: number, walk = 0, color = "#7a4a2c", blanket?: string) {
  g.clearRect(0, 0, 1024, 1024);
  const ground = 1000, ph = t * 6 * (walk || 1), bob = walk ? Math.sin(ph * 2) * 6 : Math.sin(t * 1.8) * 2;
  const bodyY = 560 + bob, bx = 470;
  g.lineCap = "round"; g.strokeStyle = INK;
  const leg = (x: number, phase: number, back: boolean) => {
    const sw = walk ? Math.sin(ph + phase) * 40 : 0;
    const kx = x + sw * 0.5, ky = bodyY + 220, fx = x + sw, fy = ground - 14 - (walk ? Math.max(0, Math.cos(ph + phase)) * 22 : 0);
    g.lineWidth = 34; g.strokeStyle = back ? darker(color, 0.75) : color;
    g.beginPath(); g.moveTo(x, bodyY + 60); g.quadraticCurveTo(kx, ky, fx, fy); g.stroke();
    g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(x - 17, bodyY + 60); g.quadraticCurveTo(kx - 17, ky, fx - 17, fy); g.stroke();
    g.beginPath(); g.moveTo(x + 17, bodyY + 60); g.quadraticCurveTo(kx + 17, ky, fx + 17, fy); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.roundRect(fx - 22, fy - 6, 46, 24, 6); g.fill();
  };
  leg(bx - 190, Math.PI, true); leg(bx + 170, 0, true);
  // tail
  g.strokeStyle = "#2b1b12"; g.lineWidth = 26; g.beginPath(); g.moveTo(bx - 280, bodyY - 40); g.quadraticCurveTo(bx - 360, bodyY + 40 + Math.sin(t * 3) * 10, bx - 330, bodyY + 200); g.stroke();
  // body
  g.fillStyle = color; g.lineWidth = 9; g.strokeStyle = INK;
  g.beginPath(); g.ellipse(bx, bodyY, 300, 135, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  if (blanket) { g.fillStyle = blanket; g.beginPath(); g.roundRect(bx - 120, bodyY - 132, 220, 170, 20); g.fill(); g.lineWidth = 6; g.stroke(); }
  // neck + head
  g.fillStyle = color; g.lineWidth = 9;
  g.beginPath(); g.moveTo(bx + 180, bodyY - 70); g.lineTo(bx + 290, bodyY - 300); g.lineTo(bx + 380, bodyY - 270); g.lineTo(bx + 300, bodyY + 10); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(bx + 370, bodyY - 280, 120, 62, 0.45, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#2b1b12"; g.beginPath(); g.moveTo(bx + 230, bodyY - 250); g.quadraticCurveTo(bx + 280, bodyY - 380, bx + 320, bodyY - 330); g.lineTo(bx + 220, bodyY - 120); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke();
  // ear, eye, nostril
  g.fillStyle = color; g.lineWidth = 7; g.beginPath(); g.moveTo(bx + 300, bodyY - 320); g.lineTo(bx + 310, bodyY - 390); g.lineTo(bx + 340, bodyY - 325); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(bx + 360, bodyY - 300, 10, 13, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(bx + 455, bodyY - 238, 7, 5, 0.4, 0, Math.PI * 2); g.fill();
  // bridle
  g.strokeStyle = "#3a2214"; g.lineWidth = 8; g.beginPath(); g.moveTo(bx + 320, bodyY - 310); g.lineTo(bx + 430, bodyY - 210); g.stroke();
  leg(bx - 150, 0, false); leg(bx + 210, Math.PI, false);
}
