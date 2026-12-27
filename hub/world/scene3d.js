// 🗺️ 나라·계절 3D 맵 — 수업 맵 · 자유시간 광장 · 함께 하기 · 교안이 모두 이 파일 하나로 그려요.
// 그릴 것은 테마 파일(themes/*.js)의 build 목록에서 와요. 여기는 「모양 만드는 법」만 있어요.
import * as THREE from '../../games/entry-playground/vendor/three/three.module.min.js';

const mat = (c, { flat, ...o } = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0, flatShading: !!flat, ...o });
function M(geo, m, p = {}) {
  const x = new THREE.Mesh(geo, m);
  x.position.set(p.x || 0, p.y || 0, p.z || 0); x.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
  if (p.s) x.scale.set(...p.s);
  x.castShadow = p.cast !== false; x.receiveShadow = !!p.recv;
  return x;
}
const G = () => new THREE.Group();

// ---------- 모양들 ----------
// 기와지붕: 처마 끝이 살짝 들린 지붕(가운데가 내려앉은 곡선)
function giwa(w, d, h, color) {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2 - 0.35, 0.18);
  sh.quadraticCurveTo(-w / 4, -0.02, 0, h);
  sh.quadraticCurveTo(w / 4, -0.02, w / 2 + 0.35, 0.18);
  sh.lineTo(w / 2 + 0.2, 0); sh.lineTo(-w / 2 - 0.2, 0); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 10 });
  geo.translate(0, 0, -d / 2);
  return M(geo, mat(color));
}
export const B = {
  hanok(o) {
    const g = G();
    g.add(M(new THREE.BoxGeometry(3.4, 0.35, 2.4), mat(0xC9B8A0), { y: 0.17, recv: true }));          // 기단
    g.add(M(new THREE.BoxGeometry(3, 1.3, 2), mat(0xF6EBD6), { y: 1 }));                               // 벽
    for (const x of [-1.5, -0.5, 0.5, 1.5]) g.add(M(new THREE.BoxGeometry(0.14, 1.3, 0.14), mat(0x8A5A3C), { x, y: 1, z: 1.02 }));
    g.add(M(new THREE.BoxGeometry(0.7, 0.8, 0.05), mat(0xE9D6B4), { x: -0.9, y: 1.05, z: 1.03 }));     // 창호
    g.add(M(new THREE.BoxGeometry(0.7, 0.8, 0.05), mat(0xE9D6B4), { x: 0.9, y: 1.05, z: 1.03 }));
    const roof = giwa(3.4, 2.9, 1.05, 0x5B6670); roof.position.y = 1.62; g.add(roof);
    g.add(M(new THREE.BoxGeometry(2.2, 0.12, 0.2), mat(0x3F4850), { y: 2.68 }));                     // 용마루
    return g;
  },
  gate(o) {
    const g = G();
    g.add(M(new THREE.BoxGeometry(5, 1.6, 2.4), mat(0xBDB2A2, { flat: true }), { y: 0.8, recv: true }));   // 돌 축대
    g.add(M(new THREE.CylinderGeometry(0.75, 0.75, 2.42, 20, 1, false, 0, Math.PI), mat(0x6D5A48), { y: 0.55, rz: Math.PI / 2, ry: Math.PI / 2 }));   // 홍예문
    g.add(M(new THREE.BoxGeometry(3.6, 1, 1.8), mat(0xB84A3A), { y: 2.1 }));                                   // 누각(단청 붉은 기둥색)
    const r1 = giwa(4.2, 2.6, 0.8, 0x56616B); r1.position.y = 2.55; g.add(r1);
    g.add(M(new THREE.BoxGeometry(2.4, 0.7, 1.2), mat(0xB84A3A), { y: 3.45 }));
    const r2 = giwa(3, 1.9, 0.75, 0x56616B); r2.position.y = 3.75; g.add(r2);
    return g;
  },
  tower(o) {   // 남산타워 느낌: 산 위에 가는 탑
    const g = G();
    g.add(M(new THREE.ConeGeometry(3.4, 2.6, 9), mat(0x7FB069, { flat: true }), { y: 1.3, recv: true }));
    g.add(M(new THREE.CylinderGeometry(0.28, 0.42, 5.2, 14), mat(0xF2EFE8), { y: 5.2 }));
    g.add(M(new THREE.CylinderGeometry(0.95, 0.7, 0.7, 18), mat(0xE8E2D6), { y: 7.6 }));
    g.add(M(new THREE.CylinderGeometry(0.98, 0.98, 0.18, 18), mat(0xD9604C), { y: 7.95 }));
    g.add(M(new THREE.CylinderGeometry(0.06, 0.1, 1.8, 8), mat(0xD9604C), { y: 9 }));
    return g;
  },
  wall(o) {
    const g = G(), n = Math.max(2, Math.round((o.len || 4) / 0.7));
    for (let i = 0; i < n; i++) g.add(M(new THREE.DodecahedronGeometry(0.42, 0), mat(i % 2 ? 0xB7AC9C : 0xA89C8B, { flat: true }), { x: i * 0.7 - n * 0.35, y: 0.35, s: [1, 0.8, 0.8] }));
    g.add(M(new THREE.BoxGeometry(n * 0.7 + 0.3, 0.18, 0.8), mat(0x5B6670), { y: 0.78 }));
    return g;
  },
  pine(o) {
    const g = G();
    g.add(M(new THREE.CylinderGeometry(0.16, 0.24, 1.4, 8), mat(0x8A5A3C), { y: 0.7, rz: 0.08 }));
    [[1.3, 1.6], [1.0, 2.3], [0.65, 2.9]].forEach(([r, y]) => g.add(M(new THREE.SphereGeometry(r, 10, 8), mat(0x4E8B5F, { flat: true }), { y, s: [1.25, 0.5, 1.05] })));
    return g;
  },
  mountain(o) {
    const g = G();
    g.add(M(new THREE.ConeGeometry(4, 5, 7), mat(o.color || 0x8DBF84, { flat: true }), { y: 2.5, recv: true }));
    if (o.snowcap) g.add(M(new THREE.ConeGeometry(1.7, 2.1, 7), mat(0xFFFFFF, { flat: true }), { y: 3.98 }));
    return g;
  },
  cabin(o) {
    const g = G();
    g.add(M(new THREE.BoxGeometry(3, 1.8, 2.4), mat(o.wall || 0xB9805A), { y: 0.9 }));
    const r = M(new THREE.CylinderGeometry(0.01, 2.2, 1.6, 4, 1), mat(o.roof || 0xFFFFFF, { flat: true }), { y: 2.6, ry: Math.PI / 4, s: [1.15, 1, 0.9] }); g.add(r);
    g.add(M(new THREE.BoxGeometry(0.7, 1.1, 0.05), mat(0x7A4A32), { y: 0.55, z: 1.22 }));
    g.add(M(new THREE.BoxGeometry(0.6, 0.5, 0.05), mat(0xFFD978, { emissive: 0xFFC34D, emissiveIntensity: 0.5 }), { x: 0.9, y: 1.1, z: 1.22 }));
    return g;
  },
  // ---- 봄·여름·가을 ----
  blossom(o) {   // 둥근 꽃나무(벚꽃 · 단풍): o.colors 로 잎 색
    const g = G(), cols = o.colors || [0xF6B9C9, 0xF29BB0, 0xFBD3DC];
    g.add(M(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8), mat(0x7A5238), { y: 0.9, rz: 0.06 }));
    [[0, 2.5, 0, 1.35], [-0.8, 2.1, 0.3, 0.95], [0.85, 2.2, -0.2, 1.0], [0.2, 3.1, -0.3, 0.9]].forEach(([x, y, z, r], i) => g.add(M(new THREE.IcosahedronGeometry(r, 1), mat(cols[i % cols.length], { flat: true }), { x, y, z })));
    return g;
  },
  flowerbed(o) {   // 꽃밭: 낮은 나무틀 + 알록달록 꽃
    const g = G(), cols = o.colors || [0xF6E27A, 0xF29BB0, 0xFFFFFF, 0xF08A5C, 0xE86A5C];
    g.add(M(new THREE.BoxGeometry(3.2, 0.35, 1.6), mat(0x9C6B4A), { y: 0.17, recv: true }));
    g.add(M(new THREE.BoxGeometry(3, 0.1, 1.4), mat(0x6B4A33), { y: 0.36, recv: true }));
    for (let i = 0; i < 18; i++) { const x = -1.3 + (i % 6) * 0.52, z = -0.45 + Math.floor(i / 6) * 0.45; g.add(M(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 5), mat(0x4E8B5F), { x, y: 0.55, z })); g.add(M(new THREE.IcosahedronGeometry(0.16, 0), mat(cols[i % cols.length], { flat: true }), { x, y: 0.75, z })); }
    return g;
  },
  palm(o) {   // 야자수: 휘어진 줄기 + 잎 6장 + 코코넛
    const g = G(); let y = 0, x = 0;
    for (let i = 0; i < 6; i++) { g.add(M(new THREE.CylinderGeometry(0.2 - i * 0.015, 0.24 - i * 0.015, 0.75, 8), mat(i % 2 ? 0xA77B55 : 0x8F6744), { x, y: y + 0.37, rz: -0.08 * i })); y += 0.72; x += 0.06 * i; }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; const leaf = M(new THREE.ConeGeometry(0.45, 2.6, 4), mat(i % 2 ? 0x4F9A55 : 0x5FAE62, { flat: true }), { x: x + Math.cos(a) * 1.1, y: y - 0.2, z: Math.sin(a) * 1.1, s: [1, 1, 0.25] }); leaf.rotation.set(0, -a, Math.PI / 2 + 0.35); leaf.rotation.order = 'YXZ'; g.add(leaf); }
    for (let i = 0; i < 3; i++) g.add(M(new THREE.SphereGeometry(0.2, 8, 6), mat(0x6B4A33), { x: x + Math.cos(i * 2.1) * 0.25, y: y - 0.25, z: Math.sin(i * 2.1) * 0.25 }));
    return g;
  },
  parasol(o) {   // 파라솔 + 돗자리
    const g = G(), c = o.color || 0xE86A5C;
    g.add(M(new THREE.BoxGeometry(2.2, 0.05, 1.4), mat(o.mat || 0xF2C14E), { y: 0.03, recv: true, cast: false }));
    g.add(M(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), mat(0xFFFFFF), { y: 1.3, rz: 0.12 }));
    g.add(M(new THREE.ConeGeometry(1.6, 0.7, 8, 1, true), mat(c, { flat: true, side: THREE.DoubleSide }), { x: 0.16, y: 2.65, rz: 0.12 }));
    g.add(M(new THREE.ConeGeometry(1.62, 0.71, 8, 1, true, 0, Math.PI / 4), mat(0xFFFFFF, { flat: true, side: THREE.DoubleSide }), { x: 0.16, y: 2.651, rz: 0.12 }));
    return g;
  },
  beachball(o) { const g = G(); g.add(M(new THREE.SphereGeometry(0.4, 12, 10), mat(o.color || 0xF2C14E), { y: 0.4 })); g.add(M(new THREE.TorusGeometry(0.4, 0.07, 6, 18), mat(0xE86A5C), { y: 0.4 })); return g; },
  scarecrow(o) {   // 허수아비
    const g = G();
    g.add(M(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6), mat(0x8A5A3C), { y: 1.3 }));
    g.add(M(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), mat(0x8A5A3C), { y: 1.9, rz: Math.PI / 2 }));
    g.add(M(new THREE.BoxGeometry(1.1, 1, 0.5), mat(o.color || 0xD9604C), { y: 1.75 }));
    g.add(M(new THREE.SphereGeometry(0.42, 12, 10), mat(0xEBCB7E), { y: 2.65 }));
    g.add(M(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 14), mat(0xC9A25C), { y: 2.95 }));
    g.add(M(new THREE.ConeGeometry(0.42, 0.55, 12), mat(0xC9A25C), { y: 3.2 }));
    for (const x of [-1.15, 1.15]) g.add(M(new THREE.ConeGeometry(0.16, 0.35, 6), mat(0xEBCB7E), { x, y: 1.9, rz: x > 0 ? -Math.PI / 2 : Math.PI / 2 }));
    return g;
  },
  haystack(o) {   // 볏단(둥근 짚단)
    const g = G();
    const h = M(new THREE.CylinderGeometry(0.85, 0.85, 1.2, 16), mat(0xE2BC66), { y: 0.85, rz: Math.PI / 2 }); g.add(h);
    for (const x of [-0.61, 0.61]) g.add(M(new THREE.CircleGeometry(0.84, 16), mat(0xCFA552, { side: THREE.DoubleSide }), { x, y: 0.85, ry: Math.PI / 2, cast: false }));
    return g;
  },
  pumpkin(o) {
    const g = G();
    for (let i = 0; i < 6; i++) g.add(M(new THREE.SphereGeometry(0.42, 10, 8), mat(0xE8822F), { x: Math.cos(i * 1.05) * 0.18, y: 0.38, z: Math.sin(i * 1.05) * 0.18, s: [0.7, 0.85, 0.7] }));
    g.add(M(new THREE.CylinderGeometry(0.05, 0.07, 0.25, 6), mat(0x5B7A3A), { y: 0.8 }));
    return g;
  },
  tree(o) {   // 반짝이 트리
    const g = B.snowpine(o);
    const cols = [0xD9604C, 0xFFD34E, 0xF29E7C, 0xFFFFFF];
    for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 1.3 + (i % 5) * 0.45, r = 1.25 - (y - 1.3) * 0.38; g.add(M(new THREE.SphereGeometry(0.12, 8, 6), mat(cols[i % 4], { emissive: cols[i % 4], emissiveIntensity: 0.35 }), { x: Math.cos(a) * r, y, z: Math.sin(a) * r })); }
    g.add(M(new THREE.OctahedronGeometry(0.3), mat(0xFFD34E, { emissive: 0xFFC34D, emissiveIntensity: 0.6 }), { y: 3.7 }));
    return g;
  },
  snowpine(o) {
    const g = G();
    g.add(M(new THREE.CylinderGeometry(0.15, 0.2, 0.8, 8), mat(0x8A5A3C), { y: 0.4 }));
    [[1.4, 1.2], [1.05, 2.0], [0.7, 2.7]].forEach(([r, y]) => { g.add(M(new THREE.ConeGeometry(r, 1.2, 9), mat(0x4E8B6A, { flat: true }), { y })); g.add(M(new THREE.ConeGeometry(r * 0.55, 0.55, 9), mat(0xFFFFFF, { flat: true }), { y: y + 0.36 })); });
    return g;
  },
  snowman(o) {
    const g = G(), w = mat(0xFFFFFF);
    g.add(M(new THREE.SphereGeometry(0.8, 18, 14), w, { y: 0.75 }));
    g.add(M(new THREE.SphereGeometry(0.55, 18, 14), w, { y: 1.9 }));
    g.add(M(new THREE.ConeGeometry(0.09, 0.45, 8), mat(0xF08A3C), { y: 1.9, z: 0.6, rx: Math.PI / 2 }));
    g.add(M(new THREE.TorusGeometry(0.42, 0.11, 8, 20), mat(0xD9604C), { y: 1.5, rx: Math.PI / 2 }));
    for (const x of [-0.18, 0.18]) g.add(M(new THREE.SphereGeometry(0.06, 8, 6), mat(0x3A2A20), { x, y: 2.02, z: 0.5 }));
    g.add(M(new THREE.CylinderGeometry(0.35, 0.35, 0.45, 14), mat(0x4A3426), { y: 2.55 }));
    return g;
  },
  // 항구: 나무 다리 + 배(돛). 배는 따로 돌려줘서 출발할 때 움직여요
  port(o) {
    const g = G();
    g.add(M(new THREE.BoxGeometry(2.2, 0.3, 5), mat(0xB98A5E), { y: 0.25, z: 1.6, recv: true }));
    for (const x of [-1, 1]) for (const z of [0, 2, 4]) g.add(M(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 8), mat(0x8A5A3C), { x, y: -0.1, z }));
    const ship = G(); ship.position.set(2.6, 0, 3.4); g.add(ship); g.userData.ship = ship;
    const hull = new THREE.Shape(); hull.moveTo(-1.8, 0.6); hull.quadraticCurveTo(-1.6, -0.3, 0, -0.35); hull.quadraticCurveTo(1.6, -0.3, 2.1, 0.8); hull.lineTo(-1.8, 0.6);
    const hg = new THREE.ExtrudeGeometry(hull, { depth: 1.6, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08 }); hg.translate(0, 0, -0.8);
    ship.add(M(hg, mat(0xD9604C), { ry: -Math.PI / 2 }));
    ship.add(M(new THREE.BoxGeometry(1.5, 0.12, 3.4), mat(0xE9D3B0), { y: 0.62 }));
    ship.add(M(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), mat(0x8A5A3C), { y: 2.2 }));
    const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 2.4); sail.quadraticCurveTo(1.2, 1.2, 1.4, 0.1); sail.closePath();
    ship.add(M(new THREE.ShapeGeometry(sail), mat(0xFFFBF2, { side: THREE.DoubleSide }), { y: 0.9, z: 0.1, ry: -Math.PI / 2 }));
    ship.add(M(new THREE.PlaneGeometry(0.6, 0.35), mat(0xFFD34E, { side: THREE.DoubleSide }), { y: 3.6, z: 0.3, ry: Math.PI / 2 }));
    return g;
  },
};

