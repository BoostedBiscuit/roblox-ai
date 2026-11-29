// =====================================================================================
// town.js: ONLY ONCE sets (Hollow Bay). Each set is built at its own place in the world, far from the bay:
//   const lib = RT.town.library(scene, { at: [400, 0, 0] })   the old library + the Book of Once (lib.book)
//   const fest = RT.town.festival(scene, { at: [600, 0, 0] }) the Lantern Festival: creek, arched bridge, lanterns
//   const room = RT.town.bedroom(scene, { at: [800, 0, 0] })  Grandma's bedroom (lamp light)
// Every set returns { group, spots, update(t) }. Spots are world positions (THREE.Vector3).
// Book: lib.book.page(lines)          the names already written (left/right page)
//       lib.book.write(text, k, glow) the new line writing itself in ink (k 0..1), glowing gold
//       lib.book.flip(k)              a page turning (0..1) · lib.book.group (position/rotation in the room)
// =====================================================================================
(function () {
  'use strict';
  const RT = window.RT, V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  const woodTex = (base, dark, seed = 3) => RT.canvasTexture(256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256); const r = RT.rng(seed);
    for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y, 256, 2); for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, y + 6 + r() * 20); g.bezierCurveTo(80, y + r() * 30, 170, y + r() * 30, 256, y + 6 + r() * 20); g.stroke(); } }
    g.fillStyle = dark; for (let x = 0; x < 256; x += 64) for (let y = 0; y < 256; y += 32) g.fillRect((x + (y / 32) * 23) % 256, y, 2, 32);
  });

  // ---------------- the old library ----------------
  function library(scene, o = {}) {
    const G = new THREE.Group(), at = V3(...(o.at || [400, 0, 0])); G.position.copy(at); scene.add(G);
    const W = 14, Hh = 9, D = 12;
    const floorT = woodTex('#6e4a2e', 'rgba(0,0,0,0.25)', 4); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(4, 4);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.75 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; G.add(floor);
    const wallM = new THREE.MeshStandardMaterial({ color: '#d9c4a2', roughness: 0.95 }), panelM = new THREE.MeshStandardMaterial({ map: woodTex('#4a2f1d', 'rgba(0,0,0,0.3)', 5), roughness: 0.8 });
    const box = (w, h, d, x, y, z, m, shadow = true) => { const b = RT.mesh(new THREE.BoxGeometry(w, h, d), m, shadow); b.position.set(x, y, z); G.add(b); return b; };
    box(W, Hh, 0.3, 0, Hh / 2, -D / 2, wallM); box(W, Hh, 0.3, 0, Hh / 2, D / 2, wallM); box(0.3, Hh, D, W / 2, Hh / 2, 0, wallM);
    box(W, 0.3, D, 0, Hh, 0, new THREE.MeshStandardMaterial({ color: '#5a3b26', roughness: 0.9 }));
    // the window wall (left, −x): wall pieces between three tall windows; the panes glow with afternoon light
    const winZ = [-3.5, 0, 3.5];
    for (let k = 0; k < 4; k++) { const z0 = k === 0 ? -D / 2 : winZ[k - 1] + 0.9, z1 = k === 3 ? D / 2 : winZ[k] - 0.9; box(0.3, Hh, z1 - z0, -W / 2, Hh / 2, (z0 + z1) / 2, wallM); }
    const paneM = new THREE.MeshBasicMaterial({ color: '#fff1cf' }), panes = [];
    for (const z of winZ) { box(0.3, 1.6, 1.8, -W / 2, 0.8, z, wallM); box(0.3, 1.2, 1.8, -W / 2, Hh - 0.6, z, wallM);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 6.2), paneM); pane.rotation.y = Math.PI / 2; pane.position.set(-W / 2 - 0.05, 4.7, z); G.add(pane); panes.push(pane);
      box(0.12, 6.2, 0.1, -W / 2 + 0.05, 4.7, z, panelM); box(0.12, 0.1, 1.8, -W / 2 + 0.05, 4.7, z, panelM); }
    // wood paneling along the bottom of the walls
    box(W, 1.3, 0.1, 0, 0.65, -D / 2 + 0.2, panelM); box(0.1, 1.3, D, W / 2 - 0.2, 0.65, 0, panelM);
    // shelves full of books (back wall, right wall, and an upper gallery)
    const spines = RT.canvasTexture(512, 256, (g) => {
      const r = RT.rng(9), cols = ['#7a2e2a', '#2e4a6a', '#3f5a34', '#8a6a2a', '#5a2e4a', '#2a2a2a', '#9a7a4a', '#4a3a2a', '#6a4a7a'];
      g.fillStyle = '#2a1a10'; g.fillRect(0, 0, 512, 256);
      for (const y0 of [0, 128]) { let x = 2; while (x < 510) { const w = 10 + r() * 16, h = 90 + r() * 30; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y0 + 124 - h, w, h); g.fillStyle = 'rgba(255,220,150,0.35)'; g.fillRect(x + 2, y0 + 124 - h + 12, w - 4, 3); g.fillRect(x + 2, y0 + 124 - h * 0.35, w - 4, 2); x += w + 1; } g.fillStyle = '#4a2f1d'; g.fillRect(0, y0 + 122, 512, 6); }
    });
    spines.wrapS = THREE.RepeatWrapping;
    const shelf = (w, h, x, y, z, ry) => {
      const t = spines.clone(); t.needsUpdate = true; t.repeat.set(w / 3, h / 1.6);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
      front.position.set(x, y, z); front.rotation.y = ry; G.add(front);
      const frame = new THREE.Group(); frame.position.set(x, y, z); frame.rotation.y = ry; G.add(frame);
      for (const s of [-1, 1]) { const p = RT.mesh(new THREE.BoxGeometry(0.16, h, 0.5), panelM); p.position.set(s * w / 2, 0, 0.1); frame.add(p); }
      const top = RT.mesh(new THREE.BoxGeometry(w + 0.2, 0.18, 0.55), panelM); top.position.set(0, h / 2, 0.1); frame.add(top);
    };
    shelf(10, 4.2, 0, 2.2, -D / 2 + 0.35, 0); shelf(8, 4.2, W / 2 - 0.35, 2.2, -0.5, -Math.PI / 2);
    shelf(12, 3.2, 0, 6.9, -D / 2 + 0.35, 0);
    // the upper gallery with a railing, and the rolling ladder
    box(W - 0.6, 0.25, 1.6, 0, 5.1, -D / 2 + 1.1, panelM);
    for (let x = -6.2; x <= 6.2; x += 0.6) box(0.07, 0.9, 0.07, x, 5.7, -D / 2 + 1.85, panelM, false);
    box(W - 0.6, 0.1, 0.1, 0, 6.15, -D / 2 + 1.85, panelM);
    const ladder = new THREE.Group(); ladder.position.set(3.2, 0, -D / 2 + 1.2); ladder.rotation.x = -0.2; G.add(ladder);
    for (const s of [-1, 1]) { const r = RT.mesh(new THREE.BoxGeometry(0.08, 5.2, 0.08), panelM); r.position.set(s * 0.35, 2.6, 0); ladder.add(r); }
    for (let y = 0.4; y < 5; y += 0.45) { const r = RT.mesh(new THREE.BoxGeometry(0.7, 0.05, 0.06), panelM); r.position.set(0, y, 0); ladder.add(r); }
    // reading table with chairs (right side), a green banker's lamp
    box(3.2, 0.12, 1.4, 3.6, 1.55, 2.6, panelM); for (const [x, z] of [[2.2, 2.0], [5.0, 2.0], [2.2, 3.2], [5.0, 3.2]]) box(0.12, 1.5, 0.12, x, 0.75, z, panelM);
    for (const [x, z, r] of [[2.9, 1.4, 0], [4.3, 1.4, 0], [2.9, 3.8, Math.PI], [4.3, 3.8, Math.PI]]) { const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = r; G.add(ch);
      const seat = RT.mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), panelM); seat.position.y = 0.95; ch.add(seat); const back = RT.mesh(new THREE.BoxGeometry(0.8, 1.0, 0.1), panelM); back.position.set(0, 1.45, -0.4); ch.add(back); }
    const lampG = new THREE.Group(); lampG.position.set(4.6, 1.61, 2.6); G.add(lampG);
    lampG.add(RT.mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.06, 12), RT.metal('#b08a3a')));
    const shade = RT.mesh(new THREE.CylinderGeometry(0.06, 0.26, 0.2, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#1f5a3a', emissive: '#103020', roughness: 0.4, side: THREE.DoubleSide })); shade.position.y = 0.42; lampG.add(shade);
    const tableLight = new THREE.PointLight('#ffcf8a', 0.7, 6, 2); tableLight.position.set(4.6, 1.9, 2.6); G.add(tableLight);
    // the lectern and the Book of Once (centre of the room)
    const lect = new THREE.Group(); lect.position.set(-0.8, 0, -0.6); G.add(lect);
    lect.add(RT.mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.7, 8), panelM).translateY(0.85));
    lect.add(RT.mesh(new THREE.BoxGeometry(1.1, 0.12, 1.1), panelM).translateY(0.06));
    const top = RT.mesh(new THREE.BoxGeometry(1.7, 0.1, 1.2), panelM); top.position.y = 1.78; top.rotation.x = 0.32; lect.add(top);
    const book = makeBook(); book.group.position.set(0, 1.9, 0.02); book.group.rotation.x = 0.32; lect.add(book.group);
    // light: the afternoon sun through the tall windows, long soft beams, dust in the air
    const sun = new THREE.DirectionalLight('#ffd9a0', 1.5); sun.position.set(-12, 10, 3); sun.target.position.set(0, 0, 0); G.add(sun); G.add(sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -0.0005;
    const amb = new THREE.HemisphereLight('#ffe8c8', '#5a3a22', 0.55); G.add(amb);
    const beamTex = RT.canvasTexture(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,236,190,0.0)'); gr.addColorStop(0.25, 'rgba(255,236,190,0.38)'); gr.addColorStop(1, 'rgba(255,236,190,0.0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = h; g.fillRect(0, 0, 64, 256); });
    const beams = [];
    for (const z of winZ) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 11), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      b.position.set(-2.5, 3.6, z); b.rotation.set(0, Math.PI / 2, -0.95); b.userData.noDepth = true; G.add(b); beams.push(b); }
    const dustN = 260, dpos = new Float32Array(dustN * 3), dr = RT.rng(12); const dseed = [];
    for (let i = 0; i < dustN; i++) { dseed.push([(dr() - 0.5) * 10, dr() * 6 + 0.5, (dr() - 0.5) * 10, dr() * 6.28]); }
    const dustG = new THREE.BufferGeometry(); dustG.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
    const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ color: '#fff0c8', size: 0.035, transparent: true, opacity: 0.8, depthWrite: false })); dust.userData.noDepth = true; G.add(dust);
    const P = (x, y, z) => V3(x, y, z).add(at);
    return {
      group: G, book, lights: [sun, amb, tableLight], beams, panes,
      spots: { LECTERN: P(-0.8, 0, -0.6), BOOK: P(-0.8, 1.95, -0.6), STAND: P(-0.8, 0, 0.55), DOOR: P(1.5, 0, D / 2 - 0.8), TABLE: P(3.6, 0, 2.6), WINDOW: P(-W / 2 + 0.6, 0, 0), CENTER: P(0, 0, 0) },
      update(t) { for (let i = 0; i < dustN; i++) { const [x, y, z, ph] = dseed[i]; dpos[i * 3] = x + Math.sin(t * 0.2 + ph) * 0.4; dpos[i * 3 + 1] = y + Math.sin(t * 0.13 + ph * 2) * 0.3; dpos[i * 3 + 2] = z + Math.cos(t * 0.17 + ph) * 0.4; } dustG.attributes.position.needsUpdate = true; },
      setLit(on) { sun.visible = amb.visible = tableLight.visible = on; },
    };
  }

  // the Book of Once: two open parchment pages, a turning page, and a line of ink that writes itself (glowing gold)
  function makeBook() {
    const group = new THREE.Group();
    const leather = RT.plastic('#4a1f18', { roughness: 0.6 }), gold = RT.metal('#c9a24a');
    const cover = RT.mesh(new THREE.BoxGeometry(1.5, 0.06, 1.0), leather); cover.position.y = -0.03; group.add(cover);
    for (const s of [-1, 1]) { const e = RT.mesh(new THREE.BoxGeometry(0.7, 0.07, 0.95), new THREE.MeshStandardMaterial({ color: '#efe2c2', roughness: 0.9 })); e.position.set(s * 0.37, 0.01, 0); group.add(e); }
    for (const [x, z] of [[-0.74, -0.49], [0.74, -0.49], [-0.74, 0.49], [0.74, 0.49]]) { const c = RT.mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), gold, false); c.position.set(x, -0.02, z); group.add(c); }
    const pageGeo = () => { const g = new THREE.PlaneGeometry(0.7, 0.94, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x + 0.35) / 0.7 * Math.PI) * 0.03); } g.computeVertexNormals(); return g; };
    const mkCanvas = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 690; return c; };
    const pages = [-1, 1].map((s) => { const cv = mkCanvas(), tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
      const m = new THREE.Mesh(pageGeo(), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 })); m.rotation.x = -Math.PI / 2; m.position.set(s * 0.36, 0.05, 0); group.add(m); return { cv, tex, m }; });
    const turnPiv = new THREE.Group(); turnPiv.position.y = 0.055; group.add(turnPiv);
    const turnCv = mkCanvas(), turnTex = new THREE.CanvasTexture(turnCv), turn = new THREE.Mesh(pageGeo(), new THREE.MeshStandardMaterial({ map: turnTex, roughness: 0.92, side: THREE.DoubleSide }));
    turn.rotation.x = -Math.PI / 2; turn.position.x = 0.36; turnPiv.add(turn); turnPiv.visible = false;
    const parchment = (g, seed) => { g.fillStyle = '#efe2c2'; g.fillRect(0, 0, 512, 690); const r = RT.rng(seed); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(120,90,40,${r() * 0.06})`; g.fillRect(r() * 512, r() * 690, 3, 3); }
      const v = g.createRadialGradient(256, 345, 150, 256, 345, 460); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(110,70,20,0.28)'); g.fillStyle = v; g.fillRect(0, 0, 512, 690); };
    const FONT = 'italic 600 30px "DejaVu Serif", Georgia, serif';
    function drawPage(cv, lines, seed, header) {
      const g = cv.getContext('2d'); parchment(g, seed);
      if (header) { g.fillStyle = '#5a2a1a'; g.font = '700 58px "DejaVu Serif", Georgia, serif'; g.textAlign = 'center'; g.fillText(header, 256, 86); g.textAlign = 'left'; }
      g.font = FONT; g.fillStyle = '#2a1a10';
      lines.forEach((l, i) => { g.globalAlpha = 0.75 + RT.hash(i + seed) * 0.25; g.fillText(l, 40, (header ? 150 : 80) + i * 50); }); g.globalAlpha = 1;
    }
    let lastWrite = '';
    const book = {
      group, pages,
      page(left, right, headerL, headerR) { drawPage(pages[0].cv, left, 3, headerL); drawPage(pages[1].cv, right, 7, headerR); pages[0].tex.needsUpdate = pages[1].tex.needsUpdate = true; book._right = { lines: right, header: headerR }; lastWrite = ''; },
      // the new line (on the right page, row n) writing itself: k = 0..1 of its width, with a gold glow
      write(text, n, k, glow = 1) {
        const key = text + n + k.toFixed(2) + glow.toFixed(2); if (key === lastWrite) return; lastWrite = key;
        const R = book._right || { lines: [], header: null }; drawPage(pages[1].cv, R.lines, 7, R.header);
        const g = pages[1].cv.getContext('2d'), y = (R.header ? 150 : 80) + n * 50;
        g.save(); g.beginPath(); g.rect(0, y - 40, 40 + 440 * k, 60); g.clip();
        g.font = FONT; g.shadowColor = `rgba(255,190,60,${0.9 * glow})`; g.shadowBlur = 22 * glow; g.fillStyle = glow > 0.05 ? '#7a4a12' : '#2a1a10'; g.fillText(text, 40, y);
        if (glow > 0.05) { g.shadowBlur = 8; g.fillStyle = `rgba(255,214,120,${0.75 * glow})`; g.fillText(text, 40, y); }
        g.restore(); pages[1].tex.needsUpdate = true;
      },
      flip(k, lines) { turnPiv.visible = k > 0 && k < 1; turnPiv.rotation.z = Math.PI * k; if (lines && turnPiv.visible && !book._turnDrawn) { drawPage(turnCv, lines, 11); turnTex.needsUpdate = true; book._turnDrawn = true; } },
    };
    return book;
  }

  // ---------------- the Lantern Festival: a creek in the park, an arched wooden bridge, lanterns ----------------
  function festival(scene, o = {}) {
    const G = new THREE.Group(), at = V3(...(o.at || [600, 0, 0])); G.position.copy(at); scene.add(G);
    const r = RT.rng(21);
    const grass = new THREE.MeshStandardMaterial({ color: '#3d5a34', roughness: 1 }), bankM = new THREE.MeshStandardMaterial({ color: '#4a3a2a', roughness: 1 });
    // ground with a creek along x (z between −2.2 and 2.2), sloped banks
    for (const s of [-1, 1]) { const g = RT.mesh(new THREE.BoxGeometry(120, 1, 50), grass, false); g.position.set(0, -0.5, s * 27.2); g.receiveShadow = true; G.add(g);
      const b = RT.mesh(new THREE.BoxGeometry(120, 0.2, 1.6), bankM, false); b.position.set(0, -0.35, s * 2.3); b.rotation.x = s * 0.55; G.add(b); }
    const bed = RT.mesh(new THREE.BoxGeometry(120, 0.2, 5), bankM, false); bed.position.y = -1.0; G.add(bed);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(120, 4.6), new THREE.MeshStandardMaterial({ color: '#0d1a2a', roughness: 0.08, metalness: 0.6 })); water.rotation.x = -Math.PI / 2; water.position.y = -0.55; G.add(water); water.userData.water = true;
    // the arched bridge across the creek (deck along z), with railings
    const woodM = new THREE.MeshStandardMaterial({ map: woodTex('#7a5a3a', 'rgba(0,0,0,0.25)', 8), roughness: 0.85 });
    const archY = (z) => 0.05 + 0.9 * Math.cos((z / 4.2) * Math.PI / 2);
    for (let z = -4.2; z <= 4.2; z += 0.35) { const p = RT.mesh(new THREE.BoxGeometry(2.6, 0.12, 0.32), woodM); const dz = 0.01, sl = (archY(z + dz) - archY(z - dz)) / (2 * dz); p.position.set(0, archY(z), z); p.rotation.x = -Math.atan(sl); G.add(p); }
    for (const s of [-1, 1]) {
      for (let z = -4.2; z <= 4.21; z += 1.05) { const post = RT.mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), woodM); post.position.set(s * 1.25, archY(z) + 0.55, z); G.add(post); }
      for (let z = -4.2; z < 4.2; z += 0.35) { const rl = RT.mesh(new THREE.BoxGeometry(0.1, 0.1, 0.38), woodM, false); const dz = 0.01, sl = (archY(z + 0.17 + dz) - archY(z + 0.17 - dz)) / (2 * dz); rl.position.set(s * 1.25, archY(z + 0.17) + 1.08, z + 0.17); rl.rotation.x = -Math.atan(sl); G.add(rl); }
    }
    // trees around (dark at dusk), lamp posts at the bridge ends
    const trunkM = RT.plastic('#3a2a1e', { roughness: 1 }), leafM = RT.plastic('#2a4a2a', { roughness: 1 });
    const trees = [];
    for (let k = 0; k < 22; k++) { const side = k % 2 ? 1 : -1, x = (r() - 0.5) * 50, z = side * (5 + r() * 14); const t = new THREE.Group(); t.position.set(x, 0, z); G.add(t); trees.push(t);
      t.add(RT.mesh(new THREE.CylinderGeometry(0.22, 0.3, 4.4, 6), trunkM).translateY(2.2)); for (let b = 0; b < 3; b++) { const rad = 1.5 + r() * 0.6, s = RT.mesh(new THREE.IcosahedronGeometry(rad, 0), leafM); s.position.set((r() - 0.5) * 1.4, 2.8 + rad + b * 0.8, (r() - 0.5) * 1.4); t.add(s); } }   // canopy above head height
    const lanternCols = ['#ff9a3a', '#ffcf5a', '#ff6a4a', '#ffb0c0', '#ffd890'];
    const glowM = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.8, roughness: 0.6, toneMapped: false });
    // strings of paper lanterns: from the bridge's end posts to the trees, sagging
    const lanterns = [];
    const string = (a, b, n, sag = 0.35) => { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * sag; pts.push(p); }
      const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.012, 3, false), RT.plastic('#2a2018')); G.add(line);
      for (let i = 1; i < n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * sag + 0.22; const l = RT.mesh(new THREE.SphereGeometry(0.16, 10, 8), glowM(lanternCols[(i + n) % lanternCols.length]), false); l.scale.y = 1.25; l.position.copy(p); G.add(l); lanterns.push(l); } };
    // the strings hang from lantern poles on the bridge, high enough to walk under (lowest lantern ≈ 3.1)
    const pole = (x, z) => { const y0 = archY(z), h = 3.55 - y0, m = RT.mesh(new THREE.BoxGeometry(0.12, h, 0.12), woodM); m.position.set(x, y0 + h / 2, z); G.add(m); return V3(x, 3.5, z); };
    for (const s of [-1, 1]) for (const zz of [-4.2, 4.2]) { const t = trees[Math.floor(r() * trees.length)]; const a = pole(s * 1.25, zz), b = V3(s * 7 + (r() - 0.5) * 3, 3.9, zz + Math.sign(zz) * (3 + r() * 3)); string(a, b, 7); }
    string(pole(-1.25, 0), V3(-9, 4.0, -6), 9); string(pole(1.25, 0), V3(9, 4.0, 6), 9);
    string(V3(-12, 3.75, 6), V3(12, 3.75, 7), 14); string(V3(-12, 3.75, -7), V3(12, 3.75, -6), 14);
    // floating lanterns on the creek
    const floaters = [];
    for (let k = 0; k < 26; k++) { const f = new THREE.Group(); f.add(RT.mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), glowM(lanternCols[k % lanternCols.length]), false)); f.userData = { x: (r() - 0.5) * 40, z: (r() - 0.5) * 3.2, v: 0.12 + r() * 0.15, ph: r() * 6 }; G.add(f); floaters.push(f); }
    // warm light from the lanterns
    const lights = [];
    for (const [x, y, z] of [[0, 2.2, 0], [-6, 2.6, 4], [6, 2.6, -4], [-8, 2.4, -5], [8, 2.4, 6]]) { const L = new THREE.PointLight('#ffb060', 1.6, 12, 1.6); L.position.set(x, y, z); G.add(L); lights.push(L); }
    const P = (x, y, z) => V3(x, y, z).add(at);
    return {
      group: G, lanterns, floaters, lights, archY: (z) => archY(z),
      setNight(on) { for (const l of lights) l.visible = on; for (const l of lanterns) l.material.emissiveIntensity = on ? 1.8 : 0.15; for (const f of floaters) f.visible = on; },
      spots: { BRIDGE: P(0, archY(0), 0), BRIDGE_N: P(0, archY(-2.5), -2.5), BRIDGE_S: P(0, archY(2.5), 2.5), CROWD: P(-3.5, 0, 7.5), BANK_S: P(1.5, 0, 6.0) },
      deckY: (z) => archY(z) + 0.06,
      update(t) { for (const f of floaters) { const u = f.userData; f.position.set(((u.x + t * u.v + 20) % 40) - 20, -0.42 + Math.sin(t * 1.3 + u.ph) * 0.03, u.z); f.rotation.y = t * 0.2 + u.ph; }
        lanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.1 + i) * 0.08; }); },
    };
  }

  // ---------------- Grandma's bedroom (memory) ----------------
  function bedroom(scene, o = {}) {
    const G = new THREE.Group(), at = V3(...(o.at || [800, 0, 0])); G.position.copy(at); scene.add(G);
    const W = 7, Hh = 3.6, D = 6;
    const wallT = RT.canvasTexture(128, 128, (g) => { g.fillStyle = '#e8d8bf'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(160,120,90,0.25)'; for (let x = 0; x < 128; x += 32) for (let y = 0; y < 128; y += 32) { g.beginPath(); g.arc(x + 16, y + 16, 5, 0, 7); g.fill(); } });
    wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(4, 2);
    const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.95 }), woodM = new THREE.MeshStandardMaterial({ map: woodTex('#7a5236', 'rgba(0,0,0,0.25)', 6), roughness: 0.8 });
    const box = (w, h, d, x, y, z, m) => { const b = RT.mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); G.add(b); return b; };
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), woodM); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; G.add(fl);
    box(W, Hh, 0.2, 0, Hh / 2, -D / 2, wallM); box(0.2, Hh, D, -W / 2, Hh / 2, 0, wallM); box(0.2, Hh, D, W / 2, Hh / 2, 0, wallM); box(W, 0.2, D, 0, Hh, 0, wallM);
    // window (evening blue) on the back wall
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), new THREE.MeshBasicMaterial({ color: '#7f9ccf' })); win.position.set(1.6, 2.1, -D / 2 + 0.12); G.add(win);
    box(1.8, 0.1, 0.1, 1.6, 2.85, -D / 2 + 0.15, woodM); box(1.8, 0.1, 0.1, 1.6, 1.35, -D / 2 + 0.15, woodM); box(0.08, 1.5, 0.1, 1.6, 2.1, -D / 2 + 0.15, woodM);
    // the bed (head against the back wall), blanket, pillow; nightstand with a lamp; a chair beside the bed
    box(2.0, 0.5, 3.4, -0.8, 0.45, -1.2, woodM); box(2.1, 1.3, 0.15, -0.8, 0.95, -2.95, woodM);
    const mattress = box(1.9, 0.3, 3.2, -0.8, 0.85, -1.2, new THREE.MeshStandardMaterial({ color: '#f2eee6', roughness: 1 }));
    const blanket = RT.mesh(RT.roundedBoxGeometry(1.95, 0.5, 2.3, 0.18, 3), new THREE.MeshStandardMaterial({ color: '#8a5a6a', roughness: 1 })); blanket.position.set(-0.8, 1.2, -0.7); blanket.userData.noClip = true; G.add(blanket);
    box(1.2, 0.22, 0.6, -0.8, 1.12, -2.5, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }));
    box(0.7, 0.8, 0.6, 0.7, 0.4, -2.5, woodM);
    const lamp = new THREE.Group(); lamp.position.set(0.7, 0.8, -2.5); G.add(lamp);
    lamp.add(RT.mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.4, 10), RT.plastic('#c9b08a')).translateY(0.2));
    const shade = RT.mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.32, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#fff0d0', emissive: '#ffc070', emissiveIntensity: 0.9, side: THREE.DoubleSide })); shade.position.y = 0.55; lamp.add(shade);
    const lampL = new THREE.PointLight('#ffc27a', 1.6, 9, 1.4); lampL.position.set(0.7, 1.5, -2.3); lampL.castShadow = true; G.add(lampL);
    const amb = new THREE.HemisphereLight('#c8d4f0', '#5a4030', 0.45); G.add(amb);
    const chair = new THREE.Group(); chair.position.set(1.05, 0, -1.0); chair.rotation.y = -Math.PI / 2; G.add(chair);
    const seat = RT.mesh(new THREE.BoxGeometry(0.9, 0.1, 0.9), woodM); seat.position.y = 0.88; chair.add(seat); const back = RT.mesh(new THREE.BoxGeometry(0.9, 1.0, 0.1), woodM); back.position.set(0, 1.38, -0.45); chair.add(back);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.4), new THREE.MeshStandardMaterial({ color: '#b89a72' })); photo.position.set(-2.4, 2.2, -D / 2 + 0.12); G.add(photo);
    const P = (x, y, z) => V3(x, y, z).add(at);
    return { group: G, lights: [lampL, amb], spots: { BED: P(-0.8, 1.0, -1.2), PILLOW: P(-0.8, 1.15, -2.4), CHAIR: P(1.05, 0, -1.0), MATTRESS_TOP: 1.0, CHAIR_TOP: 0.93 }, update() {}, setLit(on) { lampL.visible = amb.visible = on; } };
  }


  // ---------------- the library from the street (golden light): facade, steps, sign, ivy; a street and the far sidewalk ----------------
  function libraryFront(scene, o = {}) {
    const G = new THREE.Group(), at = V3(...(o.at || [400, 0, 40])); G.position.copy(at); scene.add(G);
    const brick = RT.canvasTexture(256, 256, (g) => { g.fillStyle = '#8a4a36'; g.fillRect(0, 0, 256, 256); const r = RT.rng(3);
      for (let y = 0; y < 256; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < 256; x += 32) { g.fillStyle = `hsl(${12 + r() * 10},${38 + r() * 12}%,${30 + r() * 10}%)`; g.fillRect(x + 1, y + 1, 30, 14); } });
    brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(4, 3);
    const brickM = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 }), trimM = RT.plastic('#e8dcc4', { roughness: 0.8 }), darkM = RT.plastic('#2a2622', { roughness: 0.9 });
    const box = (w, h, d, x, y, z, m) => { const b = RT.mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); G.add(b); return b; };
    // street, sidewalks, grass
    const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 7), new THREE.MeshStandardMaterial({ color: '#4a4a4e', roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 7); road.receiveShadow = true; G.add(road);
    for (const z of [2.2, 11.8]) { const sw = RT.mesh(new THREE.BoxGeometry(200, 0.18, 2.6), RT.plastic('#b8b0a4', { roughness: 0.95 })); sw.position.set(0, 0.09, z); sw.receiveShadow = true; G.add(sw); }
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(200, 80), new THREE.MeshStandardMaterial({ color: '#5a7a44', roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.01, -20); grass.receiveShadow = true; G.add(grass);
    for (let x = -60; x <= 60; x += 2.5) { const l = RT.mesh(new THREE.BoxGeometry(1.2, 0.04, 0.14), RT.plastic('#e8e2c8'), false); l.position.set(x, 0.02, 7); G.add(l); }
    // the building: two storeys, tall arched windows, columns, double door, steps, a sign
    box(14, 10, 8, 0, 5, -4, brickM); box(14.6, 0.6, 8.6, 0, 10.2, -4, trimM); box(15, 1.2, 9, 0, 10.9, -4, darkM);
    const winM = new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: 0.12, metalness: 0.5, emissive: '#6a4a20', emissiveIntensity: 0.35 });
    for (const x of [-5, -2.6, 2.6, 5]) for (const y of [3.2, 7.4]) { box(1.5, 2.8, 0.1, x, y, 0.02, winM); box(1.8, 0.2, 0.25, x, y - 1.5, 0.08, trimM); const arch = RT.mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.22, 16, 1, false, 0, Math.PI), trimM); arch.rotation.set(Math.PI / 2, Math.PI / 2, 0); arch.position.set(x, y + 1.4, 0.06); G.add(arch); }
    box(2.6, 3.4, 0.12, 0, 1.9, 0.04, RT.plastic('#4a2a1a', { roughness: 0.7 })); box(0.06, 3.3, 0.14, 0, 1.9, 0.1, RT.metal('#c9a24a'));
    for (const x of [-1.8, 1.8]) box(0.5, 4.6, 0.5, x, 2.3, 0.3, trimM);
    for (let k = 0; k < 3; k++) box(4.4 - k * 0.3, 0.2, 1.2 - k * 0.3, 0, 0.1 + k * 0.2, 0.9 - k * 0.15, trimM);
    const signT = RT.canvasTexture(512, 224, (g) => { g.fillStyle = '#1e2a22'; g.fillRect(0, 0, 512, 224); g.strokeStyle = '#c9a24a'; g.lineWidth = 8; g.strokeRect(10, 10, 492, 204);
      g.fillStyle = '#e8c870'; g.textAlign = 'center';
      const fit = (txt, px, y) => { g.font = `800 ${px}px "DejaVu Serif", Georgia, serif`; const w = g.measureText(txt).width; if (w > 440) g.font = `800 ${Math.floor(px * 440 / w)}px "DejaVu Serif", Georgia, serif`; g.fillText(txt, 256, y); };   // always inside the frame
      fit('HOLLOW BAY', 66, 98); fit('LIBRARY', 60, 176); });
    box(3.0, 1.38, 0.1, 0, 4.55, 0.33, darkM);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.27), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.6 })); sign.position.set(0, 4.55, 0.385); G.add(sign);
    // ivy patches
    const ivyM = new THREE.MeshStandardMaterial({ color: '#3d6a30', roughness: 1 }), r = RT.rng(5);
    for (let k = 0; k < 160; k++) { const x = (r() < 0.5 ? -1 : 1) * (5.6 + r() * 1.4), y = r() * 8.5; const l = RT.mesh(new THREE.IcosahedronGeometry(0.18 + r() * 0.12, 0), ivyM, false); l.position.set(x, y, 0.15 + r() * 0.1); G.add(l); }
    // a lamp post, a tree and a bench on this side; cardboard boxes (scene 24) by the steps
    const post = RT.mesh(new THREE.CylinderGeometry(0.08, 0.1, 4, 6), darkM); post.position.set(-7.5, 2, 2.0); G.add(post);
    const head = RT.mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffb050', emissiveIntensity: 0.6 })); head.position.set(-7.5, 4.1, 2.0); G.add(head);
    const tree = new THREE.Group(); tree.position.set(8.5, 0, 1.8); G.add(tree); tree.add(RT.mesh(new THREE.CylinderGeometry(0.25, 0.32, 3.4, 6), RT.plastic('#4a3020')).translateY(1.7));
    for (let b = 0; b < 4; b++) { const s = RT.mesh(new THREE.IcosahedronGeometry(1.4, 0), RT.plastic(['#6a8a3a', '#a8862a', '#c27a2a', '#7a9a44'][b], { roughness: 1 })); s.position.set((r() - 0.5) * 1.6, 3.8 + b * 0.5, (r() - 0.5) * 1.6); tree.add(s); }
    const boxesG = new THREE.Group(); boxesG.position.set(3.4, 0.18, 2.2); G.add(boxesG);
    const cardM = RT.plastic('#b98a52', { roughness: 0.95 });
    for (const [x, y, z, s] of [[0, 0.3, 0, 0.6], [0.7, 0.3, 0.1, 0.6], [0.35, 0.9, 0.05, 0.55], [-0.6, 0.25, 0.3, 0.5]]) { const b = RT.mesh(new THREE.BoxGeometry(s, s, s), cardM); b.position.set(x, y, z); boxesG.add(b); }
    // the houses across the street (simple facades)
    for (let k = 0; k < 6; k++) { const x = -20 + k * 8, h = 6 + r() * 3, col = ['#d9c7a8', '#a8b8c8', '#c8a8a0', '#b8c8a0'][k % 4];
      box(7, h, 6, x, h / 2, 17.5, RT.plastic(col, { roughness: 0.95 })); box(7.4, 0.5, 6.4, x, h + 0.25, 17.5, darkM);
      for (const wx of [-2, 2]) box(1.2, 1.4, 0.1, x + wx, h * 0.6, 14.45, winM); box(1.2, 2.2, 0.1, x, 1.1, 14.45, RT.plastic('#5a3a2a')); }
    const P = (x, y, z) => V3(x, y, z).add(at);
    return { group: G, boxes: boxesG, spots: { DOOR: P(0, 0.18, 1.6), STEPS: P(0, 0.18, 2.4), BOXES: P(3.4, 0.18, 2.2), ACROSS: P(-2.5, 0.18, 11.6), STREET: P(0, 0, 7) }, update() {} };
  }

  // ---------------- underwater (flashback): blue depth, light from above, bubbles ----------------
  function underwater(scene, o = {}) {
    const G = new THREE.Group(), at = V3(...(o.at || [1000, 0, 0])); G.position.copy(at); scene.add(G);
    const skyTex = RT.canvasTexture(16, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#9fd0e0'); gr.addColorStop(0.25, '#3a7a96'); gr.addColorStop(0.7, '#123a52'); gr.addColorStop(1, '#06141f'); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })); G.add(dome);
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(120, 120, 30, 30), new THREE.MeshBasicMaterial({ color: '#cfeaf0', transparent: true, opacity: 0.55, side: THREE.DoubleSide, fog: false })); surf.rotation.x = Math.PI / 2; surf.position.y = 6; G.add(surf);
    const rayTex = RT.canvasTexture(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(220,245,255,0.5)'); gr.addColorStop(1, 'rgba(220,245,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = h; g.fillRect(0, 0, 64, 256); });
    const rays = [];
    for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 12), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.position.set(-4 + k * 1.4, 0, -2 + (k % 3)); m.rotation.set(0, k * 0.5, 0.15 - k * 0.04); m.userData.noDepth = true; G.add(m); rays.push(m); }
    const bubbleTex = RT.canvasTexture(32, 32, (g) => { g.strokeStyle = 'rgba(230,250,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(16, 16, 11, 0, 7); g.stroke(); });
    const bubbles = []; const r = RT.rng(8);
    for (let k = 0; k < 60; k++) { const b = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthWrite: false, fog: false })); const s = 0.06 + r() * 0.12; b.scale.set(s, s, 1); b.userData = { x: (r() - 0.5) * 3, z: (r() - 0.5) * 2, y0: -4 + r() * 6, v: 0.6 + r() * 0.8 }; b.userData.noDepth = true; G.add(b); bubbles.push(b); }
    const light = new THREE.HemisphereLight('#bfefff', '#0a2a3a', 1.2); G.add(light);
    const P = (x, y, z) => V3(x, y, z).add(at);
    return { group: G, lights: [light], spots: { CENTER: P(0, 0, 0) }, setLit(on) { light.visible = on; },
      update(t) { for (const b of bubbles) { const u = b.userData; b.position.set(u.x + Math.sin(t * 2 + u.y0) * 0.1, ((u.y0 + t * u.v + 4) % 10) - 4, u.z); } rays.forEach((m, k) => { m.material.opacity = 0.6 + 0.4 * Math.sin(t * 1.3 + k); }); surf.position.y = 6 + Math.sin(t) * 0.05; } };
  }

  RT.town = { library, festival, bedroom, makeBook, libraryFront, underwater };
})();
