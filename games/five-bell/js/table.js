// 간식 가게 식탁(3D). 규칙은 game.js 가 정하고 여기는 보여 주기만 해요.
import { THREE, paint, rbox, mat, mesh, damp, clamp, ease, calm } from '../../../hub/3d/stage.js';
import { BoardStage, lathe, makeRobot, moveRobot, SEAT } from '../../../hub/3d/boardgame.js';
import { snack, SPOT } from './snacks.js';
const CW = 2.3, CH = 3.1, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
export { SEAT };
const TINT = { donut: '#FFE3E8', fish: '#FFEBCB', songpyeon: '#EAF3D2', pudding: '#FFF3C4' }, EDGE = { donut: '#F0879F', fish: '#D9924A', songpyeon: '#8DB653', pudding: '#EDBB3F' };
const back = (t) => { const s = 1.70158 * 0.9, u = clamp(t) - 1; return u * u * ((s + 1) * u + s) + 1; };

/* ── 그림 ── */
const faceTex = {}, face = (k) => (faceTex[k] ||= paint(230, 310, (c) => { c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, 230, 310); c.fillStyle = TINT[k]; c.beginPath(); c.roundRect(13, 13, 204, 284, 20); c.fill(); c.strokeStyle = EDGE[k]; c.lineWidth = 3; c.stroke(); }));
let backTex; const backOf = () => (backTex ||= paint(460, 620, (c) => {
  c.fillStyle = '#FFF6E2'; c.fillRect(0, 0, 460, 620); c.fillStyle = '#B93A2A'; c.beginPath(); c.roundRect(24, 24, 412, 572, 40); c.fill(); c.save(); c.clip();
  c.fillStyle = '#C8503C'; for (let y = 0; y < 16; y++) for (let x = 0; x < 12; x++) if ((x + y) % 2) { c.save(); c.translate(x * 42, y * 42); c.rotate(PI / 4); c.fillRect(-13, -13, 26, 26); c.restore(); } c.restore();
  c.fillStyle = '#FFF6E2'; c.beginPath(); c.arc(230, 310, 112, 0, 7); c.fill(); c.fillStyle = '#E9A93A'; c.beginPath(); c.arc(230, 330, 66, PI, 0); c.fill(); c.beginPath(); c.arc(230, 258, 12, 0, 7); c.fill(); c.fillStyle = '#7A4A2C'; c.beginPath(); c.roundRect(150, 336, 160, 20, 10); c.fill();
}));
const sheet = (w, h) => { const s = new THREE.Shape(), r = 0.2, x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); const g = new THREE.ShapeGeometry(s, 6), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); g.rotateX(-PI / 2); return g; };

function makeBell() {
  const g = new THREE.Group(), brass = new THREE.MeshPhysicalMaterial({ color: 0xFFD071, metalness: 0.85, roughness: 0.2, envMapIntensity: 3, clearcoat: 0.6, side: THREE.DoubleSide }), dark = mat(0x5A3018, { roughness: 0.3 });
  g.add(lathe([[0, 0], [1.62, 0], [1.7, 0.08], [1.66, 0.24], [1.5, 0.34], [0, 0.34]], dark), lathe([[1.42, 0.34], [1.5, 0.38], [1.46, 0.46], [1.1, 0.5], [0, 0.5]], brass));
  const d = new THREE.Group(); d.position.y = 0.52; d.add(lathe([[1.4, 0], [1.46, 0.03], [1.44, 0.12], [1.34, 0.22], [1.25, 0.5], [1.05, 0.83], [0.74, 1.06], [0.38, 1.18], [0.14, 1.2], [0.14, 1.34]], brass));
  const k = new THREE.Group(); k.add(lathe([[0.1, 1.2], [0.1, 1.44], [0.33, 1.5], [0.37, 1.58], [0.3, 1.68], [0, 1.72]], brass)); d.add(k); g.add(d); g.userData = { d, k }; return g;
}
/** 자리 배치. pile·deck = [x, z] */
function plan(n, solo, round, wide) {
  if (solo) { const x = { 2: [0], 3: wide ? [-4.4, 4.4] : [-1.75, 1.75], 4: wide ? [-5.4, 0, 5.4] : [-2.95, 0, 2.95] }[n]; return [{ pile: [wide ? 1.35 : 1.3, 4.35], deck: [-1.4, 4.35] }, ...x.map((q) => ({ pile: [q, -4.8], deck: [q, -7.55], turned: true, robot: [q, -10.3] }))]; }
  if (wide) { const c = [[-4.1, 2.05, -7], [-4.1, -2.05, -7], [4.1, -2.05, 7], [4.1, 2.05, 7]].map(([x, z, d]) => ({ pile: [x, z], deck: [d, z] })); if (n === 4) return c; if (n === 2) return round ? [{ pile: [1.4, 4.2], deck: [-1.4, 4.2] }, { pile: [-1.4, -4.2], deck: [1.4, -4.2] }] : [{ pile: [-4.1, 0], deck: [-7, 0] }, { pile: [4.1, 0], deck: [7, 0] }]; return [{ pile: [1.4, 4.2], deck: [-1.4, 4.2] }, { pile: [-4.1, -1.8], deck: [-7, -1.8] }, { pile: [4.1, -1.8], deck: [7, -1.8] }]; }
  const s = (x, k) => ({ pile: [x, 4 * k], deck: [x, 6.6 * k], turned: true }); return { 2: [s(0, 1), s(0, -1)], 3: [s(0, 1), s(-2, -1), s(2, -1)], 4: [s(-2, 1), s(-2, -1), s(2, -1), s(2, 1)] }[n];
}

