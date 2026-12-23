// 유튜브 채널 「블록앤비트」 그림: banner(2560×1440, 휴대폰에는 가운데 1546×423만 보여요) · profile(800×800)
// 이름의 뜻을 그대로 그려요. Block = 손으로 쌓는 큰 블록(왼쪽), Bit = 가장 작은 단위(오른쪽 작은 칸), bit by bit = 한 칸씩 올라가는 계단
// 색은 정해진 로고 색(네이비 #1F2A44 · 청록 #14B3AC · 연청록 #8FDCD7 · 흰색)
import * as THREE from '../../../../games/entry-playground/vendor/three/three.module.min.js';
import { rbox } from './lib3d.js';
export const BG = '#EEF4F6', INK = '#1F2A44';
const C = { navy: 0x1F2A44, teal: 0x14B3AC, mint: 0x8FDCD7, white: 0xFDFEFE };
const mt = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, ...o });
const add = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const at = (S, o, x, y, z, ry = 0, rz = 0, rx = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); S.add(o); return o; };
const F = -1.02;   // 바닥 높이
let GL;
function glyph(c, size, m, depth = 0.34) {   // 굵은 입체 글자, 바닥이 y=0
  const p = new THREE.ShapePath(); for (const [op, ...a] of GL[c][1]) op === 'm' ? p.moveTo(...a) : op === 'l' ? p.lineTo(...a) : op === 'q' ? p.quadraticCurveTo(...a) : p.bezierCurveTo(...a);
  const g = new THREE.ExtrudeGeometry(p.toShapes(false), { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.022, bevelSegments: 6, curveSegments: 24 }); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -depth / 2); g.scale(size, size, size);
  const o = new THREE.Group(); add(o, g, m); return o;
}
function studio(bg) {   // 한 색 배경 + 그림자만 받는 바닥
  const S = new THREE.Scene(); S.background = new THREE.Color(bg); const f = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: 0x1F2A44, opacity: 0.3 }));
  f.rotation.x = -Math.PI / 2; f.position.y = F; f.receiveShadow = true; S.add(f); return S;
}
// 비치는 빛: 큰 조명 상자가 있는 방
export function env(R) { const E = new THREE.Scene(), box = (w, h, x, y, z, v) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); }; E.background = new THREE.Color(0x8C979C); box(8, 5, -6, 8, 6, 5); box(4, 8, 9, 3, 5, 2.2); box(10, 3, 0, 9, -5, 2); return new THREE.PMREMGenerator(R).fromScene(E, 0.03).texture; }
const cube = (g, s, c, x, y, z, ry = 0) => { const o = new THREE.Group(); add(o, rbox(s, s, s, s * 0.11), mt(c), 0, s / 2, 0); return at(g, o, x, y, z, ry); };
// 블록 앞면에 새기는 것: 수학 x² · 코딩 { } · 앱(네모 네 칸)
function mark(o, kind, s, c) {
  const m = mt(c), d = 0.08, g = new THREE.Group();
  if (kind === 'x') { const x = glyph('x', 1, m, d), t = glyph('2', 0.5, m, d); x.position.set(-0.11, -0.3, 0); t.position.set(0.29, 0.02, 0); g.add(x, t); }
  if (kind === '{') { const a = glyph('{', 0.66, m, d), b = glyph('}', 0.66, m, d); a.position.set(-0.19, -0.33, 0); b.position.set(0.19, -0.33, 0); g.add(a, b); }
  if (kind === '#') for (const x of [-1, 1]) for (const y of [-1, 1]) add(g, rbox(0.23, 0.23, d, 0.05), x > 0 && y > 0 ? mt(C.teal) : m, x * 0.15, y * 0.15, 0);
  g.scale.setScalar(s); g.position.set(0, s / 2, s / 2); o.add(g); return o;
}

export function banner(cam, gl) {
  GL = gl; const S = studio(BG), B = 0.9, G = 1.02, X = -3.68;
  // Block: 로고처럼 큰 블록 셋 + 작은 칸 셋 (휴대폰에도 보이는 자리)
  const L = new THREE.Group(); at(S, L, X, F, 0.2, 0.3);
  mark(cube(L, B, C.navy, -B * G / 2, 0, 0), 'x', B, C.white); mark(cube(L, B, C.navy, B * G / 2, 0, 0), '{', B, C.white); mark(cube(L, B, C.navy, -B * G / 2, B * G, 0), '#', B, C.white);
  const b = 0.42; cube(L, b, C.teal, B * 0.27, B * G, 0.1); cube(L, b, C.teal, B * 0.27, B * G + b * 1.04, 0.1); cube(L, b, C.mint, B * 0.27 + b * 1.14, B * G, 0.1);
  // 노트북에서 더 보이는 큰 블록
  cube(S, 1.05, C.white, -7.0, F, -0.7, 0.35); cube(S, 1.05, C.navy, -6.92, F + 1.06, -0.7, 0.12); cube(S, 0.85, C.teal, -5.65, F, -0.2, 0.2); cube(S, 0.5, C.white, -5.6, F + 0.86, -0.2, 0.5); cube(S, 0.36, C.mint, -6.2, F, 1.0, 0.6);
  // Bit: 작은 칸이 한 칸씩 올라가는 계단
  const s = 0.3, R = new THREE.Group(); at(S, R, 3.0, F, 0.25, -0.14); let k = 7; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  const geo = rbox(s, s, s, s * 0.13), ms = [C.teal, C.mint, C.white, C.navy].map((c) => mt(c));
  for (let i = 0; i < 14; i++) { const h = 1 + Math.floor(i / 2); for (let z = 0; z < 3; z++) for (let y = 0; y < h; y++) { const r = rnd(); add(R, geo, ms[y === h - 1 ? 0 : r < 0.42 ? 1 : r < 0.8 ? 2 : r < 0.9 ? 0 : 3], i * s * 1.03, (y + 0.5) * s * 1.02, -z * s * 1.03); } }
  // 다음 칸
  const n = new THREE.Group(); add(n, geo, ms[0]); at(R, n, 1.5 * s, s * 3.6, 0, 0.5, 0.3, 0.2);
  cam.fov = 17; cam.position.set(0, 2.6, 30); cam.lookAt(0, 0.0, 0); cam.updateProjectionMatrix(); return S;
}
// 프로필: 정해진 로고 모양(큰 블록 셋 + 작은 칸 셋)을 입체로
export function profile(cam, gl) {
  GL = gl; const S = studio('#1F2A44'), L = new THREE.Group(), B = 1.12, G = B * 1.05; at(S, L, 0, F, 0, -0.32);
  for (const [x, y] of [[-1, 0], [1, 0], [-1, 1]]) cube(L, B, C.white, x * G / 2, y * G, 0);
  const b = 0.5, x0 = G / 2 - B / 2 + b / 2, p = b * 1.12; cube(L, b, C.teal, x0, G, 0.3); cube(L, b, C.teal, x0, G + p, 0.3); cube(L, b, C.mint, x0 + p, G + p, 0.3);
  cam.fov = 17; cam.position.set(0, 2.0, 12.6); cam.lookAt(0, 0.1, 0); cam.updateProjectionMatrix(); return S;
}
