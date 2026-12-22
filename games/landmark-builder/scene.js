// 파리 풍경과 에펠탑. 1칸 = 진짜 10m
import * as THREE from '../entry-playground/vendor/three/three.module.min.js';
import { PAINT } from './missions.js';

const C = (h) => new THREE.Color(h);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ───── 철골: 막대 목록 [시작, 끝, 굵기] 을 만들어 한 번에 그려요 ─────
function tube(out, A, B, t, n = 1) {        // A·B = 네모 네 꼭짓점(아래·위), 옆면마다 X자
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    out.push([A[i], B[i], t], [B[i], B[j], t * 0.7]);
    for (let k = 0; k < n; k++) {
      const p = (a, b, u) => a.clone().lerp(b, u);
      const a0 = p(A[i], A[j], k / n), a1 = p(A[i], A[j], (k + 1) / n), b0 = p(B[i], B[j], k / n), b1 = p(B[i], B[j], (k + 1) / n);
      out.push([a0, b1, t * 0.45], [a1, b0, t * 0.45]);
    }
  }
}
const sq = (cx, cz, s, y) => [V(cx - s, y, cz - s), V(cx + s, y, cz - s), V(cx + s, y, cz + s), V(cx - s, y, cz + s)];
const legHalf = (y) => 3.5 + 2.75 * Math.pow(1 - y / 6, 1.35);     // 다리 바깥 너비 절반
function legSticks() {
  const out = [], ys = [0, 1.2, 2.4, 3.6, 4.8, 6];
  for (let i = 0; i < 5; i++) {
    const f = (y) => { const h = legHalf(y), s = 1.25 - y * 0.05; return sq(h - s, h - s, s, y); };
    tube(out, f(ys[i]), f(ys[i + 1]), 0.17, 2);
  }
  return out;
}
function floorSticks(w0, w1, y, h = 2) {
  const out = [], a = w0 / 20, b = w1 / 20;
  if (w0 > 40) {                                      // 아래쪽은 기둥 넷
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const f = (u, yy) => { const s = u * 0.3; return sq(sx * (u - s), sz * (u - s), s, yy); };
      const mid = (a + b) / 2;
      tube(out, f(a, y), f(mid, y + h / 2), 0.14); tube(out, f(mid, y + h / 2), f(b, y + h), 0.14);
    }
    const B = sq(0, 0, b, y + h); for (let i = 0; i < 4; i++) out.push([B[i], B[(i + 1) % 4], 0.1]);
  } else {
    const m = (a + b) / 2;
    tube(out, sq(0, 0, a, y), sq(0, 0, m, y + h / 2), 0.13, a > 1.2 ? 2 : 1);
    tube(out, sq(0, 0, m, y + h / 2), sq(0, 0, b, y + h), 0.13, a > 1.2 ? 2 : 1);
  }
  return out;
}
const unit = new THREE.BoxGeometry(1, 1, 1), dm = new THREE.Object3D(), UP = V(0, 1, 0);
function sticks(list, m) {
  const im = new THREE.InstancedMesh(unit, m, list.length);
  list.forEach(([a, b, t], i) => {
    const d = b.clone().sub(a), len = d.length();
    dm.position.copy(a).addScaledVector(d, 0.5); dm.quaternion.setFromUnitVectors(UP, d.normalize()); dm.scale.set(t, len, t);
    dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
  });
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im;
}
function ghostLines(list, m) {
  const p = []; list.forEach(([a, b, t]) => { if (t > 0.06) p.push(a.x, a.y, a.z, b.x, b.y, b.z); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return new THREE.LineSegments(g, m);
}

// ───── 건물 벽 그림: 창문·발코니 (낮 그림 + 밤에 빛나는 창) ─────
function facade() {
  const mk = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; return [c, c.getContext('2d')]; };
  const [c, g] = mk(), [e, h] = mk();
  g.fillStyle = '#F3E3C6'; g.fillRect(0, 0, 256, 256); h.fillStyle = '#000'; h.fillRect(0, 0, 256, 256);
  g.fillStyle = '#E2CDA8'; for (let y = 0; y < 256; y += 51) g.fillRect(0, y, 256, 4);
  for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) {
    const x = 12 + k * 42, y = 12 + r * 51, hh = r === 4 ? 36 : 30;
    g.fillStyle = '#FFF8EA'; g.fillRect(x - 3, y - 3, 24, hh + 5);
    g.fillStyle = r === 4 ? '#A8553F' : '#7A6A58'; g.fillRect(x, y, 18, hh);
    g.fillStyle = '#FFF8EA'; g.fillRect(x + 8, y, 2, hh);
    if (r === 1 || r === 3) { g.fillStyle = '#5A4636'; g.fillRect(x - 6, y + hh - 6, 30, 2); for (let q = 0; q < 8; q++) g.fillRect(x - 5 + q * 4, y + hh - 6, 1, 8); }
    if (rnd() > 0.4) { h.fillStyle = rnd() > 0.5 ? '#FFC766' : '#FFB04A'; h.fillRect(x, y, 18, hh); }
  }
  return [c, e].map((x) => { const t = new THREE.CanvasTexture(x); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; });
}

