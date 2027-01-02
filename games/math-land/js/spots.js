// 학년 사이의 놀이: 숫자 징검돌, 지우개 방방, 주사위 마당, 자 미끄럼틀, 종이배. 새 놀이는 이 파일에 하나 더하면 돼요
import { T, add, grp, box, cyl, shape, glow, canvas, label } from '../../../hub/3d/toy.js';
import { c, COL } from './tone.js';
import { star, GC } from './props.js';
import { STONES, SPOTS, SLIDE, BOOKS } from './plan.js';
import * as snd from './sound.js';
const any = (n) => Math.floor(Math.random() * n);
export class Spots {
  /** W: { S, fx, me(), say(글), win(글), star(개수), calm(), grade() } */
  constructor(W, D) { this.W = W; this.D = D; this.next = 0; this.faces = STONES.map(() => null); this.setGrade(1); this.stars = []; const geo = shape(star(1.3), 0.5, 0.12), m = glow('#FFD23D', 0.35);
    for (const [x, y, z] of [[-9, 11, 38], [-4, 14, 38], [1, 11, 38], [-4, 19, 38], [-26, 3, 3], [-25, 3, -37], [24, 3, 38], [34.5, 9.5, -42], [75, 3, 2], [-79, 3, 6], [-30, 3, 23], [20, 3, -19], [-76, 3, -30]]) { const o = add(W.S, geo, m, x, y, z); this.stars.push({ o, x, y, z, off: 0 }); }
    this.dice = [41, 51.5].map((x, i) => { const g = grp(W.S, x, 2.6, [40, 37][i]); add(g, box(5.2, 5.2, 5.2, 0.7), i ? c.red : '#FFF8EA'); const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }; for (const [n, rot] of [[1, [0, 0, 0]], [6, [Math.PI, 0, 0]], [2, [Math.PI / 2, 0, 0]], [5, [-Math.PI / 2, 0, 0]], [3, [0, 0, -Math.PI / 2]], [4, [0, 0, Math.PI / 2]]]) { const f = grp(g); f.rotation.set(...rot); for (const [a, b] of P[n]) add(f, cyl(0.5, 0.5, 0.1, 18), i ? '#FFF8EA' : n === 1 ? c.red : c.dark, a * 1.35, 2.58, b * 1.35); } return { g, n: 1, t: 1, from: new T.Quaternion(), to: new T.Quaternion(), y: 2.6 }; }); }
  /** 징검돌 숫자: 1학년은 1씩, 2학년은 2씩 … 6학년은 6씩 뛰어 세기 */
  setGrade(k) { this.step = k; this.next = 0; STONES.forEach(([x, z], i) => { if (this.faces[i]) { this.W.S.remove(this.faces[i].o); this.faces[i].o.material.map.dispose(); } const n = String((i + 1) * k), t = canvas(128, 128, (q) => { q.fillStyle = COL[i % 6]; q.beginPath(); q.arc(64, 64, 62, 0, 7); q.fill(); q.fillStyle = '#fff'; q.font = `${n.length > 1 ? 66 : 84}px Jua`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, 64, 70); }), o = new T.Mesh(new T.CircleGeometry(1.7, 30), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5, emissive: '#fff', emissiveIntensity: 0 })); o.rotation.x = -Math.PI / 2; o.position.set(x, 0.53, z); o.receiveShadow = true; this.W.S.add(o); this.faces[i] = { o, hop: 0 }; }); }
  /** 발을 디뎠을 때. 방방이면 튀어 오르는 힘을 돌려줘요 */
  land(x, z, fell) { if (Math.abs(x + 4) < 9 && Math.abs(z - 38) < 4.6) { this.squash = 1; snd.pop(5 + any(6)); this.W.fx.ring(x, 1.9, z, 4, '#FFF9EC'); return fell > 12 ? 30 : 24; } return 0; }
  step1(x, z) {
    for (const [i, [a, b]] of STONES.entries()) if (Math.hypot(x - a, z - b) < 2.2) { if (i === this.next) { this.next++; this.faces[i].hop = 1; snd.pop(i * 2); this.W.fx.burst(a, 1, b, { n: 10, power: 3, colors: [COL[i % 6] === undefined ? 0xFFD23D : parseInt(COL[i % 6].slice(1), 16), 0xFFFFFF] }); if (this.next === 1) this.W.say(`${this.step}씩 커지게 차례로 밟아요`); if (this.next === 10) { this.W.win(`${this.step}씩 뛰어 세기 성공!`); this.W.star(3); setTimeout(() => { this.next = 0; }, 2500); } } return; }
  }
  pick(x, y, z) { for (const s of this.stars) if (!s.off && Math.hypot(x - s.x, z - s.z) < 3.2 && Math.abs(y + 2.5 - s.y) < 3.6) { s.off = 30; s.o.visible = false; snd.good(); this.W.fx.burst(s.x, s.y, s.z, { n: 22, power: 6 }); this.W.star(1); } }
  roll() { if (this.dice.some((d) => d.t < 1)) return null; const R = { 1: [0, 0, 0], 6: [Math.PI, 0, 0], 2: [-Math.PI / 2, 0, 0], 5: [Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2] }; for (const d of this.dice) { d.n = 1 + any(6); d.t = 0; d.from.copy(d.g.quaternion); d.to.setFromEuler(new T.Euler(...R[d.n])); d.ax = new T.Vector3(Math.random() - 0.5, 0.3, Math.random() - 0.5).normalize(); } const [a, b] = this.dice.map((d) => d.n), mul = this.step > 1, v = mul ? a * b : a + b, L = new Set([v]); while (L.size < 3) { const q = v + [-3, -2, -1, 1, 2, 3, a, b][any(8)]; if (q > 0) L.add(q); } return { ask: `${a} ${mul ? '×' : '+'} ${b} = ?`, v, list: [...L].sort((p, q) => p - q) }; }
  tick(dt, t) {
    for (const s of this.stars) { if (s.off > 0) { s.off -= dt; if (s.off <= 0) { s.off = 0; s.o.visible = true; } continue; } s.o.rotation.y = Math.sin(t * 1.6 + s.x) * 0.7; s.o.position.y = s.y + Math.sin(t * 2 + s.z) * 0.35; }
    this.faces.forEach((f, i) => { f.hop = Math.max(0, f.hop - dt * 2); const on = i < this.next || (i === this.next && Math.sin(t * 5) > 0); f.o.material.emissiveIntensity = on ? 0.16 : 0; f.o.position.y = 0.53 + Math.sin(f.hop * Math.PI) * 1.2; });
    this.squash = Math.max(0, (this.squash || 0) - dt * 2.6); this.D.eraser.scale.set(1 + Math.sin(this.squash * 9) * this.squash * 0.06, 1 - Math.sin(this.squash * 9) * this.squash * 0.32, 1);
    for (const d of this.dice) { if (d.t < 1) { d.t = Math.min(1, d.t + dt / 1.15); const e = 1 - (1 - d.t) ** 2; d.g.quaternion.slerpQuaternions(d.from, d.to, e); d.g.quaternion.multiply(new T.Quaternion().setFromAxisAngle(d.ax, (1 - e) * 14)); d.g.position.y = d.y + Math.abs(Math.sin(d.t * Math.PI * 2)) * 7 * (1 - d.t); } }
  }
}
