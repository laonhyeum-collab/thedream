// 간식 가게 식탁(3D). 규칙은 game.js 가 정하고 여기는 보여 주기만 해요.
import { THREE, Stage, Bits, Confetti, board, paint, rbox, mat, mesh, rng, damp, clamp, ease, calm } from '../../../hub/3d/stage.js';
import { snack, SPOT } from './snacks.js';
const CW = 2.3, CH = 3.1, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SEAT = ['#D9482F', '#35804F', '#F2B233', '#E27A93'];
const TINT = { donut: '#FFE3E8', fish: '#FFEBCB', songpyeon: '#EAF3D2', pudding: '#FFF3C4' }, EDGE = { donut: '#F0879F', fish: '#D9924A', songpyeon: '#8DB653', pudding: '#EDBB3F' };
const back = (t) => { const s = 1.70158 * 0.9, u = clamp(t) - 1; return u * u * ((s + 1) * u + s) + 1; };

/* ── 그림 ── */
const faceTex = {}, face = (k) => (faceTex[k] ||= paint(230, 310, (c) => { c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, 230, 310); c.fillStyle = TINT[k]; c.beginPath(); c.roundRect(13, 13, 204, 284, 20); c.fill(); c.strokeStyle = EDGE[k]; c.lineWidth = 3; c.stroke(); }));
let backTex; const backOf = () => (backTex ||= paint(460, 620, (c) => {
  c.fillStyle = '#FFF6E2'; c.fillRect(0, 0, 460, 620); c.fillStyle = '#B93A2A'; c.beginPath(); c.roundRect(24, 24, 412, 572, 40); c.fill(); c.save(); c.clip();
  c.fillStyle = '#C8503C'; for (let y = 0; y < 16; y++) for (let x = 0; x < 12; x++) if ((x + y) % 2) { c.save(); c.translate(x * 42, y * 42); c.rotate(PI / 4); c.fillRect(-13, -13, 26, 26); c.restore(); } c.restore();
  c.fillStyle = '#FFF6E2'; c.beginPath(); c.arc(230, 310, 112, 0, 7); c.fill(); c.fillStyle = '#E9A93A'; c.beginPath(); c.arc(230, 330, 66, PI, 0); c.fill(); c.beginPath(); c.arc(230, 258, 12, 0, 7); c.fill(); c.fillStyle = '#7A4A2C'; c.beginPath(); c.roundRect(150, 336, 160, 20, 10); c.fill();
}));
const wood = (a, b, seed, rep = 1) => { const t = paint(1024, 512, (c) => { c.fillStyle = a; c.fillRect(0, 0, 1024, 512); const r = rng(seed); for (let p = 0; p < 4; p++) { c.fillStyle = `rgba(40,16,4,${r() * 0.14})`; c.fillRect(0, p * 128, 1024, 128); for (let i = 0; i < 46; i++) { const y = p * 128 + r() * 128, q = r() * 9; c.strokeStyle = r() < 0.5 ? b : 'rgba(255,214,160,.13)'; c.globalAlpha = 0.12 + r() * 0.3; c.lineWidth = 0.6 + r() * 2.2; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + q, 700, y - q, 1024, y + q * 0.4); c.stroke(); } c.globalAlpha = 1; c.fillStyle = 'rgba(35,14,4,.5)'; c.fillRect(0, p * 128, 1024, 2.5); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; };
const sheet = (w, h) => { const s = new THREE.Shape(), r = 0.2, x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); const g = new THREE.ShapeGeometry(s, 6), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); g.rotateX(-PI / 2); return g; };

