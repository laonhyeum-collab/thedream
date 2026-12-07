// 🎄 크리스마스 엔트리 마을(3D): 눈 덮인 광장, 큰 트리, 작품 부스, 불빛·가로등·썰매·순록, 따뜻한 창문
import * as THREE from '../vendor/three/three.module.min.js';
import { makeKid, mat, glow, mesh, rand, canvasTex, plane, labelSprite, emojiSprite, animateKid, lerpAngle, rr, FONT } from './scene3d.js';
import { EMOTES } from './world.js';
import { villageR } from './village.js';

const BULB = [0xFF5A5A, 0xFFD34E, 0x5BE37D, 0x5AB8FF, 0xFF8AD8];

function stripeTex(c1, c2) {
  const t = canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect((i * w) / 8, 0, w / 8 + 1, h); } });
  t.wrapS = THREE.RepeatWrapping; return t;
}
function titleTex(n, title, bg) {
  return canvasTex(512, 150, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 34); g.fillStyle = '#FFF8EC'; g.fill();
    rr(g, 16, 16, w - 32, h - 32, 26); g.fillStyle = bg; g.fill();
    g.fillStyle = '#FFE27A'; g.beginPath(); g.arc(78, h / 2, 44, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5A3D00'; g.font = `52px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 78, h / 2 + 3);
    g.fillStyle = '#FFFFFF'; g.textAlign = 'left'; g.font = `50px ${FONT}`; g.fillText(title, 136, h / 2 + 3, w - 160);
  });
}
function iconTex() {
  return canvasTex(256, 192, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2F4E9E'); gr.addColorStop(1, '#6C5BD6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🎮', w / 2, h / 2 + 6);
  });
}
function bulbs(group, pts, list) {
  const geo = new THREE.SphereGeometry(0.075, 8, 6);
  pts.forEach((p, i) => { const m = glow(BULB[i % BULB.length], 1.2); const b = new THREE.Mesh(geo, m); b.position.copy(p); group.add(b); list.push(m); });
}

