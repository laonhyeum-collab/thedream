// 도시락 식탁(3D). 규칙은 game.js, 여기는 보여 주기와 손가락으로 옮기기만 해요.
import { THREE, paint, rbox, mat, mesh, damp, ease, rng } from '../../../hub/3d/stage.js';
import { BoardStage, M, fuse, makeRobot, moveRobot } from '../../../hub/3d/boardgame.js';
import { food, outline, path, area } from './foods.js';
import { flip, flips, SHAPES, turn, fits, put, lift, taken } from './game.js';
// 색의 역할: 반찬이 가장 선명하고, 빈칸은 짙은 남색이라 모양이 한눈에 보이고, 배경은 화창한 소풍날이에요
const SEAT = ['#FF7F5C', '#3FAE6A', '#FFB92E', '#F2719A'], MAT = ['#FFA184', '#7CCB8C', '#FFD05E', '#F79BB8'];
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), TRAY = 0.8;
export const SYMBOL = ['별', '하트', '구름', '달', '꽃', '물방울'];
const SIGN = ['#FFB92E', '#F0567E', '#4C9BD6', '#FF8A3C', '#E8553F', '#35A66A'];
export function drawSymbol(c, i, x, y, r) {
  c.fillStyle = SIGN[i]; c.beginPath();
  if (i === 0) for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k * PI) / 5, q = k % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  if (i === 1) { c.moveTo(x, y + r * 0.9); c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r * 0.9); }
  if (i === 2) { for (const [a, b, q] of [[-0.5, 0.15, 0.42], [0, -0.2, 0.55], [0.52, 0.12, 0.45], [0, 0.25, 0.4]]) { c.moveTo(x + (a + q) * r, y + b * r); c.arc(x + a * r, y + b * r, q * r, 0, 7); } }
  if (i === 3) { c.arc(x, y, r * 0.9, 0.9, 5.4); c.arc(x + r * 0.42, y - r * 0.2, r * 0.72, 4.9, 1.35, true); }
  if (i === 4) for (let k = 0; k < 5; k++) { const a = -PI / 2 + (k * PI * 2) / 5, X = x + Math.cos(a) * r * 0.55, Y = y + Math.sin(a) * r * 0.55; c.moveTo(X + r * 0.42, Y); c.arc(X, Y, r * 0.42, 0, 7); }
  if (i === 5) { c.moveTo(x, y - r); c.bezierCurveTo(x + r * 0.3, y - r * 0.4, x + r * 0.75, y, x + r * 0.7, y + r * 0.35); c.arc(x, y + r * 0.3, r * 0.7, 0, PI); c.bezierCurveTo(x - r * 0.75, y, x - r * 0.3, y - r * 0.4, x, y - r); }
  c.fill(); if (i === 4) { c.fillStyle = '#FFE28A'; c.beginPath(); c.arc(x, y, r * 0.3, 0, 7); c.fill(); }
}
const UP = [[0, 0, PI / 2], [0, 0, -PI / 2], [0, 0, 0], [PI, 0, 0], [-PI / 2, 0, 0], [PI / 2, 0, 0]]; // 그 면이 위로 오게

