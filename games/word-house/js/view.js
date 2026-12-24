// 한옥 마당 평상(3D). 규칙은 game.js, 여기는 보여 주기만 해요.
import { THREE, paint, rbox, mat, mesh, ease, rng, calm } from '../../../hub/3d/stage.js';
import { BoardStage, M, fuse, makeRobot, moveRobot } from '../../../hub/3d/boardgame.js';
import { Fx } from '../../../hub/3d/fx.js'; import { Yard } from './yard.js';
import { COLS, ROWS, read } from './game.js'; import { isVowel } from './hangul.js';
// 색의 역할: 자음은 청자 옥색, 모음은 잘 익은 감색이라 한눈에 갈라 보이고, 완성한 낱말은 한지 위에서 금빛이 돼요
export const SEAT = ['#D9583B', '#2F8F6B', '#E0A21B', '#D9708A']; const MATS = ['#F2B49E', '#A9D3BC', '#F6D98E', '#F2BECB'];
const INK = '#3A2A1E', PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), BW = COLS + 0.6, BH = ROWS + 0.6, TOP = 0.36;

/* ── 글자 그림 ── */
const cache = new Map();
function glyph(ch, color) {
  const key = ch + color; if (cache.has(key)) return cache.get(key); let ready = false; const draw = (c) => { c.clearRect(0, 0, 160, 160); c.fillStyle = color; c.font = (ch < '가' ? '140' : '118') + 'px Jua, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'; c.textBaseline = 'alphabetic'; const q = c.measureText(ch), L = q.actualBoundingBoxLeft, U = q.actualBoundingBoxAscent; c.fillText(ch, 80 - (q.actualBoundingBoxRight - L) / 2, 80 + (U - q.actualBoundingBoxDescent) / 2); }, map = paint(160, 160, draw), m = new THREE.MeshBasicMaterial({ transparent: true, map }); cache.set(key, m);
  document.fonts?.load('118px Jua', ch).then(() => { if (ready) return; ready = true; draw(map.image.getContext('2d')); map.needsUpdate = true; }); return m;
}
const plate = new THREE.PlaneGeometry(0.84, 0.84).rotateX(-PI / 2), block = rbox(0.9, 0.9, 0.34, 0.17).rotateX(-PI / 2), skins = {}, skin = (c) => (skins[c] ||= new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.45 }));
function tile(ch, bg, fg = INK) { const g = new THREE.Group(), n = new THREE.Mesh(plate, glyph(ch, fg)); n.position.y = 0.185; const b = mesh(block, skin(bg)); g.add(b, n); g.userData = { b, n }; return g; }
const repaint = (g, ch, bg, fg = INK) => { g.userData.n.material = glyph(ch, fg); g.userData.b.material = skin(bg); };
const CON = '#2F9478', VOW = '#F28A3A', PLAIN = '#FFFDF6', GOOD = '#FFDD6B';

