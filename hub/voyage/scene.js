// 🎬 배 여행 화면이 함께 쓰는 입체 무대: 하늘 · 해 · 카메라 · 느린 기기 자동 조절 · 모양 도구(K)
//   const E = makeScene(box, { sky:[위, 아래], sun:[x,y,z], cam:{ az, el, d, x, y, z }, area }); E.onFrame = (dt, T) => {}; E.end()
import * as THREE from '../../games/entry-playground/vendor/three/three.module.min.js';
import { rng, calm as reduced } from '../3d/stage.js';
export { THREE };
export const C = (h) => new THREE.Color(h);
export const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const CALM = 'bb.calm';
export const isCalm = () => { try { const v = localStorage.getItem(CALM); return v == null ? reduced : v === '1'; } catch { return reduced; } };
export const setCalm = (v) => { try { localStorage.setItem(CALM, v ? '1' : '0'); } catch { /* 이번만 */ } };

const dm = new THREE.Object3D();
export const G = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), cone: (r, h, n = 12) => new THREE.ConeGeometry(r, h, n),
  ball: (r, n = 16) => new THREE.SphereGeometry(r, n, Math.max(6, Math.round(n * 0.65))), rock: (r, d = 0) => new THREE.IcosahedronGeometry(r, d),
};
export const put = (g, geo, m, x = 0, y = 0, z = 0, o = {}) => { const k = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); k.position.set(x, y, z); if (o.r) k.rotation.set(...o.r); if (o.s) k.scale.set(...o.s); k.castShadow = o.cast !== false; k.receiveShadow = true; g.add(k); return k; };
// 같은 모양 여러 개를 한 번에. each(항목, 번호, 자리 도구)
export function many(g, geo, m, list, each, cols) {
  const x = new THREE.InstancedMesh(geo, typeof m === 'string' ? mat(m) : m, Math.max(1, list.length)); x.count = list.length; x.castShadow = x.receiveShadow = true; x.frustumCulled = false;
  list.forEach((p, i) => { dm.position.set(0, 0, 0); dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); each(p, i, dm); dm.updateMatrix(); x.setMatrixAt(i, dm.matrix); if (cols) x.setColorAt(i, C(typeof cols === 'function' ? cols(p, i) : cols[i % cols.length])); });
  g.add(x); return x;
}
// 움직이지 않는 물건의 조각들을 한 덩어리로 합쳐요(그리는 횟수를 줄여 느린 태블릿도 가볍게). 빛나는 것·그림이 붙은 것은 그대로 둬요
export function bake(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), P = [], N = [], K = [], gone = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(), mx = new THREE.Matrix4(), one = new THREE.Matrix4(), cc = new THREE.Color();
  g.traverse((m) => { const t = m.material; if (!m.isMesh || !m.visible || !t || Array.isArray(t) || !t.isMeshStandardMaterial || t.map || t.transparent || t.flatShading || t.vertexColors || t.side !== THREE.FrontSide || t.emissive.getHex() || t.roughness < 0.6) return; const e = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = e.attributes.position, n = e.attributes.normal; if (p.count * (m.count || 1) > 20000) return;
    for (let k = 0; k < (m.isInstancedMesh ? m.count : 1); k++) { mx.multiplyMatrices(inv, m.matrixWorld); cc.copy(t.color); if (m.isInstancedMesh) { m.getMatrixAt(k, one); mx.multiply(one); if (m.instanceColor) { m.getColorAt(k, cc); cc.multiply(t.color); } } n3.getNormalMatrix(mx); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mx); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); K.push(cc.r, cc.g, cc.b); } } gone.push(m); });
  for (const m of gone) { m.removeFromParent(); m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); } if (!P.length) return g; const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); e.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); const m = new THREE.Mesh(e, mat('#fff', { vertexColors: true })); m.castShadow = m.receiveShadow = true; g.add(m); return g;
}
export const disc = (g, r, c, y = 0) => put(g, new THREE.CircleGeometry(r, 56), mat(c, { roughness: 1 }), 0, y, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
// 높이 함수로 만드는 각진 언덕
export function terrain(g, w, d, nx, nz, high, color, x0 = 0, z0 = 0) {
  const p = new THREE.PlaneGeometry(w, d, nx, nz); p.rotateX(-Math.PI / 2); const a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, high(a.getX(i) + x0, a.getZ(i) + z0));
  const q = p.toNonIndexed(), n = q.attributes.position, cs = new Float32Array(n.count * 3); q.computeVertexNormals();
  for (let i = 0; i < n.count; i += 3) { const c = C(color(n.getX(i) + x0, (n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3)); for (let j = 0; j < 3; j++) cs.set([c.r, c.g, c.b], (i + j) * 3); }
  q.setAttribute('color', new THREE.BufferAttribute(cs, 3)); return put(g, q, mat('#fff', { vertexColors: true, flatShading: true }), x0, 0, z0);
}
export function trees(g, list, cols, trunk = '#8A6A48') {
  const s = list.map((_, i) => 0.8 + (i * 37 % 10) * 0.07); many(g, G.cyl(0.18, 0.34, 2, 7), trunk, list, ([x, z], i, d) => { d.position.set(x, s[i], z); d.scale.setScalar(s[i]); });
  const f = list.flatMap((p, i) => [[p, i, 0, 2.8, 0, 1.3], [p, i, 0.8, 2.3, 0.3, 1], [p, i, -0.75, 2.3, -0.3, 0.95]]); many(g, G.rock(1, 1), mat('#fff', { flatShading: true }), f, ([[x, z], i, a, y, b, r], _, d) => { d.position.set(x + a * s[i], y * s[i], z + b * s[i]); d.scale.setScalar(r * s[i]); d.rotation.y = i; }, (p) => cols[p[1] % cols.length]);
}
export function hills(g, cols, low = 7, high = 16, r0 = 150, seed = 5) { const r = rng(seed); many(g, G.ball(1, 20), '#fff', Array.from({ length: 16 }, (_, i) => i), (i, _, d) => { const a = i / 16 * 6.283, q = r0 + r() * 40; d.position.set(Math.sin(a) * q, -4, Math.cos(a) * q); d.scale.set(38 + r() * 26, low + r() * (high - low), 34); }, cols); }
export function clouds(g, seed = 7) {
  const r = rng(seed), all = new THREE.Group(), m = mat('#FFFFFF', { flatShading: true, emissive: '#FFE9CC', emissiveIntensity: 0.25 }), L = []; g.add(all);
  for (let i = 0; i < 9; i++) { const x = -96 + i * 25, y = 34 + r() * 18, z = -90 - r() * 30; for (let j = 0; j < 5; j++) L.push([x + (j * 2.7 - 5) * 1.3, y + r() * 0.6, z + r() * 2, 2.2 + r() * 1.8]); }
  many(all, G.rock(1, 1), m, L, ([x, y, z, s], _, d) => { d.position.set(x, y, z); d.scale.set(s * 1.3, s * 0.6, s); }).castShadow = false; return all;
}
// 바다: 물결은 그림 카드가 움직여요(느린 태블릿도 가볍게)
export function sea(w, d, color = '#4FA9B8', cell = 3) {
  const p = new THREE.PlaneGeometry(w, d, Math.round(w / cell), Math.round(d / cell)); p.rotateX(-Math.PI / 2); const m = mat(color, { flatShading: true, roughness: 0.3, metalness: 0.05 }), u = { value: 1 };
  m.onBeforeCompile = (s) => { s.uniforms.uT = u; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; transformed.y += sin(position.x*0.35+uT)*0.13 + sin(position.z*0.5-uT*1.3+position.x*0.13)*0.14;'); };
  const k = new THREE.Mesh(p, m); k.receiveShadow = true; k.userData.wave = (T) => { u.value = T; }; return k;
}
// 국기 그림(파일)을 천에. 다 불러오면 저절로 바뀌어요
const loader = new THREE.TextureLoader();
export function flagTexture(cc) { const t = loader.load(new URL(`./flags/${cc}.webp`, import.meta.url).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function flagPole(g, cc, x, y, z, k = 1) {
  const t = flagTexture(cc), f = new THREE.Mesh(new THREE.PlaneGeometry(2 * k, 1.42 * k, 10, 1), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.25 })), a = f.geometry.attributes.position;
  put(g, G.cyl(0.07 * k, 0.09 * k, 3.4 * k, 8), '#4A3426', x, y + 1.7 * k, z); for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) / k + 1) * 2.6) * 0.12 * k); f.geometry.computeVertexNormals(); f.position.set(x + 1.04 * k, y + 2.68 * k, z); f.rotation.x = -0.3; f.castShadow = true; g.add(f); return f;
}

