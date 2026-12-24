// 밤하늘 별탑(3D). 규칙은 game.js, 여기는 보여 주기만 해요.
import { THREE, paint, rbox, mat, mesh, damp, clamp, ease, rng, calm } from '../../../hub/3d/stage.js';
import { BoardStage, M, fuse, makeRobot, moveRobot } from '../../../hub/3d/boardgame.js';
import { ROWS } from './game.js';
// 색의 역할: 숫자 별이 가장 밝고, 하늘과 탑은 어두운 남보라라 별만 눈에 들어와요. 위로 갈수록 금빛
export const SEAT = ['#FF7A66', '#4FCB8B', '#4DB8FF', '#FF8FC8'];
const STAR = ['#8FDCFF', '#FF9CC2', '#FFA24A', '#FFD833'], INK = '#231F52', PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), GAP = 2.5, H = 2.45, BACK = 1.15, LOW = [[-3.5, -2.75, 3.4], [0, -2.75, 3.4], [3.5, -2.75, 3.4]], SIDE = [[9.9, 6.1, 0.5], [7.95, 1.65, 0.5], [11.85, 1.65, 0.5]]; // 주사위 자리: 세로 화면은 탑 아래, 가로 화면은 탑 옆

/* ── 숫자 그림 ── */
const nums = {}, numMat = (n, color = INK, dot = false) => (nums[n + color + dot] ||= new THREE.MeshBasicMaterial({ transparent: true, map: paint(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = color; c.font = `${String(n).length > 1 ? 172 : 200}px Jua, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 128, 138); if (dot) c.fillRect(82, 222, 92, 14); }) }));
const plate = new THREE.PlaneGeometry(1, 1);

/* ── 도톰한 별 ── */
function starShape(R = 1.12, q = 0.64) { const s = new THREE.Shape(), P = Array.from({ length: 10 }, (_, k) => { const a = PI / 2 + (k * PI) / 5, r = k % 2 ? R * q : R; return [Math.cos(a) * r, Math.sin(a) * r]; }), mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; P.forEach((p, i) => { const a = mid(p, P[(i + 9) % 10], i % 2 ? 0.25 : 0.42), b = mid(p, P[(i + 1) % 10], i % 2 ? 0.25 : 0.42); if (i) s.lineTo(...a); else s.moveTo(...a); s.quadraticCurveTo(...p, ...b); }); s.closePath(); return s; }
const starGeo = new THREE.ExtrudeGeometry(starShape(), { depth: 0.26, bevelEnabled: true, bevelThickness: 0.17, bevelSize: 0.13, bevelSegments: 5, curveSegments: 8 }).translate(0, 0, -0.13), ringGeo = new THREE.ExtrudeGeometry(starShape(1.42, 0.68), { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -0.42);

/* ── 진짜 8·10·12면 주사위 ── */
function solid(kind) {
  let g; if (kind === 8) g = new THREE.OctahedronGeometry(1.32); else if (kind === 12) g = new THREE.DodecahedronGeometry(1.2);
  else { const c = Math.cos(PI / 5), h = 1.28, z = (h * (1 - c)) / (1 + c), E = Array.from({ length: 10 }, (_, i) => V(Math.cos((i * PI) / 5) * 1.22, i % 2 ? -z : z, Math.sin((i * PI) / 5) * 1.22)), P = []; for (let i = 0; i < 10; i++) { const top = i % 2 ? 1 : -1, pole = V(0, top * h, 0), a = E[(i + 9) % 10], b = E[i], d = E[(i + 1) % 10]; for (const t of top > 0 ? [[pole, b, a], [pole, d, b]] : [[pole, a, b], [pole, b, d]]) for (const v of t) P.push(v.x, v.y, v.z); } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
  if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); const p = g.attributes.position, faces = [];
  for (let i = 0; i < p.count; i += 3) { const T = [0, 1, 2].map((k) => V(0, 0, 0).fromBufferAttribute(p, i + k)), n = T[1].clone().sub(T[0]).cross(T[2].clone().sub(T[0])).normalize(); let f = faces.find((x) => x.n.dot(n) > 0.99); if (!f) faces.push((f = { n, v: [] })); for (const v of T) if (!f.v.some((w) => w.distanceTo(v) < 0.01)) f.v.push(v); }
  for (const f of faces) { f.c = f.v.reduce((s, v) => s.add(v), V(0, 0, 0)).divideScalar(f.v.length); const tip = f.v.reduce((a, b) => (b.distanceTo(f.c) > a.distanceTo(f.c) + 0.01 ? b : a)); f.up = tip.clone().sub(f.c).normalize(); }
  return { g, faces };
}
const turnTo = (n, up) => new THREE.Matrix4().makeBasis(up.clone().cross(n), up, n);

export class SkyView extends BoardStage {
  constructor(canvas, { still = false } = {}) {
    super(canvas, { still, room: null }); const st = this.st, S = st.S; st.sun.color.set(0xFFF1DC); st.sun.intensity = 2.1; st.off.set(-7, 14, 18); st.hemi.intensity = 1.5; st.hemi.color.set(0xDCD6FF); st.hemi.groundColor.set(0x8A6BC2); S.environmentIntensity = 0.35;
    S.background = paint(64, 1024, (c) => { const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#15163F'); g.addColorStop(0.42, '#34307A'); g.addColorStop(0.72, '#6D4FA8'); g.addColorStop(1, '#C27BB8'); c.fillStyle = g; c.fillRect(0, 0, 64, 1024); });
    this.stars = []; this.bots = []; this.pitch = 0.2; this.sway = true; this.sky(); this.tower(); this.makeDice(); this.go();
  }
  /** 먼 별·달·구름 */
  sky() {
    const S = this.st.S, r = rng(21), P = [], K = []; for (let i = 0; i < 420; i++) { P.push((r() - 0.5) * 130, -8 + r() * 62, -42 - r() * 10); const q = 0.45 + r() * 0.55; K.push(q, q * 0.95, q * 0.82); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
    const dot = paint(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 1, 32, 32, 30); q.addColorStop(0, '#fff'); q.addColorStop(0.3, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }); S.add(new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size: 0.75, vertexColors: true, transparent: true, depthWrite: false })));
    this.glow = paint(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(0.45, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });
    const moon = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(4.4, 48, 32), new THREE.MeshBasicMaterial({ color: 0xFFF0BC })), halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color: 0xFFE9A8, transparent: true, depthWrite: false, opacity: 0.7 })); halo.scale.setScalar(20); moon.add(halo, ball); for (const [x, y, q] of [[-1.4, 1.2, 0.9], [1.3, -0.6, 1.2], [-0.8, -1.9, 0.7], [1.6, 1.9, 0.55]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(q, 32), new THREE.MeshBasicMaterial({ color: 0xF6DD98 })); m.position.set(x, y, 4.45); moon.add(m); } moon.position.set(12, 15, -34); this.moon = moon; S.add(moon);
    const puff = new THREE.IcosahedronGeometry(1, 4), near = [], far = [], cloud = (L, x, y, z, s, c) => { for (const [a, b, d, q] of [[0, 0, 0, 1], [1.05, -0.12, 0.15, 0.78], [-1.05, -0.1, 0.1, 0.82], [1.9, -0.3, 0, 0.52], [-1.95, -0.3, 0, 0.55], [0.5, 0.42, -0.2, 0.75]]) L.push([puff, c, M(x + a * s, y + b * s, z + d * s, 0, 0, 0, [q * s, q * s * 0.72, q * s])]); };
    for (let i = 0; i < 17; i++) cloud(near, -24 + i * 3 + r(), -5.1 - r() * 0.5, 0.4 + (i % 3) * 2.4 + (Math.abs(i - 8) < 4 ? 0 : 1), 1.7 + r() * 0.5, ['#B9A7EA', '#CBB6F0', '#A796DE'][i % 3]); for (const [x, y, z, s] of [[-19, 6, -20, 2], [20, 3, -18, 2.4], [-11, 15, -26, 1.6], [24, 12, -28, 1.7]]) cloud(far, x, y, z, s, '#7F69BD');
    for (const L of [near, far]) { const m = mesh(fuse(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.castShadow = false; S.add(m); if (L === near) this.near = m; }
    const floor = mesh(new THREE.CircleGeometry(60, 48), mat(0xA592DB, { roughness: 1 }), 0, -1.35, 0); floor.rotation.x = -PI / 2; floor.castShadow = false; floor.visible = false; S.add(floor);
  }
  /** 네 층 탑. 층마다 앞면에 몇 점짜리인지 작은 별이 그려져 있어요 */
  tower() {
    const S = this.st.S, side = mat(0x4B3F96, { roughness: 0.7 }), cap = mat(0x8F7BDD, { roughness: 0.5 });
    ROWS.forEach((n, r) => {
      const w = n * GAP + 0.7, y = r * H, z = -r * BACK, h = r ? H : 5; S.add(mesh(rbox(w, h, 2.6, 0.22), side, 0, y - h / 2 - 0.12, z - 0.35), mesh(rbox(w + 0.3, 0.32, 2.9, 0.15), cap, 0, y - 0.14, z - 0.35));
      const pip = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ transparent: true, map: paint(512, 128, (c) => { c.clearRect(0, 0, 512, 128); c.fillStyle = STAR[r]; for (let k = 0; k <= r; k++) { const x = 256 + (k - r / 2) * 104; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? 23 : 46; c.lineTo(x + Math.cos(a) * q, 66 + Math.sin(a) * q); } c.fill(); } }) })); pip.position.set(0, y - 0.62, z + 0.98); if (!r) S.add(pip); else { pip.scale.setScalar(0.72); pip.position.y = y - 0.52; S.add(pip); }
    });
    for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshBasicMaterial({ color: 0xFFEBA6 })); l.position.set((s * (ROWS[r] * GAP + 0.5)) / 2, r * H + 0.2, -r * BACK + 0.75); S.add(l); }
  }
  place(r, c) { return [(c - (ROWS[r] - 1) / 2) * GAP, r * H + 1.12, -r * BACK + 0.2]; }
  makeDice() {
    this.plates = [];
    const skin = new THREE.MeshPhysicalMaterial({ color: 0xFFFDF4, roughness: 0.22, clearcoat: 0.7, flatShading: true }), line = new THREE.LineBasicMaterial({ color: 0xB7A8E6 });
    this.dice = [8, 10, 12].map((k, i) => { const { g, faces } = solid(k), d = new THREE.Group(), body = mesh(g, skin); d.add(body, new THREE.LineSegments(new THREE.EdgesGeometry(g, 8), line)); d.userData = { faces, k, i }; d.visible = false; this.st.S.add(d);
      const mat8 = mesh(new THREE.CylinderGeometry(1.45, 1.6, 0.34, 48), mat([0xFF8FA8, 0x57D2B4, 0xFFC04D][i], { roughness: 0.45 }), 0, 0, 0); this.st.S.add(mat8); this.plates.push(mat8); return d; });
    this.layout(false); this.show([8, 10, 12]);
  }
  /** wide: 가로 화면에서는 주사위를 탑 옆에 둬서 별을 크게 보여 줘요 */
  layout(wide) { if (this.wide === wide) return; this.wide = wide; this.spots = wide ? SIDE : LOW; this.spots.forEach(([x, y, z], i) => { this.dice[i].position.set(x, y, z); this.dice[i].scale.setScalar(wide ? 1.12 : 1); this.plates[i].position.set(x, y - (wide ? 1.58 : 1.42), z); }); this.near.position.y = wide ? 3.1 : 0; this.face = (wide ? V(-0.42, 0.18, 0.9) : V(0, 0.3, 0.95)).normalize(); this.dice.forEach((d) => { if (d.userData.n) d.quaternion.copy(this.rest(d, d.userData.n)); }); this.cur = null; }
  /** 숫자판 붙이기(글꼴이 준비된 뒤에 불러요) */
  letters() { for (const k in nums) { nums[k].map.dispose(); delete nums[k]; } for (const d of this.dice) { d.children.filter((o) => o.userData.num).forEach((o) => d.remove(o)); d.userData.faces.forEach((f, i) => { const p = new THREE.Mesh(plate, this.side(i + 1)); p.userData.num = i + 1; p.scale.setScalar(d.userData.k === 12 ? 1.02 : d.userData.k === 10 ? 0.92 : 1.05); p.applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(turnTo(f.n, f.up))); p.position.copy(f.c).addScaledVector(f.n, 0.012); if (d.userData.k === 10) p.position.addScaledVector(f.up, -0.1); d.add(p); }); this.lit(d, d.userData.n); } this.stars.forEach((s) => s.num && (s.num.material = numMat(s.n))); }
  side(n, on) { return numMat(n, on ? INK : '#CDBFE6', n === 6 || n === 9); }
  /** 나온 숫자만 진하게 */
  lit(d, n) { d.children.forEach((o) => { if (o.userData.num) o.material = this.side(o.userData.num, o.userData.num === n); }); }
  rest(d, n) { const f = d.userData.faces[n - 1], inv = new THREE.Quaternion().setFromRotationMatrix(turnTo(f.n, f.up)).invert(), up = V(0, 1, 0).addScaledVector(this.face, -this.face.y).normalize(); return new THREE.Quaternion().setFromRotationMatrix(turnTo(this.face, up)).multiply(inv); }
  show(nums3) { this.dice.forEach((d, i) => { d.visible = true; d.userData.n = nums3[i]; this.lit(d, nums3[i]); d.quaternion.copy(this.rest(d, nums3[i])); d.position.set(...this.spots[i]); }); }
  roll(nums3, done) {
    this.dice.forEach((d, i) => { const q = this.rest(d, nums3[i]), ax = V(Math.random() - 0.5, Math.random() - 0.5, 0.8).normalize(), [x, y, z] = this.spots[i], from = this.wide ? 9.9 : 0, spin = new THREE.Quaternion(); d.visible = true; d.userData.n = nums3[i]; this.lit(d, 0);
      this.tween(1.15 + i * 0.18, (v) => { const e = 1 - (1 - v) ** 2.2; d.position.set(from + (x - from) * (0.3 + 0.7 * e), y + Math.abs(Math.cos(v * PI * 2.5)) * (1 - e) * 5, z + (1 - e) * 3); d.quaternion.copy(q).premultiply(spin.setFromAxisAngle(ax, (1 - e) * 15)); }, () => { this.lit(d, nums3[i]); this.bits.add(x, y - 0.8, z + 1, { n: 10, color: 0xFFF3C4, power: 3, up: 3, size: 0.12 }); if (i === 2) done?.(); }); });
  }
  /* ── 별 ── */
  star(r, c, n, wait = 0) {
    const g = new THREE.Group(), [x, y, z] = this.place(r, c), skin = new THREE.MeshPhysicalMaterial({ color: STAR[r], roughness: 0.32, clearcoat: 0.6, emissive: STAR[r], emissiveIntensity: 0.38 }), halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color: STAR[r], transparent: true, depthWrite: false, opacity: 0.6 })), num = new THREE.Mesh(plate, numMat(n)); halo.scale.setScalar(3.9); halo.position.z = -0.5; num.position.z = 0.32; num.scale.setScalar(1.42);
    g.add(halo, mesh(starGeo, skin), num); g.position.set(x, y, z); g.scale.setScalar(0.001); this.st.S.add(g); const s = { r, c, n, g, num, skin, halo, x, y, z, seed: r * 2 + c * 1.7 }; this.stars.push(s);
    this.tween(0.5, (v) => { const k = 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2; g.scale.setScalar(Math.max(0.001, k)); }, null, wait); return s;
  }
  find(r, c) { return this.stars.find((s) => s.r === r && s.c === c && !s.gone); }
  /** 찜하기: 자리 색 테두리를 둘러요 */
  mark(r, c, who) { const s = this.find(r, c); if (!s) return; s.ring = mesh(ringGeo, new THREE.MeshStandardMaterial({ color: SEAT[who], emissive: SEAT[who], emissiveIntensity: 0.55, roughness: 0.5 })); s.g.add(s.ring); this.bits.add(s.x, s.y, s.z + 0.8, { n: 18, color: SEAT[who], power: 4, up: 3, size: 0.13 }); const b = this.bots.find((q) => q.i === who); if (b) b.bot.userData.joy = 0.9; }
  /** 별 따기: 맞으면 주인에게 날아가고, 틀리면 빛을 잃고 떨어져요 */
  take(r, c, who, ok) {
    const s = this.find(r, c); if (!s) return; s.gone = true; const b = this.bots.find((q) => q.i === who), a = s.g.position.clone(), to = b ? b.bot.position.clone().add(V(0, 2.4, 0.4)) : V(0, 1, 8.5); if (b) b.bot.userData[ok ? 'joy' : 'sad'] = 2;
    if (ok) this.bits.add(s.x, s.y, s.z + 0.6, { n: 42, color: [0xFFE27A, 0xFFFFFF, 0xFF9CC2], power: 7, up: 7, size: 0.15, life: 1 }); else { s.skin.color.set(0x8B86A8); s.skin.emissiveIntensity = 0; s.halo.visible = false; }
    this.tween(ok ? 0.85 : 0.9, (v) => { const e = ease(v); if (ok) { s.g.position.lerpVectors(a, to, e); s.g.position.y += Math.sin(v * PI) * 1.6; s.g.rotation.y = calm ? 0 : e * PI * 4; s.g.scale.setScalar(1.1 - e * 0.9); } else { s.g.position.y = a.y - v * v * 7; s.g.position.z = a.z + v * 2.4; s.g.rotation.z = v * 1.6; s.g.scale.setScalar(1 - v * 0.6); } }, () => this.drop(s), 0.15);
  }
  drop(s) { this.st.S.remove(s.g); s.skin.dispose(); s.halo.material.dispose(); s.ring?.material.dispose(); this.stars = this.stars.filter((x) => x !== s); }
  /** 하늘판과 똑같이 맞춰요: 없는 별만 새로 떠올라요 */
  sync(sky) { let k = 0; sky.forEach((row, r) => row.forEach((n, c) => { if (n !== null && !this.find(r, c)) this.star(r, c, n, 0.1 + k++ * 0.09); })); }
  clear() { this.tw = []; [...this.stars].forEach((s) => this.drop(s)); this.conf.hide(); }
  /** robots: 로봇 수, first: 첫 로봇의 차례 번호 */
  set(robots, first = 1) {
    this.clear(); this.bots.forEach((b) => { this.st.S.remove(b.bot, b.pad); }); const at = [[-4.55, 2.0], [4.55, 2.0], [3.15, 6.75]], cl = new THREE.IcosahedronGeometry(1, 3);
    this.bots = Array.from({ length: robots }, (_, k) => { const [x, y] = at[k], bot = makeRobot(SEAT[first + k]), u = bot.userData; u.head.remove(u.head.children.at(-1)); this.cap(u.head, SEAT[first + k]); bot.scale.setScalar(0.56); bot.position.set(x, y + 0.55, -1.7 - (k === 2 ? 1.6 : 0)); const pad = mesh(fuse([[0, 0, 1], [0.85, -0.1, 0.72], [-0.85, -0.1, 0.72]].map(([a, b, q]) => [cl, '#E4DAFF', M(a, b, 0, 0, 0, 0, [q, q * 0.62, q])])), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); pad.position.set(x, y, bot.position.z); this.st.S.add(bot, pad); return { i: first + k, bot, pad, x, y }; }); this.cur = null;
  }
  /** 별 달린 고깔모자 */
  cap(head, color) { const h = new THREE.Group(), c = mat(new THREE.Color(color).lerp(new THREE.Color(0x2B2468), 0.35), { roughness: 0.6 }), w = mat(0xFFF6DA, { roughness: 0.7 }), cone = mesh(new THREE.ConeGeometry(0.82, 1.5, 40), c, 0, 0.72, 0), rim = mesh(new THREE.TorusGeometry(0.8, 0.17, 14, 40), w, 0, 0.02, 0), tip = mesh(starGeo, new THREE.MeshStandardMaterial({ color: 0xFFD833, emissive: 0xFFD833, emissiveIntensity: 0.4 }), 0, 1.6, 0); rim.rotation.x = PI / 2; tip.scale.setScalar(0.32); h.add(cone, rim, tip); h.position.set(0.12, 0.86, -0.1); h.rotation.set(-0.1, 0, -0.16); head.add(h); }
  pts() { const L = [[-5.2, 0, 0.8], [5.2, 0, 0.8], ...(this.wide ? (this.only ? [[0, -0.9, 1]] : [[7, -0.9, 1], [13.4, -0.9, 1]]) : [[-3, -4.5, 4.7], [3, -4.5, 4.7]]), [0, 3 * H + 2.5, -3.4]]; for (const b of this.bots) L.push([b.x - 0.85, b.y + 4.5, -2], [b.x + 0.85, b.y + 4.5, -2]); return L; }
  /** 별의 화면 자리와 크기 [x, y, 지름] */
  spot(r, c) { const [x, y, z] = this.place(r, c), a = this.at(x, y, z + 0.3), b = this.at(x + 1.12, y, z + 0.3); return [a[0], a[1], (b[0] - a[0]) * 2]; }
  party(who) { this.conf.start(0, -1, 1, 18, this.t); this.bots.forEach((b) => { if (who.includes(b.i)) b.bot.userData.joy = 99; }); }
  step(dt, t) {
    for (const s of this.stars) if (!s.gone) { const w = calm ? 0 : 1; s.g.position.y = s.y + Math.sin(t * 1.6 + s.seed) * 0.05 * w; s.g.rotation.z = Math.sin(t * 1.1 + s.seed) * 0.045 * w; s.halo.material.opacity = s.ring ? 0.9 : 0.5 + Math.sin(t * 2 + s.seed) * 0.1 * w; if (s.ring) s.num.renderOrder = 1; }
    this.bots.forEach((b, i) => { moveRobot(b.bot, t, dt, i); b.bot.userData.head.rotation.x += 0.24; const y = calm ? 0 : Math.sin(t * 1.2 + i * 2) * 0.07; b.pad.position.y = b.y + y; b.bot.position.y = b.y + 0.55 + y; });
  }
}