// ---------- 맵 만들기 ----------
// opts: { port: true(항구 놓기), spots: [{ id, x, z }] (맵 위 장소 표지), still: true(돌지 않기) }
export function createWorld(box, theme, opts = {}) {
  const P = theme.palette;
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!opts.keep });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;   // 햇살 같은 부드러운 색
  box.append(renderer.domElement);
  const scene = new THREE.Scene();
  const sea = theme.sea || (theme.snow ? ['#BFE0E6', '#7FB1C4'] : ['#9ED9D6', '#5AA3BA']);
  const horizon = new THREE.Color(P.sky2 || P.sky).lerp(new THREE.Color(P.sky), 0.6);
  scene.background = horizon.clone();
  scene.fog = new THREE.Fog(horizon, 62, 150);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);

  // 빛: 하늘빛 + 비스듬한 햇빛(그림자가 길게 져서 입체감이 나요)
  scene.add(new THREE.HemisphereLight(0xFFF3E0, theme.snow ? 0xA9B8C0 : 0x8A9A78, 1.35));
  const sun = new THREE.DirectionalLight(0xFFE2BC, 3.1);
  sun.position.set(-17, 20, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 80 });
  scene.add(sun);

  // 하늘: 위는 진하게, 땅 가까이는 밝게(둥근 하늘 공)
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(P.sky).multiplyScalar(0.86) }, bot: { value: horizon } },
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float h; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(-0.05, 0.6, h)), 1.0); }',
  })));

  // ---- 섬 땅: 가장자리는 들쭉날쭉, 뒤쪽은 언덕, 가운데(마을·길)는 평평 ----
  const GY = 0.15;
  const nz = (x, z) => 0.5 * Math.sin(x * 0.33 + 1.3) * Math.cos(z * 0.29 - 0.7) + 0.3 * Math.sin(x * 0.71 - z * 0.53 + 2) + 0.2 * Math.cos(x * 1.3 + z * 1.1);
  const edgeR = (a) => 16.4 + 0.55 * Math.sin(3 * a + 0.5) + 0.35 * Math.sin(7 * a + 1.7) + 0.18 * Math.sin(13 * a);
  const sm = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const roadK = (x, z) => (1 - sm(1.1, 1.8, Math.abs(x))) * (1 - sm(12.5, 14, z)) * sm(-9, -7.5, z);
  function hAt(x, z) {
    const r = Math.hypot(x, z), front = sm(3, 7, z) * (1 - sm(4, 7, Math.abs(x)));
    const rim = sm(10, 15.2, r) * (1.25 + 0.7 * nz(x * 1.3, z * 1.3)) * (1 - front);
    return Math.max(0, rim + 0.12 * (nz(x, z) + 0.5)) * (1 - roadK(x, z));
  }
  const C = (h) => new THREE.Color(h);
  const grass = C(P.ground), grassD = C(P.ground).multiplyScalar(theme.snow ? 0.93 : 0.8), grassL = C(P.ground).lerp(C('#FFF3C4'), theme.snow ? 0.2 : 0.22);
  const pathC = C(P.path), rock = theme.snow ? C('#B9C2C8') : C(P.path).multiplyScalar(0.72), sand = theme.snow ? C('#EEF1F1') : C(P.path).lerp(C('#FFFFFF'), 0.25);
  // 둥근 띠를 여러 겹 이어 붙이는 모양 만들기: row(k, a) → { x, y, z, c }
  function rings(rows, segs, row, matOpts = {}) {
    const pos = [], col = [], idx = [];
    for (let k = 0; k < rows; k++) for (let j = 0; j <= segs; j++) { const v = row(k, (j / segs) * Math.PI * 2); pos.push(v.x, v.y, v.z); col.push(v.c.r, v.c.g, v.c.b); }
    for (let k = 0; k < rows - 1; k++) for (let j = 0; j < segs; j++) { const a = k * (segs + 1) + j, b = a + segs + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, ...matOpts }));
  }
  const TOP = 34;
  const land = rings(TOP + 5, 128, (k, a) => {
    const R = edgeR(a), ca = Math.cos(a), sa = Math.sin(a);
    if (k <= TOP) {
      const r = R * (k / TOP), x = sa * r, z = ca * r, h = hAt(x, z), n = nz(x * 2.1, z * 2.1);
      const c = grass.clone().lerp(n > 0 ? grassL : grassD, Math.min(1, Math.abs(n) * 0.9)).lerp(grassD, sm(0.6, 2, h) * 0.35).lerp(pathC, roadK(x, z));
      return { x, y: GY + h, z, c };
    }
    const lip = hAt(sa * R, ca * R), q = [[0.25, GY + lip - 0.25, rock], [0.55, -0.15, rock], [1.5, -0.3, sand], [3.2, -0.95, sand]][k - TOP - 1];
    const wob = 0.15 * Math.sin(a * 23 + k);
    return { x: sa * (R + q[0] + wob), y: q[1], z: ca * (R + q[0] + wob), c: q[2] };
  });
  land.receiveShadow = true; land.castShadow = false; scene.add(land);

  // 바다: 출렁이는 물결(각진 면이 햇빛을 받아 반짝여요), 섬 가까이는 옅은 물빛
  const wg = new THREE.PlaneGeometry(170, 170, 72, 72); wg.rotateX(-Math.PI / 2);
  const wp = wg.attributes.position, wc = [], shallow = C(sea[0]), deep = C(sea[1]);
  for (let i = 0; i < wp.count; i++) { const r = Math.hypot(wp.getX(i), wp.getZ(i)); const c = shallow.clone().lerp(deep, sm(18, 46, r)); wc.push(c.r, c.g, c.b); }
  wg.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3));
  const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.32, metalness: 0.05, transparent: true, opacity: 0.93 }));
  water.position.y = -0.38; water.receiveShadow = true; scene.add(water);
  const wx = Float32Array.from({ length: wp.count }, (_, i) => wp.getX(i)), wz = Float32Array.from({ length: wp.count }, (_, i) => wp.getZ(i));
  // 물거품: 섬 둘레 하얀 띠
  const foam = rings(2, 128, (k, a) => { const R = edgeR(a) + 1.05 + k * 0.7; return { x: Math.sin(a) * R, y: -0.27, z: Math.cos(a) * R, c: C('#FFFFFF') }; }, { transparent: true, opacity: 0.45, depthWrite: false });
  foam.receiveShadow = false; scene.add(foam);

  // 구름: 섬 둘레를 천천히 흘러가요
  const clouds = G(); scene.add(clouds);
  const rnd = ((seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; })(97);
  for (let i = 0; i < 7; i++) {
    const c = G(), a = Math.PI + (i / 6 - 0.5) * 2.6 + (rnd() - 0.5) * 0.3, r = 30 + rnd() * 10;   // 카메라 맞은편(먼 쪽)에만
    for (let j = 0; j < 4; j++) c.add(M(new THREE.IcosahedronGeometry(1.4 + rnd() * 1.3, 1), mat(0xFFFFFF, { flat: true, roughness: 1 }), { x: j * 1.7 - 2.5, y: rnd() * 0.6, z: rnd() * 1.2, cast: false }));
    c.position.set(Math.sin(a) * r, 5 + rnd() * 4, Math.cos(a) * r); c.scale.set(1.3, 0.75, 1); clouds.add(c);
  }

  const world = G(); scene.add(world);
  const items = theme.build || [];
  for (const it of items) {
    const make = B[it.kind]; if (!make) continue;
    const o = make(it); o.position.set(it.x || 0, GY + hAt(it.x || 0, it.z || 0) - 0.04, it.z || 0); o.rotation.y = it.ry || 0;
    if (it.s) o.scale.setScalar(it.s);
    world.add(o);
  }
  // 풀숲·꽃·바위: 건물·길·장소 자리는 비워요
  const busy = [...items.map((it) => [it.x || 0, it.z || 0, it.kind === 'mountain' ? 4.2 : 2.8]), ...(opts.spots || []).map((sp) => [sp.x, sp.z, 1.8]), ...(opts.port ? [[0, 13, 3]] : [])];
  const free = (x, z) => Math.abs(x) > 1.9 && busy.every(([bx, bz, r]) => Math.hypot(x - bx, z - bz) > r);
  const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.6, 5), mat(theme.snow ? 0xFFFFFF : C(P.ground).multiplyScalar(0.62), { flat: true }), 70);
  const bloom = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 0), mat(0xFFFFFF, { flat: true }), 50);
  const dm = new THREE.Object3D(); let nt = 0, nb = 0;
  const flowerC = theme.flowers || (theme.snow ? ['#D9604C'] : ['#F6E27A', '#F29BB0', '#FFFFFF', '#F08A5C']);
  for (let tries = 0; tries < 900 && (nt < 70 || nb < 50); tries++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 14.8, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (!free(x, z)) continue;
    const y = GY + hAt(x, z);
    if (nt < 70) { for (let q = 0; q < 3 && nt < 70; q++) { dm.position.set(x + (rnd() - 0.5) * 0.6, y + 0.2, z + (rnd() - 0.5) * 0.6); dm.rotation.set((rnd() - 0.5) * 0.4, 0, (rnd() - 0.5) * 0.4); dm.scale.setScalar(0.7 + rnd() * 0.6); dm.updateMatrix(); tuft.setMatrixAt(nt++, dm.matrix); } }
    else if (nb < 50 && !theme.snow) { dm.position.set(x, y + 0.12, z); dm.rotation.set(0, 0, 0); dm.scale.setScalar(1); dm.updateMatrix(); bloom.setMatrixAt(nb, dm.matrix); bloom.setColorAt(nb++, C(flowerC[nb % flowerC.length])); }
    else nb = 50;
  }
  tuft.count = nt; bloom.count = nb; tuft.castShadow = true; scene.add(tuft); if (nb) scene.add(bloom);
  // 숲과 작은 마을: 섬 가장자리 언덕을 나무·집으로 촘촘히 채워요(한 번에 그리는 InstancedMesh)
  const groveC = (theme.grove || (theme.snow ? ['#4E8B6A', '#5E9A76', '#467E60'] : ['#6FA65A', '#8DBA5E', '#5B9150', '#A9C25E'])).map(C);
  const conifer = !!theme.snow || theme.groveShape === 'cone';
  const NT = 110, trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 0.9, 6), mat(0x7A5238), NT);
  const crown = new THREE.InstancedMesh(conifer ? new THREE.ConeGeometry(0.85, 2.1, 7) : new THREE.IcosahedronGeometry(0.9, 1), mat(0xFFFFFF, { flat: true }), NT);
  const cap = conifer && theme.snow ? new THREE.InstancedMesh(new THREE.ConeGeometry(0.5, 0.8, 7), mat(0xFFFFFF, { flat: true }), NT) : null;
  const vill = theme.village || (theme.snow ? { wall: ['#B9805A', '#C99A72', '#A8704E'], roof: ['#FFFFFF'] } : { wall: ['#F3E3C8', '#EAD2AE', '#F6EBD6'], roof: ['#C8553D', '#B0603F', '#8A5A3C'] });
  const NH = 16, hBody = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 1.1, 1.2), mat(0xFFFFFF), NH);
  const roofG = new THREE.CylinderGeometry(0.01, 1.15, 0.8, 4, 1); roofG.rotateY(Math.PI / 4); roofG.scale(1.05, 1, 0.85);
  const hRoof = new THREE.InstancedMesh(roofG, mat(0xFFFFFF, { flat: true }), NH);
  let ntr = 0, nh = 0;
  for (let tries = 0; tries < 2600 && (ntr < NT || nh < NH); tries++) {
    const a = rnd() * Math.PI * 2, r = 9.5 + rnd() * 5.8, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (!free(x, z) || (opts.port && Math.abs(x) < 4 && z > 8)) continue;
    const front = Math.abs(Math.atan2(x, z)) < 0.75;   // 카메라 쪽 앞자리는 낮은 집만(섬 안이 가리지 않게)
    const y = GY + hAt(x, z);
    busy.push([x, z, 1.05]);
    if (nh < NH && (front || rnd() < 0.12) && y < 1.4) {
      const ry = Math.atan2(-x, -z) + (rnd() - 0.5) * 0.6, s = 0.8 + rnd() * 0.4;
      dm.position.set(x, y + 0.55 * s, z); dm.rotation.set(0, ry, 0); dm.scale.setScalar(s); dm.updateMatrix(); hBody.setMatrixAt(nh, dm.matrix); hBody.setColorAt(nh, C(vill.wall[nh % vill.wall.length]));
      dm.position.set(x, y + 1.5 * s, z); dm.updateMatrix(); hRoof.setMatrixAt(nh, dm.matrix); hRoof.setColorAt(nh, C(vill.roof[nh % vill.roof.length])); nh++;
      busy.push([x, z, 1.6]); continue;
    }
    if (ntr >= NT || front) continue;
    const s = 0.75 + rnd() * 0.65;
    dm.rotation.set(0, rnd() * 3, 0); dm.scale.setScalar(s);
    dm.position.set(x, y + 0.45 * s, z); dm.updateMatrix(); trunk.setMatrixAt(ntr, dm.matrix);
    dm.position.set(x, y + (conifer ? 1.75 : 1.55) * s, z); dm.updateMatrix(); crown.setMatrixAt(ntr, dm.matrix);
    crown.setColorAt(ntr, groveC[Math.floor(rnd() * groveC.length)].clone().multiplyScalar(0.9 + rnd() * 0.2));
    if (cap) { dm.position.set(x, y + 2.45 * s, z); dm.updateMatrix(); cap.setMatrixAt(ntr, dm.matrix); }
    ntr++;
  }
  for (const m of [trunk, crown, cap, hBody, hRoof]) { if (!m) continue; m.count = m === hBody || m === hRoof ? nh : ntr; m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  // 먼 바다의 작은 섬들: 바다가 텅 비어 보이지 않게
  const farC = C(theme.snow ? '#E8EEF0' : P.ground).lerp(horizon, 0.35);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6 - 0.5) * 3.4 + (rnd() - 0.5) * 0.3, r = 85 + rnd() * 25, s = 4 + rnd() * 5;
    scene.add(M(new THREE.SphereGeometry(s, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(farC, { flat: true }), { x: Math.sin(a) * r, y: -0.6, z: Math.cos(a) * r, s: [1.5, 0.6 + rnd() * 0.4, 1], cast: false }));
  }
  for (let i = 0; i < 16; i++) {   // 바닷가 바위
    const a = (i / 16) * Math.PI * 2 + rnd() * 0.3; if (opts.port && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.4) continue;
    const R = edgeR(a) + 0.6 + rnd() * 1.2, s = 0.45 + rnd() * 0.7;
    scene.add(M(new THREE.DodecahedronGeometry(s, 0), mat(rock, { flat: true }), { x: Math.sin(a) * R, y: -0.3 + s * 0.3, z: Math.cos(a) * R, rx: rnd() * 3, ry: rnd() * 3, recv: true }));
  }
  let ship = null;
  if (opts.port) { const p = B.port({}); p.position.set(0, GY + hAt(0, 13), 13); world.add(p); ship = p.userData.ship; }

  // 장소 표지(둥근 기둥 + 위아래로 살짝 흔들리는 별)
  const spots = new Map();
  for (const s of opts.spots || []) {
    const g = G(); g.position.set(s.x, GY + hAt(s.x, s.z), s.z);
    g.add(M(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 24), mat(0xFFFFFF, { transparent: true, opacity: 0.75 }), { y: 0.05, cast: false, recv: true }));
    const star = M(new THREE.OctahedronGeometry(0.38), mat(s.color || 0xFFD34E, { emissive: s.color || 0xFFC34D, emissiveIntensity: 0.35 }), { y: 1.6 });
    g.add(star); g.userData.star = star; world.add(g); spots.set(s.id, g);
  }

  // 눈
  let snow = null, fallSpeed = 0.03;
  const fall = theme.snow ? { c: 0xFFFFFF, n: 600, size: 0.18, v: 0.03 } : theme.fall;   // 봄 꽃잎 · 가을 낙엽도 같은 방법으로
  if (fall) {
    fallSpeed = fall.v || 0.015;
    const n = fall.n || 260, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 50; pos[i * 3 + 1] = Math.random() * 25; pos[i * 3 + 2] = (Math.random() - 0.5) * 50; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: fall.c, size: fall.size || 0.22 })); scene.add(snow);
  }

  // 카메라: 천천히 둘러보고, 손가락·마우스로 돌릴 수 있어요
  let az = opts.az ?? 0.3, el = opts.el ?? 0.6, dist = opts.dist ?? 38, drag = null, auto = !opts.still;
  const look = new THREE.Vector3(0, 1.5, opts.lookZ ?? 2.5);
  let far = 1;   // 세로 화면(폰)은 조금 더 멀리서 봐요
  function place() { const d = dist * far; camera.position.set(look.x + Math.sin(az) * Math.cos(el) * d, look.y + Math.sin(el) * d, look.z + Math.cos(az) * Math.cos(el) * d); camera.lookAt(look); }
  renderer.domElement.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, az }; auto = false; });
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('pointermove', (e) => { if (drag) az = drag.az - (e.clientX - drag.x) * 0.006; });

  function size() { const w = box.clientWidth || innerWidth, h = box.clientHeight || innerHeight; renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; camera.aspect = w / h; camera.fov = w < h ? 54 : 40; far = w < h ? Math.min(1.9, 1 + (h / w - 1) * 0.65) : 1; if (w < h && !drag && opts.az == null) az = 0; el = w < h ? Math.max(opts.el ?? 0.6, 1.0) : (opts.el ?? 0.6); /* 폰은 섬을 정면에서 */
    if (opts.shift && w > 760) camera.setViewOffset(w, h, -w * opts.shift, 0, w, h); else if (opts.shift && w <= 760) camera.setViewOffset(w, h, 0, h * 0.2, w, h); else camera.clearViewOffset();   // 표지 글자 자리를 비워요
    camera.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(box); size();

  const hooks = []; let t0 = performance.now(), sailing = null, stopped = false;
  function frame(now) {
    if (stopped) return;
    const t = (now - t0) / 1000;
    if (auto) az += 0.0006;
    spots.forEach((g, i) => { g.userData.star.position.y = 1.6 + Math.sin(t * 2 + g.position.x) * 0.18; g.userData.star.rotation.y = t; });
    if (ship && !sailing) { ship.rotation.z = Math.sin(t * 1.3) * 0.03; ship.position.y = Math.sin(t * 1.1) * 0.08; }
    if (sailing) sailing(t);
    for (let i = 0; i < wp.count; i++) wp.setY(i, Math.sin(wx[i] * 0.42 + t * 1.3) * 0.13 + Math.sin(wz[i] * 0.37 - t * 0.9 + wx[i] * 0.2) * 0.1);
    wp.needsUpdate = true;
    foam.material.opacity = 0.35 + Math.sin(t * 1.6) * 0.15;
    clouds.rotation.y = az + Math.sin(t * 0.05) * 0.15;
    if (snow) { const a = snow.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - fallSpeed; if (y < 0) y = 25; a.setY(i, y); if (!theme.snow) a.setX(i, a.getX(i) + Math.sin(t + i) * 0.01); } a.needsUpdate = true; }
    place(); renderer.render(scene, camera);
    hooks.forEach((f) => f(t));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const v = new THREE.Vector3();
  return {
    // 맵 위 한 점 → 화면 위치(겹쳐 놓을 단추·캐릭터 자리)
    screen(x, y, z) { v.set(x, y, z).project(camera); const r = renderer.domElement.getBoundingClientRect(); return { x: (v.x + 1) / 2 * r.width, y: (1 - v.y) / 2 * r.height, back: v.z > 1 }; },
    spot(id) { const g = spots.get(id); return g ? this.screen(g.position.x, g.position.y + 2.45, g.position.z) : null; },
    onFrame(f) { hooks.push(f); },
    // 배 출발: 배가 앞으로 나가고 카메라가 따라가요
    sail() {
      return new Promise((done) => {
        if (!ship) return done();
        auto = false; const start = performance.now(), from = az;
        sailing = () => {
          const k = Math.min(1, (performance.now() - start) / 4200), e = k * k * (3 - 2 * k);
          ship.position.set(2.6 + e * 4, Math.sin(k * 20) * 0.06, 3.4 + e * 16); ship.rotation.y = -e * 0.5;
          az = from + (0 - from) * e; look.z = 2.5 + e * 12;
          if (k >= 1) { sailing = null; done(); }
        };
      });
    },
    still() { auto = false; },
    stop() { stopped = true; renderer.dispose(); },
    canvas: renderer.domElement,
  };
}
