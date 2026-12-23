// 엔트리 게임 월드 3D 장면 — 파스텔 떠 있는 섬, 메인 광장, 게임관, 캐릭터(도형으로만 만들어요: 그림 파일 없음)
import * as THREE from '../vendor/three/three.module.min.js';
import { PLACES, HALLS, ISLAND_R, PLAZA_R, GATE, ENTRY_PATH, EMOTES, SPAWN } from './world.js';
import { heroSvg, thingSvg, load } from '../../island-maker/js/art.js';
import { makeExplorer } from '../../learning-island/js/explorer.js';
import { WINTER, XMAS, XSTYLE, STAR_SPOTS } from './winter.js';
import { dressWinter, winterBuilding, setSnowmenShow, snowCap, setupWinter } from './winter3d.js';

const FONT = 'Jua, "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif';
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.02, ...o });
const glow = (color, k = 0.9, o = {}) => mat(color, { emissive: color, emissiveIntensity: k, ...o });
function mesh(geo, m, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true, recv = false } = {}) {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz);
  me.castShadow = cast; me.receiveShadow = recv; return me;
}
function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- 글씨·그림 판(캔버스 → 텍스처) ----------
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
// 남색 둥근 간판에 흰 글씨 (그림 시안의 간판처럼)
function signTex(text, sub = '', bg = '#3B3486') {
  return canvasTex(1024, sub ? 300 : 220, (g, w, h) => {
    rr(g, 10, 10, w - 20, h - 20, 70); g.fillStyle = '#FFFFFF'; g.fill();
    rr(g, 24, 24, w - 48, h - 48, 58); g.fillStyle = bg; g.fill();
    g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `120px ${FONT}`; g.fillText(text, w / 2, sub ? 128 : h / 2 + 6);
    if (sub) { g.font = `62px ${FONT}`; g.fillStyle = '#FFE9A3'; g.fillText(sub, w / 2, 228); }
  });
}
function screenTex(icon, c1, c2) {
  return canvasTex(512, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    rr(g, 0, 0, w, h, 40); g.fillStyle = gr; g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 53) % h, 6 + (i % 3) * 4, 0, 7); g.fill(); }
    g.font = `150px ${FONT}, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#FFFFFF'; g.fillText(icon, w / 2, h / 2 - 30);
    rr(g, w / 2 - 90, h - 92, 180, 66, 33); g.fillStyle = '#6C5BD6'; g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(w / 2 - 14, h - 76); g.lineTo(w / 2 + 22, h - 59); g.lineTo(w / 2 - 14, h - 42); g.fill();
  });
}
function badgeTex(icon, bg) {
  return canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(w / 2, w / 2, 124, 0, 7); g.fill();
    g.fillStyle = bg; g.beginPath(); g.arc(w / 2, w / 2, 108, 0, 7); g.fill();
    g.font = `120px ${FONT}, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF';
    g.fillText(icon, w / 2, w / 2 + 8);
  });
}
function plane(tex, w, h, o = {}) { return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, ...o }), { cast: false }); }

// 머리 위 이름표·말풍선(늘 카메라를 봐요)
function labelSprite(text, { bg = 'rgba(255,255,255,.95)', fg = '#2E2A3B', size = 54, h = 0.55 } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = `${size}px ${FONT}`; const tw = Math.min(900, g.measureText(text).width);
  c.width = Math.ceil(tw + 60); c.height = size + 34;
  g.font = `${size}px ${FONT}`; rr(g, 2, 2, c.width - 4, c.height - 4, (c.height - 4) / 2); g.fillStyle = bg; g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 3, tw);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set((h * c.width) / c.height, h, 1); s.renderOrder = 10;
  return s;
}
function emojiSprite(emoji) {
  const t = canvasTex(160, 160, (g) => {
    g.fillStyle = '#FFFFFF'; rr(g, 8, 8, 144, 126, 40); g.fill();
    g.beginPath(); g.moveTo(66, 132); g.lineTo(80, 154); g.lineTo(96, 132); g.fill();
    g.font = '86px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 80, 74);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(0.95, 0.95, 1); s.renderOrder = 11; return s;
}

// 고르는 말 말풍선
function bubbleSprite(text) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), size = 46;
  g.font = `${size}px ${FONT}`; const tw = Math.min(700, g.measureText(text).width);
  c.width = Math.ceil(tw + 56); c.height = size + 56;
  g.font = `${size}px ${FONT}`;
  rr(g, 3, 3, c.width - 6, c.height - 26, 26); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#E5534B'; g.stroke();
  g.beginPath(); g.moveTo(c.width / 2 - 14, c.height - 24); g.lineTo(c.width / 2, c.height - 4); g.lineTo(c.width / 2 + 14, c.height - 24); g.fillStyle = '#FFFFFF'; g.fill();
  g.fillStyle = '#2E2A3B'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, (c.height - 22) / 2 + 3, tw);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  const h = 0.78; s.scale.set((h * c.width) / c.height, h, 1); s.renderOrder = 12; return s;
}

// ---------- 캐릭터: 배움섬 탐험대원 (../../learning-island/js/explorer.js) ----------
// look: { hair, style, skin, hat } (js/look.js). 없으면 seed 로 아무렇게나(NPC)
export function makeKid(shirtHex, seed = 1, look = null) {
  const w = look && look.w;   // ❄ 겨울 꾸미기(털모자를 쓰면 원래 모자는 벗어요)
  const k = makeExplorer(shirtHex, seed, w && w.beanie ? { ...look, hat: -1, beanie: true } : look);
  if (w) dressWinter(k, w);
  const r = rand(seed * 31 + 7);
  Object.assign(k.userData, { t: r() * 10, headY: k.userData.head.position.y, armZ: Math.abs(k.userData.armL.rotation.z) });
  return k;
}
function animateKid(k, dt, moving, dance) {
  const u = k.userData; u.t += dt * (moving ? 9 : 2.2);
  const s = moving ? Math.sin(u.t) * 0.6 : 0;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8;
  u.head.position.y = u.headY + (moving ? Math.abs(Math.cos(u.t)) * 0.05 : Math.sin(u.t) * 0.02);
  if (dance) { u.armL.rotation.z = -u.armZ - 0.9 - Math.sin(u.t * 3) * 0.9; u.armR.rotation.z = u.armZ + 0.9 + Math.sin(u.t * 3) * 0.9; k.rotation.y += dt * 4; }
  else { u.armL.rotation.z = -u.armZ; u.armR.rotation.z = u.armZ; }
}

// 길잡이 로봇(광장)
function makeRobot() {
  const g = new THREE.Group();
  const white = mat(0xFFFFFF, { roughness: 0.35 }), blue = glow(0x4F7BFF, 0.35);
  g.add(mesh(new THREE.CapsuleGeometry(0.42, 0.3, 6, 16), white, { y: 0.75 }));
  const head = mesh(new THREE.SphereGeometry(0.62, 28, 20), white, { y: 1.75 }); head.scale.set(1.15, 0.9, 1);
  g.add(head);
  const face = mesh(new THREE.SphereGeometry(0.5, 24, 16, -0.9, 1.8, 0.75, 1.5), mat(0x1F2448, { roughness: 0.2 }), { y: 1.75, z: 0.12, cast: false }); face.scale.set(1.15, 0.9, 1);
  g.add(face);
  const eyeM = glow(0x7FE7FF, 1.6);
  for (const x of [-0.2, 0.2]) g.add(mesh(new THREE.TorusGeometry(0.09, 0.03, 6, 12, Math.PI), eyeM, { x, y: 1.78, z: 0.6, cast: false }));
  for (const x of [-0.72, 0.72]) g.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 16), blue, { x, y: 1.75, rz: Math.PI / 2 }));
  for (const x of [-0.5, 0.5]) g.add(mesh(new THREE.CapsuleGeometry(0.11, 0.3, 4, 8), white, { x, y: 0.85, rz: x > 0 ? -0.5 : 0.5 }));
  g.add(mesh(new THREE.CircleGeometry(0.16, 3), glow(0x4F7BFF, 0.4), { y: 0.85, z: 0.43, rz: -Math.PI / 2, cast: false }));
  return g;
}

