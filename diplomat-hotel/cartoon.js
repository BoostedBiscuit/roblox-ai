// =====================================================================================
// cartoon.js: flat 2D cartoon characters billboarded inside the 3D sets (Ang Hotel sa Tuktok ng Dominican Hill).
// One drawing routine for everyone, so every character stays consistent:
//   big round white head + thick black outline · dot eyes, simple brows, small mouth · bean-shaped body in flat colours
//   · thin black stick legs with small feet · arms as rounded sleeves with round hands
//
//   const c = RT.toon.make('friar', { hood: false, expr: 'smile', scale: 1 });   scene.add(c);
//   each frame:  c.pose({ walk: phase | null, expr, armUp, talk }); c.face(camera);   // billboard (turns around Y only)
//   c.setTint(color) dims/tints the flat colours for night scenes (the sprites are unlit).
//
// Kinds: friar · friarShadow (hooded silhouette, no face) · man40s · woman40s · child40s · soldierShadow (dark, faceless)
//        · guestMan70s · guestWoman70s · bellhop · maid · tonyBack (seen from behind, white polo) · tourist (phone flashlight)
// Sizes: a grown-up is 2.0 world units tall (feet at the group's origin).
// =====================================================================================
(function () {
  'use strict';
  const RT = window.RT;
  const CW = 256, CH = 512;            // canvas size per drawing
  const OUT = '#111014';               // outline colour
  const SPECS = {
    friar:         { body: '#f2eee3', robe: true, hood: 'down', belt: '#7a5a34', feet: '#6b4a2c', hair: '#2a2420', tonsure: true },
    friarShadow:   { body: '#16171d', robe: true, hood: 'up', silhouette: true },
    man40s:        { body: '#d8c79f', sleeve: '#d8c79f', pants: true, hair: '#1d1714', bundle: 'shoulder', collar: '#efe6cc' },
    woman40s:      { body: '#a9b98f', sleeve: '#c9c0a2', skirt: '#6f5a46', hair: '#1d1714', bun: true, bundle: 'head' },
    child40s:      { body: '#c79a74', sleeve: '#c79a74', hair: '#1d1714', scale: 0.62, bundle: 'hand' },
    soldierShadow: { body: '#121318', silhouette: true, cap: true, rifle: true },
    guestMan70s:   { body: '#7c4a2a', sleeve: '#7c4a2a', lapels: '#5b3420', shirt: '#f0d58a', hair: '#1d1714', sideburns: true, flare: true },
    guestWoman70s: { body: '#e0762e', sleeve: '#e0762e', hair: '#2a1a12', bigHair: true, dress: true, beads: '#f4e2a0' },
    bellhop:       { body: '#7d1f2c', sleeve: '#7d1f2c', buttons: '#e7c35a', pillbox: true, hair: '#1d1714' },
    maid:          { body: '#2f4677', sleeve: '#2f4677', apron: '#f4f1ea', hair: '#1d1714', bun: true, keys: true },
    tonyBack:      { body: '#f6f5f0', sleeve: '#f6f5f0', back: true, hair: '#141110', polo: true, pantsDark: true },
    tourist:       { body: '#2c8a86', sleeve: '#2c8a86', hood: 'jacket', hair: '#1d1714', phone: true, pantsDark: true },
  };

  // ---------- one drawing ----------
  function draw(g, s, o) {
    const { phase = 0, walk = false, expr = 'neutral', armUp = 0, talk = 0 } = o;
    g.clearRect(0, 0, CW, CH);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const bob = walk ? Math.abs(Math.sin(phase)) * 7 : Math.sin(phase) * 2;
    const sw = walk ? Math.sin(phase) : 0;
    const dark = !!s.silhouette;
    const ol = (w) => { g.strokeStyle = dark ? '#060608' : OUT; g.lineWidth = w; };
    const hipY = (s.robe ? 410 : 382) - bob, legLen = s.robe ? 64 : 92;
    // legs + feet (behind the body)
    for (const [hx, side] of [[112, 1], [144, -1]]) {
      const a = sw * 0.5 * side, fx = hx + Math.sin(a) * legLen, fy = hipY + Math.cos(a) * legLen;
      ol(10); g.beginPath(); g.moveTo(hx, hipY - 10); g.lineTo(fx, fy); g.stroke();
      g.fillStyle = dark ? '#060608' : (s.feet || OUT); g.beginPath(); g.ellipse(fx + 7, fy + 2, 15, 8, 0, 0, Math.PI * 2); g.fill();
      if (s.feet) { ol(4); g.stroke(); }
    }
    // arms (behind the body edge)
    const sleeve = dark ? s.body : (s.sleeve || s.body);
    const arm = (sx, side, up) => {
      const a = up ? -2.3 : sw * -0.55 * side + 0.12 * side, len = 74;
      const hx = sx + Math.sin(a) * len * side * (up ? 0.6 : 1), hy = 252 - bob + Math.cos(a) * len * (up ? -0.9 : 1);
      ol(26); g.beginPath(); g.moveTo(sx, 252 - bob); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = sleeve; g.lineWidth = 17; g.beginPath(); g.moveTo(sx, 252 - bob); g.lineTo(hx, hy); g.stroke();
      g.fillStyle = dark ? s.body : '#fbfbf8'; g.beginPath(); g.arc(hx, hy + 4, 11, 0, Math.PI * 2); g.fill(); ol(5); g.stroke();
      return [hx, hy + 4];
    };
    const handL = arm(84, 1, false), handR = arm(172, -1, armUp > 0.5);
    // the bean body (robe = long, down to the ankles)
    const top = 205 - bob, bot = (s.robe ? 452 : s.dress ? 410 : 392) - bob, wTop = 66, wBot = s.robe ? 84 : s.dress ? 80 : 70;
    g.beginPath(); g.moveTo(128 - wTop, top + 40);
    g.bezierCurveTo(128 - wTop - 6, top - 6, 128 + wTop + 6, top - 6, 128 + wTop, top + 40);
    g.bezierCurveTo(128 + wBot + 4, bot - 50, 128 + wBot - 6, bot, 128, bot);
    g.bezierCurveTo(128 - wBot + 6, bot, 128 - wBot - 4, bot - 50, 128 - wTop, top + 40);
    g.closePath(); g.fillStyle = s.body; g.fill(); ol(8); g.stroke();
    if (!dark) {
      g.save(); g.clip();
      g.fillStyle = 'rgba(0,0,0,0.10)'; g.beginPath(); g.ellipse(196, 330, 60, 170, 0, 0, Math.PI * 2); g.fill();      // soft shade on one side
      if (s.skirt) { g.fillStyle = s.skirt; g.fillRect(0, 318 - bob, CW, 200); }
      if (s.apron) { g.fillStyle = s.apron; g.beginPath(); g.roundRect(96, 270 - bob, 64, 120, 10); g.fill(); }
      if (s.lapels) { g.fillStyle = s.shirt; g.beginPath(); g.moveTo(108, top + 8); g.lineTo(148, top + 8); g.lineTo(128, top + 90); g.closePath(); g.fill();
        g.fillStyle = s.lapels; g.beginPath(); g.moveTo(104, top + 6); g.lineTo(128, top + 92); g.lineTo(96, top + 60); g.closePath(); g.fill(); g.beginPath(); g.moveTo(152, top + 6); g.lineTo(128, top + 92); g.lineTo(160, top + 60); g.closePath(); g.fill(); }
      if (s.buttons) { g.fillStyle = s.buttons; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(116, top + 40 + k * 30, 5, 0, 7); g.fill(); g.beginPath(); g.arc(140, top + 40 + k * 30, 5, 0, 7); g.fill(); } }
      if (s.collar) { g.fillStyle = s.collar; g.beginPath(); g.moveTo(100, top + 4); g.lineTo(128, top + 34); g.lineTo(156, top + 4); g.closePath(); g.fill(); }
      if (s.polo) { g.fillStyle = '#e4e3dc'; g.fillRect(92, top - 2, 72, 16); }
      if (s.beads) { g.strokeStyle = s.beads; g.lineWidth = 6; g.beginPath(); g.arc(128, top + 10, 34, 0.3, Math.PI - 0.3); g.stroke(); }
      if (s.belt) { g.fillStyle = s.belt; g.fillRect(0, 318 - bob, CW, 10); g.fillRect(150, 318 - bob, 8, 60); }
      if (s.pants || s.pantsDark) { g.fillStyle = s.pantsDark ? '#2b2a33' : '#8a7a5a'; g.fillRect(0, 352 - bob, CW, 60); }
      if (s.hood === 'jacket') { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(124, top + 10, 8, bot - top - 20); }
      g.restore();
    }
    if (s.rifle) { ol(9); g.beginPath(); g.moveTo(186, 200 - bob); g.lineTo(150, 360 - bob); g.stroke(); }
    // props in the hands
    if (s.bundle === 'shoulder') { g.fillStyle = '#b89d6a'; g.beginPath(); g.ellipse(184, 214 - bob, 40, 30, 0.3, 0, 7); g.fill(); ol(6); g.stroke(); g.fillStyle = '#8a6f44'; g.beginPath(); g.arc(160, 196 - bob, 9, 0, 7); g.fill(); }
    if (s.bundle === 'hand') { g.fillStyle = '#c4a87a'; g.beginPath(); g.ellipse(handR[0] + 4, handR[1] + 22, 22, 18, 0, 0, 7); g.fill(); ol(5); g.stroke(); }
    if (s.keys) { g.strokeStyle = '#d9c27a'; g.lineWidth = 4; g.beginPath(); g.arc(handR[0], handR[1] + 16, 9, 0, 7); g.stroke(); }
    if (s.phone) { g.fillStyle = '#16161b'; g.beginPath(); g.roundRect(handR[0] - 9, handR[1] - 26, 18, 30, 4); g.fill(); g.fillStyle = '#fff8d8'; g.beginPath(); g.arc(handR[0], handR[1] - 20, 4, 0, 7); g.fill(); }
    // head
    const hx = 128, hy = 122 - bob, hr = 86;
    if (s.hood === 'down') { g.fillStyle = s.body; g.beginPath(); g.ellipse(hx, hy + 76, 82, 34, 0, 0, Math.PI * 2); g.fill(); ol(7); g.stroke(); }
    if (s.hood === 'up') { g.fillStyle = s.body; g.beginPath(); g.moveTo(hx - hr - 14, hy + 70); g.quadraticCurveTo(hx - hr - 20, hy - hr - 40, hx, hy - hr - 46); g.quadraticCurveTo(hx + hr + 20, hy - hr - 40, hx + hr + 14, hy + 70); g.closePath(); g.fill(); ol(8); g.stroke(); }
    if (s.bigHair) { g.fillStyle = s.hair; g.beginPath(); g.arc(hx, hy - 6, hr + 26, 0, Math.PI * 2); g.fill(); ol(7); g.stroke(); }
    if (s.hood === 'up') {   // the face is a dark hollow inside the hood
      g.fillStyle = dark ? '#030305' : '#2a2a30'; g.beginPath(); g.ellipse(hx, hy + 6, hr - 12, hr - 4, 0, 0, Math.PI * 2); g.fill();
    } else if (dark) {
      g.fillStyle = s.body; g.beginPath(); g.arc(hx, hy, hr, 0, Math.PI * 2); g.fill(); ol(8); g.stroke();
    } else {
      const gr = g.createRadialGradient(hx - 30, hy - 34, 10, hx, hy, hr + 6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#f4f3ee'); gr.addColorStop(1, '#d9d7d0');
      g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, hr, 0, Math.PI * 2); g.fill(); ol(8); g.stroke();
    }
    if (s.cap) {   // a soldier's field cap with neck flaps: just a shape, no face, no insignia
      g.fillStyle = '#060608'; g.beginPath(); g.ellipse(hx, hy - 40, hr + 6, 52, 0, Math.PI, 0); g.fill(); g.fillRect(hx - hr - 6, hy - 44, (hr + 6) * 2, 14);
      g.beginPath(); g.ellipse(hx + 40, hy - 32, 50, 12, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(hx - hr, hy - 30); g.lineTo(hx - hr - 4, hy + 50); g.lineTo(hx - hr + 30, hy + 30); g.closePath(); g.fill();
    }
    if (!dark && s.hood !== 'up') {
      if (s.back) {   // seen from behind: hair covers most of the head, ears at the sides
        g.fillStyle = s.hair; g.beginPath(); g.arc(hx, hy - 4, hr - 4, Math.PI * 0.92, Math.PI * 2.08); g.lineTo(hx + hr - 10, hy + 44); g.quadraticCurveTo(hx, hy + 70, hx - hr + 10, hy + 44); g.closePath(); g.fill();
      } else if (s.hair && !s.bigHair) {
        g.fillStyle = s.hair; g.beginPath(); g.arc(hx, hy - 6, hr - 2, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(hx + 30, hy - 40, hx - 10, hy - 52); g.quadraticCurveTo(hx - 50, hy - 40, hx - hr + 6, hy - 30); g.closePath(); g.fill();
        if (s.bun) { g.beginPath(); g.arc(hx + 52, hy - 74, 22, 0, 7); g.fill(); }
        if (s.sideburns) { g.fillRect(hx - hr + 10, hy - 24, 12, 44); g.fillRect(hx + hr - 22, hy - 24, 12, 44); }
        if (s.tonsure) { g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(hx, hy - hr + 16, 30, 12, 0, 0, 7); g.fill(); }
      }
      if (s.pillbox) { g.fillStyle = s.body; g.beginPath(); g.roundRect(hx - 34, hy - hr - 18, 68, 34, 6); g.fill(); ol(6); g.stroke(); g.fillStyle = s.buttons; g.fillRect(hx - 34, hy - hr + 6, 68, 6); }
      if (!s.back) face(g, hx, hy, expr, talk);
    }
    if (s.bundle === 'head') { g.fillStyle = '#c9ad7c'; g.beginPath(); g.ellipse(hx + 4, hy - hr - 18, 56, 26, 0, 0, 7); g.fill(); ol(6); g.stroke(); }
  }
  function face(g, x, y, expr, talk) {
    const eyeY = y - 4, dx = 30;
    g.fillStyle = OUT;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * dx, eyeY, 8.5, expr === 'scared' ? 11 : 9.5, 0, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * dx + 2.5, eyeY - 3, 2.6, 0, 7); g.fill(); }
    g.strokeStyle = OUT; g.lineWidth = 6;
    const brow = { neutral: [0, 0], smile: [-2, 0], scared: [-12, 0.35], worried: [-6, -0.35], stern: [0, 0.3] }[expr] || [0, 0];
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * (dx - 14), eyeY - 24 + brow[0] - s * brow[1] * 10 * -1); g.lineTo(x + s * (dx + 12), eyeY - 24 + brow[0] + brow[1] * 10 * (expr === 'worried' ? 1 : -1)); g.stroke(); }
    const my = y + 40; g.lineWidth = 6;
    if (expr === 'scared' || talk > 0.5) { g.fillStyle = '#3a1416'; g.beginPath(); g.ellipse(x, my, expr === 'scared' ? 12 : 10, expr === 'scared' ? 15 : 9, 0, 0, 7); g.fill(); g.stroke(); }
    else if (expr === 'smile') { g.beginPath(); g.arc(x, my - 12, 18, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); }
    else if (expr === 'worried') { g.beginPath(); g.moveTo(x - 16, my); g.quadraticCurveTo(x - 6, my - 7, x, my); g.quadraticCurveTo(x + 6, my + 7, x + 16, my); g.stroke(); }
    else { g.beginPath(); g.moveTo(x - 12, my); g.lineTo(x + 12, my); g.stroke(); }
  }

  // ---------- the character object ----------
  let shadowTex = null;
  function make(kind, o = {}) {
    const s = Object.assign({}, SPECS[kind] || SPECS.man40s, o.spec || {});
    const scale = (o.scale || 1) * (s.scale || 1);
    const G = new THREE.Group(); G.name = kind;
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, fog: true });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), mat); plane.position.y = 1.0; plane.renderOrder = 2;
    const pivot = new THREE.Group(); pivot.add(plane); pivot.scale.setScalar(scale); G.add(pivot);
    if (!shadowTex) shadowTex = RT.canvasTexture(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.95 * scale, 0.38 * scale), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, fog: true }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02; shadow.userData.noDepth = true; G.add(shadow);
    plane.userData.noDepth = false;
    const g = cv.getContext('2d');
    let lastKey = '';
    G.pose = (p = {}) => {
      const walk = p.walk != null, ph = walk ? p.walk : (p.t || 0) * 1.6;
      const key = `${walk ? Math.round(((ph % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI / 6)) : 'i' + Math.round(Math.sin(ph) * 2)}|${p.expr || o.expr || 'neutral'}|${p.armUp ? 1 : 0}|${p.talk > 0.5 ? 1 : 0}`;
      if (key === lastKey) return G;
      lastKey = key;
      const q = walk ? Math.round(ph / (Math.PI / 6)) * (Math.PI / 6) : ph;
      draw(g, s, { phase: q, walk, expr: p.expr || o.expr || 'neutral', armUp: p.armUp || 0, talk: p.talk || 0 });
      tex.needsUpdate = true; return G;
    };
    G.face = (camera, flip) => { G.updateMatrixWorld(); const wp = new THREE.Vector3(); G.getWorldPosition(wp); pivot.rotation.y = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z) - G.rotation.y; pivot.scale.x = scale * (flip ? -1 : 1); return G; };
    G.setTint = (c) => { mat.color.set(c); return G; };
    G.material = mat; G.plane = plane; G.kind = kind; G.height = 2.0 * scale;
    G.pose({});
    return G;
  }
  RT.toon = { make, SPECS, draw };
})();
