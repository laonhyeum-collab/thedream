// 김밥집 그림: 요리하는 쪽에서 본 가게. 앞은 나무 조리대, 뒤는 손님과 시장 골목. 게임마다 조리대 위 물건만 바뀌어요
import { World, THREE, V, rbox, mat, mesh, paint, tag, clamp, ease } from './world.js';
import { board } from '../../../hub/3d/stage.js';
import { lathe } from '../../../hub/3d/boardgame.js';
import { kid, act } from '../../../hub/3d/kid.js';
const TOP = 2.6, FOOD = { 당근: 0xF08A2C, 햄: 0xF29A9A, 단무지: 0xF7CE3E, 우엉: 0x9A6238 }, RICE = 0xFFFDF5, NORI = 0x26382B;
const COAT = ['#E0573F', '#4E9A57', '#F2B33D', '#E98BA0', '#D9782F', '#3E8F7A'];
const NORITEX = () => { const t = paint(256, 256, (c) => { c.fillStyle = '#2B4031'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { c.fillStyle = i % 2 ? 'rgba(90,125,90,.22)' : 'rgba(10,25,15,.25)'; c.fillRect((i * 73) % 256, (i * 149) % 256, 14, 2); } }); return t; };
/** 김밥 단면 */
const FACE = () => paint(256, 256, (c) => { c.fillStyle = '#26382B'; c.fillRect(0, 0, 256, 256); const o = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }; o(128, 128, 116, '#FFFDF5'); for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 58 + ((i * 37) % 52); c.fillStyle = 'rgba(205,190,160,.35)'; c.beginPath(); c.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 8, 4, a, 0, 7); c.fill(); } o(102, 100, 26, '#F08A2C'); o(156, 100, 26, '#F7CE3E'); o(128, 128, 14, '#9A6238'); o(98, 154, 25, '#4E9A57'); o(156, 156, 28, '#F29A9A'); });

