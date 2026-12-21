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
const B = {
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
    g.add(M(new THREE.ConeGeometry(4, 5, 7), mat(0x8DBF84, { flat: true }), { y: 2.5, recv: true }));
    if (o.snowcap) g.add(M(new THREE.ConeGeometry(1.7, 2.1, 7), mat(0xFFFFFF, { flat: true }), { y: 3.98 }));
    return g;
  },
  cabin(o) {
    const g = G();
    g.add(M(new THREE.BoxGeometry(3, 1.8, 2.4), mat(0xB9805A), { y: 0.9 }));
    const r = M(new THREE.CylinderGeometry(0.01, 2.2, 1.6, 4, 1), mat(0xFFFFFF, { flat: true }), { y: 2.6, ry: Math.PI / 4, s: [1.15, 1, 0.9] }); g.add(r);
    g.add(M(new THREE.BoxGeometry(0.7, 1.1, 0.05), mat(0x7A4A32), { y: 0.55, z: 1.22 }));
    g.add(M(new THREE.BoxGeometry(0.6, 0.5, 0.05), mat(0xFFD978, { emissive: 0xFFC34D, emissiveIntensity: 0.5 }), { x: 0.9, y: 1.1, z: 1.22 }));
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
  box.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(P.sky);
  scene.fog = new THREE.Fog(P.sky, 38, 75);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);

  scene.add(new THREE.HemisphereLight(0xFFF6E8, 0x8FA88A, 1.6));
  const sun = new THREE.DirectionalLight(0xFFF1DA, 2.1);
  sun.position.set(-12, 22, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, far: 70 });
  scene.add(sun);

  // 바다 + 동그란 섬 + 길
  scene.add(M(new THREE.CircleGeometry(90, 48), mat(theme.snow ? 0x9CC9D6 : 0x8CCBD8), { y: -0.35, rx: -Math.PI / 2, recv: true, cast: false }));
  scene.add(M(new THREE.CylinderGeometry(17, 17.8, 0.9, 48), mat(P.path), { y: -0.45, recv: true, cast: false }));
  scene.add(M(new THREE.CylinderGeometry(16.4, 16.6, 0.3, 48), mat(P.ground), { y: 0.0, recv: true, cast: false }));
  const road = M(new THREE.PlaneGeometry(2.6, 26), mat(P.path), { y: 0.16, rx: -Math.PI / 2, recv: true, cast: false }); scene.add(road);

  const world = G(); scene.add(world);
  for (const it of theme.build || []) {
    const make = B[it.kind]; if (!make) continue;
    const o = make(it); o.position.set(it.x || 0, 0.15, it.z || 0); o.rotation.y = it.ry || 0;
    if (it.s) o.scale.setScalar(it.s);
    world.add(o);
  }
  let ship = null;
  if (opts.port) { const p = B.port({}); p.position.set(0, 0.15, 13); world.add(p); ship = p.userData.ship; }

  // 장소 표지(둥근 기둥 + 위아래로 살짝 흔들리는 별)
  const spots = new Map();
  for (const s of opts.spots || []) {
    const g = G(); g.position.set(s.x, 0.15, s.z);
    g.add(M(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 24), mat(0xFFFFFF, { transparent: true, opacity: 0.75 }), { y: 0.05, cast: false, recv: true }));
    const star = M(new THREE.OctahedronGeometry(0.38), mat(s.color || 0xFFD34E, { emissive: s.color || 0xFFC34D, emissiveIntensity: 0.35 }), { y: 1.6 });
    g.add(star); g.userData.star = star; world.add(g); spots.set(s.id, g);
  }

  // 눈
  let snow = null;
  if (theme.snow) {
    const n = 600, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 50; pos[i * 3 + 1] = Math.random() * 25; pos[i * 3 + 2] = (Math.random() - 0.5) * 50; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xFFFFFF, size: 0.18 })); scene.add(snow);
  }

  // 카메라: 천천히 둘러보고, 손가락·마우스로 돌릴 수 있어요
  let az = opts.az ?? 0.3, el = opts.el ?? 0.7, dist = opts.dist ?? 44, drag = null, auto = !opts.still;
  const look = new THREE.Vector3(0, 1.5, opts.lookZ ?? 2.5);
  function place() { camera.position.set(look.x + Math.sin(az) * Math.cos(el) * dist, look.y + Math.sin(el) * dist, look.z + Math.cos(az) * Math.cos(el) * dist); camera.lookAt(look); }
  renderer.domElement.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, az }; auto = false; });
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('pointermove', (e) => { if (drag) az = drag.az - (e.clientX - drag.x) * 0.006; });

  function size() { const w = box.clientWidth || innerWidth, h = box.clientHeight || innerHeight; renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; camera.aspect = w / h; camera.fov = w < h ? 52 : 38; camera.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(box); size();

  const hooks = []; let t0 = performance.now(), sailing = null, stopped = false;
  function frame(now) {
    if (stopped) return;
    const t = (now - t0) / 1000;
    if (auto) az += 0.0006;
    spots.forEach((g, i) => { g.userData.star.position.y = 1.6 + Math.sin(t * 2 + g.position.x) * 0.18; g.userData.star.rotation.y = t; });
    if (ship && !sailing) { ship.rotation.z = Math.sin(t * 1.3) * 0.03; ship.position.y = Math.sin(t * 1.1) * 0.08; }
    if (sailing) sailing(t);
    if (snow) { const a = snow.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - 0.03; if (y < 0) y = 25; a.setY(i, y); } a.needsUpdate = true; }
    place(); renderer.render(scene, camera);
    hooks.forEach((f) => f(t));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const v = new THREE.Vector3();
  return {
    // 맵 위 한 점 → 화면 위치(겹쳐 놓을 단추·캐릭터 자리)
    screen(x, y, z) { v.set(x, y, z).project(camera); const r = renderer.domElement.getBoundingClientRect(); return { x: (v.x + 1) / 2 * r.width, y: (1 - v.y) / 2 * r.height, back: v.z > 1 }; },
    spot(id) { const g = spots.get(id); return g ? this.screen(g.position.x, 2.6, g.position.z) : null; },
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
