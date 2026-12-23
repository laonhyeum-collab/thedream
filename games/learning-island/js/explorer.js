// 배움섬 아이 캐릭터(3D) — 볼·턱이 있는 얼굴, 그려 넣은 눈·눈썹·입, 결이 있는 머리카락 다발, 솔기 있는 옷, 운동화
// look: { hair, style, skin, hat } — 우리 반 게임 월드 꾸미기(look.js)와 같은 값. hat 0 = 탐험 모자(기본)
// 다른 파일이 쓰는 약속: userData.{legL, legR, armL, armR, head} · 팔의 children[1] = 손 · 머리 중심 y 1.78, 반지름 약 0.68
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
// 동그란 공을 아이 얼굴로: 이마는 둥글게, 볼은 통통하게, 턱은 갸름하게
function sculpt(geo) {
  const p = geo.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const y = v.y / HR, low = Math.max(0, -y), front = Math.max(0, v.z / HR);
    v.x *= 1.03 + 0.06 * Math.exp(-(((y + 0.36) / 0.32) ** 2)) - 0.1 * low ** 3;
    v.z *= 0.97 - 0.16 * low ** 2 * (front > 0 ? 0.6 : 1.4) + 0.05 * Math.exp(-(((y + 0.3) / 0.28) ** 2)) * front;
    v.y *= y < 0 ? 0.9 : 0.96; p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}
const faces = {};
function faceTexture(brow, mood) {   // 눈·눈썹·코·입·볼을 그림으로 그려 얼굴에 입혀요(같은 얼굴은 한 번만)
  const key = brow + mood; if (faces[key]) return faces[key];
  const W = 512, cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d');
  const path = (fn, o) => { g.beginPath(); fn(); if (o.fill) { g.fillStyle = o.fill; g.fill(); } if (o.line) { g.strokeStyle = o.line; g.lineWidth = o.w; g.lineCap = g.lineJoin = 'round'; g.stroke(); } };
  for (const x of [104, 408]) { const b = g.createRadialGradient(x, 330, 4, x, 330, 58); b.addColorStop(0, 'rgba(240,115,100,.36)'); b.addColorStop(1, 'rgba(240,105,95,0)'); g.fillStyle = b; g.fillRect(x - 60, 270, 120, 120); }
  for (const [x, s] of [[158, -1], [354, 1]]) {
    const y = 236;
    path(() => g.ellipse(x, y, 42, 42, 0, 0, 7), { fill: '#fff' });
    const ir = g.createLinearGradient(0, y - 44, 0, y + 50); ir.addColorStop(0, '#170D0B'); ir.addColorStop(0.55, '#38211A'); ir.addColorStop(1, '#6E452F');
    path(() => g.ellipse(x - s * 4, y + 1, 31, 40, 0, 0, 7), { fill: ir });
    path(() => g.ellipse(x - s * 4, y, 16, 21, 0, 0, 7), { fill: '#160C09' });
    path(() => g.ellipse(x + 8, y - 15, 11, 12, 0.3, 0, 7), { fill: '#fff' });
    path(() => g.ellipse(x - 13, y + 17, 6, 6, 0, 0, 7), { fill: 'rgba(255,255,255,.85)' });
    path(() => { g.moveTo(x - 47, y - 8); g.bezierCurveTo(x - 32, y - 54, x + 32, y - 54, x + 47, y - 8); }, { line: '#2A1712', w: 13 });
    path(() => { g.moveTo(x + s * 45, y - 13); g.lineTo(x + s * 56, y - 21); }, { line: '#2A1712', w: 8 });
    path(() => { g.moveTo(x - 36, y - 66 - (s < 0 ? 0 : 5)); g.quadraticCurveTo(x, y - 82, x + 36, y - 66 - (s < 0 ? 5 : 0)); }, { line: brow, w: 12 });
  }
  path(() => { g.moveTo(246, 300); g.quadraticCurveTo(256, 310, 267, 301); }, { line: 'rgba(120,60,45,.6)', w: 7 });
  if (mood === 'cheer') {
    path(() => { g.moveTo(206, 336); g.quadraticCurveTo(256, 350, 306, 336); g.bezierCurveTo(304, 392, 280, 404, 256, 404); g.bezierCurveTo(232, 404, 208, 392, 206, 336); }, { fill: '#8A2C28' });
    path(() => { g.moveTo(214, 340); g.quadraticCurveTo(256, 351, 298, 340); g.lineTo(295, 353); g.quadraticCurveTo(256, 363, 217, 353); }, { fill: '#fff' });
    path(() => g.ellipse(256, 389, 26, 13, 0, 0, 7), { fill: '#F28B82' });
  } else path(() => { g.moveTo(222, 344); g.quadraticCurveTo(256, 372, 290, 344); }, { line: '#7A3328', w: 10 });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (faces[key] = t);
}

