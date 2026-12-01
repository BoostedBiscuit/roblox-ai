// =====================================================================================
// cast.js: THE MIDNIGHT SEA cast (locked designs from midnight-sea/STORY.md, Stage 3). Original blocky avatars.
//
//   const nara = RT.cast.nara();                 // narrator, 15 (charcoal hoodie, low black ponytail with a red tie, red bracelet)
//   const shadow = RT.cast.nara({ shadow: true }); // her midnight form (same model, solid black eyes with a red ring, blank face)
//   const milo = RT.cast.milo();                 // little brother, 8 (striped pyjamas, barefoot, blue plush whale in his LEFT hand)
//   RT.cast.bram() · RT.cast.odell() · RT.cast.pike() · RT.cast.sleeper(seed)   // the sleepwalkers (eyes closed: rig.setEyes('closed'))
//   RT.cast.phone()                              // Nara's phone (cracked corner), screen: phone.userData.setScreen(text, rec)
//   RT.cast.nara({ style: 'ref' })               // the same Nara drawn in the "In this town" reference style (comic face, jagged hair, shaded cloth)
//   RT.cast.juno()                               // THE CORN MAZE: Nara's best friend, a boy (yellow raincoat, messy swept-up brown hair); rig.props.leaves = corn leaves in his hair
//   RT.cast.scarecrow()                          // THE CORN MAZE: the Caller (burlap sack head, grey coat, straw, long limbs). Faces: 'neutral' (still) | 'awake'; mouth open = talking
// =====================================================================================
(function () {
  'use strict';
  const RT = window.RT, D = RT.draw, C = RT.characters, P = C.parts;
  const { H, Cone, Ball, merged, bands } = P;

  // ---------- NARA VALE ----------
  function nara(o = {}) {
    const COL = { skin: '#d7a07e', hair: '#141012', hoodie: '#3a3a40', jeans: '#1b1b21', shoes: '#141416', string: '#e9e6df', red: '#c41e24' };
    if (o.style === 'ref') COL.hoodie = '#2c2c33';
    const Hd = RT.shade(COL.hoodie, -0.25), Hl = RT.shade(COL.hoodie, 0.14);
    const ref = o.style === 'ref', shade = (g, f, c, seed) => { if (ref && f !== 'top' && f !== 'bottom') P.cloth(g, c, { seed }); };
    const face = ref ? C.faceStyle({ pretty: 'f', skin: COL.skin, iris: '#7a4a26', irisDark: '#2a150b', irisLight: '#c08a52', brow: '#1d1412', blush: true, lip: '#d2707a', ink: '#1a1110' }) : o.shadow
      ? C.faceStyle({ skin: COL.skin, sclera: '#070405', iris: '#000000', ring: '#ff2618', noShine: true, brow: COL.hair, browW: 12, lashes: true, bags: true })
      : C.faceStyle({ skin: COL.skin, iris: '#3a2214', brow: COL.hair, browW: 12, lashes: true, bags: true, lidBias: 0.12 });
    return C.build({
      name: o.shadow ? 'NaraShadow' : 'Nara', r6: ref, scale: o.small ? 0.6 : o.kid ? 0.78 : 1, headScale: o.small ? 1.26 : o.kid ? 1.12 : 1, skin: COL.skin, shoes: COL.shoes, seed: 21, expression: o.expression || (o.shadow ? 'blank' : 'determined'),
      dims: { uw: 2.08, ud: 1.06, lw: 1.96, ld: 1.02, aw: 0.78, ad: 0.8 },        // the hoodie is oversized
      face,
      clothes: {
        torso(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.hoodie : COL.jeans);
          D.rect(g, c, 0, 0, 1, 1, COL.hoodie);
          if (f === 'front') {
            D.rect(g, c, 0.24, 0.56, 0.76, 0.82, Hd); D.stitch(g, c, 0.26, 0.58, 0.74, 0.58);       // kangaroo pocket
            D.line(g, c, 0.42, 0.0, 0.41, 0.27, COL.string, 4); D.line(g, c, 0.58, 0.0, 0.59, 0.27, COL.string, 4);   // drawstrings
            D.circle(g, c, 0.41, 0.28, 4, COL.string); D.circle(g, c, 0.59, 0.28, 4, COL.string);
            D.poly(g, c, [[0.36, 0], [0.64, 0], [0.56, 0.07], [0.44, 0.07]], Hd);               // neckline
          }
          if (f === 'back') D.rect(g, c, 0.2, 0.0, 0.8, 0.16, Hd);
          D.rect(g, c, 0, 0.84, 1, 0.92, Hd); for (let x = 0.02; x < 1; x += 0.05) D.line(g, c, x, 0.85, x, 0.91, 'rgba(0,0,0,0.18)', 2);   // ribbed hem
          D.rect(g, c, 0, 0.92, 1, 1, COL.jeans);
          D.rect(g, c, 0.06, 0.2, 0.1, 0.5, Hl);
          shade(g, f, c, 5);
        },
        arm(g, f, c, info) {
          if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, Hd);
          if (info && info.classic) { bands(g, c, [[0.8, COL.hoodie], [0.9, Hd]]); for (let x = 0.05; x < 1; x += 0.1) D.line(g, c, x, 0.81, x, 0.87, 'rgba(0,0,0,0.18)', 2); if (info.side === 'L' && !o.noBracelet) D.rect(g, c, 0, 0.875, 1, 0.9, COL.red); }   // red string bracelet on the LEFT wrist (STUCK WITH YOU: a removable 3D string instead)
          else { bands(g, c, [[0.88, COL.hoodie], [1, Hd]]); for (let x = 0.05; x < 1; x += 0.1) D.line(g, c, x, 0.89, x, 0.99, 'rgba(0,0,0,0.18)', 2); }
          if (P.outer && P.outer(f, info)) D.stitch(g, c, 0.5, 0.05, 0.5, 0.84);
          shade(g, f, c, 6);
        },
        leg(g, f, c, info) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.jeans : COL.shoes);
          bands(g, c, [[0.84, COL.jeans], [0.93, COL.shoes], [1, '#e8e6e0']]);                  // black sneakers, white soles
          if (P.outer && P.outer(f, info)) D.line(g, c, 0.5, 0.02, 0.5, 0.82, '#2a2a33', 2);
          if (f === 'front') D.line(g, c, 0.3, 0.84, 0.7, 0.84, '#e8e6e0', 2);
          if (ref && f !== 'top' && f !== 'bottom') P.cloth(g, c, { seed: 7, folds: 3 });
        },
      },
      build(rig, d) {
        const hm = RT.plastic(COL.hair, { roughness: 0.5 });
        // a strand that starts at the hairline point (bx, by) and falls in direction a (radians from straight down; + = toward her left/+x)
        const strand = (bx, by, bz, a, L, w, d = 0.12) => P.Shard(w, L, d, bx + Math.sin(a) * L / 2, by - Math.cos(a) * L / 2, bz, 0, 0, Math.PI + a);
        if (ref) {   // smooth cap, side-swept bangs, long locks framing the face (the ponytail is added below)
          const hp = [H(1.38, 0.4, 1.32, 0, 0.5, -0.02, 0, 0, 0, 0.18), H(1.38, 1.05, 0.32, 0, 0.0, -0.5, 0, 0, 0, 0.14),
            H(0.14, 0.72, 1.0, 0.69, 0.1, -0.12, 0, 0, 0.03, 0.06), H(0.14, 0.72, 1.0, -0.69, 0.1, -0.12, 0, 0, -0.03, 0.06)];
          for (const sx of [-1, 1]) { hp.push(strand(sx * 0.6, 0.38, 0.5, sx * 0.04, 1.08, 0.26, 0.16)); hp.push(strand(sx * 0.49, 0.4, 0.56, sx * 0.1, 0.78, 0.18, 0.14)); }
          [[0.5, -0.95, 0.62, 0.44], [0.32, -0.9, 0.66, 0.42], [0.12, -0.86, 0.58, 0.38], [-0.08, -0.8, 0.46, 0.34], [-0.3, -0.5, 0.32, 0.28]].forEach(([x, a, L, w]) => hp.push(strand(x, 0.5, 0.63, a, L, w)));
          rig.headTop.add(merged(hp, hm));
        }
        else rig.headTop.add(merged([
          H(1.38, 0.44, 1.32, 0, 0.5, -0.03, 0, 0, 0, 0.2),
          H(1.38, 1.05, 0.34, 0, 0.0, -0.47, 0, 0, 0, 0.14),
          H(0.13, 1.0, 0.98, 0.685, -0.02, -0.1, 0, 0, 0.03, 0.06), H(0.13, 1.0, 0.98, -0.685, -0.02, -0.1, 0, 0, -0.03, 0.06),
          H(0.12, 0.62, 0.18, 0.66, -0.3, 0.38, 0.08, 0, 0.1, 0.05), H(0.12, 0.62, 0.18, -0.66, -0.3, 0.38, 0.08, 0, -0.1, 0.05),   // loose strands framing the face
          H(0.8, 0.2, 0.26, 0.2, 0.36, 0.55, 0, 0, -0.16, 0.09), H(0.5, 0.17, 0.24, -0.38, 0.39, 0.55, 0, 0, 0.12, 0.07),
        ], hm));
        // the low ponytail (sways), red hair tie at its root
        const tail = new THREE.Group(); tail.position.set(0, -0.32, -0.66); rig.headTop.add(tail);
        const pieces = [];
        for (let k = 0; k < 5; k++) { const w = 0.34 - k * 0.035; pieces.push(H(w, 0.32, w * 0.85, 0, -0.2 - k * 0.27, -0.04 * k, 0.08, 0, 0, 0.08)); }
        tail.add(merged(pieces, hm));
        tail.add(merged([H(0.3, 0.1, 0.3, 0, -0.04, 0, 0, 0, 0, 0.04)], RT.plastic(COL.red)));
        rig.props.ponytail = tail;
        rig.sway.push((t, r) => { tail.rotation.x = 0.16 - r.waist.rotation.x * 0.8 - r.hips.rotation.x * 0.6 + Math.sin(t * 1.7) * 0.05; tail.rotation.z = Math.sin(t * 1.2 + 2) * 0.07; });
        // the hood, down, resting on her back
        const hood = merged([H(1.45, 0.42, 0.62, 0, 0, 0, -0.25, 0, 0, 0.18)], RT.plastic(COL.hoodie, { roughness: 0.9 }));
        hood.position.set(0, d.uh - 0.05, -d.ud / 2 - 0.18); rig.waist.add(hood);
        // thin red string bracelet on the LEFT wrist
        if (!ref) { const br = RT.mesh(new THREE.TorusGeometry(0.3, 0.045, 6, 16), RT.plastic(COL.red), false); br.rotation.x = Math.PI / 2; br.position.y = 0.08; rig.handL.add(br); }
      },
    });
  }

  // ---------- MILO VALE ----------
  function whale() {
    const g = new THREE.Group(), blue = RT.plastic('#4f86c6', { roughness: 0.95 }), belly = RT.plastic('#cfe0f2', { roughness: 0.95 }), ink = RT.plastic('#141414');
    const body = RT.mesh(new THREE.SphereGeometry(0.5, 16, 12), blue); body.scale.set(0.62, 0.55, 1); g.add(body);
    const bel = RT.mesh(new THREE.SphereGeometry(0.5, 16, 12), belly); bel.scale.set(0.5, 0.4, 0.86); bel.position.set(0, -0.08, 0.02); g.add(bel);
    for (const s of [-1, 1]) {
      const fin = RT.mesh(new THREE.SphereGeometry(0.5, 10, 8), blue); fin.scale.set(0.12, 0.34, 0.12); fin.position.set(s * 0.36, -0.12, 0.1); fin.rotation.z = s * 0.9; g.add(fin);
      const tl = RT.mesh(new THREE.SphereGeometry(0.5, 10, 8), blue); tl.scale.set(0.34, 0.08, 0.18); tl.position.set(s * 0.14, 0.12, -0.58); tl.rotation.y = s * 0.5; g.add(tl);
      const eye = RT.mesh(new THREE.SphereGeometry(0.05, 8, 6), ink); eye.position.set(s * 0.22, 0.06, 0.38); g.add(eye);
    }
    g.userData.whale = true;
    return g;
  }
  function milo(o = {}) {
    const COL = { skin: '#d7a07e', hair: '#141012', top: '#efe8dc', stripe: '#c0262f', pants: '#22305a' };
    const stripes = (g, c, to) => { D.rect(g, c, 0, 0, 1, to, COL.top); for (let y = 0.06; y < to - 0.03; y += 0.14) D.rect(g, c, 0, y, 1, Math.min(to, y + 0.065), COL.stripe); };
    const m = C.build({
      name: 'Milo', scale: 0.75, headScale: 1.14, skin: COL.skin, shoes: COL.skin, seed: 23, expression: o.expression || 'neutral',
      face: C.faceStyle({ skin: COL.skin, iris: '#4a2c18', brow: COL.hair, browW: 11, freckles: true, eyeSize: 1.14, blush: true }),
      clothes: {
        torso(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.top : COL.pants);
          stripes(g, c, 0.9); D.rect(g, c, 0, 0.9, 1, 1, COL.pants);
          if (f === 'front') { D.poly(g, c, [[0.36, 0], [0.64, 0], [0.5, 0.12]], COL.skin); D.line(g, c, 0.36, 0, 0.5, 0.12, COL.stripe, 5); D.line(g, c, 0.64, 0, 0.5, 0.12, COL.stripe, 5);
            for (let k = 0; k < 4; k++) D.circle(g, c, 0.5, 0.24 + k * 0.17, 4, '#ffffff'); }
        },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, COL.top); stripes(g, c, 1); D.rect(g, c, 0, 0.9, 1, 1, COL.top); },
        leg(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.pants : COL.skin); bands(g, c, [[0.86, COL.pants], [0.9, RT.shade(COL.pants, 0.2)], [1, COL.skin]]); },
      },
      build(rig) {
        const hm = RT.plastic(COL.hair, { roughness: 0.55 });
        const Pc = [H(1.36, 0.42, 1.3, 0, 0.45, -0.02, 0, 0, 0, 0.16), H(1.36, 0.8, 0.32, 0, 0.1, -0.47, 0, 0, 0, 0.12), H(0.15, 0.5, 0.95, 0.69, 0.22, -0.1), H(0.15, 0.5, 0.95, -0.69, 0.22, -0.1)];
        const r = RT.rng(9);
        for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + r() * 0.4, tilt = 0.5 + r() * 0.5; Pc.push(Cone(0.17, 0.46 + r() * 0.2, Math.sin(a) * 0.42, 0.66, Math.cos(a) * 0.4 - 0.05, Math.cos(a) * tilt, 0, -Math.sin(a) * tilt)); }
        Pc.push(Cone(0.12, 0.5, 0.05, 0.82, -0.45, -0.7, 0, 0.3));                          // the cowlick at the back
        for (const x of [-0.28, 0.04, 0.3]) Pc.push(Cone(0.15, 0.36, x, 0.32, 0.6, 2.3 + x * 0.3, 0, x * 0.8));
        rig.headTop.add(merged(Pc, hm));
        const w = whale(); w.scale.setScalar(1.25); w.position.set(0, -0.05, 0.35); w.rotation.set(-0.3, 0, 0); rig.hold('L', w); rig.props.whale = w;
      },
    });
    return m;
  }

  // ---------- SLEEPWALKERS ----------
  function person(name, o) {
    return C.build({
      name, scale: o.scale || 1, skin: o.skin, shoes: o.shoes, seed: o.seed, expression: 'neutral',
      face: C.faceStyle(Object.assign({ skin: o.skin, iris: '#3d2a1a', brow: o.brow || o.hair, browW: 12 }, o.face || {})),
      clothes: o.clothes || P.genericClothes({ top: o.top || 'tee', shirt: o.shirt, pants: o.pants, shoes: o.shoes, skin: o.skin, belt: '#2a1d14' }),
      build(rig) {
        const h = P.hairStyle(o.hairStyle || 'short', o.hair, RT.rng(o.seed));
        if (h.pieces.length) rig.headTop.add(merged(h.pieces, RT.plastic(h.color || o.hair, { roughness: 0.6 })));
        if (o.build) o.build(rig);
      },
    });
  }
  function bram() {
    const coat = '#e0ae1c', coatD = RT.shade(coat, -0.25);
    return person('Bram', { seed: 31, skin: '#d8a888', hair: '#b9b7b1', hairStyle: 'short', shoes: '#2c2a28', face: { bushy: true },
      clothes: {
        torso(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, coat); D.rect(g, c, 0, 0, 1, 1, coat);
          if (f === 'front') { D.line(g, c, 0.5, 0, 0.5, 1, coatD, 5); for (let k = 0; k < 4; k++) D.rect(g, c, 0.53, 0.15 + k * 0.2, 0.6, 0.2 + k * 0.2, '#30302c'); D.rect(g, c, 0.1, 0.62, 0.36, 0.76, coatD); D.rect(g, c, 0.64, 0.62, 0.9, 0.76, coatD); } },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, coatD); bands(g, c, [[0.9, coat], [1, coatD]]); },
        leg(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? '#8ea2b8' : '#2c2a28'); bands(g, c, [[0.8, '#8ea2b8'], [1, '#2c2a28']]); for (let x = 0.1; x < 1; x += 0.25) D.line(g, c, x, 0, x, 0.8, '#6f86a0', 3); },
      },
      build(rig) { rig.headTop.add(merged([H(1.2, 0.52, 0.3, 0, -0.42, 0.56, 0.2, 0, 0, 0.14), H(0.9, 0.3, 0.26, 0, -0.68, 0.48, 0.3, 0, 0, 0.1)], RT.plastic('#b9b7b1', { roughness: 0.8 }))); },   // grey beard
    });
  }
  function odell() {
    const gown = '#eee8dc';
    return person('Odell', { seed: 33, skin: '#ecc8ad', hair: '#a9a7a2', hairStyle: 'bun', shoes: '#ecc8ad', face: { lashes: true },
      clothes: {
        torso(g, f, c) { D.rect(g, c, 0, 0, 1, 1, gown); if (f === 'front') { D.poly(g, c, [[0.38, 0], [0.62, 0], [0.5, 0.1]], '#ecc8ad'); D.line(g, c, 0.3, 0.02, 0.7, 0.02, '#d9cfbf', 6); } },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, gown); bands(g, c, [[0.92, gown], [1, '#d9cfbf']]); },
        leg(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? gown : '#ecc8ad'); bands(g, c, [[0.86, gown], [0.9, '#d9cfbf'], [1, '#ecc8ad']]); },
      },
    });
  }
  function pike() {
    const robe = '#6e1f2a', robeD = RT.shade(robe, -0.25);
    return person('Pike', { seed: 35, skin: '#c89070', hair: '#3b2a1e', hairStyle: 'short', shoes: '#c9b8a0', face: { stubble: '#4b433d' },
      clothes: {
        torso(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, robe); D.rect(g, c, 0, 0, 1, 1, robe);
          if (f === 'front') { D.poly(g, c, [[0.3, 0], [0.5, 0.5], [0.7, 0]], '#d9d2c4'); D.line(g, c, 0.3, 0, 0.5, 0.5, robeD, 8); D.line(g, c, 0.7, 0, 0.5, 0.5, robeD, 8); }
          D.rect(g, c, 0, 0.62, 1, 0.68, robeD); if (f === 'front') { D.line(g, c, 0.46, 0.68, 0.42, 0.85, robeD, 5); D.line(g, c, 0.54, 0.68, 0.58, 0.85, robeD, 5); } },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, robeD); bands(g, c, [[0.86, robe], [1, robeD]]); },
        leg(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? '#3a4a6a' : '#c9b8a0'); bands(g, c, [[0.35, robe], [0.86, '#3a4a6a'], [1, '#c9b8a0']]); },
      },
    });
  }
  const NIGHT = ['#9aa7b8', '#c9b8a6', '#7d8f7a', '#b39a9a', '#e6e1d6', '#8b7fa0', '#a8b3a0', '#d9c7a8'];
  function sleeper(seed) {
    const r = RT.rng(seed * 131 + 7), pick = (a) => a[Math.floor(r() * a.length)];
    return C.citizen(seed + 900, { shirt: pick(NIGHT), pants: pick(NIGHT), top: pick(['tee', 'shirt', 'sweater']), kid: r() < 0.15, expression: 'neutral' });
  }

  // ---------- NARA'S PHONE ----------
  function phone() {
    const g = new THREE.Group();
    const body = RT.mesh(RT.roundedBoxGeometry(0.4, 0.8, 0.06, 0.05, 2), RT.plastic('#121214', { roughness: 0.4 })); g.add(body);
    const cv = RT.canvas(256, 512), ctx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.74), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    screen.position.z = 0.032; g.add(screen);
    g.userData.setScreen = (text = '', rec = false, glow = '#3a0a0a') => {
      ctx.fillStyle = glow; ctx.fillRect(0, 0, 256, 512);
      ctx.fillStyle = '#000'; ctx.globalAlpha = 0.4; ctx.fillRect(0, 300, 256, 212); ctx.globalAlpha = 1;
      if (rec) { ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(34, 40, 12, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 26px Inter, sans-serif'; ctx.fillText('REC', 54, 49); }
      ctx.fillStyle = '#fff'; ctx.font = '800 64px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(text, 128, 250); ctx.textAlign = 'left';
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(200, 40); ctx.lineTo(214, 62); ctx.moveTo(200, 40); ctx.lineTo(160, 30); ctx.moveTo(230, 20); ctx.lineTo(244, 70); ctx.stroke();   // the cracked corner
      tex.needsUpdate = true;
    };
    g.userData.setScreen('23:58');
    return g;
  }


  // ---------- THE CORN MAZE: JUNO (Nara's best friend, a boy, 15) ----------
  // yellow raincoat (reads in the fog) over a dark tee, messy swept-up brown hair, jeans, dark sneakers. Handsome face
  // (hazel eyes, confident half-smile). Calls Nara "Vale".
  function juno(o = {}) {
    const COL = { skin: '#d9a67f', hair: '#2e1c12', coat: '#efbd2b', trim: '#c9921a', jeans: '#34506f', boots: '#26262b', tee: '#2b3a44' };
    const sh = (g, f, c, seed) => { if (f !== 'top' && f !== 'bottom') P.cloth(g, c, { seed }); };
    return C.build({
      name: 'Juno', r6: true, scale: o.small ? 0.6 : o.kid ? 0.78 : 1, headScale: o.small ? 1.26 : o.kid ? 1.12 : 1, skin: COL.skin, shoes: COL.boots, seed: 31, expression: o.expression || 'smirk',
      dims: { uw: 2.06, ud: 1.04, lw: 1.98, ld: 1.0, aw: 0.78, ad: 0.8 },          // the raincoat is roomy
      face: C.faceStyle({ pretty: 'm', skin: COL.skin, iris: '#5f7a3e', irisDark: '#1e2c14', irisLight: '#9fba78', brow: '#22150d', lip: '#b77a66', ink: '#181010' }),
      clothes: {
        torso(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.coat : COL.jeans);
          D.rect(g, c, 0, 0, 1, 1, COL.coat);
          if (f === 'front') {
            D.poly(g, c, [[0.36, 0], [0.64, 0], [0.5, 0.1]], COL.tee);                              // tee at the open collar
            D.rect(g, c, 0.48, 0.08, 0.52, 0.9, COL.trim);                                          // placket
            for (let k = 0; k < 4; k++) { D.rect(g, c, 0.44, 0.16 + k * 0.19, 0.56, 0.19 + k * 0.19, '#7a5a1c'); }   // toggles
            D.rect(g, c, 0.12, 0.6, 0.36, 0.76, RT.shade(COL.coat, -0.12)); D.rect(g, c, 0.64, 0.6, 0.88, 0.76, RT.shade(COL.coat, -0.12));   // pockets
            D.line(g, c, 0.12, 0.6, 0.36, 0.6, COL.trim, 4); D.line(g, c, 0.64, 0.6, 0.88, 0.6, COL.trim, 4);
          }
          D.rect(g, c, 0, 0.9, 1, 1, COL.jeans);
          sh(g, f, c, 11);
        },
        arm(g, f, c) {
          if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, COL.trim);
          bands(g, c, [[0.8, COL.coat], [0.9, COL.trim]]); sh(g, f, c, 12);
        },
        leg(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.jeans : (o.winter ? '#2a2220' : o.summer ? '#19b3a6' : COL.boots));
          if (o.winter) { bands(g, c, [[0.7, COL.jeans], [0.95, '#6a4630'], [1, '#2a2220']]); D.rect(g, c, 0, 0.7, 1, 0.74, '#8a6448');   // brown snow boots
            if (f === 'front') for (let k = 0; k < 4; k++) { const y = 0.76 + k * 0.045; D.line(g, c, 0.36, y, 0.64, y + 0.03, '#d8c098', 3); D.line(g, c, 0.64, y, 0.36, y + 0.03, '#d8c098', 3); } }
          else if (o.summer) { bands(g, c, [[0.8, COL.jeans], [0.83, RT.shade(COL.jeans, -0.25)]]); for (let k = 0; k < 6; k++) D.rect(g, c, 0, 0.83 + k * 0.0283, 1, 0.83 + (k + 1) * 0.0283, k % 2 ? '#f4f4ee' : '#19b3a6'); }   // LAVA HOUR: teal-and-white striped socks (seen when a sneaker falls off)
          else { bands(g, c, [[0.84, COL.jeans], [0.93, COL.boots], [1, '#ecebe6']]); D.line(g, c, 0.25, 0.86, 0.75, 0.86, '#ecebe6', 3); }   // dark sneakers, white soles
          sh(g, f, c, 13);
        },
      },
      build(rig, d) {
        const hm = RT.plastic(COL.hair, { roughness: 0.55 });
        {   // messy hair with volume on top (layers brushed back), bangs falling over the forehead swept to one side, short sides
          const Sh = P.Shard, r = RT.rng(19), hp = [H(1.38, 0.42, 1.32, 0, 0.5, -0.02, 0, 0, 0, 0.2), H(1.36, 0.7, 0.3, 0, 0.2, -0.5, 0, 0, 0, 0.12), H(0.12, 0.6, 0.95, 0.68, 0.2, -0.1), H(0.12, 0.6, 0.95, -0.68, 0.2, -0.1)];
          for (let k = 0; k < 10; k++) { const x = -0.5 + (k % 5) * 0.25 + (r() - 0.5) * 0.08, z = 0.32 - Math.floor(k / 5) * 0.45; hp.push(Sh(0.4, 0.6 + r() * 0.15, 0.24, x, 0.72, z, -1.3 + (r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.4)); }
          const strand = (bx, by, bz, a, L, w, d = 0.13) => Sh(w, L, d, bx + Math.sin(a) * L / 2, by - Math.cos(a) * L / 2, bz, 0, 0, Math.PI + a);
          [[0.46, -0.55, 0.5, 0.32], [0.26, -0.45, 0.56, 0.32], [0.04, -0.38, 0.5, 0.3], [-0.18, -0.3, 0.44, 0.28], [-0.4, -0.15, 0.36, 0.24]].forEach(([x, a, L, w]) => hp.push(strand(x, 0.54, 0.63, a, L, w)));
          for (const sx of [-1, 1]) hp.push(strand(sx * 0.64, 0.5, 0.2, sx * 0.15, 0.5, 0.14, 0.4));
          rig.headTop.add(merged(hp, hm));
        }
        const hood = merged([H(1.4, 0.4, 0.6, 0, 0, 0, -0.25, 0, 0, 0.18)], RT.plastic(COL.coat, { roughness: 0.55 }));
        hood.position.set(0, d.uh - 0.05, -d.ud / 2 - 0.18); rig.waist.add(hood);
        // corn leaves caught in her hair (after the maze pushes her out)
        const leafM = new THREE.MeshStandardMaterial({ color: '#c9b276', roughness: 0.9, side: THREE.DoubleSide });
        const leaves = new THREE.Group(); const r = RT.rng(5);
        for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.62), leafM); l.position.set(-0.4 + k * 0.28, 0.65 + r() * 0.15, 0.1 - r() * 0.4); l.rotation.set(r() - 0.5, r() * 3, (r() - 0.5) * 1.6); leaves.add(l); }
        leaves.visible = false; rig.headTop.add(leaves); rig.props.leaves = leaves;
        if (o.summer) {   // LAVA HOUR: white high-top sneakers (3D, so the LEFT one can fall off) + the green walkie-talkie clipped to his coat
          const wm = RT.plastic('#f4f3ef', { roughness: 0.55 }), sole = RT.plastic('#cfccc4', { roughness: 0.7 }), lace = RT.plastic('#b9b6ae');
          for (const [leg, key] of [[rig.legL, 'shoeL'], [rig.legR, 'shoeR']]) {
            const sh = new THREE.Group(); sh.position.set(0, -d.ul, 0); leg.add(sh);
            const up = RT.mesh(RT.roundedBoxGeometry(d.gw + 0.12, 0.66, d.gd + 0.12, 0.08, 2), wm); up.position.set(0, 0.36, 0.02); sh.add(up);
            const toe = RT.mesh(RT.roundedBoxGeometry(d.gw + 0.1, 0.32, 0.42, 0.12, 2), wm); toe.position.set(0, 0.17, d.gd / 2 + 0.2); sh.add(toe);
            const so = RT.mesh(RT.roundedBoxGeometry(d.gw + 0.16, 0.13, d.gd + 0.62, 0.05, 2), sole); so.position.set(0, 0.06, 0.19); sh.add(so);
            for (let k = 0; k < 3; k++) { const l = RT.mesh(new THREE.BoxGeometry(0.42, 0.04, 0.05), lace, false); l.position.set(0, 0.32 + k * 0.12, d.gd / 2 + 0.09); l.rotation.z = (k % 2 ? 0.25 : -0.25); sh.add(l); }
            rig.props[key] = sh;
          }
          const wk = RT.cinderProps ? RT.cinderProps.walkie('#3c9a4a') : null;
          if (wk) { wk.position.set(-0.55, d.uh * 0.7, d.ud / 2 + 0.12); wk.scale.setScalar(1 / (RT.STUD)); rig.waist.add(wk); rig.props.walkieClip = wk; }
        }
        if (o.winter && RT.pine) {   // STUCK WITH YOU: the green scarf and the boot laces, all in his messy double knot
          const sc = RT.plastic('#2f5a3e', { roughness: 0.95 }), big = o.small ? 1.3 : 1, scarf = new THREE.Group(); scarf.position.set(0, d.uh - 0.08, 0); scarf.scale.setScalar(big); rig.waist.add(scarf);
          const ring = RT.mesh(RT.roundedBoxGeometry(d.uw * 0.78, 0.36, d.ud + 0.16, 0.12, 2), sc); scarf.add(ring);
          for (const [x, L, rz] of [[0.16, 1.15, 0.06], [0.42, 0.8, -0.1]]) { const t = RT.mesh(RT.roundedBoxGeometry(0.34, L, 0.09, 0.04, 2), sc); t.position.set(x, -L / 2 - 0.12, d.ud / 2 + 0.1); t.rotation.z = rz; scarf.add(t); }
          for (let k = 0; k < 3; k++) { const fr = RT.mesh(new THREE.BoxGeometry(0.34, 0.05, 0.1), RT.plastic('#244a32')); fr.position.set(0.16, -1.22 + k * 0.06, d.ud / 2 + 0.1); scarf.add(fr); }
          const sk = RT.pine.knot(sc, true, 0.2); sk.position.set(0.28, -0.12, d.ud / 2 + 0.17); scarf.add(sk); rig.props.scarfKnot = sk;
          const lace = RT.plastic('#d8c098', { roughness: 0.9 });
          for (const leg of [rig.legL, rig.legR]) { const k = RT.pine.knot(lace, true, 0.11); k.position.set(0, -d.ul * 0.73, d.gd / 2 + 0.04); leg.add(k); }
        }
      },
    });
  }
  // a knitted beanie with a pom-pom (head units)
  function beanie(rig, col, o = {}) {
    const m = RT.plastic(col, { roughness: 0.95 }), rim = RT.plastic(o.rim || RT.shade(col, -0.12), { roughness: 0.95 });
    rig.headTop.add(merged([H(1.46, 0.66, 1.4, 0, 0.66, -0.02, 0, 0, 0, 0.3)], m)); rig.headTop.add(merged([H(1.5, 0.26, 1.44, 0, 0.36, -0.02, 0, 0, 0, 0.1)], rim));
    if (o.pom !== false) rig.headTop.add(merged([Ball(0.24, 0, 1.08, -0.04)], RT.plastic(o.pomCol || '#f6f2ea', { roughness: 1 })));
  }

  // ---------- STUCK WITH YOU: WREN (the new girl) ----------
  function wren(o = {}) {
    const COL = { skin: '#f3d6c4', hair: '#ead58e', puff: '#8fc3e8', puffD: '#6fa6d0', neck: '#f6f4ee', pants: '#8a8f96', boots: '#f2f1ec', beanie: '#efe6d2' };
    return C.build({
      name: 'Wren', r6: true, skin: COL.skin, shoes: COL.boots, seed: 73, expression: o.expression || 'smiling',
      dims: { uw: 2.1, ud: 1.1, lw: 1.96, ld: 1.0, aw: 0.82, ad: 0.84 },     // the puffer jacket is roomy
      face: C.faceStyle({ pretty: 'f', skin: COL.skin, iris: '#7f9bb5', irisDark: '#2c3e52', irisLight: '#b8cde0', brow: '#bfa77e', blush: true, freckles: true, lip: '#d98a8f', ink: '#1a1416' }),
      clothes: {
        torso(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.puff : COL.pants);
          D.rect(g, c, 0, 0, 1, 1, COL.puff); for (let y = 0.12; y < 0.86; y += 0.14) D.line(g, c, 0, y, 1, y, COL.puffD, 4);      // quilted puffer
          if (f === 'front') { D.rect(g, c, 0.38, 0, 0.62, 0.1, COL.neck); D.line(g, c, 0.5, 0.08, 0.5, 0.88, '#d8dde2', 3); }    // white turtleneck, zip
          D.rect(g, c, 0, 0.88, 1, 1, COL.pants); P.cloth(g, c, { seed: 74 });
        },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, COL.puffD); bands(g, c, [[0.84, COL.puff], [0.9, COL.puffD]]); for (let y = 0.15; y < 0.82; y += 0.16) D.line(g, c, 0, y, 1, y, COL.puffD, 4); P.cloth(g, c, { seed: 75 }); },
        leg(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.pants : '#d8d6d0'); bands(g, c, [[0.74, COL.pants], [0.97, COL.boots], [1, '#cfccc4']]); D.rect(g, c, 0, 0.74, 1, 0.78, '#e2ded6'); P.cloth(g, c, { seed: 76, folds: 3 }); },
      },
      build(rig) {
        const hm = RT.plastic(COL.hair, { roughness: 0.5 }), Sh = P.Shard;
        const strand = (bx, by, bz, a, L, w, dd = 0.12) => Sh(w, L, dd, bx + Math.sin(a) * L / 2, by - Math.cos(a) * L / 2, bz, 0, 0, Math.PI + a);
        // platinum chin-length bob: full sides and back to the chin, straight fringe
        const hp = [H(1.4, 0.42, 1.34, 0, 0.48, -0.02, 0, 0, 0, 0.18), H(1.42, 1.15, 0.32, 0, -0.08, -0.52, 0, 0, 0, 0.14), H(0.18, 1.12, 1.08, 0.7, -0.08, -0.06, 0, 0, 0, 0.08), H(0.18, 1.12, 1.08, -0.7, -0.08, -0.06, 0, 0, 0, 0.08)];
        for (let k = 0; k < 6; k++) hp.push(strand(-0.5 + k * 0.2, 0.46, 0.64, (k - 2.5) * 0.04, 0.3, 0.24));
        rig.headTop.add(merged(hp, hm));
        beanie(rig, COL.beanie, { pomCol: '#ffffff' });
      },
    });
  }
  // ---------- STUCK WITH YOU: the ski lift boy (one shot) ----------
  function liftBoy(o = {}) {
    const COL = { skin: '#f0c8a8', hair: '#b5561e', jacket: '#24324f', stripe: '#e8792a', pants: '#2e3036', boots: '#3a2a20' };
    return C.build({
      name: 'LiftBoy', r6: true, skin: COL.skin, shoes: COL.boots, seed: 79, expression: o.expression || 'smiling',
      face: C.faceStyle({ pretty: 'm', skin: COL.skin, iris: '#5a7a4a', brow: '#9a4a1a', freckles: true, lip: '#c08070', ink: '#1a1110' }),
      clothes: {
        torso(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.jacket : COL.pants); D.rect(g, c, 0, 0, 1, 1, COL.jacket); D.rect(g, c, 0, 0.36, 1, 0.46, COL.stripe); if (f === 'front') D.line(g, c, 0.5, 0, 0.5, 0.88, '#151d30', 3); D.rect(g, c, 0, 0.9, 1, 1, COL.pants); P.cloth(g, c, { seed: 80 }); },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, COL.jacket); bands(g, c, [[0.86, COL.jacket], [0.9, COL.stripe]]); P.cloth(g, c, { seed: 81 }); },
        leg(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.pants : COL.boots); bands(g, c, [[0.76, COL.pants], [1, COL.boots]]); P.cloth(g, c, { seed: 82, folds: 3 }); },
      },
      build(rig) {
        const hm = RT.plastic(COL.hair, { roughness: 0.55 });
        rig.headTop.add(merged([H(1.38, 0.4, 1.3, 0, 0.5, -0.02, 0, 0, 0, 0.18), H(1.38, 0.6, 0.3, 0, 0.2, -0.5, 0, 0, 0, 0.12), H(0.13, 0.5, 0.95, 0.68, 0.22, -0.1), H(0.13, 0.5, 0.95, -0.68, 0.22, -0.1), H(1.2, 0.2, 0.2, 0, 0.32, 0.6, 0.3, 0, 0, 0.06)], hm));
        beanie(rig, '#e8792a', { pom: false, rim: '#c45e1a' });
      },
    });
  }

  // ---------- THE CORN MAZE: THE SCARECROW (the Caller) ----------
  // burlap sack head with cut-out eye holes and a stitched mouth, a floppy hat, a long grey patched coat, straw at the
  // neck, wrists and ankles, very long thin limbs and long straw fingers. Faces: 'neutral' = still (empty eye holes),
  // 'awake' (pale pin-point pupils in the holes); rig.setMouth(true) = the stitches pull open (it talks).
  function scarecrow(o = {}) {
    const COL = { sack: '#a28c66', coat: '#46505a', patch: '#7b6a50', patch2: '#465260', pants: '#6c604d', straw: '#cfae5e', hat: '#4a4238', rope: '#8a7448' };
    const weave = (g, w, h, seed) => {     // burlap: base, cross-hatch weave, darker stains
      const r = RT.rng(seed); g.fillStyle = COL.sack; g.fillRect(0, 0, w, h);
      g.globalAlpha = 0.16; g.strokeStyle = '#4e3f28'; g.lineWidth = 2;
      for (let x = 0; x < w; x += 7) { g.beginPath(); g.moveTo(x + r() * 2, 0); g.lineTo(x + r() * 2, h); g.stroke(); }
      for (let y = 0; y < h; y += 7) { g.beginPath(); g.moveTo(0, y + r() * 2); g.lineTo(w, y + r() * 2); g.stroke(); }
      g.globalAlpha = 0.22; g.fillStyle = '#5a4a30'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
    };
    const face = C.faceStyle({ skin: COL.sack, draw(g, expr, blink, open) {
      const W = 512, Hh = 450; weave(g, W, Hh, 77);
      // eye holes: ragged dark cuts, stitched around
      for (const s of [-1, 1]) {
        const x = 256 + s * 104, y = 200 + (s > 0 ? -10 : 6);
        g.fillStyle = '#0b0807'; g.beginPath();
        for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 2, rr = (i % 2 ? 0.8 : 1) * (s > 0 ? 54 : 62); g.lineTo(x + Math.cos(a) * rr * 1.05, y + Math.sin(a) * rr * 0.9); }
        g.closePath(); g.fill();
        g.strokeStyle = '#3b2c1a'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * 60, y + Math.sin(a) * 50); g.lineTo(x + Math.cos(a) * 76, y + Math.sin(a) * 64); g.stroke(); }
        if ((expr === 'awake' || expr === 'grin') && !blink) { g.fillStyle = '#efe9da'; g.beginPath(); g.arc(x + s * 4, y + 2, 5.5, 0, Math.PI * 2); g.fill(); }
      }
      // the stitched mouth: a long seam with cross stitches; open = the seam gapes into a dark slit
      const my = 340, x0 = 70, x1 = 446;
      { const gr = g.createLinearGradient(0, 0, 0, 170); gr.addColorStop(0, 'rgba(20,14,8,0.55)'); gr.addColorStop(1, 'rgba(20,14,8,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 170); }   // hat-brim shadow
      if (open) { g.fillStyle = '#0b0807'; g.beginPath(); g.moveTo(x0 + 30, my - 10); g.quadraticCurveTo(256, my + 70, x1 - 30, my - 24); g.quadraticCurveTo(256, my - 4, x0 + 30, my - 10); g.fill(); }
      if (expr === 'grin') {     // the seam curls up at both ends into a long stitched smile
        g.strokeStyle = '#231a10'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 - 10, my - 60); g.quadraticCurveTo(140, my + 40, 256, my + 34); g.quadraticCurveTo(372, my + 30, x1 + 10, my - 66); g.stroke();
        g.lineWidth = 4; for (let k = 0; k <= 16; k++) { const u = k / 16, x = x0 + (x1 - x0) * u, y = my + 34 - Math.pow(Math.abs(u - 0.5) * 2, 2) * 96; g.beginPath(); g.moveTo(x - 6, y - 14); g.lineTo(x + 6, y + 14); g.stroke(); }
        return;
      }
      g.strokeStyle = '#231a10'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, my - 18); g.quadraticCurveTo(160, my + 14, 256, my + 4); g.quadraticCurveTo(350, my - 6, x1, my - 30); g.stroke();
      g.lineWidth = 4; for (let k = 0; k <= 16; k++) { const x = x0 + ((x1 - x0) * k) / 16, y = my - 18 + Math.sin((k / 16) * Math.PI) * 26 - (k / 16) * 10; g.beginPath(); g.moveTo(x - 6, y - 14); g.lineTo(x + 6, y + (open ? 26 : 14)); g.stroke(); }
    } });
    return C.build({
      name: 'Scarecrow', scale: o.scale || 1.25, skin: COL.sack, hands: COL.straw, shoes: COL.straw, seed: 41, expression: o.expression || 'neutral',
      dims: { uw: 1.72, uh: 1.12, ud: 0.8, lw: 1.6, lh: 1.0, ld: 0.78, aw: 0.44, ad: 0.46, ua: 1.5, la: 1.45, hand: 0.48, gw: 0.5, gd: 0.52, ul: 1.6, ll: 1.6, legX: 0.42, hw: 1.34, hh: 1.3, hd: 1.24, hr: 0.4, shoe: 0.36 },
      face,
      base: { aLo: 0.18, aRo: 0.18, eL: 0.1, eR: 0.1 },
      clothes: {
        torso(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.coat : COL.pants);
          D.rect(g, c, 0, 0, 1, 1, COL.coat);
          if (f === 'front') { D.rect(g, c, 0.48, 0, 0.52, 1, RT.shade(COL.coat, -0.25)); for (let k = 0; k < 4; k++) D.circle(g, c, 0.42, 0.18 + k * 0.2, 6, '#2c2620');
            D.rect(g, c, 0.62, 0.3, 0.86, 0.48, COL.patch); D.stitch(g, c, 0.62, 0.3, 0.86, 0.3, 'rgba(230,220,190,0.6)'); D.stitch(g, c, 0.62, 0.48, 0.86, 0.48, 'rgba(230,220,190,0.6)'); }
          if (f === 'back') D.rect(g, c, 0.15, 0.55, 0.4, 0.75, COL.patch2);
          // torn hem: zig-zag teeth at the bottom
          for (let x = 0; x < 1; x += 0.1) D.poly(g, c, [[x, 0.9], [x + 0.05, 1.0], [x + 0.1, 0.9]], RT.shade(COL.coat, -0.2));
          P.cloth(g, c, { seed: 21, k: 1.6, folds: 7 });
        },
        arm(g, f, c) {
          if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, COL.straw);
          bands(g, c, [[0.9, COL.coat], [1, RT.shade(COL.coat, -0.2)]]);
          if (f === 'front') D.rect(g, c, 0.2, 0.25, 0.8, 0.38, COL.patch2);
          for (let x = 0.05; x < 1; x += 0.12) D.line(g, c, x, 0.88, x + 0.03, 1.0, COL.straw, 3);   // straw poking out of the cuff
          P.cloth(g, c, { seed: 22, k: 1.4, folds: 5 });
        },
        leg(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.pants : COL.straw);
          bands(g, c, [[0.82, COL.pants], [0.88, COL.rope], [1, COL.pants]]);
          if (f === 'front') D.rect(g, c, 0.25, 0.4, 0.75, 0.55, COL.patch);
          for (let x = 0.05; x < 1; x += 0.12) D.line(g, c, x, 0.9, x + 0.02, 1.0, COL.straw, 3);
          P.cloth(g, c, { seed: 23, k: 1.4, folds: 5 });
        },
      },
      build(rig, d) {
        const strawM = RT.plastic(COL.straw, { roughness: 0.9 }), r = RT.rng(43);
        // the hat: floppy brim, dented crown
        const hat = new THREE.Group(); hat.position.set(0, 0.62, 0); hat.rotation.set(-0.12, 0, 0.1); rig.headTop.add(hat);
        const brimG = new THREE.CylinderGeometry(1.25, 1.3, 0.06, 22, 1); { const p = brimG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), rr = Math.hypot(x, z); p.setY(i, p.getY(i) - Math.max(0, rr - 0.7) * 0.28 * (1 + 0.6 * Math.sin(Math.atan2(z, x) * 3))); } brimG.computeVertexNormals(); }
        hat.add(RT.mesh(brimG, RT.plastic(COL.hat, { roughness: 0.95 })));
        const crown = RT.mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.62, 14), RT.plastic(COL.hat, { roughness: 0.95 })); crown.position.y = 0.3; crown.rotation.z = 0.08; hat.add(crown);
        hat.add(merged([H(1.38, 0.1, 1.38, 0, 0.08, 0, 0, 0, 0, 0.04)], RT.plastic('#2e2822')));
        // straw under the hat, at the neck (rope collar)
        const tufts = [];
        for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; tufts.push(Cone(0.05, 0.5 + r() * 0.3, Math.sin(a) * 0.62, 0.42, Math.cos(a) * 0.58, Math.cos(a) * 1.9, 0, -Math.sin(a) * 1.9, 3)); }
        for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; tufts.push(Cone(0.05, 0.45 + r() * 0.3, Math.sin(a) * 0.5, -0.78, Math.cos(a) * 0.45, Math.PI - Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5, 3)); }
        rig.headTop.add(merged(tufts, strawM));
        const rope = RT.mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 18), RT.plastic(COL.rope, { roughness: 0.9 })); rope.rotation.x = Math.PI / 2; rope.position.y = -0.62; rig.headTop.add(rope);
        // long straw fingers
        for (const [hand, s] of [[rig.handL, 1], [rig.handR, -1]]) {
          const F = []; for (let k = 0; k < 4; k++) F.push(Cone(0.05, 0.9 + r() * 0.25, s * (0.12 - k * 0.05) - s * 0.05, -0.75, -0.18 + k * 0.12, 0.08 * (k - 1.5), 0, Math.PI + s * 0.12, 3));
          hand.add(merged(F, strawM));
        }
        // coat tails hanging below the hips
        const tails = merged([H(0.78, 1.0, 0.1, -0.42, -0.5, -0.36, 0.05, 0, 0.04, 0.03), H(0.78, 1.0, 0.1, 0.42, -0.5, -0.36, 0.05, 0, -0.04, 0.03), H(0.7, 0.85, 0.1, -0.46, -0.42, 0.36, -0.05, 0, 0.04, 0.03)], RT.plastic(COL.coat, { roughness: 0.95 }));
        rig.hips.add(tails);
      },
    });
  }

  // ---------- ONLY ONCE: MIRA (15, the new girl; her family runs the library) ----------
  // warm brown skin, green eyes, round thin glasses, light freckles; copper-red hair in one long braid over her right
  // shoulder; sage-green cardigan over a cream blouse, brown corduroy trousers, brown loafers. Kind and bookish.
  const glasses = (rig, col = '#3a2c22', y = 0.0) => {      // thin round rims on the face, a bridge and the arms to the ears
    const m = RT.metal(col), G = new THREE.Group(); G.position.set(0, y, 0.6);
    for (const s of [-1, 1]) { const r = RT.mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 20), m, false); r.position.x = s * 0.23; G.add(r);
      const arm = RT.mesh(new THREE.BoxGeometry(0.02, 0.02, 0.6), m, false); arm.position.set(s * 0.39, 0.02, -0.3); G.add(arm); }
    const br = RT.mesh(new THREE.BoxGeometry(0.14, 0.022, 0.02), m, false); br.position.y = 0.04; G.add(br);
    rig.headTop.add(G); return G;
  };
  function mira(o = {}) {
    const COL = { skin: '#b07a52', hair: '#8e3f22', card: '#8ea787', blouse: '#efe6d3', pants: '#6a4a33', shoes: '#4a3020' };
    const sh = (g, f, c, seed) => { if (f !== 'top' && f !== 'bottom') P.cloth(g, c, { seed }); };
    return C.build({
      name: 'Mira', r6: true, skin: COL.skin, shoes: COL.shoes, seed: 47, expression: o.expression || 'smiling',
      face: C.faceStyle({ pretty: 'f', skin: COL.skin, iris: '#4f7f4a', irisDark: '#1d3318', irisLight: '#8fbf7c', brow: '#5a2a16', blush: true, freckles: true, lip: '#b8616a', ink: '#1a1110' }),
      clothes: {
        torso(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.card : COL.pants);
          D.rect(g, c, 0, 0, 1, 1, COL.card);
          if (f === 'front') { D.rect(g, c, 0.36, 0, 0.64, 0.9, COL.blouse); D.poly(g, c, [[0.36, 0], [0.5, 0.1], [0.64, 0]], '#f7f1e3');
            for (let k = 0; k < 4; k++) D.circle(g, c, 0.5, 0.2 + k * 0.17, 3.5, '#cfc3a8'); D.line(g, c, 0.36, 0, 0.36, 0.9, RT.shade(COL.card, -0.2), 4); D.line(g, c, 0.64, 0, 0.64, 0.9, RT.shade(COL.card, -0.2), 4); }
          for (let y = 0.05; y < 0.86; y += 0.06) D.line(g, c, 0, y, 1, y, 'rgba(0,0,0,0.05)', 2);           // knit
          D.rect(g, c, 0, 0.86, 1, 0.92, RT.shade(COL.card, -0.15)); D.rect(g, c, 0, 0.92, 1, 1, COL.pants);
          sh(g, f, c, 51);
        },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, COL.card); bands(g, c, [[0.82, COL.card], [0.9, RT.shade(COL.card, -0.15)]]); sh(g, f, c, 52); },
        leg(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.pants : COL.shoes);
          bands(g, c, [[0.86, COL.pants], [1, COL.shoes]]); for (let x = 0.08; x < 1; x += 0.12) D.line(g, c, x, 0, x, 0.85, 'rgba(0,0,0,0.12)', 3);   // corduroy
          sh(g, f, c, 53);
        },
      },
      build(rig, d) {
        const hm = RT.plastic(COL.hair, { roughness: 0.5 }), Sh = P.Shard;
        const strand = (bx, by, bz, a, L, w, dd = 0.12) => Sh(w, L, dd, bx + Math.sin(a) * L / 2, by - Math.cos(a) * L / 2, bz, 0, 0, Math.PI + a);
        const hp = [H(1.38, 0.4, 1.32, 0, 0.5, -0.02, 0, 0, 0, 0.18), H(1.38, 1.0, 0.3, 0, 0.02, -0.5, 0, 0, 0, 0.14), H(0.14, 0.8, 1.0, 0.69, 0.06, -0.1), H(0.14, 0.8, 1.0, -0.69, 0.06, -0.1)];
        [[-0.46, 0.5, 0.34, 0.3], [-0.24, 0.35, 0.3, 0.28], [0.36, -0.45, 0.32, 0.28], [0.52, -0.55, 0.36, 0.26]].forEach(([x, a, L, w]) => hp.push(strand(x, 0.5, 0.63, a, L, w)));   // bangs parted in the middle, swept to the sides
        rig.headTop.add(merged(hp, hm));
        // the braid: over her right shoulder, down to her chest (a chain of beads)
        const braid = []; for (let k = 0; k < 8; k++) braid.push(Ball(0.17 - k * 0.008, -0.62 - k * 0.02, -0.35 - k * 0.24, 0.32 + Math.min(k, 3) * 0.04, 1, 1.2, 0.85));
        braid.push(H(0.16, 0.12, 0.16, -0.78, -2.27, 0.44, 0, 0, 0, 0.04)); rig.headTop.add(merged(braid, hm));
        rig.headTop.add(merged([H(0.18, 0.08, 0.18, -0.77, -2.17, 0.44, 0, 0, 0, 0.03)], RT.plastic('#e8d7a8')));   // hair tie
        glasses(rig);
      },
    });
  }

  // ---------- ONLY ONCE: GRANDMA and GRANDPA (memory shot) ----------
  function grandma(o = {}) {
    const COL = { skin: '#e1b694', hair: '#c9c6c2', card: '#a48bb8', dress: '#5a5370', shoes: '#3a3030' };
    return C.build({
      name: 'Grandma', r6: true, skin: COL.skin, shoes: COL.shoes, seed: 61, expression: o.expression || 'smiling',
      face: C.faceStyle({ pretty: 'f', skin: COL.skin, iris: '#6a5a4a', brow: '#9a948e', wrinkles: true, lidBias: 0.12, lip: '#c07a7a', blush: true, ink: '#2a1e1a' }),
      clothes: P.genericClothes({ top: 'sweater', shirt: COL.card, pants: COL.dress, shoes: COL.shoes, skin: COL.skin, belt: COL.dress }),
      build(rig) {
        const hm = RT.plastic(COL.hair, { roughness: 0.6 });
        rig.headTop.add(merged([H(1.36, 0.4, 1.3, 0, 0.5, -0.03, 0, 0, 0, 0.2), H(1.36, 0.7, 0.3, 0, 0.15, -0.5, 0, 0, 0, 0.12), H(0.13, 0.5, 0.95, 0.68, 0.2, -0.1), H(0.13, 0.5, 0.95, -0.68, 0.2, -0.1), Ball(0.32, 0, 0.62, -0.45)], hm));
        glasses(rig, '#8a7a6a');
      },
    });
  }
  function grandpa(o = {}) {
    const COL = { skin: '#dcae8c', pj: '#9fb4c9', stripe: '#6d86a1' };
    return C.build({
      name: 'Grandpa', r6: true, skin: COL.skin, shoes: COL.skin, seed: 67, expression: o.expression || 'smiling',
      face: C.faceStyle({ pretty: 'm', skin: COL.skin, iris: '#5a6a7a', brow: '#e8e6e2', wrinkles: true, lidBias: 0.18, mustache: '#efeeea', ink: '#2a1e1a' }),
      clothes: {
        torso(g, f, c) { D.rect(g, c, 0, 0, 1, 1, COL.pj); if (f !== 'top' && f !== 'bottom') for (let x = 0.08; x < 1; x += 0.16) D.rect(g, c, x, 0, x + 0.05, 1, COL.stripe); },
        arm(g, f, c) { D.rect(g, c, 0, 0, 1, 1, COL.pj); if (f !== 'top' && f !== 'bottom') for (let x = 0.15; x < 1; x += 0.3) D.rect(g, c, x, 0, x + 0.1, 0.86, COL.stripe); },
        leg(g, f, c) { D.rect(g, c, 0, 0, 1, 1, COL.pj); if (f !== 'top' && f !== 'bottom') for (let x = 0.15; x < 1; x += 0.3) D.rect(g, c, x, 0, x + 0.1, 1, COL.stripe); },
      },
      build(rig) { rig.headTop.add(merged([H(0.12, 0.3, 0.6, 0.68, -0.05, -0.15), H(0.12, 0.3, 0.6, -0.68, -0.05, -0.15), H(1.2, 0.26, 0.2, 0, -0.08, -0.6)], RT.plastic('#e4e2de', { roughness: 0.7 }))); },
    });
  }
  // ---------- townsfolk (background only): classic build, pretty faces, plain clothes ----------
  function townsfolk(seed = 1, o = {}) {
    const r = RT.rng(seed * 31 + 7), pick = (a) => a[Math.floor(r() * a.length)];
    const skin = pick(['#e0b48e', '#c99a72', '#a8714a', '#8a5a3a', '#f0cba8']), hair = pick(['#2a1d18', '#5a3a22', '#8a6a3a', '#1b1513', '#b89a6a', '#d0ccc6']);
    const shirt = o.shirt || pick(['#7a8a9a', '#a0705a', '#6a7a5a', '#c0a070', '#8a6a8a', '#5a6a8a', '#b0605a']), pants = pick(['#3a3a44', '#4a3a2a', '#2a3a5a', '#5a5a5a']);
    const female = o.female ?? r() < 0.5;
    return C.build({
      name: 'Townsfolk' + seed, r6: true, skin, shoes: '#2a2420', seed: 80 + seed, expression: o.expression || 'neutral',
      face: C.faceStyle({ pretty: female ? 'f' : 'm', skin, iris: pick(['#4a3020', '#3a5a6a', '#5a6a3a']), brow: RT.shade(hair, -0.2), blush: female, wrinkles: !!o.old, ink: '#1a1110' }),
      clothes: P.genericClothes({ top: o.winter ? 'sweater' : pick(['shirt', 'sweater', 'tee', 'vest']), shirt: o.winter ? (o.shirt || pick(['#4a5a7a', '#7a4a3a', '#5a6a5a', '#8a7a5a', '#3a4a5a', '#6a5a7a', '#a0583a'])) : shirt, vest: RT.shade(shirt, -0.3), pants, shoes: '#2a2420', skin, belt: '#2a1d14' }),
      build(rig) {
        const hm = RT.plastic(hair, { roughness: 0.6 });
        const Pc = [H(1.36, 0.36, 1.3, 0, 0.5, -0.02, 0, 0, 0, 0.18), H(1.36, female ? 1.0 : 0.6, 0.3, 0, female ? 0.02 : 0.22, -0.5, 0, 0, 0, 0.12), H(0.13, female ? 0.9 : 0.5, 0.95, 0.68, female ? 0.02 : 0.22, -0.1), H(0.13, female ? 0.9 : 0.5, 0.95, -0.68, female ? 0.02 : 0.22, -0.1)];
        if (female) Pc.push(Ball(0.28, 0, 0.55, -0.5));
        rig.headTop.add(merged(Pc, hm));
        if (o.winter && r() < 0.75) beanie(rig, pick(['#c0392b', '#2c5e8a', '#e8c05a', '#3a6a4a', '#8a5a9a', '#e8e2d6', '#5a5a6a']), { pom: r() < 0.6 });
      },
    });
  }

  // ---------- LAVA HOUR: TILLY (7, Juno's little cousin) ----------
  function tilly(o = {}) {
    const COL = { skin: '#c48a62', hair: '#3a2416', tee: '#f6f4ee', dung: '#8fd43a', dungD: '#6aa82a', shoes: '#8a4fd0', bobble: '#ffd23a' };
    return C.build({
      name: 'Tilly', r6: true, scale: 0.64, headScale: 1.24, skin: COL.skin, shoes: COL.shoes, seed: 91, expression: o.expression || 'grin',
      face: C.faceStyle({ pretty: 'f', skin: COL.skin, iris: '#5a3518', irisDark: '#24130a', irisLight: '#9a6a3a', brow: '#2a170c', freckles: true, blush: true, gapTooth: true, eyeSize: 1.12, lip: '#c8706a', ink: '#1a1110' }),
      clothes: {
        torso(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.tee : COL.dung);
          D.rect(g, c, 0, 0, 1, 1, COL.tee);
          if (f === 'front') { D.rect(g, c, 0.2, 0.34, 0.8, 1, COL.dung); D.rect(g, c, 0.36, 0.46, 0.64, 0.62, COL.dungD);   // bib + pocket
            D.poly(g, c, [[0.1, 0], [0.24, 0], [0.3, 0.35], [0.2, 0.35]], COL.dung); D.poly(g, c, [[0.9, 0], [0.76, 0], [0.7, 0.35], [0.8, 0.35]], COL.dung);
            D.circle(g, c, 0.25, 0.37, 5, '#ffd23a'); D.circle(g, c, 0.75, 0.37, 5, '#ffd23a'); }
          else if (f === 'back') { D.rect(g, c, 0, 0.6, 1, 1, COL.dung); D.poly(g, c, [[0.15, 0], [0.3, 0], [0.62, 0.6], [0.47, 0.6]], COL.dung); D.poly(g, c, [[0.85, 0], [0.7, 0], [0.38, 0.6], [0.53, 0.6]], COL.dung); }
          else D.rect(g, c, 0, 0.55, 1, 1, COL.dung);
        },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, COL.skin); bands(g, c, [[0.32, COL.tee], [0.36, '#dcd8cc'], [1, COL.skin]]); },
        leg(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.dung : '#f2f0ea'); bands(g, c, [[0.7, COL.dung], [0.75, COL.dungD], [0.94, COL.shoes], [1, '#f2f0ea']]); if (f === 'front') D.line(g, c, 0.3, 0.8, 0.7, 0.8, '#f6f4ee', 3); },
      },
      build(rig, d) {
        const hm = RT.plastic(COL.hair, { roughness: 0.55 });
        // short hair cap + two big puffy bunches high on the sides, yellow bobbles
        const hp = [H(1.38, 0.4, 1.32, 0, 0.5, -0.02, 0, 0, 0, 0.18), H(1.38, 0.7, 0.3, 0, 0.2, -0.5, 0, 0, 0, 0.12), H(0.13, 0.55, 0.95, 0.68, 0.2, -0.1), H(0.13, 0.55, 0.95, -0.68, 0.2, -0.1)];
        for (const sx of [-1, 1]) { hp.push(Ball(0.42, sx * 0.86, 0.72, -0.1)); hp.push(Ball(0.3, sx * 1.12, 0.86, -0.16)); hp.push(Ball(0.28, sx * 0.98, 1.0, 0.02)); }
        rig.headTop.add(merged(hp, hm));
        rig.headTop.add(merged([Ball(0.13, 0.66, 0.66, -0.06), Ball(0.13, -0.66, 0.66, -0.06)], RT.plastic(COL.bobble, { roughness: 0.4 })));
        // the purple backpack with the rolled-up cardboard and a fat marker sticking out of the top (the clue)
        const bp = new THREE.Group(); bp.position.set(0, d.uh * 0.52, -d.ud / 2 - 0.36); rig.waist.add(bp);
        bp.add(RT.mesh(RT.roundedBoxGeometry(1.5, 1.5, 0.66, 0.2, 2), RT.plastic('#7a46c4', { roughness: 0.7 })));
        const pk = RT.mesh(RT.roundedBoxGeometry(1.1, 0.6, 0.2, 0.1, 2), RT.plastic('#9a6ae0', { roughness: 0.7 })); pk.position.set(0, -0.3, -0.36); bp.add(pk);
        for (const sx of [-1, 1]) { const st = RT.mesh(new THREE.BoxGeometry(0.2, 1.6, 0.08), RT.plastic('#5a2e9a')); st.position.set(sx * 0.5, 0.1, 0.36); bp.add(st); }
        const roll = RT.mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.7, 12), RT.plastic('#c9a46a', { roughness: 0.95 })); roll.position.set(0.32, 0.95, 0.05); roll.rotation.z = -0.18; bp.add(roll);
        const rl = RT.mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.72, 10), RT.plastic('#8a6a3a', { roughness: 1 }), false); rl.position.copy(roll.position); rl.rotation.copy(roll.rotation); bp.add(rl);
        const mk = new THREE.Group(); mk.position.set(-0.36, 0.78, 0.05); mk.rotation.z = 0.15; bp.add(mk);
        mk.add(RT.mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.0, 10), RT.plastic('#f2f0ea'))); const cap = RT.mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.34, 10), RT.plastic('#1a1a1e')); cap.position.y = 0.6; mk.add(cap);
        rig.props.backpack = bp; rig.props.roll = roll; rig.props.rollCore = rl;
      },
    });
  }

  // ---------- LAVA HOUR: MAYOR PEMBERTON (exactly as on his 30-year-old poster) ----------
  function mayor(o = {}) {
    const COL = { skin: '#e2b08c', hair: '#8a7866', suit: '#c9a12a', suitD: '#9e7c18', tie: '#1f9a96', shirt: '#f6f2e6', sash: '#c4262e', shoes: '#4a2e1c' };
    return C.build({
      name: 'Mayor', r6: true, skin: COL.skin, shoes: COL.shoes, seed: 97, expression: o.expression || 'smiling',
      dims: { uw: 2.3, ud: 1.24, lw: 2.2, ld: 1.1, aw: 0.92, ad: 0.92 },
      face: C.faceStyle({ pretty: 'm', skin: COL.skin, iris: '#4a5a6a', brow: '#5a4a3c', wrinkles: true, lidBias: 0.08, mustache: '#6a5646', mustacheScale: 1.45, ink: '#2a1e1a' }),
      clothes: {
        torso(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.suit : COL.suit);
          D.rect(g, c, 0, 0, 1, 1, COL.suit); P.cloth(g, c, { seed: 98 });
          if (f === 'front') {
            D.poly(g, c, [[0.34, 0], [0.66, 0], [0.5, 0.36]], COL.shirt);                                       // shirt V
            D.poly(g, c, [[0.46, 0.04], [0.54, 0.04], [0.57, 0.42], [0.5, 0.5], [0.43, 0.42]], COL.tie);         // wide teal tie
            D.poly(g, c, [[0.34, 0], [0.24, 0.08], [0.42, 0.42], [0.5, 0.38]], COL.suitD); D.poly(g, c, [[0.66, 0], [0.76, 0.08], [0.58, 0.42], [0.5, 0.38]], COL.suitD);   // big lapels
            for (const x of [0.36, 0.64]) for (let k = 0; k < 3; k++) D.circle(g, c, x, 0.5 + k * 0.13, 5, '#5a4310');   // double-breasted buttons
            // the red sash, shoulder to hip, with MAYOR on it
            D.poly(g, c, [[0.04, 0.0], [0.24, 0.0], [0.98, 0.78], [0.98, 0.98], [0.86, 0.98]], COL.sash);
            g.save(); g.translate(c.x + c.w * 0.56, c.y + c.h * 0.52); g.rotate(0.82); g.fillStyle = '#ffe08a'; g.font = `900 ${c.h * 0.1}px Montserrat, "Arial Black", sans-serif`; g.textAlign = 'center'; g.fillText('MAYOR', 0, c.h * 0.035); g.restore();
          }
          if (f === 'back') D.poly(g, c, [[0.76, 0.0], [0.96, 0.0], [0.14, 0.98], [0.02, 0.98], [0.02, 0.8]], COL.sash);
        },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, COL.skin); bands(g, c, [[0.84, COL.suit], [0.9, COL.shirt]]); P.cloth(g, c, { seed: 99 }); },
        leg(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.suit : COL.shoes); bands(g, c, [[0.9, COL.suit], [1, COL.shoes]]); D.line(g, c, 0.5, 0.05, 0.5, 0.88, COL.suitD, 3); },
      },
      build(rig, d) {
        const hm = RT.plastic(COL.hair, { roughness: 0.45 });
        // the tall swept-back "helmet" of hair + sideburns
        rig.headTop.add(merged([H(1.4, 0.95, 1.36, 0, 0.78, -0.08, -0.12, 0, 0, 0.36), H(1.42, 0.8, 0.36, 0, 0.3, -0.54, 0, 0, 0, 0.14), H(1.3, 0.35, 0.5, 0, 0.98, 0.42, -0.35, 0, 0, 0.16),
          H(0.14, 0.62, 0.5, 0.69, 0.02, 0.1), H(0.14, 0.62, 0.5, -0.69, 0.02, 0.1)], hm));
        for (const sx of [-1, 1]) { const pad = RT.mesh(RT.roundedBoxGeometry(1.05, 0.34, 1.12, 0.12, 2), RT.plastic(COL.suit, { roughness: 0.7 })); pad.position.set(sx * (d.uw / 2 + 0.36), d.uh - 0.04, 0); rig.waist.add(pad); }   // huge shoulder pads
        if (RT.cinderProps) { const mic = RT.cinderProps.microphone(); mic.scale.setScalar(1 / RT.STUD); rig.hold('R', mic); mic.position.set(0, -0.15, 0.15); mic.rotation.x = Math.PI; rig.props.mic = mic; }   // the mic head sticks out of his fist
      },
    });
  }

  // ---------- LAVA HOUR: the ice cream lady (one shot) ----------
  function iceLady(o = {}) {
    const COL = { skin: '#9a6a48', hair: '#2a1a12', shirt: '#9ad8c8', apron: '#f6f2ee', stripe: '#f08aa8', pants: '#5a6a8a', shoes: '#f2efe8' };
    return C.build({
      name: 'IceLady', r6: true, skin: COL.skin, shoes: COL.shoes, seed: 103, expression: o.expression || 'smiling',
      face: C.faceStyle({ pretty: 'f', skin: COL.skin, iris: '#4a2c18', brow: '#2a1a12', blush: true, lip: '#b8616a', ink: '#1a1110' }),
      clothes: {
        torso(g, f, c) {
          if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.shirt : COL.pants);
          D.rect(g, c, 0, 0, 1, 1, COL.shirt);
          if (f === 'front') { D.rect(g, c, 0.2, 0.22, 0.8, 1, COL.apron); for (let x = 0.2; x < 0.8; x += 0.12) D.rect(g, c, x, 0.22, x + 0.06, 1, COL.stripe); D.line(g, c, 0.2, 0.22, 0.32, 0, COL.stripe, 5); D.line(g, c, 0.8, 0.22, 0.68, 0, COL.stripe, 5); }
          D.rect(g, c, 0, 0.9, 1, 1, COL.pants);
        },
        arm(g, f, c) { if (f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, COL.skin); bands(g, c, [[0.38, COL.shirt], [1, COL.skin]]); },
        leg(g, f, c) { if (f === 'top' || f === 'bottom') return D.rect(g, c, 0, 0, 1, 1, f === 'top' ? COL.pants : COL.shoes); bands(g, c, [[0.86, COL.pants], [1, COL.shoes]]); },
      },
      build(rig) {
        rig.headTop.add(merged([H(1.36, 0.4, 1.3, 0, 0.5, -0.02, 0, 0, 0, 0.18), H(1.38, 1.1, 0.3, 0, -0.02, -0.5, 0, 0, 0, 0.12), H(0.13, 1.0, 0.95, 0.68, -0.02, -0.1), H(0.13, 1.0, 0.95, -0.68, -0.02, -0.1)], RT.plastic(COL.hair, { roughness: 0.6 })));
        const straw = RT.plastic('#ead494', { roughness: 0.9 });   // the sun hat: wide brim, crown, pink ribbon
        const brim = RT.mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.08, 28), straw); brim.position.y = 0.72; rig.headTop.add(brim);
        const crown = RT.mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.5, 20), straw); crown.position.y = 0.98; rig.headTop.add(crown);
        const rib = RT.mesh(new THREE.CylinderGeometry(0.79, 0.8, 0.14, 20), RT.plastic('#f08aa8')); rib.position.y = 0.82; rig.headTop.add(rib);
      },
    });
  }

  // ---------- LAVA HOUR: summer townsfolk (bright tees, sun hats and caps), kids at a smaller scale ----------
  function summerFolk(seed = 1, o = {}) {
    const r = RT.rng(seed * 53 + 11), pick = (a) => a[Math.floor(r() * a.length)];
    const skin = pick(['#f0cba8', '#e0b48e', '#c99a72', '#a8714a', '#8a5a3a', '#6f4529']), hair = pick(['#2a1d18', '#5a3a22', '#8a6a3a', '#1b1513', '#b89a6a', '#c4c0ba', '#d9c07a']);
    const shirt = o.shirt || pick(['#ff7a6a', '#4fc6d8', '#ffd24a', '#8fd06a', '#ff9ac6', '#7aa8ff', '#ffffff', '#ffa24a', '#b08aff']), pants = pick(['#d8c49a', '#5a7aa8', '#3a4a6a', '#e8e2d2', '#6a8a5a']);
    const female = o.female ?? r() < 0.5, kid = !!o.kid;
    return C.build({
      name: 'Folk' + seed, r6: true, scale: kid ? 0.66 : 1, headScale: kid ? 1.2 : 1, skin, shoes: '#f2efe8', seed: 120 + seed, expression: o.expression || (r() < 0.6 ? 'smiling' : 'neutral'),
      face: C.faceStyle({ pretty: female ? 'f' : 'm', skin, iris: pick(['#4a3020', '#3a5a6a', '#5a6a3a']), brow: RT.shade(hair, -0.2), blush: female || kid, freckles: kid && r() < 0.5, wrinkles: !!o.old, mustache: o.old && !female ? '#d8d4ce' : undefined, ink: '#1a1110' }),
      clothes: P.genericClothes({ top: 'tee', shirt, vest: RT.shade(shirt, -0.3), pants, shoes: pick(['#f2efe8', '#3a3a44', '#ff6a5a']), skin, belt: '#5a4a3a' }),
      build(rig) {
        const hm = RT.plastic(hair, { roughness: 0.6 });
        const Pc = [H(1.36, 0.36, 1.3, 0, 0.5, -0.02, 0, 0, 0, 0.18), H(1.36, female ? 1.0 : 0.6, 0.3, 0, female ? 0.02 : 0.22, -0.5, 0, 0, 0, 0.12), H(0.13, female ? 0.9 : 0.5, 0.95, 0.68, female ? 0.02 : 0.22, -0.1), H(0.13, female ? 0.9 : 0.5, 0.95, -0.68, female ? 0.02 : 0.22, -0.1)];
        if (female) Pc.push(Ball(0.28, 0, 0.55, -0.5));
        rig.headTop.add(merged(Pc, hm));
        const h = o.hat ?? (r() < 0.3 ? 'sun' : r() < 0.3 ? 'cap' : '');
        if (h === 'sun') { const m = RT.plastic(pick(['#ead494', '#f6f2e6', '#f2c8d8']), { roughness: 0.9 }); const b = RT.mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.07, 24), m); b.position.y = 0.72; rig.headTop.add(b); const cr = RT.mesh(new THREE.CylinderGeometry(0.7, 0.76, 0.46, 18), m); cr.position.y = 0.96; rig.headTop.add(cr); }
        if (h === 'cap') { const m = RT.plastic(pick(['#c0392b', '#2c5e8a', '#f2f2ee', '#3a8a4a']), { roughness: 0.7 }); rig.headTop.add(merged([H(1.42, 0.42, 1.38, 0, 0.72, -0.02, 0, 0, 0, 0.2), H(1.1, 0.08, 0.7, 0, 0.56, 0.9, 0.12, 0, 0, 0.03)], m)); }
      },
    });
  }

  RT.cast = { nara, milo, whale, bram, odell, pike, sleeper, phone, juno, scarecrow, mira, grandma, grandpa, townsfolk, wren, liftBoy, beanie, tilly, mayor, iceLady, summerFolk };
})();
