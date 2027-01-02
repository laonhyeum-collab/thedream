// 말랑 버스: 줄 선 친구를 눌러 태워요. 탄 친구를 누르면 내려요. 「몇째」 문제는 그 친구 한 명만 태워요
import { add, grp, cyl, box, label } from '../../../../hub/3d/toy.js';
import { Play, clear, follow, sendTo, CARD } from './kit.js';
import { c, POP } from '../tone.js';
import { slide } from '../chase/music.js';
import * as snd from '../sound.js';
export class BusGame extends Play {
  span = { w: 27, h: 14, y: 3.6, k: 0.3 }; spanN = { w: 20.5, h: 20, y: 3, k: 0.3 };
  cast = { me: [12.4, 0, 3, 2.9, -0.5], king: [-13.4, 0, -1, 0.36, 0.5], meN: [6.8, 0, 19, 2.8, -0.3], kingN: [-6.8, 0, 19, 0.3, 0.4] };
  async load() { this.list = await this.pals(9); await super.load(); }
  build() {
    const b = (this.bus = grp(this.g)); add(b, box(21, 4, 6.4, 1), '#D9552F', 0, 3.3, 0); add(b, box(21.1, 0.9, 6.5, 0.3), '#FFE2A0', 0, 2.6, 0); add(b, box(20, 0.3, 5.4, 0.1), c.dark, 0, 5.2, 0); add(b, box(0.9, 2.6, 6, 0.4), '#D9552F', 10.3, 6, 0); add(b, box(0.3, 1.9, 5, 0.1), '#DCEBDF', 10.6, 6.4, 0); add(b, box(1, 1, 5.4, 0.3), '#FFE07A', 10.4, 2.4, 0); this.wheel = [-6.6, 6.6].map((x) => { const w = grp(b, x, 1.6, 3.2); add(w, cyl(1.7, 1.7, 0.9, 32), '#2A1B14', 0, 0, 0, [Math.PI / 2, 0, 0]); add(w, cyl(0.8, 0.8, 1.1, 20), c.gold, 0, 0, 0, [Math.PI / 2, 0, 0]); add(w, box(1.2, 0.25, 1.16, 0.05), c.wood); return w; }); this.sign = grp(b, 0, 3.9, 3.35); add(b, box(5.4, 1.9, 0.3, 0.3), CARD, 0, 3.9, 3.2);
    this.flag = grp(this.g); add(this.flag, cyl(0.12, 0.12, 4), c.wood, 0, 2, 0); add(this.flag, box(2.2, 1.5, 0.2, 0.14), POP.go, 0, 3.7, 0.1); label(this.flag, '앞', 1.2, '#43210A', 0, 3.7, 0.24); this.ring = add(this.g, cyl(1.35, 1.35, 0.14, 40), POP.star, 0, 0.1, 0);
    this.list.forEach((f, i) => { const q = grp(this.g); q.add(f); f.scale.setScalar(2); q.userData.i = i; q.userData.f = f; this.list[i] = q; }); this.on = [];
  }
  set(q) { this.q ||= q; this.on = []; this.bus.position.x = 0; const many = q.as === 'count'; this.keys(many ? [{ k: '-', t: '−', label: '한 명 내리기' }, { k: 'go', t: '출발', go: 1 }, { k: '+', t: '+', label: '한 명 태우기' }] : [{ k: '+', t: '◀', label: '뒤쪽 친구로' }, { k: 'go', t: '출발', go: 1 }, { k: '-', t: '▶', label: '앞쪽 친구로' }]); this.flag.visible = !many; this.layout(true); }
  /** 줄 선 자리. 앞이 오른쪽이고, 세운 휴대폰에서는 친구를 더 크게 두 줄로 서요 */
  place(i) { return this.narrow ? [7.6 - (i % 5) * 3.8, 0, i < 5 ? 6.4 : 11] : [8.8 - i * 2.3, 0, 7]; }
  layout(now) { if (!this.q && !this.set1) return; const many = (this.q || this.set1[0]).as === 'count'; this.list.forEach((o) => { const i = o.userData.i, s = this.on.indexOf(i), [x, y, z] = this.place(i); if (s >= 0) sendTo(o, many ? (this.narrow ? -8.3 + s * 2.07 : -8.6 + s * 2.05) : 0, 5.3, 0, now === true); else sendTo(o, x, y, z, now === true); }); this.list.forEach((o) => o.scale.setScalar(this.narrow ? 1.4 : 1)); const [x, , z] = this.place(0); this.flag.position.set(x + 2, 0, z); this.count(); }
  count() { clear(this.sign); label(this.sign, `${this.on.length}명`, 1.4, '#4A2A1A', 0, 0, 0.05); }
  flip(i) { const many = this.q.as === 'count', at = this.on.indexOf(i); if (at >= 0) { this.on.splice(at, 1); snd.soft(); } else { if (!many) this.on = []; this.on.push(i); snd.pop(many ? this.on.length * 2 : 8); } this.layout(); }
  press(k) { if (k === 'go') return this.leave(); const many = this.q.as === 'count'; if (!many) { const i = this.on[0] ?? (k === '+' ? -1 : 1); return this.flip(Math.max(0, Math.min(8, i + (k === '+' ? 1 : -1))) === this.on[0] ? -9 : Math.max(0, Math.min(8, i + (k === '+' ? 1 : -1)))); } if (k === '+') { const i = this.list.findIndex((_, j) => !this.on.includes(j)); if (i >= 0) this.flip(i); } else if (this.on.length) this.flip(this.on.at(-1)); }
  code(e) { const many = this.q?.as === 'count'; return { ArrowRight: many ? '+' : '-', ArrowLeft: many ? '-' : '+', Enter: 'go', Space: 'go' }[e.code]; }
  up(e) { if (this.state !== 'ask') return; let o = this.hit(e, this.list)?.object; while (o && o.userData.i === undefined) o = o.parent; if (o) this.flip(o.userData.i); }
  async leave() {
    const q = this.q, many = q.as === 'count'; if (!many && !this.on.length) return this.ar.say('먼저 친구를 한 명 눌러요', '#F98F3F', 1600); this.act(); const ok = many ? this.on.length === q.want : this.on[0] === q.want; await this.run(0.45, () => {});
    if (!ok) { this.sad = 1; slide(260, 200, 0.25, 'square', 0.06); await this.run(0.5, (k) => { this.bus.position.x = Math.sin(k * 20) * 0.25 * (1 - k); }); this.bus.position.x = 0; const n = this.on.length; this.wrong(many ? `지금은 ${n}명이에요.` : '그 친구가 아니에요.'); if (!many) { this.on = []; this.layout(); } return this.ready(); }
    this.right(0, 8, 4); this.list.forEach((o) => { if (this.on.includes(o.userData.i)) o.userData.f.mood('cheer'); }); this.ar.shout(many ? `${q.want}명 출발!` : '출발!', '#FFE07A'); slide(180, 420, 0.7, 'triangle', 0.08); await this.run(0.6, () => {}); this.ride = 1; await this.run(1, (k) => { this.bus.position.x = k * k * 50; this.on.forEach((i) => { this.list[i].position.x = this.list[i].userData.to[0] + k * k * 50; }); }); this.ride = 0; this.list.forEach((o) => o.userData.f.mood('smile')); this.next();
  }
  tick(dt, t) { if (!this.ride) this.list.forEach((o) => follow(o, dt)); this.list.forEach((o, i) => { o.userData.f.position.y = this.ar.calm ? 0 : Math.abs(Math.sin(t * 2.4 + i * 1.7)) * 0.12; }); this.wheel.forEach((w) => { w.rotation.z = -this.bus.position.x / 1.7; }); const p = this.on.length ? null : this.place(0); this.ring.visible = !!p && this.q?.as === 'count'; if (p) this.ring.position.set(p[0], 0.1, p[2]); }
}