// ---------- 건물 ----------
function hallBuilding(p) {
  const g = new THREE.Group();
  const base = new THREE.Color(p.color);
  const wall = mat(base.clone().lerp(new THREE.Color(0xFFFFFF), 0.35)), trim = mat(base), white = mat(0xFFFFFF, { roughness: 0.4 });
  g.add(mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.4, 32), white, { y: 0.2, recv: true }));
  g.add(mesh(new THREE.BoxGeometry(5.4, 3.6, 4.2), wall, { y: 2.2 }));
  g.add(mesh(new THREE.CylinderGeometry(2.7, 2.7, 4.2, 32, 1, false, -Math.PI / 2, Math.PI), trim, { y: 4.0, rx: -Math.PI / 2 }));
  // 둥근 앞틀
  g.add(mesh(new THREE.TorusGeometry(2.55, 0.28, 12, 32, Math.PI), white, { y: 4.0, z: 2.12 }));
  for (const x of [-2.55, 2.55]) g.add(mesh(new THREE.BoxGeometry(0.56, 3.6, 0.56), white, { x, y: 2.2, z: 2.12 }));
  // 화면(게임 그림) + 빛나는 문
  const icon = p.kind === 'popular' ? '🏆' : p.icon;
  const scr = plane(screenTex(icon, '#' + base.clone().offsetHSL(0, 0.1, 0.05).getHexString(), '#' + base.clone().offsetHSL(0.08, 0.1, -0.08).getHexString()), 3.4, 2.1);
  scr.position.set(0, 3.55, 2.13); g.add(scr);
  g.add(mesh(new THREE.BoxGeometry(1.6, 2.0, 0.1), glow(0xE9E2FF, 0.55), { y: 1.4, z: 2.12, cast: false }));
  g.add(mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 24, 1, false, -Math.PI / 2, Math.PI), glow(0xE9E2FF, 0.55), { y: 2.4, z: 2.12, rx: Math.PI / 2, cast: false }));
  // 간판·꼭대기 배지
  const sign = plane(signTex(p.name), 4.6, 1.0); sign.position.set(0, 5.4, 2.2); sign.rotation.x = -0.12; g.add(sign);
  const badge = plane(badgeTex(icon, '#' + base.clone().offsetHSL(0, 0.15, -0.12).getHexString()), 1.5, 1.5); badge.position.set(0, 7.15, 0.6); g.add(badge);
  // 바닥 불빛 고리(가까이 오면 밝아져요)
  const ring = mesh(new THREE.RingGeometry(1.2, 1.55, 40), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0.0, depthWrite: false }), { rx: -Math.PI / 2, y: 0.05, z: 4.3, cast: false });
  g.add(ring); g.userData.ring = ring;
  return g;
}
// 배움 게이트(아치): 시안처럼 둥근 받침 + 색 아치 + 빛나는 문
function hallGate(p) {
  const g = new THREE.Group();
  const base = new THREE.Color(p.color);
  const arch = mat(base), white = mat(0xFFFFFF, { roughness: 0.4 }), gold = mat(0xF2C84B, { metalness: 0.2, roughness: 0.4 });
  g.add(mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.4, 40), white, { y: 0.2, recv: true }));
  g.add(mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.08, 40), mat(base.clone().lerp(new THREE.Color(0xFFFFFF), 0.6)), { y: 0.43, cast: false, recv: true }));
  for (const x of [-2.4, 2.4]) {
    g.add(mesh(new THREE.CylinderGeometry(0.42, 0.5, 3.4, 20), mat(0xDCD9E6), { x, y: 2.1 }));
    g.add(mesh(new THREE.TorusGeometry(0.46, 0.09, 8, 20), gold, { x, y: 3.75, rx: Math.PI / 2, cast: false }));
  }
  g.add(mesh(new THREE.TorusGeometry(2.4, 0.5, 16, 48, Math.PI), arch, { y: 3.8 }));
  g.add(mesh(new THREE.TorusGeometry(2.4, 0.14, 8, 48, Math.PI), glow(0xFFFFFF, 0.35), { y: 3.8, z: 0.48, cast: false }));
  // 빛나는 문(반투명)
  const portal = new THREE.Shape(); portal.moveTo(-1.95, 0); portal.lineTo(-1.95, 3.3); portal.absarc(0, 3.3, 1.95, Math.PI, 0, true); portal.lineTo(1.95, 0); portal.lineTo(-1.95, 0);
  g.add(mesh(new THREE.ShapeGeometry(portal, 24), new THREE.MeshBasicMaterial({ color: base.clone().lerp(new THREE.Color(0xFFFFFF), 0.55), transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }), { y: 0.45, cast: false }));
  // 꼭대기 보석
  g.add(mesh(new THREE.OctahedronGeometry(0.42), glow(0xFFD34E, 0.5), { y: 6.75, cast: false }));
  const sign = plane(signTex(p.name, '', p.css), 4.4, 0.95); sign.position.set(0, 7.75, 0.2); g.add(sign);
  const ring = mesh(new THREE.RingGeometry(1.2, 1.55, 40), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, depthWrite: false }), { rx: -Math.PI / 2, y: 0.05, z: 4.3, cast: false });
  g.add(ring); g.userData.ring = ring;
  return g;
}
// 축제 무대: 빨간 기둥 · 보라 막 · 노란 지붕띠 · 반짝 전구(랜덤뽑기 경주장)
function stageBuilding(p) {
  const g = new THREE.Group();
  const red = mat(0xD8443A), purple = mat(0x6C4BD8), yellow = mat(0xF2C84B), white = mat(0xFFFFFF, { roughness: 0.4 });
  g.add(mesh(new THREE.CylinderGeometry(3.8, 4.0, 0.7, 40), white, { y: 0.35, recv: true }));
  g.add(mesh(new THREE.CylinderGeometry(3.6, 3.6, 4.8, 40, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0x6C4BD8, roughness: 0.7, side: THREE.DoubleSide }), { y: 3.1, z: -0.4 }));
  for (const x of [-3.3, 3.3]) g.add(mesh(new THREE.BoxGeometry(0.7, 5.2, 0.7), red, { x, y: 3.1, z: 0.6 }));
  g.add(mesh(new THREE.BoxGeometry(7.6, 0.7, 0.9), yellow, { y: 5.9, z: 0.6 }));
  g.add(mesh(new THREE.TorusGeometry(1.4, 0.16, 8, 32), mat(0x8ED081), { y: 0.75, rx: Math.PI / 2, cast: false }));
  g.add(mesh(new THREE.OctahedronGeometry(0.4), glow(0xFFD34E, 0.6), { y: 5.2, z: 1.0, cast: false }));
  const lights = [];
  for (let i = 0; i < 9; i++) { const l = mesh(new THREE.SphereGeometry(0.13, 10, 8), glow([0xFFFFFF, 0xFFE27A, 0xFF9FB4][i % 3], 1.2), { x: -3.2 + i * 0.8, y: 5.45, z: 1.1, cast: false }); g.add(l); lights.push(l); }
  g.userData.lights = lights;
  const sign = plane(signTex(p.name, '랜덤뽑기 경주장', '#D8443A'), 4.2, 1.25); sign.position.set(0, 7.0, 0.7); g.add(sign);
  const ring = mesh(new THREE.RingGeometry(1.2, 1.55, 40), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, depthWrite: false }), { rx: -Math.PI / 2, y: 0.05, z: 4.3, cast: false });
  g.add(ring); g.userData.ring = ring;
  return g;
}
// 광장 안 세 곳: 시상대 · 포춘쿠키 가게 · 오늘의 수업 게시판
function boardTex() {
  return canvasTex(512, 340, (g, w, h) => {
    rr(g, 0, 0, w, h, 26); g.fillStyle = '#FFF6E6'; g.fill();
    g.fillStyle = '#D8443A'; g.font = `64px ${FONT}`; g.textAlign = 'center'; g.fillText('오늘의 수업', w / 2, 86);
    g.fillStyle = '#2E3A59'; g.font = `40px ${FONT}`;
    ['순차 · 반복 · 조건', '🏁 레이스 · 🗺 탐험'].forEach((t, i) => g.fillText(t, w / 2, 170 + i * 70));
  });
}
function spotProp(p) {
  const g = new THREE.Group();
  const white = mat(0xFFFFFF, { roughness: 0.4 });
  if (p.id === 'podium') {
    const H = [1.3, 0.9, 0.65], X = [0, -1.15, 1.15], C = [0xF2D45C, 0xD0D6DC, 0xE6B57E];
    H.forEach((h, i) => g.add(mesh(new THREE.BoxGeometry(1.1, h, 1.1), mat(C[i]), { x: X[i], y: h / 2 })));
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.5, 12), mat(0xF2C84B, { metalness: 0.3 }), { y: 1.55 }));
    g.add(mesh(new THREE.CylinderGeometry(0.42, 0.18, 0.55, 20), mat(0xF2C84B, { metalness: 0.3 }), { y: 2.05 }));
  } else if (p.id === 'cookie') {
    g.add(mesh(new THREE.BoxGeometry(2.6, 1.1, 1.3), white, { y: 0.55 }));
    for (let i = 0; i < 6; i++) g.add(mesh(new THREE.BoxGeometry(0.46, 0.08, 1.6), mat(i % 2 ? 0xFFFFFF : 0xFF7A6B), { x: -1.15 + i * 0.46, y: 2.35, z: 0.1, rx: 0.25 }));
    for (const x of [-1.2, 1.2]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 8), white, { x, y: 1.7, z: 0.55 }));
    for (let i = 0; i < 5; i++) g.add(mesh(new THREE.SphereGeometry(0.2, 12, 8), mat(0xF2B544), { x: -0.9 + i * 0.45, y: 1.2, z: 0.25, cast: false }));
  } else if (p.id === 'together') {
    // 🎪 배움광장: 주황·크림 줄무늬 천막 + 앞에 큰 TV
    const stripes = 10;
    for (let i = 0; i < stripes; i++) {
      const a0 = (i / stripes) * Math.PI * 2;
      g.add(mesh(new THREE.ConeGeometry(1.7, 1.3, 3, 1, true, a0, (Math.PI * 2) / stripes), mat(i % 2 ? 0xFFF3DC : 0xF2A93B, { side: THREE.DoubleSide }), { y: 2.35, cast: false }));
    }
    g.add(mesh(new THREE.CylinderGeometry(1.55, 1.55, 1.7, 24, 1, true), mat(0x2F7A3F, { side: THREE.DoubleSide }), { y: 0.85 }));
    g.add(mesh(new THREE.SphereGeometry(0.14, 12, 8), mat(0xFFD34E), { y: 3.1 }));
    g.add(mesh(new THREE.BoxGeometry(1.5, 0.95, 0.1), mat(0x3A2A1A), { y: 1.05, z: 1.62 }));
    g.add(mesh(new THREE.BoxGeometry(1.32, 0.78, 0.02), new THREE.MeshBasicMaterial({ color: 0xFFE27A }), { y: 1.05, z: 1.68, cast: false }));
  } else {
    for (const x of [-1.1, 1.1]) g.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.0, 8), mat(0x8A5A2E), { x, y: 1.0 }));
    g.add(mesh(new THREE.BoxGeometry(2.5, 1.65, 0.12), mat(0xB98A5E), { y: 1.75 }));
    const bt = plane(boardTex(), 2.3, 1.5); bt.position.set(0, 1.75, 0.07); g.add(bt);
  }
  const sign = labelSprite(p.name, { bg: p.css, fg: '#FFFFFF', size: 50, h: 0.62 }); sign.position.set(0, p.id === 'board' ? 3.15 : 3.0, 0); g.add(sign);
  const ring = mesh(new THREE.RingGeometry(0.75, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, depthWrite: false }), { rx: -Math.PI / 2, y: 0.05, z: p.size + 1.2, cast: false });
  g.add(ring); g.userData.ring = ring;
  return g;
}
function galleryBuilding(p) {
  const g = new THREE.Group();
  const white = mat(0xFFFFFF, { roughness: 0.35 }), cream = mat(0xF6F2FF);
  g.add(mesh(new THREE.CylinderGeometry(5.6, 5.9, 0.5, 40), cream, { y: 0.25, recv: true }));
  g.add(mesh(new THREE.CylinderGeometry(4.8, 4.8, 3.8, 40), white, { y: 2.4 }));
  g.add(mesh(new THREE.CylinderGeometry(5.1, 5.1, 0.35, 40), mat(0xD9CCFA), { y: 4.4 }));
  g.add(mesh(new THREE.SphereGeometry(4.6, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xCFE6FF, { transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.1 }), { y: 4.55 }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(mesh(new THREE.TorusGeometry(4.6, 0.05, 6, 40, Math.PI), white, { y: 4.55, ry: a, cast: false })); }
  // 앞 기둥과 계단
  for (const x of [-2.6, -1.3, 1.3, 2.6]) g.add(mesh(new THREE.CylinderGeometry(0.26, 0.3, 3.8, 16), white, { x, y: 2.4, z: 5.0 }));
  g.add(mesh(new THREE.BoxGeometry(6.4, 0.5, 1.6), white, { y: 4.5, z: 4.9 }));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(5.6 - i * 0.4, 0.22, 0.9), cream, { y: 0.11 + i * 0.22, z: 6.4 - i * 0.7, recv: true }));
  g.add(mesh(new THREE.BoxGeometry(1.8, 2.6, 0.1), glow(0xE9E2FF, 0.6), { y: 1.8, z: 4.82, cast: false }));
  // 벽에 걸린 작은 액자
  for (let i = -2; i <= 2; i++) if (i) { const a = i * 0.38; g.add(mesh(new THREE.BoxGeometry(0.8, 0.6, 0.06), mat([0xFFD978, 0xF7B1D6, 0x9FCFF8, 0xB9A6F7][(i + 2) % 4]), { x: Math.sin(a) * 4.83, y: 2.8, z: Math.cos(a) * 4.83, ry: a, cast: false })); }
  const sign = plane(signTex('작품 전시관', '전체 작품 보기'), 4.6, 1.35); sign.position.set(0, 5.75, 5.1); g.add(sign);
  const badge = plane(badgeTex('🖼️', '#6C5BD6'), 1.4, 1.4); badge.position.set(0, 7.3, 4.6); g.add(badge);
  const ring = mesh(new THREE.RingGeometry(1.2, 1.55, 40), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, depthWrite: false }), { rx: -Math.PI / 2, y: 0.05, z: 6.2, cast: false });
  g.add(ring); g.userData.ring = ring;
  return g;
}
// 🕹️ 우리 반 오락실: 커다란 오락기 모양 건물. 화면에는 오락실 게임의 주인공이 나와요
function arcadeScreen() {
  const t = canvasTex(640, 400, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#FFE3BF'); sky.addColorStop(1, '#FFF7E4'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFD04A'; g.beginPath(); g.arc(540, 80, 42, 0, 7); g.fill();
    g.fillStyle = '#8FBF6A'; g.fillRect(0, 330, w, 70); g.fillStyle = '#C9915E'; g.fillRect(0, 352, w, 48);
  });
  const g = t.image.getContext('2d');
  Promise.all([[heroSvg('소방관', 1), 120, 100, 184, 234], [thingSvg('별'), 330, 130, 80, 80], [thingSvg('동전'), 420, 190, 64, 64], [thingSvg('몬스터'), 470, 230, 110, 110]].map(async ([s, ...at]) => [await load(s), at]))
    .then((l) => { for (const [im, at] of l) g.drawImage(im, ...at); t.needsUpdate = true; }).catch(() => { /* 그림 없이도 괜찮아요 */ });
  return t;
}
function arcadeBuilding(p) {
  const g = new THREE.Group(), red = mat(0xE2512F), dark = mat(0x6B3626), cream = mat(0xFFF1CF), gold = mat(0xFFC94A);
  g.add(mesh(new THREE.CylinderGeometry(3.3, 3.5, 0.35, 32), cream, { y: 0.18, recv: true }));
  g.add(mesh(new THREE.BoxGeometry(4.5, 5.2, 2.6), red, { y: 2.95, z: -0.5 }));
  for (const x of [-2.35, 2.35]) { g.add(mesh(new THREE.BoxGeometry(0.28, 5.7, 3.1), gold, { x, y: 3.2, z: -0.35 })); g.add(mesh(new THREE.BoxGeometry(0.28, 1.0, 1.0), gold, { x, y: 2.2, z: 1.35 })); }
  // 화면
  g.add(mesh(new THREE.BoxGeometry(4.0, 2.4, 0.16), dark, { y: 4.0, z: 0.86 }));
  const scr = plane(arcadeScreen(), 3.6, 2.05); scr.position.set(0, 4.0, 0.96); g.add(scr);
  // 조종판: 막대와 단추
  g.add(mesh(new THREE.BoxGeometry(4.4, 0.3, 1.2), cream, { y: 2.55, z: 1.3, rx: 0.22 }));
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 10), dark, { x: -1.2, y: 2.95, z: 1.35 }));
  g.add(mesh(new THREE.SphereGeometry(0.25, 18, 14), glow(0xE2512F, 0.3), { x: -1.2, y: 3.3, z: 1.35 }));
  [[0.5, 0xFFC94A], [1.1, 0x4FA34A], [1.7, 0xE2512F]].forEach(([x, c]) => g.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 18), glow(c, 0.4), { x, y: 2.74, z: 1.4, rx: 0.22 })));
  // 문과 지붕 전구
  g.add(mesh(new THREE.BoxGeometry(1.6, 1.9, 0.12), glow(0xFFE9B0, 0.6), { y: 1.3, z: 0.86, cast: false }));
  g.add(mesh(new THREE.BoxGeometry(0.06, 1.9, 0.14), dark, { y: 1.3, z: 0.88, cast: false }));
  g.add(mesh(new THREE.BoxGeometry(5.0, 0.3, 3.2), dark, { y: 5.75, z: -0.4 }));
  for (let i = 0; i < 9; i++) g.add(mesh(new THREE.SphereGeometry(0.12, 10, 8), glow(i % 2 ? 0xFFC94A : 0xFFFFFF, 1), { x: -2.2 + i * 0.55, y: 5.78, z: 1.24, cast: false }));
  const sign = plane(signTex('우리 반 오락실', '게임 만들고 놀기', '#C8391A'), 4.8, 1.4); sign.position.set(0, 6.65, 0.9); g.add(sign);
  const ring = mesh(new THREE.RingGeometry(1.0, 1.3, 40), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, depthWrite: false }), { rx: -Math.PI / 2, y: 0.05, z: 4.3, cast: false });
  g.add(ring); g.userData.ring = ring;
  return g;
}
function adminBuilding(p) {
  const g = new THREE.Group();
  const wall = mat(0xE8F7F1), roof = mat(0x8FD9BE), white = mat(0xFFFFFF);
  g.add(mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.35, 28), white, { y: 0.18, recv: true }));
  g.add(mesh(new THREE.BoxGeometry(4.2, 2.8, 3.6), wall, { y: 1.75 }));
  const r = mesh(new THREE.ConeGeometry(3.4, 1.8, 4), roof, { y: 4.05, ry: Math.PI / 4 }); r.scale.set(1, 1, 0.85); g.add(r);
  g.add(mesh(new THREE.BoxGeometry(1.3, 1.8, 0.1), glow(0xD8FFF0, 0.5), { y: 1.25, z: 1.82, cast: false }));
  for (const x of [-1.4, 1.4]) g.add(mesh(new THREE.BoxGeometry(0.7, 0.7, 0.08), glow(0xBDE9FF, 0.4), { x, y: 2.1, z: 1.82, cast: false }));
  const sign = plane(signTex('선생님 공간', '작품 올리기·고치기', '#2E7D68'), 4.0, 1.18); sign.position.set(0, 3.55, 2.0); g.add(sign);
  const badge = plane(badgeTex('⚙️', '#2E9C7A'), 1.2, 1.2); badge.position.set(0, 5.5, 0.6); g.add(badge);
  const ring = mesh(new THREE.RingGeometry(1.0, 1.3, 40), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, depthWrite: false }), { rx: -Math.PI / 2, y: 0.05, z: 4.3, cast: false });
  g.add(ring); g.userData.ring = ring;
  return g;
}
function tree(r, pink = false, snowy = false) {
  const g = new THREE.Group(); const s = 0.8 + r() * 0.7;
  if (snowy) { pink = false; }
  g.add(mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 1.2 * s, 8), mat(0x9A6B4B), { y: 0.6 * s }));
  const leaf = mat(pink ? [0xF9C2DA, 0xF5A9CB][Math.floor(r() * 2)] : [0x86CF6E, 0x9ADB7F, 0x74C063][Math.floor(r() * 3)]);
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.IcosahedronGeometry((0.75 - i * 0.12) * s, 1), leaf, { x: (r() - 0.5) * 0.6 * s, y: (1.5 + i * 0.5) * s, z: (r() - 0.5) * 0.6 * s }));
  if (snowy) snowCap(g, s);
  return g;
}
// 🎄 크리스마스: 뾰족한 전나무 + 방울
const ORN = [0xE5534B, 0xFFD34E, 0xFFFFFF, 0xF08A24];
function firTree(r) {
  const g = new THREE.Group(); const s = 0.8 + r() * 0.7;
  g.add(mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 0.9 * s, 8), mat(0x8A5A3B), { y: 0.45 * s }));
  const leaf = mat([0x2E8B57, 0x3A9A5F, 0x26784A][Math.floor(r() * 3)], { flatShading: true });
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.ConeGeometry((1.0 - i * 0.25) * s, 1.2 * s, 9), leaf, { y: (1.2 + i * 0.62) * s }));
  g.add(mesh(new THREE.ConeGeometry(0.45 * s, 0.4 * s, 9), mat(0xFFFFFF, { roughness: 0.95 }), { y: 2.75 * s, cast: false }));
  for (let i = 0; i < 6; i++) { const a = r() * Math.PI * 2, h = 0.9 + r() * 1.3, rad = (1.05 - (h - 0.9) * 0.45) * s; g.add(mesh(new THREE.SphereGeometry(0.09 * s, 8, 6), glow(ORN[i % 4], 0.35), { x: Math.sin(a) * rad, y: h * s, z: Math.cos(a) * rad, cast: false })); }
  return g;
}
function giftBox(w, c1, c2) {
  const b = new THREE.Group();
  b.add(mesh(new THREE.BoxGeometry(w, w, w), mat(c1), { y: w / 2 }));
  b.add(mesh(new THREE.BoxGeometry(w + 0.02, w + 0.02, 0.1), mat(c2), { y: w / 2, cast: false }));
  b.add(mesh(new THREE.BoxGeometry(0.1, w + 0.02, w + 0.02), mat(c2), { y: w / 2, cast: false }));
  for (const s of [-1, 1]) b.add(mesh(new THREE.TorusGeometry(0.1, 0.035, 6, 12), mat(c2), { x: s * 0.09, y: w + 0.06, rz: s * 0.6, cast: false }));
  return b;
}
const GIFT_COL = [[0xE5534B, 0xFFD34E], [0x2E8B57, 0xFFFFFF], [0xF08A24, 0xE5534B], [0xFFFFFF, 0xE5534B], [0xF5C531, 0x2E8B57]];
// 🍬 사탕 지팡이
function candyCane(h = 1.4) {
  const g = new THREE.Group(), red = mat(0xD9382E), white = mat(0xFFFFFF);
  for (let i = 0; i < 6; i++) g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, h / 6, 8), i % 2 ? white : red, { y: (h / 6) * (i + 0.5) }));
  g.add(mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 12, Math.PI), red, { x: 0.2, y: h }));
  return g;
}
// 🎄 광장 가운데 큰 트리(별·방울·전구·선물 상자)
function bigTree() {
  const g = new THREE.Group(); const R = rand(1225);
  g.add(mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.2, 12), mat(0x8A5A3B), { y: 0.9 }));
  const leaf = mat(0x2E8B57, { flatShading: true });
  const lv = [[2.1, 2.0, 1.9], [1.7, 1.8, 3.0], [1.25, 1.6, 4.0], [0.8, 1.3, 4.9]];
  for (const [r, h, y] of lv) g.add(mesh(new THREE.ConeGeometry(r, h, 14), leaf, { y }));
  const bulbs = [];
  for (let i = 0; i < 46; i++) {
    const k = i / 46, y = 1.4 + k * 4.0, rad = Math.max(0.25, 2.0 - k * 1.75), a = i * 2.4;
    const m = mesh(new THREE.SphereGeometry(i % 3 ? 0.11 : 0.16, 10, 8), glow(ORN[i % 4], 0.5, { metalness: 0.3, roughness: 0.3 }), { x: Math.sin(a) * rad, y, z: Math.cos(a) * rad, cast: false });
    g.add(m); bulbs.push(m);
  }
  // 꼭대기 별
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.25 : 0.6; i ? sh.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, -Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }); sg.center();
  const star = mesh(sg, glow(0xFFD34E, 1.2, { metalness: 0.4, roughness: 0.3 }), { y: 6.0, cast: false }); g.add(star);
  // 선물 상자
  const gift = [[0xE5534B, 0xFFD34E], [0x2E8B57, 0xFFFFFF], [0xF08A24, 0xE5534B], [0xFFFFFF, 0xE5534B], [0xF5C531, 0x2E8B57]];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3, d = 2.05 + R() * 0.15, w = 0.45 + R() * 0.3, [c1, c2] = gift[i % 5];
    const b = new THREE.Group(); b.position.set(Math.sin(a) * d, 0.5 + w / 2, Math.cos(a) * d); b.rotation.y = R() * 3;
    b.add(mesh(new THREE.BoxGeometry(w, w, w), mat(c1)));
    b.add(mesh(new THREE.BoxGeometry(w + 0.02, w + 0.02, 0.1), mat(c2), { cast: false }));
    b.add(mesh(new THREE.BoxGeometry(0.1, w + 0.02, w + 0.02), mat(c2), { cast: false }));
    g.add(b);
  }
  g.userData.bulbs = bulbs; g.userData.star = star;
  return g;
}
function lamp() {
  const g = new THREE.Group();
  if (XMAS) {   // 🍬 사탕 지팡이 가로등(빨강·흰 줄무늬)
    for (let i = 0; i < 6; i++) g.add(mesh(new THREE.CylinderGeometry(0.085, 0.095, 2.6 / 6, 8), mat(i % 2 ? 0xFFFFFF : 0xD9382E), { y: (2.6 / 6) * (i + 0.5) }));
    g.add(mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 16), mat(0x2E8B57), { y: 2.45, cast: false }));
  } else g.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, 2.6, 8), mat(0x6C5BD6), { y: 1.3 }));
  g.add(mesh(new THREE.SphereGeometry(0.26, 14, 10), glow(0xFFF1B8, 1.2), { y: 2.75, cast: false }));
  return g;
}
function cloud(r) {
  const g = new THREE.Group(); const m = mat(0xFFFFFF, { roughness: 1, emissive: 0xFFFFFF, emissiveIntensity: 0.25 });
  for (let i = 0; i < 5; i++) g.add(mesh(new THREE.SphereGeometry(1.4 + r() * 1.4, 14, 10), m, { x: i * 1.6 - 3, y: r() * 0.8, z: r() * 1.2, cast: false }));
  return g;
}

