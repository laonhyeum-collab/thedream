// 한옥 마당 평상(3D). 규칙은 game.js, 여기는 보여 주기만 해요.
import { THREE, paint, rbox, mat, mesh, ease, rng, calm } from '../../../hub/3d/stage.js';
import { BoardStage, M, fuse, makeRobot, moveRobot } from '../../../hub/3d/boardgame.js';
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
    super(canvas, { still, room: null }); const st = this.st; st.sun.color.set(0xFFF3DC); st.sun.intensity = 2.1; st.hemi.intensity = 1.75; st.hemi.groundColor.set(0xF0DFC0); st.S.environmentIntensity = 0.3; st.S.background = new THREE.Color(0xF7E8C8); this.zones = []; this.pitch = 1.1; this.sway = false; this.go();
  }
  /** 한옥 마당: 흙마당, 기와 담장, 한옥 채, 감나무, 장독대 */
  yard(back) {
    if (this.court) { this.court.position.z = back; return; } const y = (this.court = new THREE.Group()), r = rng(8), S = this.st.S, L = [], box = (w, h, d, c, x, a, z, q = 0.06) => L.push([rbox(w, h, d, q), c, M(x, a, z)]); S.add(y); y.position.z = back;
    const soil = paint(512, 512, (c) => { c.fillStyle = '#E9D5AC'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { c.fillStyle = i % 2 ? 'rgba(255,246,220,.35)' : 'rgba(190,150,96,.16)'; c.beginPath(); c.ellipse(20 + r() * 472, 20 + r() * 472, 2 + r() * 8, 2 + r() * 5, r() * 3, 0, 7); c.fill(); } }); soil.wrapS = soil.wrapT = THREE.RepeatWrapping; soil.repeat.set(9, 7); const f = mesh(new THREE.PlaneGeometry(160, 110), new THREE.MeshStandardMaterial({ map: soil, roughness: 1 }), 0, -1.3, 20); f.rotation.x = -PI / 2; f.castShadow = false; y.add(f);
    const roof = (w, x, a, z, d, up) => { const n = Math.round(w / 0.62); L.push([rbox(w, 0.2, d * 1.12, 0.05), '#6E7D70', M(x, a, z, up)]); for (let i = 0; i < n; i++) L.push([new THREE.CylinderGeometry(0.2, 0.2, d * 1.14, 10), i % 2 ? '#7F8F81' : '#879889', M(x - w / 2 + (i + 0.5) * (w / n), a + 0.12, z, PI / 2 + up)]); L.push([rbox(w + 0.5, 0.5, 0.5, 0.2), '#5D6B60', M(x, a + Math.sin(Math.abs(up)) * d * 0.55 + 0.15, z - Math.cos(up) * d * 0.55)]); };
    // 담장
    box(90, 3.1, 0.9, '#F8EEDA', 0, 0.2, -11.5); box(90, 0.7, 1, '#CDB48C', 0, -1, -11.4); roof(90, 0, 2.05, -11.1, 1.9, 0.38);
    // 한옥 채(왼쪽 뒤)와 대청문
    box(15, 0.8, 5, '#D8C7A6', 0, -0.95, -7.6); box(14, 4.4, 3.4, '#FFF7E6', 0, 1.6, -8.4); for (const x of [-6.9, -4.1, -1.4, 1.4, 4.1, 6.9]) box(0.42, 4.7, 0.42, '#B4794A', x, 1.6, -6.6, 0.1); box(14.4, 0.42, 0.5, '#B4794A', 0, 3.8, -6.6); box(14.4, 0.32, 0.5, '#B4794A', 0, -0.4, -6.6); for (const x of [-5.5, -2.75, 0, 2.75, 5.5]) { box(2.15, 3.6, 0.12, '#6FAE94', x, 1.7, -6.64, 0.04); for (const s of [-0.5, 0.5]) { box(0.86, 2.3, 0.1, '#FFFCF0', x + s, 2.15, -6.56, 0.03); box(0.05, 2.3, 0.05, '#6FAE94', x + s, 2.15, -6.48, 0.01); for (const q of [1.55, 2.15, 2.75]) box(0.86, 0.05, 0.05, '#6FAE94', x + s, q, -6.48, 0.01); } } roof(17.4, 0, 5, -6.6, 4.6, 0.5);
    // 장독대
    for (const [x, z, s] of [[10.2, -6.6, 1.15], [12, -7.3, 1.4], [11.6, -5.2, 0.85], [13.7, -5.9, 1.05]]) { L.push([new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.86, 0.7], [0.8, 1.25], [0.52, 1.5], [0.56, 1.6], [0, 1.6]].map(([a, b]) => new THREE.Vector2(a, b)), 28), '#A8623C', M(x, -1.25, z, 0, 0, 0, s)], [new THREE.SphereGeometry(0.62, 24, 12, 0, PI * 2, 0, PI / 2), '#8E4F30', M(x, -1.25 + 1.55 * s, z, 0, 0, 0, [s, s * 0.45, s])]); }
    // 감나무
    const leaf = new THREE.IcosahedronGeometry(1, 3), ball = new THREE.SphereGeometry(0.3, 14, 10); for (const [x, z, k] of [[-12.5, -6.4, 1], [18.5, -8, 1.15], [-20, -5, 1.2]]) { L.push([new THREE.CylinderGeometry(0.28 * k, 0.45 * k, 4.4 * k, 12), '#9A6A44', M(x, 0.6, z)]); for (const [a, b, c, q] of [[0, 4.2, 0, 1.9], [1.5, 3.5, 0.5, 1.4], [-1.5, 3.6, 0.4, 1.45], [0.4, 3.3, 1.2, 1.3]]) L.push([leaf, ['#8DB56A', '#A3C478', '#7DA85E'][Math.floor(r() * 3)], M(x + a * k, b * k, z + c * k, 0, 0, 0, q * k)]); for (let i = 0; i < 11; i++) { const a = r() * PI * 2; L.push([ball, '#F5862E', M(x + Math.cos(a) * (1 + r() * 1.7) * k, (2.7 + r() * 2.4) * k, z + (1.75 + r() * 0.5) * k)]); } }
    y.add(mesh(fuse(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })));
  }
  /** 밝은 나무 평상 */
  deck(top, w, d, z) { const n = Math.max(5, Math.round(d / 1.5)), L = [], own = (m) => { m.userData.own = 1; top.add(m); }; for (let i = 0; i < n; i++) L.push([rbox(w, d / n - 0.07, 0.4, 0.1).rotateX(-PI / 2), i % 2 ? '#D9A265' : '#D09657', M(0, -0.22, z - d / 2 + (i + 0.5) * (d / n))]); L.push([rbox(w - 0.3, 0.6, d - 0.3, 0.1), '#A9713F', M(0, -0.62, z)]); own(mesh(fuse(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }))); }
  /** humans: 사람 수(1·2), robots: 로봇 수 */
  set(humans, robots) {
    this.cfg = [humans, robots]; if (this.top) { this.st.S.remove(this.top); this.top.traverse((o) => { if (o.userData.own) o.geometry.dispose(); }); } this.tw = []; this.conf.hide();
    const cv = this.st.canvas, W = cv.clientWidth - this.pad.l - this.pad.r, H = cv.clientHeight - this.pad.t - this.pad.b, top = (this.top = new THREE.Group()); this.st.S.add(top); this.zones = [];
    const rh = robots ? 5.3 : 0, fit = (z) => Math.min(W / (z[0] * humans), H / (z[1] + rh)), TC = humans > 1 ? 7 : 6, TR = Math.ceil(20 / TC), T = [Math.max(BW, TC + 0.5) + 0.5, BH + TR + (robots ? 2.75 : 2.35)], S = [BW + 5.4, BH + 0.6], tall = fit(T) > fit(S), [zw, zh] = tall ? T : S; this.tall = tall;
    for (let i = 0; i < humans; i++) {
      const g = new THREE.Group(); g.position.set((i - (humans - 1) / 2) * (zw + 0.15), 0, 0); top.add(g); const bx = tall ? 0 : -zw / 2 + BW / 2 + 0.3, bz = tall ? -zh / 2 + BH / 2 + 0.3 : 0, cols = tall ? TC : 4, tx = tall ? 0 : bx + BW / 2 + 2.45, tz = tall ? bz + BH / 2 + TR / 2 + 0.27 : -0.65;
      this.lay(g, i, zw - 0.1, zh - 0.1, 0, 0); this.paper(g, bx, bz); const tray = mesh(rbox(cols + 0.5, (tall ? TR : 5) + 0.45, 0.16, 0.3).rotateX(-PI / 2), mat(0xFFF6E0, { roughness: 0.8 }), tx, 0.1, tz); g.add(tray);
      this.zones.push({ i, g, bx, bz, tx, tz, cols, rows: tall ? TR : 5, bar: tall ? [0, tz + TR / 2 + 0.85] : [tx, tz + 3.5], tag: [0, 0], human: true });
    }
    const z0 = -zh / 2, tw = humans * (zw + 0.15); for (let k = 0; k < robots; k++) { const i = humans + k, s = tall ? 0.33 : 0.36, gap = Math.min(tw / robots, 5.2), x = (k - (robots - 1) / 2) * gap, g = new THREE.Group(); g.position.set(x, 0, z0 - (BH * s) / 2 - 0.85); g.scale.setScalar(s); top.add(g); this.lay(g, i, BW + 0.8, BH + 0.8, 0, 0); this.paper(g, 0, 0); const bot = makeRobot(SEAT[i]), u = bot.userData; u.head.remove(u.head.children.at(-1)); this.gat(u.head); bot.scale.setScalar(tall && robots > 2 ? 0.48 : 0.54); bot.position.set(x, -0.1, g.position.z - (BH * s) / 2 - 1.1); top.add(bot); this.zones.push({ i, g, bot, bx: 0, bz: 0, s }); }
    this.deck(top, tw + 1, zh + rh * 0.74 + 0.9, -rh * 0.37); this.box = [tw / 2 - (tall ? 0.12 : -0.1), z0 - rh, zh / 2 + 0.25]; this.yard(z0 - rh + (robots ? 4.2 : 3.4)); this.pitch = robots ? (tall ? 0.94 : 0.8) : 1.02; this.cur = null; this.robots = robots;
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
  deal(boards) { this.boards = boards; this.zones.forEach((z, i) => { for (const o of [...(z.tiles || []), ...Object.values(z.cells || {})]) z.g.remove(o); z.cells = {}; z.tiles = z.bot ? [] : boards[i].tiles.map((j, t) => { const v = isVowel(j), o = tile(j, v ? VOW : CON, v ? '#3A2110' : '#FFFFFF'), [x, y] = this.trayAt(z, t); o.scale.setScalar(0.001); z.g.add(o); this.tween(0.35, (k) => { const e = ease(k); o.position.set(x, TOP + (1 - e) * 2.4, y); o.scale.setScalar(Math.max(0.001, e * 0.94)); }, null, 0.1 + t * 0.035); return o; }); this.pick(i, -1); this.guide(i, null); }); }
  /** 판의 모습을 규칙과 맞춰요. good: 맞는 낱말이 놓인 칸들 */
  sync(i, good, from = null) {
    const z = this.zones[i], b = this.boards[i], on = new Set(b.cells.flat()); if (!z) return; z.tiles.forEach((o, t) => { const show = !on.has(t); if (show && !o.visible) { o.visible = true; this.tween(0.22, (k) => o.scale.setScalar(0.5 + 0.44 * ease(k))); } else if (!show && o.visible) { o.visible = false; } });
    b.cells.forEach((l, c) => { const x = l.length ? read(b, c) : null; let o = z.cells[c]; if (!x) { if (o) { z.g.remove(o); delete z.cells[c]; } return; } const bg = good.has(c) ? GOOD : PLAIN, [px, pz] = this.cellAt(z, c); if (!o) { o = z.cells[c] = tile(x.ch, bg); o.position.set(px, TOP + 0.08, pz); z.g.add(o); } const same = o.userData.ch === x.ch; repaint(o, x.ch, bg, x.full ? INK : '#A2825C'); o.userData.ch = x.ch; if (!same) this.tween(0.24, (k) => { const s = 1 + Math.sin(k * PI) * 0.2; o.scale.setScalar(s); o.position.y = TOP + 0.08 + Math.sin(k * PI) * 0.35; }); });
    if (from !== null && !calm) { const [t, c] = from, a = this.trayAt(z, t), e = this.cellAt(z, c), j = b.tiles[t], v = isVowel(j), o = tile(j, v ? VOW : CON, v ? '#3A2110' : '#FFFFFF'); z.g.add(o); this.tween(0.2, (k) => { o.position.set(a[0] + (e[0] - a[0]) * k, TOP + 0.5 + Math.sin(k * PI) * 1.1, a[1] + (e[1] - a[1]) * k); o.scale.setScalar(1 - k * 0.35); }, () => z.g.remove(o)); }
  }
  /** 고른 칸 테두리 */
  pick(i, c) { const z = this.zones[i]; if (!z || z.bot) return; if (!z.ring) { z.ring = new THREE.Mesh(new THREE.ShapeGeometry((() => { const f = (s, w, r) => { s.moveTo(-w + r, -w); s.lineTo(w - r, -w); s.quadraticCurveTo(w, -w, w, -w + r); s.lineTo(w, w - r); s.quadraticCurveTo(w, w, w - r, w); s.lineTo(-w + r, w); s.quadraticCurveTo(-w, w, -w, w - r); s.lineTo(-w, -w + r); s.quadraticCurveTo(-w, -w, -w + r, -w); return s; }, s = f(new THREE.Shape(), 0.56, 0.24); s.holes.push(f(new THREE.Path(), 0.45, 0.17)); return s; })()).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: SEAT[i] })); z.g.add(z.ring); } z.ring.visible = c >= 0; if (c >= 0) { const [x, y] = this.cellAt(z, c); z.ring.position.set(x, 0.262, y); } }
  /** 도움: 지을 낱말을 흐리게 보여 주고, 다음 조각에 테두리를 둘러요 */
  guide(i, g, tile = -1) {
    const z = this.zones[i]; if (!z || z.bot) return; for (const o of z.ghost || []) z.g.remove(o); z.ghost = []; const old = z.tiles?.[z.hint]; if (old && z.hint !== tile) old.position.y = TOP; z.hint = tile;
    if (g) g.cells.forEach((c, k) => { if (z.cells[c]) return; const o = new THREE.Mesh(plate, glyph(g.w[k], '#C08A45')), [x, y] = this.cellAt(z, c); o.position.set(x, 0.265, y); z.g.add(o); z.ghost.push(o); });
    if (!z.halo && z.ring) { z.halo = new THREE.Mesh(z.ring.geometry, new THREE.MeshBasicMaterial({ color: 0xE0533A })); z.g.add(z.halo); } if (z.halo) { z.halo.visible = tile >= 0; if (tile >= 0) { const [x, y] = this.trayAt(z, tile); z.halo.position.set(x, 0.24, y); } }
  }
  lift(i, c, on, wx, wz) { const o = this.zones[i].cells[c]; if (!o) return; const [x, z] = on ? [wx, wz] : this.cellAt(this.zones[i], c); o.position.set(x, TOP + (on ? 0.8 : 0.08), z); }
  /** 화면의 점이 그 자리의 어디인지 */
  ground(i, px, py) { const cv = this.st.canvas, r = (this.ray ||= new THREE.Raycaster()), p = V(0, 0, 0); r.setFromCamera(new THREE.Vector2((px / cv.clientWidth) * 2 - 1, 1 - (py / cv.clientHeight) * 2), this.st.cam); if (!r.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -TOP), p)) return null; const z = this.zones[i]; z.g.worldToLocal(p); const c = Math.round(p.x - z.bx + (COLS - 1) / 2), q = Math.round(p.z - z.bz + (ROWS - 1) / 2); return { x: p.x, z: p.z, cell: c >= 0 && c < COLS && q >= 0 && q < ROWS ? q * COLS + c : -1 }; }
  /** 자리 안의 점 → 화면 [x, y, 한 칸 크기] */
  spot(i, x, z) { const g = this.zones[i].g, a = g.localToWorld(V(x, TOP, z)), b = g.localToWorld(V(x + 1, TOP, z)), p = this.at(a.x, a.y, a.z), q = this.at(b.x, b.y, b.z); return [p[0], p[1], q[0] - p[0]]; }
  cheer(i, cells) { const z = this.zones[i]; for (const c of cells) { const [x, y] = this.cellAt(z, c), p = z.g.localToWorld(V(x, 0.7, y)); this.bits.add(p.x, p.y, p.z, { n: z.bot ? 3 : 7, color: [0xFFD23F, 0xF28A3A, 0x53B597], power: 3 * (z.s || 1), up: 5, size: 0.13 * (z.s ? 0.6 : 1), life: 0.8 }); } if (z.bot) z.bot.userData.joy = 1; }
  party(who) { this.conf.start(0, -2, 0, 20, this.t); this.zones.forEach((z) => { if (z.bot && who.includes(z.i)) z.bot.userData.joy = 99; }); }
  step(dt, t) { if (!calm) for (const z of this.zones) { const o = z.hint >= 0 && z.tiles?.[z.hint]; if (o?.visible && this.cur !== null && o.scale.x > 0.9) o.position.y = TOP + Math.abs(Math.sin(t * 3)) * 0.28; } this.zones.forEach((z, i) => z.bot && moveRobot(z.bot, t, dt, i)); }
}
