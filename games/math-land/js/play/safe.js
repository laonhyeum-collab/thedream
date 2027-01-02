// 보물 금고: 천·백·십·일의 숫자 바퀴를 돌려 답을 맞추면 문이 열려요
import { T, add, grp, cyl, box, label } from '../../../../hub/3d/toy.js';
import { ease, smooth, clear } from './kit.js';
import { PadPlay } from './pad.js';
import { c, POP } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const W = 4, NAME = ['천', '백', '십', '일'];
export class SafeGame extends PadPlay {
  side = 0; span = { w: 27, h: 15.4, y: 7.6, k: 0.1 }; spanN = { w: 19.6, h: 17, y: 7.8, k: 0.1 }; d = [0, 0, 0, 0]; cur = 3;
  cast = { me: [-11.2, 0, 4, 3, 0.5], king: [11.8, 0, 3, 0.42, -0.4], meN: [-6.8, 0, 9, 2.6, 0.5], kingN: [7, 0, 8.6, 0.3, -0.4] };
  build() {
    const g = (this.safe = grp(this.g, 0, 0.5, 0)); add(g, box(19, 15, 5, 1), '#4C5A4E', 0, 7.5, -3.4); add(g, box(17, 13, 0.4, 0.5), '#2B241E', 0, 7.5, -0.95); this.gold = grp(g, 0, 1.9, -0.6); for (let i = 0; i < 26; i++) add(this.gold, cyl(0.95, 0.95, 0.34, 26), i % 3 ? POP.star : '#F0A33A', ((i % 9) - 4) * 1.7 + (i > 17 ? 0.6 : 0), 0.4 + ((i / 9) | 0) * 0.95, 0.1, [1.45, 0, 0]); for (const x of [-3.4, 3.2]) add(this.gold, box(2.2, 2.2, 0.9, 0.5), x < 0 ? c.red : c.teal, x, 4, 0, [0, 0, 0.78]);
    const D = (this.door = grp(g, -8.7, 7.5, 0)); add(D, box(17.4, 13.4, 1.2, 0.7), '#6B7D6C', 8.7, 0, -0.2); add(D, box(16.4, 5, 0.5, 0.4), '#39443B', 8.7, 0, 0.4); this.wheel = NAME.map((n, i) => { const q = grp(D, 8.7 + (i - 1.5) * W, 0, 0), w = grp(q, 0, 0, -0.6); add(w, cyl(2.25, 2.25, 3, 40), '#FFF1D2', 0, 0, 0, [0, 0, Math.PI / 2]); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, m = label(w, String(k), 2.1, '#3A241B', 0, Math.sin(a) * 2.28, Math.cos(a) * 2.28, [-a, 0, 0]); m.scale.y = 0.78; } for (const s of [-1, 1]) add(q, box(0.3, 4.4, 2, 0.12), c.gold, s * 1.72, 0, 0.9); const up = grp(q, 0, 4, 0.7), dn = grp(q, 0, -4, 0.7); for (const [b, t] of [[up, '▲'], [dn, '▼']]) { add(b, box(3.1, 2, 0.8, 0.5), c.gold); label(b, t, 1.3, '#43210A', 0, 0, 0.45); } label(q, n, 1, '#FFF1D2', 0, 5.9, 0.45); q.userData = { i, up, dn, w }; return q; }); this.mark = add(D, box(3.5, 0.3, 0.3, 0.1), POP.go, 0, -2.6, 0.8);
    this.keys([{ k: 'memo', t: '연습장' }, { k: 'go', t: '열기', go: 1 }]); this.memoB = this.foot.querySelector('[data-k=memo]'); this.memoB.setAttribute('aria-pressed', 'false'); this.say = Object.assign(document.createElement('span'), { className: 'pl-lit' }); this.say.setAttribute('role', 'status'); this.foot.firstElementChild.prepend(this.say); this.show();
  }
  get n() { return +this.d.join(''); }
  show() { if (this.say) this.say.textContent = String(this.n); }
  layout() { this.safe.scale.setScalar(this.narrow ? 0.96 : 0.92); this.safe.position.y = this.narrow ? 2.4 : 0.5; }
  set(q) { this.q ||= q; this.d = [0, 0, 0, 0]; this.cur = 3; this.door.rotation.y = 0; this.show(); }
  turn(i, s) { this.d[i] = (this.d[i] + s + 10) % 10; this.cur = i; this.spin ||= [0, 0, 0, 0]; this.spin[i] += s; snd.pop(this.d[i] + 2); this.show(); }
  press(k) { if (k === 'memo') return this.memo(); if (k === 'go') return this.open(); if (k === 'L' || k === 'R') { this.cur = (this.cur + (k === 'L' ? 3 : 1)) % 4; return snd.tap(); } if (/^\d$/.test(k)) { this.turn(this.cur, 0); const a = this.d[this.cur]; this.spin[this.cur] += k - a; this.d[this.cur] = +k; this.cur = Math.min(3, this.cur + 1); return this.show(); } this.turn(this.cur, k === 'U' ? 1 : -1); }
  code(e) { if (/^(Digit|Numpad)\d$/.test(e.code)) return e.code.at(-1); return { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', Enter: 'go', Space: 'go' }[e.code]; }
  up(e) { if (this.state !== 'ask') return; const h = this.hit(e, this.wheel); if (!h) return; let o = h.object; while (o.userData.i === undefined) o = o.parent; this.turn(o.userData.i, o.worldToLocal(h.point.clone()).y > 0 ? 1 : -1); }
  async open() { const q = this.q; this.memo(false); this.act(); await this.run(0.4, () => {}); if (this.n === q.want) { snd.plop(); await this.run(0.6, (k) => { this.door.rotation.y = -1.9 * smooth(k); }); this.right(0, 7, 3); this.ar.shout(`${q.want}!`, '#FFE07A'); this.fx.burst(0, 6, 2, { n: 30, power: 9, up: 8, size: 0.32, colors: [0xFFD23D, 0xFFB22E, 0xFFFFFF] }); await this.run(1.2, () => {}); if (this.i < 4) await this.run(0.3, (k) => { this.door.rotation.y = -1.9 * (1 - k); }); return this.next(); } this.sad = 1; slide(240, 170, 0.25, 'square', 0.06); await this.run(0.45, (k) => { this.safe.position.x = Math.sin(k * 22) * 0.25 * (1 - k); }); this.safe.position.x = 0; this.wrong(`${this.n}${/[2459]$/.test(this.n) ? '가' : '이'} 아니에요.`); this.ready(); }
  tick(dt) { const k = 1 - Math.exp(-13 * dt); this.spin ||= [0, 0, 0, 0]; this.wheel.forEach((q, i) => { const w = q.userData.w; if (this.state === 'wait' || !this.q) this.spin[i] = this.d[i]; if (((this.spin[i] % 10) + 10) % 10 !== this.d[i]) this.spin[i] = this.d[i]; w.rotation.x = ease(w.rotation.x, this.spin[i] * Math.PI / 5, k); }); this.mark.position.x = ease(this.mark.position.x, 8.7 + (this.cur - 1.5) * W, k); void T; void clear; }
}