export class HouseView extends BoardStage {
  constructor(canvas, { still = false } = {}) {
    super(canvas, { still, room: null }); const st = this.st; st.sun.color.set(0xFFF3DC); st.sun.intensity = 2.1; st.hemi.intensity = 1.75; st.hemi.groundColor.set(0xF0DFC0); st.S.environmentIntensity = 0.3; st.S.background = new THREE.Color(0xF7E8C8); this.court = new Yard(st); this.fx = new Fx(st.S); this.calm = calm; this.jolt = 0; this.zones = []; this.pitch = 1.1; this.sway = false; this.go();
  }
  /** 밝은 나무 평상 */
  deck(top, w, d, z) { const n = Math.max(5, Math.round(d / 1.5)), L = [], own = (m) => { m.userData.own = 1; top.add(m); }; for (let i = 0; i < n; i++) L.push([rbox(w, d / n - 0.07, 0.4, 0.1).rotateX(-PI / 2), i % 2 ? '#D9A265' : '#D09657', M(0, -0.22, z - d / 2 + (i + 0.5) * (d / n))]); L.push([rbox(w - 0.3, 0.6, d - 0.3, 0.1), '#A9713F', M(0, -0.62, z)]); own(mesh(fuse(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }))); }
  /** humans: 사람 수(1·2), robots: 로봇 수 */
  /** count: 조각 수, pics: 그림 줄이 들어갈 자리(칸) */
  set(humans, robots, count = 20, pics = 0) {
    this.cfg = [humans, robots, count, pics]; if (this.top) { this.st.S.remove(this.top); this.top.traverse((o) => { if (o.userData.own) o.geometry.dispose(); }); } this.tw = []; this.fx.stop();
    const cv = this.st.canvas, W = cv.clientWidth - this.pad.l - this.pad.r, H = cv.clientHeight - this.pad.t - this.pad.b, top = (this.top = new THREE.Group()); this.st.S.add(top); this.zones = [];
    const rh = robots ? 5.3 : 0, fit = (z) => Math.min(W / (z[0] * humans), H / (z[1] + rh)), TC = humans > 1 ? 7 : 6, TR = Math.ceil(count / TC), WC = count > 12 ? 5 : 4, WR = Math.ceil(count / WC), PH = pics ? 1.75 : 0, T = [Math.max(BW, TC + 0.5) + 0.5, BH + TR + PH + (robots ? 2.75 : 2.35)], S = [BW + 6.1, BH + 0.6], tall = fit(T) > fit(S), [zw, zh] = tall ? T : S; this.tall = tall;
    for (let i = 0; i < humans; i++) {
      const g = new THREE.Group(); g.position.set((i - (humans - 1) / 2) * (zw + 0.15), 0, 0); top.add(g); const bx = tall ? 0 : -zw / 2 + BW / 2 + 0.3, bz = tall ? -zh / 2 + BH / 2 + 0.3 : 0, cols = tall ? TC : WC, tx = tall ? 0 : bx + BW / 2 + 2.95, tz = tall ? bz + BH / 2 + TR / 2 + 0.27 + PH : -BH / 2 + PH + WR / 2 + 0.23;
      this.lay(g, i, zw - 0.1, zh - 0.1, 0, 0); this.paper(g, bx, bz); const tray = mesh(rbox(cols + 0.5, (tall ? TR : WR) + 0.45, 0.16, 0.3).rotateX(-PI / 2), mat(0xFFF6E0, { roughness: 0.8 }), tx, 0.1, tz); g.add(tray);
      this.zones.push({ i, g, bx, bz, tx, tz, cols, rows: tall ? TR : WR, bar: tall ? [0, tz + TR / 2 + 0.85] : [tx, tz + WR / 2 + 0.95], pic: [tx, tz - (tall ? TR : WR) / 2 - 0.23 - PH / 2], human: true });
    }
    const z0 = -zh / 2, tw = humans * (zw + 0.15); for (let k = 0; k < robots; k++) { const i = humans + k, s = tall ? 0.33 : 0.36, gap = Math.min(tw / robots, 5.2), x = (k - (robots - 1) / 2) * gap, g = new THREE.Group(); g.position.set(x, 0, z0 - (BH * s) / 2 - 0.85); g.scale.setScalar(s); top.add(g); this.lay(g, i, BW + 0.8, BH + 0.8, 0, 0); this.paper(g, 0, 0); const bot = makeRobot(SEAT[i]), u = bot.userData; u.head.remove(u.head.children.at(-1)); this.gat(u.head); bot.scale.setScalar(tall && robots > 2 ? 0.48 : 0.54); bot.position.set(x, -0.1, g.position.z - (BH * s) / 2 - 1.1); top.add(bot); this.zones.push({ i, g, bot, bx: 0, bz: 0, s }); }
    this.deck(top, tw + 1, zh + rh * 0.74 + 0.9, -rh * 0.37); this.box = [tw / 2 - (tall ? 0.12 : -0.1), z0 - rh, zh / 2 + 0.25]; this.court.fit(z0 - rh + (robots ? 4.2 : 3.4), tw / 2 + 0.5); this.pitch = robots ? (tall ? 0.94 : 0.8) : 1.02; this.cur = null; this.robots = robots;
  }
  lay(g, i, w, h, x, z) { const m = mesh(rbox(w, h, 0.08, 0.35).rotateX(-PI / 2), mat(MATS[i], { roughness: 0.95 }), x, 0.03, z); m.castShadow = false; g.add(m); }
  /** 한지 판 */
  paper(g, x, z) { const map = (this.sheet ||= paint(COLS * 96 + 58, ROWS * 96 + 58, (c) => { const W = COLS * 96 + 58, H = ROWS * 96 + 58, r = rng(3); c.fillStyle = '#FFFAEC'; c.fillRect(0, 0, W, H); for (let i = 0; i < 150; i++) { c.strokeStyle = 'rgba(196,164,108,.18)'; c.lineWidth = 1 + r(); const a = r() * W, b = r() * H; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + r() * 40, b + r() * 30 - 15, a + r() * 70 - 20, b + r() * 40 - 20); c.stroke(); } c.fillStyle = 'rgba(214,186,132,.27)'; for (let a = 0; a < COLS; a++) for (let b = 0; b < ROWS; b++) { c.beginPath(); c.roundRect(29 + a * 96 + 5, 29 + b * 96 + 5, 86, 86, 18); c.fill(); } })); const b = mesh(rbox(BW, BH, 0.2, 0.25).rotateX(-PI / 2), mat(0xE9CF9C, { roughness: 0.7 }), x, 0.13, z), p = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.12, BH - 0.12).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map, roughness: 0.95 })); p.position.set(x, 0.24, z); p.receiveShadow = true; g.add(b, p); }
  /** 갓 */
  gat(head) { const h = new THREE.Group(), m = mat(0x4A3B30, { roughness: 0.5 }), c = mat(0xE0533A, { roughness: 0.5 }); h.add(mesh(new THREE.CylinderGeometry(1.5, 1.55, 0.09, 48), m, 0, 0, 0), mesh(new THREE.CylinderGeometry(0.62, 0.74, 0.95, 40), m, 0, 0.5, 0), mesh(new THREE.CylinderGeometry(0.755, 0.765, 0.17, 40), c, 0, 0.12, 0)); h.position.set(0, 0.93, -0.1); h.rotation.set(-0.16, 0, -0.07); h.scale.setScalar(0.92); head.add(h); }
  pts() { if (!this.box) return []; const [x, a, b] = this.box, L = [[-x, 0, b], [x, 0, b], [-x, 0, a + (this.robots ? 4.4 : 0)], [x, 0, a + (this.robots ? 4.4 : 0)]]; for (const z of this.zones) if (z.bot) L.push([z.bot.position.x - 0.8, 3.3, z.bot.position.z], [z.bot.position.x + 0.8, 3.3, z.bot.position.z]); return L; }
  cellAt(z, c) { return [z.bx + (c % COLS) - (COLS - 1) / 2, z.bz + Math.floor(c / COLS) - (ROWS - 1) / 2]; }
  trayAt(z, t) { return [z.tx + (t % z.cols) - (z.cols - 1) / 2, z.tz + Math.floor(t / z.cols) - (z.rows - 1) / 2]; }
  /** 새 판: 조각이 하나씩 놓여요 */
  deal(boards) { this.boards = boards; this.zones.forEach((z, i) => { for (const o of [...(z.tiles || []), ...Object.values(z.cells || {})]) z.g.remove(o); z.cells = {}; z.tiles = z.bot ? [] : boards[i].tiles.map((j, t) => { const v = isVowel(j), o = tile(j, v ? VOW : CON, v ? '#3A2110' : '#FFFFFF'), [x, y] = this.trayAt(z, t); o.scale.setScalar(0.001); z.g.add(o); this.tween(0.35, (k) => { const e = ease(k); o.position.set(x, TOP + (1 - e) * 2.4, y); o.scale.setScalar(Math.max(0.001, e * 0.94)); }, null, 0.1 + t * 0.035); return o; }); this.pick(i, -1); }); }
  /** 판의 모습을 규칙과 맞춰요. good: 맞는 낱말이 놓인 칸들 */
  sync(i, good, from = null) {
    const z = this.zones[i], b = this.boards[i], on = new Set(b.cells.flat()); if (!z) return; z.tiles.forEach((o, t) => { const show = !on.has(t); if (show && !o.visible) { o.visible = true; this.tween(0.22, (k) => o.scale.setScalar(0.5 + 0.44 * ease(k))); } else if (!show && o.visible) { o.visible = false; } });
    b.cells.forEach((l, c) => { const x = l.length ? read(b, c) : null; let o = z.cells[c]; if (!x) { if (o) { z.g.remove(o); delete z.cells[c]; } return; } const bg = good.has(c) ? GOOD : PLAIN, [px, pz] = this.cellAt(z, c); if (!o) { o = z.cells[c] = tile(x.ch, bg); o.position.set(px, TOP + 0.08, pz); z.g.add(o); } const same = o.userData.ch === x.ch; repaint(o, x.ch, bg, x.full ? INK : '#A2825C'); o.userData.ch = x.ch; if (!same) this.tween(0.24, (k) => { const s = 1 + Math.sin(k * PI) * 0.2; o.scale.setScalar(s); o.position.y = TOP + 0.08 + Math.sin(k * PI) * 0.35; }); });
    if (from !== null && !calm) { const [t, c] = from, a = this.trayAt(z, t), e = this.cellAt(z, c), j = b.tiles[t], v = isVowel(j), o = tile(j, v ? VOW : CON, v ? '#3A2110' : '#FFFFFF'); z.g.add(o); this.tween(0.2, (k) => { o.position.set(a[0] + (e[0] - a[0]) * k, TOP + 0.5 + Math.sin(k * PI) * 1.1, a[1] + (e[1] - a[1]) * k); o.scale.setScalar(1 - k * 0.35); }, () => z.g.remove(o)); }
  }
  /** 고른 칸 테두리 */
  pick(i, c) { const z = this.zones[i]; if (!z || z.bot) return; if (!z.ring) { z.ring = new THREE.Mesh(new THREE.ShapeGeometry((() => { const f = (s, w, r) => { s.moveTo(-w + r, -w); s.lineTo(w - r, -w); s.quadraticCurveTo(w, -w, w, -w + r); s.lineTo(w, w - r); s.quadraticCurveTo(w, w, w - r, w); s.lineTo(-w + r, w); s.quadraticCurveTo(-w, w, -w, w - r); s.lineTo(-w, -w + r); s.quadraticCurveTo(-w, -w, -w + r, -w); return s; }, s = f(new THREE.Shape(), 0.56, 0.24); s.holes.push(f(new THREE.Path(), 0.45, 0.17)); return s; })()).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: SEAT[i] })); z.g.add(z.ring); } z.ring.visible = c >= 0; if (c >= 0) { const [x, y] = this.cellAt(z, c); z.ring.position.set(x, 0.262, y); } }
  lift(i, c, on, wx, wz) { const o = this.zones[i].cells[c]; if (!o) return; const [x, z] = on ? [wx, wz] : this.cellAt(this.zones[i], c); o.position.set(x, TOP + (on ? 0.8 : 0.08), z); }
  /** 화면의 점이 그 자리의 어디인지 */
  ground(i, px, py) { const cv = this.st.canvas, r = (this.ray ||= new THREE.Raycaster()), p = V(0, 0, 0); r.setFromCamera(new THREE.Vector2((px / cv.clientWidth) * 2 - 1, 1 - (py / cv.clientHeight) * 2), this.st.cam); if (!r.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -TOP), p)) return null; const z = this.zones[i]; z.g.worldToLocal(p); const c = Math.round(p.x - z.bx + (COLS - 1) / 2), q = Math.round(p.z - z.bz + (ROWS - 1) / 2); return { x: p.x, z: p.z, cell: c >= 0 && c < COLS && q >= 0 && q < ROWS ? q * COLS + c : -1 }; }
  /** 자리 안의 점 → 화면 [x, y, 한 칸 크기] */
  spot(i, x, z) { const g = this.zones[i].g, a = g.localToWorld(V(x, TOP, z)), b = g.localToWorld(V(x + 1, TOP, z)), p = this.at(a.x, a.y, a.z), q = this.at(b.x, b.y, b.z); return [p[0], p[1], q[0] - p[0]]; }
  cheer(i, cells) { const z = this.zones[i]; for (const c of cells) { const [x, y] = this.cellAt(z, c), p = z.g.localToWorld(V(x, 0.7, y)); this.fx.calm = this.calm; this.fx.burst(p.x, p.y + 0.2, p.z, { n: z.bot ? 5 : 20, colors: [0xFFC21F, 0xF28A3A, 0xE0573F, 0x2FA37C], power: 4.4 * (z.s || 1), size: 0.17 * (z.s ? 0.6 : 1) }); if (!this.calm) this.fx.ring(p.x, 0.5, p.z, 1.7 * (z.s || 1), '#F2A93B'); this.bits.add(p.x, p.y, p.z, { n: z.bot ? 3 : 7, color: [0xFFD23F, 0xF28A3A, 0x53B597], power: 3 * (z.s || 1), up: 5, size: 0.13 * (z.s ? 0.6 : 1), life: 0.8 }); } if (z.bot) z.bot.userData.joy = 1; else if (!this.calm) this.jolt = 0.2; }
  party(who) { this.fx.party(this.t, { y: -2, z: 0, w: 20 }); this.show = 0; this.zones.forEach((z) => { if (z.bot && who.includes(z.i)) z.bot.userData.joy = 99; }); }
  step(dt, t) {
    this.court.move(t, this.calm); this.fx.calm = this.calm; this.fx.move(dt, t); this.jolt = Math.max(0, this.jolt - dt); this.st.canvas.style.transform = this.jolt ? `translate(${(Math.sin(t * 90) * this.jolt * 14).toFixed(1)}px, ${(Math.cos(t * 77) * this.jolt * 10).toFixed(1)}px)` : '';
    if (this.fx.on && !this.calm && (this.show -= dt) <= 0) { this.show = 0.7; const x = (Math.random() * 2 - 1) * this.court.half, z = this.court.back + 2 + Math.random() * 6; this.fx.burst(x, 4.5, z, { n: 34, colors: [0xFFC21F, 0xE0573F, 0x2FA37C, 0xF28A3A], power: 7, size: 0.2, life: 1.3 }); this.fx.ring(x, 4.5, z, 2.6, '#F2A93B', { stand: true }); }
    this.zones.forEach((z, i) => z.bot && moveRobot(z.bot, t, dt, i)); }
}
