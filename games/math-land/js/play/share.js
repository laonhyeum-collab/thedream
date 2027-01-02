// 당근 나눔: 백 상자, 십 묶음, 낱개 차례로 바구니에 똑같이 나누어요. 남은 당근은 밭에 남아요
import { add, grp, box, cyl, cone, ball, tor, label } from '../../../../hub/3d/toy.js';
import { clear, CARD, ease } from './kit.js';
import { PadPlay } from './pad.js';
import { c } from '../tone.js';
import { josa } from './problems4.js';
import * as snd from '../sound.js';
const ca = (g, x, y, z, s = 1, r = 0) => { const k = grp(g, x, y, z, 0, s); k.rotation.z = r; add(k, cone(0.34, 1.5, 14), '#EE7A2C', 0, 0, 0, [Math.PI, 0, 0]); for (const a of [-0.3, 0, 0.3]) add(k, cone(0.1, 0.6, 7), c.leaf, a * 0.5, 1, 0, [0, 0, -a]); return k; };
const TEN = (g) => { for (const [x, z] of [[-0.45, 0], [0.45, 0], [0, 0.32], [-0.2, -0.35], [0.25, -0.35]]) ca(g, x, 0.1, z, 1.05); add(g, tor(0.72, 0.13), c.red, 0, 0.1, 0, [Math.PI / 2, 0, 0], [1, 0.85, 1]); }, HUND = (g) => { add(g, box(2.1, 1.4, 1.5, 0.18), '#B98A5C', 0, 0, 0); for (let i = 0; i < 5; i++) ca(g, -0.75 + i * 0.37, 0.75, 0.1, 0.62); label(g, '100', 0.85, '#FFF6E2', 0, -0.05, 0.77); };
export class ShareGame extends PadPlay {
  GO = '나누기'; side = 340; span = { w: 24.6, h: 12, y: 4.2, k: 0.42 }; spanN = { w: 19.4, h: 17.5, y: 4.6, k: 0.42 };
  cast = { me: [-12.2, 0, 4, 2.8, 0.5], king: [13.4, 0, 3, 0.32, -0.4], meN: [-7.4, 0, 10, 2.1, 0.5], kingN: [7.6, 0, 10, 0.24, -0.4] };
  boxes(q) { return q.back ? ['처음 수'] : q.rem ? ['몫', '나머지'] : ['한 바구니']; }
  build() { const g = this.g; this.soil = add(g, box(23, 0.9, 7.4, 0.4), '#7A4B30', 0, 0.3, -5); for (let i = 0; i < 4; i++) add(g, box(22, 0.3, 0.9, 0.14), '#8F5B3B', 0, 0.8, -7.6 + i * 1.75); this.pool = grp(g); this.B = Array.from({ length: 9 }, () => { const b = grp(g); add(b, cyl(1.7, 1.35, 1.5, 26), '#C08A4E', 0, 0.75, 0); add(b, tor(1.7, 0.18), c.wood, 0, 1.5, 0, [Math.PI / 2, 0, 0]); add(b, tor(1.56, 0.1), c.wood, 0, 0.75, 0, [Math.PI / 2, 0, 0]); b.in = grp(b, 0, 1.6, 0); return b; }); this.pad(); }
  set(q) { this.q ||= q; this.reset(); this.fill = null; this.layout(); }
  /** 수만큼 백 상자·십 묶음·낱개를 놓아요 */
  heap(g, n, spot, s) { clear(g); let i = 0; const P = [[100, HUND], [10, TEN], [1, (k) => ca(k, 0, 0, 0)]], L = []; for (const [p, f] of P) { const m = p === 100 ? (n / 100) | 0 : p === 10 ? ((n / 10) | 0) % 10 : n % 10; for (let k = 0; k < m; k++) L.push([p, f]); } for (const [p, f] of L) { const k = grp(g, ...spot(i++, L.length, p)); k.scale.setScalar(s); k.userData.y = k.position.y; f(k); } return L; }
  layout() {
    const q = this.q; if (!q) return; const N = this.narrow, b = q.b, cols = N ? (b < 5 ? Math.min(b, 4) : Math.ceil(b / 2)) : b, st = Math.min(N ? 4.7 : 4.4, (N ? 18 : 23) / cols), s = Math.min(1, st / 3.9), F = this.fill ?? (q.back ? { each: q.back[0], left: q.back[1] } : null); this.soil.scale.x = N ? 0.8 : 1;
    this.B.forEach((g, i) => { g.visible = i < b; if (!g.visible) return; const r = (i / cols) | 0, m = Math.min(cols, b - r * cols); g.position.set(((i % cols) - (m - 1) / 2) * st, 0, (b > cols ? (r ? 6 : 1.8) : 3) + (N ? 1 : 0)); g.scale.setScalar(s); if (F) this.heap(g.in, F.each, (k, n) => { const w = n > 9 ? 4 : 3, row = (k / w) | 0; return [(k % w - (Math.min(w, n - row * w) - 1) / 2) * (n > 9 ? 0.72 : 0.95), 0.25 + row * 0.85, 0.5 - row * 0.3]; }, 0.62); else clear(g.in); });
    const left = F ? F.left : q.n; this.heap(this.pool, left, (k, n) => { const w = N ? 7 : 10, r = (k / w) | 0, m = Math.min(w, n - r * w); return [(k % w - (m - 1) / 2) * (N ? 2.35 : 2.2), 2 + (n > w ? (r ? 0 : 1.2) : 0), (n > w ? [-7.4, -4.8, -2.4][r] : -5)]; }, 1.15); this.sign();
  }
  sign() { if (!this.tag) this.tag = grp(this.g); clear(this.tag); const q = this.q, F = this.fill, t = q.back && !F ? '처음에 몇 개였을까요?' : F ? (F.left ? `${F.left}개 남아요` : '남김없이 나눴어요') : `당근 ${q.n}개`, w = 1.4 + t.length * 0.78; this.tag.position.set(0, this.narrow ? 7.6 : 6.6, -9.4); for (const x of [-w / 2 + 0.7, w / 2 - 0.7]) add(this.tag, cyl(0.16, 0.16, 6, 10), c.wood, x, -3, -0.2); add(this.tag, box(w, 1.9, 0.35, 0.3), CARD); label(this.tag, t, 1.2, '#4A2A1A', 0, 0, 0.22); }
  press(k) { if (k === this.GO && this.q.rem && this.val[1] === '') { if (this.val[0] === '') return super.press(k); this.box1 = 1; this.show(); return this.ar.say(`${this.boxes(this.q)[1]}도 적어요. 없으면 0이에요`, '#F98F3F', 1800); } super.press(k); }
  async go() {
    const q = this.q, v = +this.val[0], r = q.rem ? +this.val[1] : 0; this.memo(false); this.act(); snd.tap(); const no = (s) => { this.sad = 1; this.fill = null; this.reset(); this.layout(); this.wrong(s); this.ready(); };
    if (q.back) { await this.run(0.4, () => {}); if (v !== q.want) return no(`${josa(String(v), '은', '는')} 아니에요.`); this.fill = { each: 0, left: v }; this.layout(); this.right(0, 5, -3); this.ar.shout(`${v}개!`, '#FFE07A'); await this.run(1.2, () => {}); return this.next(); }
    if (v * q.b > q.n) { await this.run(0.4, () => {}); return no(`${v}개씩 ${q.b}바구니면 ${v * q.b}개예요. 당근이 모자라요.`); } this.fill = { each: v, left: q.n - v * q.b }; this.layout(); snd.pop(6); await this.run(0.7, (k) => { this.B.forEach((b, i) => { b.in.position.y = 1.6 + (1 - Math.min(1, k * 2.4 - i * 0.15 < 0 ? 0 : k * 2.4 - i * 0.15)) * 6; }); });
    if (v === q.want && r === q.r) { this.right(0, 5, 2); this.ar.shout(`${q.n} ÷ ${q.b} = ${v}${q.r ? ` … ${q.r}` : ''}`, '#FFE07A'); await this.run(1.4, () => {}); return this.next(); } await this.run(1.1, () => {}); const l = q.n - v * q.b; no(v === q.want ? `나머지가 ${josa(String(r), '이', '가')} 아니에요.` : `${l}개나 남아요. 더 나눌 수 있어요.`);
  }
  tick(dt) { void dt; void ease; void ball; }
}