// 작품 부스(크리스마스 장터 가게): 앞쪽 = +z
function booth(i, w, lights) {
  const g = new THREE.Group();
  const red = i % 2 === 0, wood = mat(0x8A5A3B), cream = mat(0xFFF4E2);
  const main = red ? 0xC8323A : 0x1F7A4D, mainCss = red ? '#C8323A' : '#1F7A4D';
  g.add(mesh(new THREE.BoxGeometry(3.0, 1.0, 1.1), mat(main), { y: 0.5, z: 0.35, recv: true }));                         // 판매대
  g.add(mesh(new THREE.BoxGeometry(3.2, 0.12, 1.3), cream, { y: 1.06, z: 0.35 }));
  g.add(mesh(new THREE.BoxGeometry(3.0, 2.6, 0.2), mat(main), { y: 1.3, z: -0.75, recv: true }));                          // 뒷벽(바깥은 가게 색)
  g.add(mesh(new THREE.PlaneGeometry(2.8, 2.4), mat(0xF3E3C8), { y: 1.3, z: -0.64, cast: false }));
  g.add(mesh(new THREE.TorusGeometry(0.45, 0.13, 8, 22), mat(0x1F7A4D), { y: 1.6, z: -0.88, cast: false }));                // 뒤쪽 화환
  g.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0xE5534B), { y: 1.18, z: -0.92, cast: false }));
  for (const x of [-1.45, 1.45]) g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 8), wood, { x, y: 1.35, z: 0.85 }));
  const aw = new THREE.MeshStandardMaterial({ map: stripeTex(red ? '#E5534B' : '#2E9C5F', '#FFFFFF'), roughness: 0.7 });
  g.add(mesh(new THREE.BoxGeometry(3.4, 0.08, 1.9), aw, { y: 2.78, z: 0.05, rx: 0.32 }));                                 // 줄무늬 차양
  g.add(mesh(new THREE.BoxGeometry(3.5, 0.18, 1.95), mat(0xFFFFFF, { roughness: 0.95 }), { y: 2.9, z: -0.02, rx: 0.32 })); // 차양 위 눈
  // 차양 끝 전구
  const pts = []; for (let k = 0; k <= 10; k++) pts.push(new THREE.Vector3(-1.6 + k * 0.32, 2.42 - Math.sin((k / 10) * Math.PI) * 0.12, 0.98));
  bulbs(g, pts, lights);
  // 작품 화면(시작 화면 사진)
  const scrM = new THREE.MeshBasicMaterial({ map: iconTex() });
  const scr = mesh(new THREE.PlaneGeometry(2.1, 1.4), scrM, { y: 1.75, z: -0.64, cast: false }); g.add(scr);
  g.add(mesh(new THREE.BoxGeometry(2.3, 1.6, 0.06), mat(0xFFD34E, { emissive: 0xFFB020, emissiveIntensity: 0.3 }), { y: 1.75, z: -0.67 }));
  if (w.thumb) new THREE.TextureLoader().load(w.thumb, (t) => { t.colorSpace = THREE.SRGBColorSpace; scrM.map = t; scrM.needsUpdate = true; }, undefined, () => {});
  // 간판(번호·제목)
  const sign = plane(titleTex(w.no, w.title, mainCss), 2.9, 0.85); sign.position.set(0, 3.55, 0.25); g.add(sign);
  const back = plane(titleTex(w.no, w.title, mainCss), 2.9, 0.85); back.position.set(0, 3.55, 0.23); back.rotation.y = Math.PI; g.add(back);
  // 선물 상자
  const R = rand(w.no * 97 + 3);
  for (let k = 0; k < 2; k++) {
    const s = 0.34 + R() * 0.2, x = (k ? 1 : -1) * (1.75 + R() * 0.2), col = [0xFFD34E, 0x5AB8FF, 0xFF8AD8, 0xFFFFFF][Math.floor(R() * 4)];
    g.add(mesh(new THREE.BoxGeometry(s, s, s), mat(col), { x, y: s / 2, z: 0.7 }));
    g.add(mesh(new THREE.BoxGeometry(s + 0.02, s + 0.02, 0.07), mat(red ? 0x1F7A4D : 0xC8323A), { x, y: s / 2, z: 0.7 }));
  }
  // 문 앞 바닥 불빛(가까우면 반짝)
  const ring = mesh(new THREE.RingGeometry(0.9, 1.15, 36), new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, depthWrite: false }), { rx: -Math.PI / 2, y: 0.04, z: 2.6, cast: false });
  g.add(ring); g.userData.ring = ring;
  return g;
}

function bigTree(lights) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(3.3, 3.5, 0.6, 40), mat(0xFFFFFF, { roughness: 0.9 }), { y: 0.3, recv: true }));
  g.add(mesh(new THREE.CylinderGeometry(0.5, 0.7, 2, 12), mat(0x6B4226), { y: 1.4 }));
  const green = [0x1E6B3A, 0x227A42, 0x2A8A4B, 0x2F9653, 0x35A05B];
  const snow = mat(0xFFFFFF, { roughness: 0.95 });
  for (let i = 0; i < 5; i++) {
    const r = 3.0 - i * 0.52, y = 2.4 + i * 1.55;
    g.add(mesh(new THREE.ConeGeometry(r, 2.6, 20), mat(green[i], { flatShading: true }), { y: y + 1.0 }));
    g.add(mesh(new THREE.TorusGeometry(r * 0.86, 0.1, 6, 24), snow, { y: y - 0.12, rx: Math.PI / 2, cast: false }));
  }
  // 나선 전구
  const pts = [];
  for (let k = 0; k < 120; k++) { const t = k / 120, y = 2.3 + t * 8.4, r = 2.95 * (1 - t) + 0.25, a = t * Math.PI * 2 * 6; pts.push(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)); }
  bulbs(g, pts, lights);
  // 장식 공
  const R = rand(2512);
  for (let k = 0; k < 26; k++) { const t = 0.05 + R() * 0.8, y = 2.4 + t * 8, r = 2.9 * (1 - t) + 0.35, a = R() * 6.28; g.add(mesh(new THREE.SphereGeometry(0.2, 12, 8), mat(BULB[k % 5], { metalness: 0.4, roughness: 0.25, emissive: BULB[k % 5], emissiveIntensity: 0.15 }), { x: Math.sin(a) * r, y, z: Math.cos(a) * r })); }
  // 별
  const star = new THREE.Shape();
  for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.38 : 0.9, a = (k / 10) * Math.PI * 2; star[k ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const st = mesh(new THREE.ExtrudeGeometry(star, { depth: 0.25, bevelEnabled: false }), glow(0xFFD34E, 1.4), { y: 11.6, cast: false });
  g.add(st); g.userData.star = st;
  // 선물 더미
  for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.28 + 0.3, s = 0.45 + R() * 0.35; g.add(mesh(new THREE.BoxGeometry(s, s, s), mat(BULB[k % 5]), { x: Math.sin(a) * 2.5, y: 0.6 + s / 2, z: Math.cos(a) * 2.5, ry: R() })); }
  return g;
}

