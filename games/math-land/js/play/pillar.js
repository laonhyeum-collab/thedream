// 유물 기둥: 기둥의 칸을 잘게 나누거나 합쳐 크기가 같은 분수를 만들어요
import { T, add, grp, cyl, box, tor } from '../../../../hub/3d/toy.js';
import { Play, clear, ease, CARD } from './kit.js';
import { gcd } from './problems5.js';
import { frac3 } from '../props.js';
import { josa } from './problems4.js';
import { c, POP } from '../tone.js';
import * as snd from '../sound.js';
const H = 9.4, Y0 = 4.1;
export class PillarGame extends Play {
  span = { w: 27, h: 16.4, y: 7.7, k: 0.12 }; spanN = { w: 19.8, h: 17.4, y: 8, k: 0.12 }; sel = 0; fill = [0, 0];
  cast = { me: [-11.4, 0, 4, 2.9, 0.5], king: [11.8, 0, 3, 0.4, -0.4], meN: [-7.6, 0, 6, 2.1, 0.5], kingN: [8.3, 0, 7, 0.24, -0.4] };
  build() {
    this.cols = [0, 1].map(() => { const g = grp(this.g); add(g, box(6, 3.2, 4, 0.5), '#E6BB8E', 0, 1.6, 0); add(g, box(6.4, 0.8, 4.4, 0.3), '#E2AF7B', 0, 3.5, 0); add(g, box(6.2, 1.1, 4.2, 0.4), '#E2AF7B', 0, Y0 + H + 0.5, 0); add(g, box(4.4, H, 2.6, 0.2), '#FFF5E1', 0, Y0 + H / 2 - 0.1, 0); const f = add(g, box(4.6, 1, 2.9, 0.1), new T.MeshStandardMaterial({ color: '#FFC02E', emissive: '#FAAF00', emissiveIntensity: 0.35, roughness: 0.4 }), 0, Y0, 0), L = new T.InstancedMesh(new T.BoxGeometry(4.7, 0.09, 3), new T.MeshStandardMaterial({ color: '#8C5D3F' }), 90); L.frustumCulled = false; g.add(L); const tag = grp(g, 0, 1.75, 2.1); add(tag, box(4.6, 2.9, 0.3, 0.3), CARD); const txt = grp(tag, 0, 0, 0.2), ring = add(g, box(7, 0.5, 5, 0.2), POP.star, 0, 0.1, 0); return { g, f, L, txt, ring, tag }; }); void cyl; void tor;
  }
  layout() { const n = this.narrow; this.cols.forEach((C, i) => { C.g.position.set((i ? 1 : -1) * (n ? 4.2 : 4.9), 0, 0); C.g.scale.setScalar(n ? 0.98 : 1); }); }
  get one() { return (this.q || this.set1[0]).P.length < 2; }
  set(q) {
    this.q ||= q; const one = q.P.length < 2; this.F = one ? [[...q.P[0]], [...q.P[0]]] : q.P.map((v) => [...v]); this.sel = one ? 1 : 0; this.fill = [0, 0]; this.dark1 = q.as === 'big'; const B = q.as === 'same' ? ['×2', '×3', '×5', '÷2', '÷3', '÷5'] : q.as === 'low' ? ['÷2', '÷3', '÷5', '×2', '×3', '×5'] : ['×2', '×3', '×5', '÷2', '÷3', '÷5'];
    this.keys([...B.map((t) => ({ k: t, t, label: `분모와 분자에 ${t[0] === '×' ? '곱하기' : '나누기'} ${t[1]}` })), { k: 'go', t: q.as === 'big' ? '이쪽이 커요' : '다 됐어요', go: 1 }]).classList.add('tight'); this.show(); this.layout();
  }
  show() { const q = this.q || this.set1[0], m = new T.Matrix4(); this.cols.forEach((C, i) => { const [n, d] = this.F[i]; for (let k = 0; k <= d; k++) C.L.setMatrixAt(k, m.makeScale(1, Math.min(1, 16 / d), 1).setPosition(0, Y0 + k * H / d, 0)); C.L.count = d + 1; C.L.instanceMatrix.needsUpdate = true; clear(C.txt); const dec = q.dec === i && d === 10; frac3(C.txt, dec ? `0.${n}` : [n, d], 2.5, '#4A2A1A', 0, 0, 0); C.ring.visible = this.sel === i && !this.one; }); }
  press(k) {
    if (k === 'L' || k === 'R') { if (!this.one) { this.sel = k === 'L' ? 0 : 1; snd.tap(); this.show(); } return; } if (k === 'go') return this.check(); const m = k.match(/^([×÷])(\d)$/); if (!m) return; const F = this.F[this.sel], v = +m[2]; if (m[1] === '×') { if (F[1] * v > 90) return this.ar.say('칸이 너무 잘아요. 다른 수로 나누어 봐요', '#F98F3F', 1700); F[0] *= v; F[1] *= v; } else { if (F[0] % v || F[1] % v) { snd.soft(); return this.ar.say(`둘 다 ${josa(String(v), '으로', '로')} 나누어떨어지지 않아요`, '#F98F3F', 1700); } F[0] /= v; F[1] /= v; } snd.pop(v * 2 + (m[1] === '×' ? 4 : 0)); const C = this.cols[this.sel].g.position; this.fx.burst(C.x, Y0 + H / 2, 3, { n: 10, power: 5, up: 3, size: 0.24, colors: [0xF2A92E, 0xFFF1D2] }); this.pop1 = 1; this.show();
  }
  code(e) { return { ArrowLeft: 'L', ArrowRight: 'R', Enter: 'go', Space: 'go', Digit2: '×2', Digit3: '×3', Digit5: '×5', KeyW: '÷2', KeyE: '÷3', KeyT: '÷5' }[e.code]; }
  up(e) { if (this.state !== 'ask' || this.one) return; for (const i of [0, 1]) if (this.hit(e, [this.cols[i].g])) { if (this.sel !== i) { this.sel = i; snd.pop(5 + i * 3); this.show(); } return; } }
  async check() {
    const q = this.q, F = this.F; this.act(); snd.tap(); let bad = ''; if (q.as === 'same' && F[1][1] !== q.den) bad = `지금 분모는 ${F[1][1]}${/[2459]$/.test(F[1][1]) ? '예요' : '이에요'}.`; if (q.as === 'low' && gcd(...F[1]) > 1) bad = '아직 더 나눌 수 있어요.'; if (q.as === 'com' && F[0][1] !== F[1][1]) bad = '두 분모가 아직 달라요.'; await this.run(0.45, () => {}); const big = q.as === 'big'; if (big && this.sel !== q.want) bad = '이쪽이 더 작아요.'; if (bad) { this.sad = 1; this.shake = 0.2; this.wrong(bad); return this.ready(); }
    if (big) { this.dark1 = false; await this.run(0.9, () => {}); } const C = this.cols[this.sel].g.position; this.right(C.x, Y0 + H / 2, 4); const s = (v) => v.join('/'); void s; this.ar.shout(big ? '이쪽이 더 커요!' : q.as === 'com' ? '분모가 같아졌어요!' : '크기가 같아요!', '#FFE07A'); await this.run(1.3, (k) => { this.cols.forEach((c1, i) => { if (big ? i === this.sel : 1) c1.g.position.y = Math.abs(Math.sin(k * 9.4)) * 0.6 * (1 - k); }); }); this.next();
  }
  tick(dt) { this.cols.forEach((C, i) => { const [n, d] = this.F[i], w = this.dark1 ? 0 : n / d; this.fill[i] = ease(this.fill[i], w, 1 - Math.exp(-6 * dt)); const h = Math.max(0.001, this.fill[i] * H); C.f.visible = h > 0.02; C.f.scale.y = h; C.f.position.y = Y0 + h / 2; }); this.pop1 = Math.max(0, (this.pop1 || 0) - dt * 4); this.cols[this.sel].tag.scale.setScalar(1 + this.pop1 * 0.1); void c; }
}