// ---------- 월드 만들기 ----------
// 꾸미기 창 미리 보기: 작은 캔버스에 내 캐릭터가 천천히 돌아요
export function createPreview(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50); cam.position.set(0, 2.1, 7.2); cam.lookAt(0, 1.35, 0);
  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xC9BDF5, 1.6));
  const sun = new THREE.DirectionalLight(0xFFFFFF, 1.6); sun.position.set(3, 6, 5); scene.add(sun);
  let kid = null, raf = 0, last = 0;
  function set(shirtHex, look) { if (kid) scene.remove(kid); kid = makeKid(shirtHex, 1, look); scene.add(kid); }
  function loop(t) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w && h && (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio()))) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    if (kid) { kid.rotation.y += dt * 0.8; animateKid(kid, dt, false, false); }
    renderer.render(scene, cam); raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  return { set, stop() { cancelAnimationFrame(raf); raf = 0; }, start() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } } };
}

export function createWorld(canvas, { onPick } = {}) {
  // 그래픽이 약하거나 크롬 설정이 까다로운 컴퓨터: 고급 설정이 안 되면 가벼운 설정(그림자·부드러운 테두리 끔)으로 한 번 더
  let renderer, lite = false;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) {
    console.warn('3D 고급 설정 실패, 가벼운 설정으로 다시', e);
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false });
    lite = true;
  }
  renderer.setPixelRatio(lite ? 1 : Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = !lite; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9FD0FF'); gr.addColorStop(0.55, '#D9EBFF'); gr.addColorStop(1, '#EFE6FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0xE3EEFF, 70, 160);
  const camera = new THREE.PerspectiveCamera(48, 16 / 10, 0.5, 400);

  const hemi = new THREE.HemisphereLight(XMAS ? 0xFFF8EE : 0xF2F6FF, XMAS ? 0xE6D3BE : 0xC9B8F2, 1.6); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFF4E2, 2.0);
  sun.position.set(-18, 34, 20); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 90 }); sun.shadow.bias = -0.0008;
  scene.add(sun);

  const R = rand(20261203);
  // 섬
  scene.add(mesh(new THREE.CylinderGeometry(ISLAND_R + 1, ISLAND_R + 0.5, 1.4, 64), mat(WINTER ? 0xF2F7FD : 0x9BD67E), { y: -0.7, recv: true, cast: false }));
  scene.add(mesh(new THREE.ConeGeometry(ISLAND_R + 0.5, 16, 40), mat(0xCDB89C, { flatShading: true }), { y: -9.4, rx: Math.PI, cast: false }));
  if (XMAS) {   // 🍬 섬 테두리: 빨강·흰 사탕 줄무늬
    const red = mat(0xD9382E), white = mat(0xFFFFFF);
    for (let i = 0; i < 48; i++) { const m = mesh(new THREE.TorusGeometry(ISLAND_R + 0.6, 0.38, 8, 4, (Math.PI * 2) / 48), i % 2 ? white : red, { y: 0.05, rx: Math.PI / 2, cast: false }); m.rotation.z = (i / 48) * Math.PI * 2; scene.add(m); }
  } else scene.add(mesh(new THREE.TorusGeometry(ISLAND_R + 0.6, 0.35, 8, 80), mat(0xFFFFFF), { y: 0.05, rx: Math.PI / 2, cast: false }));
  // 광장 바닥
  const floor = (r0, r1, color, y, o = {}) => scene.add(mesh(new THREE.RingGeometry(r0, r1, 72), mat(color, { roughness: 0.4, ...o }), { rx: -Math.PI / 2, y, cast: false, recv: true }));
  if (XMAS) { floor(0, PLAZA_R, 0xFFFBF3, 0.02); floor(PLAZA_R - 0.9, PLAZA_R, 0xFFD34E, 0.03); floor(8.6, 9.4, 0xD9382E, 0.03); floor(3.6, 4.4, 0x2E8B57, 0.03, { emissive: 0x2E8B57, emissiveIntensity: 0.25 }); }
  else { floor(0, PLAZA_R, 0xF4F0FF, 0.02); floor(PLAZA_R - 0.9, PLAZA_R, 0xFFE59A, 0.03); floor(8.6, 9.4, 0xC9B6F7, 0.03); floor(3.6, 4.4, 0xB7C6FF, 0.03, { emissive: 0x9FB2FF, emissiveIntensity: 0.4 }); }
  // 광장 → 건물 길, 입구 다리
  const pathM = mat(XMAS ? 0xF6EEE2 : 0xEEE8FB, { roughness: 0.5 });
  // 🎄 크리스마스: 길을 빨강·초록 카펫으로 번갈아
  const carpet = XMAS && XSTYLE === 'carpet' ? [mat(0xC8392B, { roughness: 0.85 }), mat(0x2E8B57, { roughness: 0.85 })] : null;
  const deco = XMAS && XSTYLE === 'deco';
  const trimM = deco ? [mat(0xD9382E), mat(0x2E8B57)] : null;
  let pathI = 0;
  for (const p of PLACES) {
    const a = Math.atan2(p.x, -p.z), len = Math.hypot(p.door.x, p.door.z) - PLAZA_R + 2.4, mid = PLAZA_R - 1 + len / 2;
    scene.add(mesh(new THREE.BoxGeometry(p.kind === 'gallery' ? 4.4 : 3.2, 0.06, len), carpet ? carpet[pathI++ % 2] : pathM, { x: Math.sin(a) * mid, y: 0.03, z: -Math.cos(a) * mid, ry: -a, cast: false, recv: true }));
    if (deco) {   // 눈길 양쪽: 빨강·초록 테두리 + 사탕 지팡이
      const hw = (p.kind === 'gallery' ? 4.4 : 3.2) / 2, ca = Math.cos(a), sa = Math.sin(a);
      [-1, 1].forEach((sd, k) => {
        const ox = ca * hw * sd, oz = sa * hw * sd;
        scene.add(mesh(new THREE.BoxGeometry(0.22, 0.08, len), trimM[k], { x: Math.sin(a) * mid + ox, y: 0.05, z: -Math.cos(a) * mid + oz, ry: -a, cast: false }));
        if (k === 0) for (let d = PLAZA_R + 2.5; d < PLAZA_R - 1 + len - 1; d += 7) { const c = candyCane(1.2); c.position.set(Math.sin(a) * d + ox * 1.25, 0, -Math.cos(a) * d + oz * 1.25); c.rotation.y = -a + (sd > 0 ? Math.PI : 0); scene.add(c); }
      });
    }
  }
  scene.add(mesh(new THREE.BoxGeometry(ENTRY_PATH.halfW * 2, 0.06, ENTRY_PATH.z1 - PLAZA_R + 1), carpet ? carpet[0] : pathM, { y: 0.03, z: (PLAZA_R - 1 + ENTRY_PATH.z1) / 2, cast: false, recv: true }));
  scene.add(mesh(new THREE.BoxGeometry(ENTRY_PATH.halfW * 2 + 0.6, 1.2, ENTRY_PATH.z1 - ISLAND_R + 1), mat(XMAS ? 0xF6EEE2 : 0xF4F0FF), { y: -0.6, z: (ISLAND_R + ENTRY_PATH.z1) / 2, recv: true }));
  for (const x of [-ENTRY_PATH.halfW - 0.1, ENTRY_PATH.halfW + 0.1]) scene.add(mesh(new THREE.BoxGeometry(0.22, 0.9, ENTRY_PATH.z1 - ISLAND_R + 1), mat(0xFFFFFF), { x, y: 0.45, z: (ISLAND_R + ENTRY_PATH.z1) / 2 }));
  // 월드 입구 아치
  const gate = new THREE.Group(); gate.position.set(GATE.x, 0, GATE.z);
  gate.add(mesh(new THREE.TorusGeometry(3.6, 0.45, 14, 40, Math.PI), mat(0xF4F0FF), { y: 2.2 }));
  gate.add(mesh(new THREE.TorusGeometry(3.6, 0.16, 10, 40, Math.PI), glow(XMAS ? 0xD9382E : 0xB7C6FF, 0.7), { y: 2.2, z: 0.42, cast: false }));
  if (XMAS) { gate.add(mesh(new THREE.TorusGeometry(3.6, 0.3, 8, 40, Math.PI), mat(0x2E8B57, { flatShading: true }), { y: 2.2, z: -0.3, cast: false })); for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; gate.add(mesh(new THREE.SphereGeometry(0.13, 8, 6), glow(ORN[i % 4], 0.6), { x: Math.cos(a) * 3.6, y: 2.2 + Math.sin(a) * 3.6, z: 0.55, cast: false })); } }
  for (const x of [-3.6, 3.6]) gate.add(mesh(new THREE.CylinderGeometry(0.5, 0.6, 2.2, 16), mat(0xF4F0FF), { x, y: 1.1 }));
  gate.add(mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.25, 32), mat(XMAS ? 0xD9382E : 0x6C5BD6), { y: 6.1, rx: Math.PI / 2 }));
  gate.add(mesh(new THREE.CircleGeometry(0.42, 3), mat(0xFFFFFF), { y: 6.1, z: 0.14, rz: 0, cast: false }));
  const gs = plane(signTex(XMAS ? '메리 크리스마스' : '월드 입구'), 3.6, 0.78); gs.position.set(0, 4.75, 0.55); gate.add(gs);
  const gs2 = plane(signTex('월드 입구'), 3.6, 0.78); gs2.position.set(0, 4.75, -0.55); gs2.rotation.y = Math.PI; gate.add(gs2);
  for (const x of [-5.4, 5.4]) { gate.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.6, 8), mat(0xFFFFFF), { x, y: 2.3 })); gate.add(mesh(new THREE.BoxGeometry(1.1, 2.0, 0.06), mat(XMAS ? (x > 0 ? 0x2E8B57 : 0xD9382E) : 0xB49BEF), { x: x + (x > 0 ? -0.6 : 0.6), y: 3.4 })); }
  scene.add(gate);
  // 가운데: 🎄 크리스마스에는 큰 트리, 아니면 홀로그램
  scene.add(mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.5, 40), mat(0xFFFFFF), { y: 0.25, recv: true }));
  let holo = null, xtree = null;
  if (XMAS) { xtree = bigTree(); scene.add(xtree); }
  else {
  scene.add(mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.18, 40), glow(0x8FB8FF, 0.9), { y: 0.58, cast: false }));
  holo = new THREE.Group(); holo.position.y = 2.9;
  holo.add(mesh(new THREE.BoxGeometry(2.1, 2.1, 2.1), new THREE.MeshStandardMaterial({ color: 0xBFE3FF, emissive: 0x8CCBFF, emissiveIntensity: 0.8, transparent: true, opacity: 0.5, depthWrite: false }), { cast: false }));
  holo.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.1, 2.1, 2.1)), new THREE.LineBasicMaterial({ color: 0xF1FAFF })));
  const tri = mesh(new THREE.CircleGeometry(0.5, 3), glow(0xFFFFFF, 1.0, { side: THREE.DoubleSide }), { cast: false }); holo.add(tri);
  holo.rotation.set(0.5, 0.6, 0);
  scene.add(holo);
  const beam = mesh(new THREE.CylinderGeometry(1.5, 1.9, 2.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xA9CCFF, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), { y: 1.8, cast: false });
  scene.add(beam);
  }

  // 건물
  const buildings = new Map();
  for (const p of PLACES) {
    const b = WINTER && ['snowman', 'cocoa', 'rink', 'sledhill', 'fort', 'campfire', 'topyard', 'gifthouse', 'quizgate'].includes(p.kind) ? winterBuilding(p) : p.kind === 'gallery' ? galleryBuilding(p) : p.kind === 'arcade' ? arcadeBuilding(p) : p.kind === 'admin' ? adminBuilding(p) : p.kind === 'stage' ? stageBuilding(p) : p.kind === 'spot' ? spotProp(p) : p.kind === 'hall' ? hallGate(p) : hallBuilding(p);
    b.position.set(p.x, 0, p.z); b.rotation.y = p.rot;
    b.traverse((o) => { o.userData.placeId = p.id; });
    scene.add(b); buildings.set(p.id, b);
    const lbl = labelSprite(' ', { bg: 'rgba(30,122,76,.94)', fg: '#FFFFFF', size: 46, h: 0.62 }); lbl.visible = false;
    lbl.position.set(p.x, p.kind === 'gallery' ? 9.0 : p.kind === 'spot' ? 3.9 : 8.8, p.z); scene.add(lbl); b.userData.count = { sprite: lbl, n: -1 };
  }
  // 나무·가로등·꽃(길과 건물은 피해서)
  const near = (x, z, pad) => PLACES.some((p) => Math.hypot(x - p.x, z - p.z) < p.size + pad) || (WINTER && STAR_SPOTS.some((q) => Math.hypot(x - q.x, z - q.z) < 1.6));
  const onPath = (x, z) => {
    const r = Math.hypot(x, z), a = Math.atan2(x, -z);
    if (Math.abs(x) < ENTRY_PATH.halfW + 1.2 && z > 0) return true;
    return PLACES.some((p) => { const pa = Math.atan2(p.x, -p.z); let d = Math.abs(a - pa); d = Math.min(d, Math.PI * 2 - d); return d * r < 3.6 && r < p.r + 2; });
  };
  let placed = 0;
  for (let i = 0; i < 400 && placed < 30; i++) {
    const a = R() * Math.PI * 2, r = PLAZA_R + 3.5 + R() * (ISLAND_R - PLAZA_R - 4.5);
    const x = Math.sin(a) * r, z = -Math.cos(a) * r;
    if (near(x, z, 2.4) || onPath(x, z)) continue;
    const t = XMAS ? firTree(R) : tree(R, R() < 0.3, WINTER); t.position.set(x, 0, z); t.rotation.y = R() * 6; scene.add(t); placed++;
  }
  const flowerM = [mat(0xFFB3D1), mat(0xFFE27A), mat(0xFFFFFF), mat(0xC9B6F7)];
  for (let i = 0; i < 160; i++) {
    const a = R() * Math.PI * 2, r = PLAZA_R + 0.8 + R() * (ISLAND_R - PLAZA_R - 1.5), x = Math.sin(a) * r, z = -Math.cos(a) * r;
    if (near(x, z, 0.6) || onPath(x, z)) continue;
    if (WINTER) { if (i % 2) scene.add(mesh(new THREE.SphereGeometry(0.35 + (i % 5) * 0.08, 10, 6), flowerM[2], { x, y: 0, z, cast: false })); continue; }   // 겨울: 꽃 대신 눈 더미
    scene.add(mesh(new THREE.SphereGeometry(0.12, 6, 4), flowerM[i % 4], { x, y: 0.12, z, cast: false }));
  }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.31, l = lamp(); l.position.set(Math.sin(a) * (PLAZA_R + 0.7), 0, -Math.cos(a) * (PLAZA_R + 0.7)); scene.add(l); }
  if (XMAS && XSTYLE === 'deco') {
    // 가로등 사이 초록 갈런드(방울 달린 줄)
    const leafM = mat(0x2E8B57, { roughness: 0.9 });
    for (let i = 0; i < 10; i++) {
      const a0 = (i / 10) * Math.PI * 2 + 0.31, a1 = ((i + 1) / 10) * Math.PI * 2 + 0.31, r = PLAZA_R + 0.7;
      for (let k = 1; k < 14; k++) {
        const u = k / 14, a = a0 + (a1 - a0) * u, y = 2.45 - Math.sin(u * Math.PI) * 0.7;
        scene.add(mesh(new THREE.SphereGeometry(0.16, 6, 5), k % 4 === 2 ? glow(ORN[(i + k) % 4], 0.5) : leafM, { x: Math.sin(a) * r, y, z: -Math.cos(a) * r, cast: false }));
      }
    }
    // 광장 안쪽 선물 더미·작은 트리
    const RG = rand(2412);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.31 + Math.PI / 10, r = PLAZA_R - 2.0;
      const x = Math.sin(a) * r, z = -Math.cos(a) * r;
      if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 3 || PLACES.some((p) => p.kind === 'spot' && Math.hypot(x - p.x, z - p.z) < 3.4)) continue;   // 광장 안 가게(배움광장 등) 옆은 비워요
      if (i % 2) { const t = firTree(RG); t.scale.setScalar(0.7); t.position.set(x, 0, z); scene.add(t); }
      else for (let k = 0; k < 3; k++) { const [c1, c2] = GIFT_COL[(i + k) % 5], w = 0.4 + RG() * 0.3, b = giftBox(w, c1, c2); b.position.set(x + (RG() - 0.5) * 1.2, 0, z + (RG() - 0.5) * 1.2); b.rotation.y = RG() * 3; scene.add(b); }
    }
  }
  // 둥근 의자
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.52; scene.add(mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.5, 20), mat(i % 2 ? 0xFFE59A : 0xD8C8FA), { x: Math.sin(a) * 6.6, y: 0.25, z: -Math.cos(a) * 6.6 })); }
  // 둘레의 작은 섬과 구름
  const skyBits = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4, d = 52 + R() * 18, g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(4 + R() * 2, 3, 1, 18), mat(WINTER ? 0xF2F7FD : 0x9BD67E), { cast: false }));
    g.add(mesh(new THREE.ConeGeometry(3.4, 6, 14), mat(0xCDB89C, { flatShading: true }), { y: -3.4, rx: Math.PI, cast: false }));
    for (let k = 0; k < 3; k++) { const t = XMAS ? firTree(R) : tree(R, R() < 0.4, WINTER); t.position.set((R() - 0.5) * 4, 0.5, (R() - 0.5) * 4); g.add(t); }
    g.position.set(Math.sin(a) * d, -4 + R() * 10, -Math.cos(a) * d); scene.add(g); skyBits.push({ o: g, base: g.position.y, ph: R() * 6 });
  }
  for (let i = 0; i < 9; i++) { const c = cloud(R), a = R() * Math.PI * 2, d = 60 + R() * 50; c.position.set(Math.sin(a) * d, -14 + R() * 30, -Math.cos(a) * d); scene.add(c); skyBits.push({ o: c, base: c.position.y, ph: R() * 6, drift: 0.4 + R() * 0.5 }); }

  // ❄ 겨울: 하늘·눈·오로라·장식 불빛·별 조각
  const winter = WINTER ? setupWinter(scene, { hemi, sun, plazaR: PLAZA_R }) : null;

  // 길잡이 로봇
  const robot = makeRobot(); robot.position.set(3.4, 0, 5.4); robot.rotation.y = 0.2; scene.add(robot);
  robot.traverse((o) => { o.userData.placeId = 'robot'; });

  // ---------- 사람 ----------
  const people = new Map();   // key → { kid, name, emo, emoK }
  function person(key, shirt, nick, mine, look = null) {
    const lk = look ? JSON.stringify(look) : '';
    let p = people.get(key);
    if (p && p.shirt === shirt && p.nick === nick && p.lk === lk) return p;
    if (p) { scene.remove(p.kid); }
    const kid = makeKid(shirt, [...String(key)].reduce((s, ch) => s + ch.charCodeAt(0), 0), look);
    const name = labelSprite(mine ? `나 · ${nick}` : nick, mine ? { bg: XMAS ? 'rgba(31,122,77,.96)' : 'rgba(108,91,214,.96)', fg: '#FFFFFF' } : {});
    name.position.y = 3.45; kid.add(name);
    if (mine) kid.add(mesh(new THREE.RingGeometry(0.62, 0.78, 32), new THREE.MeshBasicMaterial({ color: XMAS ? 0x1F7A4D : 0x6C5BD6, transparent: true, opacity: 0.8, depthWrite: false }), { rx: -Math.PI / 2, y: 0.03, cast: false }));
    scene.add(kid);
    p = { kid, shirt, nick, lk, emo: null, emoK: '', say: null, sayK: '' };
    people.set(key, p); return p;
  }
  function setSay(p, text) {
    if (p.sayK === (text || '')) return;
    if (p.say) { p.kid.remove(p.say); p.say = null; }
    p.sayK = text || '';
    if (text) { p.say = bubbleSprite(text); p.say.position.set(0, 4.35, 0); p.kid.add(p.say); }
  }
  function setEmo(p, k) {
    if (p.emoK === k) return;
    if (p.emo) { p.kid.remove(p.emo); p.emo = null; }
    p.emoK = k || '';
    if (k && EMOTES[k]) { p.emo = emojiSprite(EMOTES[k]); p.emo.position.set(0.8, 3.95, 0); p.kid.add(p.emo); }
  }

  // ---------- 카메라·크기 ----------
  const camT = new THREE.Vector3(0, 0, 19);
  let camDist = 1;
  function resize() {
    const w = canvas.clientWidth || 800, h = canvas.clientHeight || 500;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 58 : 46; camDist = w < h ? 1.25 : 1; camera.updateProjectionMatrix();
  }
  resize();

  // ---------- 누르기 ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pickables = [...buildings.values(), robot];
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, true)[0];
    if (hit && hit.object.userData.placeId) return { placeId: hit.object.userData.placeId };
    const t = -ray.ray.origin.y / ray.ray.direction.y;
    if (t > 0) { const p = ray.ray.origin.clone().addScaledVector(ray.ray.direction, t); return { ground: { x: p.x, z: p.z } }; }
    return null;
  }
  // 손가락으로 살짝 끌면 돌려 보기(누르기와 구분)
  let yaw = 0, drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yaw, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return; if (e.pointerType === 'mouse' && e.buttons === 0) { drag = null; return; }   // 손을 뗐는데 놓친 경우: 혼자 돌지 않게
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 8) drag.moved = true;
    if (drag.moved) yaw = drag.yaw - dx * 0.013;   // 화면 반쯤 끌면 한 바퀴(360°)
  });
  canvas.addEventListener('pointerup', (e) => { const d = drag; drag = null; if (d && !d.moved && onPick) { const r = pick(e.clientX, e.clientY); if (r) onPick(r); } });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });

  // ---------- 매 장면 ----------
  let lastT = 0;
  function render(t, { me, others = [], counts = {}, highlight = null, festival = true }) {
    const dt = Math.min(0.05, lastT ? t - lastT : 0.016); lastT = t;
    // 나
    if (me) {
      const p = person('me', me.shirt, me.nick, true, me.look);
      p.kid.visible = !me.hidden;
      p.kid.position.set(me.x, 0, me.z);
      p.kid.rotation.y = lerpAngle(p.kid.rotation.y, me.heading, Math.min(1, dt * 12));
      setEmo(p, me.emo); setSay(p, me.say); animateKid(p.kid, dt, me.moving, me.emo === 'dance');
      camT.lerp(new THREE.Vector3(me.x, 0, me.z), Math.min(1, dt * 5));
    }
    const seen = new Set(['me']);
    for (const o of others) {
      const p = person(o.sid, o.shirt, o.nick, false, o.look); seen.add(o.sid);
      p.kid.visible = !o.booth;
      p.kid.position.set(o.x, 0, o.z);
      p.kid.rotation.y = lerpAngle(p.kid.rotation.y, o.heading || 0, Math.min(1, dt * 10));
      setEmo(p, o.emo); setSay(p, o.say); animateKid(p.kid, dt, o.moving, o.emo === 'dance');
    }
    for (const [k, p] of people) if (!seen.has(k)) { scene.remove(p.kid); people.delete(k); }
    // 건물: 가까우면 바닥 불빛, 노는 사람 수
    for (const [id, b] of buildings) {
      const on = id === highlight;
      if (b.userData.ring) b.userData.ring.material.opacity = on ? 0.55 + 0.35 * Math.sin(t * 6) : 0;
      if (b.userData.lights) b.userData.lights.forEach((l, i) => { l.material.emissiveIntensity = festival ? 0.6 + 0.8 * Math.max(0, Math.sin(t * 4 + i)) : 0; l.material.color.setHex(festival ? 0xFFFFFF : 0x8A8A9A); });
      const n = counts[id] || 0, c = b.userData.count;
      if (c.n !== n) {
        c.n = n; scene.remove(c.sprite);
        const s = labelSprite(`🟢 ${n}명 노는 중`, { bg: 'rgba(30,122,76,.94)', fg: '#FFFFFF', size: 46, h: 0.62 });
        s.position.copy(c.sprite.position); s.visible = n > 0; scene.add(s); c.sprite = s;
      }
    }
    if (winter) { winter.update(t, dt, camT); for (const id of ['cocoa']) { const st = buildings.get(id)?.userData.steam; if (st) st.forEach((m, i) => { const k = (t * 0.6 + i / st.length) % 1; m.position.y = 4.0 + k * 1.2; m.material.opacity = 0.6 * (1 - k); }); } const sp = buildings.get('topyard')?.userData.spin; if (sp) sp.rotation.y += dt * 8; }
    if (holo) { holo.rotation.y += dt * 0.6; holo.position.y = 2.9 + Math.sin(t * 1.6) * 0.15; }
    if (xtree) { xtree.userData.star.rotation.y += dt * 1.2; xtree.userData.bulbs.forEach((m, i) => { m.material.emissiveIntensity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.5 + i * 1.3)); }); }
    robot.position.y = 0.12 + Math.sin(t * 2.2) * 0.1;
    for (const s of skyBits) { s.o.position.y = s.base + Math.sin(t * 0.5 + s.ph) * 0.6; if (s.drift) s.o.position.x += Math.sin(t * 0.05 + s.ph) * s.drift * dt; }
    // 카메라: 내 뒤 위에서 따라가요
    const dist = 14 * camDist, hgt = 12.5 * camDist;
    camera.position.set(camT.x + Math.sin(yaw) * dist, hgt, camT.z + Math.cos(yaw) * dist);
    camera.lookAt(camT.x - Math.sin(yaw) * 1.5, 1.3, camT.z - Math.cos(yaw) * 1.5);
    renderer.render(scene, camera);
  }
  return {
    render, resize, pick, get yaw() { return yaw; }, renderer, scene, camera,
    setStarFound(found) { if (winter) winter.setFound(found); },
    setSnowmen(list) { setSnowmenShow(buildings.get('snowman'), list); },
  };
}
function lerpAngle(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * k; }
export { HALLS };
export { mat, glow, mesh, rand, canvasTex, plane, labelSprite, emojiSprite, bubbleSprite, animateKid, lerpAngle, signTex, rr, FONT };
