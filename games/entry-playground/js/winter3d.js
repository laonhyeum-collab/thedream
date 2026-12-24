// ❄ 배움섬 겨울 시즌 3D — 눈 내리는 섬(눈·낮밤·오로라·장식 불빛), 겨울 꾸미기, 눈사람·코코아 가게·스케이트장, 별 조각
// 도형으로만 그려요(그림 파일 없음). 계산은 winter.js
import * as THREE from '../vendor/three/three.module.min.js';
import { WEAR_COLORS, STAR_SPOTS, nightAmount, XMAS } from './winter.js';

const FONT = 'Jua, "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif';
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.02, ...o });
const glow = (color, k = 0.9, o = {}) => mat(color, { emissive: color, emissiveIntensity: k, ...o });
function mesh(geo, m, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = null, cast = true } = {}) {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz);
  if (s) me.scale.set(...s); me.castShadow = cast; return me;
}
function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function label(text, bg) {
  const t = canvasTex(640, 150, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 60); g.fillStyle = '#FFFFFF'; g.fill();
    rr(g, 18, 18, w - 36, h - 36, 50); g.fillStyle = bg; g.fill();
    g.fillStyle = '#FFFFFF'; g.font = `76px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4, w - 60);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(2.9, 0.68, 1); s.renderOrder = 9; return s;
}
const wearHex = (i) => WEAR_COLORS[i]?.hex ?? WEAR_COLORS[0].hex;

// ---------- 🧣 겨울 꾸미기(탐험대원 위에 입혀요) ----------
// kid: makeExplorer 결과(userData.head/armL/armR). wear: winter.js cleanWear 값
export function dressWinter(kid, wear) {
  if (!wear) return kid;
  const u = kid.userData, c = wearHex(wear.color);
  const knit = mat(c, { roughness: 0.9 }), white = mat(0xFFFFFF, { roughness: 0.95 });
  if (wear.scarf) {
    kid.add(mesh(new THREE.TorusGeometry(0.19, 0.085, 10, 28), knit, { y: 1.53, z: 0.03, rx: Math.PI / 2, s: [1.18, 1.18, 1] }));
    kid.add(mesh(new THREE.BoxGeometry(0.14, 0.4, 0.06), knit, { x: 0.13, y: 1.27, z: 0.32, rz: 0.12, rx: -0.12 }));
    for (const y of [1.11, 1.17]) kid.add(mesh(new THREE.BoxGeometry(0.15, 0.025, 0.07), white, { x: 0.148, y, z: 0.335, rz: 0.12, rx: -0.12, cast: false }));
  }
  if (wear.beanie) {
    u.head.add(mesh(new THREE.SphereGeometry(0.72, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), knit, { y: 0.08, s: [1.05, 1, 1] }));
    u.head.add(mesh(new THREE.TorusGeometry(0.66, 0.1, 10, 32), white, { y: 0.16, rx: Math.PI / 2, s: [1.05, 1, 1] }));
    u.head.add(mesh(new THREE.SphereGeometry(0.2, 14, 10), white, { y: 0.8 }));
  }
  if (wear.muffs) {
    u.head.add(mesh(new THREE.TorusGeometry(0.72, 0.05, 8, 24, Math.PI), mat(0x8C8FA8), { y: 0.02 }));
    for (const x of [-0.72, 0.72]) u.head.add(mesh(new THREE.SphereGeometry(0.22, 16, 12), knit, { x, y: 0, s: [0.7, 1, 1] }));
  }
  if (wear.gloves) for (const a of [u.armL, u.armR]) { const h = a.children[1]; if (h) h.material = knit; }
  if (wear.mug) {   // ☕ 손에 든 코코아
    const m = new THREE.Group(); m.position.set(0.02, -0.56, 0.15); m.scale.setScalar(0.85);
    m.add(mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 16), mat(0xFFFFFF, { roughness: 0.3 })));
    m.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), mat(0x7A4A2A), { y: 0.12, cast: false }));
    m.add(mesh(new THREE.TorusGeometry(0.07, 0.025, 6, 12), mat(0xFFFFFF), { x: 0.14, ry: Math.PI / 2, cast: false }));
    m.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0xF27BA6), { x: 0.04, y: 0.15, cast: false }));
    const steam = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.55, depthWrite: false });
    for (let i = 0; i < 3; i++) m.add(mesh(new THREE.SphereGeometry(0.05 + i * 0.015, 8, 6), steam, { x: Math.sin(i * 2) * 0.04, y: 0.22 + i * 0.1, cast: false }));
    u.armR.add(m); u.mug = m;
  }
  return kid;
}

// ---------- ⛄ 눈사람(눈사람 만들기에서 만든 값 그대로) ----------
export function makeSnowman(s, scale = 1) {
  const g = new THREE.Group();
  const snow = mat(0xFFFFFF, { roughness: 0.95 }), ink = mat(0x262338, { roughness: 0.3 });
  const R = [0.62 * s.b[0], 0.46 * s.b[1], 0.36 * s.b[2]];
  let y = 0; const ys = [];
  R.forEach((r, i) => { y += i ? r * 0.85 : r * 0.9; ys.push(y); g.add(mesh(new THREE.SphereGeometry(r, 22, 16), snow, { y })); y += r * 0.85; });
  const hr = R[2], hy = ys[2];
  // 눈: 동그라미 · 반달 · 반짝
  for (const x of [-0.13, 0.13]) {
    if (s.eye === 1) g.add(mesh(new THREE.TorusGeometry(0.05, 0.016, 6, 10, Math.PI), ink, { x: x * hr / 0.36, y: hy + hr * 0.18, z: hr * 0.92, cast: false }));
    else g.add(mesh(new THREE.SphereGeometry(s.eye === 2 ? 0.06 : 0.045, 10, 8), ink, { x: x * hr / 0.36, y: hy + hr * 0.18, z: hr * 0.9, cast: false }));
  }
  // 코: 당근 · 단추
  if (s.nose === 0) g.add(mesh(new THREE.ConeGeometry(0.05, 0.28, 10), mat(0xF08A24), { y: hy, z: hr + 0.1, rx: Math.PI / 2, cast: false }));
  else g.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0xE5534B), { y: hy, z: hr * 0.98, cast: false }));
  // 입: 웃음 · 동그라미 · 점점
  if (s.mouth === 0) g.add(mesh(new THREE.TorusGeometry(0.1 * hr / 0.36, 0.015, 6, 12, Math.PI), ink, { y: hy - hr * 0.25, z: hr * 0.9, rz: Math.PI, cast: false }));
  else if (s.mouth === 1) g.add(mesh(new THREE.TorusGeometry(0.04, 0.014, 6, 12), ink, { y: hy - hr * 0.3, z: hr * 0.92, cast: false }));
  else for (let i = -2; i <= 2; i++) g.add(mesh(new THREE.SphereGeometry(0.02, 6, 4), ink, { x: i * 0.05, y: hy - hr * 0.3 + Math.abs(i) * 0.02, z: hr * 0.93, cast: false }));
  // 단추 셋
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.SphereGeometry(0.04, 8, 6), ink, { y: ys[1] + R[1] * (0.4 - i * 0.4), z: R[1] * 0.97 - Math.abs(0.4 - i * 0.4) * 0.05, cast: false }));
  // 목도리
  g.add(mesh(new THREE.TorusGeometry(hr * 0.92, 0.06, 8, 20), mat(wearHex(s.scarf), { roughness: 0.9 }), { y: hy - hr * 0.78, rx: Math.PI / 2 }));
  // 모자: 털모자 · 양동이 · 없음
  if (s.hat === 0) {
    g.add(mesh(new THREE.SphereGeometry(hr * 1.02, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), mat(wearHex(s.scarf), { roughness: 0.9 }), { y: hy + hr * 0.12 }));
    g.add(mesh(new THREE.SphereGeometry(0.08, 10, 8), mat(0xFFFFFF), { y: hy + hr * 1.12 }));
  } else if (s.hat === 1) g.add(mesh(new THREE.CylinderGeometry(hr * 0.6, hr * 0.8, hr * 0.7, 16), mat(0x4FA8E8, { metalness: 0.3, roughness: 0.4 }), { y: hy + hr * 1.05, rz: 0.12 }));
  // 나뭇가지 팔
  if (s.arms) for (const sg of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.7, 6), mat(0x6B4430), { x: sg * (R[1] + 0.25), y: ys[1] + 0.12, rz: sg * -1.0 }));
  g.scale.setScalar(scale);
  return g;
}

// ---------- 겨울에만 생기는 곳 ----------
export function winterBuilding(p) {
  const g = new THREE.Group();
  const white = mat(0xFFFFFF, { roughness: 0.9 });
  if (p.kind === 'cocoa') {   // ☕ 코코아 가게: 나무 가판대 + 줄무늬 지붕 + 큰 컵
    const wood = mat(0xB07A52), dark = mat(0x7A4A2A);
    g.add(mesh(new THREE.BoxGeometry(2.8, 1.1, 1.4), wood, { y: 0.55 }));
    g.add(mesh(new THREE.BoxGeometry(2.9, 0.12, 1.5), dark, { y: 1.15 }));
    for (const x of [-1.3, 1.3]) g.add(mesh(new THREE.BoxGeometry(0.14, 1.5, 0.14), dark, { x, y: 1.9, z: 0.6 }));
    for (let i = 0; i < 6; i++) g.add(mesh(new THREE.BoxGeometry(0.5, 0.08, 1.7), mat(i % 2 ? 0xFFFFFF : 0x8A5A2E), { x: -1.25 + i * 0.5, y: 2.7, z: 0.15, rx: 0.25 }));
    g.add(mesh(new THREE.BoxGeometry(3.0, 0.2, 1.8), white, { y: 2.88, z: 0.1, rx: 0.25, cast: false }));   // 지붕 위 눈
    const cup = new THREE.Group(); cup.position.set(0, 3.55, 0.2); g.add(cup);
    cup.add(mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.8, 20), mat(0xFFFFFF, { roughness: 0.3 })));
    cup.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 20), mat(0x7A4A2A), { y: 0.38, cast: false }));
    cup.add(mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16), mat(0xFFFFFF), { x: 0.5, ry: Math.PI / 2 }));
    for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.18, 12), mat([0xFFFFFF, 0xF27BA6, 0x4FA8E8, 0xF5C531][i]), { x: -0.9 + i * 0.6, y: 1.3, z: 0.4, cast: false }));
    g.userData.steam = [];
    const sm = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.6, depthWrite: false });
    for (let i = 0; i < 4; i++) { const s = mesh(new THREE.SphereGeometry(0.14, 10, 8), sm, { y: 4.1 + i * 0.3, cast: false }); g.add(s); g.userData.steam.push(s); }
  } else if (p.kind === 'snowman') {   // ⛄ 눈사람 마당: 큰 눈사람 + 반 눈사람 전시(뒤쪽 반원)
    g.add(mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.25, 24), white, { y: 0.12 }));
    const big = makeSnowman({ b: [1.2, 1.1, 1.1], eye: 0, nose: 0, mouth: 0, hat: 1, scarf: 0, arms: true }, 1.2); g.add(big);
    const show = new THREE.Group(); g.add(show); g.userData.show = show;
  } else if (p.kind === 'rink') {   // ⛸ 스케이트장: 얼음판(걸어 들어가요)
    g.add(mesh(new THREE.CylinderGeometry(p.size, p.size, 0.12, 48), mat(0xCDEBFF, { roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.92 }), { y: 0.06, cast: false }));
    g.add(mesh(new THREE.TorusGeometry(p.size, 0.22, 8, 48), white, { y: 0.14, rx: Math.PI / 2 }));
    const line = new THREE.MeshBasicMaterial({ color: 0x9FD3F5, transparent: true, opacity: 0.7 });
    g.add(mesh(new THREE.RingGeometry(1.0, 1.08, 40), line, { y: 0.13, rx: -Math.PI / 2, cast: false }));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; if (Math.abs(Math.cos(a) - 1) < 0.2) continue; g.add(mesh(new THREE.ConeGeometry(0.18, 0.55, 8), mat(0xF4F7FF), { x: Math.sin(a) * (p.size + 0.45), y: 0.28, z: Math.cos(a) * (p.size + 0.45) })); }
  } else if (p.kind === 'sledhill') {   // 🛷 썰매 언덕: 눈 언덕 + 깃발 + 썰매
    g.add(mesh(new THREE.SphereGeometry(p.size, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), white, { s: [1, 0.8, 1] }));
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), mat(0x6B4430), { y: p.size * 0.8 + 0.5 }));
    g.add(mesh(new THREE.BoxGeometry(0.6, 0.35, 0.04), mat(0xE5534B), { x: 0.3, y: p.size * 0.8 + 0.9 }));
    const sled = new THREE.Group(); sled.position.set(0, 0.18, p.size + 0.6); g.add(sled);
    sled.add(mesh(new THREE.BoxGeometry(0.7, 0.1, 1.2), mat(0xE5534B)));
    for (const x of [-0.3, 0.3]) sled.add(mesh(new THREE.BoxGeometry(0.06, 0.06, 1.4), mat(0x7A4A2A), { x, y: -0.1 }));
  } else if (p.kind === 'fort') {   // ❄ 눈싸움 마당: 눈 벽 두 개 + 눈덩이 더미
    for (const [x, z, ry] of [[-1.1, -0.4, 0.3], [1.1, 0.4, -0.3]]) g.add(mesh(new THREE.BoxGeometry(1.8, 0.8, 0.5), white, { x, y: 0.4, z, ry }));
    for (let i = 0; i < 6; i++) g.add(mesh(new THREE.SphereGeometry(0.18, 10, 8), white, { x: -0.3 + (i % 3) * 0.3, y: 0.18 + Math.floor(i / 3) * 0.25, z: 1.2 }));
  } else if (p.kind === 'campfire') {   // 🔥 모닥불: 통나무 + 불꽃 + 둘레 돌
    for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.3, 8), mat(0x7A4A2A), { y: 0.2, rz: Math.PI / 2, ry: (i * Math.PI) / 3 }));
    const fm = new THREE.MeshBasicMaterial({ color: 0xFF9A2E }), fm2 = new THREE.MeshBasicMaterial({ color: 0xFFD34E });
    g.add(mesh(new THREE.ConeGeometry(0.42, 1.1, 10), fm, { y: 0.8, cast: false })); g.add(mesh(new THREE.ConeGeometry(0.22, 0.7, 10), fm2, { y: 0.7, cast: false }));
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; g.add(mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(0x9AA3AE), { x: Math.sin(a) * 1.0, y: 0.1, z: Math.cos(a) * 1.0 })); }
    const light = new THREE.PointLight(0xFFA040, 1.2, 8); light.position.y = 1.2; g.add(light);
  } else if (p.kind === 'topyard') {   // 🌀 팽이 마당: 나무 판 + 큰 팽이
    g.add(mesh(new THREE.CylinderGeometry(p.size, p.size, 0.2, 32), mat(0xC9A27A), { y: 0.1 }));
    const top = new THREE.Group(); top.position.y = 0.2; g.add(top); g.userData.spin = top;
    top.add(mesh(new THREE.ConeGeometry(0.55, 0.7, 16), mat(0xE5534B), { y: 0.35, rx: Math.PI }));
    top.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 16), mat(0x4FA8E8), { y: 0.78 }));
    top.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 8), mat(0x6B4430), { y: 1.05 }));
  } else if (p.kind === 'gifthouse') {   // 🎁 선물 집: 작은 집 + 눈 지붕 + 앞에 선물 상자
    g.add(mesh(new THREE.BoxGeometry(2.4, 1.6, 2.0), mat(0xE5534B), { y: 0.8 }));
    const roof = mesh(new THREE.ConeGeometry(1.95, 1.1, 4), white, { y: 2.15, ry: Math.PI / 4 }); roof.scale.set(1, 1, 0.85); g.add(roof);
    g.add(mesh(new THREE.BoxGeometry(0.7, 1.0, 0.06), mat(0x7A4A2A), { y: 0.5, z: 1.02 }));
    g.add(mesh(new THREE.BoxGeometry(0.12, 1.62, 2.04), mat(0x4FB477), { y: 0.8 }));
    for (const [x, c, sz] of [[-0.75, 0x4FA8E8, 0.45], [0.8, 0xF5C531, 0.38], [0.15, 0xF27BA6, 0.3]]) {
      g.add(mesh(new THREE.BoxGeometry(sz, sz, sz), mat(c), { x, y: sz / 2, z: 1.45 }));
      g.add(mesh(new THREE.BoxGeometry(sz + 0.02, sz + 0.02, 0.07), mat(0xFFFFFF), { x, y: sz / 2, z: 1.45 }));
    }
  } else if (p.kind === 'quizgate') {   // ❓ 겨울 퀴즈: 얼음 아치 + 물음표 판
    const ice = mat(0x9FD3F5, { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9 });
    for (const x of [-1.1, 1.1]) g.add(mesh(new THREE.BoxGeometry(0.45, 2.2, 0.45), ice, { x, y: 1.1 }));
    g.add(mesh(new THREE.BoxGeometry(2.8, 0.45, 0.55), ice, { y: 2.4 }));
    g.add(mesh(new THREE.BoxGeometry(2.9, 0.14, 0.6), white, { y: 2.68, cast: false }));
    g.add(mesh(new THREE.TorusGeometry(0.32, 0.09, 8, 16, Math.PI * 1.4), mat(0x2E6FB0), { y: 3.35, rz: -0.6 }));
    g.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0x2E6FB0), { y: 2.9 }));
  }
  const lb = label(p.name, p.css); lb.position.set(0, p.kind === 'cocoa' ? 4.9 : p.kind === 'rink' ? 1.6 : p.kind === 'campfire' || p.kind === 'topyard' ? 2.6 : p.kind === 'fort' ? 2.4 : p.kind === 'quizgate' ? 4.0 : 3.7, 0); g.add(lb);
  const doorZ = p.size + 1.2;
  const ring = mesh(new THREE.RingGeometry(0.75, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, depthWrite: false }), { rx: -Math.PI / 2, y: 0.05, z: doorZ, cast: false });
  g.add(ring); g.userData.ring = ring;
  return g;
}
// 눈사람 마당 뒤 반원에 우리 반 눈사람(최근 8개)
export function setSnowmenShow(b, list) {
  const show = b && b.userData.show; if (!show) return;
  show.clear();
  const L = list.slice(-8);
  L.forEach((s, i) => {
    const a = Math.PI + (i - (L.length - 1) / 2) * 0.42;
    const m = makeSnowman(s, 0.75); m.position.set(Math.sin(a) * 3.0, 0, Math.cos(a) * 3.0); m.rotation.y = a + Math.PI;
    show.add(m);
    if (s.name || s.id) { const t = label(s.name || s.id, '#3E7CC0'); t.scale.set(1.6, 0.38, 1); t.position.set(m.position.x, 2.0, m.position.z); show.add(t); }
  });
}

// 눈 덮인 나무 꼭대기
export function snowCap(tree, s = 1) {
  tree.add(mesh(new THREE.IcosahedronGeometry(0.55 * s, 1), mat(0xFFFFFF, { roughness: 0.95 }), { y: 2.55 * s, s: [1, 0.55, 1] }));
  return tree;
}

// ---------- 하늘·눈·불빛 ----------
// scene: 장면, lights: { hemi, sun }, opts.plazaR: 장식 불빛 둘레
export function setupWinter(scene, { hemi, sun, plazaR = 13 } = {}) {
  const R = rand(1225);
  // 하늘 공(위·아래 색을 낮밤에 따라 섞어요)
  const skyGeo = new THREE.SphereGeometry(320, 24, 14);
  const cols = new Float32Array(skyGeo.attributes.position.count * 3);
  skyGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -10; scene.add(sky); scene.background = null;
  const DAY = [new THREE.Color(0x8FC3F2), new THREE.Color(0xE4EEFA)], NIGHT = [new THREE.Color(0x0B1238), new THREE.Color(0x2A2D6B)];
  const top = new THREE.Color(), bot = new THREE.Color(), tmp = new THREE.Color();
  // 밤하늘 별
  const sp = []; for (let i = 0; i < 500; i++) { const a = R() * Math.PI * 2, e = 0.12 + R() * 1.3; sp.push(Math.cos(e) * Math.sin(a) * 300, Math.sin(e) * 300, Math.cos(e) * Math.cos(a) * 300); }
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xFFFFFF, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  scene.add(new THREE.Points(starGeo, starMat));
  // 오로라: 하늘 북쪽 물결 띠 셋
  const auroraTex = canvasTex(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(160,110,255,0)'); gr.addColorStop(0.35, 'rgba(150,120,255,.55)'); gr.addColorStop(0.7, 'rgba(90,255,190,.9)'); gr.addColorStop(1, 'rgba(90,255,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  // 카메라가 위에서 내려다봐서 하늘은 안 보여요 → 섬 둘레를 감싸는 물결 커튼으로(어느 쪽을 봐도 뒤에 보여요)
  const auroras = [];
  for (let i = 0; i < 2; i++) {
    const geo = new THREE.CylinderGeometry(52 + i * 10, 52 + i * 10, 34, 120, 1, true);
    const m = new THREE.MeshBasicMaterial({ map: auroraTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const a = new THREE.Mesh(geo, m); a.position.y = 4 - i * 6; a.renderOrder = -5; a.visible = false;
    a.userData.base = Float32Array.from(geo.attributes.position.array); a.userData.ph = i * 1.7;
    scene.add(a); auroras.push(a);
  }
  // 내리는 눈
  const N = 1400, snowPos = new Float32Array(N * 3), speed = new Float32Array(N);
  for (let i = 0; i < N; i++) { snowPos[i * 3] = (R() - 0.5) * 80; snowPos[i * 3 + 1] = R() * 34; snowPos[i * 3 + 2] = (R() - 0.5) * 80; speed[i] = 1.2 + R() * 1.6; }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const flake = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ size: 0.32, map: flake, transparent: true, depthWrite: false, color: 0xFFFFFF }));
  scene.add(snow);
  // 움직임 줄이기를 켠 기기에서는 눈이 내리지 않아요
  const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches; snow.visible = !still;
  // 장식 불빛: 광장 둘레 전구 줄
  const bulbs = [], bulbCols = XMAS ? [0xE5534B, 0xFFD34E, 0x3FBF6F, 0xFFFFFF, 0xF08A24] : [0xFF6B6B, 0xFFD34E, 0x6BE3A2, 0x7FB8FF, 0xF7A8E0];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2, r = plazaR + 0.7, sag = Math.abs(Math.sin(i * Math.PI / 6.4)) * 0.35;
    const b = mesh(new THREE.SphereGeometry(0.11, 8, 6), glow(bulbCols[i % 5], 0.2), { x: Math.sin(a) * r, y: 2.6 - sag, z: -Math.cos(a) * r, cast: false });
    scene.add(b); bulbs.push(b);
  }
  // 🌟 별 조각
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.2 : 0.48; i ? starShape.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, -Math.sin(a) * r); }
  const starGeo2 = new THREE.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }); starGeo2.center();
  const pieceMat = glow(0xFFD34E, 0.8, { metalness: 0.3, roughness: 0.3 });
  const pieces = STAR_SPOTS.map((s) => { const m = mesh(starGeo2, pieceMat, { x: s.x, y: 1.0, z: s.z }); scene.add(m); return m; });

  function update(t, dt, camT) {
    const n = nightAmount();
    // 하늘색·안개·빛
    for (let i = 0; i < skyGeo.attributes.position.count; i++) {
      const y = skyGeo.attributes.position.getY(i) / 320, k = Math.max(0, Math.min(1, (y + 0.15) / 0.9));
      top.copy(DAY[0]).lerp(NIGHT[0], n); bot.copy(DAY[1]).lerp(NIGHT[1], n);
      tmp.copy(bot).lerp(top, k); cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
    }
    skyGeo.attributes.color.needsUpdate = true;
    if (scene.fog) scene.fog.color.copy(DAY[1]).lerp(NIGHT[1], n);
    if (hemi) hemi.intensity = 1.6 - 0.95 * n;
    if (sun) { sun.intensity = 2.0 - 1.55 * n; sun.color.setHex(0xFFF4E2).lerp(tmp.setHex(0xA9B8FF), n); }
    starMat.opacity = n * 0.9;
    auroras.forEach((a) => {
      a.material.opacity = n * 0.75; a.visible = n > 0.01;
      if (a.visible) {
        const p = a.geometry.attributes.position, b = a.userData.base;
        for (let i = 0; i < p.count; i++) {
          const x = b[i * 3], z = b[i * 3 + 2], ang = Math.atan2(x, z), k = 1 + (Math.sin(ang * 5 + t * 0.35 + a.userData.ph) * 0.06 + Math.sin(ang * 11 - t * 0.6) * 0.025);
          p.setX(i, x * k); p.setZ(i, z * k);
        }
        p.needsUpdate = true;
      }
    });
    bulbs.forEach((b, i) => { b.material.emissiveIntensity = 0.25 + n * (0.9 + 0.6 * Math.max(0, Math.sin(t * 3 + i * 0.7))); });
    // 눈: 내 둘레에서 계속 내려요
    if (still) { pieces.forEach((m) => { m.position.y = 1.0; }); return; }
    const cx = camT ? camT.x : 0, cz = camT ? camT.z : 0;
    for (let i = 0; i < N; i++) {
      let y = snowPos[i * 3 + 1] - speed[i] * dt; if (y < 0) y += 34;
      snowPos[i * 3 + 1] = y; snowPos[i * 3] += Math.sin(t * 0.8 + i) * 0.3 * dt;
    }
    snow.position.set(cx, 0, cz); snowGeo.attributes.position.needsUpdate = true;
    pieces.forEach((m, i) => { m.rotation.y = t * 1.6 + i; m.position.y = 1.0 + Math.sin(t * 2.2 + i) * 0.18; });
  }
  function setFound(found) { pieces.forEach((m, i) => { m.visible = !found.includes(i); }); }
  return { update, setFound, get night() { return nightAmount(); } };
}
