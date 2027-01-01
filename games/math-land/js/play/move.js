// 뒤집어 블록: 밀기·뒤집기·돌리기로 모양을 맞춰 빈칸에 떨어뜨려요. 꼭 맞으면 줄이 팡 터져요
import { T, add, grp, box } from '../../../../hub/3d/toy.js';
import { Play, clear, ease, smooth } from './kit.js';
import { COLS, TURN, same } from './problems4.js';
import { c, POP } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const U = 2.1, ROWS = 8, TOP = ROWS - 1, pos = (x, y) => [(x - (COLS - 1) / 2) * U, 2 + y * U], KEY = { lr: ['⇄ 옆으로 뒤집기', '왼쪽 오른쪽으로 뒤집기'], ud: ['⇅ 위아래 뒤집기', '위아래로 뒤집기'], cw: ['↻ 90°', '시계 방향으로 90도 돌리기'], ccw: ['↺ 90°', '시계 반대 방향으로 90도 돌리기'] };
const W = (q) => Math.max(...q.map((p) => p[0])) + 1, HH = (q) => Math.max(...q.map((p) => p[1])) + 1;
export class MoveGame extends Play {
  wide = [[0, 15, 46], [0, 13.6, 0]]; tall = [[0, 13, 64], [0, 10.8, 0]];
  build() {
    const g = this.g, w = COLS * U, h = ROWS * U; add(g, box(w + 2, h + 2, 1, 0.5), c.wood, 0, h / 2 + 1, -1.9); add(g, box(w + 0.6, h + 0.6, 0.4, 0.2), '#1E5A50', 0, h / 2 + 1, -1.35); for (let i = 1; i < COLS; i++) { const m = add(g, box(0.07, h, 0.1, 0.01), '#3B7A6E', (i - COLS / 2) * U, h / 2 + 0.95, -1.12); m.castShadow = false; } this.wall = grp(g); this.holes = grp(g); this.piece = grp(g); this.ghost = grp(g); for (const x of [-14, 14.8]) add(g, box(6, 2.4, 5, 0.4), c.orange, x, 1.2, -2); this.cube = box(2.02, 2.02, 2.02, 0.28); this.box.scale.setScalar(3.6); this.box.position.set(-14, 2.4, -2); this.ry = 0.6; Object.assign(this.kx, { x: 14.8, y: 2.4, z: -2, s: 0.44 });
  }
  code(e) { return { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowDown: 'go', Space: 'go', Enter: 'go', KeyE: 'cw', KeyQ: 'ccw', KeyF: 'lr', KeyG: 'ud', ArrowUp: this.q?.ops[0] }[e.code]; }
  set(q) {
    clear(this.wall); clear(this.holes); const off = new Set([...q.hole, ...q.decoy].map(String)); this.blocks = []; for (let y = 0; y < q.rows; y++) for (let x = 0; x < COLS; x++) { if (off.has(`${x},${y}`)) continue; const [a, b] = pos(x, y); this.blocks.push({ x, y, m: add(this.wall, this.cube, [c.teal, c.orange, c.gold, c.leaf, c.pink][(x + y * 2) % 5], a, b + 14, 0), d: x * 0.02 + y * 0.05 }); } this.glow = new T.MeshBasicMaterial({ color: '#FFE48A', transparent: true, opacity: 0.4 }); for (const [x, y] of [...q.hole, ...q.decoy]) { const [a, b] = pos(x, y), m = add(this.holes, box(1.95, 1.95, 0.2, 0.2), this.glow, a, b, -0.9); m.castShadow = false; } this.born = 0;
    this.cells = q.start; this.x = q.x0; this.make(); this.keys([...q.ops.map((o) => ({ k: o, t: KEY[o][0], label: KEY[o][1] })), { cut: 1 }, { k: 'l', t: '◀', label: '왼쪽으로 밀기', hold: 1 }, { k: 'go', t: '내리기', go: 1 }, { k: 'r', t: '▶', label: '오른쪽으로 밀기', hold: 1 }]);
  }
  make() { clear(this.piece); const w = W(this.cells), h = HH(this.cells); this.pm = grp(this.piece); for (const [x, y] of this.cells) add(this.pm, this.cube, '#F0553F', (x - (w - 1) / 2) * U, (y - (h - 1) / 2) * U, 0); this.home(); this.beam(); }
  /** 조각 가운데의 자리 */
  place() { const w = W(this.cells), h = HH(this.cells); return [pos(this.x + (w - 1) / 2, 0)[0], pos(0, TOP - (h - 1) / 2)[1]]; }
  home(now = true) { const [x, y] = this.place(); this.to = [x, y]; if (now && this.born === undefined) this.piece.position.set(x, y, 0.1); this.piece.position.y = y; }
  /** 어느 줄로 내려가는지 은은한 빛으로 */
  beam() { clear(this.ghost); const w = W(this.cells), m = new T.Mesh(new T.PlaneGeometry(w * U, ROWS * U), new T.MeshBasicMaterial({ color: '#FFF2C0', transparent: true, opacity: 0.13, depthWrite: false })); m.position.set(pos(this.x + (w - 1) / 2, 0)[0], ROWS * U / 2 + 1, -1); this.ghost.add(m); }
  press(k) {
    if (k === 'go') return this.drop(); if (k === 'l' || k === 'r') { const n = this.x + (k === 'l' ? -1 : 1); if (n < 0 || n + W(this.cells) > COLS) return snd.soft(); this.x = n; snd.tap(); this.to = this.place(); return this.beam(); }
    if (!this.q.ops.includes(k)) return; this.act(); const w0 = W(this.cells), mid = this.x + (w0 - 1) / 2, next = TURN[k](this.cells), m = this.pm; slide(360, 700, 0.18, 'sine', 0.08); this.run(0.28, (u) => { const s = smooth(u); if (k === 'cw') m.rotation.z = -s * Math.PI / 2; if (k === 'ccw') m.rotation.z = s * Math.PI / 2; if (k === 'lr') m.rotation.y = s * Math.PI; if (k === 'ud') m.rotation.x = s * Math.PI; }).then(() => { this.cells = next; this.x = Math.max(0, Math.min(COLS - W(next), Math.round(mid - (W(next) - 1) / 2))); this.make(); this.piece.position.x = this.to[0]; this.ready(); });
  }
  async drop() {
    this.act(); const q = this.q, solid = new Set(this.blocks.map((b) => `${b.x},${b.y}`)), h = HH(this.cells); let y = ROWS - h; const ok = (k) => this.cells.every(([a, b]) => b + k >= 0 && !solid.has(`${a + this.x},${b + k}`)); while (ok(y - 1)) y--; const put = this.cells.map(([a, b]) => [a + this.x, b + y]), win = same(put, q.hole) && JSON.stringify([...put].sort()) === JSON.stringify([...q.hole].sort()), y0 = this.to[1], y1 = pos(0, y + (h - 1) / 2)[1], P = this.piece.position; P.x = this.to[0]; slide(700, 200, 0.28, 'sine', 0.06); await this.run(0.3, (k) => { P.y = ease(y0, y1, k * k); }); snd.pop(-7); this.shake = 0.4; this.fx.burst(P.x, y1 - 1, 1.2, { n: 10, power: 5, colors: [0xFFF6DC, 0xFFE9B0] });
    if (win) { this.right(P.x, y1, 1.5); this.glow.opacity = 0; await this.run(0.35, (k) => { const s = 1 + Math.sin(k * Math.PI) * 0.06; this.wall.scale.setScalar(s); }); this.wall.scale.setScalar(1); for (let r = 0; r < q.rows; r++) { snd.pop(r * 4); for (const b of this.blocks) if (b.y === r) { b.m.visible = false; this.fx.burst(b.m.position.x, b.m.position.y, 1, { n: 3, power: 7, size: 0.3, life: 0.6, colors: [0xE58A3C, 0xFFD23D, 0x3E9A8E] }); } await this.run(0.11, () => {}); } this.ar.shout('팡! 꼭 맞았어요', '#FFE07A'); this.piece.visible = false; await this.run(0.7, () => {}); this.piece.visible = true; this.born = undefined; return this.next(); }
    this.sad = 1.1; const z = P.z; await this.run(0.28, (k) => { P.x = this.to[0] + Math.sin(k * 30) * 0.3 * (1 - k); }); await this.run(0.4, (k) => { P.y = ease(y1, y0, smooth(k)); P.z = z + Math.sin(k * Math.PI) * 2; }); P.z = z; this.wrong('꼭 맞지 않아요.'); this.ready();
  }
  down(e) { const [x] = this.plane(e, 0); this.touch = this.state === 'ask' ? [x, this.x] : null; } moveTo(e) { if (!this.touch || this.state !== 'ask') return; const [x] = this.plane(e, 0), n = Math.max(0, Math.min(COLS - W(this.cells), this.touch[1] + Math.round((x - this.touch[0]) / U))); if (n !== this.x) { this.x = n; snd.tap(); this.to = this.place(); this.beam(); } } up() { this.touch = null; }
  tick(dt, t) { this.born = (this.born ?? 0) + dt; for (const b of this.blocks) { const k = Math.min(1, Math.max(0, (this.born - b.d) * 2.6)), [, y] = pos(b.x, b.y); b.m.position.y = y + 14 * (1 - k) ** 2; } if (this.glow.opacity) this.glow.opacity = 0.4 + (this.ar.calm ? 0 : Math.sin(t * 4) * 0.13); if (this.state !== 'act') { const P = this.piece.position; P.x = ease(P.x, this.to[0], 1 - Math.exp(-20 * dt)); P.y = this.to[1] + (this.ar.calm ? 0 : Math.sin(t * 2.4) * 0.12); } this.ghost.visible = this.state === 'ask'; }
}
