// 거인 로봇 수리: 비에 맞게 두 팔의 기름통을 채우면 거인 로봇이 일어나 춤춰요
import { T, add, grp, box, cyl, ball } from '../../../../hub/3d/toy.js';
import { clear, ease } from './kit.js';
import { PadPlay } from './pad.js';
import { tag, HINT } from './pick.js';
import { c } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
const OIL = ['#D9603F', '#E9A63A'], GLASS = new T.MeshStandardMaterial({ color: '#CFE3DA', transparent: true, opacity: 0.26, roughness: 0.1, depthWrite: false }), OFF = new T.MeshStandardMaterial({ color: '#5A4A3A', roughness: 0.5 }), ON = new T.MeshStandardMaterial({ color: '#FFE07A', emissive: '#FFC53D', emissiveIntensity: 1.1 });
export class BotGame extends PadPlay {
  GO = '채우기'; side = 340; span = { w: 21, h: 9.8, y: 4.9, k: 0.14 }; spanN = { w: 16.6, h: 13, y: 5.2, k: 0.14 }; cast = { me: [-10.4, 0, 3, 2.4, 0.5], king: [10.4, 0, 1.4, 0.3, -0.4], meN: [-6.2, 0, 7, 2, 0.5], kingN: [6.6, 0, 7, 0.22, -0.4] };
  boxes(q) { return q.sum ? ['왼팔', '오른팔'] : q.two ? ['전항', '후항'] : ['□']; }
  build() {
    const b = (this.body = grp(this.g, 0, 0, -1.4)); for (const x of [-1, 1]) { add(b, box(1.3, 2, 1.5, 0.3), '#7A6A58', x, 1, 0); add(b, box(1.7, 0.7, 2.3, 0.3), '#5A4A3A', x, 0.35, 0.3); } add(b, box(4.6, 3.8, 2.6, 0.7), '#2F8A80', 0, 3.7, 0); add(b, box(2.6, 1.6, 0.3, 0.3), '#FFF1D2', 0, 3.8, 1.35); this.lamp = [-0.75, 0, 0.75].map((x) => add(b, ball(0.27, 16), OFF, x, 3.8, 1.6)); const h = (this.head = grp(b, 0, 6.7, 0)); add(h, box(3.4, 2.3, 2.4, 0.6), '#E8CF9E', 0, 0, 0); this.eyes = [-0.75, 0.75].map((x) => add(h, ball(0.42, 18), OFF, x, 0.15, 1.15, null, [1, 1, 0.5])); add(h, box(1.3, 0.2, 0.2, 0.08), c.dark, 0, -0.6, 1.2); add(h, cyl(0.1, 0.1, 1, 8), c.dark, 0, 1.5, 0); add(h, ball(0.32, 14), c.red, 0, 2, 0);
    this.arms = [-1, 1].map((s) => { const a = grp(b, s * 2.5, 5, 0); add(a, ball(0.8, 18), '#7A6A58', 0, 0, 0); add(a, box(2.6, 0.8, 0.8, 0.3), '#7A6A58', s * 1.5, 0, 0); return a; }); this.tank = [-1, 1].map((s, i) => { const k = grp(this.g, s * 5.6, 0, 0); add(k, cyl(1.9, 2.1, 0.5, 32), '#5A4A3A', 0, 0.9, 0); add(k, cyl(1.7, 1.7, 5.6, 32), GLASS, 0, 3.9, 0); add(k, cyl(1.9, 1.9, 0.4, 32), c.gold, 0, 6.8, 0); k.oil = add(k, cyl(1.5, 1.5, 1, 30), OIL[i], 0, 1.2, 0); k.lv = 0.02; k.t = grp(k); return k; }); this.pad();
  }
  set(q) { this.q ||= q; this.glow = 0; this.reset(); this.layout(); }
  /** 통에 보일 수: 적은 답이 있으면 그 수 */
  num(i) { const q = this.q, v = q.pair[1][i]; if (v !== null) return v; return this.val[q.two ? i : 0] === '' ? null : +this.val[q.two ? i : 0]; }
  layout() { const q = this.q; if (!q || !this.tank) return; const N = this.narrow, mx = Math.max(...[q.pair[1], q.want].flat().filter((v) => v !== null), ...(q.pair[0] || []).filter((v) => v !== null)); this.mx = mx * 1.12; this.tank.forEach((k, i) => { k.position.x = (i ? 1 : -1) * (N ? 5.1 : 5.6); clear(k.t); const a = q.pair[0]?.[i], b = q.pair[1][i], n = this.num(i); if (q.pair[0]) tag(k.t, a === null ? (this.val[0] || '□') : String(a), 0, 8, 0.6, 1.25, a === null ? { col: HINT } : {}); tag(k.t, n === null ? '□' : String(n), 0, 0.9, 2.3, 1.25, b === null ? { col: HINT } : {}); k.to = n === null ? 0.02 : Math.max(0.02, Math.min(1.05, n / this.mx)); }); }
  show() { super.show(); if (this.tank && this.q) this.layout(); }
  async go() {
    const q = this.q, v = this.val.map(Number); if (q.two && this.val[1] === '') return this.ar.say('두 칸을 모두 적어요', '#F98F3F', 1700); this.memo(false); this.act(); snd.tap(); slide(180, 320, 0.6, 'sine', 0.06); await this.run(0.7, () => {}); const ok = q.want.every((w, i) => w === v[i]);
    if (!ok) { this.sad = 1; const near = q.two && !q.sum && v[0] * q.want[1] === v[1] * q.want[0] && v[0]; await this.run(0.4, (u) => { this.head.rotation.y = Math.sin(u * 12) * 0.3; }); this.head.rotation.y = 0; this.reset(); this.wrong(near ? '비율은 같아요. 더 간단하게 나타내요.' : q.sum && v[0] + v[1] !== q.sum ? `더하면 ${v[0] + v[1]}이에요. 모두 ${q.sum}이어야 해요.`.replace(/([2459])이에요/, '$1예요').replace(/([2459])이어야/, '$1여야') : q.two ? `${v[0]} : ${v[1]}은 아니에요.`.replace(/([2459])은/, '$1는') : `${v[0]}은 아니에요.`.replace(/([2459])은/, '$1는')); return this.ready(); }
    this.glow = 1; this.right(0, 6, 2); this.ar.shout(q.two ? `${q.want[0]} : ${q.want[1]}!` : `${q.want[0]}!`, '#FFE07A'); this.joy = 1; await this.run(1.5, () => {}); this.joy = 0; this.next();
  }
  tick(dt, t) { const k = 1 - Math.exp(-7 * dt), calm = this.ar.calm, j = this.joy && !calm; this.tank.forEach((g) => { g.lv = ease(g.lv, g.to || 0.02, k); const h = g.lv * 5.1; g.oil.scale.y = h; g.oil.position.y = 1.2 + h / 2; }); for (const m of [...this.eyes, ...this.lamp]) m.material = this.glow ? ON : OFF; this.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = ease(a.rotation.z, s * (this.glow ? 0.9 + (j ? Math.sin(t * 11 + i * 3) * 0.4 : 0) : -0.35), k); }); this.body.position.y = j ? Math.abs(Math.sin(t * 8)) * 0.9 : 0; this.head.rotation.z = j ? Math.sin(t * 9) * 0.14 : this.glow ? 0 : 0.06; }
}
