// 열 칸 달걀판: 달걀을 옮겨 10을 먼저 만들어 보고 답을 골라요. 옮기지 않고 바로 답해도 돼요
import { add, grp, box, ball, cyl, label, M } from '../../../../hub/3d/toy.js';
import { Play, clear, CARD, follow, sendTo } from './kit.js';
import { c } from '../tone.js';
import * as snd from '../sound.js';
const EGG = ['#FFF9EC', '#FFEAC5'];
export class EggGame extends Play {
  span = { w: 28, h: 13.5, y: 4.6, k: 0.5 }; spanN = { w: 19.4, h: 23, y: 6.4, k: 0.55 }; cast = { me: [-12.6, 0, 7, 2.9, 0.5], king: [12.8, 0, -5, 0.34, -0.4], meN: [-6.8, 0, 11.6, 2.5, 0.5], kingN: [7.2, 0, 11.6, 0.26, -0.4] }; moved = 0;
  build() { this.mat = grp(this.g); this.eggs = grp(this.g); this.nest = grp(this.g); }
  /** p판 k칸 자리: 0 = 왼쪽 판, 1 = 오른쪽 판, 2 = 바구니 */
  cell(p, k) { const n = this.narrow; if (p === 2) return [(k % 5 - 2) * 1.7, 1.9, (n ? 9.6 : 3.9) + ((k / 5) | 0) * 1.6]; const x = n ? 0 : p ? 6.1 : -6.1, z = n ? (p ? 4 : -3.4) : this.q.op === '−' ? -3.4 : 0; return [x + (k % 5 - 2) * (n ? 2.5 : 2.06), 2.1, z + (k < 5 ? -1.15 : 1.15)]; }
  set(q) { this.q ||= q; q = this.q; clear(this.eggs); this.moved = 0; const n = q.op === '+' ? q.a + q.b : q.a; this.E = Array.from({ length: n }, (_, i) => { const g = grp(this.eggs), two = q.op === '+' && i >= q.a; add(g, ball(0.92, 24), M(EGG[two ? 1 : 0], { roughness: 0.35 }), 0, 0, 0, null, [0.9, 1.18, 0.9]); g.userData = { i }; return g; }); this.keys([{ k: 'mv', t: q.op === '+' ? '하나 옮기기' : '하나 꺼내기', hold: 1 }, ...q.list.map((v) => ({ k: 'v' + v, t: String(v), go: 1 }))]); this.layout(true); }
  /** 달걀마다 있어야 할 자리 */
  place(now) { const q = this.q; this.E.forEach((g, i) => { let s; if (q.op === '+') { const j = i - q.a; s = i < q.a ? [0, i] : j < this.moved ? [0, q.a + j] : [1, j - this.moved]; } else { const out = q.a - 1 - i; s = out < this.moved ? [2, out] : i < 10 ? [0, i] : [1, i - 10]; } sendTo(g, ...this.cell(...s), now); }); clear(this.nest); const n = this.narrow, z = n ? 10.4 : 4.7; if (q.op === '−') { add(this.nest, box(9.6, 0.9, 3.9, 0.35), c.wood, 0, 0.5, z); const t = grp(this.nest, n ? 0 : 7.9, 1.4, z + (n ? 2.3 : 0.6)); t.rotation.x = -0.5; add(t, box(5.4, 1.4, 0.3, 0.3), CARD); label(t, `꺼낸 달걀 ${this.moved}`, 0.95, '#4A2A1A', 0, 0, 0.2); } }
  layout(now) { if (!this.E) return; clear(this.mat); const n = this.narrow; [0, 1].forEach((p) => { const a = this.cell(p, 0), x = n ? 0 : a[0] + 4.12, z = a[2] + 1.15; add(this.mat, box(n ? 13.4 : 11.2, 1.1, 5.2, 0.4), p ? '#59B54C' : '#FFBE26', x, 0.6, z); for (let k = 0; k < 10; k++) { const q = this.cell(p, k); add(this.mat, cyl(0.96, 0.8, 0.3, 24), p ? '#4C9D41' : '#DA9956', q[0], 1.1, q[2]); } }); this.place(now !== false); }
  code(e) { const m = e.code.match(/^Digit([1-3])$/); return m ? 'v' + this.q.list[m[1] - 1] : { Space: 'mv', ArrowLeft: 'mv', Enter: 'mv' }[e.code]; }
  up(e) { if (this.state === 'ask' && this.hit(e, [this.eggs, this.mat])) this.press('mv'); }
  press(k) { if (k !== 'mv') return this.check(+k.slice(1)); const q = this.q, top = q.op === '+' ? 10 - q.a : q.b; if (this.moved >= top) { snd.soft(); return this.ar.say(q.op === '+' ? '10칸이 꽉 찼어요. 이제 답을 골라요' : `${q.b}개를 다 꺼냈어요. 남은 달걀을 세어 봐요`, '#FFD23D', 1900); } this.moved++; snd.pop(2 + this.moved * 2); this.place(); if (q.op === '+' && this.moved === top) { snd.good(); const p = this.cell(0, 2); this.fx.burst(p[0], 3, p[2], { n: 18, power: 6, up: 6, size: 0.25, colors: [0xFFD23D, 0xFFFFFF] }); } if (q.op === '−' && this.moved === q.a - 10) this.ar.say('10개가 남았어요', '#FFD23D', 1300); }
  async check(v) { const q = this.q, full = q.op === '+' ? 10 - q.a : q.b; this.act(); snd.tap(); while (v === q.want && this.moved < full) { this.moved++; this.place(); snd.pop(2 + this.moved * 2); await this.run(0.14, () => {}); } await this.run(0.4, () => {}); if (v === q.want) { this.right(0, 5, 2); this.ar.shout(`${q.a} ${q.op} ${q.b} = ${q.want}`, '#FFE07A'); this.joy = 1; await this.run(1.3, () => {}); this.joy = 0; return this.next(); } this.sad = 1; await this.run(0.4, () => {}); this.wrong(`${v}개가 아니에요.`); this.ready(); }
  tick(dt, t) { this.E?.forEach((g, i) => { follow(g, dt, 9, 0.5); g.rotation.z = this.joy && !this.ar.calm ? Math.sin(t * 14 + i) * 0.2 : 0; }); }
}
