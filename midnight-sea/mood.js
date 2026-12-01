// =====================================================================================
// mood.js: lighting presets. One call sets the sky colors, fog, sun direction, light colors and exposure.
//
//   const env = RT.mood.create(scene, renderer);   // builds sky dome, sun disc + glow, lights (ONE shadow light)
//   env.set('sunrise');                            // or 'overcast', 'capitalDay', 'arenaDay', 'arenaNight', 'storm', 'councilDark', 'studio'
//   env.set(RT.mood.mix('sunrise', 'overcast', 0.5));   // blend two presets (e.g. a sky slowly clouding over)
//   every frame: env.follow(camera); env.shadowFocus(x, y, z, radius);
//
// The sky shader, sun disc and glow are the ones from the original test scene (reference/ep1-part1-test.html).
// To change a mood, edit its numbers below. Colors are '#rrggbb'. sunDir points FROM the scene TOWARD the sun.
// =====================================================================================
(function () {
  'use strict';
  const RT = (window.RT = window.RT || {});

  const PRESETS = {
    // Sector 7 village at dawn (matches the test scene exactly, a touch brighter for the Roblox look)
    sunrise: { top: '#4f74ad', horizon: '#f4c08f', sunCol: '#ffb36b', sunDir: [-0.6, 0.14, -0.79], sunDisc: 1,
      fog: '#e7b88f', fogNear: 90, fogFar: 1150, hemiSky: '#bcd0ff', hemiGround: '#6b5a3a', hemi: 0.75,
      sun: '#ffcf99', sunI: 1.75, fill: '#ffd9c0', fillI: 0.5, exposure: 1.28 },
    // the Choosing: flat grey sky, soft cool light, weak shadows
    overcast: { top: '#7d8796', horizon: '#c9ccd1', sunCol: '#d9dde3', sunDir: [0.3, 0.6, -0.5], sunDisc: 0,
      fog: '#b9bec6', fogNear: 60, fogFar: 700, hemiSky: '#d6dbe3', hemiGround: '#6f6a60', hemi: 1.05,
      sun: '#e8ecf2', sunI: 0.65, fill: '#dfe4ea', fillI: 0.45, exposure: 1.15 },
    // THE CORN MAZE: a foggy autumn afternoon on the hill: soft overcast light, pale grey-blue fog close in, natural colours
    fogDay: { top: '#aeb9c3', horizon: '#dde3e7', sunCol: '#eef0f2', sunDir: [0.35, 0.82, 0.3], sunDisc: 0,
      fog: '#d2d8dc', fogNear: 5, fogFar: 62, hemiSky: '#e8edf1', hemiGround: '#82765a', hemi: 1.15,
      sun: '#fff4e4', sunI: 0.9, fill: '#e3e8ee', fillI: 0.38, exposure: 1.02 },
    // ONLY ONCE: golden hour (warm low sun over the bay), the festival at dusk (deep blue, lanterns), the flashback (cold grey)
    golden: { top: '#6f8fbf', horizon: '#f4c48e', sunCol: '#ffb36a', sunDir: [-0.55, 0.2, 0.8], discDir: [-0.55, 0.12, 0.82], sunDisc: 1, discCol: '#fff0c8', discScale: 0.9, glowScale: 420,
      fog: '#e8c9a3', fogNear: 40, fogFar: 420, hemiSky: '#f4ddc0', hemiGround: '#6a5a48', hemi: 0.95, sun: '#ffc88c', sunI: 1.7, fill: '#ffdab4', fillI: 0.35, exposure: 1.02 },
    festival: { top: '#0b1230', horizon: '#2b3b6e', sunCol: '#4a5a90', sunDir: [0.3, 0.6, -0.4], sunDisc: 0,
      fog: '#1a2244', fogNear: 18, fogFar: 140, hemiSky: '#4a5a8c', hemiGround: '#18181f', hemi: 0.6, sun: '#8a9ad0', sunI: 0.35, fill: '#ffb070', fillI: 0.25, exposure: 1.0 },
    flashback: { top: '#87919b', horizon: '#b9bfc5', sunCol: '#c8ccd0', sunDir: [0.2, 0.7, -0.3], sunDisc: 0,
      fog: '#a9b0b7', fogNear: 14, fogFar: 170, hemiSky: '#c8d0d8', hemiGround: '#55575a', hemi: 1.0, sun: '#d8dce0', sunI: 0.5, fill: '#c8d0d8', fillI: 0.35, exposure: 1.0 },
    // STUCK WITH YOU (Pinecrest): soft bright snow day, deep blue snowy night, pink-gold dusk over the snow
    snowDay: { top: '#9db3c9', horizon: '#e7edf2', sunCol: '#fff8ee', sunDir: [0.35, 0.62, 0.45], sunDisc: 0,
      fog: '#e1e8ee', fogNear: 40, fogFar: 520, hemiSky: '#eef3f8', hemiGround: '#aab4c0', hemi: 1.0, sun: '#fff6ea', sunI: 1.15, fill: '#e2ebf4', fillI: 0.3, exposure: 0.98 },
    snowNight: { top: '#070e26', horizon: '#1c2b55', sunCol: '#6a80c0', sunDir: [-0.3, 0.75, -0.4], sunDisc: 0,
      fog: '#15203e', fogNear: 30, fogFar: 300, hemiSky: '#5a6ea8', hemiGround: '#2a3148', hemi: 0.75, sun: '#a8bcff', sunI: 0.5, fill: '#ffb070', fillI: 0.12, exposure: 1.0 },
    snowDusk: { top: '#5a6ea6', horizon: '#f1b48e', sunCol: '#ffb07a', sunDir: [0.75, 0.16, 0.62], discDir: [0.75, 0.1, 0.65], sunDisc: 1, discCol: '#ffe6c8', discScale: 0.8, glowScale: 380,
      fog: '#e6c0aa', fogNear: 50, fogFar: 420, hemiSky: '#ead2da', hemiGround: '#8a8aa2', hemi: 0.9, sun: '#ffbf92', sunI: 1.25, fill: '#c8d2f2', fillI: 0.3, exposure: 1.0 },
    // LAVA HOUR (Cinderbrook): bright natural summer noon, and the night of the volcano fireworks
    sunnyDay: { top: '#4f93e0', horizon: '#d6ecfa', sunCol: '#fff4d8', sunDir: [0.42, 0.78, 0.46], sunDisc: 0.0,
      fog: '#d2e6f4', fogNear: 120, fogFar: 1100, hemiSky: '#d8eaff', hemiGround: '#8a9a5a', hemi: 0.72, sun: '#fff3e0', sunI: 1.22, fill: '#eef4ff', fillI: 0.28, exposure: 0.98 },
    emberNight: { top: '#050a1e', horizon: '#1a2650', sunCol: '#6a80c0', sunDir: [-0.3, 0.7, 0.5], sunDisc: 0,
      fog: '#121a36', fogNear: 80, fogFar: 900, hemiSky: '#4a5a90', hemiGround: '#2a2230', hemi: 0.7, sun: '#9fb0e8', sunI: 0.42, fill: '#ffb070', fillI: 0.18, exposure: 1.05 },
    // the Capital: bright, clean, slightly cool, glossy
    capitalDay: { top: '#2f6fd6', horizon: '#bfe0ff', sunCol: '#fff3d6', sunDir: [0.45, 0.55, -0.45], sunDisc: 1,
      fog: '#cfe6ff', fogNear: 150, fogFar: 1600, hemiSky: '#cfe3ff', hemiGround: '#9a8f80', hemi: 0.8,
      sun: '#fff6e5', sunI: 1.9, fill: '#d9ecff', fillI: 0.5, exposure: 1.2 },
    // the Arena by day: saturated "Roblox noon"
    arenaDay: { top: '#3a8ef0', horizon: '#cfeaff', sunCol: '#fff1c8', sunDir: [-0.35, 0.7, 0.45], sunDisc: 1,
      fog: '#bfe1f7', fogNear: 120, fogFar: 1400, hemiSky: '#c8e4ff', hemiGround: '#5f7a3a', hemi: 0.8,
      sun: '#fff4dc', sunI: 1.85, fill: '#dbeeff', fillI: 0.4, exposure: 1.18 },
    // the Arena at night: deep blue, moonlight, the dome glow does the rest
    arenaNight: { top: '#070d24', horizon: '#1d3157', sunCol: '#9fb8ff', sunDir: [0.4, 0.45, -0.6], sunDisc: 0.55, moon: 1,
      fog: '#0e1a33', fogNear: 25, fogFar: 420, hemiSky: '#5a78c0', hemiGround: '#1c2433', hemi: 0.95,
      sun: '#a9c0ff', sunI: 0.95, fill: '#6f8fd8', fillI: 0.45, exposure: 1.35 },
    // the Arena storm: dark green-grey, low fog
    storm: { top: '#2b3338', horizon: '#5d6a6a', sunCol: '#8f9c9a', sunDir: [0.2, 0.7, 0.3], sunDisc: 0,
      fog: '#4a5656', fogNear: 20, fogFar: 300, hemiSky: '#7b8a8f', hemiGround: '#2c3128', hemi: 0.85,
      sun: '#b8c4c4', sunI: 0.5, fill: '#8a9a9e', fillI: 0.3, exposure: 1.2 },
    // the Council Hall: dark, warm gold key light from the huge windows, deep red shadows
    councilDark: { top: '#140b10', horizon: '#3a1f1a', sunCol: '#ffb560', sunDir: [0.55, 0.35, 0.3], sunDisc: 0,
      fog: '#1c0f0e', fogNear: 30, fogFar: 260, hemiSky: '#5a3a3a', hemiGround: '#1a0c0c', hemi: 0.55,
      sun: '#ffc67a', sunI: 1.6, fill: '#a03a3a', fillI: 0.35, exposure: 1.3 },
    // THE MIDNIGHT SEA. midnight: black sky, a big pale-red moon low over the sea (discDir), moonlight from higher up (sunDir)
    // so it falls through the pier planks; the red sea adds its own glow (bay.js). dawnRed: cold grey-red sunrise.
    midnight: { top: '#030102', horizon: '#2c0708', sunCol: '#ff5040', sunDir: [0.22, 0.62, 0.75], discDir: [-0.16, 0.1, 1], discCol: '#ffb2a2', discScale: 0.95, glowScale: 260,
      sunDisc: 0.75, moon: 1, fog: '#160405', fogNear: 25, fogFar: 330, hemiSky: '#8a3a36', hemiGround: '#2a0807', hemi: 0.72,
      sun: '#ffa090', sunI: 1.25, fill: '#ff7a68', fillI: 0.22, exposure: 0.92 },
    dawnRed: { top: '#2a1517', horizon: '#b8655a', sunCol: '#ffb4a0', sunDir: [-0.2, 0.2, 1], discDir: [-0.2, 0.06, 1], discCol: '#ffd6c8', discScale: 1.1,
      sunDisc: 0.8, fog: '#5a3330', fogNear: 30, fogFar: 420, hemiSky: '#d09a90', hemiGround: '#3a2422', hemi: 0.95,
      sun: '#ffc4b0', sunI: 1.1, fill: '#e0a8a0', fillI: 0.4, exposure: 0.98 },
    // neutral bright light for the character viewer
    studio: { top: '#4f8fe8', horizon: '#dceeff', sunCol: '#fff5e0', sunDir: [0.45, 0.75, 0.55], sunDisc: 0.6,
      fog: '#dceeff', fogNear: 80, fogFar: 600, hemiSky: '#e4f0ff', hemiGround: '#8c8a7a', hemi: 0.55,
      sun: '#fffaf0', sunI: 0.95, fill: '#e8f0ff', fillI: 0.28, exposure: 1.0 },
  };

  const SKY_VS = 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  const SKY_FS = 'uniform vec3 top;uniform vec3 horizon;uniform vec3 sunCol;uniform vec3 sunDir;uniform float disc;varying vec3 vP;' +
    'void main(){vec3 d=normalize(vP);float h=d.y;vec3 c=mix(horizon,top,smoothstep(-0.02,0.55,h));' +
    'float s=max(dot(d,sunDir),0.0);c+=sunCol*pow(s,6.0)*0.55*disc+vec3(1.0,0.9,0.75)*pow(s,400.0)*1.2*disc;' +
    'c=mix(c,horizon*0.9,smoothstep(0.0,-0.2,h));gl_FragColor=vec4(c,1.0);}';

  function create(scene, renderer, o = {}) {
    const sunDir = new THREE.Vector3(-0.6, 0.14, -0.79).normalize(), skyDir = new THREE.Vector3().copy(sunDir);   // light direction / where the disc is
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: null }, disc: { value: 1 } },
      vertexShader: SKY_VS, fragmentShader: SKY_FS,
    });
    skyMat.uniforms.sunDir.value = skyDir;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(o.skyRadius || 1500, 32, 16), skyMat);
    sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

    const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(28, 24, 12), new THREE.MeshBasicMaterial({ color: 0xfff6e0, fog: false, toneMapped: false }));
    scene.add(sunDisc);
    const glowTex = RT.canvasTexture(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,230,180,1)'); gr.addColorStop(0.25, 'rgba(255,190,120,0.45)'); gr.addColorStop(1, 'rgba(255,150,80,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false, opacity: 0.8 }));
    glow.scale.set(520, 520, 1); scene.add(glow);

    const hemi = new THREE.HemisphereLight(0xbcd0ff, 0x6b5a3a, 0.65); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffcf99, 1.7);       // the ONLY shadow-casting light
    sun.castShadow = true;
    const sm = o.shadowSize || 2048; sun.shadow.mapSize.set(sm, sm);
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight(0xffd9c0, 0.45); scene.add(fill);   // no shadows
    scene.fog = new THREE.Fog(0xe7b88f, 90, 1150);

    const env = {
      sky, sunDisc, glow, hemi, sun, fill, sunDir, skyDir, preset: null,
      set(p) {
        if (typeof p === 'string') { if (!PRESETS[p]) throw new Error('unknown mood ' + p); this.name = p; p = PRESETS[p]; }
        this.preset = p;
        skyMat.uniforms.top.value.set(p.top); skyMat.uniforms.horizon.value.set(p.horizon); skyMat.uniforms.sunCol.value.set(p.sunCol);
        skyMat.uniforms.disc.value = p.sunDisc;
        sunDir.set(p.sunDir[0], p.sunDir[1], p.sunDir[2]).normalize();
        const dd = p.discDir || p.sunDir; skyDir.set(dd[0], dd[1], dd[2]).normalize();
        scene.fog.color.set(p.fog); scene.fog.near = p.fogNear; scene.fog.far = p.fogFar;
        hemi.color.set(p.hemiSky); hemi.groundColor.set(p.hemiGround); hemi.intensity = p.hemi;
        sun.color.set(p.sun); sun.intensity = p.sunI;
        fill.color.set(p.fill); fill.intensity = p.fillI;
        sunDisc.visible = glow.visible = p.sunDisc > 0.05;
        sunDisc.material.color.set(p.discCol || (p.moon ? '#dfe8ff' : '#fff6e0')); sunDisc.scale.setScalar(p.discScale || (p.moon ? 0.7 : 1));
        glow.material.color.set(p.discCol || '#ffffff'); glow.scale.setScalar(p.glowScale || 520);
        glow.material.opacity = 0.8 * p.sunDisc;
        if (renderer) renderer.toneMappingExposure = p.exposure;
        return this;
      },
      // keep the sky centered on the camera and the sun disc far away in the sun's direction
      follow(camera) {
        sky.position.copy(camera.position);
        sunDisc.position.copy(camera.position).addScaledVector(skyDir, 1300);
        glow.position.copy(sunDisc.position);
        // the fill light shines from the camera's side toward the scene center (soft front light, no shadows)
        fill.position.copy(camera.position).sub(sun.target.position).normalize().multiplyScalar(10).add(new THREE.Vector3(0, 3, 0));
      },
      // put the shadow camera around what the shot is looking at (radius in world units: small = sharper shadows)
      shadowFocus(x, y, z, radius = 40) {
        sun.target.position.set(x, y, z);
        sun.position.set(x, y, z).addScaledVector(sunDir, Math.max(150, radius * 3));
        const c = sun.shadow.camera; c.left = c.bottom = -radius; c.right = c.top = radius;
        c.near = 1; c.far = Math.max(400, radius * 8); c.updateProjectionMatrix();
        sun.target.updateMatrixWorld();
      },
    };
    env.set(o.mood || 'sunrise');
    env.shadowFocus(0, 0, 0, 45);
    return env;
  }

  // blend two presets (p = 0 → a, p = 1 → b)
  function mix(a, b, p) {
    a = typeof a === 'string' ? PRESETS[a] : a; b = typeof b === 'string' ? PRESETS[b] : b;
    const out = {};
    for (const k in a) {
      if (typeof a[k] === 'number') out[k] = RT.lerp(a[k], b[k] ?? a[k], p);
      else if (Array.isArray(a[k])) out[k] = a[k].map((v, i) => RT.lerp(v, b[k][i], p));
      else if (typeof a[k] === 'string' && a[k][0] === '#') out[k] = RT.mixColor(a[k], b[k] || a[k], p);
      else out[k] = p < 0.5 ? a[k] : b[k];
    }
    return out;
  }

  // renderer settings shared by every scene (ACESFilmic like the test scene, pixel ratio capped at 2)
  function renderer(canvasOrNull, o = {}) {
    const r = new THREE.WebGLRenderer({ canvas: canvasOrNull || undefined, antialias: true, preserveDrawingBuffer: !!o.preserve });
    r.setPixelRatio(Math.min(o.pixelRatio || window.devicePixelRatio || 1, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.25;
    return r;
  }

  RT.mood = { PRESETS, create, mix, renderer, names: Object.keys(PRESETS) };
})();