function lathe(pts, m) { return mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 72), m); }
function makeBell() {
  const g = new THREE.Group(), brass = new THREE.MeshPhysicalMaterial({ color: 0xFFD071, metalness: 0.85, roughness: 0.2, envMapIntensity: 3, clearcoat: 0.6, side: THREE.DoubleSide }), dark = mat(0x5A3018, { roughness: 0.3 });
  g.add(lathe([[0, 0], [1.62, 0], [1.7, 0.08], [1.66, 0.24], [1.5, 0.34], [0, 0.34]], dark), lathe([[1.42, 0.34], [1.5, 0.38], [1.46, 0.46], [1.1, 0.5], [0, 0.5]], brass));
  const d = new THREE.Group(); d.position.y = 0.52; d.add(lathe([[1.4, 0], [1.46, 0.03], [1.44, 0.12], [1.34, 0.22], [1.25, 0.5], [1.05, 0.83], [0.74, 1.06], [0.38, 1.18], [0.14, 1.2], [0.14, 1.34]], brass));
  const k = new THREE.Group(); k.add(lathe([[0.1, 1.2], [0.1, 1.44], [0.33, 1.5], [0.37, 1.58], [0.3, 1.68], [0, 1.72]], brass)); d.add(k); g.add(d); g.userData = { d, k }; return g;
}
function makeRobot(color) {
  const g = new THREE.Group(), C = mat(color, { roughness: 0.32 }), W = mat(0xFFF7E8, { roughness: 0.4 }), D = mat(0x4A3426, { roughness: 0.35 }), body = new THREE.Group(); g.add(body);
  body.add(lathe([[0, 0], [0.95, 0], [1.12, 0.3], [1.1, 1.0], [0.86, 1.55], [0.4, 1.75], [0, 1.78]], C)); const apron = mesh(new THREE.SphereGeometry(1, 32, 20, 0, PI), W, 0, 0.72, 0.36); apron.scale.set(0.74, 0.78, 0.79); body.add(apron);
  for (const x of [-0.18, 0.18]) body.add(mesh(new THREE.SphereGeometry(0.075, 14, 10), D, x * 0, 0.7 + x * 1.4, 1.15));
  // 얼굴: 밝고 동글동글하게. 까만 눈에 반짝이, 발그레한 볼, 웃는 입
  const head = new THREE.Group(); head.position.y = 2.7; body.add(head); const ball = mesh(new THREE.SphereGeometry(1, 48, 36), mat(new THREE.Color(color).lerp(new THREE.Color(0xFFFFFF), 0.62), { roughness: 0.45 })); ball.scale.set(1.36, 1.13, 1.08); head.add(ball);
  const on = (o, x, y, lift = 0) => { const X = x / 1.36, Y = y / 1.13, z = 1.08 * Math.sqrt(1 - X * X - Y * Y); o.position.set(x, y, z + lift); o.lookAt(o.position.x + x / 1.85, o.position.y + y / 1.28, o.position.z + z / 1.17); return o; };
  const ink = new THREE.MeshStandardMaterial({ color: 0x4A2C1C, roughness: 0.25 }), glint = new THREE.MeshBasicMaterial({ color: 0xFFFFFF }), pink = new THREE.MeshBasicMaterial({ color: 0xFFA8A0 }), disc = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m);
  const eyes = [-0.47, 0.47].map((x) => { const e = new THREE.Group(), q = disc(0.24, ink), g1 = disc(0.09, glint), g2 = disc(0.045, glint); q.scale.set(1, 1.18, 0.35); g1.position.set(0.065, 0.09, 0.07); g2.position.set(-0.07, -0.09, 0.07); g1.scale.z = g2.scale.z = 0.4; e.add(q, g1, g2); on(e, x, 0.08); head.add(e); return e; });
  const happy = [-0.47, 0.47].map((x) => { const e = new THREE.Group(); e.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 10, 24, PI), ink)); on(e, x, 0.02, 0.01); e.visible = false; head.add(e); return e; });
  for (const x of [-0.8, 0.8]) { const c = disc(0.17, pink); c.scale.set(1.15, 0.75, 0.12); const w = new THREE.Group(); w.add(c); on(w, x, -0.22, -0.005); head.add(w); }
  const mouth = new THREE.Group(), smile = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.038, 10, 20, PI), ink); smile.rotation.z = PI; mouth.add(smile); on(mouth, 0, -0.18, 0.01); head.add(mouth);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.27, 24, 18), C, s * 1.36, 0.02, 0); e.scale.x = 0.6; head.add(e); }
  const hat = new THREE.Group(); hat.position.set(0.1, 0.78, -0.12); hat.rotation.set(-0.12, 0, -0.12); hat.scale.set(1.28, 1.05, 1.28); hat.add(mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.42, 40), W, 0, 0.12, 0), mesh(new THREE.CylinderGeometry(0.632, 0.625, 0.13, 40), C, 0, 0.02, 0)); const puff = mesh(new THREE.SphereGeometry(0.86, 40, 28), W, 0, 0.62, 0); puff.scale.y = 0.62; hat.add(puff); head.add(hat);
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 1.0, 1.25, 0); const b = mesh(new THREE.CapsuleGeometry(0.2, 0.7, 6, 14), C, 0, -0.45, 0); a.add(b, mesh(new THREE.SphereGeometry(0.29, 18, 14), W, 0, -0.98, 0)); body.add(a); return a; });
  g.userData = { body, head, eyes, happy, arms, joy: 0, sad: 0, hit: 0 }; return g;
}

