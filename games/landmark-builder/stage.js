// 모든 나라가 함께 쓰는 입체 무대: 하늘·해·카메라·불꽃·움직임·사진
import * as THREE from '../entry-playground/vendor/three/three.module.min.js';
export { THREE };
export const C = (h) => new THREE.Color(h);
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const unit = new THREE.BoxGeometry(1, 1, 1), dm = new THREE.Object3D(), UP = V(0, 1, 0);

export function createStage(box, { day, night, view: first, shadow = 34, sunAt = [-34, 42, 26] }) {
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  box.append(R.domElement);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, 0.5, 600);
  const look = { top: C(day[0]), bot: C(day[1]), hemi: 1.5, sun: 3, sunC: C('#FFDCA8'), near: 70, far: 210, stars: 0 }, NIGHT = night && { top: C(night[0]), bot: C(night[1]) };
  S.fog = new THREE.Fog(day[1], look.near, look.far);
  const U = { top: { value: look.top.clone() }, bot: { value: look.bot.clone() } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float h; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(-0.02, 0.55, h)), 1.0);\n#include <colorspace_fragment>\n}' })); dome.frustumCulled = false; S.add(dome);
  const hemi = new THREE.HemisphereLight('#FFF3DC', '#8FA070', 1.5); S.add(hemi);
  const sun = new THREE.DirectionalLight('#FFDCA8', 3); sun.position.set(...sunAt); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: shadow + 6, bottom: 8 - shadow, near: 5, far: 130 }); S.add(sun);
  const im = (g, m, n, cast = true, into = S) => { const x = new THREE.InstancedMesh(g, m, n); x.castShadow = cast; x.receiveShadow = true; x.frustumCulled = false; into.add(x); return x; };

  const sp = []; for (let i = 0; i < 260; i++) { const a = rnd() * 6.28, u = 0.12 + rnd() * 0.8, r = Math.sqrt(1 - u * u) * 380; sp.push(Math.cos(a) * r, u * 380, Math.sin(a) * r); }
  const starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starM = new THREE.PointsMaterial({ color: '#FFE9BE', size: 2.2, transparent: true, opacity: 0, depthWrite: false, fog: false, sizeAttenuation: true }); S.add(new THREE.Points(starG, starM));

  // 먼지 · 불꽃놀이(같은 알갱이)
  const NPt = 900, pp = new Float32Array(NPt * 3).fill(-999), pc = new Float32Array(NPt * 3), pv = Array.from({ length: NPt }, () => ({ life: 0 })); let pi = 0;
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false })); pts.frustumCulled = false; S.add(pts);
  function spark(x, y, z, n, sp, color, life, grav) { for (let i = 0; i < n; i++) { const k = pi++ % NPt, a = rnd() * 6.28, u = rnd() * 2 - 1, r = Math.sqrt(1 - u * u), s = sp * (0.6 + rnd() * 0.4); pp.set([x, y, z], k * 3); const c = C(color); pc.set([c.r, c.g, c.b], k * 3); pv[k] = { life, x: Math.cos(a) * r * s, y: u * s, z: Math.sin(a) * r * s, g: grav }; } pg.attributes.color.needsUpdate = true; }

  // ───── 카메라: 끌면 둘러보고, 두 손가락·휠로 가까이 ─────
  const view = { x: 0, z: 0, wide: 0, ...first }, to = { ...view }; let auto = true, zoom = 1, left = 0, low = 0, start = null;
  const ptr = new Map(); let pin = 0; const el = R.domElement; el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, e); el.setPointerCapture(e.pointerId); auto = false; start = ptr.size === 1 ? [e.clientX, e.clientY] : null; });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, (e) => { ptr.delete(e.pointerId); pin = 0; if (n === 'pointerup' && start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 8) E.onTap?.(); start = null; });
  el.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId); if (!p) return;
    if (ptr.size === 1) { to.az -= (e.clientX - p.clientX) * 0.006; to.el = Math.min(1.1, Math.max(0.05, to.el + (e.clientY - p.clientY) * 0.004)); }
    ptr.set(e.pointerId, e);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pin) zoom = Math.min(1.7, Math.max(0.45, zoom * pin / d)); pin = d; }
  });
  el.addEventListener('wheel', (e) => { e.preventDefault(); zoom = Math.min(1.7, Math.max(0.45, zoom * (1 + e.deltaY * 0.001))); }, { passive: false });
  function size() {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); el.style.width = w + 'px'; el.style.height = h + 'px'; cam.aspect = w / h;
    if (left || low) cam.setViewOffset(w, h, -left / 2, low / 2, w, h); else cam.clearViewOffset();
    E.onSize?.(R.getPixelRatio() * h / 860); cam.updateProjectionMatrix(); if (T > 0 && !dead) draw();   // 크기가 바뀌면 그림이 지워져서 바로 다시 그려요
  }

  let swingT = 0, nightK = 0, nightTo = 0, last = performance.now(), T = 0, shadowFrames = 3, fw = 0, fwNext = 0, dead = false; const anims = new Set();
  const dirty = () => { shadowFrames = 2; };
  function light() {
    const n = nightK; U.top.value.copy(look.top); U.bot.value.copy(look.bot); if (NIGHT) { U.top.value.lerp(NIGHT.top, n); U.bot.value.lerp(NIGHT.bot, n); }
    S.fog.color.copy(U.bot.value); S.fog.near = look.near; S.fog.far = look.far; sun.color.copy(look.sunC);
    hemi.intensity = look.hemi - n * 1.15; sun.intensity = look.sun - n * 2.55; starM.opacity = Math.max(n, look.stars); E.onNight?.(n);
  }
  const draw = () => (E.draw ? E.draw(S, cam) : R.render(S, cam));
  function frame(ms) {
    if (dead) return; const dt = Math.min(0.05, (ms - last) / 1000); last = ms; T += dt;
    if (auto && !calm) to.az = E.swing ? E.swing[0] + Math.sin((swingT += dt) * 0.16) * E.swing[1] : to.az + dt * 0.07; if (E.swing) to.az = Math.max(E.swing[0] - 0.95, Math.min(E.swing[0] + 0.95, to.az));
    const e = 1 - Math.pow(0.02, dt); for (const k in view) view[k] += (to[k] - view[k]) * e;
    const narrow = cam.aspect < 0.95 ? 1.12 : E.flat && cam.aspect > 1.9 ? E.flat : 1, d = Math.max(view.d * narrow, view.wide / (0.325 * cam.aspect)) * zoom;
    cam.position.set(view.x + Math.sin(view.az) * Math.cos(view.el) * d, Math.max(0.7, view.y + Math.sin(view.el) * d - 1), view.z + Math.cos(view.az) * Math.cos(view.el) * d); cam.lookAt(view.x, view.y, view.z);
    if (Math.abs(nightTo - nightK) > 0.001) { nightK += Math.sign(nightTo - nightK) * Math.min(Math.abs(nightTo - nightK), dt * 0.7); light(); }
    for (const a of [...anims]) { a.t += dt; const k = Math.min(1, a.t / a.len); a.f(k); if (k >= 1) { anims.delete(a); a.done(); } }
    E.onFrame?.(dt, T, e);
    if (fw && T > fwNext && !calm) { fwNext = T + 0.7; spark((rnd() - 0.5) * 44, 24 + rnd() * 12, -14 - rnd() * 12, 90, 7, ['#FFD25A', '#FF8A5C', '#FFF0C4', '#F29BB0', '#A8D67A'][fw++ % 5], 1.7, 3); }
    pv.forEach((p, i) => { if (p.life > 0) { p.life -= dt; p.y -= p.g * dt; p.x *= 0.985; p.z *= 0.985; pp[i * 3] += p.x * dt; pp[i * 3 + 1] += p.y * dt; pp[i * 3 + 2] += p.z * dt; if (p.life <= 0) pp[i * 3 + 1] = -999; } }); pg.attributes.position.needsUpdate = true;
    if (shadowFrames > 0 || anims.size) { R.shadowMap.needsUpdate = true; shadowFrames--; }
    draw(); requestAnimationFrame(frame);
  }
  const anim = (len, f) => new Promise((done) => anims.add({ t: 0, len: calm ? 0.01 : len, f, done }));
  // 위에서 내려놓는 느낌: 내려와서 살짝 튀어요
  function drop(o, h, dustY, r = 3, len = 0.62, cx = 0, cz = 0, land = null) {
    o.position.y = h; let hit = false;
    return anim(len, (k) => {
      const a = 0.72; let y; if (k < a) { const q = k / a; y = h * (1 - q * q); } else { const q = (k - a) / (1 - a); y = Math.sin(q * Math.PI) * h * 0.035; }
      if (k >= a && !hit) { hit = true; E.onHit?.(); if (land) land(); else if (!calm) for (let i = 0; i < 6; i++) spark(cx + Math.cos(i) * r, dustY, cz + Math.sin(i) * r, 5, 1.6, '#FFE7B8', 0.6, -0.4); }
      o.position.y = k >= 1 ? 0 : y; dirty();
    });
  }
  const wipe = (g) => { g.children.slice().forEach((c) => { g.remove(c); c.traverse((x) => { if (x.isInstancedMesh) x.dispose(); if (x.geometry && x.geometry !== unit && !x.geometry.userData.keep) x.geometry.dispose(); }); }); dirty(); };
  const ro = new ResizeObserver(size);
  const E = {
    R, hemi, sky: U, dome, S, look, light, spark, anim, drop, dirty, wipe, im, size, onHit: null, onTap: null, onFrame: null, onNight: null, onSize: null, canvas: el, debug: R.info,
    setPad(l, b) { left = l; low = b; size(); },
    focus(f, spin) { const { az, ...rest } = f; Object.assign(to, { x: 0, z: 0, wide: 0 }, rest); zoom = 1; auto = !!spin; if (!spin) { view.az = Math.atan2(Math.sin(view.az), Math.cos(view.az)); to.az = az; } },
    night(v) { nightTo = v ? 1 : 0; }, isNight: () => nightTo === 1,
    fireworks(v) { fw = v ? 1 : 0; fwNext = 0; },
    shot() { draw(); return el; },
    end() { dead = true; ro.disconnect(); R.dispose(); R.forceContextLoss(); el.remove(); },
  };
  size(); ro.observe(box); requestAnimationFrame(frame); return E;
}
