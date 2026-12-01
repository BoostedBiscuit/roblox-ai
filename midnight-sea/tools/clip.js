// tools/clip.js: continuity checker for an episode. Samples the timeline and reports
//   · BODY  characters passing through each other (box test between the 6 body parts of two characters)
//   · SET   body parts passing through the set (segments through each body part against the real triangles)
//   · FEET  standing characters floating above the ground, sunk into it, or standing on water
//   · FACE  how much of the frame height the nearest face fills (per shot, the largest value)
// The page must expose window.__clip = { scene, cast, frame(t), camera, shotAt(t), duration }.
// Meshes with userData.noClip are ignored (held props, effects); meshes with userData.water count as water.
//   node midnight-sea/tools/clip.js once [step=0.2] [from] [to]
import { startServer, openPage } from './browser.js';
const name = process.argv[2] || 'once', step = +(process.argv[3] || 0.2), from = +(process.argv[4] || 0), to = process.argv[5] ? +process.argv[5] : null;
const server = await startServer();
const { browser, page } = await openPage(server, `midnight-sea/episodes/${name}.html?render=1`, { width: 540, height: 960 });
page.setDefaultTimeout(0);
const res = await page.evaluate(async ({ step, from, to }) => {
  const C = window.__clip, THREE = window.THREE, V = () => new THREE.Vector3();
  const dur = to ?? C.duration;
  const nm = (ch) => ch.name + (C.cast.filter((x) => x.name === ch.name).length > 1 ? '#' + C.cast.indexOf(ch) : '');
  const owner = (o) => { for (let p = o; p; p = p.parent) if (C.cast.includes(p)) return p; return null; };
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const noClip = (o) => { for (let p = o; p; p = p.parent) if (p.userData && p.userData.noClip) return true; return false; };
  const wet = (o) => { for (let p = o; p; p = p.parent) if (p.userData && p.userData.water) return true; return false; };
  const label = (o) => { const n = []; for (let p = o; p && p !== C.scene && n.length < 3; p = p.parent) if (p.name) n.push(p.name); return (n.join('<') || o.geometry.type) + ' @' + (() => { const b = new THREE.Box3().setFromObject(o), c = b.getCenter(V()); return [c.x, c.y, c.z].map((v) => v.toFixed(1)).join(','); })(); };
  // the six body parts as oriented boxes (center, 3 unit axes, 3 half extents)
  function parts(ch) {
    const r = ch.rig, list = [['head', r.head], ['torso', r.upper], ['armL', r.armL.children[0]], ['armR', r.armR.children[0]], ['legL', r.legL.children[0]], ['legR', r.legR.children[0]]];
    return list.map(([n, m]) => {
      m.updateWorldMatrix(true, false); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const bb = m.geometry.boundingBox, c = bb.getCenter(V()).applyMatrix4(m.matrixWorld), e = m.matrixWorld.elements;
      const ax = [V().set(e[0], e[1], e[2]), V().set(e[4], e[5], e[6]), V().set(e[8], e[9], e[10])], sz = bb.getSize(V());
      const h = [sz.x / 2 * ax[0].length(), sz.y / 2 * ax[1].length(), sz.z / 2 * ax[2].length()]; ax.forEach((a) => a.normalize());
      return { n, c, ax, h };
    });
  }
  function sat(A, B, m) {      // oriented boxes overlap (each shrunk by m)?
    const ha = A.h.map((x) => Math.max(0.01, x - m)), hb = B.h.map((x) => Math.max(0.01, x - m)), d = B.c.clone().sub(A.c);
    const axes = [...A.ax, ...B.ax]; for (const a of A.ax) for (const b of B.ax) { const x = a.clone().cross(b); if (x.lengthSq() > 1e-6) axes.push(x.normalize()); }
    for (const L of axes) { const ra = ha.reduce((s, h, i) => s + h * Math.abs(A.ax[i].dot(L)), 0), rb = hb.reduce((s, h, i) => s + h * Math.abs(B.ax[i].dot(L)), 0); if (Math.abs(d.dot(L)) > ra + rb) return false; }
    return true;
  }
  // triangle grid of the set around the characters (rebuilt per shot)
  const CELL = 1.0, key = (x, y, z) => x + ',' + y + ',' + z;
  function buildGrid(region) {
    const grid = new Map(), tris = [];
    C.scene.traverse((o) => {
      if (!(o.isMesh) || owner(o) || noClip(o) || !shown(o)) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      if (mats.every((m) => m.transparent || m.blending === THREE.AdditiveBlending || m.side === THREE.BackSide)) return;
      o.updateWorldMatrix(true, false);
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const pos = o.geometry.attributes.position; if (!pos) return;
      const idx = o.geometry.index, n = idx ? idx.count : pos.count, water = wet(o), lab = { o, water };
      const mats4 = o.isInstancedMesh ? Array.from({ length: o.count }, (_, i) => { const M = new THREE.Matrix4(); o.getMatrixAt(i, M); return M.premultiply(o.matrixWorld); }) : [o.matrixWorld];
      for (const M of mats4) {
        const wb = o.geometry.boundingBox.clone().applyMatrix4(M); if (!wb.intersectsBox(region)) continue;
        const a = V(), b = V(), c = V();
        for (let i = 0; i < n; i += 3) {
          const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
          a.fromBufferAttribute(pos, i0).applyMatrix4(M); b.fromBufferAttribute(pos, i1).applyMatrix4(M); c.fromBufferAttribute(pos, i2).applyMatrix4(M);
          const mnx = Math.min(a.x, b.x, c.x), mny = Math.min(a.y, b.y, c.y), mnz = Math.min(a.z, b.z, c.z), mxx = Math.max(a.x, b.x, c.x), mxy = Math.max(a.y, b.y, c.y), mxz = Math.max(a.z, b.z, c.z);
          if (mxx < region.min.x || mnx > region.max.x || mxy < region.min.y || mny > region.max.y || mxz < region.min.z || mnz > region.max.z) continue;
          const T = { a: a.clone(), b: b.clone(), c: c.clone(), lab }, k = tris.push(T) - 1;
          for (let x = Math.floor(mnx / CELL); x <= Math.floor(mxx / CELL); x++) for (let y = Math.floor(mny / CELL); y <= Math.floor(mxy / CELL); y++) for (let z = Math.floor(mnz / CELL); z <= Math.floor(mxz / CELL); z++) {
            const kk = key(x, y, z); let L = grid.get(kk); if (!L) grid.set(kk, (L = [])); L.push(k); }
        }
      }
    });
    return { grid, tris };
  }
  const e1 = V(), e2 = V(), pv = V(), tv = V(), qv = V();
  function segTri(p, d, T) {      // segment p → p + d against triangle; returns t in [0,1] or -1
    e1.subVectors(T.b, T.a); e2.subVectors(T.c, T.a); pv.crossVectors(d, e2); const det = e1.dot(pv); if (Math.abs(det) < 1e-9) return -1;
    const inv = 1 / det; tv.subVectors(p, T.a); const u = tv.dot(pv) * inv; if (u < 0 || u > 1) return -1;
    qv.crossVectors(tv, e1); const v = d.dot(qv) * inv; if (v < 0 || u + v > 1) return -1; const t = e2.dot(qv) * inv; return t >= 0 && t <= 1 ? t : -1;
  }
  function segHits(G, p, q) {
    const d = q.clone().sub(p), seen = new Set(), out = [];
    const mn = p.clone().min(q), mx = p.clone().max(q);
    for (let x = Math.floor(mn.x / CELL); x <= Math.floor(mx.x / CELL); x++) for (let y = Math.floor(mn.y / CELL); y <= Math.floor(mx.y / CELL); y++) for (let z = Math.floor(mn.z / CELL); z <= Math.floor(mx.z / CELL); z++) {
      const L = G.grid.get(key(x, y, z)); if (!L) continue;
      for (const k of L) { if (seen.has(k)) continue; seen.add(k); const t = segTri(p, d, G.tris[k]); if (t >= 0) out.push({ t, lab: G.tris[k].lab }); }
    }
    return out;
  }
  const shots = []; let cur = null;
  for (let t = from; t < dur; t += step) { const s = C.shotAt(t); if (!cur || cur.s !== s) { cur = { s, ts: [] }; shots.push(cur); } cur.ts.push(t); }
  const report = { body: {}, set: {}, feet: {}, face: {} };
  const bump = (bag, k, t) => { const r = bag[k] || (bag[k] = { n: 0, a: t, b: t }); r.n++; r.b = t; };
  for (const sh of shots) {
    const sc = sh.s.sc, region = new THREE.Box3();
    for (const t of sh.ts) { C.frame(t); for (const ch of C.cast) if (ch.visible && ch.position.y > -500) region.union(new THREE.Box3().setFromObject(ch)); }
    if (region.isEmpty()) { for (const t of sh.ts) { C.frame(t); } continue; }
    region.expandByScalar(1.2);
    const G = buildGrid(region);
    for (const t of sh.ts) {
      C.frame(t);
      const vis = C.cast.filter((ch) => ch.visible && ch.position.y > -500), P = new Map(vis.map((ch) => [ch, parts(ch)]));
      // BODY
      for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
        const A = P.get(vis[i]), B = P.get(vis[j]);
        if (A[1].c.distanceTo(B[1].c) > 4) continue;
        for (const a of A) for (const b of B) if (sat(a, b, 0.03)) bump(report.body, `sc${sc} ${nm(vis[i])}.${a.n} × ${nm(vis[j])}.${b.n}`, t);
      }
      // SET
      for (const ch of vis) for (const pt of P.get(ch)) {
        const m = 0.06, h = pt.h.map((x) => Math.max(0.005, x - m));
        if (pt.n.startsWith('leg')) h[1] = Math.max(0.005, pt.h[1] - 0.12);
        for (let k = 0; k < 3; k++) { const i = (k + 1) % 3, j = (k + 2) % 3;
          for (const [oi, oj] of [[0, 0], [0.6, 0.6], [-0.6, 0.6], [0.6, -0.6], [-0.6, -0.6]]) {
            const o = pt.c.clone().addScaledVector(pt.ax[i], oi * h[i]).addScaledVector(pt.ax[j], oj * h[j]);
            const p = o.clone().addScaledVector(pt.ax[k], -h[k]), q = o.clone().addScaledVector(pt.ax[k], h[k]);
            for (const hit of segHits(G, p, q)) bump(report.set, `sc${sc} ${nm(ch)}.${pt.n} ⟂ ${label(hit.lab.o)}${hit.lab.water ? ' (water)' : ''}`, t);
          } }
      }
      // FEET (standing only: legs roughly vertical, body upright)
      for (const ch of vis) {
        const r = ch.rig, lx = Math.max(Math.abs(r.legL.rotation.x), Math.abs(r.legR.rotation.x));
        if (lx > 0.6 || Math.abs(ch.rotation.x) > 0.3 || Math.abs(ch.rotation.z) > 0.3) continue;
        const pts = P.get(ch).filter((x) => x.n.startsWith('leg'));
        let low = 1e9; for (const L of pts) for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const v = L.c.clone().addScaledVector(L.ax[0], sx * L.h[0]).addScaledVector(L.ax[1], sy * L.h[1]).addScaledVector(L.ax[2], sz * L.h[2]); low = Math.min(low, v.y); }
        const mid = pts[0].c.clone().lerp(pts[1].c, 0.5), top = V().set(mid.x, low + 1.0, mid.z), down = V().set(mid.x, low - 1.5, mid.z);
        const hits = segHits(G, top, down).sort((a, b) => a.t - b.t);
        if (!hits.length) { bump(report.feet, `sc${sc} ${nm(ch)} nothing under the feet`, t); continue; }
        const y = top.y + (down.y - top.y) * hits[0].t, gap = low - y;
        if (hits[0].lab.water) bump(report.feet, `sc${sc} ${nm(ch)} standing on water`, t);
        else if (gap > 0.1) bump(report.feet, `sc${sc} ${nm(ch)} floating ${gap.toFixed(2)} above ${label(hits[0].lab.o)}`, t);
      }
      // FACE (largest share of the frame height filled by a visible face)
      const cam = C.camera; cam.updateMatrixWorld(); let best = 0, who = '';
      for (const ch of vis) { const hd = P.get(ch)[0], pts = []; for (const sy of [-1, 1]) pts.push(hd.c.clone().addScaledVector(hd.ax[1], sy * hd.h[1]).project(cam));
        const cc = hd.c.clone().project(cam); if (cc.z > 1 || cc.z < -1 || Math.abs(cc.x) > 1 || Math.abs(cc.y) > 1) continue;
        const f = Math.abs(pts[0].y - pts[1].y) / 2; if (f > best) { best = f; who = nm(ch); } }
      const F = report.face['sc' + sc] || (report.face['sc' + sc] = { max: 0, who: '', t: 0 }); if (best > F.max) Object.assign(F, { max: +best.toFixed(3), who, t: +t.toFixed(2) });
    }
  }
  return report;
}, { step, from, to });
const fmt = (bag) => Object.entries(bag).map(([k, r]) => `  ${k}   [${r.a.toFixed(1)}–${r.b.toFixed(1)} s, ${r.n}×]`).join('\n') || '  (none)';
console.log('BODY (characters through each other)\n' + fmt(res.body));
console.log('SET (body parts through the set)\n' + fmt(res.set));
console.log('FEET\n' + fmt(res.feet));
console.log('FACE (largest share of frame height filled by a face, ≥ 0.22)\n' + (Object.entries(res.face).filter(([, f]) => f.max >= 0.22).map(([k, f]) => `  ${k} ${f.who} ${f.max} at ${f.t}`).join('\n') || '  (none)'));
await browser.close(); server.close();