const KINDS = ['donut', 'fish', 'pudding', 'songpyeon'];
export class TableView extends BoardStage {
  constructor(canvas, { still = false } = {}) {
    super(canvas, { still, room: { sign: '간식 가게', shelf: (i, row) => { const k = KINDS[Math.floor(i / 2 + row) % 4], p = snack(k, 1.05); if (k !== 'pudding') { p.children[0].rotation.x = 1.15; p.children[0].position.y = k === 'donut' ? 0.72 : 0.5; } return p; } } });
    this.bell = makeBell(); this.st.S.add(this.bell); const st = this.st;
    this.waves = [0, 1].map(() => { const w = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72), new THREE.MeshBasicMaterial({ color: 0xFFE3A0, transparent: true, opacity: 0, depthWrite: false })); w.rotation.x = -PI / 2; w.position.y = 0.12; st.S.add(w); return w; });
    this.go();
  }
  /** 자리 차리기 */
  set(n, solo, round, force) {
    const S = this.st.S; if (this.top) { S.remove(this.top); this.top.traverse((o) => { if (o.isMesh && o.userData.own) { o.geometry.dispose(); o.material.dispose(); } }); } this.tw = []; this.conf.hide(); this.cfg = [n, solo, round, force];
    const cv = this.st.canvas, W = cv.clientWidth - this.pad.l - this.pad.r, H = cv.clientHeight - this.pad.t - this.pad.b; this.wide = force || W > H * 1.02; this.flat = !solo; this.sway = solo;
    const P = plan(n, solo, round, this.wide), top = (this.top = new THREE.Group()); S.add(top); let hx = 0, z0 = 0, z1 = 0; for (const p of P) for (const [x, z] of [p.pile, p.deck]) { hx = Math.max(hx, Math.abs(x)); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const tw = hx * 2 + 5.4, td = z1 - z0 + 5, tz = (z0 + z1) / 2; this.makeTable(top, tw, td, tz, solo);
    const rug = mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.05, 64), mat(0xFFF3DC, { roughness: 0.95 }), 0, 0.02, 0); rug.userData.own = 1; const lace = mesh(new THREE.TorusGeometry(2.25, 0.09, 8, 64), mat(0xD9482F), 0, 0.04, 0); lace.rotation.x = PI / 2; lace.userData.own = 1; top.add(rug, lace);
    this.seats = P.map((p, i) => {
      const s = { ...p, i, n: 0, open: null, under: 0, on: 0 }, m = mat(SEAT[i], { roughness: 0.95 }), cx = (p.pile[0] + p.deck[0]) / 2, cz = (p.pile[1] + p.deck[1]) / 2, w = Math.abs(p.pile[0] - p.deck[0]) + CW + 0.55, d = Math.abs(p.pile[1] - p.deck[1]) + (p.turned ? (CH + CW * 0.82) / 2 : CH) + 0.5;
      const mt = mesh(rbox(w, d, 0.06, 0.4), m, cx, 0.03, p.turned ? cz + Math.sign(p.pile[1]) * -(CH - CW * 0.82) / 4 : cz); mt.rotation.x = -PI / 2; mt.castShadow = false; mt.userData.own = 1; top.add(mt); s.mat = m;
      const slot = mesh(sheet(CW, CH), mat(0x000000, { transparent: true, opacity: 0.13 }), p.pile[0], 0.075, p.pile[1]); slot.castShadow = false; slot.userData.own = 1; top.add(slot);
      const dk = new THREE.Group(); dk.position.set(p.deck[0], 0.07, p.deck[1]); if (p.turned) { dk.rotation.y = PI / 2; dk.scale.set(0.82, 1, 0.82); } const side = mesh(rbox(CW, CH, 1, 0.2), mat(0xFFF3DC), 0, 0.5, 0); side.rotation.x = -PI / 2; const lid = mesh(sheet(CW * 0.985, CH * 0.985), new THREE.MeshStandardMaterial({ map: backOf(), roughness: 0.5 }), 0, 1.005, 0); lid.castShadow = false; side.userData.own = lid.userData.own = 1; const st = new THREE.Group(); st.add(side, lid); dk.add(st); top.add(dk); s.stack = st;
      const ps = mesh(rbox(CW, CH, 1, 0.2), mat(0xF1E2C4), 0, 0, 0); ps.rotation.x = -PI / 2; ps.position.set(p.pile[0], 0, p.pile[1]); ps.visible = false; ps.userData.own = 1; top.add(ps); s.ps = ps;
      if (p.robot) { s.bot = makeRobot(SEAT[i]); s.bot.position.set(p.robot[0], -0.4, p.robot[1] + (Math.abs(p.robot[0]) > 4 ? 0.5 : 0)); s.bot.rotation.y = -p.robot[0] * 0.045; s.bot.scale.setScalar(this.wide ? 1.12 : 0.98); top.add(s.bot); }
      return s;
    });
    this.pitch = solo ? (this.wide ? 0.74 : 0.88) : 1.13; this.wall.position.z = z0 - 12; this.fitNow = !this.cur;
  }
  count(i, deck, pile) { const s = this.seats[i]; if (!s) return; s.stack.visible = deck > 0; s.stack.scale.y = Math.max(0.05, deck * 0.026); s.n = deck; s.under = Math.max(0, pile - 1); }
  card(c) {
    const g = new THREE.Group(), b = mesh((this.cg ||= rbox(CW, CH, 0.07, 0.2)), (this.cm ||= mat(0xFFFBF0, { roughness: 0.6 }))); b.rotation.x = -PI / 2; g.add(b); const f = mesh((this.sg ||= sheet(CW * 0.985, CH * 0.985)), new THREE.MeshStandardMaterial({ map: c ? face(c.kind) : backOf(), roughness: 0.6 }), 0, 0.037, 0), k = mesh(this.sg, new THREE.MeshStandardMaterial({ map: backOf(), roughness: 0.5 }), 0, -0.037, 0); f.castShadow = k.castShadow = false; k.rotation.x = PI; g.add(f, k); g.userData = { f, snacks: [], kind: c?.kind };
    if (c) for (const [x, z, s] of SPOT[c.n]) { const q = snack(c.kind, s); q.position.set(x, 0.04, z); q.userData.s = s; if (this.flat) { q.children[0].rotation.x = c.kind === 'pudding' ? -0.55 : 0.08; if (c.kind === 'pudding') q.children[0].position.set(0, 0.32, 0.25); } else if (c.kind === 'pudding') q.children[0].position.z = 0.1; q.scale.setScalar(0.001); g.add(q); g.userData.snacks.push(q); }
    return g;
  }
  flip(i, c) {
    const s = this.seats[i], o = this.card(c), old = s.open, y0 = 0.1 + s.stack.scale.y, y1 = 0.12 + s.under * 0.026; this.top.add(o); s.open = o;
    if (old) old.userData.snacks.forEach((q) => { const a = q.userData.s; this.tween(0.16, (v) => q.scale.setScalar(Math.max(0.001, a * (1 - v)))); });
    const ax = s.turned ? 'x' : 'z', sg = s.turned ? Math.sign(s.pile[1] - s.deck[1]) : -Math.sign(s.pile[0] - s.deck[0]);
    this.tween(0.36, (v) => { const e = ease(v); o.position.set(s.deck[0] + (s.pile[0] - s.deck[0]) * e, y0 + (y1 - y0) * e + Math.sin(v * PI) * 1.7, s.deck[1] + (s.pile[1] - s.deck[1]) * e); o.rotation[ax] = PI * sg * (e - 1); }, () => { if (old) this.top.remove(old); s.ps.visible = s.under > 0; s.ps.scale.z = Math.max(0.01, s.under * 0.026); s.ps.position.y = 0.075 + s.under * 0.018; });
    o.userData.snacks.forEach((q, k) => { const a = q.userData.s; this.tween(0.34, (v) => { q.scale.setScalar(Math.max(0.001, a * back(v))); q.position.y = 0.04 + Math.sin(clamp(v) * PI) * 0.45 * a; }, null, 0.17 + k * 0.03); });
  }
  /** 종을 쳤어요 */
  ring(i, ok, kind) {
    const { d, k } = this.bell.userData, s = this.seats[i]; this.tween(0.12, (v) => { k.position.y = -0.14 * Math.sin(v * PI); }); this.tween(0.9, (v) => { const a = Math.sin(v * 34) * 0.11 * (1 - v); d.rotation.set(a * 0.6, 0, a); }, () => d.rotation.set(0, 0, 0));
    const C = ok ? 0xFFE08A : 0xE8604A; this.waves.forEach((w, j) => { w.material.color.set(C); this.tween(0.7, (v) => { w.scale.setScalar(1.6 + ease(v) * 6.5); w.material.opacity = 0.9 * (1 - v); }, null, j * 0.13); });
    if (s.bot) { s.bot.userData.hit = 1; s.bot.userData[ok ? 'joy' : 'sad'] = 1.6; }
    if (ok) { this.bits.add(0, 2.2, 0, { n: 46, color: [0xFFD23F, 0xFFF3B8, 0xF0628F, 0x8CC63F], power: 7, up: 9, size: 0.15, life: 1 }); this.seats.forEach((q) => { if (q.open?.userData.kind !== kind) return; const o = q.open, y = o.position.y; this.tween(0.25, (v) => { o.position.y = y + ease(v) * 0.7; }); o.userData.snacks.forEach((n, j) => this.tween(0.5, (v) => { n.position.y = 0.04 + Math.abs(Math.sin(v * PI * 2)) * 0.55; n.rotation.y = ease(v) * PI * 2; }, () => { n.position.y = 0.04; }, 0.18 + j * 0.06)); }); }
    else if (!calm) this.st.shake = 0.35;
  }
  /** 펼친 카드가 이긴 사람 카드 더미로 날아가요 */
  collect(i) { const to = this.seats[i]; this.seats.forEach((s, j) => { const o = s.open; s.ps.visible = false; if (!o) return; s.open = null; const a = o.position.clone(), b = V(to.deck[0], 0.4 + to.stack.scale.y, to.deck[1]); o.userData.snacks.forEach((q) => { const k = q.userData.s; this.tween(0.15, (v) => q.scale.setScalar(Math.max(0.001, k * (1 - v)))); }); this.tween(0.45, (v) => { const e = ease(v); o.position.lerpVectors(a, b, e); o.position.y += Math.sin(v * PI) * 2.2; o.rotation.z = e * PI; }, () => { this.top.remove(o); this.bits.add(b.x, b.y, b.z, { n: 7, color: 0xFFE08A, power: 3, up: 4, size: 0.1, life: 0.5 }); }, 0.1 + j * 0.06); }); }
  /** 잘못 쳐서 다른 사람에게 한 장씩 */
  give(i, list) { const s = this.seats[i]; list.forEach((j, n) => { const o = this.card(null), t = this.seats[j]; o.position.set(0, -50, 0); this.top.add(o); const a = V(s.deck[0], 0.3 + s.stack.scale.y, s.deck[1]), b = V(t.deck[0], 0.2 + t.stack.scale.y, t.deck[1]); this.tween(0.5, (v) => { if (v <= 0) return; o.position.lerpVectors(a, b, ease(v)); o.position.y += Math.sin(v * PI) * 2; o.rotation.y = ease(v) * PI * 2; }, () => this.top.remove(o), 0.3 + n * 0.14); }); }
  turn(i) { this.seats.forEach((s) => { s.on = s.i === i ? 1 : 0; }); }
  party(who) { this.conf.start(0, -2, 0, 20, this.t); this.seats.forEach((s) => { if (s.bot) s.bot.userData[who.includes(s.i) ? 'joy' : 'sad'] = who.includes(s.i) ? 99 : 0; }); }
  /** 시작 화면에 보여 줄 모습 */
  demo() { this.set(3, true, false, true); [['donut', 2], ['fish', 1], ['donut', 3]].forEach(([kind, n], i) => { this.count(i, 18, 3); this.flip(i, { kind, n }); }); }

  pts() {
    const pts = []; for (const s of this.seats) { const hw = CW / 2 + 0.25, hd = CH / 2 + 0.25; for (const [x, z] of [s.pile, s.deck]) pts.push([x - hw, 0, z - hd], [x + hw, 0, z - hd], [x - hw, 0, z + hd], [x + hw, 0, z + hd]); if (s.bot) pts.push([s.robot[0] - 1.5, 5.6, s.robot[1]], [s.robot[0] + 1.5, 5.6, s.robot[1]]); } return pts;
  }
  step(dt, t) {
    for (const s of this.seats) { s.mat.emissive.set(SEAT[s.i]); s.mat.emissiveIntensity = damp(s.mat.emissiveIntensity, s.on ? 0.5 : 0, 9, dt); if (s.bot) moveRobot(s.bot, t, dt, s.i, s.on); }
  }
}
