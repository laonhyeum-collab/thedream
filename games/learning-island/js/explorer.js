// 배움섬 아이 캐릭터(3D) — 볼·턱이 있는 얼굴, 그려 넣은 눈·눈썹·입, 매끈한 머리카락, 솔기 있는 옷, 운동화
// look: { hair, style, skin, hat } — 우리 반 게임 월드 꾸미기(look.js)와 같은 값. hat 0 = 탐험 모자(기본)
// 다른 파일이 쓰는 약속: userData.{legL, legR, armL, armR, head} · 팔의 children[1] = 손 · 머리 중심 y 2.16, 키 약 2.6(머리는 키의 3분의 1) · 목 y 1.78
import * as THREE from '../../entry-playground/vendor/three/three.module.min.js';
import { LOOK_OPTS } from '../../entry-playground/js/look.js';

const C = (c) => new THREE.Color(c);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0, ...o });
function M(geo, m, p = {}) {
  const x = new THREE.Mesh(geo, m); x.position.set(p.x || 0, p.y || 0, p.z || 0); x.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
  if (p.s) x.scale.set(...p.s); x.castShadow = p.cast !== false; return x;
}
function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lathe = (pts, seg = 28) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(24), seg);

// ---------- 얼굴 ----------
const HR = 0.66;
// 동그란 공을 아이 얼굴로: 이마는 둥글게, 볼은 말랑하게, 턱은 작고 동그랗게
function sculpt(geo) {
  const p = geo.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const y = v.y / HR, low = Math.max(0, -y), front = Math.max(0, v.z / HR);
    v.x *= 0.95 + 0.055 * Math.exp(-(((y + 0.5) / 0.34) ** 2)) + 0.05 * low ** 3;
    v.z *= 0.96 - 0.08 * low ** 2 * (front > 0 ? 0.2 : 1.6) + 0.03 * Math.exp(-(((y + 0.36) / 0.26) ** 2)) * front;
    v.y *= y < 0 ? 0.95 - 0.05 * low ** 4 : 0.98; p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}
const faces = {};
function faceTexture(brow, mood) {   // 눈·눈썹·코·입·볼을 그림으로 그려 얼굴에 입혀요(같은 얼굴은 한 번만)
  const key = brow + mood; if (faces[key]) return faces[key];
  const W = 512, cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d');
  const path = (fn, o) => { g.beginPath(); fn(); if (o.fill) { g.fillStyle = o.fill; g.fill(); } if (o.line) { g.strokeStyle = o.line; g.lineWidth = o.w; g.lineCap = g.lineJoin = 'round'; g.stroke(); } };
  for (const x of [118, 394]) { const b = g.createRadialGradient(x, 338, 3, x, 338, 50); b.addColorStop(0, 'rgba(250,120,110,.42)'); b.addColorStop(1, 'rgba(250,120,110,0)'); g.fillStyle = b; g.fillRect(x - 52, 286, 104, 104); }
  for (const [x, s] of [[166, -1], [346, 1]]) {   // 까만 눈동자가 큰 순한 눈
    const y = 280, ir = g.createLinearGradient(0, y - 34, 0, y + 36); ir.addColorStop(0, '#1A0F0C'); ir.addColorStop(0.6, '#2E1C16'); ir.addColorStop(1, '#6B4430');
    if (mood === 'cheer') { path(() => { g.moveTo(x - 27, y + 9); g.quadraticCurveTo(x, y - 34, x + 27, y + 9); }, { line: '#2A1712', w: 13 }); }
    else {
      path(() => g.ellipse(x, y, 28, 36, 0, 0, 7), { fill: ir });
      path(() => g.ellipse(x + 8, y - 13, 9, 10, 0, 0, 7), { fill: '#fff' });
      path(() => g.ellipse(x - 9, y + 13, 5, 5.5, 0, 0, 7), { fill: 'rgba(255,255,255,.8)' });
      path(() => { g.moveTo(x - s * 27, y - 22); g.quadraticCurveTo(x + s * 4, y - 47, x + s * 30, y - 18); g.lineTo(x + s * 37, y - 22); }, { line: '#2A1712', w: 7 });
    }
    path(() => { g.moveTo(x - s * 20, y - 60); g.quadraticCurveTo(x + s * 4, y - 69, x + s * 24, y - 58); }, { line: brow, w: 8 });
  }
  path(() => { g.moveTo(250, 323); g.quadraticCurveTo(256, 328, 262, 323); }, { line: 'rgba(170,90,70,.7)', w: 6 });
  if (mood === 'cheer') {
    path(() => { g.moveTo(226, 346); g.quadraticCurveTo(256, 354, 286, 346); g.bezierCurveTo(284, 380, 270, 388, 256, 388); g.bezierCurveTo(242, 388, 228, 380, 226, 346); }, { fill: '#9A3A34' });
    path(() => g.ellipse(256, 378, 16, 8, 0, 0, 7), { fill: '#F5958C' });
  } else path(() => { g.moveTo(236, 350); g.quadraticCurveTo(256, 367, 276, 350); }, { line: '#94473A', w: 7 });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (faces[key] = t);
}