function house(R, windows) {
  const g = new THREE.Group(), w = 3.6 + R() * 1.6, d = 3.2, h = 2.6 + R() * 1.2;
  const wall = [0xE8C9A0, 0xC9846A, 0xF3E3C8, 0xB5D3E8][Math.floor(R() * 4)];
  g.add(mesh(new THREE.BoxGeometry(w, h, d), mat(wall), { y: h / 2, recv: true }));
  const roof = new THREE.Shape(); roof.moveTo(-w / 2 - 0.3, 0); roof.lineTo(0, 1.6); roof.lineTo(w / 2 + 0.3, 0); roof.lineTo(-w / 2 - 0.3, 0);
  g.add(mesh(new THREE.ExtrudeGeometry(roof, { depth: d + 0.4, bevelEnabled: false }), mat(0xFFFFFF, { roughness: 0.95 }), { y: h, z: -d / 2 - 0.2 }));
  const wm = glow(0xFFC266, 1.0);
  for (const x of [-w / 4, w / 4]) { g.add(mesh(new THREE.PlaneGeometry(0.7, 0.8), wm, { x, y: h * 0.55, z: d / 2 + 0.01, cast: false })); }
  windows.push(wm);
  g.add(mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1), mat(0x7A3E2A), { y: 0.7, z: d / 2 + 0.02 }));
  g.add(mesh(new THREE.TorusGeometry(0.28, 0.08, 6, 16), mat(0x1F7A4D), { y: 1.75, z: d / 2 + 0.08, cast: false }));   // 문 화환
  g.add(mesh(new THREE.BoxGeometry(0.5, 1.2, 0.5), mat(0x8C6A5A), { x: w / 4, y: h + 1.0, z: -0.4 }));   // 굴뚝
  return g;
}
function pine(R) {
  const g = new THREE.Group(), s = 0.8 + R() * 0.8;
  g.add(mesh(new THREE.CylinderGeometry(0.15 * s, 0.2 * s, 0.8 * s, 6), mat(0x6B4226), { y: 0.4 * s }));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.ConeGeometry((1.2 - i * 0.3) * s, 1.4 * s, 9), mat(i === 2 ? 0xF4F8FF : 0x2A7A4A, { flatShading: true }), { y: (1.1 + i * 0.75) * s }));
  return g;
}
function lampPost() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.12, 3, 8), mat(0x2E2A3B), { y: 1.5 }));
  g.add(mesh(new THREE.BoxGeometry(0.45, 0.55, 0.45), glow(0xFFD38A, 1.3), { y: 3.2, cast: false }));
  g.add(mesh(new THREE.ConeGeometry(0.42, 0.3, 4), mat(0x2E2A3B), { y: 3.62, ry: Math.PI / 4 }));
  g.add(mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 14), mat(0x1F7A4D), { y: 2.6, z: 0.1, cast: false }));
  return g;
}
function snowman() {
  const g = new THREE.Group(), w = mat(0xFFFFFF, { roughness: 0.9 });
  g.add(mesh(new THREE.SphereGeometry(0.8, 18, 12), w, { y: 0.7 })); g.add(mesh(new THREE.SphereGeometry(0.55, 18, 12), w, { y: 1.75 })); g.add(mesh(new THREE.SphereGeometry(0.4, 16, 10), w, { y: 2.5 }));
  g.add(mesh(new THREE.ConeGeometry(0.08, 0.4, 8), mat(0xF08A24), { y: 2.5, z: 0.48, rx: Math.PI / 2 }));
  g.add(mesh(new THREE.TorusGeometry(0.42, 0.1, 6, 18), mat(0xE5534B), { y: 2.15, rx: Math.PI / 2 }));
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.45, 14), mat(0x2E2A3B), { y: 2.95 }));
  return g;
}
function reindeer() {
  const g = new THREE.Group(), b = mat(0x9C6B3C), dark = mat(0x5A3A22);
  g.add(mesh(new THREE.CapsuleGeometry(0.35, 0.9, 6, 10), b, { y: 1.0, rz: Math.PI / 2 }));
  for (const [x, z] of [[-0.4, -0.18], [-0.4, 0.18], [0.4, -0.18], [0.4, 0.18]]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 6), dark, { x, y: 0.38, z }));
  g.add(mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.6, 8), b, { x: 0.75, y: 1.4, rz: -0.6 }));
  g.add(mesh(new THREE.SphereGeometry(0.26, 12, 10), b, { x: 0.95, y: 1.75 }));
  g.add(mesh(new THREE.SphereGeometry(0.09, 10, 8), glow(0xFF3030, 1.3), { x: 1.2, y: 1.72, cast: false }));
  for (const z of [-0.14, 0.14]) { g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 5), dark, { x: 0.9, y: 2.1, z, rz: 0.3, rx: z * 2 })); g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.25, 5), dark, { x: 1.0, y: 2.2, z: z * 1.6, rz: -0.6 })); }
  return g;
}
function sled() {
  const g = new THREE.Group(), red = mat(0xC8323A), gold = mat(0xE8B83A, { metalness: 0.5, roughness: 0.3 });
  g.add(mesh(new THREE.BoxGeometry(2.0, 0.7, 1.2), red, { y: 0.75 }));
  g.add(mesh(new THREE.BoxGeometry(0.3, 1.1, 1.2), red, { x: -0.9, y: 1.1 }));
  for (const z of [-0.5, 0.5]) g.add(mesh(new THREE.BoxGeometry(2.4, 0.08, 0.08), gold, { y: 0.2, z }));
  g.add(mesh(new THREE.SphereGeometry(0.5, 12, 10), mat(0x8A5A3B), { x: -0.3, y: 1.3 }));   // 선물 자루
  for (let k = 0; k < 3; k++) g.add(mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), mat(BULB[k]), { x: 0.3 + k * 0.25, y: 1.25, z: (k - 1) * 0.3 }));
  return g;
}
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

