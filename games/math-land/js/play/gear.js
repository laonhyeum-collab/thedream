// 톱니 돌문: 알맞은 수가 적힌 돌을 모두 눌러요. 약수는 톱니바퀴를 똑같이 나누는 수, 공배수는 두 톱니바퀴가 다시 만나는 때예요
import { T, add, grp, cyl, box, label, tor } from '../../../../hub/3d/toy.js';
import { Play, clear, ease, smooth, CARD } from './kit.js';
import { josa } from './problems4.js';
import { c, POP } from '../tone.js';
import * as snd from '../sound.js';
/** 톱니가 꼭 n개인 바퀴 (너무 많으면 36개까지) */
export const wheel = (g, n, r, k, t = 0.8) => { const m = Math.max(6, Math.min(36, n)), w = grp(g), s = Math.min(1.1, r * 3.1 / m); add(w, cyl(r, r, t, 48), k, 0, 0, 0, [Math.PI / 2, 0, 0]); for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2; add(w, box(s, 0.9, t * 0.94, s * 0.16), k, Math.sin(a) * (r + 0.26), Math.cos(a) * (r + 0.26), 0, [0, 0, -a]); } return w; };
export class GearGame extends Play {
  span = { w: 27, h: 16, y: 7.7, k: 0.12 }; spanN = { w: 19.8, h: 20, y: 9.4, k: 0.12 }; on = []; cur = -1; gap1 = 0; turn = 0;
  cast = { me: [-11.6, 0, 4, 2.8, 0.5], king: [12.2, 0, 3, 0.38, -0.4], meN: [-7, 0, 7, 2.4, 0.5], kingN: [7.4, 0, 7, 0.27, -0.4] };
  build() {
    const d = (this.door = grp(this.g)); add(d, box(21, 15.4, 1, 0.8), '#493B36', 0, 0, -2.2); this.sun = add(d, box(17, 13, 0.4, 0.4), new T.MeshStandardMaterial({ color: '#FFEED0', emissive: '#FFC130', emissiveIntensity: 0.7 }), 0, 0, -1.7); for (const s of [-1, 1]) add(d, box(2, 15.8, 2.4, 0.6), '#E6BB8E', s * 10, 0, -0.8); add(d, box(22.6, 1.8, 2.8, 0.6), '#E9C39C', 0, 7.9, -0.8);
    this.leaf = [-1, 1].map((s) => { const g = grp(d, s * 4.6, 0, -0.8); add(g, box(9.1, 14.4, 1.1, 0.35), '#EDC287'); return g; }); this.stones = grp(d); this.wheels = grp(d); this.halo = add(d, tor(1.5, 0.15), POP.star, 0, 0, 1); this.halo.visible = false; this.pad = add(d, new T.PlaneGeometry(19, 9.6), new T.MeshBasicMaterial({ visible: false }), 0, -2.1, 1.2); this.keys([{ k: 'go', t: '돌문 열기', go: 1 }]);
  }
  layout() { const n = this.narrow; this.door.position.set(0, n ? 10.2 : 7.8, 0); this.door.scale.setScalar(n ? 0.84 : 0.94); }
  set(q) {
    this.q ||= q; clear(this.stones); clear(this.wheels); this.on = []; this.cur = -1; this.gap1 = 0; const two = q.ns.length > 1; this.ws = q.ns.map((n, i) => { const g = grp(this.wheels, two ? (i ? 2.75 : -2.75) : 0, 4.5, 0.3), w = wheel(g, n, two ? 1.8 : 1.9, i ? '#59B54C' : c.gold); add(g, cyl(1.2, 1.2, 0.3, 30), CARD, 0, 0, 0.4, [Math.PI / 2, 0, 0]); label(g, String(n), 1.35, '#4A2A1A', 0, 0, 0.58); return w; });
    const n = q.list.length, col = Math.ceil(n / 2), sx = Math.min(4.3, 17.4 / col); this.st = q.list.map((v, i) => { const r = (i / col) | 0, m = r ? n - col : col, g = grp(this.stones, ((i % col) - (m - 1) / 2) * sx, r ? -4.5 : -0.6, 0.1); g.userData.m = add(g, cyl(1.5, 1.6, 0.8, 36), '#F4D9B4', 0, 0, 0, [Math.PI / 2, 0, 0]); label(g, String(v), 1.45, '#4A2A1A', 0, 0, 0.43); return g; }); this.show(); this.layout();
  }
  show() { this.st.forEach((g, i) => { g.userData.m.material = this.on.includes(i) ? (this.mOn ||= new T.MeshStandardMaterial({ color: '#FFC53D', emissive: '#FAAF00', emissiveIntensity: 0.5, roughness: 0.5 })) : (this.mOff ||= new T.MeshStandardMaterial({ color: '#FFF6E3', emissive: '#FFEBC7', emissiveIntensity: 0.3, roughness: 0.8 })); }); }
  tap(i) { const k = this.on.indexOf(i); if (k >= 0) { this.on.splice(k, 1); snd.soft(); } else { if (this.q.one) this.on = []; this.on.push(i); snd.pop(3 + this.on.length * 2); this.turn = 0.5; } this.show(); }
  press(k) { const n = this.st.length; if (k === 'L' || k === 'R') { this.cur = (this.cur + (k === 'R' ? 1 : n - 1) + n) % n; return snd.tap(); } if (k === 'put') return this.cur < 0 ? undefined : this.tap(this.cur); if (k === 'go') return this.check(); if (/^s\d+$/.test(k)) this.tap(+k.slice(1)); }
  code(e) { return { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'L', ArrowDown: 'R', Space: 'put', Enter: 'go' }[e.code]; }
  up(e) { if (this.state !== 'ask') return; const h = this.hit(e, [this.pad]); if (!h) return; const p = this.door.worldToLocal(h.point.clone()); let b = -1, m = 2; this.st.forEach((g, i) => { const d = Math.hypot(g.position.x - p.x, g.position.y - p.y); if (d < m) { m = d; b = i; } }); if (b >= 0) { this.cur = -1; this.tap(b); } }
  async check() {
    const q = this.q; if (!this.on.length) return this.ar.say('먼저 돌을 눌러요', '#F98F3F', 1500); this.act(); this.turn = 0.8; snd.tap(); await this.run(0.55, () => {}); const no = this.on.filter((i) => !q.want.includes(q.list[i])); if (no.length || this.on.length < q.want.length) { const v = String(q.list[no[0]]); this.on = this.on.filter((i) => !no.includes(i)); this.sad = 1; this.shake = 0.2; this.show(); this.wrong(no.length ? `${josa(v, '은', '는')} 아니에요.` : '아직 더 있어요.'); return this.ready(); }
    const b = this.door.position; this.turn = 2; this.right(0, b.y, 4); this.ar.shout('돌문이 열렸어요!', '#FFE07A'); const Y = this.st.map((g) => g.position.clone()); await this.run(1.5, (k) => { const s = smooth(Math.min(1, k * 1.5)); this.gap1 = s; this.st.forEach((g, i) => { g.position.x = Y[i].x + Math.sign(Y[i].x || 1) * s * 9; g.scale.setScalar(1 - s * 0.98); }); this.wheels.scale.setScalar(1 - s * 0.98); }); this.wheels.scale.setScalar(1); this.next();
  }
  tick(dt, t) { this.leaf.forEach((g, i) => { g.position.x = (i ? 1 : -1) * (4.6 + this.gap1 * 3.6); g.scale.x = 1 - this.gap1 * 0.75; }); this.turn = Math.max(0, this.turn - dt); const v = this.turn > 0 ? 2.4 : this.ar.calm ? 0 : 0.14, n = (this.q || this.set1[0]).ns; this.ws.forEach((w, i) => { w.rotation.z += dt * v * (i ? -n[0] / n[1] : 1); }); const on = this.cur >= 0 && this.state === 'ask' && this.st[this.cur]; this.halo.visible = !!on; if (on) { this.halo.position.set(on.position.x, on.position.y, 0.6); this.halo.scale.setScalar(1.1 + Math.sin(t * 6) * 0.05); } void ease; }
}
