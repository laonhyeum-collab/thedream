// 수수께끼 상자: 돌을 넣으면 규칙대로 바뀌어 나와요. 표를 보고 규칙을 찾아요
import { add, grp, cyl, box, ball, label } from '../../../../hub/3d/toy.js';
import { clear, smooth, ease, CARD } from './kit.js';
import { PadPlay } from './pad.js';
import { feed, run } from './problems5.js';
import { c, POP } from '../tone.js';
import * as snd from '../sound.js';
export class MachGame extends PadPlay {
  GO = '답 내기'; span = { w: 27, h: 13.6, y: 6.5, k: 0.14 }; spanN = { w: 19.8, h: 14.6, y: 6.6, k: 0.14 }; buzz = 0; fed = [];
  cast = { me: [-12, 0, 6, 2.6, 0.5], king: [13, 0, 0, 0.36, -0.4], meN: [-8, 0, 8, 2, 0.5], kingN: [8, 0, -1.5, 0.24, -0.4] };
  boxes() { return ['답']; }
  build() {
    const m = (this.mac = grp(this.g)); this.body = grp(m); add(this.body, box(9, 6.2, 4.6, 1), '#2E978C', 0, 3.3, 0); add(this.body, box(7, 2.5, 0.4, 0.4), CARD, 0, 3.9, 2.25); label(this.body, '?', 2.1, '#DDA366', 0, 3.9, 2.48); for (const s of [-1, 1]) add(this.body, ball(0.42, 16), s < 0 ? POP.go : POP.star, s * 2.6, 1.6, 2.2); add(this.body, cyl(0.8, 0.8, 3, 24), c.gold, -4.9, 4.2, 0, [0, 0, Math.PI / 2]); add(this.body, cyl(1.7, 0.9, 1.5, 30), c.gold, -6.2, 5.2, 0); add(this.body, cyl(0.9, 0.9, 2.6, 24), c.gold, 5.2, 2.4, 0, [0, 0, Math.PI / 2]); add(this.body, cyl(1.2, 1.2, 0.5, 30), c.gold, 6.4, 2.4, 0, [0, 0, Math.PI / 2]); add(this.body, cyl(0.5, 0.6, 1.3, 20), c.wood, 2.6, 7, -0.6);
    add(m, box(24, 0.8, 3.4, 0.35), '#A9704C', 0, 0.4, 4.6); this.paper = grp(m); this.stones = grp(m); this.out = grp(m);
  }
  layout() { const n = this.narrow; this.mac.scale.setScalar(n ? 0.78 : 0.9); this.mac.position.set(0, 0, n ? 1 : 0); }
  size(w, h, q) { this.wh2 = [w, h, q]; super.size(w, h, q); }
  stone(g, v, x, y, z, k = '#FFF8E9') { const s = grp(g, x, y, z); add(s, ball(1.25, 24), k === '#FFF8E9' ? CARD : k); label(s, String(v), 1.4, '#4A2A1A', 0, 0, 1.27); return s; }
  set(q) {
    this.q ||= q; clear(this.paper); clear(this.stones); clear(this.out); this.fed = []; this.buzz = 0; const L = feed(q.r); add(this.paper, box(17.4, 5, 0.5, 0.4), c.wood, 0, 9.9, -1.4); add(this.paper, box(16.8, 4.4, 0.3, 0.2), CARD, 0, 9.9, -1.15); add(this.paper, box(16, 0.08, 0.06, 0.02), '#E7BD91', 0, 9.9, -0.96); label(this.paper, '○', 1.3, '#DDA366', -7.1, 10.95, -0.97); label(this.paper, '△', 1.3, '#2E978C', -7.1, 8.9, -0.97);
    this.cellX = (i) => -4.5 + i * 2.75; L.forEach((v, i) => { label(this.paper, String(v), 1.3, '#4A2A1A', this.cellX(i), 10.95, -0.97); }); this.st = L.map((v, i) => { const s = this.stone(this.stones, v, (i - 2) * 3.6, 1.95, 4.6); s.userData = { v, i }; return s; });
    if (q.as === 'num') { this.side = 340; this.pad(); this.reset(); } else { this.side = 0; this.keys(q.list.map((t, i) => ({ k: 'r' + i, t, go: 1 }))); } if (this.wh2) super.size(...this.wh2); this.layout();
  }
  /** 돌 하나를 넣어 봐요. 몇 개든, 몇 번이든 괜찮아요 */
  async put(i) { const q = this.q, s = this.st[i]; if (!s || this.fed.includes(i)) return snd.soft(); this.fed.push(i); snd.pop(i * 2 + 2); const v = s.userData.v; await this.fly(s, v); if (this.q !== q) return; label(this.paper, String(run(q.r, v)), 1.3, '#2E978C', this.cellX(i), 8.9, -0.97); const y = this.cellX(i); this.fx.burst(y * this.mac.scale.x, 9.4 * this.mac.scale.x, 2, { n: 8, power: 4, up: 3, size: 0.22, colors: [0xFFD23D, 0x4FC788] }); }
  async fly(s, v) { const a = s.position.clone(); await this.run(0.45, (k) => { s.position.set(ease(a.x, -6.2, smooth(k)), ease(a.y, 5.9, k) + Math.sin(k * Math.PI) * 3, ease(a.z, 0, k)); s.scale.setScalar(1 - k * 0.3); }); s.visible = false; this.buzz = 0.55; snd.tap(); await this.run(0.45, () => {}); clear(this.out); const o = this.stone(this.out, run(this.q.r, v), 6.8, 2.4, 0, '#8CCC83'); snd.plop(); await this.run(0.4, (k) => { o.position.set(6.8 + k * 3.6, 2.4 - k * 0.2 + Math.sin(k * Math.PI) * 1.6, k * 3); o.rotation.z = (1 - k) * 2; }); }
  press(k) { if (/^f\d$/.test(k)) return this.put(+k[1]); if (/^r\d$/.test(k)) return this.q.as === 'rule' ? this.answer(this.q.list[+k[1]]) : undefined; if (this.q.as === 'num') super.press(k); }
  code(e) { const f = { KeyQ: 'f0', KeyW: 'f1', KeyE: 'f2', KeyR: 'f3', KeyT: 'f4' }[e.code]; if (f) return f; return this.q?.as === 'rule' ? { Digit1: 'r0', Digit2: 'r1', Digit3: 'r2' }[e.code] : super.code(e); }
  up(e) { if (this.state !== 'ask') return; let o = this.hit(e, this.st.filter((s) => s.visible))?.object; while (o && o.userData.i === undefined) o = o.parent; if (o) this.put(o.userData.i); }
  go() { return this.answer(+this.val[0]); }
  async answer(v) {
    const q = this.q; if (q.as === 'num') this.memo(false); this.act(); this.buzz = 0.5; snd.tap(); await this.run(0.6, () => {}); if (v !== q.want) { this.sad = 1; this.shake = 0.25; if (q.as === 'num') this.reset(); this.wrong(q.as === 'num' ? `${v}${/[2459]$/.test(v) ? '가' : '이'} 아니에요.` : '표와 맞지 않아요.'); return this.ready(); }
    if (q.as === 'num') { const x = q.x ?? q.want, s = this.stone(this.stones, x, 0, 3, 6, '#FFC53D'); await this.fly(s, x); } this.right(0, 5, 4); this.ar.shout(q.as === 'num' ? `${q.x ?? q.want} → ${run(q.r, q.x ?? q.want)}` : '규칙을 찾았어요!', '#FFE07A'); await this.run(1.2, () => {}); this.next();
  }
  tick(dt, t) { this.buzz = Math.max(0, this.buzz - dt); const b = this.buzz > 0 && !this.ar.calm; this.body.rotation.z = b ? Math.sin(t * 50) * 0.02 : 0; this.body.scale.y = b ? 1 + Math.sin(t * 38) * 0.03 : 1; }
}
