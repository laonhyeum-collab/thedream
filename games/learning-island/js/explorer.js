// 배움섬 탐험대원 캐릭터 — 도형으로만 그려요(그림 파일 없음)
// 둥근 큰 머리 · 반짝이는 눈 · 탐험 모자 · 멜빵 옷 · 동그란 손발 · 별 배낭
// look: { hair, style, skin, hat } — 우리 반 게임 월드 꾸미기(look.js)와 같은 값. hat 0 = 탐험 모자(기본)
import * as THREE from '../../entry-playground/vendor/three/three.module.min.js';
import { LOOK_OPTS } from '../../entry-playground/js/look.js';

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.02, ...o });
function M(geo, m, p = {}) {
  const x = new THREE.Mesh(geo, m); x.position.set(p.x || 0, p.y || 0, p.z || 0); x.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
  if (p.s) x.scale.set(...p.s); x.castShadow = p.cast !== false; return x;
}
function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function makeExplorer(colorHex, seed = 1, look = null) {
  const r = rand(seed * 7919 + 13);
  const lk = look || { hair: Math.floor(r() * 3), style: Math.floor(r() * 4), skin: Math.floor(r() * 3), hat: 0 };
  const main = new THREE.Color(colorHex);
  const skinM = mat(LOOK_OPTS.skin[lk.skin]?.hex ?? 0xFFE0C9);
  const hairM = mat(LOOK_OPTS.hair[lk.hair]?.hex ?? 0x6B4430);
  const clothM = mat(main), lightM = mat(main.clone().lerp(new THREE.Color(0xffffff), 0.55));
  const darkM = mat(main.clone().offsetHSL(0, 0, -0.18));
  const white = mat(0xffffff), ink = mat(0x262338, { roughness: 0.15 }), boot = mat(0x6B4E3D);
  const g = new THREE.Group();

  // 발(동그란 장화)
  const legL = new THREE.Group(), legR = new THREE.Group();
  for (const [L, x] of [[legL, -0.2], [legR, 0.2]]) {
    L.position.set(x, 0.42, 0);
    L.add(M(new THREE.CylinderGeometry(0.12, 0.13, 0.3, 12), darkM, { y: -0.12 }));
    L.add(M(new THREE.SphereGeometry(0.2, 16, 12), boot, { y: -0.3, z: 0.05, s: [1, 0.7, 1.25] }));
    g.add(L);
  }
  // 몸: 둥근 통 + 흰 티 + 멜빵
  g.add(M(new THREE.SphereGeometry(0.46, 24, 18), lightM, { y: 0.82, s: [1, 1.05, 0.9] }));
  g.add(M(new THREE.SphereGeometry(0.47, 24, 18, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), clothM, { y: 0.82, s: [1, 1.05, 0.9] }));
  for (const x of [-0.2, 0.2]) g.add(M(new THREE.BoxGeometry(0.1, 0.5, 0.06), clothM, { x, y: 1.05, z: 0.36, rx: -0.25 }));
  g.add(M(new THREE.SphereGeometry(0.06, 10, 8), mat(0xFFD34E, { metalness: 0.4, roughness: 0.3 }), { x: 0, y: 0.82, z: 0.43 }));
  // 목도리(포인트 색)
  g.add(M(new THREE.TorusGeometry(0.3, 0.09, 10, 24), mat(0xFFD34E), { y: 1.22, rx: Math.PI / 2 }));
  // 팔: 짧은 소매 + 동그란 손
  const armL = new THREE.Group(), armR = new THREE.Group();
  for (const [A, x, sgn] of [[armL, -0.5, 1], [armR, 0.5, -1]]) {
    A.position.set(x, 1.05, 0); A.rotation.z = sgn * 0.5;
    A.add(M(new THREE.CapsuleGeometry(0.11, 0.22, 4, 10), lightM, { y: -0.18 }));
    A.add(M(new THREE.SphereGeometry(0.14, 14, 10), skinM, { y: -0.42 }));
    g.add(A);
  }
  // 별 배낭
  const pack = new THREE.Group(); pack.position.set(0, 0.95, -0.42); g.add(pack);
  pack.add(M(new THREE.SphereGeometry(0.3, 18, 14), mat(0xFF9A5C), { s: [1, 1.1, 0.6] }));
  pack.add(M(new THREE.SphereGeometry(0.31, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.35), mat(0xE77B42), { s: [1, 1.1, 0.6] }));
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 0.05 : 0.12; i ? star.lineTo(Math.cos(a) * rr, -Math.sin(a) * rr) : star.moveTo(Math.cos(a) * rr, -Math.sin(a) * rr); }
  pack.add(M(new THREE.ExtrudeGeometry(star, { depth: 0.03, bevelEnabled: false }), mat(0xFFD34E), { z: -0.2, ry: Math.PI }));

  // 머리: 크고 동그랗게(2.2등신)
  const head = new THREE.Group(); head.position.y = 1.78; g.add(head);
  head.add(M(new THREE.SphereGeometry(0.66, 32, 24), skinM, { s: [1.05, 0.95, 1] }));
  // 머리카락: 뒤통수 + 앞머리
  head.add(M(new THREE.SphereGeometry(0.69, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM, { y: 0.02, rx: -0.5, s: [1.05, 0.95, 1] }));
  // 뒷머리: 뒤통수 아래(목덜미)까지 덮어요
  head.add(M(new THREE.SphereGeometry(0.69, 32, 16, Math.PI, Math.PI, 0.3 * Math.PI, 0.42 * Math.PI), hairM, { s: [1.05, 0.95, 1] }));
  // 앞머리: 털모자를 쓰면 모자 안으로 들어가요(밖으로 삐져나오면 눈썹처럼 보여요)
  if (!lk.beanie) for (const [x, rz] of [[-0.32, 0.5], [0, 0], [0.32, -0.5]]) head.add(M(new THREE.SphereGeometry(0.2, 14, 10), hairM, { x, y: 0.34, z: 0.46, rz, s: [1.3, 0.7, 0.6] }));
  if (lk.style === 1) for (const x of [-0.66, 0.66]) head.add(M(new THREE.SphereGeometry(0.2, 14, 10), hairM, { x, y: -0.1, z: -0.1 }));
  if (lk.style === 2) head.add(M(new THREE.CapsuleGeometry(0.52, 0.4, 6, 16), hairM, { y: -0.38, z: -0.22, s: [1.15, 1, 0.6] }));
  if (lk.style === 3 && !lk.beanie) for (const [x, rz] of [[-0.3, 0.6], [0, 0], [0.3, -0.6]]) head.add(M(new THREE.ConeGeometry(0.14, 0.34, 8), hairM, { x, y: 0.66, z: -0.05, rz }));
  // 눈: 세로 타원 + 반짝이 두 점
  for (const x of [-0.24, 0.24]) {
    head.add(M(new THREE.SphereGeometry(0.11, 16, 12), ink, { x, y: -0.02, z: 0.6, s: [0.85, 1.2, 0.5], cast: false }));
    head.add(M(new THREE.SphereGeometry(0.04, 8, 6), white, { x: x + 0.035, y: 0.05, z: 0.66, cast: false }));
    head.add(M(new THREE.SphereGeometry(0.018, 6, 4), white, { x: x - 0.03, y: -0.07, z: 0.66, cast: false }));
  }
  for (const x of [-0.42, 0.42]) head.add(M(new THREE.SphereGeometry(0.1, 10, 8), mat(0xFF9FB2), { x, y: -0.2, z: 0.5, s: [1, 0.6, 0.4], cast: false }));
  head.add(M(new THREE.TorusGeometry(0.07, 0.022, 6, 12, Math.PI), ink, { y: -0.2, z: 0.63, rz: Math.PI, cast: false }));

  // 모자
  if (lk.hat === 0) {   // 탐험 모자(옷 색 띠)
    const hatM = mat(0xF3E2B8);
    head.add(M(new THREE.CylinderGeometry(0.98, 0.98, 0.06, 32), hatM, { y: 0.4, rx: -0.12 }));
    head.add(M(new THREE.SphereGeometry(0.6, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), hatM, { y: 0.4, rx: -0.12, s: [1, 0.8, 1] }));
    head.add(M(new THREE.CylinderGeometry(0.61, 0.61, 0.12, 28, 1, true), clothM, { y: 0.47, rx: -0.12 }));
  } else if (lk.hat === 1) {
    head.add(M(new THREE.SphereGeometry(0.7, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), clothM, { y: 0.05, rx: -0.2 }));
    head.add(M(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 24, 1, false, -Math.PI / 2, Math.PI), clothM, { y: 0.4, z: 0.3, rx: 0.15 }));
  } else if (lk.hat === 2) {
    head.add(M(new THREE.TorusGeometry(0.7, 0.06, 8, 24, Math.PI), mat(0x3B3F5C), { y: 0.05 }));
    for (const x of [-0.7, 0.7]) head.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 16), mat(0x7FE7FF), { x, rz: Math.PI / 2 }));
  } else if (lk.hat === 3) {
    const rb = mat(0xFF6FA8);
    for (const s of [-1, 1]) head.add(M(new THREE.ConeGeometry(0.17, 0.3, 4), rb, { x: 0.36 + s * 0.18, y: 0.5, z: 0.1, rz: -s * Math.PI / 2 }));
  } else if (lk.hat === 4) {
    const gold = mat(0xFFCC33, { roughness: 0.3, metalness: 0.4 });
    head.add(M(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 20, 1, true), gold, { y: 0.66 }));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; head.add(M(new THREE.ConeGeometry(0.08, 0.18, 6), gold, { x: Math.sin(a) * 0.34, y: 0.82, z: Math.cos(a) * 0.34 })); }
  }
  // 그림자
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({ color: 0x3E6B4A, transparent: true, opacity: 0.18, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; g.add(sh);
  g.userData = { legL, legR, armL, armR, head };
  return g;
}
// 달리기·만세 자세
export function pose(k, kind) {
  const u = k.userData;
  if (kind === 'run') { u.legL.rotation.x = 0.7; u.legR.rotation.x = -0.7; u.armL.rotation.x = -0.8; u.armR.rotation.x = 0.8; }
  if (kind === 'cheer') { u.armL.rotation.z = 2.5; u.armR.rotation.z = -2.5; }
}