/** 자리 배치. pile·deck = [x, z] */
function plan(n, solo, round, wide) {
  if (solo) { const x = { 2: [0], 3: wide ? [-4.4, 4.4] : [-1.75, 1.75], 4: wide ? [-5.4, 0, 5.4] : [-2.95, 0, 2.95] }[n]; return [{ pile: [wide ? 1.35 : 1.3, 4.35], deck: [-1.4, 4.35] }, ...x.map((q) => ({ pile: [q, -4.8], deck: [q, -7.55], turned: true, robot: [q, -10.3] }))]; }
  if (wide) { const c = [[-4.1, 2.05, -7], [-4.1, -2.05, -7], [4.1, -2.05, 7], [4.1, 2.05, 7]].map(([x, z, d]) => ({ pile: [x, z], deck: [d, z] })); if (n === 4) return c; if (n === 2) return round ? [{ pile: [1.4, 4.2], deck: [-1.4, 4.2] }, { pile: [-1.4, -4.2], deck: [1.4, -4.2] }] : [{ pile: [-4.1, 0], deck: [-7, 0] }, { pile: [4.1, 0], deck: [7, 0] }]; return [{ pile: [1.4, 4.2], deck: [-1.4, 4.2] }, { pile: [-4.1, -1.8], deck: [-7, -1.8] }, { pile: [4.1, -1.8], deck: [7, -1.8] }]; }
  const s = (x, k) => ({ pile: [x, 4 * k], deck: [x, 6.6 * k], turned: true }); return { 2: [s(0, 1), s(0, -1)], 3: [s(0, 1), s(-2, -1), s(2, -1)], 4: [s(-2, 1), s(-2, -1), s(2, -1), s(2, 1)] }[n];
}