export class ShopView extends World {
  constructor(canvas, look = { top: '#BFE3EC', bottom: '#FFF1D2', ground: 0xE9D6B0, near: 24, seed: 5, free: (x, z) => z < -16 }) {
    super(canvas, look); const S = this.st.S; this.pitch = 0.42; this.sway = false;
    this.work = new THREE.Group(); this.work.position.y = TOP; S.add(this.work); this.guests = []; this.nori = mat(0xffffff, { map: NORITEX(), roughness: 0.75 }); this.face = new THREE.MeshStandardMaterial({ map: FACE(), roughness: 0.7 }); this.rice = mat(RICE, { roughness: 0.9 }); this.food = Object.fromEntries(Object.entries(FOOD).map(([k, c]) => [k, mat(c, { roughness: 0.5 })])); this.wood = mat(0xC98F55, { roughness: 0.6 }); this.scene();
  }
  /** 가게와 바깥 풍경. 다른 가게는 이것만 바꿔요 */
  scene() { const S = this.st.S;
    // 조리대
    S.add(mesh(rbox(30, 0.5, 6.4, 0.14), mat(0xD9A466, { roughness: 0.5 }), 0, TOP - 0.25, 1.2), mesh(new THREE.BoxGeometry(29, TOP, 5.6), mat(0xB4512F, { roughness: 0.8 }), 0, TOP / 2 - 0.3, 1.2));
    // 골목 가게들
    [[-15.5, '떡집', 0xE98BA0], [-7.8, '채소', 0x4E9A57], [0, '시장 골목', 0xE0573F], [7.8, '문방구', 0xF2B33D], [15.5, '꽃집', 0xD9782F]].forEach(([x, name, c], i) => { const g = new THREE.Group(); g.add(mesh(rbox(7.2, 7, 3, 0.15), mat([0xFFF0D6, 0xF7E3C4, 0xFFE9CC][i % 3]), 0, 3.4, -1.4)); for (let k = 0; k < 8; k++) { const a = mesh(rbox(0.92, 0.14, 2, 0.05), mat(k % 2 ? 0xFFF8EC : c), (k - 3.5) * 0.92, 4.7, 0.7); a.rotation.x = 0.4; g.add(a); } const s = board(name, { w: 3.6, h: 0.95, bg: '#FFF8EC', edge: c }); s.position.set(0, 6, 0.25); g.add(s, mesh(rbox(6, 2.2, 0.3, 0.08), mat(0xD8A878), 0, 1.3, 0.2)); g.position.set(x, 0, -13); S.add(g); });
    // 처마와 등불(손님 한 명마다 하나씩 켜져요)
    this.eave = new THREE.Group(); this.eave.position.set(0, 10.4, -2.2); S.add(this.eave); this.eave.add(mesh(rbox(26, 0.35, 0.5, 0.1), mat(0x9A5F38)));
    const off = mat(0xEFE0C6, { roughness: 0.8 }), cap = mat(0x7A3A20); this.lamps = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(), b = mesh(new THREE.SphereGeometry(0.44, 22, 16), off.clone()); b.scale.y = 1.12; g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), cap, 0, -0.35, 0), b, mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 14), cap, 0, -0.52, 0), mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 14), cap, 0, -1.5, 0)); b.position.y = -1; this.eave.add(g); return { g, b: b.material, o: b }; });
  }
  get tall() { return this.st.cam.aspect < 1.1; }
  frame() { return this.kind === 'clock' || this.kind === 'cut' ? [[-4, TOP + 0.1, 3.6], [4, TOP + 0.1, 3.6], [this.tall ? 0 : -7, 7, -1], [this.tall ? 0 : 7, 7, -1], [0, this.tall ? (this.kind === 'cut' ? 12.5 : 13.8) : 9.1, -2]] : [[-4.8, TOP, this.kind === 'market' ? 4.5 : 3.9], [4.8, TOP, this.kind === 'market' ? 4.5 : 3.9], [-4.8, 8.3, -2], [4.8, 8.3, -2]]; }
  start(kind, total) { this.kind = kind; this.total = total; this.fx.stop(); this.tw = []; this.cur = null; this.guests.forEach((g) => this.st.S.remove(g.o)); this.guests = []; this.n = 0; this.pitch = kind === 'clock' || kind === 'cut' ? 0.24 : kind === 'share' ? 0.62 : 0.5; this.lamps.forEach((l, i) => { l.g.visible = i < total; l.g.position.x = (i - (total - 1) / 2) * 1.02; l.g.scale.setScalar(0.72); this.lampOff(l); }); for (let i = 0; i < 3; i++) this.arrive(); }
  /** 손님: 맨 앞은 가운데, 뒤에 둘이 기다려요 */
  spot(i) { const up = this.kind === 'clock' || this.kind === 'cut'; if (up && !this.tall) return V([-6, 6.1, 7.6][i], 0, [-2.6, -3.6, -5.6][i]); return V([0, 2.8, -2.8][i], up && !i ? (this.kind === 'cut' ? 5 : 6.4) : !i && this.kind === 'market' ? 0.9 : 0, [-3, -4.6, -5.6][i]); }
  arrive() { const i = this.n++, o = kid(i % 8, COAT[i % 6]); o.scale.setScalar(2.1); const p = V(12 + this.guests.length * 1.5, 0, -5); o.position.copy(p); this.st.S.add(o); this.guests.push({ o, how: 'idle', until: 0, i }); }
  leave() { const g = this.guests.shift(); g.how = 'walk'; g.until = 1e9; g.away = true; const p = g.o.position.clone(); this.tween(1.3, (v) => { g.o.position.x = p.x - 13 * v; g.o.position.z = p.z - 1.5 * Math.min(1, v * 3); g.o.rotation.y = -1.3; }, () => this.st.S.remove(g.o)); (this.gone ||= []).push(g); this.arrive(); }
  mood(i, how, sec = 2) { if (i) return; for (const g of how === 'cheer' && sec > 4 ? this.guests : this.guests.slice(0, 1)) { g.how = how; g.until = this.t + sec; } }
  lamp(i) { const l = this.lamps[i]; if (!l) return; this.lampOn(l); const p = l.g.position.clone().add(this.eave.position); this.fx.ring(p.x, p.y - 0.72, p.z + 0.6, 1.4, 0xFFB52E, { stand: true }); this.fx.burst(p.x, p.y - 0.72, p.z + 0.6, { n: 12, colors: [0xFFD23D, 0xF08A2C], power: 2, up: 2 }); }
  lampOff(l) { l.b.color.set(0xEFE0C6); l.b.emissive.set(0); }
  lampOn(l) { l.b.color.set(0xFFD25A); l.b.emissive.set(0xF08A2C); l.b.emissiveIntensity = 0.55; }
  clean() { this.work.clear(); this.hit = []; this.spin = null; this.part = {}; }
  /** 말풍선 위치(화면 픽셀)는 판에서 보여 주니 여기선 기쁨 표시만 */
  live(dt, t) {
    const up = this.kind === 'clock' || this.kind === 'cut', T = this.tall; this.eave.position.set(0, up ? (T ? (this.kind === 'cut' ? 13.9 : 15.4) : 10) : 9.2, up && T ? -4.8 : -2.2);   // 세로 화면에서는 손님이 시계·도마 위로 얼굴을 내밀어요
    this.guests.forEach((g, i) => { if (t > g.until) g.how = 'idle'; const to = this.spot(Math.min(i, 2)), p = g.o.position, far = Math.hypot(to.x - p.x, to.z - p.z); if (far > 0.06) { const v = Math.min(far, 9 * dt); p.x += ((to.x - p.x) / far) * v; p.z += ((to.z - p.z) / far) * v; g.o.rotation.y = to.x < p.x ? -1.2 : 1.2; act(g.o, t, 'walk'); } else { g.o.rotation.y = -p.x * 0.05; act(g.o, t, g.how); } g.o.userData.y = to.y; g.o.userData.head.rotation.x -= this.pitch > 0.4 ? 0.2 : 0.08; }); for (const g of this.gone || []) act(g.o, t, 'walk');
    for (const m of this.part?.hop || []) m.position.y = m.userData.y + (this.fx.calm ? 0.2 : 0.28 + Math.sin(t * 4 + m.position.x) * 0.1);
  }
  pop(o, wait = 0) { const s = o.scale.clone(); o.scale.multiplyScalar(0.001); this.tween(0.35, (v) => { const k = Math.max(0.001, 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2); o.scale.copy(s).multiplyScalar(k); }, null, wait); return o; }
  /** from 에서 to 로 포물선 */
  fly(o, to, dur = 0.45, wait = 0, high = 1.6, done) { let p; this.tween(dur, (v) => { p ||= o.position.clone(); const k = ease(v); o.position.lerpVectors(p, to, k); o.position.y += Math.sin(Math.PI * k) * high; }, done, wait); }
  sparkle(x = 0, y = 1, z = 1) { const up = this.kind === 'clock' || this.kind === 'cut'; if (up) { y = 3; z = 2; } this.fx.ring(x, TOP + y, z, 4, 0xFFB52E, { life: 0.6, stand: up }); this.fx.burst(x, TOP + y + 0.4, z, { n: 46, colors: [0xFFD23D, 0xE0573F, 0x4E9A57, 0xffffff], power: 4.5, up: 5.5, size: 0.17, life: 1 }); }
  /** 누른 물건의 번호 */
  pick(px, py) { this.aimRay(px, py); const h = this.ray.intersectObjects(this.hit, true)[0]; let o = h?.object; while (o && o.userData.k === undefined) o = o.parent; return o ? { k: o.userData.k, p: h.point } : null; }
  sign(o, text, y, z, on, size = 0.8) { if (o.userData.sign) o.remove(o.userData.sign); const s = tag(text, on ? '#FFD23D' : '#FFFBF2', '#4A2418', size); s.position.set(0, y, z); s.material.depthTest = false; s.renderOrder = 6; o.add(s); o.userData.sign = s; return s; }
  dish(w = 2, h = 0.3) { return lathe([[0, 0], [w * 0.6, 0], [w, h], [w * 0.97, h + 0.05], [w * 0.55, 0.1], [0, 0.08]], mat(0xFFFBF2, { roughness: 0.3 })); }

  /* ── 재료 장보기 ── */
  market(o) {
    this.clean(); const kinds = ['당근', '오이', '달걀', '단무지', '햄', '시금치'], C = { 당근: 0xF08A2C, 오이: 0x6BAF4A, 달걀: 0xF6DDB8, 단무지: 0xF7CE3E, 햄: 0xF29A9A, 시금치: 0x3E8F4A };
    o.items.forEach((v, i) => { const g = new THREE.Group(), c = i % 3, r = Math.floor(i / 3), m = mat(C[kinds[i]], { roughness: 0.45 }); g.position.set((c - 1) * 3.1, r ? 0 : 1, r ? 2.1 : -0.9); g.userData.y0 = g.position.y; g.userData.k = i; g.add(lathe([[0, 0], [0.95, 0], [1.25, 0.5], [1.2, 0.52], [0.9, 0.1], [0, 0.1]], this.wood));
      if (kinds[i] === '달걀') for (let k = 0; k < 5; k++) { const e = mesh(new THREE.SphereGeometry(0.34, 18, 14), m, Math.cos(k * 1.257) * 0.5, 0.5, Math.sin(k * 1.257) * 0.5); e.scale.y = 1.25; g.add(e); } else if (kinds[i] === '시금치') for (let k = 0; k < 9; k++) { const e = mesh(new THREE.SphereGeometry(0.4, 12, 10), m, Math.cos(k * 2.4) * 0.5, 0.55 + (k % 3) * 0.16, Math.sin(k * 2.4) * 0.45); e.scale.set(0.8, 1.1, 0.35); e.rotation.set(0.5, k, 0.4); g.add(e); } else for (let k = 0; k < 5; k++) { const e = mesh(kinds[i] === '당근' ? new THREE.ConeGeometry(0.25, 1.7, 14) : new THREE.CapsuleGeometry(0.2, 1.1, 6, 12), m, (k % 3 - 1) * 0.42 + (k > 2 ? 0.2 : 0), 0.45 + (k > 2 ? 0.34 : 0), 0); e.rotation.set(Math.PI / 2, 0, 0); g.add(e); }
      this.work.add(g); this.sign(g, `${v}원`, 0.02, 1.3, false, 0.86); this.hit.push(g); this.pop(g, i * 0.05); }); this.work.add(mesh(rbox(9.6, 1, 2.6, 0.1), this.wood, 0, 0.5, -0.7)); this.part.hop = [];
  }
  chosen(o, list) { this.hit.forEach((g, i) => { g.userData.y = g.userData.y0; if (!list.includes(i)) g.position.y = g.userData.y0; this.sign(g, `${o.items[i]}원`, 0.02, 1.3, list.includes(i), 0.86); }); this.part.hop = list.map((i) => this.hit[i]); }

  /* ── 김 자르기: 세워 둔 도마 위의 김 ── */
  cut(o) {
    this.clean(); const u = (this.u = 0.92), g = (this.sheet = new THREE.Group()), w = (o.W - 1) * u, h = (o.H - 1) * u; g.position.set(0, h / 2 + 1, 1.2); g.rotation.x = -0.2; this.work.add(g);
    g.add(mesh(rbox(w + 1.9, h + 1.7, 0.3, 0.3), this.wood, 0, 0, -0.35), mesh(rbox(w + 1.1, h + 1.0, 0.1, 0.08), this.nori, 0, 0, -0.12)); this.dots = [];
    for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) { const d = mesh(new THREE.SphereGeometry(0.09, 12, 10), mat(0xF7E7C2), ...this.dotAt(o, [x, y]), 0); d.castShadow = false; g.add(d); this.dots.push(d); }
    o.given.forEach((p) => g.add(this.pop(mesh(new THREE.SphereGeometry(0.21, 20, 14), mat(0xE8452F, { roughness: 0.3 }), ...this.dotAt(o, p), 0.05), 0.2))); this.lines = new THREE.Group(); this.mine = new THREE.Group(); g.add(this.lines, this.mine); this.outline(o, [], false);
  }
  dotAt(o, [x, y]) { return [(x - (o.W - 1) / 2) * this.u, ((o.H - 1) / 2 - y) * this.u]; }
  gridAt(o, px, py) { this.aimRay(px, py); this.sheet.updateMatrixWorld(); const n = V(0, 0, 1).transformDirection(this.sheet.matrixWorld), p = this.ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, this.sheet.getWorldPosition(V(0, 0, 0))), V(0, 0, 0)); if (!p) return null; this.sheet.worldToLocal(p); const x = Math.round(p.x / this.u + (o.W - 1) / 2), y = Math.round((o.H - 1) / 2 - p.y / this.u); return x < 0 || y < 0 || x >= o.W || y >= o.H ? null : [x, y]; }
  bar(a, b, c, r = 0.05, z = 0.06) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = mesh(new THREE.CylinderGeometry(r, r, L, 10), mat(c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; m.castShadow = false; return m; }
  /** 찍은 점과 이어진 선. res 가 있으면 직각 표시 */
  outline(o, pts, R = null, k = []) {
    this.lines.clear(); this.mine.clear(); pts.forEach((p) => this.mine.add(mesh(new THREE.SphereGeometry(0.21, 20, 14), mat(0xFFC629, { roughness: 0.3 }), ...this.dotAt(o, p), 0.05)));
    if (!R) { for (let i = 0; i < o.given.length - 1; i++) { const a = o.given[i], b = o.given[i + 1]; if (a[0] === b[0] || a[1] === b[1]) this.lines.add(this.bar(this.dotAt(o, a), this.dotAt(o, b), 0xFFFBF2)); } return; }
    const Q = R.map((p) => this.dotAt(o, p)); Q.forEach((a, i) => this.lines.add(this.bar(a, Q[(i + 1) % Q.length], 0xFFC629, 0.075)));
    for (const i of k) { const q = Q[i], v = [Q[(i + Q.length - 1) % Q.length], Q[(i + 1) % Q.length]].map((p) => { const L = Math.hypot(p[0] - q[0], p[1] - q[1]); return [((p[0] - q[0]) / L) * 0.34, ((p[1] - q[1]) / L) * 0.34]; }), a = [q[0] + v[0][0], q[1] + v[0][1]], b = [q[0] + v[1][0], q[1] + v[1][1]], m = [a[0] + v[1][0], a[1] + v[1][1]]; this.lines.add(this.bar(a, m, 0xFF7A5C, 0.05, 0.1), this.bar(b, m, 0xFF7A5C, 0.05, 0.1)); }
  }
  /** 잘린 조각이 앞으로 톡 나와요 */
  cutOut(o, R, done) { const s = new THREE.Shape(); R.map((p) => this.dotAt(o, p)).forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }), mat(0x4E7A4E, { roughness: 0.6 }), 0, 0, 0.02); this.sheet.add(m); this.tween(0.8, (v) => { m.position.z = 0.02 + Math.sin(v * Math.PI * 0.5) * 1.1; m.rotation.z = Math.sin(v * Math.PI * 2) * 0.03; this.mine.visible = false; }, done); }

  /* ── 재료 나누기 ── */
  sheetAt(i, n) { const per = n > 4 ? Math.ceil(n / 2) : n, r = Math.floor(i / per), k = Math.min(per, n - r * per); return V(((i % per) - (k - 1) / 2) * (per > 4 ? 2.1 : 2.3), 0.03, (n > 4 ? (r ? 1.05 : -0.85) : -0.1)); }
  mats(n) { this.part.mats?.forEach((g) => this.work.remove(g)); this.part.mats = Array.from({ length: n }, (_, i) => { const g = new THREE.Group(); g.position.copy(this.sheetAt(i, n)); g.add(mesh(rbox(1.95, 0.06, 1.7, 0.02), this.nori), mesh(rbox(1.7, 0.1, 1.35, 0.03), this.rice, 0, 0.07, 0.02)); this.work.add(this.pop(g, i * 0.04)); return g; }); }
  trayAt(i, n) { const per = n > 24 ? 16 : 12, r = Math.floor(i / per), k = Math.min(per, n - r * per), gap = per > 12 ? 0.55 : 0.7; return V(((i % per) - (k - 1) / 2) * gap, 0.2, 2.45 + r * 0.62); }
  share(o) { this.clean(); this.part.n = o.n; const tr = mesh(rbox(9.6, 0.16, 2.1, 0.06), this.wood, 0, 0.02, 3); this.work.add(tr); if (o.ask === 'each') this.mats(o.by); const G = new THREE.CapsuleGeometry(0.15, 0.34, 6, 12); this.part.food = Array.from({ length: o.n }, (_, i) => { const m = mesh(G, this.food[o.food], ...this.trayAt(i, o.n)); m.rotation.x = Math.PI / 2; this.work.add(this.pop(m, 0.15 + i * 0.012)); return m; }); }
  /** 한 줄에 each 개씩 rows 줄에 옮겨 담기. 돌려 담는 순서대로 날아가요 */
  deal(o, { each, rows, ok }, done) {
    if (o.ask === 'rows') this.mats(rows); const F = this.part.food, use = Math.min(F.length, each * rows), M = this.part.mats, gap = Math.min(0.06, 1.6 / use); let last = 0;
    for (let i = 0; i < use; i++) { const r = o.ask === 'each' ? i % rows : Math.floor(i / each), k = o.ask === 'each' ? Math.floor(i / rows) : i % each, per = Math.min(3, each), to = M[r].position.clone().add(V((k % 3 - (per - 1) / 2) * 0.5, 0.26, each > 3 ? (Math.floor(k / 3) - 0.5) * 0.6 : 0)); this.fly(F[i], to, 0.4, (last = 0.2 + i * gap)); }
    this.tween(0.1, () => {}, () => { if (!ok) return done(); M.forEach((g, r) => { F.filter((_, i) => (o.ask === 'each' ? i % rows : Math.floor(i / each)) === r).forEach((f) => { this.work.remove(f); }); g.children.forEach((c) => { c.visible = false; }); const k = this.roll(1.75, 0.42); k.position.y = 0.4; g.add(this.pop(k, r * 0.07)); }); this.tween(0.6, () => {}, done); }, last + 0.6);
  }
  /** 식판으로 되돌리기 */
  undo(o) { this.part.food.forEach((f, i) => this.fly(f, this.trayAt(i, o.n), 0.35, 0, 0.8)); if (o.ask === 'rows') { this.part.mats?.forEach((g) => this.work.remove(g)); this.part.mats = null; } }
  /** x 쪽으로 누운 김밥 한 줄 */
  roll(L, r) { const m = mesh(new THREE.CylinderGeometry(r, r, L, 36), [this.nori, this.face, this.face]); m.rotation.z = Math.PI / 2; const g = new THREE.Group(); g.add(m); return g; }

  /* ── 단체 주문 ── */
  carton(size, s = 1) { const g = new THREE.Group(), t = paint(256, 200, (c) => { c.fillStyle = '#F6C07A'; c.fillRect(0, 0, 256, 200); c.fillStyle = '#E0573F'; c.fillRect(0, 0, 256, 26); c.fillRect(0, 174, 256, 26); c.fillStyle = '#4A2418'; c.font = '112px Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(size), 128, 106); }); const side = mat(0xF0B469), f = new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }); g.add(mesh(new THREE.BoxGeometry(1.9, 1.15, 1.3), [side, side, side, side, f, side], 0, 0.58, 0)); for (let i = 0; i < 4; i++) { const r = this.roll(1.5, 0.16); r.position.set(0, 1.18, (i - 1.5) * 0.3); g.add(r); } g.scale.setScalar(s); return g; }
  box(o) { this.clean(); o.sizes.forEach((v, i) => { const g = new THREE.Group(); g.add(this.carton(v, 1.25)); g.position.set((i - 1) * 3.2, 0, 2.6); g.userData.k = i; this.work.add(this.pop(g, i * 0.08)); this.hit.push(g); }); this.part.pile = new THREE.Group(); this.work.add(this.part.pile); this.part.hop = []; }
  chooseBox(i) { this.hit.forEach((g) => { g.userData.y = 0; g.position.y = 0; }); this.part.hop = i < 0 ? [] : [this.hit[i]]; }
  pile(size, n, step, done) { const P = this.part.pile; P.clear(); P.position.z = 1.9; this.hit.forEach((g) => { g.visible = false; }); const per = n > 5 ? Math.ceil(n / 2) : n; for (let i = 0; i < n; i++) { const g = this.carton(size, per > 4 ? 0.88 : 1), r = Math.floor(i / per), k = Math.min(per, n - r * per), to = V(((i % per) - (k - 1) / 2) * (per > 4 ? 1.8 : 2.1), r * 1.1, -0.35); g.position.copy(to).add(V(0, 5, 0)); g.visible = false; P.add(g); let on = false; this.tween(0.35, (v) => { if (!on) { on = true; g.visible = true; } g.position.y = to.y + 5 * (1 - v * v); }, () => { this.fx.burst(to.x, TOP + to.y + 0.2, to.z + 0.7, { n: 6, power: 2, up: 1.5, size: 0.1 }); step((i + 1) * size); }, 0.15 + i * 0.38); } this.tween(0.3, () => {}, done, 0.7 + n * 0.38); }
  unpile() { this.part.pile.clear(); this.hit.forEach((g) => { g.visible = true; }); }

  /* ── 배달 시계 ── */
  clock(o) {
    this.clean(); const g = (this.dial = new THREE.Group()); g.position.set(0, 3.05, 0.6); g.rotation.x = -0.12; this.work.add(g); const R = 2.75, f = paint(768, 768, (c) => { c.fillStyle = '#FFFDF6'; c.beginPath(); c.arc(384, 384, 384, 0, 7); c.fill(); c.translate(384, 384); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, l = i % 5 ? 14 : 30; c.strokeStyle = '#6B4A35'; c.lineWidth = i % 5 ? 4 : 9; c.beginPath(); c.moveTo(Math.sin(a) * 370, -Math.cos(a) * 370); c.lineTo(Math.sin(a) * (370 - l), -Math.cos(a) * (370 - l)); c.stroke(); } c.fillStyle = '#4A2418'; c.font = '84px Jua, sans-serif'; for (let i = 1; i < 13; i++) { const a = (i * Math.PI) / 6; c.fillText(String(i), Math.sin(a) * 285, -Math.cos(a) * 285 + 6); } });
    const rim = mesh(new THREE.TorusGeometry(R + 0.1, 0.26, 16, 64), mat(0xE0573F, { roughness: 0.35 })), pl = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshBasicMaterial({ map: f })); g.add(mesh(new THREE.CylinderGeometry(R + 0.1, R + 0.1, 0.3, 48).rotateX(Math.PI / 2), mat(0xB93A2A), 0, 0, -0.2), rim, pl); for (const x of [-1.5, 1.5]) { const l = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.9, 12), this.wood, x, -R - 0.15, -0.1); l.rotation.z = x * 0.12; g.add(l); }
    const hand = (L, w, c, z) => { const h = new THREE.Group(), m = mesh(rbox(w, L, 0.1, w * 0.45), typeof c === 'number' ? mat(c) : c, 0, L / 2 - 0.2, z); h.add(m); g.add(h); return h; }, pale = new THREE.MeshBasicMaterial({ color: 0xF2B98A, transparent: true, opacity: 0.75 });
    this.ghost = [hand(1.35, 0.26, pale, 0.05), hand(2.15, 0.17, pale, 0.05)]; this.hands = [hand(1.35, 0.26, 0x4A2418, 0.12), hand(2.15, 0.17, 0xE0573F, 0.2)]; g.add(mesh(new THREE.SphereGeometry(0.2, 18, 12), mat(0xF2B33D), 0, 0, 0.26)); this.setHands(this.ghost, o.from); this.setHands(this.hands, o.from);
    const b = (this.bike = new THREE.Group()), red = mat(0xE0573F, { roughness: 0.35 }), dark = mat(0x4A3426); for (const x of [-0.6, 0.6]) { const w = mesh(new THREE.TorusGeometry(0.26, 0.11, 10, 24), dark, x, 0.36, 0); b.add(w); } b.add(mesh(rbox(1.3, 0.24, 0.42, 0.1), red, 0, 0.55, 0), mesh(rbox(0.2, 0.9, 0.4, 0.08), red, 0.62, 0.95, 0), mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8).rotateX(Math.PI / 2), dark, 0.62, 1.4, 0), mesh(rbox(0.75, 0.65, 0.65, 0.08), mat(0xFFFBF2), -0.42, 1.05, 0), mesh(rbox(0.77, 0.16, 0.67, 0.05), mat(0x4E9A57), -0.42, 1.12, 0)); b.position.set((this.bikeX = this.tall ? -2.8 : -3.4), 0, 3.3); this.work.add(b);
  }
  setHands([h, m], v) { h.rotation.z = (-v * Math.PI) / 360; m.rotation.z = (-v * Math.PI) / 30; }
  /** 시계 가운데에서 본 각도(12시부터 시계 방향, 분으로) */
  dialAt(px, py) { this.dial.updateMatrixWorld(); const c = this.dial.getWorldPosition(V(0, 0, 0)), [x, y] = this.at(c.x, c.y, c.z), r = this.st.canvas.getBoundingClientRect(), dx = px - r.left - x, dy = py - r.top - y; return { m: ((Math.atan2(dx, -dy) / Math.PI) * 30 + 60) % 60, far: Math.hypot(dx, dy) }; }
  ride(from, to, done) { const b = this.bike; this.tween(1.7, (v) => { const k = ease(v); this.setHands(this.hands, from + (to - from) * k); b.position.x = this.bikeX + 9.5 * k; b.position.y = this.fx.calm ? 0 : Math.abs(Math.sin(v * 22)) * 0.09; if (Math.random() < 0.3) this.fx.burst(b.position.x - 0.9, TOP + 0.3, 3.3, { n: 2, colors: [0xFFF3D8, 0xF2C98A], power: 1, up: 0.8, size: 0.12, life: 0.4 }); }, done); }

  /* ── 김밥 썰기 ── */
  slice(o) { this.clean(); this.work.add(mesh(rbox(9.4, 0.22, 2.4, 0.1), this.wood, 0, 0.1, -0.3)); const d = this.dish(1, 0.12); d.scale.set(4.3, 1, 1.35); d.position.set(0, 0.02, 2.9); this.work.add(d); this.part.cuts = null; }
  /** n 조각으로 똑같이 썰기. on: 담은 조각 번호들 */
  slices(n, on, fresh) {
    const L = 8, gap = 0.16, w = (L - gap * (n - 1)) / n;
    if (fresh || !this.part.cuts || this.part.cuts.length !== n) { this.part.cuts?.forEach((g) => this.work.remove(g)); this.hit = this.part.cuts = Array.from({ length: n }, (_, i) => { const g = this.roll(w, 0.82); g.userData.k = i; g.position.set((i - (n - 1) / 2) * (w + gap), 1.03, -0.3); this.work.add(g); return g; }); this.fx.burst(0, TOP + 1.6, 0.3, { n: 8, power: 5, up: 1.5, size: 0.1 }); }
    const T = on.length, s = Math.min(1, 7.6 / Math.max(1, T * 1.55)); this.part.cuts.forEach((g, i) => { const k = on.indexOf(i), inP = k >= 0, to = inP ? V((k - (T - 1) / 2) * 1.62 * s, 0.35 + 0.6 * s, 2.7) : V((i - (n - 1) / 2) * (w + gap), 1.03, -0.3), key = to.toArray().join(); if (g.userData.to === key) return; g.userData.to = key; const a = g.rotation.y, b = inP ? -Math.PI / 2 + 0.0001 : 0, s0 = g.scale.clone(), s1 = inP ? V(Math.min(1, 0.55 / w), s * 0.86, s * 0.86) : V(1, 1, 1); this.fly(g, to, 0.4, 0, 1.2); this.tween(0.4, (v) => { g.rotation.y = a + (b - a) * v; g.scale.lerpVectors(s0, s1, v); }); });
  }
}