export function createParis(box) {
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  box.append(R.domElement);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, 0.5, 600);
  S.fog = new THREE.Fog('#FBE3BD', 70, 210);

  // 하늘: 낮(노을빛) ↔ 밤(따뜻한 어둠)
  const DAY = { top: C('#F2B872'), bot: C('#FFF0D2') }, NIGHT = { top: C('#120B08'), bot: C('#6B3620') };
  const U = { top: { value: DAY.top.clone() }, bot: { value: DAY.bot.clone() } };
  S.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float h; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(-0.02, 0.55, h)), 1.0);\n#include <colorspace_fragment>\n}' })));
  const hemi = new THREE.HemisphereLight('#FFF3DC', '#8FA070', 1.5); S.add(hemi);
  const sun = new THREE.DirectionalLight('#FFDCA8', 3); sun.position.set(-34, 42, 26); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 40, bottom: -26, near: 5, far: 130 }); S.add(sun);
  const glow = new THREE.PointLight('#FFB550', 0, 60, 1.2); glow.position.set(0, 8, 0); S.add(glow);

  // 땅 · 잔디밭 · 길 · 센강
  const plane = (w, d, c, x, z, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; S.add(m); return m; };
  plane(500, 500, '#D9C59A', 0, 0, -0.06);
  plane(20, 20, '#EAD7AE', 0, 0, 0);
  for (let i = 0; i < 4; i++) for (const x of [-6, 6]) plane(8.4, 10, i % 2 ? '#93B567' : '#9DBE6F', x, 17 + i * 11.4, 0.01);
  plane(3, 46, '#F1E2BF', 0, 34, 0.015);
  const water = plane(500, 13, '#7FB8A4', 0, -26, -0.03); water.material.roughness = 0.25;
  for (const z of [-19.2, -32.8]) { const q = new THREE.Mesh(new THREE.BoxGeometry(500, 0.7, 0.7), mat('#CDB68D')); q.position.set(0, 0.2, z); q.receiveShadow = true; S.add(q); }
  // 다리
  const bridge = new THREE.Group(); S.add(bridge);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4, 0.4, 15), mat('#E6D2A8')); deck.position.set(0, 0.75, -26); deck.castShadow = deck.receiveShadow = true; bridge.add(deck);
  for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.16, 6, 14, Math.PI), mat('#CDB68D')); a.position.set(2, -0.8, -31 + i * 3.4); a.rotation.y = Math.PI / 2; bridge.add(a); }

  // 파리 건물(여러 채를 한 번에)
  const [wallT, litT] = facade();
  const wallM = mat('#FFFFFF', { map: wallT, emissive: '#FFFFFF', emissiveMap: litT, emissiveIntensity: 0 });
  const spots = [];
  const row = (x0, z0, dx, dz, n, ry) => { for (let i = 0; i < n; i++) spots.push([x0 + dx * i, z0 + dz * i, ry]); };
  for (const s of [-1, 1]) { row(s * 19, 11, 0, 5.2, 10, s * Math.PI / 2); row(s * 25.5, 8, 0, 5.6, 9, s * Math.PI / 2); row(s * 14, -14.5, s * 5.2, 0, 8, 0); row(s * 32, 4, 0, 6, 10, 0); }
  row(-55, -38, 5.3, 0, 22, 0); row(-58, -44, 5.7, 0, 21, 0); row(-60, -51, 6, 0, 21, 0);
  const cols = ['#FFF6E4', '#F6DFC0', '#FBE9CF', '#F3D3B4', '#FFFFFF'];
  const roofG = new THREE.CylinderGeometry(0.56, 0.72, 1, 4, 1); roofG.rotateY(Math.PI / 4);
  const im = (g, m, n, cast = true) => { const x = new THREE.InstancedMesh(g, m, n); x.castShadow = cast; x.receiveShadow = true; x.frustumCulled = false; S.add(x); return x; };
  const wall = im(unit, wallM, spots.length), roof = im(roofG, mat('#8C8071', { flatShading: true }), spots.length), chim = im(unit, mat('#C87850'), spots.length * 3);
  spots.forEach(([x, z, ry], i) => {
    const h = 2.1 + rnd() * 0.9 + (Math.abs(z) > 36 ? rnd() * 1.4 : 0), w = 4.9, d = 3.6;
    dm.rotation.set(0, ry, 0); dm.position.set(x, h / 2, z); dm.scale.set(w, h, d); dm.updateMatrix(); wall.setMatrixAt(i, dm.matrix); wall.setColorAt(i, C(cols[(i * 7) % 5]));
    dm.position.y = h + 0.4; dm.scale.set(w, 0.8, d); dm.updateMatrix(); roof.setMatrixAt(i, dm.matrix);
    for (let k = 0; k < 3; k++) { const o = (k - 1) * 1.3, c = Math.cos(ry), s = Math.sin(ry); dm.position.set(x + o * c, h + 1, z - o * s); dm.scale.set(0.3, 0.55, 0.45); dm.updateMatrix(); chim.setMatrixAt(i * 3 + k, dm.matrix); }
  });
  // 가로수
  const trees = [];
  for (const s of [-1, 1]) { for (let i = 0; i < 22; i++) trees.push([s * 11.6, 13 + i * 2.1], [s * 13.8, 12.4 + i * 2.1]); for (let i = 0; i < 24; i++) trees.push([s * (4.5 + i * 2.3), -17.6], [s * (4.5 + i * 2.3), -34.4]); for (let i = 0; i < 9; i++) trees.push([s * (10.5 + rnd() * 5), -10 + rnd() * 17]); }
  const crown = im(new THREE.IcosahedronGeometry(1, 1), mat('#FFFFFF', { flatShading: true }), trees.length * 2), trunk = im(new THREE.CylinderGeometry(0.09, 0.13, 1, 6), mat('#7C5638'), trees.length);
  const greens = ['#7FA650', '#8DB35A', '#6F9A4C', '#A3B85A', '#D7A548'];
  trees.forEach(([x, z], i) => {
    const s = 0.8 + rnd() * 0.35; dm.rotation.set(0, rnd() * 6, 0);
    dm.position.set(x, 0.5, z); dm.scale.set(1, 1, 1); dm.updateMatrix(); trunk.setMatrixAt(i, dm.matrix);
    dm.position.set(x, 1.45, z); dm.scale.set(s, s, s); dm.updateMatrix(); crown.setMatrixAt(i * 2, dm.matrix);
    dm.position.set(x + 0.3, 2.05, z + 0.15); dm.scale.setScalar(s * 0.68); dm.updateMatrix(); crown.setMatrixAt(i * 2 + 1, dm.matrix);
    const c = C(greens[Math.floor(rnd() * 5)]); crown.setColorAt(i * 2, c); crown.setColorAt(i * 2 + 1, c.clone().multiplyScalar(1.12));
  });
  // 가로등 · 소풍 나온 사람들
  const lamps = []; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) lamps.push([s * 1.9, 13 + i * 5]);
  const pole = im(new THREE.CylinderGeometry(0.04, 0.06, 1.5, 6), mat('#4A3426'), lamps.length), bulbM = mat('#FFF3D0', { emissive: '#FFC04D', emissiveIntensity: 0 }), bulb = im(new THREE.SphereGeometry(0.16, 8, 6), bulbM, lamps.length, false);
  lamps.forEach(([x, z], i) => { dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.position.set(x, 0.75, z); dm.updateMatrix(); pole.setMatrixAt(i, dm.matrix); dm.position.y = 1.6; dm.updateMatrix(); bulb.setMatrixAt(i, dm.matrix); });
  const NP = 46, bodyI = im(new THREE.CapsuleGeometry(0.13, 0.26, 3, 8), mat('#FFFFFF'), NP), headI = im(new THREE.SphereGeometry(0.13, 10, 8), mat('#F3C7A5'), NP);
  const ppl = Array.from({ length: NP }, (_, i) => ({ x: (rnd() - 0.5) * (i < 22 ? 2.4 : 17), z: 12 + rnd() * 34, v: i < 22 ? (rnd() > 0.5 ? 1 : -1) * (0.25 + rnd() * 0.3) : 0 }));
  ppl.forEach((_, i) => bodyI.setColorAt(i, C(['#D9604C', '#F2C14E', '#5F9A6A', '#FFF8EC', '#E07C95', '#9C6B4A'][i % 6])));
  function people(t) { ppl.forEach((p, i) => { const z = p.v ? 12 + ((p.z - 12 + p.v * t) % 34 + 34) % 34 : p.z, j = p.v ? Math.abs(Math.sin(t * 6 + i)) * 0.05 : 0; dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.position.set(p.x, 0.27 + j, z); dm.updateMatrix(); bodyI.setMatrixAt(i, dm.matrix); dm.position.y = 0.66 + j; dm.updateMatrix(); headI.setMatrixAt(i, dm.matrix); }); bodyI.instanceMatrix.needsUpdate = headI.instanceMatrix.needsUpdate = true; }
  people(0);
  // 유람선 · 열기구 · 구름
  const boat = new THREE.Group(); S.add(boat); boat.position.set(-20, 0.15, -24.5);
  for (const [w, h, d, y, c] of [[5, 0.6, 1.5, 0.2, '#C8442F'], [3.6, 0.6, 1.1, 0.8, '#FFF8EC'], [3.8, 0.12, 1.3, 1.15, '#F2C14E']]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.y = y; m.castShadow = true; boat.add(m); }
  const balloons = [[-25, 21, -30, '#D9604C', '#FFF3DC'], [30, 26, -42, '#E9A93A', '#FFF8EC']].map(([x, y, z, a, b]) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.userData.y = y;
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(2.6, 5, 16, i * Math.PI / 5, Math.PI / 5), mat(i % 2 ? a : b)); m.scale.y = 1.15; g.add(m); }
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), mat('#9C6B4A')); k.position.y = -4.3; g.add(k);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(sticks([[V(sx * 0.4, -4, sz * 0.4), V(sx * 1.4, -2.2, sz * 1.4), 0.05]], mat('#4A3426')));
    S.add(g); return g;
  });
  const clouds = new THREE.Group(); S.add(clouds); const cm = mat('#FFFFFF', { flatShading: true, roughness: 1, emissive: '#FFE9CC', emissiveIntensity: 0.25 });
  for (let i = 0; i < 12; i++) { const c = new THREE.Group(); for (let j = 0; j < 5; j++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 + rnd() * 1.8, 1), cm); m.position.set(j * 2.7 - 5, rnd() * 1.1, rnd() * 2); c.add(m); } c.position.set(-110 + i * 20, 28 + rnd() * 20, -78 - rnd() * 40); c.scale.set(1.3, 0.6, 1); clouds.add(c); }

  const sp = []; for (let i = 0; i < 260; i++) { const a = rnd() * 6.28, u = 0.12 + rnd() * 0.8, r = Math.sqrt(1 - u * u) * 380; sp.push(Math.cos(a) * r, u * 380, Math.sin(a) * r); }
  const starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starM = new THREE.PointsMaterial({ color: '#FFE9BE', size: 2.2, transparent: true, opacity: 0, depthWrite: false, fog: false, sizeAttenuation: true }); S.add(new THREE.Points(starG, starM));

  // 크레인(탑 옆에서 함께 자라요)
  const craneM = mat('#EDB02F'), crane = new THREE.Group(); crane.position.set(-10.2, 0, -6.5); S.add(crane);
  const mast = []; for (let i = 0; i < 20; i++) tube(mast, sq(0, 0, 0.32, i * 2), sq(0, 0, 0.32, i * 2 + 2), 0.09); const mastM = sticks(mast, craneM); crane.add(mastM);
  const jib = new THREE.Group(); crane.add(jib);
  const jl = []; for (let i = 0; i < 8; i++) { const a = i * 1.7 - 2.6, b = a + 1.7; tube(jl, [V(a, 0, -0.28), V(a, 0, 0.28), V(a, 0.6, 0.28), V(a, 0.6, -0.28)], [V(b, 0, -0.28), V(b, 0, 0.28), V(b, 0.6, 0.28), V(b, 0.6, -0.28)], 0.08); } jib.add(sticks(jl, craneM));
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), mat('#C8442F')); cab.position.y = -0.4; jib.add(cab);
  const rope = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.05), mat('#4A3426')); jib.add(rope);
  const craneAim = Math.atan2(6.5, 10.2); let craneY = 14, craneTo = 14;
  function setCrane(y) { mastM.scale.y = y / 40; jib.position.y = y; const L = Math.min(5, y * 0.3); rope.scale.y = L; rope.position.set(10.2, -L / 2, 0); }
  setCrane(craneY); jib.rotation.y = -craneAim;

  // ───── 탑 ─────
  const iron = mat(PAINT.갈색, { roughness: 0.55, metalness: 0.15 }), wrong = mat('#E0432B', { roughness: 0.6 });
  const base = new THREE.Group(), now = new THREE.Group(), ghost = new THREE.Group(); S.add(base, now, ghost);
  const gm = new THREE.LineBasicMaterial({ color: '#C98500', transparent: true, opacity: 0.6, depthWrite: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 3.4), mat('#CDB68D')); m.position.set(sx * 5, 0.2, sz * 5); m.receiveShadow = m.castShadow = true; S.add(m); }
  const legMesh = (m = iron) => { const g = new THREE.Group(); g.add(sticks(legSticks(), m)); return g; };
  function platform(w, y, arches) {
    const g = new THREE.Group(), h = w / 2 + 0.35;
    const add = (geo, yy) => { const m = new THREE.Mesh(geo, iron); m.position.y = yy; m.castShadow = m.receiveShadow = true; g.add(m); };
    add(new THREE.BoxGeometry(h * 2, 0.32, h * 2), y + 0.1); add(new THREE.BoxGeometry(h * 2 + 0.3, 0.1, h * 2 + 0.3), y + 0.3);
    const L = [], n = Math.round(h * 5);
    const A = sq(0, 0, h + 0.05, y + 0.35), B = sq(0, 0, h + 0.05, y + 0.75);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; L.push([B[i], B[j], 0.07]); for (let k = 0; k <= n; k++) L.push([A[i].clone().lerp(A[j], k / n), B[i].clone().lerp(B[j], k / n), 0.035]); }
    if (arches) for (let i = 0; i < 4; i++) {            // 다리 사이 둥근 아치
      const q = new THREE.Quaternion().setFromAxisAngle(UP, i * Math.PI / 2), pt = (a, r) => { const yy = 1.9 + Math.sin(a) * r * 0.98; return V(Math.cos(a) * r, yy, legHalf(Math.min(6, yy)) - 0.12).applyQuaternion(q); };
      for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI, b = (k + 1) / 18 * Math.PI; L.push([pt(a, 3.35), pt(b, 3.35), 0.13], [pt(a, 3.85), pt(b, 3.85), 0.11], [pt(a, 3.35), pt(b, 3.85), 0.05], [pt(b, 3.35), pt(a, 3.85), 0.05]); }
    }
    g.add(sticks(L, iron)); return g;
  }
  function crownTop(y = 28) {
    const g = new THREE.Group(), add = (geo, yy) => { const m = new THREE.Mesh(geo, iron); m.position.y = yy; m.castShadow = true; g.add(m); };
    add(new THREE.BoxGeometry(2, 0.25, 2), y + 0.1); add(new THREE.BoxGeometry(1.4, 0.75, 1.4), y + 0.6); add(new THREE.BoxGeometry(1.75, 0.14, 1.75), y + 1.03);
    add(new THREE.CylinderGeometry(0.42, 0.55, 0.6, 12), y + 1.4); add(new THREE.SphereGeometry(0.44, 12, 8, 0, 7, 0, 1.6), y + 1.7);
    add(new THREE.CylinderGeometry(0.05, 0.15, 2.9, 8), y + 3.5); return g;
  }
  // 전구
  const LP = []; for (let i = 0; i < 900; i++) {
    const y = Math.pow(rnd(), 1.5) * 29, i4 = Math.floor(rnd() * 4), u = rnd() * 2 - 1;
    const pts = [[0, 6.25], [6, 3.5], [12, 2], [20, 1], [28, 0.6], [29, 0.6]]; let k = 0; while (y > pts[k + 1][0]) k++;
    const h = y < 6 ? legHalf(y) : pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (y - pts[k][0]) / (pts[k + 1][0] - pts[k][0]);
    const v = y < 12 ? Math.sign(u) * (1 - Math.abs(u) * (y < 6 ? 0.36 : 0.55)) : u, a = h * v, b = h + 0.12;
    LP.push(...[[a, y, b], [b, y, a], [a, y, -b], [-b, y, a]][i4]);
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3));
  const phase = Float32Array.from({ length: 900 }, () => rnd() * 6.28); lg.setAttribute('ph', new THREE.BufferAttribute(phase, 1));
  const LU = { t: { value: 0 }, k: { value: 0 }, px: { value: 1 } }, additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const bulbs = new THREE.Points(lg, new THREE.ShaderMaterial({ ...additive, uniforms: LU,
    vertexShader: 'attribute float ph; uniform float t,px; varying float a; void main(){ a=.55+.45*sin(t*2.2+ph); vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=px*(330.*(.5+a*.5)/-p.z); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float k; varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; float s=pow(max(0.,1.-d),2.4); gl_FragColor=vec4(vec3(1.,.82,.42)*(s*1.7), s*a*k); }' }));
  bulbs.frustumCulled = false; bulbs.visible = false; S.add(bulbs);

  // 먼지 · 불꽃놀이(같은 알갱이)
  const NPt = 900, pp = new Float32Array(NPt * 3).fill(-999), pc = new Float32Array(NPt * 3), pv = Array.from({ length: NPt }, () => ({ life: 0 })); let pi = 0;
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false })); pts.frustumCulled = false; S.add(pts);
  function spark(x, y, z, n, sp, color, life, grav) { for (let i = 0; i < n; i++) { const k = pi++ % NPt, a = rnd() * 6.28, u = rnd() * 2 - 1, r = Math.sqrt(1 - u * u), s = sp * (0.6 + rnd() * 0.4); pp.set([x, y, z], k * 3); const c = C(color); pc.set([c.r, c.g, c.b], k * 3); pv[k] = { life, x: Math.cos(a) * r * s, y: u * s, z: Math.sin(a) * r * s, g: grav }; } pg.attributes.color.needsUpdate = true; }

  // ───── 카메라 ─────
  const view = { az: 0.42, el: 0.2, d: 60, y: 13 }, to = { ...view }; let auto = true, zoom = 1, left = 0, low = 0;
  const ptr = new Map(); let pin = 0; const el = R.domElement; el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, e); el.setPointerCapture(e.pointerId); auto = false; });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, (e) => { ptr.delete(e.pointerId); pin = 0; });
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
    LU.px.value = R.getPixelRatio() * h / 860; cam.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(box);

  let nightK = 0, nightTo = 0, last = performance.now(), T = 0; const anims = new Set(); let shadowFrames = 3, fw = 0, fwNext = 0;
  const dirty = () => { shadowFrames = 2; };
  function frame(ms) {
    const dt = Math.min(0.05, (ms - last) / 1000); last = ms; T += dt;
    if (auto && !calm) to.az += dt * 0.07;
    const e = 1 - Math.pow(0.02, dt); for (const k in view) view[k] += (to[k] - view[k]) * e;
    const narrow = cam.aspect < 0.95 ? 1.12 : 1, d = view.d * zoom * narrow;
    cam.position.set(Math.sin(view.az) * Math.cos(view.el) * d, Math.max(0.7, view.y + Math.sin(view.el) * d - 1), Math.cos(view.az) * Math.cos(view.el) * d); cam.lookAt(0, view.y, 0);
    if (Math.abs(nightTo - nightK) > 0.001) {
      nightK += Math.sign(nightTo - nightK) * Math.min(Math.abs(nightTo - nightK), dt * 0.7); const n = nightK;
      U.top.value.copy(DAY.top).lerp(NIGHT.top, n); U.bot.value.copy(DAY.bot).lerp(NIGHT.bot, n); S.fog.color.copy(U.bot.value);
      hemi.intensity = 1.5 - n * 1.15; sun.intensity = 3 - n * 2.55; wallM.emissiveIntensity = n * 0.95; bulbM.emissiveIntensity = n * 3; glow.intensity = n * 170; clouds.visible = n < 0.6; starM.opacity = n; iron.emissive.copy(iron.color); iron.emissiveIntensity = n * 0.38;
    }
    for (const a of [...anims]) { a.t += dt; const k = Math.min(1, a.t / a.len); a.f(k); if (k >= 1) { anims.delete(a); a.done(); } }
    craneY += (craneTo - craneY) * e; setCrane(craneY);
    LU.t.value = calm ? 0 : T; LU.k.value += ((bulbs.userData.on ? 1 : 0) - LU.k.value) * (1 - Math.pow(0.0001, dt)); bulbs.visible = LU.k.value > 0.01;
    if (!calm) { people(T); boat.position.x = -45 + (T * 1.6 + 25) % 90; balloons.forEach((g, i) => { g.position.y = g.userData.y + Math.sin(T * 0.5 + i * 2) * 0.8; }); clouds.position.x = Math.sin(T * 0.02) * 14; }
    if (fw && T > fwNext && !calm) { fwNext = T + 0.7; spark((rnd() - 0.5) * 44, 24 + rnd() * 12, -14 - rnd() * 12, 90, 7, ['#FFD25A', '#FF8A5C', '#FFF0C4', '#F29BB0', '#A8D67A'][fw++ % 5], 1.7, 3); }
    pv.forEach((p, i) => { if (p.life > 0) { p.life -= dt; p.y -= p.g * dt; p.x *= 0.985; p.z *= 0.985; pp[i * 3] += p.x * dt; pp[i * 3 + 1] += p.y * dt; pp[i * 3 + 2] += p.z * dt; if (p.life <= 0) pp[i * 3 + 1] = -999; } }); pg.attributes.position.needsUpdate = true;
    if (shadowFrames > 0 || anims.size) { R.shadowMap.needsUpdate = true; shadowFrames--; }
    R.render(S, cam); requestAnimationFrame(frame);
  }
  size(); requestAnimationFrame(frame);

  const anim = (len, f) => new Promise((done) => anims.add({ t: 0, len: calm ? 0.01 : len, f, done }));
  // 크레인이 위에서 내려놓는 느낌: 내려와서 살짝 튀어요
  function drop(o, h, dustY, r = 3) {
    o.position.y = h; let hit = false;
    return anim(0.62, (k) => {
      const a = 0.72; let y; if (k < a) { const q = k / a; y = h * (1 - q * q); } else { const q = (k - a) / (1 - a); y = Math.sin(q * Math.PI) * h * 0.035; }
      if (k >= a && !hit) { hit = true; api.onHit?.(); if (!calm) for (let i = 0; i < 6; i++) spark(Math.cos(i) * r, dustY, Math.sin(i) * r, 5, 1.6, '#FFE7B8', 0.6, -0.4); }
      o.position.y = k >= 1 ? 0 : y; dirty();
    });
  }
  const wipe = (g) => { g.children.slice().forEach((c) => { g.remove(c); c.traverse((x) => { if (x.isInstancedMesh) x.dispose(); if (x.geometry && x.geometry !== unit) x.geometry.dispose(); }); }); dirty(); };
  const FOCUS = { legs: [35, 4, 0.3, 14], lower: [42, 7, 0.24, 17], upper: [58, 14.5, 0.14, 33], light: [66, 16.5, 0.1, 37], show: [70, 16, 0.1, 37], end: [88, 16.5, 0.1, 37] };
  const Y0 = { lower: 6, upper: 12 };
  const api = {
    onHit: null, canvas: el,
    setPad(l, b) { left = l; low = b; size(); },
    focus(id, spin) { [to.d, to.y, to.el] = FOCUS[id]; craneTo = FOCUS[id][3]; zoom = 1; auto = !!spin; if (!spin) to.az = view.az = Math.atan2(Math.sin(view.az), Math.cos(view.az)), to.az = 0.42; },
    crane(v) { crane.visible = v; dirty(); },
    // 앞 공사까지 지어 놓기 + 이번 공사 설계도
    prepare(step, goals) {
      wipe(base); wipe(now); wipe(ghost); ghost.visible = true;
      if (step > 0) { for (let i = 0; i < 4; i++) { const l = legMesh(); l.rotation.y = -i * Math.PI / 2; base.add(l); } base.add(platform(7, 6, true)); }
      const stack = (g, y0, into) => { for (let i = 0; i + 1 < g.length; i++) into(floorSticks(g[i], g[i + 1], y0 + i * 2)); };
      const solid = (L) => base.add(sticks(L, iron)), dash = (L) => ghost.add(ghostLines(L, gm));
      if (step > 1) { stack(goals[1], 6, solid); base.add(platform(4, 12)); }
      if (step > 2) stack(goals[2], 12, solid);
      if (step > 3) base.add(crownTop());
      if (step === 0) for (let i = 0; i < 4; i++) { const l = ghostLines(legSticks(), gm); l.rotation.y = i * Math.PI / 2; ghost.add(l); }
      if (step === 1) stack(goals[1], 6, dash);
      if (step === 2) stack(goals[2], 12, dash);
      if (step === 3) { const e = []; tube(e, sq(0, 0, 0.7, 28), sq(0, 0, 0.7, 29), 0.1); e.push([V(0, 29, 0), V(0, 33, 0), 0.1]); dash(e); }
      dirty();
    },
    clear() { wipe(now); ghost.visible = true; bulbs.userData.on = false; },
    leg(deg, bad) { const g = legMesh(bad ? wrong : iron); g.rotation.y = -deg * Math.PI / 180; now.add(g); const a = (45 + deg) * Math.PI / 180; return drop(g, 11, 0.4, 2).then(() => { spark(Math.cos(a) * 7, 0.5, Math.sin(a) * 7, 8, 1.4, '#FFE7B8', 0.5, 0); }); },
    layer(id, i, w0, w1, bad) { const y = Y0[id] + i * 2, g = new THREE.Group(); g.add(sticks(floorSticks(w0, Math.max(0.5, w1), y), bad ? wrong : iron)); now.add(g); craneTo = Math.max(craneTo, Math.min(40, y + 9)); return drop(g, 8, y, w0 / 20); },
    bonus(id) { ghost.visible = false; const g = id === 'legs' ? platform(7, 6, true) : id === 'lower' ? platform(4, 12) : null; if (!g) return Promise.resolve(); now.add(g); return drop(g, 9, id === 'legs' ? 6 : 12, 3); },
    top() { const g = crownTop(); now.add(g); ghost.visible = false; return drop(g, 8, 28, 1); },
    paint(name) { const a = iron.color.clone(), b = C(PAINT[name]); return anim(0.7, (k) => { iron.color.copy(a).lerp(b, k); iron.emissive.copy(iron.color); }); },
    lights(v) { bulbs.userData.on = v; },
    night(v) { nightTo = v ? 1 : 0; }, isNight: () => nightTo === 1,
    fireworks(v) { fw = v ? 1 : 0; fwNext = 0; },
    photo: () => new Promise((r) => { R.render(S, cam); el.toBlob(r, 'image/png'); }),
    debug: R.info,
  };
  return api;
}