export function makeScene(box, { fov = 36, sky = ['#EDC493', '#FFF2DA'], sun: sunAt = [-26, 42, 34], cam: first = {}, area = 40, near = 80, far = 240, drag = false, still = false } = {}) {
  let R; try { R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  R.localClippingEnabled = true; R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const el = R.domElement; box.replaceChildren(el); el.setAttribute('aria-hidden', 'true');
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, 0.5, 600); S.fog = new THREE.Fog(sky[1], near, far);
  S.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C(sky[0]) }, bot: { value: C(sky[1]) } },
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float h; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(-0.02, 0.55, h)), 1.0);\n#include <colorspace_fragment>\n}' })));
  S.add(new THREE.HemisphereLight('#FFF6E8', '#D9B48C', 1.9)); const sun = new THREE.DirectionalLight('#FFE3BE', 2.5); sun.position.set(...sunAt); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 5, far: 190 }); S.add(sun, sun.target);

  const view = { az: 0.1, el: 0.14, d: 60, x: 0, y: 5, z: 0, ...first }, to = { ...view }, ptr = new Map(); let zoom = 1, pin = 0, level = 0, slow = 0, last = 0, T = 1, n = 0, dead = false, shade = 3;
  if (drag) {   // 지도: 끌어서 옮기고 두 손가락·바퀴로 가까이
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, e); el.setPointerCapture(e.pointerId); });
    for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, (e) => { ptr.delete(e.pointerId); pin = 0; });
    el.addEventListener('pointermove', (e) => { const p = ptr.get(e.pointerId); if (!p) return; if (ptr.size === 1) { const k = to.d * zoom * 0.0013; to.x = Math.max(-64, Math.min(64, to.x - (e.clientX - p.clientX) * k)); to.z = Math.max(-28, Math.min(32, to.z - (e.clientY - p.clientY) * k * 1.3)); } ptr.set(e.pointerId, e); if (ptr.size === 2) { const [a, b] = [...ptr.values()], q = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pin) zoom = Math.min(2.2, Math.max(0.4, zoom * pin / q)); pin = q; } });
    el.addEventListener('wheel', (e) => { e.preventDefault(); zoom = Math.min(2.2, Math.max(0.4, zoom * (1 + e.deltaY * 0.001))); }, { passive: false });
  }
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, [2, 1.4, 1, 0.75][level])); R.setSize(w, h, false); el.style.cssText += ';width:100%;height:100%;display:block'; cam.aspect = w / h; cam.updateProjectionMatrix(); shade = 2; if (n) R.render(S, cam); };   // 크기를 바꾸면 화면이 지워지니 바로 다시 그려요(번쩍임 없이)
  const E = {
    S, cam, view, sun, canvas: el, onFrame: null, get calm() { return E.quiet; }, quiet: isCalm(),
    shade() { shade = 2; }, look(f) { Object.assign(view, f); Object.assign(to, view); place(); cam.updateMatrixWorld(); },
    go(f, now) { Object.assign(to, f); zoom = 1; if (now) Object.assign(view, to); },
    // 입체 자리 → 화면 자리(px)
    at(x, y, z) { const v = new THREE.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * box.clientWidth, y: (1 - v.y) / 2 * box.clientHeight, back: v.z > 1 }; },
    // 지금 장면을 사진으로(가운데를 가로 w · 세로 h 에 맞춰요)
    snap(w, h, v) {   // 사진: 화면이 세로여도 늘 같은 가로 구도(v)로 찍고 화면은 그대로 돌려놓아요
      const old = { ...view }, z = zoom, a = cam.aspect; if (v) { Object.assign(view, v); zoom = 1; } place(); cam.aspect = w / h; cam.updateProjectionMatrix(); R.render(S, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(el, 0, 0, w, h);
      Object.assign(view, old); zoom = z; cam.aspect = a; cam.updateProjectionMatrix(); place(); R.render(S, cam); return c.toDataURL('image/webp', 0.82);
    },
    end() { dead = true; ro.disconnect(); S.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); R.dispose(); R.forceContextLoss(); el.remove(); },
  };
  const place = () => { const d = view.d * zoom; cam.position.set(view.x + Math.sin(view.az) * Math.cos(view.el) * d, Math.max(0.9, view.y + Math.sin(view.el) * d - 1), view.z + Math.cos(view.az) * Math.cos(view.el) * d); if (E.floor) cam.position.y = Math.max(cam.position.y, E.floor(cam.position.x, cam.position.z) + 1); cam.lookAt(view.x, view.y, view.z); };
  function frame(ms) {
    if (dead) return; requestAnimationFrame(frame); if (document.hidden) { last = ms; return; }
    const raw = last ? (ms - last) / 1000 : 0.016, dt = Math.min(0.05, raw); last = ms; if (!E.quiet) T += dt; n++;
    const e = E.quiet ? 1 : 1 - Math.pow(0.05, dt); for (const k in view) view[k] += (to[k] - view[k]) * e; place();
    E.onFrame?.(dt, T); if (dead) return;   // 걷다가 앱이 열리면 이 장면은 이미 닫혔어요
    if (shade > 0 || (!still && level < 2 && n % 3 === 0)) { R.shadowMap.needsUpdate = true; shade--; }
    R.render(S, cam);
    if (raw < 0.25) { slow = raw > 0.036 ? slow + raw : Math.max(0, slow - raw * 0.5); if (slow > 1.8 && level < 3) { level++; slow = 0; size(); } }
  }
  const ro = new ResizeObserver(size); size(); ro.observe(box); place(); requestAnimationFrame(frame); return E;
}
