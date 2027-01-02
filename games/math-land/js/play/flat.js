// 백 칸 아파트: 위아래는 10씩, 옆은 1씩. 말랑이가 탄 바구니를 옮겨 알맞은 창문에 불을 켜요
import { T, add, grp, box, cyl, cone, label } from '../../../../hub/3d/toy.js';
import { Play, clear, CARD } from './kit.js';
import { c } from '../tone.js';
import * as snd from '../sound.js';
const DX = 1.62, DY = 1.5, OFF = new T.MeshStandardMaterial({ color: '#4F6F6A', roughness: 0.35 }), OFF2 = new T.MeshStandardMaterial({ color: '#8C6A4A', roughness: 0.35 }), LIT = new T.MeshStandardMaterial({ color: '#FFC93C', emissive: '#FFB020', emissiveIntensity: 0.9 }), PICK = new T.MeshStandardMaterial({ color: '#F6E7C8', emissive: '#FFF0D0', emissiveIntensity: 0.3 });
export class FlatGame extends Play {
  span = { w: 27, h: 19, y: 9.3, k: 0.1 }; spanN = { w: 19.6, h: 23, y: 9.4, k: 0.1 }; cast = { king: [12.4, 0, 3, 0.38, -0.4], kingN: [7.2, 0, 7, 0.26, -0.4] }; cur = 33; done0 = new Set();
  build() {
    const b = (this.house = grp(this.g)); add(b, box(18.8, 15.8, 3, 0.4), '#C4593A', 0.6, 8, -1.6); add(b, box(19.6, 0.7, 4, 0.25), c.wood, 0.6, 0.35, -1); add(b, box(5, 2.4, 2.6, 0.3), '#E8CF9E', this.wx(0) + 0.9, 16.9, -1.4); add(b, cone(3, 1.5, 4), '#8A3A22', this.wx(0) + 0.9, 18.8, -1.4, [0, Math.PI / 4, 0]);
    for (let f = 0; f < 10; f++) { add(b, box(1.5, 1.1, 0.3, 0.2), CARD, -8.1, this.wy(f), 0); label(b, String(f * 10), 0.95, '#4A2A1A', -8.1, this.wy(f), 0.2); add(b, box(16.6, 0.16, 0.5, 0.05), '#E8CF9E', this.wx(4.5), this.wy(f) - 0.68, 0); }
    this.win9 = Array.from({ length: 101 }, (_, n) => { const m = add(b, box(1.2, 1.06, 0.3, 0.12), OFF, this.wx(n === 100 ? 0.55 : n % 10), n === 100 ? 16.8 : this.wy((n / 10) | 0), 0.02); m.userData.i = n; m.castShadow = false; return m; }); this.nums = grp(b); this.lift = grp(b); add(this.lift, box(1.56, 0.5, 1.3, 0.16), c.gold, 0, -0.44, 0.9); for (const x of [-0.7, 0.7]) add(this.lift, cyl(0.05, 0.05, 1.5, 6), c.dark, x, 0.1, 0.4); this.sign = grp(this.lift, 0, 1.75, 1.3);
    const L = [['◀', 'l', '1 작은 쪽으로'], ['▼', 'd', '10 작은 쪽으로'], ['▲', 'u', '10 큰 쪽으로'], ['▶', 'r', '1 큰 쪽으로']]; this.keys([...L.map(([t, k, label1]) => ({ t, k, label: label1, hold: 1 })), { k: 'go', t: '불 켜기', go: 1 }]);
  }
  wx(k) { return -6.5 + k * DX; } wy(f) { return 1.5 + f * DY; }
  spot(n) { return n === 100 ? [this.wx(0.55), 16.8] : [this.wx(n % 10), this.wy((n / 10) | 0)]; }
  set(q) { this.q ||= q; this.paintWin(); this.layout(); }
  paintWin() { const q = this.q; clear(this.nums); this.win9.forEach((m, n) => { m.material = this.done0.has(n) ? LIT : q.list?.includes(n) ? PICK : n % 10 < 5 ? OFF : OFF2; }); q.list?.forEach((n) => { const [x, y] = this.spot(n); label(this.nums, String(n), 0.92, '#4A2A1A', x, y, 0.2); }); }
  layout() { const [x, y] = this.spot(this.cur); this.lift.position.set(x, y, 0); this.lx = x; this.ly = y; this.post(); this.ry = 0; this.box.scale.setScalar(1.25); this.show(); }
  show() { clear(this.sign); add(this.sign, box(this.cur === 100 ? 2.7 : 2.1, 1.5, 0.3, 0.3), CARD); label(this.sign, String(this.cur), 1.25, '#4A2A1A', 0, 0, 0.2); this.sign.position.y = this.cur === 100 ? 1.5 : 1.75; }
  post() { const p = this.lift.position; this.box.position.set(p.x, p.y - 0.34, p.z + 1); }
  move(n) { if (n < 0 || n > 100) return snd.soft(); this.cur = n; [this.lx, this.ly] = this.spot(n); this.show(); snd.pop(2 + (n % 10)); }
  press(k) { if (k === 'go') return this.check(); const n = this.cur; this.move(k === 'u' ? (n === 90 ? 100 : n + 10) : k === 'd' ? n - 10 : k === 'r' ? n + 1 : n - 1); }
  code(e) { return { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', Enter: 'go', Space: 'go' }[e.code]; }
  up(e) { if (this.state !== 'ask') return; const n = this.which(e, this.win9); if (n >= 0) this.move(n); }
  async check() { const q = this.q, n = this.cur; this.act(); await this.run(0.35, () => {}); this.win9[n].material = LIT; if (n === q.want) { this.done0.add(n); this.right(this.lx, this.ly + 1, 2); this.ar.shout(`${n}!`, '#FFE07A'); await this.run(1.2, () => {}); return this.next(); } this.sad = 1; await this.run(0.7, () => {}); this.paintWin(); this.wrong(`지금 창문은 ${n}이에요.`.replace(/([2459])이에요/, '$1예요')); this.ready(); }
  tick(dt) { const k = 1 - Math.exp(-14 * dt), p = this.lift.position; p.x += (this.lx - p.x) * k; p.y += (this.ly - p.y) * k; this.post(); }
}