// ---------- 머리카락 ----------
// 끝이 뾰족한 머리 다발 하나: 길을 따라 납작한 관을 만들고 끝으로 갈수록 가늘게
function lock(out, pts, w, thick = 0.5) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), N = 12, R = 8, base = out.pos.length / 3;
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = c.getPoint(t), d = c.getTangent(t), n = p.clone().setY(p.y * 0.6).normalize(), side = d.clone().cross(n).normalize(), up = side.clone().cross(d).normalize();
    const r = w * (t < 0.35 ? 0.72 + 0.8 * t : 1 - ((t - 0.35) / 0.65) ** 1.7);
    for (let j = 0; j < R; j++) { const a = (j / R) * Math.PI * 2, q = p.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r * thick); out.pos.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = base + i * R + j, b = base + i * R + ((j + 1) % R); out.idx.push(a, b, a + R, b, b + R, a + R); }
}
// 머리 겉면 위의 점: 옆 각도(0 = 앞, +는 오른쪽), 위아래 각도(0 = 정수리), 살짝 띄우기
const on = (ang, down, k = 1) => [Math.sin(ang) * Math.sin(down) * HR * 1.06 * k, Math.cos(down) * HR * 0.98 * k, Math.cos(ang) * Math.sin(down) * HR * k];
function hairMesh(style, beanie, r, m, covered) {
  const o = { pos: [], idx: [] }, j = (n) => (r() - 0.5) * n;
  // 뒤·옆: 정수리에서 목덜미로 흘러내려요
  const long = style === 2, tied = style === 1;
  for (let i = 0; i < 15; i++) {
    const a = 0.98 + (i / 14) * (Math.PI * 2 - 1.96), back = Math.abs(a - Math.PI) < 1.15, end = long ? 2.05 : back ? 2.0 : 1.62;
    const pts = [on(a, 0.15, 1.03), on(a, 0.8, 1.1), on(a, 1.35, 1.12), on(a + j(0.1), end, long ? 1.13 : 1.04)];
    if (long) { const e = pts[3]; pts.push([e[0] * 1.12, -0.62, e[2] * 1.02 - 0.05], [e[0] * 1.02 + j(0.06), -0.98 + j(0.08), e[2] * 0.98 - 0.04]); }
    lock(o, pts, long ? 0.2 : 0.185, 0.42);
  }
  // 앞머리: 가르마에서 이마로
  if (!beanie) for (const [a, d, w] of [[-0.92, 1.42, 0.15], [-0.62, 1.2, 0.16], [-0.3, 1.13, 0.16], [0.02, 1.16, 0.15], [0.34, 1.12, 0.16], [0.64, 1.2, 0.16], [0.94, 1.42, 0.15]])
    lock(o, [on(0.25 + a * 0.3, 0.12, 1.05), on(a * 0.8 + 0.06, 0.55, 1.14), on(a * 0.95, 0.9, 1.13), on(a + j(0.06), d, 1.05)], w, 0.42);
  if (tied) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = (i / 6) * Math.PI * 2, dx = Math.cos(q) * 0.09, dz = Math.sin(q) * 0.09; lock(o, [[s * 0.66, 0.02, -0.16], [s * 0.86 + dx, -0.06, -0.18 + dz], [s * 0.94 + dx * 1.5, -0.36, -0.16 + dz * 1.5], [s * 0.82 + dx * 0.6, -0.72 + j(0.08), -0.12 + dz * 0.6]], 0.13, 0.75); }
  if (style === 3 && !beanie && !covered) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, d = i % 2 ? 0.75 : 0.35, b = on(a, d, 0.98), t = on(a + 0.25, d * 0.9, 1.42 + j(0.1)); lock(o, [b, [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2 + 0.03, (b[2] + t[2]) / 2], t], 0.16, 0.8); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setIndex(o.idx); g.computeVertexNormals();
  return M(g, m);
}