// ---------- 머리카락 ----------
// 한 덩어리로 매끈한 머리: 둥근 머리통을 따라 내려오다가 각도마다 다른 곳에서 끝나요(앞 = 앞머리, 옆 = 귀 위, 뒤 = 목덜미)
const sm = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
function hairMesh(style, m, tight, r) {
  const A = 132, N = 26, pos = [], idx = [], K = tight ? 1.045 : 1.105, ph = r() * 6, part = style === 1 || style === 2 ? 0 : 0.34;
  const long = style === 2;
  const tip = (a) => { const q = a - part; return part || !long ? 1.2 + 0.1 * Math.abs(Math.sin(q * 3.1)) ** 0.8 - 0.13 * Math.exp(-((q / 0.13) ** 2)) + 0.03 * q : 1.24 - 0.06 * Math.cos(a * 7); };
  for (let i = 0; i <= A; i++) {
    const a = (i / A) * Math.PI * 2 - Math.PI, w = Math.abs(a), side = sm(0.9, 1.12, w), back = sm(1.75, 2.35, w);
    const end = tip(a) * (1 - side) + (long ? 1.72 : 1.52 + 0.55 * back + 0.2 * Math.exp(-(((w - 1.2) / 0.13) ** 2))) * side, drop = long ? side * (0.92 + 0.07 * Math.sin(a * 9 + ph)) : 0;
    for (let j = 0; j <= N; j++) {
      const v = j / N, cut = 0.62, d = end * (drop ? Math.min(1, v / cut) : v), t = drop ? Math.max(0, (v - cut) / (1 - cut)) : 0, e = drop ? t : v;
      const g = 0.012 * Math.sin(a * 17 + Math.sin(d * 2) * 2 + ph) * sm(0.25, 0.9, d), k = K + g - 0.07 * sm(0.86, 1, e) + (style === 0 || style === 3 ? 0.02 * Math.exp(-(((d - 0.6) / 0.5) ** 2)) : 0);
      let x = Math.sin(a) * Math.sin(d) * HR * 0.99 * k, y = Math.cos(d) * HR * 0.99 * k + 0.015, z = Math.cos(a) * Math.sin(d) * HR * k;
      if (t) { const f = 1 + 0.1 * Math.sin(t * Math.PI) - 0.1 * t; x *= f; z = z * f - 0.05 * t; y -= t * drop; }
      pos.push(x, y, z);
    }
    { const n = pos.length; pos.push(pos[n - 3] * 0.9, pos[n - 2] + 0.03, pos[n - 1] * 0.9); }   // 머리끝 두께
  }
  const R = N + 2; for (let i = 0; i < A; i++) for (let j = 0; j < R - 1; j++) { const p = i * R + j; idx.push(p, p + 1, p + R, p + 1, p + R + 1, p + R); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return M(g, m);
}
// 끝으로 갈수록 가늘어지는 말랑한 머리 묶음
function tuft(pts, w, m) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), N = 22, R = 16, pos = [], idx = [], f = c.computeFrenetFrames(N);
  for (let i = 0; i <= N; i++) { const t = i / N, p = c.getPoint(t), q = w * (t < 0.42 ? 0.35 + 0.65 * Math.sin((t / 0.42) * Math.PI / 2) : Math.max(0.004, Math.max(0, Math.cos(((t - 0.42) / 0.58) * Math.PI / 2)) ** 0.95)); for (let j = 0; j < R; j++) { const a = (j / R) * Math.PI * 2, z = q * (1 + 0.05 * Math.sin(a * 5)); const v = p.clone().addScaledVector(f.normals[i], Math.cos(a) * z).addScaledVector(f.binormals[i], Math.sin(a) * z); pos.push(v.x, v.y, v.z); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * R + j, b = i * R + ((j + 1) % R); idx.push(a, b, a + R, b, b + R, a + R); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return M(g, m);
}

export function makeExplorer(colorHex, seed = 1, look = null) {
  const r = rand(seed * 7919 + 13);
  const lk = look || { hair: Math.floor(r() * 3), style: Math.floor(r() * 4), skin: Math.floor(r() * 3), hat: 0, top: Math.floor(r() * 4), bottom: Math.floor(r() * 3) };
  const main = C(colorHex), skin = C(LOOK_OPTS.skin[lk.skin]?.hex ?? 0xFFE0C9), hair = C(LOOK_OPTS.hair[lk.hair]?.hex ?? 0x6B4430);
  const skinM = mat(skin, { roughness: 0.75, emissive: skin.clone().multiplyScalar(0.16) }), hairM = mat(hair, { roughness: 0.42, side: THREE.DoubleSide });
  const clothM = mat(main), darkM = mat(main.clone().offsetHSL(0, 0.02, -0.14)), cream = mat(0xFFF4DF), pants = mat(0x6A5140), seam = mat(0x523D30), sole = mat(0xFFFAF0), gold = mat(0xF2C14E, { roughness: 0.35, metalness: 0.35 });
  const g = new THREE.Group();

  // 옷: top 0 점퍼 1 후드티 2 줄무늬 티 3 멜빵옷 · bottom 0 반바지 1 긴바지 2 치마
  const top = lk.top | 0, bottom = lk.bottom | 0, overall = top === 3;
  const pantsM = overall ? clothM : bottom === 1 ? mat(0x4F5648) : bottom === 2 ? mat(0x7A4038, { side: THREE.DoubleSide }) : pants, seamM = overall ? darkM : bottom === 1 ? mat(0x3B4136) : seam;
  // 다리 → 양말 → 운동화
  const legL = new THREE.Group(), legR = new THREE.Group();
  const shoe = new THREE.CapsuleGeometry(0.1, 0.15, 6, 16);
  for (const [L, x] of [[legL, -0.135], [legR, 0.135]]) {
    L.position.set(x, 0.98, 0);
    if (bottom === 1) {   // 긴바지: 발목까지, 접은 밑단
      L.add(M(lathe([[0.001, -0.78], [0.098, -0.78], [0.108, -0.6], [0.122, -0.36], [0.145, -0.12], [0.145, 0.04]], 22), pantsM));
      L.add(M(new THREE.TorusGeometry(0.096, 0.022, 8, 24), seamM, { y: -0.765, rx: Math.PI / 2 }));
    } else {
      if (bottom === 0) {
        L.add(M(lathe([[0.001, -0.37], [0.12, -0.37], [0.143, -0.36], [0.145, -0.2], [0.145, 0.04]], 22), pantsM));
        L.add(M(new THREE.TorusGeometry(0.135, 0.012, 6, 24), seamM, { y: -0.35, rx: Math.PI / 2 }));
      }
      L.add(M(lathe([[0.062, -0.86], [0.07, -0.74], [0.088, -0.6], [0.082, -0.48], [0.09, -0.34], [0.098, -0.05]], 18), skinM));
    }
    L.add(bottom === 2 ? M(lathe([[0.072, -0.86], [0.08, -0.74], [0.096, -0.6], [0.092, -0.52]], 18), cream) : M(new THREE.CylinderGeometry(0.075, 0.07, 0.13, 16), cream, { y: -0.79 }));
    L.add(M(shoe, clothM, { y: -0.88, z: 0.055, rx: Math.PI / 2, s: [0.95, 1, 0.85] }));
    L.add(M(shoe, sole, { y: -0.93, z: 0.055, rx: Math.PI / 2, s: [1.04, 1.04, 0.42] }));
    for (const z of [0.06, 0.11]) L.add(M(new THREE.CapsuleGeometry(0.01, 0.085, 3, 6), sole, { y: -0.795 - (z - 0.06) * 0.35, z, rz: Math.PI / 2, cast: false }));
    g.add(L);
  }
  if (bottom === 2) {   // 치마: 주름이 잡힌 A라인
    const sk = lathe([[0.25, 1.04], [0.275, 0.97], [0.32, 0.8], [0.365, 0.63], [0.35, 0.63], [0.3, 0.8]], 84), p = sk.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 + 0.05 * Math.cos(Math.atan2(x, z) * 14) * Math.max(0, Math.min(1, (1.0 - p.getY(i)) / 0.3)); p.setX(i, x * k); p.setZ(i, z * k * 0.9); }
    sk.computeVertexNormals(); if (overall) clothM.side = THREE.DoubleSide; g.add(M(sk, pantsM));
  }
  // 몸: 어깨가 동그란 윗옷
  const body = new THREE.Group(); body.scale.z = 0.76; g.add(body);
  const shell = [[0.001, 0.93], [0.25, 0.94], [0.285, 1.0], [0.27, 1.2], [0.275, 1.42], [0.255, 1.58], [0.17, 1.7], [0.09, 1.74], [0.001, 1.75]];
  const shirtM = overall ? cream : clothM, cuffM = overall ? mat(0xE8D8BA) : top === 2 ? cream : darkM;
  body.add(M(lathe(shell, 34), shirtM));
  if (top === 0) {   // 점퍼: 지퍼 · 주머니
    body.add(M(new THREE.TorusGeometry(0.262, 0.034, 10, 34), darkM, { y: 0.98, rx: Math.PI / 2 }));
    body.add(M(new THREE.TorusGeometry(0.115, 0.04, 10, 28), cream, { y: 1.72, rx: Math.PI / 2 }));
    body.add(M(new THREE.CapsuleGeometry(0.01, 0.6, 3, 6), gold, { y: 1.32, z: 0.277, cast: false }));
    for (const x of [-0.14, 0.14]) body.add(M(new THREE.CapsuleGeometry(0.012, 0.1, 3, 6), darkM, { x, y: 1.16, z: 0.24, rz: x < 0 ? -0.35 : 0.35, cast: false }));
  } else if (top === 1) {   // 후드티: 도톰한 모자 · 끈 · 캥거루 주머니
    body.add(M(new THREE.TorusGeometry(0.258, 0.036, 10, 34), darkM, { y: 0.98, rx: Math.PI / 2 }));
    body.add(M(new THREE.TorusGeometry(0.16, 0.07, 12, 30), clothM, { y: 1.71, z: -0.02, rx: Math.PI / 2 + 0.18, s: [1.1, 1.1, 1] }));
    body.add(M(new THREE.SphereGeometry(0.2, 22, 14), clothM, { y: 1.62, z: -0.24, s: [1.1, 0.8, 0.62] }));
    for (const x of [-0.065, 0.065]) { body.add(M(new THREE.CapsuleGeometry(0.011, 0.17, 3, 6), cream, { x, y: 1.52, z: 0.282, rx: -0.08, cast: false })); body.add(M(new THREE.SphereGeometry(0.018, 8, 6), cream, { x, y: 1.42, z: 0.292, cast: false })); }
    body.add(M(new THREE.CylinderGeometry(0.283, 0.292, 0.17, 24, 1, true, -0.62, 1.24), darkM, { y: 1.13 }));
  } else if (top === 2) {   // 줄무늬 티: 반소매
    for (let i = 0; i < 4; i++) { const y = 1.08 + i * 0.13, w = y > 1.42 ? 0.269 : 0.274; body.add(M(new THREE.CylinderGeometry(w + 0.003, w + 0.004, 0.05, 34, 1, true), cream, { y, cast: false })); }
    body.add(M(new THREE.TorusGeometry(0.112, 0.026, 10, 28), cream, { y: 1.72, rx: Math.PI / 2 }));
  } else {   // 멜빵옷: 가슴판 · 어깨끈 · 단추 · 주머니
    body.add(M(new THREE.TorusGeometry(0.112, 0.034, 10, 28), cream, { y: 1.72, rx: Math.PI / 2 }));
    body.add(M(lathe([[0.262, 0.92], [0.294, 1.0], [0.283, 1.2]], 34), clothM));
    body.add(M(new THREE.CylinderGeometry(0.288, 0.284, 0.27, 24, 1, true, -0.62, 1.24), clothM, { y: 1.33 }));
    body.add(M(new THREE.CylinderGeometry(0.296, 0.292, 0.14, 16, 1, true, -0.3, 0.6), darkM, { y: 1.33 }));
    for (const x of [-0.14, 0.14]) {
      body.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x, 1.44, 0.255), V(x, 1.6, 0.225), V(x * 0.98, 1.7, 0.06), V(x * 0.98, 1.66, -0.13), V(x * 0.8, 1.4, -0.27), V(x * 0.7, 1.15, -0.285)]), 20, 0.026, 8), clothM));
      body.add(M(new THREE.SphereGeometry(0.03, 12, 8), gold, { x, y: 1.43, z: 0.268, s: [1, 1, 0.5], cast: false }));
    }
  }
  g.add(M(new THREE.CylinderGeometry(0.082, 0.09, 0.2, 16), skinM, { y: 1.78 }));
  // 팔: 소매 · 손(엄지까지) · 소맷단
  const armL = new THREE.Group(), armR = new THREE.Group();
  for (const [A, x, sgn] of [[armL, -0.245, 1], [armR, 0.245, -1]]) {
    A.position.set(x, 1.59, 0);
    A.add(M(lathe(top === 2 ? [[0.001, -0.2], [0.1, -0.2], [0.1, -0.1], [0.094, 0], [0.06, 0.075], [0.001, 0.09]] : [[0.001, -0.45], [0.07, -0.45], [0.082, -0.36], [0.09, -0.16], [0.092, 0], [0.06, 0.075], [0.001, 0.09]], 20), shirtM));
    const hand = M(new THREE.SphereGeometry(0.074, 18, 14), skinM, { y: -0.52, s: [0.8, 1.12, 0.95] });
    hand.add(M(new THREE.CapsuleGeometry(0.025, 0.04, 4, 8), skinM, { x: sgn * 0.036, y: 0.012, z: 0.064, rx: -0.5 }));
    A.add(hand);
    if (top === 2) { A.add(M(new THREE.CylinderGeometry(0.062, 0.046, 0.33, 16), skinM, { y: -0.32 })); A.add(M(new THREE.TorusGeometry(0.094, 0.015, 8, 22), cuffM, { y: -0.19, rx: Math.PI / 2 })); }
    else A.add(M(new THREE.TorusGeometry(0.064, 0.024, 8, 20), cuffM, { y: -0.44, rx: Math.PI / 2 }));
    A.rotation.z = sgn * -0.42; g.add(A);
  }
  // 배낭: 덮개·주머니·끈
  const pack = new THREE.Group(); pack.position.set(0, 1.36, -0.29); pack.scale.setScalar(0.92); g.add(pack);
  const leather = mat(0xD98A4A), leatherD = mat(0xA9602E);
  pack.add(M(new THREE.CapsuleGeometry(0.2, 0.2, 8, 18), leather, { s: [1.05, 1, 0.62] }));
  pack.add(M(new THREE.SphereGeometry(0.225, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), leatherD, { y: 0.1, s: [0.99, 0.95, 0.66] }));
  pack.add(M(new THREE.CapsuleGeometry(0.08, 0.1, 6, 14), leatherD, { y: -0.12, z: -0.11, rz: Math.PI / 2, s: [1, 1, 0.55] }));
  pack.add(M(new THREE.SphereGeometry(0.026, 10, 8), gold, { y: 0.05, z: -0.15 }));
  for (const x of [-0.15, 0.15]) g.add(M(new THREE.TorusGeometry(0.2, 0.022, 8, 24, Math.PI), leatherD, { x, y: 1.47, z: -0.02, ry: Math.PI / 2, s: [1.12, 1.1, 1] }));

  // 머리: 몸 전체의 3분의 1
  const head = new THREE.Group(); head.position.y = 2.16; head.scale.setScalar(0.64); g.add(head);
  head.add(M(sculpt(new THREE.SphereGeometry(HR, 40, 30)), skinM));
  const face = M(sculpt(new THREE.SphereGeometry(HR, 36, 36, Math.PI * 0.5 - 1.08, 2.16, Math.PI * 0.5 - 0.88, 1.84)), new THREE.MeshStandardMaterial({ map: faceTexture('#' + hair.clone().multiplyScalar(0.9).getHexString(), 'smile'), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { cast: false });
  face.scale.setScalar(1.004); head.add(face);
  for (const s of [-1, 1]) {
    head.add(M(new THREE.SphereGeometry(0.115, 18, 14), skinM, { x: s * 0.635, y: -0.14, z: -0.02, ry: s * 0.5, s: [0.45, 1, 0.8] }));
    head.add(M(new THREE.TorusGeometry(0.052, 0.013, 6, 14, Math.PI * 1.3), mat(skin.clone().multiplyScalar(0.8)), { x: s * 0.683, y: -0.13, z: 0.01, ry: s * 1.35, rz: 1.2, cast: false }));
  }
  head.add(hairMesh(lk.style, hairM, !!lk.beanie || lk.hat === 0 || lk.hat === 1, r));
  if (lk.style === 1) for (const s of [-1, 1]) {   // 양쪽 묶음
    head.add(tuft([[s * 0.6, 0.12, -0.2], [s * 0.88, 0.1, -0.22], [s * 0.98, -0.2, -0.18], [s * 0.9, -0.62, -0.12], [s * 0.84, -0.86, -0.06]], 0.2, hairM));
    head.add(M(new THREE.TorusGeometry(0.085, 0.045, 10, 20), clothM, { x: s * 0.7, y: 0.13, z: -0.21, ry: Math.PI / 2, rx: 0 }));
  }
  if (lk.style === 3 && !lk.beanie && lk.hat !== 0 && lk.hat !== 1) for (const [x, z, h, q] of [[-0.3, 0.12, 0.88, -0.35], [0.02, 0.2, 0.96, 0.05], [0.32, 0.1, 0.86, 0.4], [-0.16, -0.22, 0.9, -0.2], [0.2, -0.24, 0.88, 0.25]])
    head.add(tuft([[x * 0.8, 0.5, z * 0.9], [x, 0.68, z], [x + q * 0.2, h, z + 0.06], [x + q * 0.55, h + 0.06, z + 0.14]], 0.2, hairM));

  // 모자
  if (lk.hat === 0) {   // 탐험 모자: 살짝 말린 챙 · 눌린 자국 · 띠
    const hatM = mat(0xE9CF97, { roughness: 0.85, side: THREE.DoubleSide }), hat = new THREE.Group(); hat.position.y = 0.36; hat.rotation.x = -0.16; head.add(hat);
    hat.add(M(lathe([[0.68, 0.0], [0.82, -0.02], [0.95, 0.0], [1.02, 0.07]], 40), hatM, { s: [1, 1, 1.04] }));
    hat.add(M(lathe([[0.7, -0.02], [0.69, 0.12], [0.62, 0.36], [0.5, 0.48], [0.25, 0.46], [0.001, 0.41]], 36), hatM));
    hat.add(M(new THREE.CylinderGeometry(0.695, 0.712, 0.11, 36, 1, true), clothM, { y: 0.07 }));
    hat.add(M(new THREE.TorusGeometry(1.02, 0.014, 6, 44), mat(0xC9A766), { y: 0.07, rx: Math.PI / 2, s: [1, 1.04, 1] }));
  } else if (lk.hat === 1) {   // 야구 모자: 여섯 쪽 · 굽은 챙
    const cap = new THREE.Group(); cap.rotation.x = -0.14; cap.position.y = 0.1; head.add(cap);
    cap.add(M(new THREE.SphereGeometry(0.775, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.44), clothM, { s: [1.02, 0.96, 1.02] }));
    for (let i = 0; i < 3; i++) cap.add(M(new THREE.TorusGeometry(0.775, 0.009, 5, 40, Math.PI * 0.86), darkM, { ry: (i * Math.PI) / 3, rz: Math.PI * 0.07, s: [1.02, 0.965, 1.02], cast: false }));
    cap.add(M(new THREE.SphereGeometry(0.05, 12, 8), darkM, { y: 0.75, s: [1, 0.6, 1] }));
    const v = new THREE.CylinderGeometry(0.62, 0.62, 0.035, 32, 1, false, -Math.PI / 2, Math.PI), p = v.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.35 * p.getX(i) ** 2 + 0.06); v.computeVertexNormals();
    cap.add(M(v, darkM, { y: 0.17, z: 0.62, rx: 0.12 }));
  } else if (lk.hat === 2) {   // 헤드폰: 쿠션까지
    head.add(M(new THREE.TorusGeometry(0.78, 0.05, 10, 36, Math.PI), mat(0x4A3426), { y: 0.0 }));
    head.add(M(new THREE.TorusGeometry(0.76, 0.045, 10, 30, Math.PI * 0.5), cream, { y: 0.0, rz: Math.PI * 0.25 }));
    for (const s of [-1, 1]) { head.add(M(new THREE.CylinderGeometry(0.19, 0.21, 0.13, 24), clothM, { x: s * 0.8, y: -0.06, rz: Math.PI / 2 })); head.add(M(new THREE.TorusGeometry(0.15, 0.055, 10, 22), mat(0x4A3426), { x: s * 0.73, y: -0.06, ry: Math.PI / 2 })); }
  } else if (lk.hat === 3) {   // 리본: 고리 두 개 · 꼬리
    const rb = mat(0xF0708F), rbD = mat(0xC94F6E), b = new THREE.Group(); b.position.set(0.36, 0.62, 0.22); b.rotation.set(-0.35, 0.2, -0.45); head.add(b);
    for (const s of [-1, 1]) { b.add(M(new THREE.SphereGeometry(0.17, 18, 12), rb, { x: s * 0.17, s: [1.05, 0.72, 0.5], rz: s * 0.25 })); b.add(M(new THREE.SphereGeometry(0.08, 12, 8), rbD, { x: s * 0.17, z: 0.055, s: [1.1, 0.5, 0.5], rz: s * 0.25, cast: false })); b.add(M(new THREE.ConeGeometry(0.075, 0.24, 10), rb, { x: s * 0.1, y: -0.17, rz: s * 0.45, s: [1, 1, 0.45] })); }
    b.add(M(new THREE.SphereGeometry(0.065, 14, 10), rbD, { z: 0.03 }));
  } else if (lk.hat === 4) {   // 왕관: 뾰족한 이음 띠 · 보석
    const cr = new THREE.Group(); cr.position.set(0, 0.6, 0); cr.rotation.x = -0.12; head.add(cr); const gm = mat(0xF5C232, { roughness: 0.28, metalness: 0.55, side: THREE.DoubleSide });
    const cg = new THREE.CylinderGeometry(0.42, 0.37, 0.3, 60, 1, true), p = cg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 0.04 + 0.2 * Math.abs(((Math.atan2(p.getX(i), p.getZ(i)) / (Math.PI * 2) * 6 + 12) % 1) * 2 - 1)); cg.computeVertexNormals();
    cr.add(M(cg, gm)); cr.add(M(new THREE.TorusGeometry(0.375, 0.035, 8, 40), gm, { y: -0.14, rx: Math.PI / 2 }));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; cr.add(M(new THREE.SphereGeometry(0.036, 12, 8), gm, { x: Math.sin(a) * 0.42, y: 0.26, z: Math.cos(a) * 0.42 })); cr.add(M(new THREE.OctahedronGeometry(0.045), mat([0xD9604C, 0x2F9E6B][i % 2], { roughness: 0.15 }), { x: Math.sin(a + 0.52) * 0.4, y: -0.03, z: Math.cos(a + 0.52) * 0.4, cast: false })); }
  }
  // 그림자
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: 0x3E4B3A, transparent: true, opacity: 0.2, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; g.add(sh);
  g.userData = { legL, legR, armL, armR, head, mood: (m) => { face.material.map = faceTexture('#' + hair.clone().multiplyScalar(0.9).getHexString(), m); } };
  return g;
}
// 달리기·만세 자세
export function pose(k, kind) {
  const u = k.userData;
  if (kind === 'run') { u.legL.rotation.x = 0.7; u.legR.rotation.x = -0.7; u.armL.rotation.x = -0.8; u.armR.rotation.x = 0.8; }
  if (kind === 'cheer') { u.armL.rotation.z = -2.5; u.armR.rotation.z = 2.5; u.mood('cheer'); }
}
