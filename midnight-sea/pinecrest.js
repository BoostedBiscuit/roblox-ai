// =====================================================================================
// pinecrest.js: STUCK WITH YOU sets (Pinecrest, a snowy mountain town) + the red thread effects.
//   const pc = RT.pine.town(scene)                 the town: our street (Juno's house at the top; across the road the library,
//                                                   Wren's house, Nara's house), the school, the frozen lake + ice rink, the
//                                                   cable car, the ski lift, pines, mountains. pc.spots (world positions),
//                                                   pc.update(t, { night, snowAround: camera, cableU, liftT }), pc.setNight(k)
//   const attic = RT.pine.attic(scene, { at })     Nara's attic bedroom (curtains, alarm clock, calendar, cake)
//   const hall = RT.pine.hallway(scene, { at })    the school hallway (lockers, tall windows onto the snowy yard)
//   const lib = RT.pine.library(scene, { at })     the cosy log library (fireplace, short shelf rows, reading table)
//   const th = RT.pine.thread(scene, { radius })   a red thread: th.set(points, k, glow) draws the curve through points up
//                                                   to fraction k (0..1) with a spark at its head; th.hide()
//   RT.pine.knot(material, messy, size)            a small bow knot (messy: uneven loops, one long tail)
//   RT.pine.band(ch, side, material, o)            a string/thread band around a character's wrist with a knot on top
// =====================================================================================
(function () {
  'use strict';
  const RT = window.RT, V3 = (x, y, z) => new THREE.Vector3(x, y, z), { clamp, lerp } = RT;

  // ---------- shared materials and textures ----------
  const snowM = new THREE.MeshStandardMaterial({ color: '#f3f6fa', roughness: 0.92 });
  const snowRoofM = new THREE.MeshStandardMaterial({ color: '#f6f8fb', roughness: 0.9 });
  const darkWoodM = RT.plastic('#3a2a20', { roughness: 0.85 });
  const trimM = RT.plastic('#f1eee6', { roughness: 0.8 });
  const sidingTex = (col, seed) => { const t = RT.canvasTexture(256, 256, (g) => { const r = RT.rng(seed); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 21) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, y, 256, 2); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, y + 2, 256, 3); }
    for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.04})`; g.fillRect(r() * 256, r() * 256, 20 + r() * 60, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const logTex = (seed) => { const t = RT.canvasTexture(256, 256, (g) => { const r = RT.rng(seed); g.fillStyle = '#7a5134'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) { const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, '#5a3a24'); gr.addColorStop(0.25, '#8e6242'); gr.addColorStop(0.7, '#7a5134'); gr.addColorStop(1, '#3e2818'); g.fillStyle = gr; g.fillRect(0, y, 256, 32);
      for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(40,24,12,${0.15 + r() * 0.15})`; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y + 8 + r() * 16); g.lineTo(256, y + 8 + r() * 16); g.stroke(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const textTex = (lines, o = {}) => RT.canvasTexture(o.w || 512, o.h || 128, (g) => {
    const W = o.w || 512, Hh = o.h || 128; g.fillStyle = o.bg || '#2a3a2e'; g.fillRect(0, 0, W, Hh); g.strokeStyle = o.border || '#d9c27a'; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, Hh - 16);
    g.fillStyle = o.ink || '#f1e2b0'; g.textAlign = 'center';
    lines.forEach((tx, i) => { let px = o.px || 56; g.font = `800 ${px}px "DejaVu Serif", Georgia, serif`; const w = g.measureText(tx).width; if (w > W - 60) { px = Math.floor(px * (W - 60) / w); g.font = `800 ${px}px "DejaVu Serif", Georgia, serif`; }
      g.fillText(tx, W / 2, (Hh / (lines.length + 1)) * (i + 1) + px * 0.35); });
  });
  const windowM = () => new THREE.MeshStandardMaterial({ color: '#3a4a5e', roughness: 0.15, metalness: 0.3, emissive: '#ffc070', emissiveIntensity: 0 });

  function Batch() {
    const b = {};
    return { add(mat, geo, m) { (b[mat.uuid] = b[mat.uuid] || { mat, items: [] }).items.push({ geo, matrix: m }); },
      build(group, shadows = true) { for (const k in b) group.add(RT.mesh(RT.mergeGeometries(b[k].items), b[k].mat, shadows)); } };
  }
  const M = (x, y, z, rx, ry, rz, sx, sy, sz) => RT.mat4(x, y, z, rx, ry, rz, sx, sy, sz);

  // ---------- the knot and the wrist band ----------
  function knot(mat, messy = true, s = 0.06) {
    const g = new THREE.Group();
    const bead = RT.mesh(new THREE.SphereGeometry(0.34 * s, 10, 8), mat, false); g.add(bead);
    const loop = (R, x, y, rz, rx) => { const l = RT.mesh(new THREE.TorusGeometry(R * s, 0.13 * s, 6, 16), mat, false); l.scale.set(1, 0.62, 1); l.position.set(x * s, y * s, 0); l.rotation.set(rx, 0, rz); g.add(l); };
    const tail = (L, x, rz) => { const t = RT.mesh(new THREE.BoxGeometry(0.2 * s, L * s, 0.16 * s), mat, false); t.position.set(x * s + Math.sin(rz) * L * s / 2, -Math.cos(rz) * L * s / 2, 0); t.rotation.z = rz; g.add(t); };
    if (messy) { loop(0.58, -0.62, 0.18, 0.55, 0.15); loop(0.85, 0.78, 0.42, -0.85, -0.35); tail(1.9, 0.1, 0.32); tail(0.55, -0.1, -0.55); }
    else { loop(0.55, -0.6, 0.12, 0.3, 0); loop(0.55, 0.6, 0.12, -0.3, 0); tail(0.8, 0.12, 0.25); tail(0.8, -0.12, -0.25); }
    return g;
  }
  // a band around the wrist (in the arm's stud units), knot on the back of the hand side facing the camera (+z)
  function band(ch, side, mat, o = {}) {
    const d = ch.rig.dims, hand = side === 'L' ? ch.rig.handL : ch.rig.handR, g = new THREE.Group();
    const w = d.aw + (o.pad ?? 0.07), dp = d.ad + (o.pad ?? 0.07), t = o.t || 0.06, h = o.h || 0.1;
    for (const [bw, bd, x, z] of [[w, t, 0, dp / 2], [w, t, 0, -dp / 2], [t, dp, w / 2, 0], [t, dp, -w / 2, 0]]) { const b = RT.mesh(new THREE.BoxGeometry(bw + (bd === t ? t : 0), h, bd), mat, false); b.position.set(x, 0, z); g.add(b); }
    const k = knot(mat, o.messy !== false, o.knot || 0.16); k.position.set(0, 0, dp / 2 + 0.04); g.add(k); g.userData.knot = k; g.userData.faces = [[0, 0, dp / 2 + 0.04, 0], [0, 0, -dp / 2 - 0.04, Math.PI], [w / 2 + 0.04, 0, 0, Math.PI / 2], [-w / 2 - 0.04, 0, 0, -Math.PI / 2]];
    g.position.y = o.y ?? 0.17; hand.add(g); return g;
  }

  // ---------- a red thread (glowing tube along a curve, drawn up to k, spark at the head) ----------
  const sparkTex = RT.canvasTexture(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,120,110,0.9)'); gr.addColorStop(1, 'rgba(255,40,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  function thread(scene, o = {}) {
    const coreM = new THREE.MeshBasicMaterial({ color: o.color || '#ff3030', toneMapped: false });
    const haloM = new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const core = new THREE.Mesh(new THREE.BufferGeometry(), coreM), halo = new THREE.Mesh(new THREE.BufferGeometry(), haloM);
    core.userData.noClip = halo.userData.noClip = true; halo.userData.noDepth = true;
    const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    spark.userData.noDepth = true; spark.userData.noClip = true;
    const G = new THREE.Group(); G.add(core, halo, spark); scene.add(G); G.visible = false;
    let key = '';
    return {
      group: G, core, coreM, spark,
      set(pts, k = 1, glow = 1, r = o.radius || 0.014) {
        G.visible = k > 0.001; if (!G.visible) return;
        const c = new THREE.CatmullRomCurve3(pts.map((p) => p.clone()), false, 'centripetal'), n = Math.max(8, Math.round(pts.length * 14 * k));
        const sp = []; for (let i = 0; i <= n; i++) sp.push(c.getPoint((i / n) * k));
        const sig = sp.map((p) => p.x.toFixed(3) + p.y.toFixed(3) + p.z.toFixed(3)).join('') + r + glow;
        if (sig !== key) { key = sig; const cc = new THREE.CatmullRomCurve3(sp);
          core.geometry.dispose(); core.geometry = new THREE.TubeGeometry(cc, n, r, 5, false);
          halo.geometry.dispose(); halo.geometry = new THREE.TubeGeometry(cc, n, r * 3.2, 6, false); }
        coreM.color.set(glow > 0.5 ? '#ff2e2e' : '#e0353a'); haloM.opacity = 0.28 * glow; halo.visible = glow > 0.05;
        spark.visible = k < 0.999 && o.spark !== false; if (spark.visible) { spark.position.copy(sp[sp.length - 1]); spark.scale.setScalar((o.sparkSize || 0.5) * (0.8 + 0.2 * Math.sin(k * 60))); }
      },
      hide() { G.visible = false; },
    };
  }

  // ---------- a house (gable facing the street) ----------
  // local: front at +z, width along x. Returns the group + world-space spots (door, windows, sill, attic window)
  function house(parent, o) {
    const g = new THREE.Group(); g.position.set(o.x, 0, o.z); g.rotation.y = o.ry || 0; parent.add(g);
    const w = o.w || 7, d = o.d || 7, h = o.h || 3.8, rise = o.rise || w * 0.5;
    const wall = new THREE.MeshStandardMaterial({ map: o.log ? logTex(o.seed || 1) : sidingTex(o.col || '#c9b48a', o.seed || 1), roughness: 0.9 });
    wall.map.repeat.set(w / 4, h / 4);
    const body = RT.mesh(new THREE.BoxGeometry(w, h, d), wall); body.position.y = h / 2; g.add(body);
    const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rise); tri.lineTo(-w / 2, 0);
    for (const s of [1, -1]) { const gm = RT.mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.2, bevelEnabled: false }), wall); gm.position.set(0, h, s * d / 2 - (s > 0 ? 0.2 : 0)); g.add(gm); }
    const slope = Math.atan2(rise, w / 2), len = Math.hypot(w / 2, rise) + 0.55, roofCol = RT.plastic(o.roof || '#4a3a34', { roughness: 0.8 });
    for (const s of [-1, 1]) {
      const rf = RT.mesh(new THREE.BoxGeometry(len, 0.22, d + 0.8), roofCol); rf.position.set(s * (w / 4 + 0.12), h + rise / 2 + 0.05, 0); rf.rotation.z = -s * slope; g.add(rf);
      const sn = RT.mesh(new THREE.BoxGeometry(len - 0.08, 0.26, d + 0.7), snowRoofM); sn.position.set(s * (w / 4 + 0.12) - s * Math.sin(slope) * 0.2, h + rise / 2 + 0.05 + Math.cos(slope) * 0.22, 0); sn.rotation.z = -s * slope; g.add(sn);
    }
    const ch = RT.mesh(new THREE.BoxGeometry(0.8, 1.8, 0.8), RT.plastic('#7a5a4a', { roughness: 0.9 })); ch.position.set(-w * 0.22, h + rise * 0.62, -d * 0.2); g.add(ch);
    const chs = RT.mesh(new THREE.BoxGeometry(0.9, 0.18, 0.9), snowRoofM); chs.position.set(-w * 0.22, h + rise * 0.62 + 0.95, -d * 0.2); g.add(chs);
    // door + small porch (deck, two steps, lamp)
    const dx = o.doorX ?? -w * 0.18;
    const door = RT.mesh(new THREE.BoxGeometry(1.15, 2.2, 0.12), RT.plastic(o.doorCol || '#5a3a2a', { roughness: 0.6 })); door.position.set(dx, 1.1 + 0.3, d / 2 + 0.06); g.add(door);
    const knob = RT.mesh(new THREE.SphereGeometry(0.06, 8, 6), RT.metal('#d8c080'), false); knob.position.set(dx + 0.38, 1.35, d / 2 + 0.14); g.add(knob);
    const deck = RT.mesh(new THREE.BoxGeometry(2.4, 0.3, 1.5), darkWoodM); deck.position.set(dx, 0.15, d / 2 + 0.75); g.add(deck);
    const deckSnow = RT.mesh(new THREE.BoxGeometry(2.4, 0.06, 1.5), snowM); deckSnow.position.set(dx, 0.32, d / 2 + 0.75); g.add(deckSnow);
    const step = RT.mesh(new THREE.BoxGeometry(1.6, 0.15, 0.5), snowM); step.position.set(dx, 0.075, d / 2 + 1.75); g.add(step);
    const lampM = new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffb050', emissiveIntensity: 0.2 });
    const lamp = RT.mesh(new THREE.BoxGeometry(0.22, 0.32, 0.22), lampM, false); lamp.position.set(dx + 0.9, 2.3, d / 2 + 0.15); g.add(lamp);
    // windows (front): ground floor on both sides of the door; one attic window in the gable
    const wins = [], wm = windowM();
    const win = (x, y, ww, hh) => {
      const fr = RT.mesh(new THREE.BoxGeometry(ww + 0.22, hh + 0.22, 0.1), trimM, false); fr.position.set(x, y, d / 2 + 0.05); g.add(fr);
      const gl = RT.mesh(new THREE.BoxGeometry(ww, hh, 0.12), wm, false); gl.position.set(x, y, d / 2 + 0.07); g.add(gl);
      const mul = RT.mesh(new THREE.BoxGeometry(0.06, hh, 0.14), trimM, false); mul.position.set(x, y, d / 2 + 0.08); g.add(mul);
      const mul2 = RT.mesh(new THREE.BoxGeometry(ww, 0.06, 0.14), trimM, false); mul2.position.set(x, y, d / 2 + 0.08); g.add(mul2);
      const sill = RT.mesh(new THREE.BoxGeometry(ww + 0.4, 0.1, 0.34), trimM, false); sill.position.set(x, y - hh / 2 - 0.12, d / 2 + 0.17); g.add(sill);
      const ss = RT.mesh(new THREE.BoxGeometry(ww + 0.36, 0.07, 0.3), snowM, false); ss.position.set(x, y - hh / 2 - 0.035, d / 2 + 0.17); g.add(ss);
      if (o.shutters) for (const s of [-1, 1]) { const sh = RT.mesh(new THREE.BoxGeometry(0.42, hh + 0.1, 0.08), RT.plastic(o.shutters), false); sh.position.set(x + s * (ww / 2 + 0.36), y, d / 2 + 0.06); g.add(sh); }
      wins.push({ x, y, sillY: y - hh / 2, ww, hh });
    };
    win(w * 0.26, 1.85, 1.4, 1.3); if (o.winLeft !== false) win(-w * 0.18 - 1.9 < -w / 2 + 0.6 ? -w * 0.4 : -w * 0.18 - 1.9, 1.85, 1.1, 1.3);
    win(0, h + rise * 0.36, 1.0, 1.0);
    // snow drifts at the base
    const drift = RT.mesh(RT.roundedBoxGeometry(w + 0.6, 0.45, 0.8, 0.2, 2), snowM); drift.position.set(0, 0.12, d / 2 + 0.25); drift.scale.x = 0.98; g.add(drift);
    if (o.sign) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(o.signW || 4.6, (o.signW || 4.6) / 4), new THREE.MeshStandardMaterial({ map: textTex([o.sign], { w: 512, h: 128, px: 52 }), roughness: 0.6 })); sg.position.set(0, 3.05, d / 2 + 0.13); g.add(sg); }
    g.updateMatrixWorld(true);
    const W = (x, y, z) => V3(x, y, z).applyMatrix4(g.matrixWorld);
    const spots = { door: W(dx, 0.32, d / 2 + 0.75), doorFace: W(dx, 1.4, d / 2 + 0.12), step: W(dx, 0, d / 2 + 2.3), lamp: W(dx + 0.9, 2.3, d / 2 + 0.4),
      win: W(wins[0].x, wins[0].y, d / 2 + 0.12), sill: W(wins[0].x, wins[0].sillY + 0.06, d / 2 + 0.25), attic: W(0, h + rise * 0.36, d / 2 + 0.12), front: W(0, 0, d / 2 + 2.6) };
    return { group: g, spots, windowMat: wm, lampMat: lampM };
  }

  // ---------- the town ----------
  function town(scene, o = {}) {
    const G = new THREE.Group(); scene.add(G); const r = RT.rng(o.seed || 31);
    // ground: snow, the packed-snow road with tyre tracks, sidewalks
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), snowM); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; G.add(ground);
    const roadT = RT.canvasTexture(512, 128, (g) => { g.fillStyle = '#d3d9e0'; g.fillRect(0, 0, 512, 128); for (const y of [34, 46, 82, 94]) { g.fillStyle = 'rgba(120,130,145,0.35)'; g.fillRect(0, y, 512, 7); } for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.4})`; g.fillRect(Math.random() * 512, Math.random() * 128, 3, 2); } });
    roadT.wrapS = THREE.RepeatWrapping; roadT.repeat.set(24, 1);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(160, 6), new THREE.MeshStandardMaterial({ map: roadT, roughness: 0.8 })); road.rotation.x = -Math.PI / 2; road.position.set(-10, 0.01, 0); road.receiveShadow = true; G.add(road);
    const swM = new THREE.MeshStandardMaterial({ color: '#e2e7ee', roughness: 0.9 });
    for (const z of [-4.3, 4.3]) { const sw = RT.mesh(new THREE.BoxGeometry(160, 0.12, 2.6), swM); sw.position.set(-10, 0.06, z); sw.receiveShadow = true; G.add(sw); }
    // our street: north side (fronts face the road, +z) and south side (fronts face −z)
    const N = (x, col, o2 = {}) => house(G, Object.assign({ x, z: -6.0 - (o2.d || 7) / 2, ry: 0, col, seed: Math.round(x + 100) }, o2));
    const S = (x, col, o2 = {}) => house(G, Object.assign({ x, z: 6.0 + (o2.d || 7) / 2, ry: Math.PI, col, seed: Math.round(x + 300) }, o2));
    const houses = {};
    houses.n1 = N(-38, '#e3d5b6', { roof: '#5a4038' }); houses.juno = N(-20, '#5c80a8', { roof: '#34404e', doorCol: '#e8e2d2' }); houses.n3 = N(-4, '#6f8e6b'); houses.n4 = N(12, '#8a6a4f', { roof: '#3e3a3a' }); houses.n5 = N(28, '#8e98a4'); houses.n6 = N(44, '#d8b86a');
    houses.s1 = S(-38, '#8a4048'); houses.s2 = S(-22, '#d6b45c', { roof: '#4a3e36' });
    houses.lib = S(-5, '#7a5134', { log: true, w: 10, d: 9, h: 4.4, rise: 4.0, sign: 'PINECREST LIBRARY', signW: 5.2, roof: '#3a3330', doorX: 0, winLeft: false });
    houses.wren = S(10, '#eef0ef', { shutters: '#3e6b4e', roof: '#3a4a40' }); houses.nara = S(24, '#8e4b38', { roof: '#3a302c', h: 3.6, rise: 4.2 }); houses.s6 = S(40, '#7d8fa8');
    // the school at the west end of the street (front faces +x)
    const school = new THREE.Group(); school.position.set(-60, 0, 0); G.add(school);
    { const bm = new THREE.MeshStandardMaterial({ map: sidingTex('#a05a48', 9), roughness: 0.9 }); bm.map.repeat.set(6, 2);
      const b = RT.mesh(new THREE.BoxGeometry(12, 8, 26), bm); b.position.set(-6, 4, 0); school.add(b);
      const rf = RT.mesh(new THREE.BoxGeometry(12.8, 0.5, 26.8), snowRoofM); rf.position.set(-6, 8.25, 0); school.add(rf);
      const sw = windowM(); school.userData.windowMat = sw;
      for (let k = 0; k < 7; k++) for (const y of [2.4, 5.6]) { const z = -10.5 + k * 3.5; if (y < 4 && Math.abs(z) < 2) continue;
        const fr = RT.mesh(new THREE.BoxGeometry(0.12, 2.1, 1.9), trimM, false); fr.position.set(0.02, y, z); school.add(fr); const gl = RT.mesh(new THREE.BoxGeometry(0.14, 1.9, 1.7), sw, false); gl.position.set(0.04, y, z); school.add(gl); }
      const dr = RT.mesh(new THREE.BoxGeometry(0.15, 2.6, 2.4), RT.plastic('#3a4a5a')); dr.position.set(0.05, 1.3, 0); school.add(dr);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.2), new THREE.MeshStandardMaterial({ map: textTex(['PINECREST HIGH'], { w: 512, h: 104, px: 50, bg: '#2a3346' }), roughness: 0.6 })); sg.rotation.y = Math.PI / 2; sg.position.set(0.1, 3.4, 0); school.add(sg); }
    // street lamps
    const lampHeadM = new THREE.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffb860', emissiveIntensity: 0.2 }), postM = RT.plastic('#2c2f36', { roughness: 0.5 });
    const B = new Batch(); const lamps = [];
    for (let x = -50; x <= 50; x += 14) for (const z of [-5.2, 5.2]) { if ((x / 14 + (z > 0 ? 1 : 0)) % 2) continue;
      B.add(postM, new THREE.CylinderGeometry(0.07, 0.09, 4.2, 6), M(x, 2.1, z)); B.add(postM, new THREE.BoxGeometry(0.08, 0.08, 0.7), M(x, 4.15, z - Math.sign(z) * 0.3)); B.add(lampHeadM, new THREE.BoxGeometry(0.34, 0.26, 0.34), M(x, 4.0, z - Math.sign(z) * 0.62)); lamps.push(V3(x, 3.9, z - Math.sign(z) * 0.62)); }
    // pines (snowy): behind the houses, around the lake and the slopes
    const pineM = new THREE.MeshStandardMaterial({ color: '#2f4a3a', roughness: 1, flatShading: true }), trunkM = RT.plastic('#4a3426', { roughness: 1 });
    const pine = (x, z, s) => { B.add(trunkM, new THREE.CylinderGeometry(0.18 * s, 0.26 * s, 1.6 * s, 5), M(x, 0.8 * s, z));
      for (let k = 0; k < 3; k++) { const rr = (1.7 - k * 0.42) * s, hh = 2.1 * s, y = (1.4 + k * 1.25) * s; B.add(pineM, new THREE.ConeGeometry(rr, hh, 7), M(x, y + hh / 2, z, 0, k, 0)); B.add(snowRoofM, new THREE.ConeGeometry(rr * 0.55, hh * 0.42, 7), M(x, y + hh * 0.84, z, 0, k, 0)); } };
    const nearHouse = (x, z) => Math.abs(z) < 16 && x > -70 && x < 52;
    const lake = V3(42, 0, 44), lakeR = 21;
    for (let i = 0; i < 520; i++) { const x = -160 + r() * 330, z = -150 + r() * 260; if (nearHouse(x, z) || Math.hypot(x - lake.x, z - lake.z) < lakeR + 3 || (Math.abs(z) < 7)) continue;
      if (x > -38 && x < -24 && z < -20 && z > -60) continue;        // keep the cable-car station clear
      if (x > 48 && x < 70 && z < -18 && z > -40) continue;           // and the ski lift station
      pine(x, z, 0.8 + r() * 0.9); }
    for (const [x, z] of [[-46, -14], [-30, -15], [-12, -15], [5, -15.5], [20, -15], [36, -15], [-30, 16], [2, 16.5], [17, 16], [32, 16.5]]) pine(x + (r() - 0.5) * 2, z + (r() - 0.5) * 2, 1.0 + r() * 0.4);
    // mountains around the valley (snowy)
    const mtnM = new THREE.MeshStandardMaterial({ color: '#8a9ab4', flatShading: true, roughness: 1 });
    for (let i = 0; i < 22; i++) { const a = -Math.PI * 0.95 + (i / 22) * Math.PI * 1.9 + r() * 0.1, dd = 300 + r() * 160, rad = 120 + r() * 90, hh = 120 + r() * 120;
      const x = Math.sin(a) * dd, z = -Math.cos(a) * dd; B.add(mtnM, new THREE.ConeGeometry(rad, hh, 7), M(x, hh / 2 - 10, z, 0, r() * 3, 0)); B.add(snowRoofM, new THREE.ConeGeometry(rad * 0.42, hh * 0.42, 7), M(x, hh - 10 - hh * 0.21 + 1, z, 0, r() * 3, 0)); }
    // the frozen lake + the ice rink (boards, string lights on poles, a bench)
    const ice = new THREE.Mesh(new THREE.CircleGeometry(lakeR, 48), new THREE.MeshStandardMaterial({ color: '#bcd5e4', roughness: 0.4, metalness: 0.05 })); ice.rotation.x = -Math.PI / 2; ice.position.set(lake.x, 0.03, lake.z); ice.receiveShadow = true; G.add(ice);
    const rink = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), new THREE.MeshStandardMaterial({ color: '#d9ebf4', roughness: 0.32, metalness: 0.05 })); rink.rotation.x = -Math.PI / 2; rink.position.set(lake.x, 0.04, lake.z); rink.receiveShadow = true; G.add(rink);
    const boardM = RT.plastic('#f4f4f0', { roughness: 0.6 });
    for (const [w, d, x, z] of [[18.4, 0.15, 0, -5.1], [18.4, 0.15, 0, 5.1], [0.15, 10.2, -9.1, 0], [0.15, 10.2, 9.1, 0]]) { if (w > 1 && z < 0) { B.add(boardM, new THREE.BoxGeometry(7.5, 0.5, d), M(lake.x - 5.45, 0.25, lake.z + z)); B.add(boardM, new THREE.BoxGeometry(7.5, 0.5, d), M(lake.x + 5.45, 0.25, lake.z + z)); continue; } B.add(boardM, new THREE.BoxGeometry(w, 0.5, d), M(lake.x + x, 0.25, lake.z + z)); }
    const bulbM = new THREE.MeshStandardMaterial({ color: '#fff2c0', emissive: '#ffcf70', emissiveIntensity: 1.6, toneMapped: false });
    const poles = [[-9.6, -5.6], [0, -5.9], [9.6, -5.6], [-9.6, 5.6], [0, 5.9], [9.6, 5.6]].map(([x, z]) => V3(lake.x + x, 3.4, lake.z + z));
    for (const p of poles) B.add(postM, new THREE.CylinderGeometry(0.06, 0.08, 3.4, 6), M(p.x, 1.7, p.z));
    const bulbs = new Batch(), bulbPts = [];
    const strand = (a, b, n) => { for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * 0.6; bulbPts.push(p); bulbs.add(bulbM, new THREE.SphereGeometry(0.07, 6, 5), M(p.x, p.y, p.z)); } };
    for (const [i, j] of [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [2, 5], [1, 4]]) strand(poles[i], poles[j], 14);
    bulbs.build(G, false);
    const bench = new THREE.Group(); bench.position.set(lake.x - 6.0, 0, lake.z - 7.6);   // clear of the rink entrance G.add(bench);
    { const wM = RT.plastic('#6a4a32', { roughness: 0.9 }); const seat = RT.mesh(new THREE.BoxGeometry(3.4, 0.12, 0.7), wM); seat.position.y = 0.95; bench.add(seat); const back = RT.mesh(new THREE.BoxGeometry(3.4, 0.6, 0.1), wM); back.position.set(0, 1.4, -0.34); bench.add(back);
      for (const x of [-1.5, 1.5]) { const l = RT.mesh(new THREE.BoxGeometry(0.1, 0.95, 0.6), RT.plastic('#2a2a2e')); l.position.set(x, 0.47, 0); bench.add(l); } }
    // the cable car: valley station, towers, the cable up the mountain, one red-and-white cabin
    const cA = V3(-31, 7.2, -38), cB = V3(-150, 95, -280);
    { const hut = RT.mesh(new THREE.BoxGeometry(6, 5, 5), new THREE.MeshStandardMaterial({ map: logTex(4), roughness: 0.9 })); hut.position.set(-31, 2.5, -40); G.add(hut);
      const hr = RT.mesh(new THREE.BoxGeometry(7, 0.4, 6), snowRoofM); hr.position.set(-31, 5.2, -40); G.add(hr);
      const dir = cB.clone().sub(cA), L = dir.length();
      const cab = RT.mesh(new THREE.CylinderGeometry(0.04, 0.04, L, 4), postM, false); cab.position.copy(cA).addScaledVector(dir, 0.5); cab.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.clone().normalize()); G.add(cab);
      for (const u of [0.18, 0.42, 0.68]) { const p = cA.clone().addScaledVector(dir, u), h = p.y - 0.4; B.add(postM, new THREE.BoxGeometry(0.6, h, 0.6), M(p.x, h / 2, p.z)); B.add(postM, new THREE.BoxGeometry(3, 0.3, 0.4), M(p.x, h, p.z)); } }
    const cabin = new THREE.Group(); G.add(cabin);
    { const red = RT.plastic('#c43a34', { roughness: 0.4 }), white = RT.plastic('#f2f2ee', { roughness: 0.4 }), glass = new THREE.MeshStandardMaterial({ color: '#2c3c50', roughness: 0.1, metalness: 0.4, emissive: '#ffd090', emissiveIntensity: 0 });
      const body = RT.mesh(RT.roundedBoxGeometry(2.4, 2.2, 2.8, 0.25, 2), red); body.position.y = -2.6; cabin.add(body);
      const band2 = RT.mesh(new THREE.BoxGeometry(2.46, 0.5, 2.86), white); band2.position.y = -3.4; cabin.add(band2);
      for (const s of [-1, 1]) { const w2 = RT.mesh(new THREE.BoxGeometry(2.48, 0.9, 2.2), glass); w2.position.set(0, -2.2, 0); w2.scale.set(s > 0 ? 1 : 1, 1, 1); cabin.add(w2); }
      const arm = RT.mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), postM); arm.position.y = -0.8; cabin.add(arm); cabin.userData.glass = glass; }
    // the ski lift: bottom station, the line up the slope, a few chairs
    const lA = V3(58, 4.4, -30), lB = V3(96, 44, -150);
    { const hut = RT.mesh(new THREE.BoxGeometry(5, 3.4, 4), RT.plastic('#24324f', { roughness: 0.7 })); hut.position.set(60.5, 1.7, -28); G.add(hut);
      const st = RT.mesh(new THREE.BoxGeometry(5.05, 0.4, 4.05), RT.plastic('#e8792a')); st.position.set(60.5, 2.6, -28); G.add(st);
      const hr = RT.mesh(new THREE.BoxGeometry(5.6, 0.35, 4.6), snowRoofM); hr.position.set(60.5, 3.55, -28); G.add(hr);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshStandardMaterial({ map: textTex(['SKI LIFT'], { w: 400, h: 100, px: 52, bg: '#e8792a', ink: '#1c2540', border: '#1c2540' }), roughness: 0.6 })); sg.position.set(60.5, 3.0, -25.97); G.add(sg);
      const dir = lB.clone().sub(lA), L = dir.length(); const cab = RT.mesh(new THREE.CylinderGeometry(0.035, 0.035, L, 4), postM, false); cab.position.copy(lA).addScaledVector(dir, 0.5); cab.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.clone().normalize()); G.add(cab);
      const wheel = RT.mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.2, 16), postM); wheel.rotation.x = Math.PI / 2; wheel.position.copy(lA); G.add(wheel);
      B.add(postM, new THREE.BoxGeometry(0.5, 4.4, 0.5), M(lA.x, 2.2, lA.z));
      for (let k = 1; k < 9; k++) { const p = lA.clone().addScaledVector(dir, k / 9); B.add(postM, new THREE.BoxGeometry(0.06, 1.4, 0.06), M(p.x, p.y - 0.7, p.z)); B.add(RT.plastic('#e8792a'), new THREE.BoxGeometry(1.4, 0.12, 0.6), M(p.x, p.y - 1.4, p.z)); } }
    // the moving van (scene 24), parked in front of Wren's house
    const van = new THREE.Group(); van.position.set(9.5, 0, 1.6); G.add(van);
    { const wv = RT.plastic('#f0f0ec', { roughness: 0.5 }); const box = RT.mesh(RT.roundedBoxGeometry(5.2, 2.6, 2.3, 0.1, 2), wv); box.position.set(-0.8, 1.75, 0); van.add(box);
      const stripe = RT.mesh(new THREE.BoxGeometry(5.24, 0.35, 2.34), RT.plastic('#3a6aa8')); stripe.position.set(-0.8, 1.4, 0); van.add(stripe);
      const cab = RT.mesh(RT.roundedBoxGeometry(1.8, 1.9, 2.2, 0.2, 2), wv); cab.position.set(2.6, 1.4, 0); van.add(cab);
      const ws = RT.mesh(new THREE.BoxGeometry(0.1, 0.8, 1.9), new THREE.MeshStandardMaterial({ color: '#33404e', roughness: 0.1, metalness: 0.4 })); ws.position.set(3.5, 1.8, 0); van.add(ws);
      for (const [x, z] of [[-2.3, 1.15], [-2.3, -1.15], [2.6, 1.15], [2.6, -1.15]]) { const wh = RT.mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), RT.plastic('#1a1a1e')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.45, z); van.add(wh); }
      const sn = RT.mesh(new THREE.BoxGeometry(5.0, 0.12, 2.2), snowRoofM); sn.position.set(-0.8, 3.1, 0); van.add(sn); }
    van.visible = false;
    B.build(G);
    // a few lights that matter at night (porch lamps and street lamps near the action)
    const nightLights = [];
    for (const p of [houses.juno.spots.lamp, houses.nara.spots.lamp, houses.wren.spots.lamp, houses.lib.spots.lamp]) { const L = new THREE.PointLight('#ffb868', 0, 9, 1.6); L.position.copy(p); G.add(L); nightLights.push(L); }
    for (const p of lamps.filter((p) => p.x > -30 && p.x < 34)) { const L = new THREE.PointLight('#ffc27a', 0, 13, 1.6); L.position.copy(p); G.add(L); nightLights.push(L); }
    const rinkLight = new THREE.PointLight('#ffd890', 0, 26, 1.4); rinkLight.position.set(lake.x, 5, lake.z); G.add(rinkLight);
    // the red glow of the midnight thread over our street
    const redGlow = new THREE.PointLight('#ff2a2a', 0, 40, 1.3); redGlow.position.set(2, 6, 3); G.add(redGlow);
    // falling snow around the camera
    const NS = 1400, sp = new Float32Array(NS * 3), seeds = []; for (let i = 0; i < NS; i++) seeds.push([r(), r(), r(), r()]);
    const snowG = new THREE.BufferGeometry(); snowG.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const flakeT = RT.canvasTexture(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
    const flakes = new THREE.Points(snowG, new THREE.PointsMaterial({ size: 0.09, map: flakeT, transparent: true, depthWrite: false, opacity: 0.9 })); flakes.frustumCulled = false; flakes.userData.noDepth = true; flakes.userData.noClip = true; G.add(flakes);
    const glassAll = Object.values(houses).map((h) => h.windowMat).concat([school.userData.windowMat]);
    const spots = { lake, rinkBench: bench.position.clone(), cableA: cA, cableB: cB, liftA: lA, liftB: lB, lamps, poles,
      juno: houses.juno.spots, nara: houses.nara.spots, wren: houses.wren.spots, lib: houses.lib.spots, school: V3(-60, 0, 0) };
    return {
      group: G, houses, spots, van, cabin, flakes, redGlow,
      setNight(k) {
        for (const m of glassAll) m.emissiveIntensity = 0.9 * k; lampHeadM.emissiveIntensity = 0.2 + 1.8 * k; for (const h of Object.values(houses)) h.lampMat.emissiveIntensity = 0.2 + 1.8 * k;
        for (const L of nightLights) L.intensity = 1.4 * k; rinkLight.intensity = 1.3 * k + 0.2; bulbM.emissiveIntensity = 0.6 + 1.4 * k; cabin.userData.glass.emissiveIntensity = 0.6 * k;
      },
      update(t, u = {}) {
        const cu = u.cableU ?? (0.06 + ((t * 0.006) % 0.5)); cabin.position.copy(cA).lerp(cB, cu);
        const c = u.snowAround; flakes.visible = !!c && u.snow !== 0;
        if (c) { const W = 34, Hh = 18; for (let i = 0; i < NS; i++) { const s = seeds[i], fall = (s[1] * Hh - t * (0.7 + s[3] * 0.5)) % Hh;
          let x = (s[0] - 0.5) * W + Math.sin(t * 0.7 + s[2] * 9) * 0.4, y = -6 + ((fall + Hh) % Hh), z = (s[2] - 0.5) * W; const dd = Math.hypot(x, y, z);
          if (dd < 2.2) { const k = 2.2 / Math.max(0.05, dd); x *= k; y *= k; z *= k; }   // never a giant flake right in front of the lens
          sp[i * 3] = c.position.x + x; sp[i * 3 + 1] = c.position.y + y; sp[i * 3 + 2] = c.position.z + z; }
          snowG.attributes.position.needsUpdate = true; flakes.material.opacity = 0.9 * (u.snow ?? 1); }
      },
    };
  }

  // ---------- Nara's attic bedroom ----------
  function attic(scene, o = {}) {
    const G = new THREE.Group(), at = V3(...(o.at || [500, 0, 0])); G.position.copy(at); scene.add(G);
    const W = 6, D = 6, knee = 1.5, ridge = 4.2;
    const floorT = RT.canvasTexture(256, 256, (g) => { g.fillStyle = '#8a6444'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(0, y, 256, 2); } }); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; G.add(floor);
    const wallM = new THREE.MeshStandardMaterial({ color: '#e9dcc8', roughness: 0.95, side: THREE.DoubleSide });
    // gable walls (front with the window at z = −D/2, back with the door at z = +D/2), knee walls, sloped ceiling
    const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(W / 2, 0); gable.lineTo(W / 2, knee); gable.lineTo(0, ridge); gable.lineTo(-W / 2, knee); gable.lineTo(-W / 2, 0);
    const hole = new THREE.Path(); hole.moveTo(-0.65, 1.7); hole.lineTo(0.65, 1.7); hole.lineTo(0.65, 2.9); hole.lineTo(-0.65, 2.9); hole.lineTo(-0.65, 1.7); const front = gable.clone(); front.holes.push(hole);
    const fw = new THREE.Mesh(new THREE.ShapeGeometry(front), wallM); fw.position.z = -D / 2; G.add(fw);
    const bw = new THREE.Mesh(new THREE.ShapeGeometry(gable), wallM); bw.position.z = D / 2; bw.rotation.y = Math.PI; G.add(bw);
    for (const s of [-1, 1]) { const kw = new THREE.Mesh(new THREE.PlaneGeometry(D, knee), wallM); kw.position.set(s * W / 2, knee / 2, 0); kw.rotation.y = -s * Math.PI / 2; G.add(kw);
      const sl = Math.hypot(W / 2, ridge - knee), ang = Math.atan2(ridge - knee, W / 2); const ce = new THREE.Mesh(new THREE.PlaneGeometry(sl, D), new THREE.MeshStandardMaterial({ color: '#d8c8b0', roughness: 0.95, side: THREE.DoubleSide })); ce.position.set(s * W / 4, knee + (ridge - knee) / 2, 0); ce.rotation.set(0, 0, 0); ce.rotateY(s > 0 ? 0 : Math.PI); ce.rotateX(-Math.PI / 2 + 0); ce.rotation.set(-Math.PI / 2, s * ang, 0, 'ZXY'); G.add(ce);
      const beam = RT.mesh(new THREE.BoxGeometry(0.16, 0.16, D), RT.plastic('#6a4a30')); beam.position.set(s * W / 4, knee + (ridge - knee) / 2 - 0.05, 0); G.add(beam); }
    // the window: frame, night sky outside, curtains (k: 0 = open, 1 = shut)
    const frame = RT.mesh(new THREE.BoxGeometry(1.5, 1.4, 0.12), RT.plastic('#f2eee6')); frame.position.set(0, 2.3, -D / 2 - 0.02); G.add(frame);
    const skyM = new THREE.MeshBasicMaterial({ color: '#1b2a52' }); const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.2), skyM); sky.position.set(0, 2.3, -D / 2 - 0.1); G.add(sky);
    const curtM = new THREE.MeshStandardMaterial({ color: '#efe3cc', roughness: 1, side: THREE.DoubleSide, emissive: '#ff2a2a', emissiveIntensity: 0 });
    const cL = RT.mesh(new THREE.BoxGeometry(0.85, 1.7, 0.05), curtM, false), cR = RT.mesh(new THREE.BoxGeometry(0.85, 1.7, 0.05), curtM, false); G.add(cL, cR);
    const rod = RT.mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), RT.metal('#8a7a5a'), false); rod.rotation.z = Math.PI / 2; rod.position.set(0, 3.12, -D / 2 + 0.16); G.add(rod);
    // the bed under the window, a nightstand with the alarm clock, the desk with the lamp, the calendar on the back wall
    const bed = new THREE.Group(); bed.position.set(0, 0, -D / 2 + 0.75); G.add(bed);
    { const fr2 = RT.mesh(new THREE.BoxGeometry(2.4, 0.35, 1.3), RT.plastic('#7a5236')); fr2.position.y = 0.2; bed.add(fr2);
      const mat = RT.mesh(RT.roundedBoxGeometry(2.3, 0.22, 1.2, 0.08, 2), RT.plastic('#f2eee6', { roughness: 1 })); mat.position.y = 0.48; bed.add(mat);
      const quilt = RT.mesh(RT.roundedBoxGeometry(1.5, 0.12, 1.24, 0.06, 2), RT.plastic('#6a80b0', { roughness: 1 })); quilt.position.set(0.38, 0.62, 0); bed.add(quilt);
      const pil = RT.mesh(RT.roundedBoxGeometry(0.6, 0.18, 0.9, 0.08, 2), RT.plastic('#ffffff', { roughness: 1 })); pil.position.set(-0.8, 0.66, 0); bed.add(pil); }
    const ns = RT.mesh(new THREE.BoxGeometry(0.55, 0.6, 0.5), RT.plastic('#6a4a32')); ns.position.set(-1.65, 0.3, -D / 2 + 0.45); G.add(ns);
    const clockCanvas = RT.canvas(256, 128), clockTex = new THREE.CanvasTexture(clockCanvas);
    const drawClock = (txt) => { const g = clockCanvas.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff3b30'; g.font = '700 84px "DejaVu Sans Mono", monospace'; g.textAlign = 'center'; g.fillText(txt, 128, 96); clockTex.needsUpdate = true; };
    drawClock('11:59');
    const clock = new THREE.Group(); clock.position.set(-1.65, 0.6, -D / 2 + 0.45); G.add(clock);
    { const cb = RT.mesh(RT.roundedBoxGeometry(0.36, 0.2, 0.14, 0.04, 2), RT.plastic('#2a2a2e')); cb.position.y = 0.1; clock.add(cb);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false })); face.position.set(0, 0.1, 0.072); clock.add(face); }
    const desk = RT.mesh(new THREE.BoxGeometry(1.4, 0.08, 0.7), RT.plastic('#8a6444')); desk.position.set(2.1, 0.85, 0.6); G.add(desk);
    for (const [x, z] of [[1.5, 0.35], [2.7, 0.35], [1.5, 0.85], [2.7, 0.85]]) { const l = RT.mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), RT.plastic('#6a4a32')); l.position.set(x, 0.42, z); G.add(l); }
    const lampShade = RT.mesh(new THREE.ConeGeometry(0.18, 0.22, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#f6e6c0', emissive: '#ffcf80', emissiveIntensity: 0.8, side: THREE.DoubleSide })); lampShade.position.set(2.5, 1.25, 0.6); G.add(lampShade);
    const lampL = new THREE.PointLight('#ffc884', 1.4, 9, 1.4); lampL.position.set(2.4, 1.6, 0.6); lampL.castShadow = true; G.add(lampL);
    const amb = new THREE.HemisphereLight('#a8b8e0', '#5a4030', 0.35); G.add(amb);
    const calT = RT.canvasTexture(256, 300, (g) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 256, 300); g.fillStyle = '#c0392b'; g.fillRect(0, 0, 256, 56); g.fillStyle = '#fff'; g.font = '800 34px "DejaVu Sans", Arial'; g.textAlign = 'center'; g.fillText('JANUARY', 128, 40);
      g.fillStyle = '#333'; g.font = '600 20px "DejaVu Sans", Arial'; for (let k = 0; k < 31; k++) { const c = k % 7, rr = Math.floor(k / 7); g.fillText(String(k + 1), 22 + c * 35, 92 + rr * 44); }
      g.strokeStyle = '#d12a2a'; g.lineWidth = 5; g.beginPath(); g.ellipse(22 + 3 * 35, 85 + 3 * 44, 22, 18, 0, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#d12a2a'; g.font = '800 15px "DejaVu Sans", Arial'; g.fillText('JUNO', 22 + 3 * 35, 112 + 3 * 44); });
    const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.7), new THREE.MeshStandardMaterial({ map: calT, roughness: 0.9 })); cal.position.set(1.3, 1.8, D / 2 - 0.02); cal.rotation.y = Math.PI; G.add(cal);
    // the birthday cake (scene 16) on the desk
    const cake = new THREE.Group(); cake.position.set(1.85, 0.89, 0.6); G.add(cake);
    { cake.add(RT.mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 18), RT.plastic('#f6dfe6')).translateY(0.08)); const cn = RT.mesh(new THREE.BoxGeometry(0.05, 0.16, 0.02), RT.plastic('#6ab0e0')); cn.position.set(0, 0.24, 0); cake.add(cn);
      const fl = RT.mesh(new THREE.ConeGeometry(0.025, 0.07, 6), new THREE.MeshBasicMaterial({ color: '#ffd070', toneMapped: false }), false); fl.position.set(0, 0.36, 0); cake.add(fl);
      const cl = new THREE.PointLight('#ffb050', 0.6, 2.5, 2); cl.position.set(0, 0.45, 0); cake.add(cl); }
    // the red light that floods in at midnight
    const red = new THREE.PointLight('#ff2a2a', 0, 9, 1.4); red.position.set(0, 2.3, -D / 2 + 0.4); G.add(red);
    const P = (x, y, z) => V3(x, y, z).add(at);
    return { group: G, cake, drawClock, red, curtM, sky,
      spots: { BED: P(0, 0.59, -D / 2 + 0.75), WINDOW: P(0, 2.3, -D / 2 - 0.05), CLOCK: P(-1.65, 0.7, -D / 2 + 0.52), DESK: P(2.1, 0.89, 0.6), CAL: P(1.3, 1.8, D / 2 - 0.05), CENTER: P(0, 0, 0.6), DOOR: P(-1.2, 0, D / 2 - 0.5) },
      setCurtains(k) { const w = 0.85; cL.position.set(-0.75 + k * 0.33, 2.25, -D / 2 + 0.12); cR.position.set(0.75 - k * 0.33, 2.25, -D / 2 + 0.12); cL.scale.x = cR.scale.x = 0.55 + 0.45 * k; },
      setRed(k) { red.intensity = 3.2 * k; curtM.emissiveIntensity = 0.9 * k; skyM.color.set(k > 0.01 ? RT.mixColor('#1b2a52', '#8a1820', k) : '#1b2a52'); },
      setLit(on) { lampL.visible = amb.visible = on; } };
  }

  // ---------- the school hallway ----------
  function hallway(scene, o = {}) {
    const G = new THREE.Group(), at = V3(...(o.at || [600, 0, 0])); G.position.copy(at); scene.add(G);
    const L = 26, W = 4.4, Hh = 3.6;
    const floorT = RT.canvasTexture(256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#c9ccd2' : '#dfe2e6'; g.fillRect(x * 32, y * 32, 32, 32); } }); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(L / 4, W / 4);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(L, W), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.3, metalness: 0.05 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; G.add(floor);
    const wallM = new THREE.MeshStandardMaterial({ color: '#e8e2d4', roughness: 0.9 });
    const ceil = RT.mesh(new THREE.BoxGeometry(L, 0.2, W), RT.plastic('#f2f0ea')); ceil.position.y = Hh + 0.1; G.add(ceil);
    for (let x = -L / 2 + 2; x < L / 2; x += 4) { const pnl = RT.mesh(new THREE.BoxGeometry(1.6, 0.04, 0.6), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff6e8', emissiveIntensity: 0.9 }), false); pnl.position.set(x, Hh - 0.02, 0); G.add(pnl); }
    // lockers wall (+z)
    const lockerM = RT.plastic('#5a7a9a', { roughness: 0.45, metalness: 0.2 }), ventM = RT.plastic('#3e5670');
    const B = new Batch();
    B.add(wallM, new THREE.BoxGeometry(L, Hh, 0.2), M(0, Hh / 2, W / 2 + 0.1));
    for (let x = -L / 2 + 0.3; x < L / 2 - 0.3; x += 0.62) { B.add(lockerM, new THREE.BoxGeometry(0.58, 2.1, 0.45), M(x + 0.29, 1.05, W / 2 - 0.22)); for (let k = 0; k < 3; k++) B.add(ventM, new THREE.BoxGeometry(0.3, 0.03, 0.02), M(x + 0.29, 1.8 + k * 0.07, W / 2 - 0.44)); B.add(RT.metal('#c8c8c8'), new THREE.BoxGeometry(0.04, 0.16, 0.04), M(x + 0.46, 1.1, W / 2 - 0.46)); }
    // windows wall (−z): tall windows onto the snowy yard
    for (let x = -L / 2; x < L / 2; x += 3.2) { B.add(wallM, new THREE.BoxGeometry(0.8, Hh, 0.2), M(x + 0.4, Hh / 2, -W / 2 - 0.1)); B.add(wallM, new THREE.BoxGeometry(2.4, 0.9, 0.2), M(x + 2.0, 0.45, -W / 2 - 0.1)); B.add(wallM, new THREE.BoxGeometry(2.4, 0.4, 0.2), M(x + 2.0, Hh - 0.2, -W / 2 - 0.1)); }
    B.add(wallM, new THREE.BoxGeometry(0.2, Hh, W), M(-L / 2, Hh / 2, 0)); B.add(wallM, new THREE.BoxGeometry(0.2, Hh, W), M(L / 2, Hh / 2, 0));
    B.build(G);
    const yardT = RT.canvasTexture(1024, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#c9d6e2'); gr.addColorStop(0.55, '#eef2f6'); gr.addColorStop(1, '#f8fafc'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
      g.fillStyle = '#4a6a5a'; for (let k = 0; k < 40; k++) { const x = (k * 97) % 1024, h = 50 + (k * 37) % 60; g.beginPath(); g.moveTo(x - 16, 150); g.lineTo(x, 150 - h); g.lineTo(x + 16, 150); g.fill(); } });
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(L + 30, 9), new THREE.MeshBasicMaterial({ map: yardT })); yard.position.set(0, 2.5, -W / 2 - 6); G.add(yard);
    const sun = new THREE.DirectionalLight('#fff4e4', 0.9); sun.position.set(-4, 8, -8); G.add(sun); sun.target.position.set(0, 0, 0); G.add(sun.target);
    const amb = new THREE.HemisphereLight('#f0f4f8', '#8a8070', 0.8); G.add(amb);
    const P = (x, y, z) => V3(x, y, z).add(at);
    return { group: G, spots: { CENTER: P(0, 0, 0), LOCKERS: P(0, 0, W / 2 - 0.9), WINDOWS: P(0, 1.6, -W / 2), OUT: P(0, 1.8, -W / 2 - 4) }, setLit(on) { sun.visible = amb.visible = on; } };
  }

  // ---------- the log library (inside) ----------
  function library(scene, o = {}) {
    const G = new THREE.Group(), at = V3(...(o.at || [700, 0, 0])); G.position.copy(at); scene.add(G);
    const W = 11, D = 9, Hh = 4.4;
    const floorT = RT.canvasTexture(256, 256, (g) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, y, 256, 2); } }); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(4, 3);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; G.add(floor);
    const lt = logTex(6); lt.repeat.set(3, 1.5); const logM = new THREE.MeshStandardMaterial({ map: lt, roughness: 0.9 });
    const box = (w, h, d, x, y, z, m, sh = true) => { const b = RT.mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(x, y, z); G.add(b); return b; };
    box(W, Hh, 0.3, 0, Hh / 2, -D / 2, logM); box(0.3, Hh, D, -W / 2, Hh / 2, 0, logM); box(0.3, Hh, D, W / 2, Hh / 2, 0, logM); box(W, Hh, 0.3, 0, Hh / 2, D / 2, logM);
    box(W, 0.25, D, 0, Hh, 0, RT.plastic('#4a3222'));
    for (let x = -4; x <= 4; x += 2) box(0.25, 0.25, D, x, Hh - 0.25, 0, RT.plastic('#3e2a1c'));
    // the fireplace (back wall, left), with a warm flickering light
    const stoneM = RT.plastic('#8a8a88', { roughness: 1 });
    box(2.4, 2.2, 0.8, -3.2, 1.1, -D / 2 + 0.4, stoneM); box(1.4, 1.0, 0.5, -3.2, 0.6, -D / 2 + 0.6, RT.plastic('#1a1412')); box(0.9, 2.2, 0.7, -3.2, 3.3, -D / 2 + 0.35, stoneM);
    const fireM = new THREE.MeshBasicMaterial({ color: '#ffae40', toneMapped: false }); const fire = RT.mesh(new THREE.ConeGeometry(0.35, 0.6, 8), fireM, false); fire.position.set(-3.2, 0.42, -D / 2 + 0.6); G.add(fire);
    const fireL = new THREE.PointLight('#ff9a40', 1.6, 10, 1.4); fireL.position.set(-3.2, 1.0, -D / 2 + 1.2); G.add(fireL);
    // shelves: along the back wall (right) and three short rows you can whisper behind
    const shelfM = RT.plastic('#5a3a24', { roughness: 0.8 }), cols = ['#8a2a2a', '#2a4a7a', '#3a6a3a', '#c8a050', '#6a3a6a', '#2a6a6a', '#a05a2a', '#e0d0b0'];
    const B = new Batch(), rr = RT.rng(9);
    const shelf = (x, z, len, rot) => { B.add(shelfM, new THREE.BoxGeometry(len, 2.3, 0.6), M(x, 1.15, z, 0, rot, 0));
      for (let s2 = 0; s2 < 4; s2++) for (let k = 0; k < len / 0.13 - 1; k++) { const bh = 0.32 + rr() * 0.1, lx = -len / 2 + 0.12 + k * 0.13; for (const side of [-1, 1]) {
        const lp = V3(lx, 0.35 + s2 * 0.55 + bh / 2, side * 0.32).applyAxisAngle(V3(0, 1, 0), rot); B.add(RT.plastic(cols[Math.floor(rr() * cols.length)], { roughness: 0.8 }), new THREE.BoxGeometry(0.11, bh, 0.22), M(x + lp.x, lp.y, z + lp.z, 0, rot, 0)); } } };
    shelf(2.2, -D / 2 + 0.35, 5.6, 0); shelf(1.0, -0.8, 3.0, Math.PI / 2); shelf(3.8, -0.8, 3.0, Math.PI / 2);   // two short rows with a 2.2-wide aisle between them
    B.build(G);
    // the reading table by the fireplace, four chairs; a rug; a window with snow outside (left wall)
    box(2.8, 0.1, 1.4, -2.6, 1.25, 1.4, RT.plastic('#7a5236'));   // high enough for seated blocky legs underneath
    for (const [x, z] of [[-3.85, 0.8], [-1.35, 0.8], [-3.85, 2.0], [-1.35, 2.0]]) box(0.1, 1.25, 0.1, x, 0.625, z, RT.plastic('#5a3a24'));
    const chair = (x, z, ry) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; G.add(c); const s = RT.mesh(new THREE.BoxGeometry(0.8, 0.08, 0.8), RT.plastic('#6a4a30')); s.position.y = 0.66; c.add(s); const b = RT.mesh(new THREE.BoxGeometry(0.8, 0.9, 0.08), RT.plastic('#6a4a30')); b.position.set(0, 1.1, -0.38); c.add(b); return c; };
    chair(-3.3, 0.1, 0); chair(-1.9, 0.1, 0); chair(-3.3, 2.7, Math.PI); chair(-1.9, 2.7, Math.PI);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshStandardMaterial({ color: '#8a3a32', roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-2.6, 0.01, 1.4); G.add(rug);
    const winM = new THREE.MeshBasicMaterial({ color: '#dfe8f0' }); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), winM); win.position.set(-W / 2 + 0.16, 2.2, 2.4); win.rotation.y = Math.PI / 2; G.add(win);
    box(0.12, 1.6, 1.8, -W / 2 + 0.2, 2.2, 2.4, RT.plastic('#e8e2d4'), false).scale.set(1, 1, 1);
    const amb = new THREE.HemisphereLight('#f0dcc0', '#4a3020', 0.55); G.add(amb);
    const top = new THREE.PointLight('#ffd8a8', 0.9, 14, 1.4); top.position.set(1, 3.8, 1); G.add(top);
    const P = (x, y, z) => V3(x, y, z).add(at);
    return { group: G, fire, fireL,
      spots: { TABLE: P(-2.6, 0, 1.4), CHAIR_N: P(-3.3, 0.7, 0.1), CHAIR_N2: P(-1.9, 0.7, 0.1), CHAIR_S: P(-3.3, 0.7, 2.7), CHAIR_S2: P(-1.9, 0.7, 2.7), AISLE: P(2.4, 0, -0.9), ROWEND: P(2.4, 0, 1.6), TABLE_TOP: 1.3, DOOR: P(3.5, 0, D / 2 - 0.8), CENTER: P(0, 0, 1.5), SEAT_TOP: 0.7 },
      update(t) { fire.scale.set(1 + Math.sin(t * 13) * 0.08, 1 + Math.sin(t * 9.3) * 0.15, 1); fireL.intensity = 1.5 + Math.sin(t * 11) * 0.2 + Math.sin(t * 23) * 0.1; },
      setLit(on) { fireL.visible = amb.visible = top.visible = on; } };
  }

  // turn a band's knot to whichever side of the wrist faces the camera (so it is never hidden underneath a raised arm)
  const _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _n = new THREE.Vector3();
  function faceKnot(b, camPos) {
    if (!b.visible || !b.userData.faces) return; b.updateWorldMatrix(true, false); b.getWorldQuaternion(_q); b.getWorldPosition(_p);
    let best = -2, f0 = b.userData.faces[0]; const to = camPos.clone().sub(_p).normalize();
    for (const f of b.userData.faces) { _n.set(Math.sin(f[3]), 0, Math.cos(f[3])).applyQuaternion(_q); const d = _n.dot(to); if (d > best) { best = d; f0 = f; } }
    b.userData.knot.position.set(f0[0], f0[1], f0[2]); b.userData.knot.rotation.set(0, f0[3], b.userData.knot.rotation.z);
  }
  RT.pine = { town, attic, hallway, library, thread, knot, band, faceKnot };
})();
