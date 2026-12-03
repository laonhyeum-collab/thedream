// 엔트리 게임 월드 3D 장면 — 파스텔 떠 있는 섬, 메인 광장, 게임관, 캐릭터(도형으로만 만들어요: 그림 파일 없음)
import * as THREE from '../vendor/three/three.module.min.js';
import { PLACES, HALLS, ISLAND_R, PLAZA_R, GATE, ENTRY_PATH, EMOTES } from './world.js';
import { LOOK_OPTS } from './look.js';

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

// ---------- 캐릭터: 2등신 아이 ----------
const HAIR = [0x6B4430, 0x3E2A20, 0x8A5A3B, 0x2B2B38];
// look: { hair, style, skin, hat } (js/look.js). 없으면 seed 로 아무렇게나(NPC)
export function makeKid(shirtHex, seed = 1, look = null) {
  const r = rand(seed * 7919 + 13);
  const g = new THREE.Group();
  const shirt = new THREE.Color(shirtHex);
  const lk = look || { hair: -1, style: r() < 0.5 ? 1 : 0, skin: 0, hat: 0 };
  const skin = mat(LOOK_OPTS.skin[lk.skin] ? LOOK_OPTS.skin[lk.skin].hex : 0xFFE0C9);
  const hair = mat(LOOK_OPTS.hair[lk.hair] ? LOOK_OPTS.hair[lk.hair].hex : HAIR[Math.floor(r() * HAIR.length)]), pants = mat(0x5A6A92), shoe = mat(0xFFFFFF);
  const legL = mesh(new THREE.CapsuleGeometry(0.13, 0.28, 4, 10), pants, { x: -0.15, y: 0.32 });
  const legR = mesh(new THREE.CapsuleGeometry(0.13, 0.28, 4, 10), pants, { x: 0.15, y: 0.32 });
  for (const l of [legL, legR]) l.add(mesh(new THREE.SphereGeometry(0.16, 12, 8), shoe, { y: -0.24, z: 0.05 }));
  const body = mesh(new THREE.CapsuleGeometry(0.34, 0.34, 6, 14), mat(shirt), { y: 0.86 });
  const armM = mat(shirt.clone().offsetHSL(0, 0, 0.06));
  const armL = mesh(new THREE.CapsuleGeometry(0.1, 0.32, 4, 8), armM, { x: -0.44, y: 0.9, rz: 0.25 });
  const armR = mesh(new THREE.CapsuleGeometry(0.1, 0.32, 4, 8), armM, { x: 0.44, y: 0.9, rz: -0.25 });
  const pack = mesh(new THREE.BoxGeometry(0.5, 0.52, 0.24), mat(new THREE.Color(0x8E78E8).lerp(shirt, 0.3)), { y: 0.92, z: -0.36 });
  const head = new THREE.Group(); head.position.y = 1.62;
  head.add(mesh(new THREE.SphereGeometry(0.52, 28, 20), skin));
  const cap = mesh(new THREE.SphereGeometry(0.555, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, { rx: -0.32 });
  head.add(cap);
  if (lk.style === 1) { head.add(mesh(new THREE.SphereGeometry(0.2, 12, 10), hair, { x: -0.42, y: 0.18, z: -0.2 })); head.add(mesh(new THREE.SphereGeometry(0.2, 12, 10), hair, { x: 0.42, y: 0.18, z: -0.2 })); }
  if (lk.style === 2) { const back = mesh(new THREE.CapsuleGeometry(0.42, 0.45, 6, 16), hair, { y: -0.3, z: -0.2 }); back.scale.set(1.1, 1, 0.6); head.add(back); }
  if (lk.style === 3) for (const [x, z, rz, rx] of [[0, 0.1, 0, -0.3], [-0.24, 0, 0.5, -0.1], [0.24, 0, -0.5, -0.1], [0, -0.25, 0, 0.4]]) head.add(mesh(new THREE.ConeGeometry(0.15, 0.32, 8), hair, { x, y: 0.55, z, rz, rx }));
  if (lk.hat === 1) {   // 야구 모자(옷 색)
    const hm = mat(new THREE.Color(shirtHex).offsetHSL(0, 0, -0.08));
    head.add(mesh(new THREE.SphereGeometry(0.575, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), hm, { rx: -0.2 }));
    head.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24, 1, false, -Math.PI / 2, Math.PI), hm, { y: 0.28, z: 0.25, rx: 0.15 }));
  }
  if (lk.hat === 2) {   // 헤드폰
    const hp = mat(0x3B3F5C), pad = mat(0x7FE7FF);
    head.add(mesh(new THREE.TorusGeometry(0.58, 0.05, 8, 24, Math.PI), hp, { y: 0.05 }));
    for (const x of [-0.58, 0.58]) head.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 16), pad, { x, y: 0.02, rz: Math.PI / 2 }));
  }
  if (lk.hat === 3) {   // 리본
    const rb = mat(0xFF6FA8);
    for (const x of [-0.17, 0.17]) { const w = mesh(new THREE.ConeGeometry(0.15, 0.26, 4), rb, { x: 0.3 + x, y: 0.42, z: 0.05, rz: x > 0 ? -Math.PI / 2 : Math.PI / 2 }); head.add(w); }
    head.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), rb, { x: 0.3, y: 0.42, z: 0.05 }));
  }
  if (lk.hat === 4) {   // 왕관
    const gold = mat(0xFFCC33, { roughness: 0.3, metalness: 0.4 });
    head.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 20, 1, true), gold, { y: 0.56 }));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; head.add(mesh(new THREE.ConeGeometry(0.07, 0.16, 6), gold, { x: Math.sin(a) * 0.3, y: 0.7, z: Math.cos(a) * 0.3 })); }
  }
  const eye = mat(0x2B2238, { roughness: 0.2 });
  head.add(mesh(new THREE.SphereGeometry(0.075, 10, 8), eye, { x: -0.17, y: -0.02, z: 0.47, cast: false }));
  head.add(mesh(new THREE.SphereGeometry(0.075, 10, 8), eye, { x: 0.17, y: -0.02, z: 0.47, cast: false }));
  const cheek = mat(0xFFAFC0);
  head.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), cheek, { x: -0.29, y: -0.14, z: 0.42, cast: false }));
  head.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), cheek, { x: 0.29, y: -0.14, z: 0.42, cast: false }));
  head.add(mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12, Math.PI), eye, { y: -0.17, z: 0.49, rz: Math.PI, cast: false }));
  g.add(legL, legR, body, armL, armR, pack, head);
  const shadow = mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0x5B4A9A, transparent: true, opacity: 0.18, depthWrite: false }), { rx: -Math.PI / 2, y: 0.02, cast: false });
  g.add(shadow);
  g.userData = { legL, legR, armL, armR, head, t: r() * 10 };
  return g;
}
function animateKid(k, dt, moving, dance) {
  const u = k.userData; u.t += dt * (moving ? 9 : 2.2);
  const s = moving ? Math.sin(u.t) * 0.6 : 0;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8;
  u.head.position.y = 1.62 + (moving ? Math.abs(Math.cos(u.t)) * 0.05 : Math.sin(u.t) * 0.02);
  if (dance) { u.armL.rotation.z = 0.25 + Math.sin(u.t * 3) * 0.9; u.armR.rotation.z = -0.25 - Math.sin(u.t * 3) * 0.9; k.rotation.y += dt * 4; }
  else { u.armL.rotation.z = 0.25; u.armR.rotation.z = -0.25; }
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
function tree(r, pink = false) {
  const g = new THREE.Group(); const s = 0.8 + r() * 0.7;
  g.add(mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 1.2 * s, 8), mat(0x9A6B4B), { y: 0.6 * s }));
  const leaf = mat(pink ? [0xF9C2DA, 0xF5A9CB][Math.floor(r() * 2)] : [0x86CF6E, 0x9ADB7F, 0x74C063][Math.floor(r() * 3)]);
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.IcosahedronGeometry((0.75 - i * 0.12) * s, 1), leaf, { x: (r() - 0.5) * 0.6 * s, y: (1.5 + i * 0.5) * s, z: (r() - 0.5) * 0.6 * s }));
  return g;
}
function lamp() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, 2.6, 8), mat(0x6C5BD6), { y: 1.3 }));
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
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50); cam.position.set(0, 1.9, 6.2); cam.lookAt(0, 1.15, 0);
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
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9FD0FF'); gr.addColorStop(0.55, '#D9EBFF'); gr.addColorStop(1, '#EFE6FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0xE3EEFF, 70, 160);
  const camera = new THREE.PerspectiveCamera(48, 16 / 10, 0.5, 400);

  scene.add(new THREE.HemisphereLight(0xF2F6FF, 0xC9B8F2, 1.6));
  const sun = new THREE.DirectionalLight(0xFFF4E2, 2.0);
  sun.position.set(-18, 34, 20); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 90 }); sun.shadow.bias = -0.0008;
  scene.add(sun);

  const R = rand(20261203);
  // 섬
  scene.add(mesh(new THREE.CylinderGeometry(ISLAND_R + 1, ISLAND_R + 0.5, 1.4, 64), mat(0x9BD67E), { y: -0.7, recv: true, cast: false }));
  scene.add(mesh(new THREE.ConeGeometry(ISLAND_R + 0.5, 16, 40), mat(0xCDB89C, { flatShading: true }), { y: -9.4, rx: Math.PI, cast: false }));
  scene.add(mesh(new THREE.TorusGeometry(ISLAND_R + 0.6, 0.35, 8, 80), mat(0xFFFFFF), { y: 0.05, rx: Math.PI / 2, cast: false }));
  // 광장 바닥
  const floor = (r0, r1, color, y, o = {}) => scene.add(mesh(new THREE.RingGeometry(r0, r1, 72), mat(color, { roughness: 0.4, ...o }), { rx: -Math.PI / 2, y, cast: false, recv: true }));
  floor(0, PLAZA_R, 0xF4F0FF, 0.02); floor(PLAZA_R - 0.9, PLAZA_R, 0xFFE59A, 0.03); floor(8.6, 9.4, 0xC9B6F7, 0.03); floor(3.6, 4.4, 0xB7C6FF, 0.03, { emissive: 0x9FB2FF, emissiveIntensity: 0.4 });
  // 광장 → 건물 길, 입구 다리
  const pathM = mat(0xEEE8FB, { roughness: 0.5 });
  for (const p of PLACES) {
    const a = Math.atan2(p.x, -p.z), len = Math.hypot(p.door.x, p.door.z) - PLAZA_R + 2.4, mid = PLAZA_R - 1 + len / 2;
    scene.add(mesh(new THREE.BoxGeometry(p.kind === 'gallery' ? 4.4 : 3.2, 0.06, len), pathM, { x: Math.sin(a) * mid, y: 0.03, z: -Math.cos(a) * mid, ry: -a, cast: false, recv: true }));
  }
  scene.add(mesh(new THREE.BoxGeometry(ENTRY_PATH.halfW * 2, 0.06, ENTRY_PATH.z1 - PLAZA_R + 1), pathM, { y: 0.03, z: (PLAZA_R - 1 + ENTRY_PATH.z1) / 2, cast: false, recv: true }));
  scene.add(mesh(new THREE.BoxGeometry(ENTRY_PATH.halfW * 2 + 0.6, 1.2, ENTRY_PATH.z1 - ISLAND_R + 1), mat(0xF4F0FF), { y: -0.6, z: (ISLAND_R + ENTRY_PATH.z1) / 2, recv: true }));
  for (const x of [-ENTRY_PATH.halfW - 0.1, ENTRY_PATH.halfW + 0.1]) scene.add(mesh(new THREE.BoxGeometry(0.22, 0.9, ENTRY_PATH.z1 - ISLAND_R + 1), mat(0xFFFFFF), { x, y: 0.45, z: (ISLAND_R + ENTRY_PATH.z1) / 2 }));
  // 월드 입구 아치
  const gate = new THREE.Group(); gate.position.set(GATE.x, 0, GATE.z);
  gate.add(mesh(new THREE.TorusGeometry(3.6, 0.45, 14, 40, Math.PI), mat(0xF4F0FF), { y: 2.2 }));
  gate.add(mesh(new THREE.TorusGeometry(3.6, 0.16, 10, 40, Math.PI), glow(0xB7C6FF, 0.7), { y: 2.2, z: 0.42, cast: false }));
  for (const x of [-3.6, 3.6]) gate.add(mesh(new THREE.CylinderGeometry(0.5, 0.6, 2.2, 16), mat(0xF4F0FF), { x, y: 1.1 }));
  gate.add(mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.25, 32), mat(0x6C5BD6), { y: 6.1, rx: Math.PI / 2 }));
  gate.add(mesh(new THREE.CircleGeometry(0.42, 3), mat(0xFFFFFF), { y: 6.1, z: 0.14, rz: 0, cast: false }));
  const gs = plane(signTex('월드 입구'), 3.6, 0.78); gs.position.set(0, 4.75, 0.55); gate.add(gs);
  const gs2 = plane(signTex('월드 입구'), 3.6, 0.78); gs2.position.set(0, 4.75, -0.55); gs2.rotation.y = Math.PI; gate.add(gs2);
  for (const x of [-5.4, 5.4]) { gate.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.6, 8), mat(0xFFFFFF), { x, y: 2.3 })); gate.add(mesh(new THREE.BoxGeometry(1.1, 2.0, 0.06), mat(0xB49BEF), { x: x + (x > 0 ? -0.6 : 0.6), y: 3.4 })); }
  scene.add(gate);
  // 가운데 홀로그램
  scene.add(mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.5, 40), mat(0xFFFFFF), { y: 0.25, recv: true }));
  scene.add(mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.18, 40), glow(0x8FB8FF, 0.9), { y: 0.58, cast: false }));
  const holo = new THREE.Group(); holo.position.y = 2.9;
  holo.add(mesh(new THREE.BoxGeometry(2.1, 2.1, 2.1), new THREE.MeshStandardMaterial({ color: 0xBFE3FF, emissive: 0x8CCBFF, emissiveIntensity: 0.8, transparent: true, opacity: 0.5, depthWrite: false }), { cast: false }));
  holo.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.1, 2.1, 2.1)), new THREE.LineBasicMaterial({ color: 0xF1FAFF })));
  const tri = mesh(new THREE.CircleGeometry(0.5, 3), glow(0xFFFFFF, 1.0, { side: THREE.DoubleSide }), { cast: false }); holo.add(tri);
  holo.rotation.set(0.5, 0.6, 0);
  scene.add(holo);
  const beam = mesh(new THREE.CylinderGeometry(1.5, 1.9, 2.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xA9CCFF, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), { y: 1.8, cast: false });
  scene.add(beam);

  // 건물
  const buildings = new Map();
  for (const p of PLACES) {
    const b = p.kind === 'gallery' ? galleryBuilding(p) : p.kind === 'admin' ? adminBuilding(p) : hallBuilding(p);
    b.position.set(p.x, 0, p.z); b.rotation.y = p.rot;
    b.traverse((o) => { o.userData.placeId = p.id; });
    scene.add(b); buildings.set(p.id, b);
    const lbl = labelSprite(' ', { bg: 'rgba(30,122,76,.94)', fg: '#FFFFFF', size: 46, h: 0.62 }); lbl.visible = false;
    lbl.position.set(p.x, p.kind === 'gallery' ? 9.0 : 8.5, p.z); scene.add(lbl); b.userData.count = { sprite: lbl, n: -1 };
  }
  // 나무·가로등·꽃(길과 건물은 피해서)
  const near = (x, z, pad) => PLACES.some((p) => Math.hypot(x - p.x, z - p.z) < p.size + pad);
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
    const t = tree(R, R() < 0.3); t.position.set(x, 0, z); t.rotation.y = R() * 6; scene.add(t); placed++;
  }
  const flowerM = [mat(0xFFB3D1), mat(0xFFE27A), mat(0xFFFFFF), mat(0xC9B6F7)];
  for (let i = 0; i < 160; i++) {
    const a = R() * Math.PI * 2, r = PLAZA_R + 0.8 + R() * (ISLAND_R - PLAZA_R - 1.5), x = Math.sin(a) * r, z = -Math.cos(a) * r;
    if (near(x, z, 0.6) || onPath(x, z)) continue;
    scene.add(mesh(new THREE.SphereGeometry(0.12, 6, 4), flowerM[i % 4], { x, y: 0.12, z, cast: false }));
  }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.31, l = lamp(); l.position.set(Math.sin(a) * (PLAZA_R + 0.7), 0, -Math.cos(a) * (PLAZA_R + 0.7)); scene.add(l); }
  // 둥근 의자
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.52; scene.add(mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.5, 20), mat(i % 2 ? 0xFFE59A : 0xD8C8FA), { x: Math.sin(a) * 6.6, y: 0.25, z: -Math.cos(a) * 6.6 })); }
  // 둘레의 작은 섬과 구름
  const skyBits = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4, d = 52 + R() * 18, g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(4 + R() * 2, 3, 1, 18), mat(0x9BD67E), { cast: false }));
    g.add(mesh(new THREE.ConeGeometry(3.4, 6, 14), mat(0xCDB89C, { flatShading: true }), { y: -3.4, rx: Math.PI, cast: false }));
    for (let k = 0; k < 3; k++) { const t = tree(R, R() < 0.4); t.position.set((R() - 0.5) * 4, 0.5, (R() - 0.5) * 4); g.add(t); }
    g.position.set(Math.sin(a) * d, -4 + R() * 10, -Math.cos(a) * d); scene.add(g); skyBits.push({ o: g, base: g.position.y, ph: R() * 6 });
  }
  for (let i = 0; i < 9; i++) { const c = cloud(R), a = R() * Math.PI * 2, d = 60 + R() * 50; c.position.set(Math.sin(a) * d, -14 + R() * 30, -Math.cos(a) * d); scene.add(c); skyBits.push({ o: c, base: c.position.y, ph: R() * 6, drift: 0.4 + R() * 0.5 }); }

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
    const name = labelSprite(mine ? `나 · ${nick}` : nick, mine ? { bg: 'rgba(108,91,214,.96)', fg: '#FFFFFF' } : {});
    name.position.y = 3.0; kid.add(name);
    if (mine) kid.add(mesh(new THREE.RingGeometry(0.62, 0.78, 32), new THREE.MeshBasicMaterial({ color: 0x6C5BD6, transparent: true, opacity: 0.8, depthWrite: false }), { rx: -Math.PI / 2, y: 0.03, cast: false }));
    scene.add(kid);
    p = { kid, shirt, nick, lk, emo: null, emoK: '' };
    people.set(key, p); return p;
  }
  function setEmo(p, k) {
    if (p.emoK === k) return;
    if (p.emo) { p.kid.remove(p.emo); p.emo = null; }
    p.emoK = k || '';
    if (k && EMOTES[k]) { p.emo = emojiSprite(EMOTES[k]); p.emo.position.set(0.7, 3.5, 0); p.kid.add(p.emo); }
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
    if (!drag) return; const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 8) drag.moved = true;
    if (drag.moved) yaw = drag.yaw - dx * 0.006;
  });
  canvas.addEventListener('pointerup', (e) => { const d = drag; drag = null; if (d && !d.moved && onPick) { const r = pick(e.clientX, e.clientY); if (r) onPick(r); } });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  // ---------- 매 장면 ----------
  let lastT = 0;
  function render(t, { me, others = [], counts = {}, highlight = null }) {
    const dt = Math.min(0.05, lastT ? t - lastT : 0.016); lastT = t;
    // 나
    if (me) {
      const p = person('me', me.shirt, me.nick, true, me.look);
      p.kid.visible = !me.hidden;
      p.kid.position.set(me.x, 0, me.z);
      p.kid.rotation.y = lerpAngle(p.kid.rotation.y, me.heading, Math.min(1, dt * 12));
      setEmo(p, me.emo); animateKid(p.kid, dt, me.moving, me.emo === 'dance');
      camT.lerp(new THREE.Vector3(me.x, 0, me.z), Math.min(1, dt * 5));
    }
    const seen = new Set(['me']);
    for (const o of others) {
      const p = person(o.sid, o.shirt, o.nick, false, o.look); seen.add(o.sid);
      p.kid.visible = !o.booth;
      p.kid.position.set(o.x, 0, o.z);
      p.kid.rotation.y = lerpAngle(p.kid.rotation.y, o.heading || 0, Math.min(1, dt * 10));
      setEmo(p, o.emo); animateKid(p.kid, dt, o.moving, o.emo === 'dance');
    }
    for (const [k, p] of people) if (!seen.has(k)) { scene.remove(p.kid); people.delete(k); }
    // 건물: 가까우면 바닥 불빛, 노는 사람 수
    for (const [id, b] of buildings) {
      const on = id === highlight;
      if (b.userData.ring) b.userData.ring.material.opacity = on ? 0.55 + 0.35 * Math.sin(t * 6) : 0;
      const n = counts[id] || 0, c = b.userData.count;
      if (c.n !== n) {
        c.n = n; scene.remove(c.sprite);
        const s = labelSprite(`🟢 ${n}명 노는 중`, { bg: 'rgba(30,122,76,.94)', fg: '#FFFFFF', size: 46, h: 0.62 });
        s.position.copy(c.sprite.position); s.visible = n > 0; scene.add(s); c.sprite = s;
      }
    }
    holo.rotation.y += dt * 0.6; holo.position.y = 2.9 + Math.sin(t * 1.6) * 0.15;
    robot.position.y = 0.12 + Math.sin(t * 2.2) * 0.1;
    for (const s of skyBits) { s.o.position.y = s.base + Math.sin(t * 0.5 + s.ph) * 0.6; if (s.drift) s.o.position.x += Math.sin(t * 0.05 + s.ph) * s.drift * dt; }
    // 카메라: 내 뒤 위에서 따라가요
    const dist = 14 * camDist, hgt = 12.5 * camDist;
    camera.position.set(camT.x + Math.sin(yaw) * dist, hgt, camT.z + Math.cos(yaw) * dist);
    camera.lookAt(camT.x - Math.sin(yaw) * 1.5, 1.3, camT.z - Math.cos(yaw) * 1.5);
    renderer.render(scene, camera);
  }
  return { render, resize, pick, get yaw() { return yaw; }, renderer, scene, camera };
}
function lerpAngle(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * k; }
export { HALLS };
