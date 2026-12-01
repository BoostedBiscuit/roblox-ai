// =====================================================================================
// cinderbrook.js: LAVA HOUR sets (Cinderbrook, a sunny hill town under the volcano Mount Ember) + the lava and effects.
//   const cb = RT.cinder.town(scene)            the town: the main road (along x), the north row with the rooftop route (Nara's
//                                                 house, the shed, the bakery + awning, the alley washing line, the square with
//                                                 the clock tower, fountain, notice board and stage, the east roofs, the café),
//                                                 the school bus, the ice cream truck, the park with THE TRAMPOLINE, the water
//                                                 tower with the siren, Mount Ember. cb.spots, cb.setLava(k, cool, t),
//                                                 cb.setNight(k), cb.setClock(h, m), cb.update(t, { camera, embers })
//   const kit = RT.cinder.kitchen(scene, { at })  a kitchen (scene 6): the dad on the counter, the cat on the fridge, lava floor
//   const tr = RT.cinder.trampoline()             THE TRAMPOLINE (product: round 12 ft, navy pad with GLAMPTURE, black net on 8
//                                                 padded poles, yellow zip, curved silver legs, ladder). tr.setSag(depth, x, z)
//   const fx = RT.cinder.fx(scene)                steam puffs, music notes, siren rings, embers, fireworks, splash
//   RT.cinderProps.walkie(col) · binoculars() · juiceBox() · sign(text) · microphone() · sneaker() · cat()
// World units: an adult avatar is ~2.4 tall. x = east, z = south. The main road runs along x at z −4..4.
// =====================================================================================
(function () {
  'use strict';
  const RT = window.RT, V3 = (x, y, z) => new THREE.Vector3(x, y, z), { clamp, lerp } = RT;
  const M = (x, y, z, rx, ry, rz, sx, sy, sz) => RT.mat4(x, y, z, rx, ry, rz, sx, sy, sz);
  function Batch() {
    const b = {};
    return { add(mat, geo, m) { (b[mat.uuid] = b[mat.uuid] || { mat, items: [] }).items.push({ geo, matrix: m }); },
      build(group, shadows = true) { for (const k in b) { const me = RT.mesh(RT.mergeGeometries(b[k].items), b[k].mat, shadows); group.add(me); } } };
  }
  const textTex = (lines, o = {}) => RT.canvasTexture(o.w || 512, o.h || 128, (g) => {
    const W = o.w || 512, Hh = o.h || 128; g.fillStyle = o.bg || '#2a3a2e'; g.fillRect(0, 0, W, Hh);
    if (o.border !== false) { g.strokeStyle = o.border || '#f2e6c0'; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, Hh - 16); }
    g.fillStyle = o.ink || '#fff6dc'; g.textAlign = 'center';
    lines.forEach((tx, i) => { let px = o.px || 56; const font = (p) => `${o.weight || 900} ${p}px ${o.font || 'Montserrat, "Arial Black", sans-serif'}`; g.font = font(px); const w = g.measureText(tx).width; if (w > W - 50) { px = Math.floor(px * (W - 50) / w); g.font = font(px); }
      g.fillText(tx, W / 2, (Hh / (lines.length + 1)) * (i + 1) + px * 0.36); });
  });

  // ---------- facades: stucco + windows with shutters, tiled every 3 units (UVs are scaled per wall) ----------
  const facadeCache = {};
  function facade(col, o = {}) {
    const key = col + (o.shutter || '') + (o.trim || '');
    if (facadeCache[key]) return facadeCache[key];
    const draw = (lit) => (g) => {
      const r = RT.rng(col.length * 7 + col.charCodeAt(2));
      g.fillStyle = lit ? '#000' : col; g.fillRect(0, 0, 256, 256);
      if (!lit) for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + r() * 0.04})`; g.fillRect(r() * 256, r() * 256, 4 + r() * 18, 2 + r() * 6); }
      const x0 = 82, y0 = 46, w = 92, h = 120;
      if (!lit) {
        if (o.shutter) for (const sx of [x0 - 34, x0 + w + 4]) { g.fillStyle = o.shutter; g.fillRect(sx, y0, 30, h); g.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = y0 + 8; y < y0 + h; y += 12) g.fillRect(sx + 3, y, 24, 3); }
        g.fillStyle = o.trim || '#f6f2ea'; g.fillRect(x0 - 8, y0 - 8, w + 16, h + 16);
        const gr = g.createLinearGradient(x0, y0, x0 + w, y0 + h); gr.addColorStop(0, '#5a7fa8'); gr.addColorStop(0.5, '#2f4a6a'); gr.addColorStop(1, '#3d5f86');
        g.fillStyle = gr; g.fillRect(x0, y0, w, h);
        g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(x0 + 10, y0 + h); g.lineTo(x0 + 50, y0); g.lineTo(x0 + 70, y0); g.lineTo(x0 + 30, y0 + h); g.fill();
        g.fillStyle = o.trim || '#f6f2ea'; g.fillRect(x0 + w / 2 - 3, y0, 6, h); g.fillRect(x0, y0 + h * 0.45, w, 6);
        g.fillRect(x0 - 14, y0 + h + 6, w + 28, 10); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x0 - 14, y0 + h + 16, w + 28, 4);
      } else { g.fillStyle = '#ffc878'; g.fillRect(x0, y0, w, h); g.fillStyle = '#000'; g.fillRect(x0 + w / 2 - 3, y0, 6, h); g.fillRect(x0, y0 + h * 0.45, w, 6); }
    };
    const map = RT.canvasTexture(256, 256, draw(false)), em = RT.canvasTexture(256, 256, draw(true));
    for (const t of [map, em]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.9 });
    return (facadeCache[key] = mat);
  }
  // a wall plane with UVs scaled so the facade tile repeats every 3 units (so it can be batched with any size)
  function wallGeo(w, h) { const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 3, uv.getY(i) * h / 3); return g; }

  // ---------- small props (world units) ----------
  const P = {};
  P.walkie = (col = '#3c9a4a') => { const g = new THREE.Group(); const m = RT.plastic(col, { roughness: 0.5 });
    g.add(RT.mesh(RT.roundedBoxGeometry(0.2, 0.32, 0.09, 0.03, 2), m, false));
    const ant = RT.mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 6), RT.plastic('#1a1a1e'), false); ant.position.set(0.06, 0.25, 0); g.add(ant);
    const grill = RT.mesh(new THREE.BoxGeometry(0.14, 0.1, 0.01), RT.plastic('#1a1a1e'), false); grill.position.set(0, 0.04, 0.046); g.add(grill);
    const led = RT.mesh(new THREE.BoxGeometry(0.03, 0.03, 0.01), new THREE.MeshBasicMaterial({ color: '#ff3b30', toneMapped: false }), false); led.position.set(-0.06, 0.12, 0.047); g.add(led); g.userData.led = led;
    return g; };
  P.binoculars = () => { const g = new THREE.Group(), m = RT.plastic('#1c1c20', { roughness: 0.5 }), lens = RT.plastic('#5a7fa8', { roughness: 0.1, metalness: 0.4 });
    for (const sx of [-1, 1]) { const b = RT.mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.2, 12), m, false); b.rotation.x = Math.PI / 2; b.position.x = sx * 0.07; g.add(b);
      const l = RT.mesh(new THREE.CircleGeometry(0.05, 12), lens, false); l.position.set(sx * 0.07, 0, 0.101); g.add(l); }
    const br = RT.mesh(new THREE.BoxGeometry(0.06, 0.05, 0.08), m, false); g.add(br); return g; };
  P.juiceBox = () => { const g = new THREE.Group(); const t = textTex(['JUICE'], { w: 128, h: 160, bg: '#ff8a2a', ink: '#fff', px: 30, border: false });
    g.add(RT.mesh(new THREE.BoxGeometry(0.16, 0.24, 0.1), [RT.plastic('#ff8a2a'), RT.plastic('#ff8a2a'), RT.plastic('#ffd23a'), RT.plastic('#ff8a2a'), new THREE.MeshStandardMaterial({ map: t }), RT.plastic('#ff8a2a')], false));
    const st = RT.mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), RT.plastic('#f2f0ea'), false); st.position.set(0.04, 0.17, 0); st.rotation.z = -0.3; g.add(st); return g; };
  P.sign = (lines) => { const g = new THREE.Group(); const t = RT.canvasTexture(512, 360, (c) => { c.fillStyle = '#c9a46a'; c.fillRect(0, 0, 512, 360); const r = RT.rng(4); for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(90,60,20,${0.05 + r() * 0.08})`; c.fillRect(r() * 512, r() * 360, 30 + r() * 80, 2); }
      c.fillStyle = '#1a1a22'; c.textAlign = 'center'; const L = lines; L.forEach((tx, i) => { let px = 92; c.font = `900 ${px}px "Comic Sans MS", Montserrat, sans-serif`; const w = c.measureText(tx).width; if (w > 470) { px = Math.floor(px * 470 / w); c.font = `900 ${px}px "Comic Sans MS", Montserrat, sans-serif`; } c.save(); c.translate(256, 360 / (L.length + 1) * (i + 1) + px * 0.35); c.rotate((i % 2 ? 0.02 : -0.03)); c.fillText(tx, 0, 0); c.restore(); }); });
    const board = RT.mesh(new THREE.BoxGeometry(1.3, 0.92, 0.03), [RT.plastic('#b08a52'), RT.plastic('#b08a52'), RT.plastic('#b08a52'), RT.plastic('#b08a52'), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }), RT.plastic('#b08a52')], false); g.add(board); return g; };
  P.microphone = () => { const g = new THREE.Group(); const h = RT.mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.32, 10), RT.plastic('#1a1a1e', { roughness: 0.4 }), false); g.add(h);
    const head = RT.mesh(new THREE.SphereGeometry(0.075, 12, 10), RT.metal('#c8c8cc'), false); head.position.y = 0.2; g.add(head);
    const pts = [V3(0, -0.16, 0), V3(0.02, -0.4, -0.05), V3(-0.05, -0.7, 0.02), V3(0.03, -0.95, -0.04)]; const cord = RT.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.012, 5, false), RT.plastic('#1a1a1e'), false); g.add(cord);
    return g; };
  P.sneaker = () => { const g = new THREE.Group(), wm = RT.plastic('#f4f3ef', { roughness: 0.55 }), sole = RT.plastic('#cfccc4'); const s = RT.STUD;
    const up = RT.mesh(RT.roundedBoxGeometry(1.11 * s, 0.66 * s, 1.12 * s, 0.035, 2), wm); up.position.set(0, 0.36 * s, 0); g.add(up);
    const toe = RT.mesh(RT.roundedBoxGeometry(1.09 * s, 0.32 * s, 0.42 * s, 0.05, 2), wm); toe.position.set(0, 0.17 * s, 0.7 * s); g.add(toe);
    const so = RT.mesh(RT.roundedBoxGeometry(1.15 * s, 0.13 * s, 1.62 * s, 0.02, 2), sole); so.position.set(0, 0.06 * s, 0.19 * s); g.add(so); return g; };
  P.cat = () => { const g = new THREE.Group(), m = RT.plastic('#e8913a', { roughness: 0.8 }), w = RT.plastic('#f6efe2');
    const b = RT.mesh(RT.roundedBoxGeometry(0.42, 0.3, 0.7, 0.1, 2), m); b.position.y = 0.2; g.add(b);
    const h = RT.mesh(RT.roundedBoxGeometry(0.34, 0.3, 0.3, 0.08, 2), m); h.position.set(0, 0.42, 0.36); g.add(h);
    for (const sx of [-1, 1]) { const e = RT.mesh(new THREE.ConeGeometry(0.07, 0.14, 4), m); e.position.set(sx * 0.1, 0.62, 0.36); g.add(e); const ey = RT.mesh(new THREE.BoxGeometry(0.05, 0.07, 0.02), RT.plastic('#1a1a1e'), false); ey.position.set(sx * 0.08, 0.46, 0.515); g.add(ey); }
    const mz = RT.mesh(new THREE.BoxGeometry(0.16, 0.08, 0.04), w, false); mz.position.set(0, 0.36, 0.52); g.add(mz);
    const tail = RT.mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.6, 6), m); tail.position.set(0, 0.42, -0.42); tail.rotation.x = -0.6; g.add(tail); g.userData.tail = tail;
    for (const [x, z] of [[-0.13, 0.24], [0.13, 0.24], [-0.13, -0.24], [0.13, -0.24]]) { const l = RT.mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), w); l.position.set(x, 0.05, z); g.add(l); }
    return g; };
  P.stick = () => { const g = new THREE.Group(); const s2 = RT.mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.6, 6), RT.plastic('#7a5232'), false); s2.position.y = 0.8; g.add(s2); return g; };
  P.ball = () => { const t = RT.canvasTexture(256, 128, (g) => { const c = ['#ff4a4a', '#ffffff', '#3aa0ff', '#ffffff', '#ffd23a', '#ffffff']; for (let k = 0; k < 6; k++) { g.fillStyle = c[k]; g.fillRect(k * 43, 0, 43, 128); } });
    return RT.mesh(new THREE.SphereGeometry(0.45, 20, 14), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 })); };
  P.basket = () => { const g = new THREE.Group(); const m = RT.plastic('#b0844a', { roughness: 0.9 }); g.add(RT.mesh(new THREE.BoxGeometry(0.5, 0.3, 0.34), m, false));
    const h = RT.mesh(new THREE.TorusGeometry(0.18, 0.025, 6, 12, Math.PI), m, false); h.position.y = 0.15; g.add(h); const cl = RT.mesh(new THREE.BoxGeometry(0.52, 0.04, 0.36), RT.plastic('#e85a5a'), false); cl.position.y = 0.16; g.add(cl); return g; };
  P.ladder = (len = 6.4) => { const g = new THREE.Group(), m = RT.metal('#c9ccd2'); for (const x of [-0.3, 0.3]) { const r2 = RT.mesh(new THREE.BoxGeometry(0.07, len, 0.07), m); r2.position.set(x, len / 2, 0); g.add(r2); }
    for (let y = 0.3; y < len; y += 0.42) { const r2 = RT.mesh(new THREE.BoxGeometry(0.6, 0.05, 0.05), m, false); r2.position.set(0, y, 0); g.add(r2); } return g; };
  P.blanket = () => { const t = RT.canvasTexture(64, 64, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e84a4a' : '#ffffff'; g.fillRect(x * 8, y * 8, 8, 8); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; };
  RT.cinderProps = P;

  // ---------- THE LAVA (a world-space shader: cracks first, then the molten flow spreads out of them) ----------
  const LAVA_VS = `varying vec3 vW;
#include <fog_pars_vertex>
void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;
  const LAVA_FS = `uniform float uTime; uniform float uK; uniform float uCool; uniform float uScale; uniform float uGlow; varying vec3 vW;
#include <fog_pars_fragment>
vec2 h2(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
float h1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float nz(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f); return mix(mix(h1(i),h1(i+vec2(1.,0.)),u.x), mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),u.x), u.y); }
float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*nz(p); p*=2.03; a*=0.5; } return s; }
vec3 vor(vec2 x){ vec2 n=floor(x), f=fract(x), mg=vec2(0.), mr=vec2(0.); float md=8.0;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 o=h2(n+g); vec2 r=g+o-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } }
  float ed=8.0;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(float(i),float(j)); vec2 o=h2(n+g); vec2 r=g+o-f; if(dot(mr-r,mr-r)>0.00001) ed=min(ed, dot(0.5*(mr+r), normalize(r-mr))); }
  return vec3(sqrt(md), ed, h1(n+mg)); }
