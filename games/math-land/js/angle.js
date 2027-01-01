// 4학년 「각도 다리」: 각도기의 0°에서 시작해 빛 막대를 벌려 각도를 맞추면 다리 블록이 날아가요
import { T, c, add, box, ball, glow, grp } from '../../../hub/3d/toy.js';
import { protractor } from './props.js';
import { grid } from './desk.js';
import { angleList, kind } from './problems.js';
import { soft, good, tap } from './sound.js';
export const ARCH = [0, 2, -600];
export class AngleGame {
  constructor(W) {
    this.W = W; this.list = angleList(); this.cam = { pos: [0, 9.5, -576], look: [0, 4.6, -600], tall: [0, 14, -556] }; const g = this.g = grp(W.S, ARCH[0], ARCH[1], ARCH[2] + 1); this.a = 20; this.show = 20; { const m = new T.Mesh(new T.PlaneGeometry(180, 104), new T.MeshStandardMaterial({ map: grid(180, 104), roughness: 0.8 })); m.rotation.x = -Math.PI / 2; m.position.set(0, -2.6, -6); m.receiveShadow = true; g.add(m); protractor(g, 0, 0, -1); for (const s of [-1, 1]) add(g, box(2.4, 2.4, 3, 0.4), c.orange, s * 7.3, -1.5, -1); for (const [x, h, k] of [[-19, 13, c.gold], [-14.6, 16, c.red], [15, 15, c.leaf], [19, 12, c.orange]]) add(g, box(4, h, 7, 0.4), k, x, h / 2 - 2.6, -9); }
    add(g, box(7.4, 0.34, 0.34, 0.12), '#FFF8EA', 3.5, 0, 0.1); this.arm = grp(g, 0, 0, 0.2); add(this.arm, box(7.8, 0.44, 0.4, 0.15), glow('#FFC53D', 0.4), 3.8, 0, 0); add(this.arm, ball(0.62), c.gold, 7.5, 0, 0); add(g, ball(0.6), c.red, 0, 0, 0.2);
    this.fan = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#FF7F8E', transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false })); this.fan.position.z = -0.1; g.add(this.fan); this.plane = new T.Plane(new T.Vector3(0, 0, 1), -(ARCH[2] + 1.2)); this.paint();
  }
  ask(n) { this.n = n; this.wrong = 0; this.a = 0; return this.list[n].ask; }
  get step() { return this.list[this.n].step; }
  set(v) { const q = Math.max(0, Math.min(180, Math.round(v / this.step) * this.step)); if (q !== this.a) { this.a = q; tap(); } if (this.wrong > 1) this.W.tip(`지금은 ${this.a}°예요`); }
  controls(el, done) { const mk = (t, k, f, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = k; b.textContent = t; b.setAttribute('aria-label', label || t); b.onclick = f; return b; }; el.replaceChildren(mk('조금 오므리기', 'mid', () => this.set(this.a - this.step)), mk('조금 벌리기', 'mid', () => this.set(this.a + this.step)), mk('이 각도예요', 'big', () => done())); }
  tip() { return this.step === 5 ? '막대 끝을 끌어요. 눈금과 눈금 가운데는 5°예요.' : '막대 끝을 끌어서 벌려요. 작은 눈금 한 칸은 10°예요.'; }
  tap(ray) { const p = new T.Vector3(); if (!ray.ray.intersectPlane(this.plane, p)) return; const x = p.x - ARCH[0], y = p.y - ARCH[1]; if (Math.hypot(x, y) < 0.8 || Math.hypot(x, y) > 12) return; let d = Math.atan2(y, x) * 180 / Math.PI; if (d < 0) d = d < -90 ? 180 : 0; this.set(d); }
  drag(ray) { this.tap(ray); }
  check() { const q = this.list[this.n]; if (this.a === q.want) { good(); this.W.fx.burst(ARCH[0] + Math.cos(this.a * Math.PI / 180) * 7.5, ARCH[1] + Math.sin(this.a * Math.PI / 180) * 7.5, ARCH[2] + 2, { n: 30 }); this.note = `${q.want}°, ${kind(q.want)}이에요!`; return true; } this.wrong++; soft(); this.W.tip(180 - this.a === q.want ? '오른쪽 0에서 시작해 벌어진 만큼 읽어 봐요.' : this.wrong > 1 ? `지금은 ${this.a}°예요. ${this.a < q.want ? '더 벌려요.' : '더 오므려요.'}` : this.a < q.want ? '조금 더 벌려야 해요.' : '조금 오므려야 해요.'); return false; }
  paint() { const A = this.show * Math.PI / 180, n = Math.max(2, Math.ceil(this.show / 4)), P = [], r = 4.2; for (let i = 0; i < n; i++) { const a = A * i / n, b = A * (i + 1) / n; P.push(0, 0, 0, Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(b) * r, Math.sin(b) * r, 0); } this.fan.geometry.dispose(); this.fan.geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); this.arm.rotation.z = A; }
  tick(dt) { if (Math.abs(this.show - this.a) > 0.05) { this.show += (this.a - this.show) * Math.min(1, dt * 14); this.paint(); } }
  end() { this.W.S.remove(this.g); this.g.traverse((o) => o.geometry?.dispose()); }
}
