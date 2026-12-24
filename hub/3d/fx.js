// 🎉 어느 배경에나 얹는 효과: 별똥 알갱이·충격파·색종이. 밝은 배경에서도 또렷하게 보이도록 빛을 더하지 않고 제 색 그대로 그려요
// const fx = new Fx(S); fx.burst(x, y, z, { n, colors, power }); fx.ring(x, y, z, 크기, 색); fx.party(t); 매 화면 fx.move(dt, t)   · fx.calm 이면 조금만
import { THREE, Bits, Confetti } from './stage.js';
const star = () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.5 : 1.15; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }); };
export class Fx {
  constructor(S, { rings = 10, stars = 240, dots = 160 } = {}) {
    this.calm = false; this.S = S; const flat = () => new THREE.MeshBasicMaterial({ color: 0xffffff }); this.star = new Bits(S, stars, star()); this.star.m.o.material = flat(); this.dot = new Bits(S, dots, new THREE.SphereGeometry(1, 10, 8)); this.dot.m.o.material = flat(); this.conf = new Confetti(S, 280); this.i = 0;
    this.r = Array.from({ length: rings }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.84, 1, 56), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false })); m.visible = false; S.add(m); return { m, l: 0 }; });
  }
  burst(x, y, z, { n = 18, colors = [0xFFD23D, 0xFFFFFF], power = 4, up = power * 0.9, size = 0.13, life = 0.8, g = 10 } = {}) { if (this.calm) n = Math.ceil(n * 0.3); this.star.add(x, y, z, { n: Math.ceil(n * 0.6), color: colors, power, up, size, life, g }); this.dot.add(x, y, z, { n: Math.ceil(n * 0.4), color: colors, power: power * 1.2, up, size: size * 0.6, life, g }); }
  /** stand: 바닥이 아니라 정면을 보고 퍼지는 고리 */
  ring(x, y, z, size, color, { life = 0.5, stand = false } = {}) { const q = this.r[(this.i = (this.i + 1) % this.r.length)]; Object.assign(q, { l: life, L: life, size }); q.m.rotation.x = stand ? 0 : -Math.PI / 2; q.m.position.set(x, y, z); q.m.material.color.set(color); }
  party(t, { x = 0, y = -2, z = -3, w = 16 } = {}) { this.on = true; this.conf.start(x, y, z, w, t); }
  stop() { this.on = false; this.conf.hide(); }
  move(dt, t) { this.star.move(dt); this.dot.move(dt); this.conf.move(t); for (const q of this.r) { if (q.l <= 0) { q.m.visible = false; continue; } q.l -= dt; const k = 1 - Math.max(0, q.l) / q.L; q.m.scale.setScalar(0.2 + q.size * (1 - (1 - k) ** 3)); q.m.material.opacity = (1 - k) * 0.9; q.m.visible = true; } }
}
