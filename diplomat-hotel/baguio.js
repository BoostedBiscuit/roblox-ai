// =====================================================================================
// baguio.js: the reusable 3D world for Ang Hotel sa Tuktok ng Dominican Hill (low-poly, flat-shaded, heavy fog).
// An approximation for storytelling, not an architectural survey.
//
//   const W = RT.baguio.build(scene);
//   W.update(t, { windows: fn(i, t) → 0..1 | number, sign: 0..1, fountain: 1, lampsCorr: fn(i, t) → 0..1, cityLights: 0..1, fogDrift: 1 })
//   W.spots: TOP, ENTRANCE, DOOR, GATE, CROSS, COURT, FOUNTAIN, ROAD (points up the hill), FRONT_WINDOWS (world positions), CORR (interior set)
//   W.ground(x, z) → terrain height
// Places: the hill + Benguet pines + rolling fog · the retreat house / hotel (stone and concrete, grey and faded red, arched windows,
// inner courtyard with a fountain and an arcade, front entrance + heavy door, rooftop patio with a stone cross facing the city)
// · the winding road with pines and the gate · the Baguio skyline of colourful houses stacked on the hills
// · a separate interior set (y = -300): a long corridor with arches, doors, ceiling lamps, a doorway alcove and an empty room.
// =====================================================================================
(function () {
  'use strict';
  const RT = window.RT;
  const M = (x, y, z, rx, ry, rz, sx, sy, sz) => RT.mat4(x, y, z, rx, ry, rz, sx, sy, sz);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const TOP = 30;
  const flat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.92, metalness: 0, flatShading: true }, o));

  function Batch() {
    const b = {};
    return {
      add(mat, geo, matrix) { (b[mat.uuid] = b[mat.uuid] || { mat, items: [] }).items.push({ geo, matrix }); },
      build(group, shadows = true) { for (const k in b) group.add(RT.mesh(RT.mergeGeometries(b[k].items), b[k].mat, shadows)); },
    };
  }
  // weathered plaster: grime streaks under ledges, damp patches, faint cracks (the building's grey and faded red)
  function plasterTex(base, seed) {
    const r = RT.rng(seed);
    const t = RT.canvasTexture(256, 256, (g) => {
      g.fillStyle = base; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,36,30' : '255,250,240'},${0.03 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 50, 6 + r() * 30, r() * 3, 0, 7); g.fill(); }
      for (let i = 0; i < 26; i++) { const x = r() * 256, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(30,28,24,0.18)'); gr.addColorStop(1, 'rgba(30,28,24,0)'); g.fillStyle = gr; g.fillRect(x, 0, 3 + r() * 8, 120 + r() * 136); }
      g.strokeStyle = 'rgba(20,18,16,0.25)'; g.lineWidth = 1;
      for (let i = 0; i < 8; i++) { let x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 24; y += r() * 18; g.lineTo(x, y); } g.stroke(); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function tilesTex(a, b) {
    const t = RT.canvasTexture(128, 128, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 32, y * 32, 32, 32); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.strokeRect(x * 32 + 0.5, y * 32 + 0.5, 31, 31); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  // an arched window outline (rectangle + half circle), w wide, h tall to the top of the arch, origin bottom centre
  function archShape(w, h) {
    const r = w / 2, s = new THREE.Shape();
    s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0);
    return s;
  }

  function build(scene, o = {}) {
    const G = new THREE.Group(); G.name = 'baguio'; scene.add(G);
    const B = new Batch(), r = RT.rng(o.seed || 1913);
    // ---------------- terrain: Dominican Hill with a flat top, the city hills to the south (+z) ----------------
    const hillH = (x, z) => {
      const d = Math.hypot(x, z);
      let h = 33 * Math.exp(-(d * d) / (2 * 78 * 78)) + 1.3 * Math.sin(x * 0.07) * Math.cos(z * 0.06) + 0.8 * Math.sin(x * 0.19 + z * 0.13);
      h += 16 * Math.exp(-((x - 180) ** 2 + (z - 260) ** 2) / (2 * 110 * 110)) + 13 * Math.exp(-((x + 200) ** 2 + (z - 300) ** 2) / (2 * 120 * 120))
         + 20 * Math.exp(-((x - 40) ** 2 + (z - 470) ** 2) / (2 * 140 * 140)) + 26 * Math.exp(-((x + 360) ** 2 + (z + 80) ** 2) / (2 * 120 * 120));
      const k = RT.smooth(46, 64, d);
      return RT.lerp(TOP, Math.min(h, TOP), k);
    };
    const tg = new THREE.PlaneGeometry(1400, 1400, 170, 170); tg.rotateX(-Math.PI / 2);
    const tp = tg.attributes.position, col = new Float32Array(tp.count * 3), c = new THREE.Color();
    const grassA = new THREE.Color('#4f7a3a'), grassB = new THREE.Color('#6c8a3e'), needle = new THREE.Color('#7a6a44'), soil = new THREE.Color('#8a6e4a');
    for (let i = 0; i < tp.count; i++) {
      const x = tp.getX(i), z = tp.getZ(i), h = hillH(x, z); tp.setY(i, h);
      c.copy(grassA).lerp(grassB, 0.5 + 0.5 * Math.sin(x * 0.05 + z * 0.04)).lerp(needle, RT.smooth(50, 140, Math.hypot(x, z)) * 0.35 * (0.5 + 0.5 * Math.sin(x * 0.11)));
      if (Math.hypot(x, z) < 52) c.lerp(soil, 0.25);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.computeVertexNormals();
    const terrain = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })); terrain.receiveShadow = true; G.add(terrain);
    const ground = (x, z) => hillH(x, z);

    // ---------------- the winding road up the hill (south side) and the gate ----------------
    const ROADPTS = [[0, 50], [10, 68], [-6, 88], [10, 112], [-8, 140], [12, 172], [-4, 205], [8, 240]].map(([x, z]) => V3(x, ground(x, z) + 0.12, z));
    const roadCurve = new THREE.CatmullRomCurve3(ROADPTS);
    const RN = 220, rpts = roadCurve.getSpacedPoints(RN);
    const roadPos = [], roadIdx = [];
    rpts.forEach((p, i) => { const tan = roadCurve.getTangentAt(i / RN), side = V3(tan.z, 0, -tan.x).normalize();
      for (const s of [-1, 1]) { const q = p.clone().addScaledVector(side, s * 3.2); q.y = ground(q.x, q.z) + 0.14; roadPos.push(q.x, q.y, q.z); } });
    for (let i = 0; i < RN; i++) { const a = i * 2; roadIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(roadPos, 3)); rg.setIndex(roadIdx); rg.computeVertexNormals();
    const road = new THREE.Mesh(rg, flat('#3d3a38', { roughness: 0.95 })); road.receiveShadow = true; G.add(road);
    const nearRoad = (x, z) => { for (let i = 0; i <= RN; i += 4) if (Math.hypot(rpts[i].x - x, rpts[i].z - z) < 7) return true; return false; };
    // gate: two stone pillars and an iron gate across the road at the top
    const stone = flat('#8f8b84'), iron = flat('#1d1e22', { metalness: 0.4, roughness: 0.6 });
    const GATE = V3(0, TOP, 49);
    for (const s of [-1, 1]) { B.add(stone, new THREE.BoxGeometry(1.4, 4.6, 1.4), M(GATE.x + s * 4.0, TOP + 2.3, GATE.z)); B.add(stone, new THREE.BoxGeometry(1.8, 0.4, 1.8), M(GATE.x + s * 4.0, TOP + 4.8, GATE.z)); }
    const gateL = new THREE.Group(), gateR = new THREE.Group();
    for (const [gg, s] of [[gateL, -1], [gateR, 1]]) {
      gg.position.set(GATE.x + s * 3.3, TOP, GATE.z); G.add(gg);
      for (let k = 0; k < 7; k++) { const b = RT.mesh(new THREE.BoxGeometry(0.08, 3.4, 0.08), iron); b.position.set(-s * (0.2 + k * 0.45), 1.75, 0); gg.add(b); }
      for (const y of [0.5, 3.2]) { const b = RT.mesh(new THREE.BoxGeometry(3.1, 0.1, 0.1), iron); b.position.set(-s * 1.55, y, 0); gg.add(b); }
    }

    // ---------------- Benguet pines: tall, thin, layered crowns (instanced) ----------------
    const pinePts = [];
    for (let i = 0; i < 2600; i++) {
      const a = r() * Math.PI * 2, d = 40 + Math.pow(r(), 0.8) * 360, x = Math.cos(a) * d, z = Math.sin(a) * d * (z => z)(1);
      if (d < 58 && Math.abs(Math.atan2(x, z)) < 0.6) continue;                   // keep the front lawn and the gate clear
      if (nearRoad(x, z)) continue;
      if (z > 120 && Math.abs(x) < 460 && d > 150) { if (r() < 0.82) continue; }  // the city: only a few pines between houses
      pinePts.push([x, z, 0.75 + r() * 0.6]);
    }
    for (const p of ROADPTS) for (const s of [-1, 1]) { const x = p.x + s * (6.5 + r() * 2), z = p.z + (r() - 0.5) * 8; pinePts.push([x, z, 0.9 + r() * 0.4]); }   // lining the road
    const trunkG = new THREE.CylinderGeometry(0.22, 0.38, 1, 6); trunkG.translate(0, 0.5, 0);
    const crownParts = []; for (let k = 0; k < 5; k++) { const cg = new THREE.ConeGeometry(2.6 - k * 0.42, 3.2, 7); crownParts.push({ geo: cg, matrix: M(Math.sin(k * 2.1) * 0.35, 0.55 + k * 1.55, Math.cos(k * 1.7) * 0.35, 0, k * 0.9, 0) }); }
    const crownG = RT.mergeGeometries(crownParts);
    const trunks = new THREE.InstancedMesh(trunkG, flat('#5a4130'), pinePts.length), crowns = new THREE.InstancedMesh(crownG, flat('#2f5a34'), pinePts.length);
    const dm = new THREE.Object3D(), pc = new THREE.Color();
    pinePts.forEach(([x, z, s], i) => {
      const y = ground(x, z) - 0.2, H = 15 * s;
      dm.position.set(x, y, z); dm.rotation.set(0, r() * 6.28, (r() - 0.5) * 0.06); dm.scale.set(s, H, s); dm.updateMatrix(); trunks.setMatrixAt(i, dm.matrix);
      dm.position.set(x, y + H * 0.48, z); dm.scale.set(s * 0.95, s * 1.12, s * 0.95); dm.updateMatrix(); crowns.setMatrixAt(i, dm.matrix);
      pc.setHSL(0.31 + r() * 0.05, 0.35 + r() * 0.15, 0.2 + r() * 0.08); crowns.setColorAt(i, pc);
    });
    crowns.instanceColor.needsUpdate = true;
    for (const m of [trunks, crowns]) { m.castShadow = true; m.receiveShadow = true; G.add(m); }

    // ---------------- the Baguio skyline: colourful houses stacked on the southern hills ----------------
    const winTex = RT.canvasTexture(64, 64, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2b2b33'; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) g.fillRect(6 + x * 20, 8 + y * 19, 11, 10); });
    const winEmi = RT.canvasTexture(64, 64, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); const rr = RT.rng(5); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { if (rr() < 0.62) { g.fillStyle = rr() < 0.7 ? '#ffcf80' : '#dfe9ff'; g.fillRect(6 + x * 20, 8 + y * 19, 11, 10); } } });
    const houseM = new THREE.MeshStandardMaterial({ map: winTex, emissiveMap: winEmi, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.9 });
    const roofM = flat('#7a3b2e');
    const housePts = [];
    for (let i = 0; i < 3200; i++) {
      const x = -520 + r() * 1040, z = 125 + Math.pow(r(), 0.85) * 520;
      if (Math.hypot(x, z) < 150 || nearRoad(x, z)) continue;
      housePts.push([x, z]);
    }
    const PAL = ['#f2c14e', '#e86f5e', '#7fb8d9', '#9ccf8a', '#f4f1e6', '#f29e4c', '#d98ac0', '#6fd0c4', '#e9e06a', '#c9d6e3'];
    const houseG = new THREE.BoxGeometry(1, 1, 1); houseG.translate(0, 0.5, 0);
    const houses = new THREE.InstancedMesh(houseG, houseM, housePts.length), roofs = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 0.5, 4).translate(0, 0.25, 0).rotateY(Math.PI / 4), roofM, housePts.length);
    housePts.forEach(([x, z], i) => {
      const w = 5 + r() * 7, h = 4 + r() * (r() < 0.2 ? 14 : 7), d = 5 + r() * 6, y = ground(x, z) - 0.5;
      dm.position.set(x, y, z); dm.rotation.set(0, (r() - 0.5) * 0.5, 0); dm.scale.set(w, h, d); dm.updateMatrix(); houses.setMatrixAt(i, dm.matrix);
      dm.position.set(x, y + h, z); dm.scale.set(w * 1.05, Math.min(w, d) * (r() < 0.4 ? 0.01 : 0.8), d * 1.05); dm.updateMatrix(); roofs.setMatrixAt(i, dm.matrix);
      pc.set(PAL[(r() * PAL.length) | 0]); houses.setColorAt(i, pc);
    });
    houses.instanceColor.needsUpdate = true; houses.receiveShadow = true; G.add(houses); G.add(roofs);

    // ---------------- THE BUILDING (centre (0, TOP, 0); front faces +z, the city) ----------------
    const BW = 60, BD = 40, FH = 5.2, NF = 2, CWD = 28, CDD = 18;             // footprint, floor height, courtyard
    const greyM = new THREE.MeshStandardMaterial({ map: plasterTex('#a6a49d', 11), roughness: 0.95, flatShading: true });
    const redM = new THREE.MeshStandardMaterial({ map: plasterTex('#9a5246', 12), roughness: 0.95, flatShading: true });
    const trimM = flat('#cfcac0'), darkM = flat('#17161a'), woodM = flat('#4a3324'), roofTop = flat('#7d7a74');
    greyM.map.repeat.set(4, 1); redM.map.repeat.set(4, 0.5);
    const wallH = FH * NF;
    // four wings around the courtyard (outer walls), a faded red ground floor band, cornices, parapets
    const wing = (cx, cz, w, d) => {
      B.add(greyM, new THREE.BoxGeometry(w, wallH, d), M(cx, TOP + wallH / 2, cz));
      B.add(redM, new THREE.BoxGeometry(w + 0.12, 2.0, d + 0.12), M(cx, TOP + 1.0, cz));
      B.add(trimM, new THREE.BoxGeometry(w + 0.5, 0.35, d + 0.5), M(cx, TOP + FH, cz));
      B.add(trimM, new THREE.BoxGeometry(w + 0.7, 0.45, d + 0.7), M(cx, TOP + wallH + 0.2, cz));
      B.add(greyM, new THREE.BoxGeometry(w + 0.4, 0.9, d + 0.4), M(cx, TOP + wallH + 0.85, cz));       // parapet block (the roof top is inset below)
      B.add(roofTop, new THREE.BoxGeometry(w - 0.6, 0.1, d - 0.6), M(cx, TOP + wallH + 1.31, cz));
    };
    const wd = (BD - CDD) / 2, ww = (BW - CWD) / 2;
    wing(0, CDD / 2 + wd / 2, BW, wd); wing(0, -(CDD / 2 + wd / 2), BW, wd);
    wing(CWD / 2 + ww / 2, 0, ww, CDD); wing(-(CWD / 2 + ww / 2), 0, ww, CDD);
    // windows: dark arched recesses + glass panes that can light up (front façade: separate meshes, indexed for the story)
    const winShape = archShape(1.7, 3.0), winGeo = new THREE.ShapeGeometry(winShape, 10), glassGeo = new THREE.ShapeGeometry(archShape(1.42, 2.75), 10);
    const frameGeo = new THREE.ShapeGeometry(archShape(2.15, 3.35), 10);
    const windows = [];
    const glassM = () => new THREE.MeshStandardMaterial({ color: '#1a1d24', emissive: '#ffcf86', emissiveIntensity: 0, roughness: 0.25, metalness: 0.2 });
    const addWindow = (x, y, z, ry, front) => {
      const T = new THREE.Matrix4().makeRotationY(ry).premultiply(new THREE.Matrix4().makeTranslation(x, y, z));
      const off = (d) => new THREE.Matrix4().makeTranslation(0, 0, d).premultiply(T);
      B.add(trimM, frameGeo, off(0.02).multiply(new THREE.Matrix4().makeTranslation(0, -0.2, 0)));
      B.add(darkM, winGeo, off(0.05));
      const gm = RT.mesh(glassGeo, glassM(), false); gm.applyMatrix4(off(0.07)); gm.position.y += 0.12; G.add(gm);
      windows.push({ mesh: gm, front, pos: V3(x, y + 1.4, z) });
    };
    const cols = 9;
    for (let f = 0; f < NF; f++) for (let k = 0; k < cols; k++) {
      const x = -BW / 2 + 4 + k * ((BW - 8) / (cols - 1)), y = TOP + 1.0 + f * FH;
      if (f === 0 && k === 4) continue;                                       // the entrance
      addWindow(x, y, BD / 2 + 0.01, 0, true); addWindow(x, y, -BD / 2 - 0.01, Math.PI, false);
    }
    for (let f = 0; f < NF; f++) for (let k = 0; k < 6; k++) { const z = -BD / 2 + 4 + k * ((BD - 8) / 5), y = TOP + 1.0 + f * FH; addWindow(BW / 2 + 0.01, y, z, Math.PI / 2, false); addWindow(-BW / 2 - 0.01, y, z, -Math.PI / 2, false); }
    // courtyard: inner windows above an arcade (columns + arches) on the ground floor
    for (let k = 0; k < 6; k++) { const x = -CWD / 2 + 2.5 + k * ((CWD - 5) / 5); addWindow(x, TOP + 1.0 + FH, CDD / 2 - 0.01, Math.PI, false); addWindow(x, TOP + 1.0 + FH, -CDD / 2 + 0.01, 0, false); }
    const arcM = flat('#b5b0a6');
    for (const [z, ry] of [[CDD / 2 - 1.6, 0], [-CDD / 2 + 1.6, Math.PI]]) {
      for (let k = 0; k <= 7; k++) { const x = -CWD / 2 + k * (CWD / 7); B.add(arcM, new THREE.CylinderGeometry(0.32, 0.38, 3.6, 8), M(x, TOP + 1.8, z)); }
      B.add(arcM, new THREE.BoxGeometry(CWD, 0.9, 0.7), M(0, TOP + 4.05, z));
      for (let k = 0; k < 7; k++) { const x = -CWD / 2 + (k + 0.5) * (CWD / 7); const a = new THREE.TorusGeometry(1.9, 0.18, 6, 14, Math.PI); B.add(arcM, a, M(x, TOP + 3.6 - 1.9 + 1.9, z, 0, 0, 0)); }
      B.add(flat('#8c877d'), new THREE.BoxGeometry(CWD, 0.2, 3.2), M(0, TOP + 4.6, z + (z > 0 ? 0 : 0)));
    }
    // courtyard floor (stone tiles), paths, the fountain
    const courtM = new THREE.MeshStandardMaterial({ map: tilesTex('#a89f8e', '#9a9080'), roughness: 0.9 }); courtM.map.repeat.set(7, 4.5);
    const court = RT.mesh(new THREE.PlaneGeometry(CWD, CDD), courtM, false); court.rotation.x = -Math.PI / 2; court.position.set(0, TOP + 0.03, 0); court.receiveShadow = true; G.add(court);
    const FOUNTAIN = V3(0, TOP, 0);
    B.add(stone, new THREE.CylinderGeometry(3.2, 3.4, 0.9, 16), M(0, TOP + 0.45, 0));
    B.add(flat('#6f6b64'), new THREE.CylinderGeometry(2.8, 2.8, 0.1, 16), M(0, TOP + 0.86, 0));
    B.add(stone, new THREE.CylinderGeometry(0.4, 0.55, 2.2, 10), M(0, TOP + 1.6, 0));
    B.add(stone, new THREE.CylinderGeometry(1.2, 0.6, 0.45, 12), M(0, TOP + 2.75, 0));
    B.add(stone, new THREE.CylinderGeometry(0.2, 0.3, 0.8, 8), M(0, TOP + 3.3, 0));
    const water = RT.mesh(new THREE.CylinderGeometry(2.75, 2.75, 0.05, 20), new THREE.MeshStandardMaterial({ color: '#4f7f9a', roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.85 }), false); water.position.set(0, TOP + 0.84, 0); G.add(water);
    for (const [x, z, s] of [[-9, -5, 1], [9, 5, 1.1], [10, -6, 1]]) B.add(flat('#3f6b3a'), new THREE.IcosahedronGeometry(1.1 * s, 0), M(x, TOP + 0.9 * s, z));   // shrubs
    // the entrance: a projecting portico with a big arch, steps, and the heavy wooden door
    const ENTR = V3(0, TOP, BD / 2);
    B.add(greyM, new THREE.BoxGeometry(8.4, 7.2, 2.4), M(0, TOP + 3.6, BD / 2 + 1.2));
    B.add(trimM, new THREE.BoxGeometry(9.0, 0.5, 2.9), M(0, TOP + 7.35, BD / 2 + 1.2));
    B.add(darkM, new THREE.ShapeGeometry(archShape(4.0, 5.6), 12), M(0, TOP + 0.05, BD / 2 + 2.42));
    for (let s = 0; s < 4; s++) B.add(stone, new THREE.BoxGeometry(8.4, 0.25, 0.7), M(0, TOP + 0.12 - s * 0.0, BD / 2 + 2.6 + s * 0.7 - 0.3));
    const door = new THREE.Group(); door.position.set(0, TOP, BD / 2 + 2.3); G.add(door);
    const doorShape = archShape(3.6, 5.3), dg = new THREE.ExtrudeGeometry(doorShape, { depth: 0.25, bevelEnabled: false, curveSegments: 12 });
    const doorM = new THREE.MeshStandardMaterial({ map: RT.canvasTexture(128, 256, (g) => { g.fillStyle = '#4b3221'; g.fillRect(0, 0, 128, 256); for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(0,0,0,${0.12 + (k % 2) * 0.08})`; g.fillRect(k * 16, 0, 2, 256); } g.fillStyle = '#2a1c12'; for (const y of [60, 140, 210]) g.fillRect(0, y, 128, 8); g.fillStyle = '#8a7346'; g.beginPath(); g.arc(98, 150, 6, 0, 7); g.fill(); }), roughness: 0.85 });
    const doorMesh = RT.mesh(dg, doorM); doorMesh.position.set(0, 0, 0); door.add(doorMesh);
    // the 1970s sign over the entrance ("DIPLOMAT HOTEL"): letters on a board, lit when sign > 0
    const signTex = RT.canvasTexture(1024, 160, (g) => { g.fillStyle = '#2a1610'; g.fillRect(0, 0, 1024, 160); g.strokeStyle = '#d9b46a'; g.lineWidth = 8; g.strokeRect(8, 8, 1008, 144); g.fillStyle = '#ffd68a'; g.font = '900 104px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DIPLOMAT HOTEL', 512, 86); });
    const signM = new THREE.MeshStandardMaterial({ map: signTex, emissive: '#ffffff', emissiveMap: signTex, emissiveIntensity: 0, roughness: 0.6 });
    const sign = RT.mesh(new THREE.PlaneGeometry(9.6, 1.5), signM, false); sign.position.set(0, TOP + 8.4, BD / 2 + 2.46); G.add(sign);
    const signLight = new THREE.PointLight('#ffc27a', 0, 22, 2); signLight.position.set(0, TOP + 6.5, BD / 2 + 5); G.add(signLight);
    // the entrance lamps (1970s) and their glow
    const lampBulbs = [];
    for (const s of [-1, 1]) { B.add(iron, new THREE.CylinderGeometry(0.08, 0.08, 1.0, 6), M(s * 3.4, TOP + 4.6, BD / 2 + 2.6)); const bulb = RT.mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffcc80', emissiveIntensity: 0 }), false); bulb.position.set(s * 3.4, TOP + 4.0, BD / 2 + 2.6); G.add(bulb); lampBulbs.push(bulb); }
    // the rooftop patio over the front wing: a low wall, floor tiles, and the stone cross facing the city
    const patio = RT.mesh(new THREE.PlaneGeometry(BW - 1.6, wd - 1.6), new THREE.MeshStandardMaterial({ map: (() => { const t = tilesTex('#b9b0a0', '#a99f8f'); t.repeat.set(16, 3); return t; })(), roughness: 0.9 }), false);
    patio.rotation.x = -Math.PI / 2; patio.position.set(0, TOP + wallH + 1.37, CDD / 2 + wd / 2); patio.receiveShadow = true; G.add(patio);
    const CROSS = V3(0, TOP + wallH + 1.35, BD / 2 - 2.2);
    B.add(stone, new THREE.BoxGeometry(2.0, 1.2, 2.0), M(CROSS.x, CROSS.y + 0.6, CROSS.z));
    B.add(stone, new THREE.BoxGeometry(0.7, 6.8, 0.7), M(CROSS.x, CROSS.y + 4.6, CROSS.z));
    B.add(stone, new THREE.BoxGeometry(3.6, 0.7, 0.7), M(CROSS.x, CROSS.y + 6.2, CROSS.z));
    B.build(G);
    // the building's interior lights (warm glow through the windows for the 1970s, one window for the hook)
    const doorLight = new THREE.PointLight('#9fb0d0', 0, 14, 2); doorLight.position.set(0, TOP + 4.5, BD / 2 + 7); G.add(doorLight);
    const hotelLight = new THREE.PointLight('#ffc884', 0, 60, 2); hotelLight.position.set(0, TOP + 6, BD / 2 + 6); G.add(hotelLight);

    // ---------------- rolling fog: big soft cards drifting between the pines ----------------
    const fogTex = RT.canvasTexture(256, 128, (g) => { const rr = RT.rng(77); for (let i = 0; i < 40; i++) { const x = 30 + rr() * 196, y = 40 + rr() * 50, gr = g.createRadialGradient(x, y, 2, x, y, 30 + rr() * 40); gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } });
    const fogCards = [];
    for (let i = 0; i < 70; i++) {
      const a = r() * 6.28, d = 30 + r() * 230, x = Math.cos(a) * d, z = Math.sin(a) * d;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(60 + r() * 50, 18 + r() * 10), new THREE.MeshBasicMaterial({ map: fogTex, color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, fog: true }));
      m.position.set(x, ground(x, z) + 4 + r() * 10, z); m.userData = { base: m.position.clone(), sp: 0.6 + r() * 1.2, ph: r() * 6.28, noDepth: true }; m.renderOrder = 3; G.add(m); fogCards.push(m);
    }

    // ---------------- INTERIOR SET (y = -300): the long corridor, a doorway alcove, an empty room ----------------
    const CORR = { y: -300, len: 64, w: 4.6, h: 4.6 };
    const I = new THREE.Group(); I.name = 'interior'; G.add(I);
    const IB = new Batch(), CY = CORR.y;
    const plasterCorr = new THREE.MeshStandardMaterial({ map: plasterTex('#a9ab9c', 31), roughness: 0.95 }); plasterCorr.map.repeat.set(6, 1);
    const wainM = new THREE.MeshStandardMaterial({ map: plasterTex('#8c4a40', 32), roughness: 0.95 }); wainM.map.repeat.set(8, 1);
    const floorM = new THREE.MeshStandardMaterial({ map: tilesTex('#b8ac94', '#3d3a38'), roughness: 0.7 }); floorM.map.repeat.set(2.3, 32);
    const fl = RT.mesh(new THREE.PlaneGeometry(CORR.w, CORR.len), floorM, false); fl.rotation.x = -Math.PI / 2; fl.position.set(0, CY, -CORR.len / 2); fl.receiveShadow = true; I.add(fl);
    IB.add(flat('#8d8c84'), new THREE.BoxGeometry(CORR.w, 0.2, CORR.len), M(0, CY + CORR.h + 0.1, -CORR.len / 2));
    // left side (−x): arched openings to the courtyard every 4 units; right side (+x): wall with doors
    for (let k = 0; k < CORR.len / 4; k++) {
      const z = -2 - k * 4;
      IB.add(plasterCorr, new THREE.BoxGeometry(0.5, CORR.h, 1.4), M(-CORR.w / 2 - 0.25, CY + CORR.h / 2, z - 2 + 0.7));
      IB.add(plasterCorr, new THREE.BoxGeometry(0.5, 1.0, 2.6), M(-CORR.w / 2 - 0.25, CY + CORR.h - 0.5, z));
      IB.add(arcM, new THREE.TorusGeometry(1.3, 0.12, 6, 12, Math.PI), M(-CORR.w / 2 - 0.02, CY + CORR.h - 1.0 - 1.3 + 1.3, z, 0, Math.PI / 2, 0));
      IB.add(wainM, new THREE.BoxGeometry(0.55, 1.0, 2.6), M(-CORR.w / 2 - 0.25, CY + 0.5, z));
    }
    IB.add(plasterCorr, new THREE.BoxGeometry(0.3, CORR.h, CORR.len), M(CORR.w / 2 + 0.15, CY + CORR.h / 2, -CORR.len / 2));
    IB.add(wainM, new THREE.BoxGeometry(0.32, 1.2, CORR.len), M(CORR.w / 2 + 0.14, CY + 0.6, -CORR.len / 2));
    IB.add(plasterCorr, new THREE.BoxGeometry(CORR.w + 1, CORR.h, 0.3), M(0, CY + CORR.h / 2, -CORR.len - 0.15));
    IB.add(plasterCorr, new THREE.BoxGeometry(CORR.w + 1, CORR.h, 0.3), M(0, CY + CORR.h / 2, 0.15));
    IB.add(woodM, new THREE.BoxGeometry(1.5, 2.8, 0.1), M(0, CY + 1.4, 0.02));
    IB.add(darkM, new THREE.ShapeGeometry(archShape(1.6, 2.8), 10), M(0, CY + 1.2, -CORR.len + 0.02));   // the window at the far end (fog light behind it)
    const endGlow = RT.mesh(new THREE.ShapeGeometry(archShape(1.3, 2.5), 10), new THREE.MeshBasicMaterial({ color: '#9fb6d8', transparent: true, opacity: 0.85, fog: false }), false); endGlow.position.set(0, CY + 1.35, -CORR.len + 0.04); I.add(endGlow);
    const DOORS = [];
    for (let k = 0; k < 7; k++) {
      const z = -6 - k * 8, open = k === 3 || k === 5;
      IB.add(woodM, new THREE.BoxGeometry(0.1, 2.9, 0.2), M(CORR.w / 2 - 0.02, CY + 1.45, z - 0.8)); IB.add(woodM, new THREE.BoxGeometry(0.1, 2.9, 0.2), M(CORR.w / 2 - 0.02, CY + 1.45, z + 0.8)); IB.add(woodM, new THREE.BoxGeometry(0.1, 0.2, 1.8), M(CORR.w / 2 - 0.02, CY + 2.9, z));
      if (open && k !== 3) IB.add(darkM, new THREE.BoxGeometry(0.05, 2.8, 1.4), M(CORR.w / 2 - 0.04, CY + 1.4, z));
      else IB.add(woodM, new THREE.BoxGeometry(0.08, 2.8, 1.4), M(CORR.w / 2 - 0.05, CY + 1.4, z));
      DOORS.push({ z, open, pos: V3(CORR.w / 2 - 0.1, CY, z) });
      if (k === 3) { const dgw = RT.mesh(new THREE.PlaneGeometry(1.4, 2.8), new THREE.MeshBasicMaterial({ color: '#5d6f92', fog: false }), false); dgw.position.set(CORR.w / 2 - 0.04, CY + 1.4, z); dgw.rotation.y = -Math.PI / 2; I.add(dgw); DOORS.glow = dgw; }
    }
    // the empty room behind door 5 (an old iron crib by a window), lit faintly by the window
    const ROOM = V3(CORR.w / 2 + 3.4, CY, DOORS[5].z);
    IB.add(plasterCorr, new THREE.BoxGeometry(6.4, 0.2, 6.4), M(ROOM.x, CY - 0.1, ROOM.z));
    IB.add(plasterCorr, new THREE.BoxGeometry(0.3, CORR.h, 6.4), M(ROOM.x + 3.2, CY + CORR.h / 2, ROOM.z));
    for (const s of [-1, 1]) IB.add(plasterCorr, new THREE.BoxGeometry(6.4, CORR.h, 0.3), M(ROOM.x, CY + CORR.h / 2, ROOM.z + s * 3.2));
    IB.add(darkM, new THREE.ShapeGeometry(archShape(1.5, 2.6), 10), M(ROOM.x + 3.04, CY + 1.0, ROOM.z, 0, -Math.PI / 2, 0));
    const roomGlow = RT.mesh(new THREE.ShapeGeometry(archShape(1.2, 2.3), 10), new THREE.MeshBasicMaterial({ color: '#c8d4e6', transparent: true, opacity: 0.8, fog: false }), false); roomGlow.position.set(ROOM.x + 3.0, CY + 1.15, ROOM.z); roomGlow.rotation.y = -Math.PI / 2; I.add(roomGlow);
    const crib = flat('#3a3a40', { metalness: 0.5, roughness: 0.6 });
    IB.add(crib, new THREE.BoxGeometry(1.6, 0.08, 0.9), M(ROOM.x + 1.2, CY + 0.6, ROOM.z + 1.2));
    for (let k = 0; k <= 8; k++) for (const s of [-1, 1]) IB.add(crib, new THREE.BoxGeometry(0.04, 0.7, 0.04), M(ROOM.x + 0.4 + k * 0.2, CY + 0.95, ROOM.z + 1.2 + s * 0.45));
    for (const [dx, dz] of [[-0.8, -0.45], [0.8, -0.45], [-0.8, 0.45], [0.8, 0.45]]) IB.add(crib, new THREE.BoxGeometry(0.06, 1.3, 0.06), M(ROOM.x + 1.2 + dx, CY + 0.65, ROOM.z + 1.2 + dz));
    IB.build(I);
    // ceiling lamps (flicker) + a dim fill from the courtyard openings
    const corrLamps = [];
    for (let k = 0; k < 8; k++) {
      const z = -4 - k * 8;
      const bulb = RT.mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffd08a', emissiveIntensity: 1.4 }), false); bulb.position.set(0, CY + CORR.h - 0.6, z); I.add(bulb);
      const wire = RT.mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 4), darkM, false); wire.position.set(0, CY + CORR.h - 0.25, z); I.add(wire);
      const pl = new THREE.PointLight('#ffcf8a', 1.0, 11, 2); pl.position.set(0, CY + CORR.h - 0.8, z); I.add(pl);
      corrLamps.push({ bulb, pl });
    }
    const courtFill = new THREE.DirectionalLight('#9fb4d8', 0.35); courtFill.position.set(-30, CY + 20, -20); courtFill.target.position.set(0, CY, -30); I.add(courtFill); I.add(courtFill.target);

    // ---------------- update ----------------
    const front = windows.filter((w) => w.front);
    G.update = (t, u = {}) => {
      windows.forEach((w, i) => { const v = typeof u.windows === 'function' ? u.windows(i, w, t) : (u.windows || 0); w.mesh.material.emissiveIntensity = v * 1.6; });
      const sg = u.sign || 0; signM.emissiveIntensity = sg * 1.4; signLight.intensity = sg * 2.2; sign.visible = sg > 0.001 || !!u.signOff;
      for (const b of lampBulbs) b.material.emissiveIntensity = (u.lamps || 0) * 2.2;
      hotelLight.intensity = (u.hotelLight || 0) * 2.5;
      houseM.emissiveIntensity = (u.cityLights || 0) * 1.3; houses.visible = roofs.visible = u.city !== false;
      water.material.opacity = 0.85; water.position.y = TOP + 0.84 + Math.sin(t * 2) * 0.01;
      const fd = u.fogDrift ?? 1, fo = u.fogOpacity ?? 0.5;
      for (const m of fogCards) { const b = m.userData.base; m.position.set(b.x + Math.sin(t * 0.05 * m.userData.sp + m.userData.ph) * 18 * fd, b.y, b.z + Math.cos(t * 0.04 * m.userData.sp + m.userData.ph) * 10 * fd); m.material.opacity = fo; m.material.color.set(u.fogColor || '#ffffff'); }
      corrLamps.forEach((L, i) => { const v = typeof u.lampsCorr === 'function' ? u.lampsCorr(i, t) : (u.lampsCorr ?? 1); L.bulb.material.emissiveIntensity = 0.1 + v * 1.6; L.pl.intensity = v * 1.1; });
      endGlow.material.color.set(u.endGlow || '#9fb6d8'); roomGlow.material.color.set(u.roomGlow || '#c8d4e6');
      if (DOORS.glow) DOORS.glow.material.color.set(u.doorGlow ? '#6a7fa6' : '#0e0e12');
      doorLight.intensity = u.doorLight || 0;
      const go = u.gateOpen ?? 0; gateL.rotation.y = -go * 1.3; gateR.rotation.y = go * 1.3;
    };
    G.spots = { TOP, BW, BD, CWD, CDD, FH, wallH, ENTRANCE: ENTR, DOOR: door, GATE, CROSS, FOUNTAIN, ROADPTS, roadCurve, FRONT_WINDOWS: front, windows, CORR, DOORS, ROOM, interior: I, sign };
    G.ground = ground; G.fogCards = fogCards; G.terrain = terrain;
    return G;
  }

  // ---------------- moods for the story (mood.js format) ----------------
  const MOODS = {
    // present day, night: cold blue fog, faint moonlight
    night: { top: '#040814', horizon: '#18263d', sunCol: '#9fb6ff', sunDir: [0.35, 0.55, -0.5], sunDisc: 0.0, moon: 1,
      fog: '#18253a', fogNear: 18, fogFar: 230, hemiSky: '#43577e', hemiGround: '#141820', hemi: 0.5, sun: '#a9bfff', sunI: 0.55, fill: '#56709e', fillI: 0.18, exposure: 1.2 },
    nightFog: { top: '#060a16', horizon: '#1d2a40', sunCol: '#9fb6ff', sunDir: [0.3, 0.6, -0.5], sunDisc: 0, moon: 1,
      fog: '#1c2a40', fogNear: 2, fogFar: 46, hemiSky: '#3f5378', hemiGround: '#11141a', hemi: 0.45, sun: '#a9bfff', sunI: 0.3, fill: '#56709e', fillI: 0.15, exposure: 1.2 },
    // 1913: sunny, warm (the post pass adds the sepia)
    sepia: { top: '#5d8fc9', horizon: '#f0dcb4', sunCol: '#ffe2a8', sunDir: [-0.45, 0.62, 0.55], sunDisc: 1,
      fog: '#e6d3ad', fogNear: 40, fogFar: 420, hemiSky: '#ffe9c2', hemiGround: '#7a6446', hemi: 0.85, sun: '#ffe0a8', sunI: 1.8, fill: '#ffe6c8', fillI: 0.4, exposure: 1.05 },
    // WWII: dim grey-blue dusk
    wwii: { top: '#2a3242', horizon: '#76808f', sunCol: '#aab4c2', sunDir: [0.6, 0.18, -0.6], sunDisc: 0.2,
      fog: '#606a78', fogNear: 14, fogFar: 190, hemiSky: '#8792a4', hemiGround: '#2a2c30', hemi: 0.6, sun: '#b6c0ce', sunI: 0.55, fill: '#8a96aa', fillI: 0.2, exposure: 1.05 },
    // the 1970s: a warm night, the hotel lit
    seventies: { top: '#0d1430', horizon: '#3c3f66', sunCol: '#7a7fb0', sunDir: [0.3, 0.6, -0.5], sunDisc: 0, moon: 1,
      fog: '#3a3550', fogNear: 30, fogFar: 300, hemiSky: '#6a6a9a', hemiGround: '#2a2020', hemi: 0.55, sun: '#9fa8d8', sunI: 0.35, fill: '#ffb070', fillI: 0.3, exposure: 1.15 },
    // present day, daytime: clear, saturated, a little haze over the city
    day: { top: '#3f86d8', horizon: '#cfe4f4', sunCol: '#fff2d6', sunDir: [-0.4, 0.75, 0.5], sunDisc: 1,
      fog: '#c9dcea', fogNear: 80, fogFar: 760, hemiSky: '#d4e6ff', hemiGround: '#6f6a52', hemi: 0.95, sun: '#fff1d8', sunI: 1.85, fill: '#e4efff', fillI: 0.4, exposure: 1.0 },
    // the corridor: lamps only (moonlight through the arches)
    corridor: { top: '#05070c', horizon: '#121822', sunCol: '#6f80a0', sunDir: [-0.6, 0.5, -0.3], sunDisc: 0,
      fog: '#141a24', fogNear: 6, fogFar: 70, hemiSky: '#3d4a62', hemiGround: '#141414', hemi: 0.35, sun: '#8fa3c8', sunI: 0.25, fill: '#ffb070', fillI: 0.1, exposure: 1.2 },
  };
  RT.baguio = { build, MOODS, TOP };
})();
