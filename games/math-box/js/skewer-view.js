// 과일 꼬치 그림: 과수원 나들이 탁자 위의 긴 꼬치. 열 자리가 가득 차면 10이에요
import { MallangView } from './mallang-view.js';
import { THREE, V } from './world.js';
import { add, grp, box, cyl, cone, canvas, rn } from '../../../hub/3d/toy.js';
import * as O from '../../../hub/3d/orchard.js';
const MAKE = { 사과: [O.apple, 0.8, 0.45], 귤: [O.tang, 0.82, 0.36], 배: [O.pear, 0.7, 0.4], 딸기: [O.berry, 1.02, 0.38] }, TOP = 1.02, STICK = TOP + 0.95, GAP = 0.9;
export class SkewerView extends MallangView {
  scene() {
    this.field({ stall: [-7.6, -7, 0.35, 1.1], road: [[22, 9], [9, 4.8], [0, 2], [-5, -2], [-7, -6]], free: (x, z) => Math.abs(x) > 6.2 && z > -5, trees: [[5.2, -7.5, 1.35, 1], [10.8, -6.4, 1.4, 0], [-0.8, -10.5, 1.3, 0], [-14, -8, 1.35, 1], [15, -11, 1.3, 1], [5, -15, 1.3, 0], [-8, -15, 1.3, 1]], more: (q) => {
      const cloth = canvas(1024, 512, (c) => { c.fillStyle = '#FFF8EA'; c.fillRect(0, 0, 1024, 512); c.fillStyle = 'rgba(224,87,63,.42)'; for (let i = 0; i < 16; i += 2) c.fillRect(i * 64, 0, 64, 512); for (let i = 0; i < 8; i += 2) c.fillRect(0, i * 64, 1024, 64); }), m = new THREE.MeshStandardMaterial({ map: cloth, roughness: 0.9 }), d = O.wood('#9A6840', 0.5, 0.5);
      add(q, box(10.9, 0.18, 5.6, 0.07), '#FFF8EA', 0, TOP - 0.1, 1.4); const t = add(q, new THREE.PlaneGeometry(10.7, 5.4), m, 0, TOP + 0.005, 1.4, [-Math.PI / 2, 0, 0]); t.castShadow = false; for (let i = 0; i < 18; i++) add(q, new THREE.CircleGeometry(0.305, 20, Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: i % 2 ? '#F0A493' : '#FFF8EA', side: THREE.DoubleSide, roughness: 0.9 }), (i - 8.5) * 0.61, TOP - 0.16, 4.22); for (const x of [-4.8, 4.8]) for (const z of [-0.9, 3.7]) add(q, cyl(0.16, 0.2, 1), d, x, 0.45, z); add(q, box(3, 0.9, 1.3, 0.08), d, 0, 0.45, -2.35); O.shade(q, 0, 0.01, 1.5, 15, 8, 0.4);
      // 꼬치를 얹는 판과 열 자리
      add(q, box(9.9, 0.12, 1.35, 0.05), O.wood('#C98F55', 2, 0.5), 0, TOP + 0.06, 0); for (let i = 0; i < 10; i++) add(q, cyl(0.3, 0.3, 0.02), '#F3DDB4', (i - 4.5) * GAP, TOP + 0.125, 0); for (const x of [-4.72, 4.72]) { add(q, box(0.2, 0.86, 0.3, 0.05), d, x, TOP + 0.5, 0); }
    } });
    const S = this.st.S; add(S, cyl(0.055, 0.055, 9.9), '#E6C48E', 0, STICK, 0, [0, 0, Math.PI / 2]); add(S, cone(0.055, 0.3), '#E6C48E', 5.08, STICK, 0, [0, 0, -Math.PI / 2]);
  }
  start(kind, total) { super.start(kind, total); this.pitch = 0.44; }
  spot(i) { return i ? V((this.tall ? -7.5 : -5.9) - i * 1.5, 0, -0.9 - i * 0.9) : V(0, 0.92, -2.2); }
  frame() { const w = this.tall ? 5 : 5.3; return [[-w, TOP, 4.1], [w, TOP, 4.1], [-w, 3.6, -1.6], [w, 3.6, -1.6], [0, this.tall ? 4.9 : 6, -4.4]]; }
  bead(f, k) { const g = new THREE.Group(), [fn, s] = MAKE[f]; fn(g, 0, 0, 0, s, rn(k) * 6); g.userData = { k, f }; this.add(g); return g; }
  slot(f, i) { return V((i - 4.5) * GAP, STICK - MAKE[f][2], 0); }
  tray(w) { const d = new THREE.Group(); add(d, box(w, 0.1, 1.15, 0.05), O.wood('#E3B577', 1, 0.3), 0, 0.05, 0); for (const z of [-0.55, 0.55]) add(d, box(w, 0.14, 0.08, 0.03), '#5E9E5B', 0, 0.1, z); d.position.set(0, TOP, 2.75); this.work.add(d); }
  clean() { super.clean(); this.stuck = []; this.plate = []; this.dishes = []; }
  skewer(o) {
    this.clean(); this.o = o; const stick = (f, n, k0) => { for (let i = 0; i < n; i++) { const b = this.bead(f, k0 + i); b.position.copy(this.slot(f, i)); b.userData.to = b.position.clone(); this.stuck.push(b); this.pop(b, 0.08 + i * 0.03); } }, row = (f, n, k0) => { this.tray(Math.max(3, n * GAP + 0.6)); for (let i = 0; i < n; i++) { const b = this.bead(f, k0 + i); b.position.set((i - (n - 1) / 2) * GAP, TOP + 0.1, 2.75); b.userData.home = b.position.clone(); this.plate.push(b); this.pop(b, 0.2 + i * 0.03); } };
    if (o.mode === 'fill') { stick(o.f, o.a, 100); row(o.g, 9, 0); } else if (o.mode === 'plus') { stick(o.f, o.a, 100); row(o.g, o.b, 0); } else if (o.mode === 'minus') { stick(o.f, 10, 0); row(o.g, o.a - 10, 100); }
    else o.nums.forEach((n, p) => { const d = new THREE.Group(); d.add(this.dish(1.42, 0.2)); d.position.set((p - 1) * 3.2, TOP, 2.6); d.userData = { k: p, n, L: [] }; this.work.add(d); this.hit.push(d); this.dishes.push(d); for (let i = 0; i < n; i++) { const b = this.bead(o.fs[p], p), r = Math.ceil(n / 3); b.scale.setScalar(0.66); b.position.set(d.position.x + (i % 3 - 1) * 0.62, TOP + 0.12, 2.6 + (Math.floor(i / 3) - (r - 1) / 2) * 0.62 - 0.1); b.userData.home = b.position.clone(); d.userData.L.push(b); this.pop(b, 0.1 + i * 0.02 + p * 0.1); } this.name(d, `${n}개`, 0.05, 1.45); this.tags = []; });
  }
  /** 접시의 과일을 꼬치 다음 자리에 */
  thread(b, wait = 0, done) { const i = this.stuck.length; if (i >= 10) return false; this.stuck.push(b); this.plate = this.plate.filter((x) => x !== b); const s = b.scale.x; if (s < 0.99) this.tween(0.3, (v) => b.scale.setScalar(s + (1 - s) * v), null, wait); this.move(b, this.slot(b.userData.f, i), 1.3, wait, done); return true; }
  back(b) { const i = this.stuck.indexOf(b); if (i < 0 || !b.userData.home) return false; this.stuck.splice(i, 1); this.plate.push(b); this.move(b, b.userData.home); this.stuck.forEach((x, k) => { const p = this.slot(x.userData.f, k); if (!x.userData.to?.equals(p)) this.move(x, p, 0); }); return true; }
  /** 손님이 오른쪽 끝부터 하나 먹기 */
  eat() { const b = this.stuck.pop(); if (!b) return; this.hit = this.hit.filter((h) => h !== b); const s = b.scale.x; this.move(b, V(0, 2.1, -1.5), 0.8, 0, () => { b.removeFromParent(); this.fx.burst(0, 2.3, -1, { n: 6, colors: [0xFFD23D, 0xF08A2C], power: 1.6, up: 1.6, size: 0.1, life: 0.5 }); }); this.tween(0.42, (v) => b.scale.setScalar(s * (1 - 0.6 * v))); this.mood(0, 'talk', 0.8); }
  lift(list) { this.dishes.forEach((d, i) => { const on = list.includes(i), y = TOP + (on ? 0.35 : 0); d.position.y = y; if (d.userData.used) return; d.userData.L.forEach((b) => { b.position.y = y + 0.12; }); }); }
  /** 고른 두 접시를 꼬치 하나로 */
  join(list, done) { const L = list.flatMap((p) => { this.dishes[p].userData.used = true; return this.dishes[p].userData.L; }); L.forEach((b, i) => this.thread(b, i * 0.1)); this.dishes.forEach((d) => { d.position.y = TOP; }); this.tween(0.1, () => {}, () => { this.full(); done(); }, 1.5); }
  full() { this.fx.ring(0, STICK, 0.8, 3.4, 0xFFB52E, { stand: true }); this.fx.burst(0, STICK + 0.3, 0.6, { n: 20, colors: [0xFFD23D, 0x4E9A57, 0xffffff], power: 3, up: 3 }); }
  /** 꼬치부터 접시까지 이어서 세기 */
  count(o, tick, done) { let n = 0; this.untag(); const rest = o.mode === 'three' ? this.dishes.filter((d) => !d.userData.used).flatMap((d) => d.userData.L) : o.mode === 'fill' ? [] : this.plate; this.tell([...this.stuck, ...rest].map((b) => [b, ++n, 0.95, 0.45]), tick, done, 0.3, 0.17); }
}