export function createVillage(canvas, { onPick } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0E1A3F'); gr.addColorStop(0.55, '#2B3F7A'); gr.addColorStop(1, '#6E6FAE'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0x34457E, 45, 110);
  const camera = new THREE.PerspectiveCamera(48, 16 / 10, 0.5, 300);
  scene.add(new THREE.HemisphereLight(0xB8C8FF, 0x6A6A9A, 1.25));
  const moon = new THREE.DirectionalLight(0xD6E2FF, 1.3);
  moon.position.set(-16, 30, 14); moon.castShadow = true; moon.shadow.mapSize.set(1536, 1536);
  Object.assign(moon.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 80 }); moon.shadow.bias = -0.0008;
  scene.add(moon);
  const treeLight = new THREE.PointLight(0xFFC27A, 60, 26, 1.6); treeLight.position.set(0, 6, 0); scene.add(treeLight);

  const lights = [], windows = [], R = rand(1224);
  let world = new THREE.Group(); scene.add(world);
  let boothObjs = [], tree = null, snow = null, radius = 18;

  function build(spots, works) {
    scene.remove(world); world = new THREE.Group(); scene.add(world);
    lights.length = 0; windows.length = 0; boothObjs = [];
    radius = villageR(works.length);
    // 눈밭과 광장 길
    world.add(mesh(new THREE.CircleGeometry(radius + 40, 64), mat(0xEEF3FC, { roughness: 0.95 }), { rx: -Math.PI / 2, cast: false, recv: true }));
    world.add(mesh(new THREE.RingGeometry(0, radius + 0.6, 72), mat(0xE2D6C6, { roughness: 0.85 }), { rx: -Math.PI / 2, y: 0.02, cast: false, recv: true }));
    world.add(mesh(new THREE.RingGeometry(radius + 0.2, radius + 0.8, 72), mat(0xC8323A), { rx: -Math.PI / 2, y: 0.03, cast: false, recv: true }));
    world.add(mesh(new THREE.RingGeometry(5.5, 6.1, 64), mat(0xFFD34E, { emissive: 0xFFB020, emissiveIntensity: 0.25 }), { rx: -Math.PI / 2, y: 0.03, cast: false, recv: true }));
    tree = bigTree(lights); world.add(tree);
    spots.forEach((s, i) => {
      const b = booth(i, works[i], lights); b.position.set(s.x, 0, s.z); b.rotation.y = s.rot;
      b.traverse((o) => { o.userData.booth = works[i].no; });
      world.add(b);
      const lbl = labelSprite(' ', { size: 44, h: 0.55 }); lbl.visible = false; lbl.position.set(s.x, 4.45, s.z); world.add(lbl);
      boothObjs.push({ g: b, no: works[i].no, lbl, n: -1, s });
    });
    // 가로등(부스 사이)과 둘레 집·나무
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.26, l = lampPost(); l.position.set(Math.sin(a) * (radius + 1.6), 0, -Math.cos(a) * (radius + 1.6)); world.add(l); }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.1, d = radius + 9 + R() * 4, h = house(R, windows);
      h.position.set(Math.sin(a) * d, 0, -Math.cos(a) * d); h.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)); world.add(h);
    }
    for (let i = 0; i < 46; i++) { const a = R() * Math.PI * 2, d = radius + 4 + R() * 22, p = pine(R); p.position.set(Math.sin(a) * d, 0, -Math.cos(a) * d); world.add(p); }
    // 눈사람·썰매·순록(시작 자리 옆)
    const sm = snowman(); sm.position.set(-4.6, 0, 7.6); sm.rotation.y = 0.5; world.add(sm);
    const sl = sled(); sl.position.set(5.6, 0, 6.4); sl.rotation.y = -0.4; world.add(sl);
    for (let k = 0; k < 2; k++) { const r = reindeer(); r.position.set(7.3 + k * 1.6, 0, 5.5 - k * 0.7); r.rotation.y = -0.4; world.add(r); }
    // 큰 전구 줄(트리 꼭대기 → 둘레)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2, pts = [];
      for (let k = 1; k <= 14; k++) { const t = k / 14, r = 1 + t * (radius - 4), y = 11 - t * 6.5 - Math.sin(t * Math.PI) * 1.2; pts.push(new THREE.Vector3(Math.sin(a) * r, y, -Math.cos(a) * r)); }
      bulbs(world, pts, lights);
    }
    // 내리는 눈
    const n = 1400, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (R() - 0.5) * 70; pos[i * 3 + 1] = R() * 26; pos[i * 3 + 2] = (R() - 0.5) * 70; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xFFFFFF, size: 0.16, transparent: true, opacity: 0.9, depthWrite: false }));
    world.add(snow);
  }

  // ---------- 사람 ----------
  const people = new Map();
  function person(key, shirt, nick, mine, look) {
    const lk = look ? JSON.stringify(look) : '';
    let p = people.get(key);
    if (p && p.shirt === shirt && p.nick === nick && p.lk === lk) return p;
    if (p) scene.remove(p.kid);
    const kid = makeKid(shirt, [...String(key)].reduce((s, ch) => s + ch.charCodeAt(0), 0), look);
    const name = labelSprite(mine ? `나 · ${nick}` : nick, mine ? { bg: 'rgba(200,50,58,.96)', fg: '#FFFFFF' } : {});
    name.position.y = 3.45; kid.add(name);
    if (mine) kid.add(mesh(new THREE.RingGeometry(0.62, 0.78, 32), new THREE.MeshBasicMaterial({ color: 0xFFD34E, transparent: true, opacity: 0.9, depthWrite: false }), { rx: -Math.PI / 2, y: 0.04, cast: false }));
    scene.add(kid);
    p = { kid, shirt, nick, lk, emo: null, emoK: '', say: null, sayK: '' };
    people.set(key, p); return p;
  }
  function setEmo(p, k) {
    if (p.emoK === k) return;
    if (p.emo) { p.kid.remove(p.emo); p.emo = null; }
    p.emoK = k || '';
    if (k && EMOTES[k]) { p.emo = emojiSprite(EMOTES[k]); p.emo.position.set(0.85, 3.95, 0); p.kid.add(p.emo); }
  }
  function setSay(p, text) {
    if (p.sayK === (text || '')) return;
    if (p.say) { p.kid.remove(p.say); p.say = null; }
    p.sayK = text || '';
    if (text) { p.say = bubbleSprite(text); p.say.position.set(0, 4.35, 0); p.kid.add(p.say); }
  }

  // ---------- 카메라·누르기 ----------
  const camT = new THREE.Vector3(0, 0, 8.5);
  let camDist = 1, yaw = 0, drag = null;
  function resize() {
    const w = canvas.clientWidth || 800, h = canvas.clientHeight || 500;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 60 : 48; camDist = w < h ? 1.2 : 1; camera.updateProjectionMatrix();
  }
  resize();
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(boothObjs.map((b) => b.g), true)[0];
    if (hit && hit.object.userData.booth) return { booth: hit.object.userData.booth };
    const t = -ray.ray.origin.y / ray.ray.direction.y;
    if (t > 0) { const p = ray.ray.origin.clone().addScaledVector(ray.ray.direction, t); return { ground: { x: p.x, z: p.z } }; }
    return null;
  }
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, yaw, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 8) drag.moved = true; if (drag.moved) yaw = drag.yaw - dx * 0.013; });
  canvas.addEventListener('pointerup', (e) => { const d = drag; drag = null; if (d && !d.moved && onPick) { const r = pick(e.clientX, e.clientY); if (r) onPick(r); } });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  let lastT = 0;
  function render(t, { me, others = [], counts = {}, highlight = 0 }) {
    const dt = Math.min(0.05, lastT ? t - lastT : 0.016); lastT = t;
    if (me) {
      const p = person('me', me.shirt, me.nick, true, me.look);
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
    for (const b of boothObjs) {
      b.g.userData.ring.material.opacity = b.no === highlight ? 0.55 + 0.35 * Math.sin(t * 6) : 0;
      const n = counts[b.no] || 0;
      if (b.n !== n) {
        b.n = n; world.remove(b.lbl);
        b.lbl = labelSprite(`🟢 ${n}명 하는 중`, { bg: 'rgba(30,122,76,.94)', fg: '#FFFFFF', size: 44, h: 0.55 });
        b.lbl.position.set(b.s.x, 4.45, b.s.z); b.lbl.visible = n > 0; world.add(b.lbl);
      }
    }
    lights.forEach((m, i) => { m.emissiveIntensity = 0.5 + 1.1 * Math.max(0, Math.sin(t * 2.4 + i * 1.7)); });
    windows.forEach((m, i) => { m.emissiveIntensity = 0.85 + 0.15 * Math.sin(t * 1.3 + i); });
    if (tree) tree.userData.star.rotation.y += dt * 0.8;
    if (snow) {
      const a = snow.geometry.attributes.position, arr = a.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] -= dt * (1.1 + (i % 7) * 0.12); arr[i] += Math.sin(t + i) * dt * 0.25;
        if (arr[i + 1] < 0) { arr[i + 1] = 24; arr[i] = camT.x + (Math.random() - 0.5) * 70; arr[i + 2] = camT.z + (Math.random() - 0.5) * 70; }
      }
      a.needsUpdate = true;
    }
    const dist = 13 * camDist, hgt = 10.5 * camDist;
    camera.position.set(camT.x + Math.sin(yaw) * dist, hgt, camT.z + Math.cos(yaw) * dist);
    camera.lookAt(camT.x - Math.sin(yaw) * 1.5, 1.6, camT.z - Math.cos(yaw) * 1.5);
    renderer.render(scene, camera);
  }
  return { build, render, resize, pick, get yaw() { return yaw; }, set yaw(v) { yaw = v; }, renderer, scene, camera };
}