export class LunchView extends BoardStage {
  constructor(canvas, { still = false } = {}) {
    super(canvas, { still, room: null }); this.st.sun.color.set(0xFFFDF6); this.st.sun.intensity = 1.9; this.st.hemi.intensity = 2; this.st.S.environmentIntensity = 0.3; this.st.hemi.groundColor.set(0xEAF0E6); this.st.S.background = new THREE.Color(0x79B95C);
    this.zones = []; this.fingers = new Map(); this.pitch = 1.1; this.sway = false; this.makeDie(); this.go();
  }
  /** 체크무늬 돗자리 */
  cloth(top, w, d, z) {
    const tex = (this.check ||= paint(256, 256, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(58,140,214,.5)'; c.fillRect(0, 0, 128, 256); c.fillRect(0, 0, 256, 128); })); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(0.62, 0.62);
    const m = mesh(rbox(w, d, 0.14, 0.9), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), 0, -0.07, z), e = mesh(rbox(w + 0.4, d + 0.4, 0.1, 1.05), mat(0xFFFFFC, { roughness: 0.95 }), 0, -0.1, z); m.rotation.x = e.rotation.x = -PI / 2; m.userData.own = e.userData.own = 1; top.add(e, m);
  }
  /** 잔디밭: 연한 풀·꽃·둥근 나무·소풍 바구니 */
  garden(back) {
    if (this.yard) { this.yard.position.z = back; return; } const S = this.st.S, y = (this.yard = new THREE.Group()), r = rng(12); S.add(y); y.position.z = back;
    const lawn = mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshStandardMaterial({ map: (() => { const t = paint(512, 512, (c) => { c.fillStyle = '#79B95C'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(190,220,130,.26)' : 'rgba(70,160,70,.18)'; const [x, y, a, b, q] = [r() * 512, r() * 512, 40 + r() * 60, 24 + r() * 34, r() * 3]; for (const u of [-512, 0, 512]) for (const v of [-512, 0, 512]) { c.beginPath(); c.ellipse(x + u, y + v, a, b, q, 0, 7); c.fill(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 5); return t; })(), roughness: 1 }), 0, -0.16, 10); lawn.rotation.x = -PI / 2; lawn.castShadow = false; y.add(lawn);
    const pet = new THREE.SphereGeometry(0.17, 10, 8), col = ['#FFFFFF', '#FF9FBD', '#FFE066'], parts = [], bush = []; for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 60, z = -9 + r() * 38; if (Math.abs(x) < 11 && z > -1) continue; const c = col[i % 3]; for (let k = 0; k < 5; k++) { const a = (k / 5) * PI * 2; parts.push([pet, c, M(x + Math.cos(a) * 0.2, -0.04, z + Math.sin(a) * 0.2, 0, 0, 0, [1, 0.5, 1])]); } parts.push([pet, '#FFB92E', M(x, 0, z, 0, 0, 0, [0.75, 0.6, 0.75])]); }
    const leaf = new THREE.IcosahedronGeometry(1, 3); for (const [x, z, s] of [[-13, -4, 1.9], [-9, -7, 2.6], [-3.5, -8.4, 2.2], [3, -8.6, 2.5], [9, -6.8, 2.8], [13.5, -3.6, 1.9], [-18, -1, 2.4], [19, -1, 2.5]]) for (const [a, b, c, q] of [[0, 0.7, 0, 1], [0.9, 0.4, 0.3, 0.72], [-0.9, 0.45, 0.2, 0.76]]) bush.push([leaf, ['#5DB552', '#79C65A', '#4AA552'][Math.floor(r() * 3)], M(x + a * s, b * s - 0.3, z + c * s, 0, 0, 0, q * s)]);
    for (const L of [parts, bush]) { const m = mesh(fuse(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); y.add(m); }
  }
  makeDie() { const ms = SYMBOL.map((_, i) => new THREE.MeshStandardMaterial({ roughness: 0.35, map: paint(256, 256, (c) => { c.fillStyle = '#FFFCF2'; c.fillRect(0, 0, 256, 256); drawSymbol(c, i, 128, 128, 82); }) })), g = new THREE.Group(), body = mesh(rbox(2.3, 2.3, 2.3, 0.34), mat(0xFFFCF2, { roughness: 0.35 })); g.add(body); const at = [[1, 0, 0, 0, PI / 2], [-1, 0, 0, 0, -PI / 2], [0, 1, 0, -PI / 2, 0], [0, -1, 0, PI / 2, 0], [0, 0, 1, 0, 0], [0, 0, -1, 0, PI]]; at.forEach(([x, y, z, a, b], i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.72), ms[i]); p.position.set(x * 1.158, y * 1.158, z * 1.158); p.rotation.set(a, b, 0); g.add(p); }); g.visible = false; this.st.S.add(g); this.die = g; }
  /** 자리 차리기. humans: 사람 수, robots: 로봇 수, size: [도시락 가로칸, 세로칸] */
  set(humans, robots, size, { round = false } = {}) {
    this.cfg = [humans, robots, size, { round }]; if (this.top) { this.st.S.remove(this.top); this.top.traverse((o) => { if (o.userData.own) o.geometry.dispose(); }); } this.tw = []; this.conf.hide(); this.fingers.clear(); this.die.visible = false;
    const cv = this.st.canvas, W = cv.clientWidth - this.pad.l - this.pad.r, H = cv.clientHeight - this.pad.t - this.pad.b, top = (this.top = new THREE.Group()), BW = size[0] + 1.1, BH = size[1] + 1.1; this.st.S.add(top); this.size = size;
    const cols = humans === 1 ? 1 : humans === 2 ? (round ? 1 : 2) : round ? 2 : W > H * 1.7 ? humans : 2, rows = Math.ceil(humans / cols), rh = robots ? 5.4 : 0, box = (tall) => (tall ? [BW + 0.5, BH + 5.9] : [BW + 6.5, Math.max(BH, 6.4) + 0.7]), room = (b) => Math.min(W / (b[0] * cols), H / (b[1] * rows + rh)), tall = room(box(true)) > room(box(false)), [zw, zh] = box(tall); this.tall = tall; this.zw = zw; this.zh = zh;
    const z0 = -(zh * rows) / 2; this.zones = [];
    for (let i = 0; i < humans; i++) { // 1번은 아래 왼쪽부터
      const far = round && (humans === 2 ? i === 1 : i === 1 || i === 2), col = cols === 1 ? 0 : humans === 2 || cols > 2 ? i : round ? [0, 0, 1, 1][i] : i % 2, row = round ? (far ? 0 : rows - 1) : cols >= humans ? 0 : i < 2 ? 0 : 1, g = new THREE.Group(); g.position.set((col - (cols - 1) / 2) * zw, 0, z0 + zh * (row + 0.5)); if (far) g.rotation.y = PI; top.add(g);
      const bx = tall ? 0 : -zw / 2 + BW / 2 + 0.25, bz = tall ? -zh / 2 + BH / 2 + 0.3 : 0, tx = tall ? 0 : bx + BW / 2 + 3.1, tz = tall ? bz + BH / 2 + 2 : -0.85;
      const mt = mesh(rbox(zw - 0.3, zh - 0.3, 0.06, 0.6), mat(MAT[i], { roughness: 0.95 }), 0, 0.03, 0); mt.rotation.x = -PI / 2; mt.castShadow = false; const tr = mesh(rbox(tall ? BW : 5.7, tall ? 3.7 : 4.4, 0.08, 0.5), mat(0xFFFFFA, { roughness: 0.8 }), tx, 0.06, tz); tr.rotation.x = -PI / 2; tr.castShadow = false; g.add(mt, tr);
      this.zones.push({ i, g, far, bx, bz, BW, BH, tx, tz, tw: tall ? BW : 5.7, th: tall ? 3.7 : 4.4, btn: tall ? [1.35, tz + 2.75] : [tx, tz + 3.15], tag: tall ? [-zw / 2 + (zw < 7 ? 1.3 : 1.6), tz + 2.75] : [bx, bz + BH / 2 + (size[1] < 5 ? 0.62 : 0.3)], s: 1, sel: -1 });
    }
    for (let k = 0; k < robots; k++) { const i = humans + k, s = robots > 2 || tall ? 0.36 : 0.42, gap = Math.min((zw + 0.6) / robots, BW * s + 2.4), x = (k - (robots - 1) / 2) * gap, g = new THREE.Group(); g.position.set(x, 0, z0 - BH * s * 0.5 - 0.35); g.scale.setScalar(s); top.add(g); const mt = mesh(rbox(BW + 0.7, BH + 0.7, 0.06, 0.6), mat(MAT[i], { roughness: 0.95 }), 0, 0.03, 0); mt.rotation.x = -PI / 2; g.add(mt); const bot = makeRobot(SEAT[i]); bot.scale.setScalar(0.56); bot.position.set(x, -0.2, g.position.z - BH * s * 0.5 - 1.15); bot.rotation.x = -0.3; top.add(bot); this.zones.push({ i, g, bot, bx: 0, bz: 0, BW, BH, tx: 0, tz: -3, tw: 4, th: 3, s, sel: -1 }); }
    const w = Math.max(zw * cols, 0), d = zh * rows + rh * 0.62; this.cloth(top, w + 1.5, d + 1.3, -rh * 0.31); this.box = [w / 2, z0 - rh, -z0]; this.garden(z0 - rh); this.pitch = robots ? 0.94 : 1.2; this.cur = null;
  }
  pts() { if (!this.box) return []; const [x, a, b] = this.box, L = [[-x, 0, b], [x, 0, b], [-x, 0, a + (this.zones.some((z) => z.bot) ? 5.4 : -0.35)], [x, 0, a + (this.zones.some((z) => z.bot) ? 5.4 : -0.35)]]; for (const z of this.zones) if (z.bot) L.push([z.bot.position.x - 0.9, 3.5, z.bot.position.z], [z.bot.position.x + 0.9, 3.5, z.bot.position.z]); return L; }
  /** 새 도시락 올리기 */
  deal(boards) {
    this.zones.forEach((z, i) => {
      if (z.box) z.g.remove(z.box); z.ps?.forEach((p) => z.g.remove(p.o)); const b = (z.b = boards[i]), g = (z.box = new THREE.Group()), cells = [...b.holes].map((k) => k.split(',').map(Number)), W = this.size[0], H = this.size[1]; z.ox = z.bx - b.w / 2; z.oz = z.bz - b.h / 2; z.sel = -1; z.ps = [];
      const loops = outline(cells), at = (g) => { g.rotateX(-PI / 2); g.translate(z.ox, 0.33, z.oz); return g; }, opt = { depth: 0.3, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 5 }, x0 = b.w / 2 - W / 2 - 0.5, y0 = b.h / 2 - H / 2 - 0.5, rim = path([[x0, y0], [x0 + W + 1, y0], [x0 + W + 1, y0 + H + 1], [x0, y0 + H + 1]], 0, 0.55); rim.holes = loops.filter((l) => area(l) > 0).map((l) => path(l, -0.06, 0.1, THREE.Path));
      const wood = (this.lid ||= mat(0xFFFFFB, { roughness: 0.45 })), plate = mesh(at(new THREE.ExtrudeGeometry(rim, opt)), wood); g.add(plate); loops.filter((l) => area(l) < 0).forEach((l) => g.add(mesh(at(new THREE.ExtrudeGeometry(path(l.slice().reverse(), 0.06, 0.1), opt)), wood)));
      const edge = mesh(rbox(W + 1.42, H + 1.42, 0.3, 0.66), (this.edge ||= new THREE.MeshPhysicalMaterial({ color: 0x2F7FC2, roughness: 0.25, clearcoat: 0.8 })), z.bx, 0.19, z.bz); edge.rotation.x = -PI / 2; edge.position.y = 0.17; g.add(edge); const fl = mesh(rbox(W + 0.9, H + 0.9, 0.05, 0.5), (this.hole ||= mat(0x1F3B5C, { roughness: 0.9 })), z.bx, 0.325, z.bz); fl.rotation.x = -PI / 2; g.add(fl); for (const [x, y] of cells) { const q = mesh((this.cg ||= rbox(0.9, 0.9, 0.03, 0.14)), (this.cm ||= mat(0x34597F, { roughness: 0.9 })), z.ox + x + 0.5, 0.355, z.oz + y + 0.5); q.rotation.x = -PI / 2; q.castShadow = false; g.add(q); }
      z.ghost = Array.from({ length: 5 }, () => { const q = new THREE.Mesh(this.cg, (z.gm ||= new THREE.MeshBasicMaterial({ color: 0xFFE066, transparent: true, opacity: 0.9 }))); q.rotation.x = -PI / 2; q.visible = false; g.add(q); return q; }); z.g.add(g); g.position.y = 3; g.scale.setScalar(0.001); this.tween(0.4, (v) => { const e = ease(v); g.scale.setScalar(Math.max(0.001, e)); g.position.y = 3 * (1 - e); }, null, i * 0.08);
    });
  }
  /** 주사위 굴리기 */
  roll(symbol, done) { const d = this.die, [a, , c] = UP[symbol]; d.visible = true; const x0 = -this.box[0] - 3, z0 = this.box[2] * 0.3; this.tween(1.25, (v) => { const e = 1 - (1 - v) ** 2.4, k = (1 - e) * 9; d.position.set(x0 * (1 - e), 1.6 + Math.abs(Math.sin((1 - v) ** 1.5 * PI * 3)) * 3.4 * (1 - v), z0 * (1 - e)); d.rotation.set(a + k * 1.1, 0, c + k); d.scale.setScalar(0.95); }, () => { this.bits.add(0, 1, 0, { n: 24, color: [0xFFD23F, 0xFFF3B8, 0xE27A93], power: 6, up: 6, size: 0.14 }); done?.(); }); this.tween(0.35, (v) => { d.scale.setScalar(0.95 * (1 - ease(v)) + 0.001); d.position.y = 1.6 + v * 3; }, () => { d.visible = false; }, 2.1); }
  /** 조각 나눠 주기 */
  serve() { this.zones.forEach((z) => { z.ps = z.b.pieces.map((p, i) => { const o = new THREE.Group(), m = food(p.id); o.add(m); z.g.add(o); const q = { o, m, i, k: 0.001, x: 0, y: 5, z: -z.g.position.z * 0.6, a: 0, f: 1, drag: null, dx: 0, dz: 0 }; if (z.bot) o.visible = false; return q; }); }); }
  slot(z, i) { const n = z.b.pieces.length, two = z.tw > z.th * 1.6 && n === 3, w = two ? z.tw / 3 : z.tw / 2, h = two ? z.th : z.th / 2; const c = two ? i : i % 2, r = two ? 0 : Math.floor(i / 2), p = z.b.pieces[i], t = turn(p.id, p.r, p.f), pw = Math.max(...t.map((q) => q[0])) + 1, ph = Math.max(...t.map((q) => q[1])) + 1, odd = !two && n === 3 && i === 2; return [z.tx + (odd ? 0 : (c + 0.5) * w - z.tw / 2), z.tz + (r + 0.5) * h - z.th / 2, Math.min(TRAY + 0.12, (w - 0.25) / pw, (h - 0.2) / ph)]; }
  dim(p) { const t = turn(p.id, p.r, p.f); return [Math.max(...t.map((q) => q[0])) + 1, Math.max(...t.map((q) => q[1])) + 1]; }
  /** 조각이 있어야 할 자리로 부드럽게 */
  settle(z, q, dt) {
    const p = z.b.pieces[q.i], [w, h] = this.dim(p); let x, y, zz, k;
    if (q.drag) [x, y, zz, k] = [q.dx, 1.1, q.dz, 1]; else if (p.at) [x, y, zz, k] = [z.ox + p.at[0] + w / 2, 0.37, z.oz + p.at[1] + h / 2, 1]; else { [x, zz, k] = this.slot(z, q.i); y = z.sel === q.i ? 0.42 : 0.12; }
    const s = q.drag ? 30 : 13; q.x = damp(q.x, x, s, dt); q.z = damp(q.z, zz, s, dt); q.y = damp(q.y, y, 12, dt); q.k = damp(q.k, k, 14, dt); q.a = damp(q.a, -p.r * PI / 2, 16, dt); q.f = damp(q.f, p.f ? -1 : 1, 16, dt); q.o.position.set(q.x, q.y, q.z); q.o.rotation.y = q.a; q.o.scale.setScalar(q.k); const f = Math.abs(q.f) < 0.04 ? 0.04 : q.f; q.m.scale.x = f; q.m.rotation.z = 0; q.o.position.y += (1 - Math.abs(f)) * 0.8; q.m.material.emissiveIntensity = damp(q.m.material.emissiveIntensity, q.drag || z.sel === q.i ? 0.2 : 0, 12, dt);
  }
  step(dt, t) { for (const z of this.zones) { if (z.bot) moveRobot(z.bot, t, dt, z.i, false); if (z.b && z.ps) { for (const q of z.ps) this.settle(z, q, dt); this.shadow(z); } } }
  /** 놓일 자리 미리 보여 주기 */
  shadow(z) { const q = z.ps.find((p) => p.drag), s = q && this.spot(z, q); let c = []; if (s && fits(z.b, q.i, ...s)) c = turn(z.b.pieces[q.i].id, z.b.pieces[q.i].r, z.b.pieces[q.i].f).map(([a, b]) => [a + s[0], b + s[1]]); z.ghost.forEach((g, i) => { g.visible = i < c.length; if (c[i]) g.position.set(z.ox + c[i][0] + 0.5, 0.385, z.oz + c[i][1] + 0.5); }); }
  spot(z, q) { const [w, h] = this.dim(z.b.pieces[q.i]); return [Math.round(q.dx - w / 2 - z.ox), Math.round(q.dz - h / 2 - z.oz)]; }

  /* ── 손가락 ── (여러 명이 함께 써도 돼요) */
  local(e, z, y = 0.5) { const r = this.st.canvas.getBoundingClientRect(), ray = (this.ray ||= new THREE.Raycaster()), pl = new THREE.Plane(V(0, 1, 0), -y), p = V(); ray.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 }, this.st.cam); if (!ray.ray.intersectPlane(pl, p)) return null; return z ? z.g.worldToLocal(p) : p; }
  zoneAt(e) { return this.zones.find((z) => { if (z.bot) return false; const p = this.local(e, z); return p && Math.abs(p.x) < this.zw / 2 && Math.abs(p.z) < this.zh / 2; }); }
  down(e) {
    const z = this.zoneAt(e); if (!z || !z.ps || z.lock) return; const p = this.local(e, z); let best = null, bd = 0.85;
    for (const q of z.ps) { if (q.drag) continue; const c = z.b.pieces[q.i], [w, h] = this.dim(c); for (const [a, b] of turn(c.id, c.r, c.f)) { const d = Math.hypot(q.x + (a + 0.5 - w / 2) * q.k - p.x, q.z + (b + 0.5 - h / 2) * q.k - p.z) / Math.max(0.62, q.k); if (d < bd) { bd = d; best = q; } } }
    this.fingers.set(e.pointerId, { z, q: best, x: e.clientX, y: e.clientY, p, up: e.pointerType === 'touch' ? 0.9 : 0, moved: false });
  }
  move(e) {
    const f = this.fingers.get(e.pointerId); if (!f || !f.q || f.z.lock) return; if (!f.moved && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 9) return; const { z, q } = f; if (!f.moved) { f.moved = true; z.sel = q.i; f.gx = (q.x - f.p.x) / q.k; f.gz = (q.z - f.p.z) / q.k; lift(z.b, q.i); q.drag = f; } const p = this.local(e, z); if (!p) return; q.dx = p.x + f.gx; q.dz = p.z + f.gz - f.up;
  }
  /** 손을 떼면 'put'(놓음) 'pick'(고름) 'turn'(돌림) 'back' 을 알려 줘요 */
  up(e, cancel = false) {
    const f = this.fingers.get(e.pointerId); this.fingers.delete(e.pointerId); if (!f || f.z.lock) { if (f?.q) f.q.drag = null; return null; } const { z, q } = f;
    if (f.moved) { q.drag = null; const s = this.spot(z, q); if (!cancel && put(z.b, q.i, ...s)) { z.sel = -1; return [z.i, 'put']; } return [z.i, 'back']; }
    if (q) { const c = z.b.pieces[q.i]; if (c.at) { lift(z.b, q.i); z.sel = q.i; return [z.i, 'back']; } if (z.sel === q.i) { c.r++; return [z.i, 'turn']; } z.sel = q.i; return [z.i, 'pick']; }
    if (z.sel >= 0) { const c = z.b.pieces[z.sel], x = Math.floor(f.p.x - z.ox), y = Math.floor(f.p.z - z.oz); if (!c.at && z.b.holes.has(`${x},${y}`)) for (const [a, b] of turn(c.id, c.r, c.f)) if (put(z.b, z.sel, x - a, y - b)) { z.sel = -1; return [z.i, 'put']; } } return null;
  }
  /** 돌리기·뒤집기 버튼 */
  spin(i, how) { const z = this.zones[i]; if (!z?.ps || z.lock) return false; if (z.sel < 0) z.sel = z.b.pieces.findIndex((p) => !p.at && (how === 'turn' || flips(p))); if (z.sel < 0) z.sel = z.b.pieces.findIndex((p) => !p.at); if (z.sel < 0) return false; const p = z.b.pieces[z.sel]; if (how === 'turn') { p.r++; return true; } if (!flips(p)) return 'same'; flip(p); return true; }
  /** 로봇이 조각 하나를 놓아요 */
  botPut(i, k) { const z = this.zones[i], q = z.ps[k]; if (!q) return; const [, r, f, x, y] = z.b.answer[k]; Object.assign(z.b.pieces[k], { r, f, at: [x, y] }); q.a = -r * PI / 2; q.f = f ? -1 : 1; q.y = 4; q.o.visible = true; const w = this.dim(z.b.pieces[k]); q.x = z.ox + x + w[0] / 2; q.z = z.oz + y + w[1] / 2; }
  /** 답 보여 주기 */
  solve(i) { const z = this.zones[i]; if (!z.ps) return; z.lock = true; z.sel = -1; z.b.pieces.forEach((p) => { p.at = null; }); z.b.answer.forEach(([, r, f, x, y], k) => this.tween(0.01, () => {}, () => { const p = z.b.pieces[k]; p.r += (((r - p.r) % 4) + 4) % 4; p.f = f; p.at = [x, y]; if (z.ps[k]) { z.ps[k].drag = null; z.ps[k].o.visible = true; } }, 0.25 + k * 0.3)); }
  cheer(i) { const z = this.zones[i], p = z.g.localToWorld(V(z.bx, 0.6, z.bz)); this.bits.add(p.x, p.y, p.z, { n: 40, color: [0xFFD23F, 0xFFF3B8, 0xE2506A, 0x8CC63F], power: 7 * Math.max(0.5, z.s), up: 8, size: 0.15 * Math.max(0.6, z.s), life: 1 }); if (z.bot) z.bot.userData.joy = 2.2; z.lock = true; z.ps.forEach((q, k) => this.tween(0.45, (v) => { q.y = 0.37 + Math.sin(v * PI) * 0.7; }, null, k * 0.07)); }
  open() { this.zones.forEach((z) => { z.lock = false; }); }
  party(who) { this.conf.start(0, -2, 0, 20, this.t); this.zones.forEach((z) => { if (z.bot && who.includes(z.i)) z.bot.userData.joy = 99; }); }
  /** 조각 첫 칸의 자리(시험에서 눌러 볼 때 써요) */
  cellOf(i, k) { const z = this.zones[i], q = z.ps[k], c = z.b.pieces[k], [w, h] = this.dim(c), [a, b] = turn(c.id, c.r, c.f)[0]; return [q.x + (a + 0.5 - w / 2) * q.k, q.z + (b + 0.5 - h / 2) * q.k]; }
  anchor(i, x, z, y = 0.1) { const p = this.zones[i].g.localToWorld(V(x, y, z)); return this.at(p.x, p.y, p.z); }
}