export class TableView {
  constructor(canvas, { still = false } = {}) {
    this.still = still; const st = (this.st = new Stage(canvas, { fov: 30, fog: null, sun: [-9, 22, 10], area: 17, hemi: 1.25, sunPower: 2.3, sky: 0xFFFFFF, floor: 0xE6D6C4, top: '#F6D9AE', bottom: '#E9B880' }));
    st.R.toneMapping = THREE.NeutralToneMapping; st.R.toneMappingExposure = 0.98;
    this.tw = []; this.t = 0; this.tags = []; this.room(); this.bell = makeBell(); st.S.add(this.bell); this.bits = new Bits(st.S, 200); this.conf = new Confetti(st.S, 220);
    this.waves = [0, 1].map(() => { const w = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72), new THREE.MeshBasicMaterial({ color: 0xFFE3A0, transparent: true, opacity: 0, depthWrite: false })); w.rotation.x = -PI / 2; w.position.y = 0.12; st.S.add(w); return w; });
    this.seats = []; this.cur = null; this.pad = { l: 0, r: 0, t: 0, b: 0 }; this.last = 0; requestAnimationFrame((m) => this.tick(m));
  }
  room() {
    const S = this.st.S, R = this.st.R, E = new THREE.Scene(); // 금속에 비칠 가게 불빛
    E.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0xC9A77C, side: THREE.BackSide }))); for (const [x, y, z, w, h, c] of [[0, 5.9, 0, 8, 5, 6], [-9, 2, 0, 1, 6, 5], [9, 1, 4, 1, 4, 3], [0, 1, 9, 9, 3, 3]]) E.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(w, h > 5 ? h : 0.2 + h, x ? 8 : 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xFFF0D0).multiplyScalar(c) })), {}).translateX(x).translateY(y).translateZ(z));
    const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(E, 0.03).texture; S.environmentIntensity = 0.55; pm.dispose();
    const fl = paint(512, 512, (c) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#F2EADC' : '#D3C2AC'; c.fillRect(x * 256, y * 256, 256, 256); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(12, 12); const f = mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: fl, roughness: 0.6 }), 0, -7, 0); f.rotation.x = -PI / 2; S.add(f);
    const room = new THREE.Group(); room.position.z = -17; S.add(room); this.wall = room;
    room.add(mesh(new THREE.PlaneGeometry(80, 34), mat(0xF6E7CC, { roughness: 1 }), 0, 9, 0), mesh(new THREE.BoxGeometry(80, 8.4, 0.5), mat(0x3F5F4C, { roughness: 0.8 }), 0, -2.8, 0.2), mesh(new THREE.BoxGeometry(80, 0.4, 0.9), mat(0x8A5637), 0, 1.5, 0.3));
    for (let i = -12; i <= 12; i++) room.add(mesh(rbox(2.5, 5.6, 0.2, 0.1), mat(0x4A6E58, { roughness: 0.8 }), i * 3.1, -2.2, 0.45));
    const plank = mat(0x9A6038, { roughness: 0.6 }), kinds = ['donut', 'fish', 'pudding', 'songpyeon'];
    for (const y of [3.3, 6.4]) { room.add(mesh(rbox(46, 0.32, 2.2, 0.1), plank, 0, y, 1.3)); for (let i = 0; i < 15; i++) { const x = -20.3 + i * 2.9, k = kinds[Math.floor(i / 2 + (y > 5 ? 1 : 0)) % 4]; if (y > 5 && Math.abs(x) < 4) continue; const p = snack(k, 1.05); p.position.set(x, y + 0.2, 1.5); if (k !== 'pudding') { p.children[0].rotation.x = 1.15; p.children[0].position.y = k === 'donut' ? 0.72 : 0.5; } room.add(p); } }
    const sign = board('간식 가게', { w: 6.4, h: 1.7, bg: '#B93A2A', fg: '#FFF3D8', edge: 0x7A3A20 }); sign.position.set(0, 7.4, 2.4); room.add(sign);
    this.lamps = [-7.4, 0, 7.4].map((x) => { const l = new THREE.Group(); l.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 14, 6), mat(0x4A3426), 0, 8.2, 0), mesh(new THREE.ConeGeometry(1.35, 1.1, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xC8432F, side: THREE.DoubleSide, roughness: 0.35 }), 0, 0.8, 0)); const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), new THREE.MeshBasicMaterial({ color: 0xFFF2C4 })); b.position.y = 0.3; l.add(b); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: paint(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, 'rgba(255,226,150,.6)'); q.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }), depthWrite: false })); h.scale.setScalar(7); l.add(h); l.position.set(x, 9.4, 5); room.add(l); return l; });
    this.st.sun.color.set(0xFFF6EA); const warm = new THREE.PointLight(0xFFD9A8, 60, 40, 1.7); warm.position.set(0, 9, -9); S.add(warm);
  }
  /** 자리 차리기 */
  set(n, solo, round, force) {
    const S = this.st.S; if (this.top) { S.remove(this.top); this.top.traverse((o) => { if (o.isMesh && o.userData.own) { o.geometry.dispose(); o.material.dispose(); } }); } this.tw = []; this.conf.hide(); this.cfg = [n, solo, round, force];
    const cv = this.st.canvas, W = cv.clientWidth - this.pad.l - this.pad.r, H = cv.clientHeight - this.pad.t - this.pad.b; this.wide = force || W > H * 1.02; this.flat = !solo;
    const P = plan(n, solo, round, this.wide), top = (this.top = new THREE.Group()); S.add(top); let hx = 0, z0 = 0, z1 = 0; for (const p of P) for (const [x, z] of [p.pile, p.deck]) { hx = Math.max(hx, Math.abs(x)); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const tw = hx * 2 + 5.4, td = z1 - z0 + 5, tz = (z0 + z1) / 2, tb = mesh(rbox(tw, td, 0.7, 1.9), new THREE.MeshStandardMaterial({ map: (this.woodTex ||= wood('#8A5636', '#54301B', 5, 0.075)), roughness: 0.42 }), 0, -0.36, tz); tb.rotation.x = -PI / 2; tb.userData.own = 1; const rim = mesh(rbox(tw + 0.5, td + 0.5, 0.5, 2.1), mat(0x5E3520, { roughness: 0.45 }), 0, -0.72, tz); rim.rotation.x = -PI / 2; rim.userData.own = 1; const leg = mesh(new THREE.CylinderGeometry(1.1, 1.6, 6, 32), mat(0x6B3A1E), 0, -4, tz); leg.userData.own = 1; leg.visible = solo; top.add(tb, rim, leg);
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
  tween(dur, fn, done, wait = 0) { this.tw.push({ t: -wait, dur: calm ? Math.min(dur, 0.12) : dur, fn, done }); }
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

  view() {
    const W = this.st.canvas.clientWidth, H = this.st.canvas.clientHeight, p = this.pad, cam = this.st.cam, c = this.scratch || (this.scratch = new THREE.PerspectiveCamera()); c.fov = cam.fov; c.aspect = W / H; c.near = 1; c.far = 300; c.clearViewOffset(); c.updateProjectionMatrix();
    const pts = []; for (const s of this.seats) { const hw = CW / 2 + 0.25, hd = CH / 2 + 0.25; for (const [x, z] of [s.pile, s.deck]) pts.push([x - hw, 0, z - hd], [x + hw, 0, z - hd], [x - hw, 0, z + hd], [x + hw, 0, z + hd]); if (s.bot) pts.push([s.robot[0] - 1.5, 5.6, s.robot[1]], [s.robot[0] + 1.5, 5.6, s.robot[1]]); }
    const rw = Math.max(60, W - p.l - p.r), rh = Math.max(60, H - p.t - p.b), v = V(0, 0, 0), at = (d) => { c.position.set(0, Math.sin(this.pitch) * d, Math.cos(this.pitch) * d); c.lookAt(0, 0, 0); c.updateMatrixWorld(); let a = 9, b = -9, e = 9, f = -9; for (const q of pts) { v.set(...q).project(c); a = Math.min(a, v.x); b = Math.max(b, v.x); e = Math.min(e, v.y); f = Math.max(f, v.y); } return [a, b, e, f]; };
    let lo = 14, hi = 120; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2, [a, b, e, f] = at(m); if (((b - a) / 2) * W > rw || ((f - e) / 2) * H > rh) lo = m; else hi = m; } const [a, b, e, f] = at(hi);
    return { d: hi, x: ((a + b) / 4 + 0.5) * W - (p.l + rw / 2), y: (0.5 - (e + f) / 4) * H - (p.t + rh / 2), p: this.pitch };
  }
  /** 3D 위치 → 화면 픽셀 */
  at(x, y, z) { const c = this.st.cam, v = V(x, y, z).project(c), W = this.st.canvas.clientWidth, H = this.st.canvas.clientHeight; return [(v.x / 2 + 0.5) * W, (0.5 - v.y / 2) * H]; }
  tick(ms) {
    requestAnimationFrame((m) => this.tick(m)); const raw = this.last ? (ms - this.last) / 1000 : 0.016, dt = Math.min(raw, 0.1), t = (this.t += dt), st = this.st; this.last = ms; if (document.hidden || !this.seats.length) return;
    const W = st.canvas.clientWidth, H = st.canvas.clientHeight, g = this.view(); if (!this.cur || calm) this.cur = g; else for (const k in g) this.cur[k] = damp(this.cur[k], g[k], 5, dt);
    const c = this.cur, sway = calm || this.flat ? 0 : Math.sin(t * 0.35) * 0.35; st.cameraTo(V(sway, Math.sin(c.p) * c.d, Math.cos(c.p) * c.d), V(0, 0, 0), 0, dt); st.cam.setViewOffset(W, H, c.x, c.y, W, H); st.cam.updateMatrixWorld(); st.aim(0, -1);
    const now = this.tw; this.tw = []; for (const w of now) { w.t += dt; if (w.t < 0) { this.tw.push(w); continue; } const v = clamp(w.t / w.dur); w.fn(v); if (v < 1) this.tw.push(w); else w.done?.(); }
    for (const s of this.seats) {
      s.mat.emissive.set(SEAT[s.i]); s.mat.emissiveIntensity = damp(s.mat.emissiveIntensity, s.on ? 0.5 : 0, 9, dt);
      if (s.bot) { const u = s.bot.userData, p = t * 1.8 + s.i * 2; u.joy = Math.max(0, u.joy - dt); u.sad = Math.max(0, u.sad - dt); u.hit = Math.max(0, u.hit - dt * 2.4); const j = u.joy > 0 && !calm ? Math.abs(Math.sin(t * 7 + s.i)) : 0; u.body.position.y = j * 0.45; u.body.scale.y = 1 + Math.sin(p) * 0.012; u.head.rotation.set(u.sad > 0 ? 0.12 : s.on ? -0.16 : -0.3, Math.sin(p * 0.5) * 0.14, Math.sin(p * 0.7) * 0.05); u.arms.forEach((a, k) => { const q = k ? 1 : -1; a.rotation.z = q * (u.joy > 0 ? 2.5 + j * 0.3 : 0.35 + Math.sin(p) * 0.04); a.rotation.x = k ? -Math.sin(u.hit * PI) * 1.9 : 0; }); const b = (t + s.i * 1.3) % 3.7 < 0.13 ? 0.12 : 1; const glad = u.joy > 0; u.eyes.forEach((e) => { e.scale.y = b; e.visible = !glad; }); u.happy.forEach((e) => { e.visible = glad; }); }
    }
    this.bits.move(dt); this.conf.move(t); this.after?.(); if (!this.mute) st.render(this.still ? 0.016 : raw);
  }
}