export function makeExplorer(colorHex, seed = 1, look = null) {
  const r = rand(seed * 7919 + 13);
  const lk = look || { hair: Math.floor(r() * 3), style: Math.floor(r() * 4), skin: Math.floor(r() * 3), hat: 0 };
  const main = C(colorHex), skin = C(LOOK_OPTS.skin[lk.skin]?.hex ?? 0xFFE0C9), hair = C(LOOK_OPTS.hair[lk.hair]?.hex ?? 0x6B4430);
  const skinM = mat(skin, { roughness: 0.7, emissive: skin.clone().multiplyScalar(0.16) }), hairM = mat(hair, { roughness: 0.38, side: THREE.DoubleSide });
  const clothM = mat(main), darkM = mat(main.clone().offsetHSL(0, 0.02, -0.14)), cream = mat(0xFFF4DF), pants = mat(0x6A5140), seam = mat(0x523D30), sole = mat(0xFFFAF0), gold = mat(0xF2C14E, { roughness: 0.35, metalness: 0.35 });
  const g = new THREE.Group();

  // 다리: 반바지 → 종아리 → 양말 → 운동화
  const legL = new THREE.Group(), legR = new THREE.Group();
  const shoe = new THREE.CapsuleGeometry(0.125, 0.17, 6, 14);
  for (const [L, x] of [[legL, -0.17], [legR, 0.17]]) {
    L.position.set(x, 0.56, 0);
    L.add(M(lathe([[0.15, -0.17], [0.175, -0.17], [0.18, -0.06], [0.17, 0.08]], 18), pants));
    L.add(M(new THREE.TorusGeometry(0.172, 0.014, 6, 20), seam, { y: -0.15, rx: Math.PI / 2 }));
    L.add(M(new THREE.CylinderGeometry(0.105, 0.085, 0.36, 14), skinM, { y: -0.18 }));
    L.add(M(new THREE.CircleGeometry(0.168, 20), seam, { y: -0.15, rx: Math.PI / 2, cast: false }));
    L.add(M(new THREE.CylinderGeometry(0.095, 0.095, 0.09, 14), cream, { y: -0.37 }));
    L.add(M(shoe, clothM, { y: -0.45, z: 0.06, rx: Math.PI / 2, s: [0.98, 1, 0.86] }));
    L.add(M(shoe, sole, { y: -0.505, z: 0.06, rx: Math.PI / 2, s: [1.07, 1.05, 0.42] }));
    for (const z of [0.07, 0.13]) L.add(M(new THREE.CapsuleGeometry(0.012, 0.11, 3, 6), sole, { y: -0.345 - (z - 0.07) * 0.4, z, rz: Math.PI / 2, cast: false }));
    g.add(L);
  }
  // 몸: 어깨가 있는 점퍼 — 깃·지퍼·주머니·밑단
  const body = new THREE.Group(); body.scale.z = 0.82; g.add(body);
  body.add(M(lathe([[0.001, 0.56], [0.27, 0.58], [0.33, 0.66], [0.325, 0.84], [0.31, 1.02], [0.25, 1.16], [0.13, 1.23], [0.001, 1.24]]), clothM));
  body.add(M(new THREE.TorusGeometry(0.305, 0.045, 10, 32), darkM, { y: 0.63, rx: Math.PI / 2 }));
  body.add(M(new THREE.TorusGeometry(0.16, 0.055, 10, 28), cream, { y: 1.2, rx: Math.PI / 2 }));
  body.add(M(new THREE.CapsuleGeometry(0.012, 0.42, 3, 6), gold, { y: 0.9, z: 0.33, rx: -0.09, cast: false }));
  body.add(M(new THREE.SphereGeometry(0.028, 10, 8), gold, { y: 1.09, z: 0.3, cast: false }));
  for (const x of [-0.17, 0.17]) body.add(M(new THREE.CapsuleGeometry(0.016, 0.11, 3, 6), darkM, { x, y: 0.79, z: 0.3, rz: x < 0 ? -0.35 : 0.35, cast: false }));
  g.add(M(new THREE.CylinderGeometry(0.11, 0.12, 0.16, 14), skinM, { y: 1.24 }));
  // 팔: 소매 · 손(엄지까지) · 소맷단
  const armL = new THREE.Group(), armR = new THREE.Group();
  for (const [A, x, sgn] of [[armL, -0.3, 1], [armR, 0.3, -1]]) {
    A.position.set(x, 1.1, 0);
    A.add(M(new THREE.CapsuleGeometry(0.1, 0.27, 6, 14), clothM, { y: -0.15 }));
    const hand = M(new THREE.SphereGeometry(0.095, 16, 12), skinM, { y: -0.42, s: [0.82, 1.12, 0.95] });
    hand.add(M(new THREE.CapsuleGeometry(0.034, 0.05, 4, 8), skinM, { x: sgn * 0.045, y: 0.01, z: 0.085, rx: -0.5 }));
    A.add(hand);
    A.add(M(new THREE.TorusGeometry(0.078, 0.032, 8, 18), darkM, { y: -0.33, rx: Math.PI / 2 }));
    A.rotation.z = sgn * -0.42; g.add(A);
  }
  // 배낭: 덮개·주머니·끈
  const pack = new THREE.Group(); pack.position.set(0, 0.92, -0.34); g.add(pack);
  const leather = mat(0xD98A4A), leatherD = mat(0xA9602E);
  pack.add(M(new THREE.CapsuleGeometry(0.2, 0.17, 8, 18), leather, { s: [1.12, 1, 0.68] }));
  pack.add(M(new THREE.SphereGeometry(0.235, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), leatherD, { y: 0.09, s: [1.02, 0.95, 0.72] }));
  pack.add(M(new THREE.CapsuleGeometry(0.09, 0.09, 6, 14), leatherD, { y: -0.1, z: -0.12, rz: Math.PI / 2, s: [1, 1, 0.6] }));
  pack.add(M(new THREE.SphereGeometry(0.028, 10, 8), gold, { y: 0.06, z: -0.17 }));
  for (const x of [-0.17, 0.17]) g.add(M(new THREE.TorusGeometry(0.2, 0.026, 8, 22, Math.PI), leatherD, { x, y: 1.0, z: -0.02, ry: Math.PI / 2, rz: 0, s: [1.25, 1.1, 1] }));

  // 머리
  const head = new THREE.Group(); head.position.y = 1.72; head.scale.setScalar(0.92); g.add(head);
  head.add(M(sculpt(new THREE.SphereGeometry(HR, 40, 30)), skinM));
  const face = M(sculpt(new THREE.SphereGeometry(HR, 32, 32, Math.PI * 0.5 - 1.08, 2.16, Math.PI * 0.5 - 0.88, 1.84)), new THREE.MeshStandardMaterial({ map: faceTexture('#' + hair.clone().multiplyScalar(0.9).getHexString(), 'smile'), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 }), { cast: false });
  face.scale.setScalar(1.004); head.add(face);
  head.add(M(new THREE.SphereGeometry(0.04, 12, 10), skinM, { y: -0.13, z: 0.655, s: [1, 0.8, 0.8], cast: false }));
  for (const s of [-1, 1]) {
    head.add(M(new THREE.SphereGeometry(0.13, 16, 12), skinM, { x: s * 0.68, y: -0.08, z: -0.02, ry: s * 0.5, s: [0.45, 1, 0.8] }));
    head.add(M(new THREE.TorusGeometry(0.06, 0.016, 6, 14, Math.PI * 1.3), mat(skin.clone().multiplyScalar(0.8)), { x: s * 0.735, y: -0.07, z: 0.01, ry: s * 1.35, rz: 1.2, cast: false }));
  }
  head.add(M(new THREE.SphereGeometry(HR * 1.045, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM, { y: 0.0, rx: -0.42, s: [1.04, 1, 1] }));
  head.add(M(new THREE.SphereGeometry(HR * 1.03, 28, 18, Math.PI * 1.02, Math.PI * 0.96, Math.PI * 0.25, Math.PI * 0.4), hairM, { s: [1.05, 0.98, 1] }));
  head.add(hairMesh(lk.style, !!lk.beanie, r, hairM, lk.hat === 0 || lk.hat === 1));
  if (lk.style === 1) for (const x of [-0.72, 0.72]) head.add(M(new THREE.TorusGeometry(0.075, 0.04, 8, 16), clothM, { x, y: 0.02, z: -0.16, ry: Math.PI / 2 }));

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
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0x3E4B3A, transparent: true, opacity: 0.2, depthWrite: false }));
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
