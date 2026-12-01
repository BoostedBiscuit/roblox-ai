// =====================================================================================
// house4.js: new pieces for Episode 4 (Betrayal).
//
//   const lamp = RT.ep4.lamp();          // the LED emergency lamp from the affiliate listing (white tube, blue caps, blue handle)
//   lamp.setLevel(0 | 1 | 2 | 3);        // off · low · mid · full (the listing's 3-speed dimming); fractions blend
//   const wk = RT.ep4.walkie();          // a plain walkie-talkie (no brand); wk.setTalk(true) lights its red LED
//   const K = RT.ep4.kitchen();          // the inside of Rhea's house at night: table, hook, stove, shelves, open back window
//   K.update(t, { door: 0..1, curtains: 0..1 }); K.spots: HOOK, TABLE, DOOR, BACK_WIN, CHAIRS, PORCH
//   RT.ep4.MOODS.kitchenNight / dawn
//
// The lamp's origin is the top of its handle (the point it hangs from); the body hangs below it along −y.
// World units as in the rest of the series: a person ≈ 2.4 tall.
// =====================================================================================
(function () {
  'use strict';
  const RT = window.RT;
  const M = (x, y, z, rx, ry, rz, sx, sy, sz) => RT.mat4(x, y, z, rx, ry, rz, sx, sy, sz);
  const rbox = (w, h, d, r) => RT.roundedBoxGeometry(w, h, d, r, 2);

  // ---------------------------------------------------------------------------------
  // THE LAMP (product): proportions from the listing photo
  // ---------------------------------------------------------------------------------
  const BLUE = '#2f6fd6', BLUE_DARK = '#2558b0';
  let glowTex = null;
  function glowTexture() {
    if (glowTex) return glowTex;
    glowTex = RT.canvasTexture(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(235,244,255,0.75)');
      gr.addColorStop(0.45, 'rgba(200,222,255,0.22)'); gr.addColorStop(1, 'rgba(200,222,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    return glowTex;
  }
  function lamp(o = {}) {
    const L = o.length || 0.78, W = o.width || 0.14;
    const G = new THREE.Group(); G.name = 'ledLamp';
    const blue = new THREE.MeshStandardMaterial({ color: BLUE, roughness: 0.4, emissive: '#3d7dff', emissiveIntensity: 0 }), blueD = RT.plastic(BLUE_DARK, { roughness: 0.45 });
    // handle: a squared-off loop on top (like the photo), then the top cap, the glowing tube and the base cap
    const hw = W * 0.62, hh = 0.13, ht = 0.026;
    G.add(RT.mesh(rbox(hw + ht * 2, ht, ht * 1.4, 0.008), blue).translateY(-ht / 2));
    for (const s of [-1, 1]) { const leg = RT.mesh(rbox(ht, hh, ht * 1.4, 0.008), blue); leg.position.set(s * hw / 2, -hh / 2, 0); G.add(leg); }
    const topY = -hh;
    const capT = RT.mesh(rbox(W * 1.16, 0.075, W * 1.16, 0.02), blue); capT.position.y = topY - 0.0375; G.add(capT);
    const bodyM = new THREE.MeshStandardMaterial({ color: '#c9ced8', emissive: '#f2f7ff', emissiveIntensity: 0, roughness: 0.3, metalness: 0 });
    const body = RT.mesh(rbox(W, L, W, 0.035), bodyM, true); body.position.y = topY - 0.075 - L / 2; G.add(body);
    const botY = topY - 0.075 - L;
    const capB = RT.mesh(rbox(W * 1.22, 0.1, W * 1.22, 0.025), blue); capB.position.y = botY - 0.05; G.add(capB);
    const foot = RT.mesh(rbox(W * 1.3, 0.02, W * 1.3, 0.008), blueD); foot.position.y = botY - 0.1; G.add(foot);
    // light + soft glow card
    const light = new THREE.PointLight('#eaf2ff', 0, o.range || 15, 2);
    light.position.y = body.position.y; G.add(light);
    if (o.shadows) { light.castShadow = true; light.shadow.mapSize.set(512, 512); light.shadow.bias = -0.004; light.shadow.camera.near = 0.15; }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#e8f1ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    glow.position.y = body.position.y; glow.scale.set(1, 1, 1); glow.renderOrder = 8; G.add(glow);
    const LEVELS = [0, 0.16, 0.48, 1];
    G.level = 0;
    G.setLevel = (k, o2 = {}) => {
      const i = Math.max(0, Math.min(3, k)), a = Math.floor(i), f = i - a, v = LEVELS[a] + (LEVELS[Math.min(3, a + 1)] - LEVELS[a]) * f;
      G.level = v;
      bodyM.emissiveIntensity = v > 0 ? 0.22 + v * 1.2 : 0; blue.emissiveIntensity = v * 0.35;
      light.intensity = v * (o2.power ?? o.power ?? 4.2);
      glow.material.opacity = Math.min(1, v * 1.1) * (o2.glow ?? 1);
      const s = (0.55 + v * 2.2) * (o2.glowSize ?? 1); glow.scale.set(s * 0.8, s * 1.3, 1);
      return G;
    };
    // the lamp's own plastic must not block its light (the light sits inside the tube)
    G.traverse((m) => { if (m.isMesh) m.castShadow = false; });
    G.light = light; G.body = body; G.glow = glow;
    G.size = { length: L, width: W, total: hh + 0.075 + L + 0.1, center: body.position.y, bottom: botY - 0.1 };
    return G;
  }

  // ---------------------------------------------------------------------------------
  // WALKIE-TALKIE (generic, no brand). Origin: bottom centre; faces +z.
  // ---------------------------------------------------------------------------------
  function walkie(o = {}) {
    const G = new THREE.Group(); G.name = 'walkie';
    const shell = RT.plastic(o.color || '#2d3237', { roughness: 0.55 }), rub = RT.plastic('#15181b', { roughness: 0.8 });
    const grille = RT.canvasTexture(64, 96, (g) => {
      g.fillStyle = '#2d3237'; g.fillRect(0, 0, 64, 96);
      g.fillStyle = '#9fd28a'; g.fillRect(10, 8, 44, 18); g.fillStyle = '#5e8a50'; g.fillRect(14, 12, 20, 4); g.fillRect(14, 18, 30, 3);
      g.fillStyle = '#111417'; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(12 + x * 8, 40 + y * 9, 2.4, 0, 6.3); g.fill(); }
      g.fillStyle = '#4a5056'; g.fillRect(12, 86, 40, 6);
    });
    G.add(RT.mesh(rbox(0.16, 0.3, 0.07, 0.025), shell).translateY(0.15));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.25), new THREE.MeshStandardMaterial({ map: grille, roughness: 0.6 }));
    face.position.set(0, 0.155, 0.0355); G.add(face);
    const ant = RT.mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.2, 8), rub); ant.position.set(0.045, 0.39, -0.005); G.add(ant);
    G.add(RT.mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.035, 10), rub).translateX(-0.04).translateY(0.315));
    const ptt = RT.mesh(new THREE.BoxGeometry(0.02, 0.07, 0.035), rub); ptt.position.set(-0.085, 0.2, 0); G.add(ptt);
    const ledM = new THREE.MeshStandardMaterial({ color: '#5a1010', emissive: '#ff2a1a', emissiveIntensity: 0 });
    const led = RT.mesh(new THREE.SphereGeometry(0.012, 8, 6), ledM, false); led.position.set(-0.04, 0.33, 0.01); G.add(led);
    G.setTalk = (on, t = 0) => { ledM.emissiveIntensity = on ? 2.2 * (0.75 + 0.25 * Math.sin(t * 20)) : 0; return G; };
    return G;
  }

  // ---------------------------------------------------------------------------------
  // KITCHEN: inside Rhea's house (cheated a little bigger than the outside so cameras fit)
  //   front wall (+z): the door (left) and a window; back wall (−z): the window that is "already open"
  // ---------------------------------------------------------------------------------
  let TX = null;
  function textures() {
    if (TX) return TX;
    const r = RT.rng(404);
    const planks = (base, rows, w = 256) => RT.canvasTexture(w, 256, (g) => {
      const ph = 256 / rows;
      for (let k = 0; k < rows; k++) {
        const v = base + ((r() - 0.5) * 26) | 0; g.fillStyle = `rgb(${v},${(v * 0.9) | 0},${(v * 0.74) | 0})`; g.fillRect(0, k * ph, w, ph);
        g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(0, k * ph + ph - 2, w, 2);
        for (let n = 0; n < 7; n++) { g.fillStyle = `rgba(60,36,18,${0.06 + r() * 0.1})`; g.fillRect(r() * w, k * ph + 3 + r() * (ph - 8), 14 + r() * 50, 1.5); }
        const j = (r() * w) | 0; g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(j, k * ph, 2, ph - 2);
      }
    });
    TX = {
      wall: planks(205, 10), floor: planks(150, 8), ceil: planks(120, 8),
      rug: RT.canvasTexture(256, 256, (g) => {
        g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 256, 256);
        const cols = ['#b5523e', '#d9b25a', '#5f7f9e', '#8a5a3a', '#c9c0a8'];
        for (let i = 15; i >= 0; i--) { g.beginPath(); g.arc(128, 128, 8 + i * 7.5, 0, 6.3); g.fillStyle = cols[i % cols.length]; g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.5; g.stroke(); }
      }),
      drawing: RT.canvasTexture(128, 96, (g) => {
        g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 128, 96);
        g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(108, 16, 10, 0, 6.3); g.fill();
        g.strokeStyle = '#3a7a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 80); g.lineTo(128, 80); g.stroke();
        g.strokeStyle = '#d9a43a'; g.lineWidth = 2; for (let x = 4; x < 128; x += 7) { g.beginPath(); g.moveTo(x, 80); g.lineTo(x + 2, 66); g.stroke(); }
        const person = (x, h, c) => { g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.arc(x, 80 - h, 6, 0, 6.3); g.stroke(); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 86 - h); g.lineTo(x, 80 - h * 0.35); g.moveTo(x - 8, 80 - h * 0.7); g.lineTo(x + 8, 80 - h * 0.7); g.moveTo(x, 80 - h * 0.35); g.lineTo(x - 6, 80); g.moveTo(x, 80 - h * 0.35); g.lineTo(x + 6, 80); g.stroke(); };
        person(40, 44, '#3a6fbf'); person(70, 32, '#c0392b');
        g.fillStyle = '#c0392b'; g.font = 'bold 13px sans-serif'; g.fillText('ME + RHEA', 22, 20);
      }),
      calendar: RT.canvasTexture(96, 128, (g) => {
        g.fillStyle = '#efe9da'; g.fillRect(0, 0, 96, 128); g.fillStyle = '#8a3a2a'; g.fillRect(0, 0, 96, 26);
        g.fillStyle = '#fff'; g.font = 'bold 14px sans-serif'; g.fillText('HARVEST', 14, 18);
        g.strokeStyle = '#bdb4a0'; for (let x = 0; x <= 7; x++) { g.beginPath(); g.moveTo(6 + x * 12, 32); g.lineTo(6 + x * 12, 122); g.stroke(); } for (let y = 0; y <= 6; y++) { g.beginPath(); g.moveTo(6, 32 + y * 15); g.lineTo(90, 32 + y * 15); g.stroke(); }
        g.strokeStyle = '#c0392b'; g.lineWidth = 2.5; g.beginPath(); g.arc(48, 70, 7, 0, 6.3); g.stroke();
      }),
      night: RT.canvasTexture(512, 256, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#040a1e'); gr.addColorStop(0.62, '#13244a'); gr.addColorStop(0.64, '#0b1020'); gr.addColorStop(1, '#05070c');
        g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
        g.strokeStyle = 'rgba(95,227,255,0.22)'; g.lineWidth = 1;
        for (let x = 0; x < 512; x += 26) for (let y = 8; y < 150; y += 22) { g.beginPath(); for (let k = 0; k < 7; k++) { const a = k * Math.PI / 3, px = x + ((y / 22) % 2) * 13 + Math.cos(a) * 12, py = y + Math.sin(a) * 11; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
        g.fillStyle = '#dfe8ff'; g.beginPath(); g.arc(400, 46, 12, 0, 6.3); g.fill();
        g.fillStyle = '#0d1426'; for (let x = 0; x < 512; x += 3) { const h = 6 + Math.sin(x * 0.21) * 3 + Math.sin(x * 0.05) * 4; g.fillRect(x, 160 - h, 3, h + 2); }
        g.fillStyle = '#1a1208'; g.fillRect(250, 118, 8, 44); g.fillRect(240, 118, 28, 4);
      }),
    };
    for (const k of ['wall', 'floor', 'ceil']) { TX[k].wrapS = TX[k].wrapT = THREE.RepeatWrapping; }
    return TX;
  }

  function kitchen(o = {}) {
    const X = textures(), G = new THREE.Group(); G.name = 'kitchen';
    const W = 7.6, D = 6.4, H = 3.4, BEAM_Y = 3.05;
    const mat = (tex, rx, ry, color, extra = {}) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial(Object.assign({ map: t, color: color || '#ffffff', roughness: 0.85 }, extra)); };
    const wood = RT.plastic('#8a6444', { roughness: 0.8 }), woodD = RT.plastic('#5e4330', { roughness: 0.85 }), trim = RT.plastic('#e7dfcc', { roughness: 0.8 });
    const iron = RT.metal('#2f2f33', { roughness: 0.6 }), tin = RT.metal('#a9adb2', { roughness: 0.4 });
    const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, sh = true) => { const me = RT.mesh(geo, m, sh); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); G.add(me); return me; };
    const box = (w, h, d, m, x, y, z, rx, ry, rz) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
    // floor, ceiling, beams
    box(W, 0.12, D, mat(X.floor, 2.2, 1.8, '#c9a27a'), 0, -0.06, 0);
    box(W, 0.12, D, mat(X.ceil, 2.2, 1.8, '#9c8466'), 0, H + 0.06, 0);
    for (const z of [-2.1, -0.2, 1.7]) box(W, 0.26, 0.24, woodD, 0, BEAM_Y + 0.13, z);
    // walls with openings: front (+z) door + window, back (−z) window; walls are split into pieces around the holes
    const wallM = mat(X.wall, 1, 1, '#e8dcc4');
    const wallPiece = (x0, x1, y0, y1, z, axis = 'z') => {
      const w = x1 - x0, h = y1 - y0; if (w <= 0.01 || h <= 0.01) return;
      const m = wallM.clone(); m.map = wallM.map.clone(); m.map.needsUpdate = true; m.map.repeat.set(w / 3.2, h / 3.2); m.map.offset.set(x0 / 3.2, y0 / 3.2);
      if (axis === 'z') box(w, h, 0.16, m, (x0 + x1) / 2, (y0 + y1) / 2, z); else box(0.16, h, w, m, z, (y0 + y1) / 2, (x0 + x1) / 2);
    };
    const DOOR = { x: -2.0, w: 1.25, h: 2.4 }, FWIN = { x: 1.7, w: 1.2, y0: 1.0, y1: 2.1 }, BWIN = { x: 1.2, w: 1.5, y0: 0.7, y1: 2.3 };
    // front wall
    wallPiece(-W / 2, DOOR.x - DOOR.w / 2, 0, H, D / 2); wallPiece(DOOR.x + DOOR.w / 2, FWIN.x - FWIN.w / 2, 0, H, D / 2); wallPiece(FWIN.x + FWIN.w / 2, W / 2, 0, H, D / 2);
    wallPiece(DOOR.x - DOOR.w / 2, DOOR.x + DOOR.w / 2, DOOR.h, H, D / 2);
    wallPiece(FWIN.x - FWIN.w / 2, FWIN.x + FWIN.w / 2, 0, FWIN.y0, D / 2); wallPiece(FWIN.x - FWIN.w / 2, FWIN.x + FWIN.w / 2, FWIN.y1, H, D / 2);
    // back wall
    wallPiece(-W / 2, BWIN.x - BWIN.w / 2, 0, H, -D / 2); wallPiece(BWIN.x + BWIN.w / 2, W / 2, 0, H, -D / 2);
    wallPiece(BWIN.x - BWIN.w / 2, BWIN.x + BWIN.w / 2, 0, BWIN.y0, -D / 2); wallPiece(BWIN.x - BWIN.w / 2, BWIN.x + BWIN.w / 2, BWIN.y1, H, -D / 2);
    // side walls
    wallPiece(-D / 2, D / 2, 0, H, -W / 2, 'x'); wallPiece(-D / 2, D / 2, 0, H, W / 2, 'x');
    // skirting + wainscot rail
    for (const [x, z, w, d] of [[0, D / 2 - 0.1, W, 0.04], [0, -D / 2 + 0.1, W, 0.04], [-W / 2 + 0.1, 0, 0.04, D], [W / 2 - 0.1, 0, 0.04, D]]) { box(w, 0.16, d, woodD, x, 0.08, z); box(w, 0.06, d, trim, x, 1.05, z); }
    // door frame + the door (hinged on its left edge, opens inward)
    for (const s of [-1, 1]) box(0.12, DOOR.h + 0.1, 0.22, trim, DOOR.x + s * (DOOR.w / 2 + 0.04), (DOOR.h + 0.1) / 2, D / 2);
    box(DOOR.w + 0.3, 0.12, 0.22, trim, DOOR.x, DOOR.h + 0.06, D / 2);
    const doorPivot = new THREE.Group(); doorPivot.position.set(DOOR.x - DOOR.w / 2, 0, D / 2 - 0.05); G.add(doorPivot);
    const doorM = mat(X.wall, 0.4, 0.75, '#8a5e3c');
    const door = RT.mesh(new THREE.BoxGeometry(DOOR.w - 0.04, DOOR.h - 0.04, 0.08), doorM); door.position.set(DOOR.w / 2, DOOR.h / 2, 0); doorPivot.add(door);
    const knob = RT.ball(0.05, RT.metal('#c9a64a')); knob.position.set(DOOR.w - 0.18, 1.1, -0.07); doorPivot.add(knob);
    // window frames, glass (front closed, back open: lower sash pushed up), curtains
    const frame = (wx, wW, y0, y1, z, open) => {
      for (const s of [-1, 1]) box(0.1, y1 - y0 + 0.1, 0.22, trim, wx + s * (wW / 2 + 0.03), (y0 + y1) / 2, z);
      box(wW + 0.26, 0.1, 0.22, trim, wx, y1 + 0.05, z); box(wW + 0.36, 0.08, 0.34, trim, wx, y0 - 0.02, z + (z > 0 ? -0.08 : 0.08));
      const glassM = RT.plastic('#7d93ad', { roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false });
      const sashH = (y1 - y0) / 2;
      if (open) { box(wW - 0.06, sashH, 0.03, glassM, wx, y1 - sashH / 2, z + 0.03); box(wW - 0.06, 0.06, 0.06, trim, wx, y1 - sashH, z + 0.04); box(wW - 0.06, 0.05, 0.05, trim, wx, y1 - sashH * 0.5 - 0.0, z + 0.03); }
      else { box(wW - 0.06, y1 - y0 - 0.04, 0.03, glassM, wx, (y0 + y1) / 2, z); box(wW - 0.06, 0.06, 0.06, trim, wx, (y0 + y1) / 2, z); box(0.05, y1 - y0, 0.05, trim, wx, (y0 + y1) / 2, z); }
    };
    frame(FWIN.x, FWIN.w, FWIN.y0, FWIN.y1, D / 2, false); frame(BWIN.x, BWIN.w, BWIN.y0, BWIN.y1, -D / 2, true);
    const curtainM = RT.plastic('#d9c27a', { roughness: 0.85, side: THREE.DoubleSide }), curtainB = RT.plastic('#c97a66', { roughness: 0.85, side: THREE.DoubleSide });
    const curtains = [];
    const curtainPair = (wx, wW, y1, z, m) => { for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.15, 1, 6), m); c.position.set(wx + s * (wW / 2 - 0.08), y1 - 0.55, z + (z > 0 ? -0.14 : 0.14)); c.castShadow = true; G.add(c); curtains.push({ c, s, base: c.geometry.attributes.position.array.slice() }); } box(wW + 0.6, 0.04, 0.04, woodD, wx, y1 + 0.03, z + (z > 0 ? -0.15 : 0.15)); };
    curtainPair(FWIN.x, FWIN.w, FWIN.y1, D / 2, curtainM); curtainPair(BWIN.x, BWIN.w, BWIN.y1, -D / 2, curtainB);
    // the table, three chairs, a rug
    const TABLE = new THREE.Vector3(-0.3, 0.98, -0.2);
    box(2.0, 0.1, 1.15, wood, TABLE.x, TABLE.y - 0.05, TABLE.z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.1, TABLE.y - 0.1, 0.1, woodD, TABLE.x + sx * 0.88, (TABLE.y - 0.1) / 2, TABLE.z + sz * 0.47);
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), new THREE.MeshStandardMaterial({ map: X.rug, roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(TABLE.x, 0.012, TABLE.z); rug.receiveShadow = true; G.add(rug);
    const CHAIRS = [];
    const chair = (x, z, yaw) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; G.add(g);
      const p = (geo, m, px, py, pz) => { const me = RT.mesh(geo, m); me.position.set(px, py, pz); g.add(me); };
      p(new THREE.BoxGeometry(0.62, 0.08, 0.6), wood, 0, 0.62, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) p(new THREE.BoxGeometry(0.07, 0.62, 0.07), woodD, sx * 0.25, 0.31, sz * 0.24);
      for (const sx of [-1, 1]) p(new THREE.BoxGeometry(0.07, 0.8, 0.07), woodD, sx * 0.25, 1.05, -0.26);
      p(new THREE.BoxGeometry(0.58, 0.16, 0.05), wood, 0, 1.28, -0.26); p(new THREE.BoxGeometry(0.58, 0.1, 0.05), wood, 0, 0.98, -0.26);
      CHAIRS.push({ x, z, yaw, group: g });
    };
    chair(TABLE.x - 0.45, TABLE.z - 0.95, 0); chair(TABLE.x + 0.55, TABLE.z + 0.98, Math.PI + 0.25); chair(TABLE.x - 1.35, TABLE.z + 0.05, Math.PI / 2 + 0.1);
    // on the table: a tin cup, a bread board, a folded cloth
    add(new THREE.CylinderGeometry(0.07, 0.06, 0.15, 12), tin, TABLE.x + 0.55, TABLE.y + 0.075, TABLE.z - 0.25);
    box(0.5, 0.04, 0.32, RT.plastic('#b48a5a'), TABLE.x - 0.55, TABLE.y + 0.02, TABLE.z - 0.15);
    add(new THREE.SphereGeometry(0.16, 12, 8), RT.plastic('#c98f4a', { roughness: 0.8 }), TABLE.x - 0.55, TABLE.y + 0.09, TABLE.z - 0.15).scale.set(1.3, 0.55, 0.9);
    box(0.36, 0.03, 0.3, RT.plastic('#7ea0c4'), TABLE.x + 0.75, TABLE.y + 0.015, TABLE.z + 0.28, 0, 0.3, 0);
    // the hook over the table (on the middle beam) where Mom hangs the lamp
    const HOOK = new THREE.Vector3(TABLE.x + 0.15, BEAM_Y - 0.17, -0.2);
    add(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 6), iron, HOOK.x, BEAM_Y - 0.06, HOOK.z);
    const hk = add(new THREE.TorusGeometry(0.05, 0.014, 6, 14, Math.PI * 1.3), iron, HOOK.x, HOOK.y + 0.04, HOOK.z, 0, 0, Math.PI * 1.15);
    // stove (left wall) with its pipe, a kettle, a wood box
    const ST = new THREE.Vector3(-W / 2 + 0.75, 0, -1.6);
    box(1.0, 0.9, 0.8, iron, ST.x, 0.55, ST.z); box(1.08, 0.08, 0.88, RT.metal('#3a3a3e', { roughness: 0.5 }), ST.x, 1.04, ST.z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.08, 0.12, 0.08, iron, ST.x + sx * 0.42, 0.06, ST.z + sz * 0.32);
    const fire = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({ color: '#ff8a3a', transparent: true, opacity: 0 })); fire.position.set(ST.x + 0.505, 0.55, ST.z); fire.rotation.y = Math.PI / 2; G.add(fire);
    add(new THREE.CylinderGeometry(0.1, 0.1, H - 1.0, 10), RT.metal('#4a4a4e', { roughness: 0.5 }), ST.x - 0.1, 1.05 + (H - 1.0) / 2, ST.z);
    add(new THREE.CylinderGeometry(0.16, 0.2, 0.22, 14), RT.metal('#6a7a7e', { roughness: 0.35 }), ST.x + 0.2, 1.19, ST.z + 0.15);
    box(0.7, 0.45, 0.5, wood, ST.x + 0.1, 0.225, ST.z + 1.1);
    for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 7), RT.plastic('#7b5a3a'), ST.x + 0.1 + (i - 2) * 0.13, 0.5, ST.z + 1.1, 0, 0, Math.PI / 2);
    // counter with a basin + shelves (right wall)
    const CX = W / 2 - 0.4;
    box(0.75, 0.95, 2.6, wood, CX, 0.475, -0.9); box(0.82, 0.07, 2.7, RT.plastic('#b9a07a'), CX - 0.02, 0.985, -0.9);
    add(new THREE.CylinderGeometry(0.3, 0.24, 0.2, 16), tin, CX - 0.05, 1.1, -1.6);
    for (const y of [1.75, 2.3]) { box(0.36, 0.05, 2.4, woodD, W / 2 - 0.2, y, -0.9); }
    const jarC = ['#c97a3a', '#e0c060', '#7aa04a', '#b04a3a', '#e8e0d0'];
    for (let i = 0; i < 7; i++) add(new THREE.CylinderGeometry(0.08, 0.08, 0.2 + (i % 3) * 0.05, 10), RT.plastic(jarC[i % 5], { roughness: 0.4 }), W / 2 - 0.2, 1.88 + (i % 3) * 0.025, -1.9 + i * 0.33);
    for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), RT.plastic('#e8e4da'), W / 2 - 0.22, 2.44, -1.6 + i * 0.36, 0, 0, Math.PI / 2 - 0.2);
    // wall pieces: Pip's drawing, a calendar, coat pegs with Pip's little coat
    const sheet = (tex, w, h, x, y, z, ry) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); s.position.set(x, y, z); s.rotation.y = ry; s.receiveShadow = true; G.add(s); return s; };
    sheet(X.drawing, 0.62, 0.46, W / 2 - 0.09, 1.55, 1.0, -Math.PI / 2);
    sheet(X.calendar, 0.4, 0.54, -0.6, 1.9, D / 2 - 0.09, Math.PI);
    box(1.1, 0.08, 0.06, woodD, -W / 2 + 0.09, 1.95, 1.9, 0, Math.PI / 2, 0);
    for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), woodD, -W / 2 + 0.16, 1.95, 1.5 + i * 0.4, 0, 0, Math.PI / 2);
    box(0.12, 0.7, 0.5, RT.plastic('#c0392b', { roughness: 0.85 }), -W / 2 + 0.17, 1.6, 1.9);
    box(0.14, 0.9, 0.6, RT.plastic('#3a6fbf', { roughness: 0.85 }), -W / 2 + 0.18, 1.5, 2.3);
    // porch boards outside the door + the night outside (backdrop cards seen through the door and the windows)
    box(4.2, 0.1, 2.6, mat(X.floor, 1.2, 0.8, '#a88a66'), DOOR.x + 0.6, -0.05, D / 2 + 1.35);
    const nightM = new THREE.MeshBasicMaterial({ map: X.night, fog: false });
    const card = (w, h, x, y, z, ry) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(w, h), nightM); c.position.set(x, y, z); c.rotation.y = ry; G.add(c); return c; };
    card(26, 13, 0, 2.6, D / 2 + 7, Math.PI); card(26, 13, 0, 2.6, -D / 2 - 7, 0);
    // outside: grass all round (seen from the porch and from the back yard), a picket fence, the Capital's hidden camera
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), RT.plastic('#26361f', { roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.015; grass.receiveShadow = true; G.add(grass);
    const picket = RT.plastic('#b9b2a0', { roughness: 0.85 });
    for (let i = 0; i < 28; i++) { const x = -7 + i * 0.5; box(0.14, 0.95, 0.06, picket, x, 0.47, D / 2 + 4.6); box(0.14, 0.95, 0.06, picket, x, 0.47, -D / 2 - 5.2); }
    for (const z of [D / 2 + 4.55, -D / 2 - 5.15]) for (const y of [0.3, 0.75]) box(14, 0.08, 0.05, picket, -0.25, y, z);
    const cam = new THREE.Group(); cam.position.set(W / 2 - 0.2, 2.33, 0.12); cam.rotation.y = -Math.PI / 2 - 0.35; G.add(cam);
    cam.add(RT.mesh(new THREE.SphereGeometry(0.075, 14, 10), RT.plastic('#15171a', { roughness: 0.3 })).translateY(0.075));
    const lens = RT.mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.06, 12), RT.metal('#2a2e33')); lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.075, 0.07); cam.add(lens);
    const eye = RT.mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshStandardMaterial({ color: '#400', emissive: '#ff2a1a', emissiveIntensity: 2.2 }), false); eye.position.set(0, 0.075, 0.1); cam.add(eye);
    // update: door swing, curtains move in the breeze from the open back window, stove glow
    G.update = (t, u = {}) => {
      doorPivot.rotation.y = (u.door ?? 1) * 1.45;   // opens inward
      const amt = u.curtains ?? 1;
      for (const k of curtains) {
        const pa = k.c.geometry.attributes.position, b = k.base;
        for (let i = 0; i < pa.count; i++) { const y = b[i * 3 + 1], w = (0.575 - y) / 1.15; pa.setZ(i, b[i * 3 + 2] + Math.sin(t * 2.3 + y * 3 + k.s) * 0.05 * w * amt); pa.setX(i, b[i * 3] + Math.sin(t * 1.7 + k.s * 2) * 0.03 * w * amt); }
        pa.needsUpdate = true;
      }
      fire.material.opacity = u.stove ?? 0; eye.material.emissiveIntensity = 1.4 + Math.sin(t * 5) * 0.8;
    };
    G.update(0);
    G.spots = {
      W, D, H, BEAM_Y, TABLE, HOOK, CHAIRS, STOVE: ST, CAM: cam.position.clone(),
      DOOR: new THREE.Vector3(DOOR.x, 0, D / 2), DOOR_W: DOOR.w, PORCH: new THREE.Vector3(DOOR.x, 0, D / 2 + 1.3),
      BACK_WIN: new THREE.Vector3(BWIN.x, BWIN.y0, -D / 2), BWIN, FWIN,
    };
    G.doorPivot = doorPivot;
    return G;
  }

  const MOODS = {
    // inside at night: almost no ambient light, a thin blue moonbeam through the back window; the lamp does the rest
    kitchenNight: { top: '#050b24', horizon: '#1b2c58', sunCol: '#9fb8ff', sunDir: [0.3, 0.55, -0.78], sunDisc: 0, moon: 1,
      fog: '#0c1630', fogNear: 40, fogFar: 400, hemiSky: '#3c4f86', hemiGround: '#1d1812', hemi: 0.3,
      sun: '#9fb4ff', sunI: 0.55, fill: '#6f85c8', fillI: 0.14, exposure: 1.3 },
    // outside Rhea's house at night (porch, back yard): moonlight on the walls
    porchNight: { top: '#050b24', horizon: '#1b2c58', sunCol: '#9fb8ff', sunDir: [0.35, 0.6, 0.72], sunDisc: 0, moon: 1,
      fog: '#0c1630', fogNear: 30, fogFar: 300, hemiSky: '#4a5f9c', hemiGround: '#1a2016', hemi: 0.55,
      sun: '#a9bcff', sunI: 0.75, fill: '#7f95d8', fillI: 0.3, exposure: 1.3 },
    // sunrise in the Arena: low warm sun from the east (+x, behind Rhea's house), pink-gold sky, long shadows
    dawn: { top: '#5a72ad', horizon: '#ffc79a', sunCol: '#ffb070', sunDir: [0.82, 0.16, 0.3], sunDisc: 1,
      fog: '#f0c0a0', fogNear: 90, fogFar: 1000, hemiSky: '#c4d2ff', hemiGround: '#6b5a3a', hemi: 0.72,
      sun: '#ffc48a', sunI: 1.7, fill: '#ffd6c0', fillI: 0.45, exposure: 1.2 },
  };

  RT.ep4 = { lamp, walkie, kitchen, MOODS };
})();