void main(){
  float k = clamp(uK, 0.0, 1.0); if (k < 0.001) discard;
  vec2 p = vW.xz * uScale;
  vec2 q = p + vec2(fbm(p*0.7 + uTime*0.05), fbm(p*0.7 - uTime*0.04))*0.55;
  vec3 v = vor(q); float edge = v.y;
  float wid = k < 0.5 ? mix(0.0, 0.05, k/0.5) : mix(0.05, 0.8, smoothstep(0.5, 1.0, k));
  wid += (fbm(p*1.7) - 0.5) * 0.08 * step(0.5, k);
  wid *= 1.0 - smoothstep(0.0, 0.85, uCool);
  float cover = 1.0 - smoothstep(wid - 0.02, wid + 0.004, edge);
  if (cover < 0.004) discard;
  float flow = fbm(q*2.2 + vec2(uTime*0.22, -uTime*0.15));
  float crust = smoothstep(0.56, 0.74, fbm(q*1.25 - uTime*0.02)) * smoothstep(0.09, 0.3, edge);
  vec3 deep = vec3(0.62,0.07,0.0), hot = vec3(1.0,0.42,0.03), whiteH = vec3(1.0,0.86,0.32);
  vec3 col = mix(deep, hot, smoothstep(0.22, 0.72, flow));
  col = mix(col, whiteH, clamp(smoothstep(0.07, 0.0, edge)*0.75 + smoothstep(0.72, 0.9, flow)*0.45, 0.0, 1.0));
  col = mix(col, vec3(0.13,0.045,0.03), crust*0.82);
  float ph = fract(uTime*(0.35 + v.z*0.5) + v.z*7.0);
  col += whiteH * smoothstep(0.035, 0.0, abs(v.x - ph*0.32)) * step(0.7, v.z) * (1.0 - ph) * 1.3;
  col = mix(whiteH*1.15, col, smoothstep(0.32, 0.62, k));
  col = mix(col, vec3(0.17,0.11,0.09), smoothstep(0.0, 0.55, uCool));
  gl_FragColor = vec4(col * uGlow, cover * (1.0 - smoothstep(0.7, 1.0, uCool)));
#include <fog_fragment>
}`;
  function lavaMaterial(o = {}) {
    return new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uK: { value: 0 }, uCool: { value: 0 }, uScale: { value: o.scale || 0.2 }, uGlow: { value: o.glow || 1.25 } }]),
      vertexShader: LAVA_VS, fragmentShader: LAVA_FS, transparent: true, depthWrite: false, fog: true });
  }

  // ---------- THE TRAMPOLINE (the user's product: round 12 ft, navy pad with GLAMPTURE, black net, 8 padded poles, yellow zip, silver U-legs, ladder) ----------
  function trampoline(o = {}) {
    const G = new THREE.Group();
    const R = 2.45, RM = 2.02, Y = 1.18;                         // outer pad radius, mat radius, frame top height
    const steel = RT.metal('#c9ccd2', { roughness: 0.3 }), black = RT.plastic('#141416', { roughness: 0.6 }), foam = RT.plastic('#1b1b1e', { roughness: 0.85 });
    // the pad: a lathe profile (top surface → rounded edge → skirt), navy with GLAMPTURE four times around (on the top and on the skirt)
    const prof = []; for (let i = 0; i <= 6; i++) prof.push(new THREE.Vector2(RM + (R - 0.08 - RM) * (i / 6), Y + 0.14));
    for (let i = 1; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; prof.push(new THREE.Vector2(R - 0.08 + Math.sin(a) * 0.08, Y + 0.06 + Math.cos(a) * 0.08)); }
    for (let i = 1; i <= 5; i++) prof.push(new THREE.Vector2(R, Y + 0.06 - 0.3 * (i / 5)));
    const padGeo = new THREE.LatheGeometry(prof, 96);
    const padTex = RT.canvasTexture(2048, 256, (g) => { g.fillStyle = '#1f2f6e'; g.fillRect(0, 0, 2048, 256);
      g.fillStyle = 'rgba(255,255,255,0.06)'; for (let x = 0; x < 2048; x += 64) g.fillRect(x, 0, 3, 256);
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let k = 0; k <= 4; k++) { const cx = k * 512; g.font = '900 50px Montserrat, "Arial Black", sans-serif'; g.fillText('GLAMPTURE', cx, 52); g.font = '900 68px Montserrat, "Arial Black", sans-serif'; g.fillText('GLAMPTURE', cx, 190); } });   // one word centred on +z (over the ladder), then every 90°
    padTex.wrapS = THREE.RepeatWrapping; padTex.anisotropy = 8; padTex.flipY = false;   // canvas top = the inner edge of the pad, so the text is upright on the top and on the skirt
    // lathe UVs: u around (0..1), v along the profile (0 = inner edge of the top, 1 = bottom of the skirt): text rows at the top (v≈0.2) and the skirt (v≈0.75)
    const pad = RT.mesh(padGeo, new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.55, side: THREE.DoubleSide })); G.add(pad);
    // the jumping mat (black, sags where someone lands) on a ring of springs hidden under the pad
    const matGeo = new THREE.RingGeometry(0.001, RM + 0.02, 64, 14); matGeo.rotateX(-Math.PI / 2);
    const base = Float32Array.from(matGeo.attributes.position.array);
    const mat = RT.mesh(matGeo, RT.plastic('#0d0d10', { roughness: 0.95 })); mat.position.y = Y + 0.1; G.add(mat);
    const matLines = RT.mesh(new THREE.RingGeometry(RM - 0.06, RM - 0.02, 64), new THREE.MeshBasicMaterial({ color: '#3a3a42' }), false); matLines.rotation.x = -Math.PI / 2; matLines.position.y = Y + 0.106; G.add(matLines);
    // frame ring + 4 curved U-legs (W-legs) + the ladder
    const ring = RT.mesh(new THREE.TorusGeometry(R - 0.12, 0.045, 8, 64), steel); ring.rotation.x = Math.PI / 2; ring.position.y = Y - 0.08; G.add(ring);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, rr = R - 0.12, pt = (aa, y, rad = rr) => V3(Math.sin(aa) * rad, y, Math.cos(aa) * rad);
      const curve = new THREE.CatmullRomCurve3([pt(a - 0.3, Y - 0.08), pt(a - 0.27, Y - 0.5, rr + 0.06), pt(a - 0.2, 0.25, rr + 0.18), pt(a, 0.05, rr + 0.22), pt(a + 0.2, 0.25, rr + 0.18), pt(a + 0.27, Y - 0.5, rr + 0.06), pt(a + 0.3, Y - 0.08)]);
      G.add(RT.mesh(new THREE.TubeGeometry(curve, 40, 0.045, 8, false), steel)); }
    // net: open cylinder of black mesh from the mat edge up, top band, 8 straight padded poles outside, a yellow zip facing +z (the ladder side)
    const netTex = RT.canvasTexture(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = 'rgba(12,12,14,0.95)'; g.lineWidth = 2.2; for (let k = -256; k < 512; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k, 256); g.lineTo(k + 256, 0); g.stroke(); } });
    netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping; netTex.repeat.set(26, 4);
    const NH = 2.35, netR = RM + 0.06;
    const net = new THREE.Mesh(new THREE.CylinderGeometry(netR, netR, NH, 64, 1, true), new THREE.MeshStandardMaterial({ map: netTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.9, color: '#ffffff', depthWrite: true }));
    net.position.y = Y + 0.14 + NH / 2; G.add(net);   // the net counts in the clipping check (arms must never go through it)
    const topBand = RT.mesh(new THREE.TorusGeometry(netR, 0.035, 6, 64), black, false); topBand.rotation.x = Math.PI / 2; topBand.position.y = Y + 0.14 + NH; G.add(topBand);
    const poleR = R - 0.06;
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; const x = Math.sin(a) * poleR, z = Math.cos(a) * poleR;
      const p = RT.mesh(new THREE.CylinderGeometry(0.075, 0.075, NH + 0.25, 10), foam); p.position.set(x, Y + 0.14 + (NH + 0.25) / 2 - 0.12, z); G.add(p);
      const cap = RT.mesh(new THREE.SphereGeometry(0.08, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), black, false); cap.position.set(x, Y + 0.14 + NH + 0.13, z); G.add(cap);
      const leg = RT.mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), steel); leg.position.set(x, Y - 0.2, z); G.add(leg); }
    const zip = RT.mesh(new THREE.BoxGeometry(0.05, NH * 0.82, 0.02), RT.plastic('#f2c81a', { roughness: 0.5 }), false); zip.position.set(0, Y + 0.14 + NH * 0.45, netR + 0.015); G.add(zip);
    const zt = RT.mesh(new THREE.BoxGeometry(0.06, 0.12, 0.04), RT.plastic('#d8b010'), false); zt.position.set(0, Y + 0.14 + NH * 0.86, netR + 0.03); G.add(zt);
    const lad = new THREE.Group(); lad.position.set(0, 0, R + 0.28); lad.rotation.x = 0.12; G.add(lad);
    for (const sx of [-0.32, 0.32]) { const rl = RT.mesh(new THREE.CylinderGeometry(0.035, 0.035, Y + 0.1, 8), steel); rl.position.set(sx, (Y + 0.1) / 2, 0); lad.add(rl); }
    for (let k = 1; k <= 3; k++) { const rg = RT.mesh(new THREE.BoxGeometry(0.66, 0.04, 0.16), steel); rg.position.set(0, k * (Y / 3.4), 0.02); lad.add(rg); }
    G.userData.Y = Y + 0.1; G.userData.R = R; G.userData.RM = RM; G.userData.net = net;
    let sagKey = '';
    return { group: G, matY: Y + 0.1, R, RM, netR, netH: NH,
      // depth: how far the mat is pushed down; (x, z): where, in the trampoline's local frame
      setSag(depth = 0, x = 0, z = 0) {
        const key = depth.toFixed(3) + x.toFixed(2) + z.toFixed(2); if (key === sagKey) return; sagKey = key;
        const pos = matGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) { const bx = base[i * 3], bz = base[i * 3 + 2], rr = Math.hypot(bx, bz) / RM, dd = Math.hypot(bx - x, bz - z);
          const fall = Math.max(0, 1 - rr * rr) * Math.exp(-(dd * dd) / 2.2); pos.setY(i, -depth * fall); }
        pos.needsUpdate = true; matGeo.computeVertexNormals();
      } };
  }

  // ---------- the town ----------
  function town(scene, o = {}) {
    const G = new THREE.Group(); scene.add(G); const r = RT.rng(o.seed || 71);
    const B = new Batch(), spots = {};
    // ground: grass everywhere, the main road (asphalt with a dashed yellow centre line), sidewalks, side streets, the square's paving
    const grassT = RT.canvasTexture(256, 256, (g) => { g.fillStyle = '#7ab04a'; g.fillRect(0, 0, 256, 256); const rr = RT.rng(3); for (let k = 0; k < 900; k++) { g.fillStyle = rr() < 0.5 ? 'rgba(40,90,20,0.18)' : 'rgba(200,230,120,0.16)'; g.fillRect(rr() * 256, rr() * 256, 2, 4); } });
    grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(160, 160);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: grassT, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; G.add(ground);
    const roadT = RT.canvasTexture(512, 128, (g) => { g.fillStyle = '#56585e'; g.fillRect(0, 0, 512, 128); const rr = RT.rng(5); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${rr() < 0.5 ? '0,0,0' : '255,255,255'},0.06)`; g.fillRect(rr() * 512, rr() * 128, 3, 2); }
      g.fillStyle = '#f2c21a'; for (let x = 0; x < 512; x += 128) g.fillRect(x + 10, 60, 70, 8); g.fillStyle = '#e8e8e0'; g.fillRect(0, 6, 512, 5); g.fillRect(0, 117, 512, 5); });
    roadT.wrapS = THREE.RepeatWrapping; roadT.repeat.set(36, 1); roadT.anisotropy = 8;
    const road = new THREE.Mesh(new THREE.PlaneGeometry(320, 8), new THREE.MeshStandardMaterial({ map: roadT, roughness: 0.85 })); road.rotation.x = -Math.PI / 2; road.position.set(10, 0.01, 0); road.receiveShadow = true; G.add(road);
    const swM = new THREE.MeshStandardMaterial({ color: '#d9d4ca', roughness: 0.9 }), curbM = RT.plastic('#bdb8ae');
    for (const z of [-5, 5]) { const sw = RT.mesh(new THREE.BoxGeometry(320, 0.12, 2), swM); sw.position.set(10, 0.06, z); sw.receiveShadow = true; G.add(sw); }
    const asph = new THREE.MeshStandardMaterial({ color: '#5a5c62', roughness: 0.9 });
    for (const [x, z, w, d] of [[-21, -24, 6, 36], [-70, -30, 6, 48], [76, -30, 6, 48], [-40, 28, 6, 44]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), asph); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.008, z); s.receiveShadow = true; G.add(s); }
    const pavT = RT.canvasTexture(256, 256, (g) => { g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(90,70,50,0.35)'; g.lineWidth = 2; for (let y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 32) % 2 ? 16 : 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } });
    pavT.wrapS = pavT.wrapT = THREE.RepeatWrapping; pavT.repeat.set(8, 9);
    const SQ = { x0: -10, x1: 14, z0: -32, z1: -6 };
    const pav = new THREE.Mesh(new THREE.PlaneGeometry(SQ.x1 - SQ.x0, SQ.z1 - SQ.z0), new THREE.MeshStandardMaterial({ map: pavT, roughness: 0.9 })); pav.rotation.x = -Math.PI / 2; pav.position.set((SQ.x0 + SQ.x1) / 2, 0.012, (SQ.z0 + SQ.z1) / 2); pav.receiveShadow = true; G.add(pav);

    // flat-roofed houses: front edge fz, front faces +z (dir 1, north side) or −z (dir −1, south side); parapet + roof + door + window boxes
    const roofMs = ['#a8988a', '#b8735a', '#8e959c', '#c08a62', '#9a8a7c', '#7d8a94'].map((c) => RT.plastic(c, { roughness: 0.95 })), parM = RT.plastic('#f4efe6', { roughness: 0.8 });
    const doorCols = ['#3a6a8a', '#8a3a3a', '#2f6a4a', '#6a4a8a', '#c86a2a', '#2a4a6a'], matCache = {}, pm = (c, o3) => (matCache[c] = matCache[c] || RT.plastic(c, o3 || { roughness: 0.6 }));
    const flowerCols = ['#ff5a7a', '#ffd23a', '#ff8ac0', '#f2f2f2'];
    const houses = {};
    function house(name, x, fz, w, d, h, col, o2 = {}) {
      const dir = o2.dir || 1, zc = fz - dir * d / 2, fm = facade(col, { shutter: o2.shutter, trim: o2.trim });
      B.add(fm, wallGeo(w, h), M(x, h / 2, fz, 0, dir > 0 ? 0 : Math.PI, 0));
      B.add(fm, wallGeo(w, h), M(x, h / 2, fz - dir * d, 0, dir > 0 ? Math.PI : 0, 0));
      B.add(fm, wallGeo(d, h), M(x + w / 2, h / 2, zc, 0, Math.PI / 2, 0)); B.add(fm, wallGeo(d, h), M(x - w / 2, h / 2, zc, 0, -Math.PI / 2, 0));
      B.add(o2.roofM || roofMs[Math.floor(r() * roofMs.length)], new THREE.BoxGeometry(w, 0.12, d), M(x, h + 0.06, zc));
      if (o2.parapet !== false) { const ph = o2.parapetH || 0.5, t = 0.22;
        B.add(parM, new THREE.BoxGeometry(w + 0.1, ph, t), M(x, h + ph / 2, fz - dir * t / 2)); B.add(parM, new THREE.BoxGeometry(w + 0.1, ph, t), M(x, h + ph / 2, fz - dir * (d - t / 2)));
        B.add(parM, new THREE.BoxGeometry(t, ph, d), M(x + w / 2 - t / 2, h + ph / 2, zc)); B.add(parM, new THREE.BoxGeometry(t, ph, d), M(x - w / 2 + t / 2, h + ph / 2, zc)); }
      if (o2.door !== false) { const dx = x - w / 2 + 1.5; B.add(pm(o2.doorCol || doorCols[Math.floor(r() * doorCols.length)]), new THREE.BoxGeometry(1.15, 2.3, 0.14), M(dx, 1.15, fz + dir * 0.05));
        B.add(parM, new THREE.BoxGeometry(1.5, 0.14, 0.4), M(dx, 2.45, fz + dir * 0.18)); }
      if (o2.box && h > 4.5) for (let bx = x - w / 2 + 4.5; bx < x + w / 2 - 1; bx += 3) { B.add(pm('#7a5a3a'), new THREE.BoxGeometry(1.4, 0.3, 0.4), M(bx, 4.32, fz + dir * 0.28));
        for (let k = 0; k < 4; k++) B.add(pm(flowerCols[k]), new THREE.SphereGeometry(0.16, 6, 4), M(bx - 0.5 + k * 0.33, 4.55, fz + dir * 0.3)); }
      const hh = { x, fz, w, d, h, dir, zc, roof: V3(x, h + 0.12, zc), x0: x - w / 2, x1: x + w / 2, z0: Math.min(fz, fz - dir * d), z1: Math.max(fz, fz - dir * d) };
      if (name) houses[name] = hh; return hh;
    }
    // the north row along the main road (fronts at z = −6) = the rooftop route
    house('nara', -52, -6, 9, 9, 6.2, '#ee8f6e', { shutter: '#3a6a8a', doorCol: '#2a4a6a', box: true, roofM: roofMs[0] });
    house('bakery', -37, -6, 9, 9, 5.0, '#f2cf6a', { trim: '#fff8e8', doorCol: '#8a3a3a' });
    house('next', -27.5, -6, 7, 10, 6.0, '#f4f1ea', { shutter: '#2f7a9a', box: true });
    house('h6', -14.5, -6, 7, 10, 5.6, '#9ed8c0', { shutter: '#f4f1ea' });
    house('h7', 19, -6, 10, 14, 6.4, '#f4f1ea', { shutter: '#3a8ac8', box: true });
    house('h8', 30, -6, 8, 10, 5.2, '#f6a88a', { shutter: '#f4f1ea' });
    house('cafe', 47, -6, 8, 8, 3.6, '#7cc6dc', { trim: '#ffffff', doorCol: '#f4f1ea' });
    house('h10', 57, -6, 9, 10, 6.0, '#f2cf6a', { shutter: '#c86a2a', box: true });
    house('h11', 67, -6, 8, 9, 5.2, '#e8a0b8', { shutter: '#ffffff' });
    for (let x = -66, k = 0; x > -130; x -= 9.5, k++) house(null, x, -6, 8.5, 9, 5 + r() * 1.6, ['#f2cf6a', '#9ed8c0', '#f4f1ea', '#ee8f6e', '#a8c8f0', '#e8a0b8'][k % 6], { shutter: k % 2 ? '#3a6a8a' : null, box: k % 3 === 0 });
    for (let x = 81, k = 0; x < 150; x += 9.5, k++) house(null, x, -6, 8.5, 9, 5 + r() * 1.6, ['#a8c8f0', '#f4f1ea', '#f2cf6a', '#ee8f6e', '#9ed8c0'][k % 5], { shutter: k % 2 ? '#2f7a9a' : null, box: k % 2 === 0 });
    // the square's north side + behind (second and third rows) and the south row with front yards and picket fences
    house(null, 2, -32, 10, 8, 6.0, '#f6e6c8', { dir: 1, door: false }); house(null, -6, -32, 6, 8, 5.4, '#ee8f6e', { door: false }); house(null, 11, -32, 6, 8, 5.4, '#9ed8c0', { door: false });
    for (let row = 0; row < 3; row++) for (let x = -128 + row * 4; x < 150; x += 9 + r() * 3) { const fz = -38 - row * 16; if (x > -14 && x < 18 && row === 0) continue; if (Math.abs(x + 21) < 3 || Math.abs(x + 70) < 4 || Math.abs(x - 76) < 4) continue;
      house(null, x, fz, 7 + r() * 2, 8, 4.4 + r() * 2.4, ['#f2cf6a', '#9ed8c0', '#f4f1ea', '#ee8f6e', '#a8c8f0', '#e8a0b8', '#f6a88a'][Math.floor(r() * 7)], { shutter: r() < 0.4 ? '#3a6a8a' : null, door: row === 0, parapet: r() < 0.6 }); }
    const fenceM = RT.plastic('#fbf8f2', { roughness: 0.8 });
    for (let x = -128; x < 32; x += 10) { if (Math.abs(x + 40) < 4) continue; house(null, x, 12, 8, 9, 4.6 + r() * 1.8, ['#f4f1ea', '#a8c8f0', '#f2cf6a', '#ee8f6e', '#9ed8c0', '#e8a0b8'][Math.floor(r() * 6)], { dir: -1, shutter: r() < 0.5 ? '#2f6a4a' : null, box: r() < 0.4 });
      for (let fx2 = x - 4.6; fx2 < x + 4.6; fx2 += 0.42) { if (Math.abs(fx2 - (x - 2.5)) < 0.7) continue; B.add(fenceM, new THREE.BoxGeometry(0.12, 1.0, 0.06), M(fx2, 0.5, 6.6)); }
      B.add(fenceM, new THREE.BoxGeometry(9.2, 0.1, 0.08), M(x, 0.75, 6.62)); B.add(fenceM, new THREE.BoxGeometry(9.2, 0.1, 0.08), M(x, 0.35, 6.62)); }
    spots.FENCE = V3(-10, 1.05, 6.6); spots.fenceTop = 1.05;
    for (let row = 1; row < 3; row++) for (let x = -126 + row * 5; x < 150; x += 10 + r() * 3) if (x < 28 || x > 104) house(null, x, 12 + row * 15, 7.5, 8, 4.4 + r() * 2.2, ['#f4f1ea', '#a8c8f0', '#f2cf6a', '#ee8f6e', '#9ed8c0'][Math.floor(r() * 5)], { dir: -1, door: false, parapet: r() < 0.5 });

    // Nara's roof deck: three deck chairs facing the park (south-east), a cooler, a sun umbrella
    const NR = houses.nara; const deckM = RT.plastic('#ffffff', { roughness: 0.6 }), deckCloth = RT.plastic('#3aa0c8', { roughness: 0.9 });
    const chairs = [];
    for (let k = 0; k < 3; k++) { const c = new THREE.Group(); c.position.set(NR.x - 1.2 + (k === 1 ? 0.25 : 0), NR.h + 0.12, NR.zc - 2.0 + k * 2.0); c.rotation.y = Math.PI / 2; G.add(c);   // facing east, over the town to the park
      const seat = RT.mesh(new THREE.BoxGeometry(0.95, 0.08, 1.1), deckCloth); seat.position.set(0, 0.45, 0); c.add(seat);
      const back = RT.mesh(new THREE.BoxGeometry(0.95, 1.0, 0.08), deckCloth); back.position.set(0, 0.85, -0.6); back.rotation.x = -0.35; c.add(back);
      for (const [lx, lz] of [[-0.45, 0.5], [0.45, 0.5], [-0.45, -0.5], [0.45, -0.5]]) { const l = RT.mesh(new THREE.BoxGeometry(0.06, 0.45, 0.06), deckM); l.position.set(lx, 0.22, lz); c.add(l); }
      chairs.push({ group: c, seat: c.position.clone().add(V3(0, 0.49, 0)), yaw: Math.PI / 2 }); }
    const cooler = RT.mesh(RT.roundedBoxGeometry(0.9, 0.6, 0.6, 0.08, 2), RT.plastic('#e83a3a', { roughness: 0.5 })); cooler.position.set(NR.x + 0.2, NR.h + 0.42, NR.zc + 1.0); G.add(cooler);
    const clid = RT.mesh(RT.roundedBoxGeometry(0.94, 0.14, 0.64, 0.06, 2), RT.plastic('#f4f1ea')); clid.position.set(NR.x + 0.2, NR.h + 0.76, NR.zc + 1.0); G.add(clid);
    const umb = new THREE.Group(); umb.position.set(NR.x - 3.0, NR.h + 0.12, NR.zc - 0.6); G.add(umb);
    umb.add(RT.mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), deckM).translateY(1.3));
    const canT = RT.canvasTexture(256, 32, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#ff6a4a'; g.fillRect(k * 32, 0, 32, 32); } });
    const can = RT.mesh(new THREE.ConeGeometry(1.7, 0.6, 16, 1, true), new THREE.MeshStandardMaterial({ map: canT, roughness: 0.9, side: THREE.DoubleSide })); can.position.y = 2.7; umb.add(can);
    spots.NARA = { roof: NR.roof.clone(), chairs, cooler: cooler.position.clone(), edgeE: V3(NR.x1 - 0.35, NR.h + 0.12, NR.zc + 1.6), edgeFront: V3(NR.x - 1, NR.h + 0.12, NR.fz - 0.5), parapetTop: NR.h + 0.62 };

    // the neighbour's shed (in the yard between Nara's house and the bakery)
    const shed = { x: -45.2, z: -7.7, w: 3.0, d: 3.2, h: 2.6 };
    B.add(RT.plastic('#8a5a3a', { roughness: 0.9 }), new THREE.BoxGeometry(shed.w, shed.h, shed.d), M(shed.x, shed.h / 2, shed.z));
    B.add(RT.plastic('#5a6a4a', { roughness: 0.9 }), new THREE.BoxGeometry(shed.w + 0.4, 0.14, shed.d + 0.4), M(shed.x, shed.h + 0.07, shed.z));
    B.add(RT.plastic('#3a2a1a'), new THREE.BoxGeometry(1.0, 1.9, 0.06), M(shed.x, 0.95, shed.z + shed.d / 2 + 0.03));
    spots.SHED = V3(shed.x, shed.h + 0.14, shed.z);
    for (let z = -6.2; z > -15; z -= 0.42) { B.add(fenceM, new THREE.BoxGeometry(0.06, 1.0, 0.12), M(-47.3, 0.5, z)); }
    // the bakery: sign + striped awning over the sidewalk (sags when someone lands on it)
    const BK = houses.bakery;
    const bs = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.1), new THREE.MeshStandardMaterial({ map: textTex(['BAKERY'], { w: 512, h: 110, bg: '#8a3a3a', ink: '#fff2c8', px: 64 }), roughness: 0.6 })); bs.position.set(BK.x, 4.25, BK.fz + 0.08); G.add(bs);
    const awT = RT.canvasTexture(256, 64, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#d8343a'; g.fillRect(k * 32, 0, 32, 64); } }); awT.wrapS = THREE.RepeatWrapping; awT.repeat.set(3, 1);
    const awGeo = new THREE.PlaneGeometry(8, 1.9, 10, 4); const awBase = Float32Array.from(awGeo.attributes.position.array);
    const awning = new THREE.Mesh(awGeo, new THREE.MeshStandardMaterial({ map: awT, roughness: 0.9, side: THREE.DoubleSide })); awning.castShadow = true; awning.receiveShadow = true;
    awning.position.set(BK.x, 3.05, BK.fz + 0.85); awning.rotation.x = -Math.PI / 2 + 0.38; G.add(awning);
    const valT = RT.canvasTexture(256, 32, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#d8343a'; g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 32, 0); g.lineTo(k * 32 + 16, 32); g.fill(); } }); valT.wrapS = THREE.RepeatWrapping; valT.repeat.set(3, 1);
    const val = new THREE.Mesh(new THREE.PlaneGeometry(8, 0.35), new THREE.MeshStandardMaterial({ map: valT, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); val.position.set(BK.x, 2.55, BK.fz + 1.7); G.add(val);
    const awTop = (u = 0.5) => V3(BK.x, lerp(3.4, 2.72, u), BK.fz + lerp(0.1, 1.6, u));
    spots.AWNING = awTop(0.55);
    function setAwning(sag = 0, ux = 0) { const pos = awGeo.attributes.position; for (let i = 0; i < pos.count; i++) { const bx = awBase[i * 3], by = awBase[i * 3 + 1]; const fx2 = Math.exp(-((bx - ux) ** 2) / 4), fy = 1 - (by / 0.95) ** 2; pos.setZ(i, -sag * fx2 * Math.max(0, fy)); } pos.needsUpdate = true; awGeo.computeVertexNormals(); }

    // the school bus, stopped on the main road (north lane) in front of "next"
    const bus = new THREE.Group(); bus.position.set(-27.5, 0, -1.8); G.add(bus);
    { const y = RT.plastic('#f6c21a', { roughness: 0.45 }), blk = RT.plastic('#1a1a1e', { roughness: 0.6 }), gl = new THREE.MeshStandardMaterial({ color: '#2a3a4a', roughness: 0.1, metalness: 0.3 });
      const body = RT.mesh(RT.roundedBoxGeometry(11, 2.4, 2.7, 0.22, 2), y); body.position.set(0, 1.75, 0); bus.add(body);
      const hood = RT.mesh(RT.roundedBoxGeometry(1.6, 1.3, 2.6, 0.18, 2), y); hood.position.set(6.1, 1.15, 0); bus.add(hood);
      for (const s of [-1, 1]) { const st = RT.mesh(new THREE.BoxGeometry(11.02, 0.1, 2.72), blk); st.position.set(0, 1.25 + (s > 0 ? 0.25 : 0), 0); bus.add(st);
        for (let k = 0; k < 7; k++) { const w2 = RT.mesh(new THREE.BoxGeometry(1.15, 0.85, 0.06), gl); w2.position.set(-4.4 + k * 1.4, 2.35, s * 1.36); bus.add(w2); } }
      const ws = RT.mesh(new THREE.BoxGeometry(0.06, 0.9, 2.3), gl); ws.position.set(5.52, 2.35, 0); bus.add(ws);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.42), new THREE.MeshBasicMaterial({ map: textTex(['SCHOOL BUS'], { w: 512, h: 52, bg: '#f6c21a', ink: '#1a1a1e', px: 40, border: false }) })); sg.position.set(-1.5, 2.98, -1.37); sg.rotation.y = Math.PI; bus.add(sg);
      const sg2 = sg.clone(); sg2.position.set(-1.5, 2.98, 1.37); sg2.rotation.y = 0; bus.add(sg2);
      for (const [x, z] of [[-3.6, 1.25], [-3.6, -1.25], [4.4, 1.25], [4.4, -1.25]]) { const wh = RT.mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.36, 14), blk); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.55, z); bus.add(wh); }
      const roofTop = RT.mesh(new THREE.BoxGeometry(10.4, 0.06, 2.3), RT.plastic('#f2f0e6')); roofTop.position.set(0, 2.98, 0); bus.add(roofTop); }
    spots.BUS = V3(-27.5, 3.01, -1.8); spots.busWindows = (k, side = 1) => V3(-27.5 - 4.4 + k * 1.4, 1.4, -1.8 + side * 0.9);

    // the alley washing line (between "next" and h6, across x −23 … −19 at z −12, y 5.0), shirts and socks pegged on it
    const WL = { a: V3(-24, 5.0, -12.5), b: V3(-18, 5.0, -12.5) };
    { const line = RT.mesh(new THREE.CylinderGeometry(0.025, 0.025, 6, 4), RT.plastic('#f2f2ee'), false); line.rotation.z = Math.PI / 2; line.position.set(-21, 4.95, -12.5); G.add(line);
      const cl = ['#ff7a6a', '#4fc6d8', '#ffd24a', '#ffffff', '#8fd06a'];
      [-23.75, -23.3, -18.7, -18.25].forEach((x, k) => { const sh = RT.mesh(new THREE.BoxGeometry(k % 2 ? 0.3 : 0.42, k % 2 ? 0.42 : 0.6, 0.03), RT.plastic(cl[k]), false); sh.position.set(x, 4.95 - (k % 2 ? 0.22 : 0.31), -12.5); G.add(sh); }); }   // clothes only at the two ends (they cross in the middle)
    spots.WASH = WL;

    // THE SQUARE: clock tower (north side), fountain, notice board with the mayor's poster, the little stage with the plaque
    const TW = V3(2, 0, -27.5); const stoneM = RT.plastic('#d8cbb2', { roughness: 0.95 }), stoneD = RT.plastic('#b8a888', { roughness: 0.95 });
    B.add(stoneM, new THREE.BoxGeometry(4.4, 12.2, 4.4), M(TW.x, 6.1, TW.z)); B.add(stoneD, new THREE.BoxGeometry(4.8, 0.4, 4.8), M(TW.x, 0.2, TW.z));
    B.add(stoneD, new THREE.BoxGeometry(4.9, 0.4, 4.9), M(TW.x, 12.2, TW.z)); B.add(stoneM, new THREE.BoxGeometry(4.0, 3.0, 4.0), M(TW.x, 13.9, TW.z));
    B.add(stoneD, new THREE.BoxGeometry(4.9, 0.35, 4.9), M(TW.x, 15.55, TW.z));
    for (const [w, d, x, z] of [[4.9, 0.25, 0, 2.33], [4.9, 0.25, 0, -2.33], [0.25, 4.9, 2.33, 0], [0.25, 4.9, -2.33, 0]]) B.add(stoneM, new THREE.BoxGeometry(w, 0.7, d), M(TW.x + x, 16.07, TW.z + z));   // the platform's low wall
    const clockCanvas = RT.canvas(256, 256), clockTex = new THREE.CanvasTexture(clockCanvas);
    function setClock(hh, mm) { const g = clockCanvas.getContext('2d'); g.fillStyle = '#fbf6e8'; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a2420'; g.stroke();
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.lineWidth = k % 3 ? 4 : 9; g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * 116, 128 - Math.cos(a) * 116); g.stroke(); }
      const ah = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, am = mm / 60 * Math.PI * 2; g.lineCap = 'round';
      g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ah) * 60, 128 - Math.cos(ah) * 60); g.stroke();
      g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(am) * 96, 128 - Math.cos(am) * 96); g.stroke();
      g.fillStyle = '#c4262e'; g.beginPath(); g.arc(128, 128, 10, 0, Math.PI * 2); g.fill(); clockTex.needsUpdate = true; }
    setClock(11, 50);
    const clockFaces = [];
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const f = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32), new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.5, emissive: '#ffe8b0', emissiveMap: clockTex, emissiveIntensity: 0 }));
      f.position.set(TW.x + Math.sin(a) * 2.03, 13.9, TW.z + Math.cos(a) * 2.03); f.rotation.y = a; G.add(f); clockFaces.push(f); }
    // the flag pole on the platform + the flag + THE FLAG ROPE (a bunting line from the pole top down to the h7 roof)
    B.add(RT.metal('#e8e8ea'), new THREE.CylinderGeometry(0.07, 0.07, 4.6, 8), M(TW.x, 18.0, TW.z));
    const flagT = RT.canvasTexture(256, 160, (g) => { g.fillStyle = '#d8343a'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(70, 130); g.lineTo(128, 40); g.lineTo(186, 130); g.fill(); g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(112, 64); g.lineTo(128, 40); g.lineTo(144, 64); g.fill(); });
    const flagGeo = new THREE.PlaneGeometry(2.0, 1.25, 8, 2); const flagBase = Float32Array.from(flagGeo.attributes.position.array);
    const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ map: flagT, roughness: 0.8, side: THREE.DoubleSide })); flag.position.set(TW.x + 1.04, 19.6, TW.z); G.add(flag);
    const RA = V3(TW.x + 0.1, 18.2, TW.z + 0.1), RB = V3(houses.h7.x0 + 1.2, houses.h7.h + 3.0, houses.h7.fz - 5.0);
    B.add(RT.metal('#e8e8ea'), new THREE.CylinderGeometry(0.06, 0.06, 3.0, 6), M(RB.x, houses.h7.h + 1.5, RB.z));   // the rope's pole on the h7 roof
    const ropePts = []; for (let i = 0; i <= 20; i++) { const u = i / 20, p = RA.clone().lerp(RB, u); p.y -= Math.sin(u * Math.PI) * 1.2; ropePts.push(p); }
    const ropeCurve = new THREE.CatmullRomCurve3(ropePts);
    G.add(RT.mesh(new THREE.TubeGeometry(ropeCurve, 60, 0.035, 5, false), RT.plastic('#f2efe6'), false));
    const bunM = ['#d8343a', '#ffd23a', '#3aa0c8', '#8fd06a', '#ff8ac0'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, side: THREE.DoubleSide }));
    for (let k = 1; k < 24; k++) { const u = k / 24, p = ropeCurve.getPoint(u), t = ropeCurve.getTangent(u); const tri = new THREE.Shape(); tri.moveTo(-0.22, 0); tri.lineTo(0.22, 0); tri.lineTo(0, -0.45);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), bunM[k % 5]); m.position.copy(p); m.rotation.y = Math.atan2(-t.z, t.x); m.userData.noClip = true; G.add(m); }
    spots.TOWER = { base: TW.clone(), top: V3(TW.x, 15.75, TW.z), ropeA: RA, ropeB: RB, rope: ropeCurve, platform: 15.72 };
    // the fountain
    const FT = V3(2, 0, -16);
    { const basin = RT.mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.85, 40, 1, true), stoneM); basin.position.set(FT.x, 0.42, FT.z); G.add(basin);
      const rim = RT.mesh(new THREE.TorusGeometry(3.25, 0.2, 8, 48), stoneD); rim.rotation.x = Math.PI / 2; rim.position.set(FT.x, 0.85, FT.z); G.add(rim);
      const inner = RT.mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.85, 40, 1, true), stoneD); inner.position.set(FT.x, 0.42, FT.z); inner.material = stoneD; G.add(inner);
      const water = new THREE.Mesh(new THREE.CircleGeometry(3.05, 40), new THREE.MeshStandardMaterial({ color: '#5ab8d8', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.85 })); water.rotation.x = -Math.PI / 2; water.position.set(FT.x, 0.62, FT.z); G.add(water);
      const col = RT.mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.0, 12), stoneM); col.position.set(FT.x, 1.3, FT.z); G.add(col);
      const bowl = RT.mesh(new THREE.CylinderGeometry(1.2, 0.4, 0.4, 20), stoneD); bowl.position.set(FT.x, 2.35, FT.z); G.add(bowl);
      const spout = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.4, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.35, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })); spout.position.set(FT.x, 2.2, FT.z); spout.rotation.x = Math.PI; spout.userData.noClip = true; G.add(spout); }
    spots.FOUNTAIN = { c: FT.clone(), rim: 3.3, rimY: 0.85, waterY: 0.62 };
    // the notice board (by the street, facing south-east) with the faded poster of the mayor (posterMat.map is set by the episode)
    const NB = V3(-3.2, 0, -15.0), NBYAW = 0.64;   // beside the fountain, facing the south-east (where the mayor stands in front of it at the end)
    const posterMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 });
    { const nb = new THREE.Group(); nb.position.copy(NB); nb.rotation.y = NBYAW; G.add(nb);
      for (const sx of [-1.35, 1.35]) nb.add(RT.mesh(new THREE.BoxGeometry(0.16, 2.9, 0.16), RT.plastic('#6a4a30')).translateX(sx).translateY(1.45));
      const board = RT.mesh(new THREE.BoxGeometry(3.0, 1.9, 0.12), RT.plastic('#8a6444')); board.position.y = 2.0; nb.add(board);
      const roofB = RT.mesh(new THREE.BoxGeometry(3.3, 0.12, 0.5), RT.plastic('#5a3a24')); roofB.position.set(0, 3.0, 0.1); roofB.rotation.x = 0.2; nb.add(roofB);
      const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.65), posterMat); poster.position.set(-0.55, 2.0, 0.07); poster.rotation.z = 0.02; nb.add(poster);
      for (const [x, y, w, h, c] of [[0.75, 2.4, 0.7, 0.5, '#f6f2e6'], [0.85, 1.65, 0.6, 0.7, '#ffe8a0'], [0.4, 1.4, 0.3, 0.3, '#ff9ac6']]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })); n.position.set(x, y, 0.065); n.rotation.z = (r() - 0.5) * 0.1; nb.add(n); }
      nb.updateMatrixWorld(true); const n = V3(Math.sin(NBYAW), 0, Math.cos(NBYAW)), rr = V3(Math.cos(NBYAW), 0, -Math.sin(NBYAW));
      spots.BOARD = { base: NB.clone(), poster: V3(-0.55, 2.0, 0.07).applyMatrix4(nb.matrixWorld), yaw: NBYAW, n, r: rr, mayor: NB.clone().addScaledVector(n, 1.8).addScaledVector(rr, 0.9) }; }
    // the little stage with its plaque
    const STG = V3(9.5, 0, -11.5);
    B.add(RT.plastic('#9a6a40', { roughness: 0.85 }), new THREE.BoxGeometry(4.2, 0.9, 3.0), M(STG.x, 0.45, STG.z));
    B.add(RT.plastic('#7a5232', { roughness: 0.85 }), new THREE.BoxGeometry(1.2, 0.45, 0.6), M(STG.x - 1.2, 0.225, STG.z + 1.8));
    const plq = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.5), new THREE.MeshStandardMaterial({ map: textTex(['SAFETY FIRST · MAYOR PEMBERTON'], { w: 512, h: 116, bg: '#a08a5a', ink: '#3a2a18', border: '#6a5432', px: 40, font: 'Georgia, serif', weight: 700 }), roughness: 0.7, metalness: 0.2 }));
    plq.position.set(STG.x + 0.6, 0.5, STG.z + 1.51); G.add(plq);
    spots.STAGE = { c: STG.clone(), top: 0.9, front: V3(STG.x, 0.9, STG.z + 1.2), backEdge: V3(STG.x, 0.9, STG.z - 1.5) };
    // string lights around the square (lit at night)
    const bulbM = new THREE.MeshStandardMaterial({ color: '#fff2c0', emissive: '#ffcf70', emissiveIntensity: 0.3, toneMapped: false });
    const postM = RT.plastic('#2c2f36', { roughness: 0.5 });
    const sqPoles = [[-9, -7], [13, -7], [13, -30], [-9, -30], [-9, -18.5], [13, -18.5]].map(([x, z]) => V3(x, 4.6, z));
    for (const p of sqPoles) B.add(postM, new THREE.CylinderGeometry(0.07, 0.09, 4.6, 6), M(p.x, 2.3, p.z));
    const bulbs = new Batch();
    for (const [i, j] of [[0, 1], [4, 5], [3, 2], [0, 5], [4, 1], [3, 5], [4, 2]]) { const a = sqPoles[i], b = sqPoles[j], n = Math.round(a.distanceTo(b) / 0.9);
      for (let k = 0; k <= n; k++) { const u = k / n, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * 0.9; bulbs.add(bulbM, new THREE.SphereGeometry(0.08, 6, 5), M(p.x, p.y, p.z)); } }
    bulbs.build(G, false);
    const sqLight = new THREE.PointLight('#ffcf88', 0, 30, 1.4); sqLight.position.set(2, 5, -17); G.add(sqLight);

    // the east roofs: h7 → h8, the ice cream truck (north lane, by the park), the café (the last roof) with its sign
    spots.H7 = houses.h7.roof.clone(); spots.H8 = houses.h8.roof.clone(); spots.CAFE = houses.cafe.roof.clone(); spots.cafeFront = V3(houses.cafe.x, houses.cafe.h + 0.12, houses.cafe.fz - 0.5);
    const cs = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.9), new THREE.MeshStandardMaterial({ map: textTex(['CAFÉ'], { w: 512, h: 116, bg: '#ffffff', ink: '#2a7a9a', border: '#2a7a9a', px: 70 }), roughness: 0.6 })); cs.position.set(houses.cafe.x, 2.95, houses.cafe.fz + 0.08); G.add(cs);
    const truck = new THREE.Group(); truck.position.set(39.5, 0, -2.3); G.add(truck);
    { const wm = RT.plastic('#fbf8f2', { roughness: 0.45 }), pk = RT.plastic('#f08aa8', { roughness: 0.5 }), blk = RT.plastic('#1a1a1e');
      const box = RT.mesh(RT.roundedBoxGeometry(5.2, 2.5, 2.5, 0.16, 2), wm); box.position.set(-0.8, 1.75, 0); truck.add(box);
      const st = RT.mesh(new THREE.BoxGeometry(5.24, 0.4, 2.54), pk); st.position.set(-0.8, 1.05, 0); truck.add(st);
      const cab = RT.mesh(RT.roundedBoxGeometry(1.8, 1.9, 2.4, 0.2, 2), wm); cab.position.set(2.6, 1.45, 0); truck.add(cab);
      const ws = RT.mesh(new THREE.BoxGeometry(0.08, 0.8, 2.1), new THREE.MeshStandardMaterial({ color: '#33404e', roughness: 0.1, metalness: 0.4 })); ws.position.set(3.5, 1.9, 0); truck.add(ws);
      const win = RT.mesh(new THREE.BoxGeometry(2.4, 1.0, 0.06), RT.plastic('#3a2a2a')); win.position.set(-0.8, 2.0, 1.27); truck.add(win);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.5), new THREE.MeshBasicMaterial({ map: textTex(['ICE CREAM'], { w: 512, h: 76, bg: '#f08aa8', ink: '#ffffff', border: false, px: 56 }) })); sg.position.set(-0.8, 2.75, 1.28); truck.add(sg);
      const cone = new THREE.Group(); cone.position.set(2.6, 2.45, 0); truck.add(cone);
      const spk = RT.mesh(new THREE.CylinderGeometry(0.32, 0.12, 0.5, 12, 1, true), RT.plastic('#d8d8dc', { side: THREE.DoubleSide })); spk.rotation.z = Math.PI / 2; spk.position.set(0.3, 0.3, 0); cone.add(spk);
      truck.userData.speaker = spk;
      for (const [x, z] of [[-2.4, 1.2], [-2.4, -1.2], [2.6, 1.2], [2.6, -1.2]]) { const wh = RT.mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), blk); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.45, z); truck.add(wh); }
      // the lady's folding chair + umbrella on the box roof
      const ch = new THREE.Group(); ch.position.set(-2.2, 3.0, 0.2); ch.rotation.y = Math.PI / 2 + 0.3; truck.add(ch);
      const s2 = RT.mesh(new THREE.BoxGeometry(0.8, 0.06, 0.8), RT.plastic('#3aa0c8')); s2.position.y = 0.5; ch.add(s2); const b2 = RT.mesh(new THREE.BoxGeometry(0.8, 0.8, 0.06), RT.plastic('#3aa0c8')); b2.position.set(0, 0.9, -0.4); ch.add(b2);
      for (const [lx, lz] of [[-0.36, 0.36], [0.36, 0.36], [-0.36, -0.36], [0.36, -0.36]]) { const l = RT.mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), deckM); l.position.set(lx, 0.25, lz); ch.add(l); }
      const um2 = new THREE.Group(); um2.position.set(-2.9, 3.0, -0.6); truck.add(um2); um2.add(RT.mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.0, 6), deckM).translateY(1.5));
      const can2 = RT.mesh(new THREE.ConeGeometry(1.2, 0.45, 12, 1, true), new THREE.MeshStandardMaterial({ map: canT, roughness: 0.9, side: THREE.DoubleSide })); can2.position.y = 3.05; um2.add(can2); truck.userData.umbrella = um2;
      truck.userData.chairSeat = V3(39.5 - 2.2, 3.53, -2.3 + 0.2); }
    spots.TRUCK = V3(39.5 + 0.2, 3.0, -2.3); spots.truckLady = truck.userData.chairSeat;
    // parked cars (for the "car tops" shot)
    const cars = [];
    const car = (x, z, col, ry = 0) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; G.add(c); const m = RT.plastic(col, { roughness: 0.35, metalness: 0.2 }), blk = RT.plastic('#1a1a1e'), gl = new THREE.MeshStandardMaterial({ color: '#2a3a4a', roughness: 0.1, metalness: 0.3 });
      const b = RT.mesh(RT.roundedBoxGeometry(4.2, 0.9, 1.9, 0.25, 2), m); b.position.y = 0.85; c.add(b); const t = RT.mesh(RT.roundedBoxGeometry(2.4, 0.75, 1.7, 0.22, 2), m); t.position.set(-0.2, 1.6, 0); c.add(t);
      const g2 = RT.mesh(new THREE.BoxGeometry(2.42, 0.5, 1.72), gl); g2.position.set(-0.2, 1.6, 0); g2.scale.set(0.98, 1, 1.01); c.add(g2);
      for (const [wx, wz] of [[-1.35, 0.9], [-1.35, -0.9], [1.35, 0.9], [1.35, -0.9]]) { const w = RT.mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.26, 12), blk); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.38, wz); c.add(w); }
      cars.push({ group: c, roof: V3(x, 1.98, z) }); return c; };
    car(-8, 2.0, '#3a7ac8', 0); car(-62, 2.0, '#e8e2d2', 0); car(31, 2.1, '#c83a3a', Math.PI); car(66, 2.0, '#8fd06a', 0); car(-96, 2.1, '#ffd23a', Math.PI);
    spots.CARS = cars.map((c) => c.roof);

    // THE PARK (south side, east): lawn, path, round trees, benches, THE TRAMPOLINE near the road
    const parkM = new THREE.MeshStandardMaterial({ map: grassT.clone(), roughness: 1, color: '#bde89a' }); parkM.map.repeat.set(12, 10);
    const park = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), parkM); park.rotation.x = -Math.PI / 2; park.position.set(66, 0.006, 31); park.receiveShadow = true; G.add(park);
    const pathM = new THREE.MeshStandardMaterial({ color: '#e6d8b8', roughness: 0.95 }); const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 44), pathM); path.rotation.x = -Math.PI / 2; path.position.set(58, 0.01, 28); G.add(path);
    const trunkM = RT.plastic('#6a4a30', { roughness: 1 }), leafMs = ['#4f9a3a', '#5aa844', '#3f8a34'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }));
    const tree = (x, z, s) => { B.add(trunkM, new THREE.CylinderGeometry(0.22 * s, 0.32 * s, 2.6 * s, 6), M(x, 1.3 * s, z)); const lm = leafMs[Math.floor(r() * 3)];
      B.add(lm, new THREE.IcosahedronGeometry(1.7 * s, 0), M(x, 3.4 * s, z, r(), r(), 0)); B.add(lm, new THREE.IcosahedronGeometry(1.3 * s, 0), M(x + 0.9 * s, 3.0 * s, z + 0.4 * s, r(), r(), 0)); B.add(lm, new THREE.IcosahedronGeometry(1.2 * s, 0), M(x - 0.8 * s, 3.1 * s, z - 0.3 * s, r(), r(), 0)); };
    for (const [x, z, s] of [[35.5, 14, 1.2], [38, 18, 1.4], [44, 26, 1.3], [57, 21, 1.0], [64, 9, 1.3], [70, 16, 1.5], [76, 10, 1.2], [84, 14, 1.4], [62, 24, 1.2], [72, 30, 1.6], [50, 34, 1.4], [86, 28, 1.3], [44, 44, 1.6], [78, 42, 1.5], [60, 46, 1.3], [92, 20, 1.4]]) tree(x, z, s);
    for (let i = 0; i < 220; i++) { const x = -150 + r() * 320, z = -170 + r() * 260; if (!(z < -84 || z > 54)) continue; if (Math.hypot(x + 95, z + 112) < 32) continue; tree(x, z, 0.9 + r() * 0.8); }
    for (const [x, z, ry] of [[55, 19, Math.PI], [62, 14, -0.3]]) { const bn = new THREE.Group(); bn.position.set(x, 0, z); bn.rotation.y = ry; G.add(bn); const wM = RT.plastic('#7a5236'); bn.add(RT.mesh(new THREE.BoxGeometry(2.6, 0.1, 0.6), wM).translateY(0.85)); const bb = RT.mesh(new THREE.BoxGeometry(2.6, 0.5, 0.08), wM); bb.position.set(0, 1.2, -0.28); bn.add(bb); for (const sx of [-1.1, 1.1]) bn.add(RT.mesh(new THREE.BoxGeometry(0.08, 0.85, 0.5), postM).translateX(sx).translateY(0.42)); }
    const tr = trampoline(); tr.group.position.set(47.5, 0, 9.6); G.add(tr.group);
    spots.TRAMP = { c: V3(47.5, 0, 9.6), matY: tr.matY, R: tr.R, RM: tr.RM }; spots.PARK = V3(60, 0, 20);

    // the water tower on its hill (west, behind town) with the horn siren on top
    const WT = V3(-95, 0, -112);
    const hill = RT.mesh(new THREE.SphereGeometry(30, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: grassT.clone(), roughness: 1, color: '#d6f0b8' })); hill.material.map.repeat.set(6, 3); hill.scale.set(1, 0.32, 1); hill.position.copy(WT); G.add(hill);
    const hillTop = 9.6;
    { const tm = RT.plastic('#e8e6e0', { roughness: 0.6 }), red = RT.plastic('#d8343a', { roughness: 0.5 });
      for (const [lx, lz] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) B.add(tm, new THREE.CylinderGeometry(0.18, 0.22, 12, 6), M(WT.x + lx * 0.85, hillTop + 6, WT.z + lz * 0.85, lz * 0.03, 0, -lx * 0.03));
      const stripeT = RT.canvasTexture(64, 256, (g) => { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#f4f2ec' : '#d8343a'; g.fillRect(0, k * 64, 64, 64); } });
      const tank = RT.mesh(new THREE.CylinderGeometry(3.4, 3.4, 4.6, 28), new THREE.MeshStandardMaterial({ map: stripeT, roughness: 0.5 })); tank.position.set(WT.x, hillTop + 14.3, WT.z); G.add(tank);
      const tr2 = RT.mesh(new THREE.ConeGeometry(3.7, 1.8, 28), red); tr2.position.set(WT.x, hillTop + 17.5, WT.z); G.add(tr2);
      const sirenBox = RT.mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), RT.plastic('#8a8e96')); sirenBox.position.set(WT.x, hillTop + 18.8, WT.z); G.add(sirenBox);
      for (const a of [0.6, 0.6 + Math.PI]) { const h2 = RT.mesh(new THREE.CylinderGeometry(0.62, 0.18, 1.4, 12, 1, true), RT.plastic('#a8acb4', { side: THREE.DoubleSide })); h2.rotation.set(0, a, Math.PI / 2); h2.position.set(WT.x + Math.cos(a) * 0.9, hillTop + 18.8, WT.z - Math.sin(a) * 0.9); G.add(h2); } }
    spots.SIREN = V3(WT.x, hillTop + 18.8, WT.z); spots.WATERTOWER = V3(WT.x, hillTop + 14, WT.z);

    // MOUNT EMBER (far north) + soft green hills around the valley
    const VO = V3(30, -6, -600);
    { const prof = [V3(380, 0), V3(300, 40), V3(200, 110), V3(120, 190), V3(78, 246), V3(64, 252), V3(52, 238), V3(10, 236)].map((p) => new THREE.Vector2(p.x, p.y));
      const vg = new THREE.LatheGeometry(prof, 40); const cols = []; const pos = vg.attributes.position;
      for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), c = new THREE.Color('#5f8a46').lerp(new THREE.Color('#7a6a56'), RT.smooth(60, 200, y)); c.offsetHSL(0, 0, (RT.hash(i) - 0.5) * 0.04); cols.push(c.r, c.g, c.b); }
      vg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      const vm = RT.mesh(vg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }), false); vm.position.copy(VO); G.add(vm); }
    spots.CRATER = V3(VO.x, VO.y + 245, VO.z);
    const craterGlowT = RT.canvasTexture(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,170,80,1)'); gr.addColorStop(0.4, 'rgba(255,90,30,0.5)'); gr.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    const craterGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: craterGlowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false, opacity: 0 })); craterGlow.scale.set(220, 120, 1); craterGlow.position.copy(spots.CRATER).add(V3(0, 10, 0)); G.add(craterGlow);
    const smokeT = RT.canvasTexture(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(240,240,236,0.9)'); gr.addColorStop(1, 'rgba(240,240,236,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    const smoke = []; for (let k = 0; k < 6; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, fog: false, opacity: 0.5 })); G.add(s); smoke.push(s); }
    const hillM = new THREE.MeshStandardMaterial({ color: '#6fa24a', roughness: 1, flatShading: true });
    for (let i = 0; i < 16; i++) { const a = -Math.PI * 0.95 + (i / 16) * Math.PI * 1.9, dd = 260 + r() * 140, rad = 80 + r() * 70, hh = 30 + r() * 40; B.add(hillM, new THREE.SphereGeometry(rad, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(Math.sin(a) * dd, -4, -Math.cos(a) * dd * 0.9, 0, r() * 3, 0, 1, hh / rad, 1)); }

    // street lamps along the main road
    const lampHeadM = new THREE.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffb860', emissiveIntensity: 0.1 });
    for (let x = -100; x <= 100; x += 16) for (const z of [-5.6, 5.6]) { if (Math.abs(x - 47.5) < 5 && z > 0) continue; if (z < 0 && x > -42 && x < -30) continue; B.add(postM, new THREE.CylinderGeometry(0.07, 0.09, 4.4, 6), M(x, 2.2, z)); B.add(lampHeadM, new THREE.BoxGeometry(0.34, 0.3, 0.34), M(x, 4.5, z)); }
    B.build(G);

    // THE LAVA: one world-space overlay over every street, lawn and floor (buildings simply stand in it)
    const lavaM = lavaMaterial();
    const lava = new THREE.Mesh(new THREE.PlaneGeometry(560, 420), lavaM); lava.rotation.x = -Math.PI / 2; lava.position.set(10, 0.15, -40); lava.renderOrder = 2; lava.userData.noClip = true; lava.userData.lava = true; G.add(lava);
    const lavaLight = new THREE.HemisphereLight('#000000', '#ff5a1a', 0); G.add(lavaLight);

    const glassMats = Object.values(facadeCache);
    // everything on wheels or legs SINKS into the molten lava: the wheels and the trampoline's legs go completely under, only the top of each vehicle
    // shows; as the lava cools back into grass they come back up. SINK = how deep (world units) each kind goes at full lava.
    const SINK = { car: -0.85, bus: -1.15, truck: -1.0, tramp: -0.85 }, riders = [[bus, 'bus'], [truck, 'truck'], [tr.group, 'tramp'], ...cars.map((c) => [c.group, 'car'])];
    return {
      group: G, houses, spots, bus, truck, awning, flag, tr, posterMat, lava, lavaM, lavaLight, setClock, clockFaces, setAwning, bulbM, sqLight, smoke, craterGlow, SINK, off: { car: 0, bus: 0, truck: 0, tramp: 0 },
      // k: 0 = no lava, 0..0.5 cracks, 0.5..1 molten; cool: 0..1 it cools and fades back into the cracks
      setLava(k, cool = 0, t = 0) { lavaM.uniforms.uK.value = k; lavaM.uniforms.uCool.value = cool; lavaM.uniforms.uTime.value = t; lava.visible = k > 0.001 && cool < 0.999;
        lavaLight.intensity = 1.25 * RT.smooth(0.2, 0.8, k) * (1 - RT.smooth(0, 0.8, cool));
        const f = RT.smooth(0.5, 0.9, k) * (1 - RT.smooth(0.15, 0.85, cool)); for (const key in SINK) this.off[key] = SINK[key] * f; for (const [v, key] of riders) v.position.y = this.off[key]; },
      setNight(k) { for (const m of glassMats) m.emissiveIntensity = 0.85 * k; lampHeadM.emissiveIntensity = 0.1 + 1.9 * k; bulbM.emissiveIntensity = 0.3 + 2.2 * k; sqLight.intensity = 1.6 * k;
        for (const f of clockFaces) f.material.emissiveIntensity = 0.6 * k; craterGlow.material.opacity = 0.15 + 0.75 * k; },
      update(t, u = {}) {
        const pos = flagGeo.attributes.position; for (let i = 0; i < pos.count; i++) { const x = flagBase[i * 3] + 1.0; pos.setZ(i, Math.sin(t * 5 + x * 2.6) * 0.12 * x); } pos.needsUpdate = true;
        smoke.forEach((s, k) => { const ph = ((t * 0.02 + k / smoke.length) % 1); s.position.copy(spots.CRATER).add(V3(ph * 60 + Math.sin(k) * 10, 15 + ph * 120, ph * 20)); s.scale.setScalar(40 + ph * 120); s.material.opacity = 0.45 * Math.sin(ph * Math.PI) * (u.smoke ?? 1); });
      },
    };
  }

  // ---------- the kitchen (scene 6): the dad on the counter, the cat on the fridge, the tiles melting into lava ----------
  function kitchen(scene, o = {}) {
    const G = new THREE.Group(), at = V3(...(o.at || [600, 0, 0])); G.position.copy(at); scene.add(G);
    const W = 7, D = 5.5, Hh = 4.2;
    const tileT = RT.canvasTexture(256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#2f6a8a' : '#f2efe6'; g.fillRect(x * 32, y * 32, 32, 32); } }); tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(2.5, 2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.4 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; G.add(floor);
    const wallM = new THREE.MeshStandardMaterial({ color: '#fbf3dc', roughness: 0.9, side: THREE.DoubleSide });
    const box = (w, h, d, x, y, z, m, sh = true) => { const b = RT.mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(x, y, z); G.add(b); return b; };
    box(W, Hh, 0.2, 0, Hh / 2, -D / 2, wallM); box(0.2, Hh, D, -W / 2, Hh / 2, 0, wallM); box(0.2, Hh, D, W / 2, Hh / 2, 0, wallM); box(W, 0.2, D, 0, Hh, 0, RT.plastic('#f6f2ea'));
    // counter along the back wall (top at 1.0), upper cabinets, a sink, the window over it with the sunny street outside
    const cab = RT.plastic('#7cc6dc', { roughness: 0.6 }), top = RT.plastic('#f4f1ea', { roughness: 0.4 });
    box(4.6, 0.95, 0.9, -1.0, 0.475, -D / 2 + 0.55, cab); box(4.7, 0.08, 1.0, -1.0, 0.99, -D / 2 + 0.55, top);
    for (let k = 0; k < 4; k++) box(0.04, 0.6, 0.02, -2.9 + k * 1.2, 0.55, -D / 2 + 1.01, RT.plastic('#2a5a6a'), false);
    box(1.6, 0.8, 0.5, -2.9, 2.9, -D / 2 + 0.35, cab); box(1.0, 0.8, 0.5, 0.9, 2.9, -D / 2 + 0.35, cab);
    const winT = RT.canvasTexture(256, 192, (g) => { const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#7ab8f0'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 192); g.fillStyle = '#ee8f6e'; g.fillRect(20, 90, 90, 102); g.fillStyle = '#f2cf6a'; g.fillRect(130, 70, 110, 122); g.fillStyle = '#fff'; g.fillRect(126, 0, 4, 192); g.fillRect(0, 94, 256, 4); });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({ map: winT })); win.position.set(-0.9, 2.1, -D / 2 + 0.11); G.add(win);
    // the fridge (right of the counter) with the cat on top
    const fr = RT.mesh(RT.roundedBoxGeometry(1.1, 2.3, 0.9, 0.08, 2), RT.plastic('#f6f6f2', { roughness: 0.4 })); fr.position.set(2.3, 1.15, -D / 2 + 0.55); G.add(fr);
    box(0.06, 0.7, 0.06, 1.85, 1.6, -D / 2 + 1.03, RT.metal('#c8c8cc'), false); box(1.12, 0.03, 0.02, 2.3, 1.4, -D / 2 + 1.01, RT.plastic('#d8d8d4'), false);
    const cat = P.cat(); cat.position.set(2.3, 2.3, -D / 2 + 0.55); cat.rotation.y = 0.5; G.add(cat);
    // a little table with a fruit bowl, a rug, a hanging lamp
    box(1.2, 0.06, 0.8, 1.2, 0.9, 0.9, RT.plastic('#c89a60')); for (const [x, z] of [[0.7, 0.6], [1.7, 0.6], [0.7, 1.2], [1.7, 1.2]]) box(0.06, 0.9, 0.06, x, 0.45, z, RT.plastic('#9a6a40'));
    const lavaM = lavaMaterial({ scale: 0.9, glow: 1.25 }); const lava = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lavaM); lava.rotation.x = -Math.PI / 2; lava.position.y = 0.02; lava.renderOrder = 2; lava.userData.noClip = true; G.add(lava);
    const amb = new THREE.HemisphereLight('#fff6e0', '#8a7a60', 0.75); G.add(amb);
    const lamp = new THREE.PointLight('#fff0d8', 0.8, 12, 1.4); lamp.position.set(0, 3.8, 0.5); lamp.castShadow = true; G.add(lamp);
    const lavaL = new THREE.PointLight('#ff6a20', 0, 10, 1.2); lavaL.position.set(0, 0.4, 0.5); G.add(lavaL);
    const Pp = (x, y, z) => V3(x, y, z).add(at);
    return { group: G, cat, lavaM,
      spots: { COUNTER: Pp(-1.0, 1.03, -D / 2 + 0.6), FRIDGE: Pp(2.3, 2.3, -D / 2 + 0.55), CENTER: Pp(0, 0, 0.6), DOOR: Pp(0, 0, D / 2 - 0.4) },
      setLava(k, t) { lavaM.uniforms.uK.value = k; lavaM.uniforms.uTime.value = t; lava.visible = k > 0.001; lavaL.intensity = 2.2 * RT.smooth(0.2, 0.8, k); },
      setLit(on) { amb.visible = lamp.visible = lavaL.visible = on; } };
  }

  // ---------- effects: steam puffs, music notes, siren rings, embers, fireworks, splash (all functions of time) ----------
  function fx(scene) {
    const G = new THREE.Group(); scene.add(G);
    const soft = RT.canvasTexture(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    const noteT = RT.canvasTexture(64, 64, (g) => { g.fillStyle = '#ff6aa8'; g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.font = '900 52px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.strokeText('♪', 32, 50); g.fillText('♪', 32, 50); });
    const pool = (n, mat) => { const a = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(mat.clone()); s.visible = false; s.userData.noClip = true; s.userData.noDepth = true; G.add(s); a.push(s); } return a; };
    const puffs = pool(40, new THREE.SpriteMaterial({ map: soft, transparent: true, depthWrite: false, color: '#f4f4f0' })), notes = pool(10, new THREE.SpriteMaterial({ map: noteT, transparent: true, depthWrite: false }));
    const rings = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.userData.noClip = true; G.add(m); rings.push(m); }
    // embers: orange sparks rising out of the lava around the camera
    const NE = 500, ep = new Float32Array(NE * 3), eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3));
    const embers = new THREE.Points(eg, new THREE.PointsMaterial({ size: 0.12, map: soft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffa040', toneMapped: false })); embers.frustumCulled = false; embers.userData.noClip = true; embers.userData.noDepth = true; G.add(embers);
    const es = []; const rr = RT.rng(17); for (let i = 0; i < NE; i++) es.push([rr(), rr(), rr(), rr()]);
    // fireworks: up to 7000 points (shells rising, bursts with short trails); colours via vertex colours, additive
    const NF = 7000, fp = new Float32Array(NF * 3), fc = new Float32Array(NF * 3), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('color', new THREE.BufferAttribute(fc, 3));
    const fw = new THREE.Points(fg, new THREE.PointsMaterial({ size: 5.0, map: soft, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, fog: false, toneMapped: false })); fw.frustumCulled = false; fw.userData.noClip = true; fw.userData.noDepth = true; G.add(fw);
    const fwLight = new THREE.HemisphereLight('#ffffff', '#000000', 0); G.add(fwLight);
    // splash: water drops
    const NS = 400, sp = new Float32Array(NS * 3), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const splash = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.16, map: soft, transparent: true, depthWrite: false, color: '#dff4ff' })); splash.frustumCulled = false; splash.userData.noClip = true; splash.userData.noDepth = true; G.add(splash);
    const ringW = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); ringW.rotation.x = -Math.PI / 2; ringW.userData.noClip = true; G.add(ringW);
    const dir = (i, s) => { const u = RT.hash(i * 1.7 + s) * 2 - 1, a = RT.hash(i * 3.1 + s * 2) * Math.PI * 2, rq = Math.sqrt(1 - u * u); return V3(rq * Math.cos(a), u, rq * Math.sin(a)); };
    return {
      group: G,
      // events: [{ p: Vector3, t0, size, rise, col }] (steam: rises and fades in ~1.4 s)
      puffs(t, events) { let n = 0; for (const e of events) { const age = t - e.t0, life = e.life || 1.4; if (age < 0 || age > life) continue; const parts = e.n || 5;
          for (let k = 0; k < parts && n < puffs.length; k++, n++) { const s = puffs[n], a = age / life, j = RT.hash(k * 9.1 + e.t0 * 3);
            s.visible = true; s.position.copy(e.p).add(V3((j - 0.5) * (e.spread || 0.5) * (1 + a), a * (e.rise || 1.2) + k * 0.06, (RT.hash(k * 4.3 + e.t0) - 0.5) * (e.spread || 0.5) * (1 + a)));
            s.scale.setScalar((e.size || 0.6) * (0.5 + a * 1.4)); s.material.opacity = (e.alpha || 0.75) * (1 - a) * Math.min(1, age * 8); s.material.color.set(e.col || '#f4f4f0'); } }
        for (; n < puffs.length; n++) puffs[n].visible = false; },
      notes(t, events) { let n = 0; for (const e of events) { const age = t - e.t0; if (age < 0 || age > 2.2) continue; for (let k = 0; k < 4 && n < notes.length; k++, n++) { const s = notes[n], a = clamp((age - k * 0.3) / 1.6, 0, 1); s.visible = a > 0 && a < 1;
          s.position.copy(e.p).add(V3(Math.sin(a * 6 + k) * 0.4 + (k - 1.5) * 0.3, a * 1.8, 0.2)); s.scale.setScalar(0.45); s.material.opacity = Math.sin(a * Math.PI); } }
        for (; n < notes.length; n++) notes[n].visible = false; },
      // siren: sound-wave rings out of the horn (faces the camera roughly)
      rings(t, e, camera) { rings.forEach((m, k) => { const age = e ? (t - e.t0 - k * 0.32) % 1.3 : -1, on = e && t >= e.t0 && t < e.t0 + (e.dur || 2.6) && age >= 0; m.visible = !!on; if (!on) return;
          m.position.copy(e.p); m.lookAt(camera.position); m.scale.setScalar(0.6 + age * (e.size || 5)); m.material.opacity = 0.85 * (1 - age / 1.3); }); },
      embers(t, k, camera) { embers.visible = k > 0.02 && !!camera; if (!embers.visible) return; const W = 26;
        for (let i = 0; i < NE; i++) { const s = es[i], up = ((s[1] * 9 + t * (0.6 + s[3])) % 9); let x = (s[0] - 0.5) * W + Math.sin(t * 1.3 + s[2] * 9) * 0.3, z = (s[2] - 0.5) * W, y = 0.2 + up;
          ep[i * 3] = camera.position.x + x; ep[i * 3 + 1] = y; ep[i * 3 + 2] = camera.position.z + z; }
        eg.attributes.position.needsUpdate = true; embers.material.opacity = 0.9 * k; },
      // bursts: [{ t0, p (Vector3: burst point), from (crater), col: '#hex', n, r }]
      fireworks(t, bursts) { let n = 0; let flash = 0, flashCol = new THREE.Color(0);
        const put = (p, c, b) => { if (n >= NF) return; fp[n * 3] = p.x; fp[n * 3 + 1] = p.y; fp[n * 3 + 2] = p.z; fc[n * 3] = c.r * b; fc[n * 3 + 1] = c.g * b; fc[n * 3 + 2] = c.b * b; n++; };
        for (const B of bursts) { const c = new THREE.Color(B.col), rise = B.rise || 1.0, age = t - B.t0;
          if (age < 0 || age > rise + 2.6) continue;
          if (age < rise) { const u = RT.easeOut(age / rise); for (let k = 0; k < 6; k++) put(B.from.clone().lerp(B.p, Math.max(0, u - k * 0.02)), new THREE.Color('#ffd8a0'), 1 - k * 0.15); continue; }
          const a = age - rise, life = 2.4, fade = Math.max(0, 1 - a / life); if (a < 0.25) { flash = Math.max(flash, 1 - a / 0.25); flashCol = c; }
          const N = B.n || 140, R = B.r || 40;
          for (let i = 0; i < N; i++) { const d = dir(i, B.t0 * 13.7); for (let k = 0; k < 4; k++) { const aa = Math.max(0, a - k * 0.06), sp2 = R * RT.easeOut(Math.min(1, aa / 1.1));
            put(B.p.clone().addScaledVector(d, sp2).add(V3(0, -9 * aa * aa, 0)), c, fade * (1 - k * 0.22) * (RT.hash(i + Math.floor(t * 20)) > 0.15 ? 1.3 : 0.5)); } } }
        for (let i = n; i < NF; i++) { fp[i * 3 + 1] = -9999; }
        fg.attributes.position.needsUpdate = true; fg.attributes.color.needsUpdate = true; fg.setDrawRange(0, Math.max(1, n)); fw.visible = n > 0;
        fwLight.color.copy(flashCol); fwLight.intensity = flash * 0.6; },
      splash(t, e) { const on = e && t >= e.t0 && t < e.t0 + 2.4; splash.visible = ringW.visible = !!on; if (!on) return; const a = t - e.t0;
        for (let i = 0; i < NS; i++) { const d = dir(i, 5.3), sp2 = 2.4 + RT.hash(i * 7.7) * 4.5; const vx = d.x * sp2 * 0.55, vz = d.z * sp2 * 0.55, vy = 3 + Math.abs(d.y) * sp2 * 1.4;
          let y = e.p.y + vy * a - 9.8 * 0.5 * a * a; if (y < e.p.y - 0.1) y = -999; sp[i * 3] = e.p.x + vx * a; sp[i * 3 + 1] = y; sp[i * 3 + 2] = e.p.z + vz * a; }
        sg.attributes.position.needsUpdate = true; ringW.position.set(e.p.x, e.p.y + 0.01, e.p.z); ringW.scale.setScalar(0.5 + a * 2.2); ringW.material.opacity = Math.max(0, 0.8 - a * 0.5); },
    };
  }

  RT.cinder = { town, kitchen, trampoline, fx, lavaMaterial, props: P };
})();
