// 과일 저울 그림: 과일 가게 옆 과수원 마당의 통나무 시소. 손님도 타는 친구도 말랑 친구들이에요
import { FruitView } from './fruit-view.js';
import { THREE, V, mat, mesh, tag, clamp, ease } from './world.js';
import { light, add, grp, box, cyl, rn } from '../../../hub/3d/toy.js';
import * as O from '../../../hub/3d/orchard.js';
import { friend3d } from '../../../friends/friends3d.js';
import { HEFT, PALS, MAXPAL, lean } from './seesaw.js';
const ID = { 병아리: 'byeong', 쥐: 'jwi', 토끼: 'tokki', 돼지: 'dwaeji', 양: 'yang', 호랑이: 'horang', 말: 'mal', 곰: 'gom', 소: 'so' }, TALL = { 병아리: 0.84, 쥐: 0.8, 토끼: 1.02, 돼지: 1.75, 양: 1.85, 호랑이: 1.95, 말: 2.2, 곰: 2.15, 소: 2.1 };
const GUEST = ['daram', 'gae', 'girin', 'goyang', 'wonsung', 'peng'], MAKE = { 사과: [O.apple, 0.82], 귤: [O.tang, 0.8], 배: [O.pear, 0.84], 수박: [O.melon, 0.74], 딸기: [O.berry, 0.86], '큰 풍선': [O.balloon, 0.92], '큰 비치볼': [O.beach, 0.95] };
const H = 1.16, ARM = 3.35, SPEED = 26;
export class SeesawView extends FruitView {
  constructor(canvas) { super(canvas, { top: '#9AD0E4', bottom: '#FFF0CC', own: true }); }
  scene() {
    const st = this.st, S = st.S, had = new Set(S.children), l = light(S, st.R, 15); for (const o of [...S.children]) if (!had.has(o)) S.remove(o); l.dispose();   // 은은한 하늘 반사만 남겨요
    st.sun.color.set('#FFE7BC'); st.sun.intensity = 2.7; st.off.set(-18, 22, 14); Object.assign(st.sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 80 }); st.sun.shadow.camera.updateProjectionMatrix(); st.hemi.color.set('#F4FBFF'); st.hemi.groundColor.set('#F0DDB0'); st.hemi.intensity = 1.5; S.fog = new THREE.Fog('#F4EBCB', 34, 120);
    this.stem = mat(0x7A5230); this.leafM = mat(0x5B9B41); this.leafG = new THREE.SphereGeometry(0.14, 10, 7); this.round = new THREE.SphereGeometry(0.43, 24, 16); this.work.position.y = 0;
    O.grass(S); O.hill(S, -30, -56, 36, 5.5, '#A9CF78'); O.hill(S, 20, -64, 46, 7, '#B9D88A'); O.path(S, [[-22, 9], [-9, 4.6], [0, 1.6], [5, -2], [6.6, -6], [9, -14]], 2.4);
    const q = new THREE.Group(); S.add(q); [[-9, -5.8, 1.35, 0], [-14, -9, 1.3, 1], [-3.9, -10.5, 1.2, 1], [1.6, -13, 1.2, 0], [13.8, -8, 1.3, 0], [-9, -14, 1.3, 1], [18, -13, 1.3, 1], [-20, -12, 1.4, 0]].forEach((t) => O.appleTree(q, ...t)); O.stall(q, 7.4, -6.6, -0.32, 1.1); O.fence(q, [-22, 0, -11.6], [1.4, 0, -11.6], 34);
    const spot = []; for (let i = 0; i < 190; i++) { const x = rn(i) * 36 - 18, z = rn(i + 3) * 17 - 8; if (Math.abs(z - 1.6 + x * 0.42) > 3.4 && !(Math.abs(x) < 6 && z > -1.5 && z < 6)) spot.push([x, z]); } O.tuft(S, spot); O.daisies(S, spot.slice(0, 44).map(([x, z], i) => [x + 0.3, z + 0.1, ['#fff', '#FFE2A0', '#F9B6A6'][i % 3]]));
    // 통나무 받침
    const log = O.wood('#9A6840', 1, 1), P = Math.PI / 2, base = grp(S, 0, 0, 0); this.half = O.shade(S, 0, 0, 0, 11, 3, 0.34); add(base, cyl(0.62, 0.62, 2), log, 0, 0.56, 0, [P, 0, 0]); add(base, cyl(0.6, 0.6, 0.04), '#E9C795', 0, 0.56, 1.01, [P, 0, 0]); for (const r of [0.44, 0.28, 0.12]) add(base, new THREE.TorusGeometry(r, 0.018, 6, 36), '#B98750', 0, 0.56, 1.035); for (const s of [-1, 1]) add(base, box(0.4, 0.34, 2.1, 0.08), log, s * 0.66, 0.15, 0);
    // 널빤지와 바구니, 말랑이가 타는 자리
    this.beam = grp(S, 0, H, 0); add(this.beam, box(9.2, 0.2, 1.35, 0.07), O.wood('#D9A363', 2, 0.6), 0, 0.12, 0); for (const s of [-1, 1]) { add(this.beam, box(0.22, 0.28, 1.45, 0.05), '#5E9E5B', s * 1.9, 0.12, 0); add(this.beam, box(0.22, 0.28, 1.45, 0.05), '#E0573F', s * 4.6, 0.12, 0); }
    this.bask = [-1, 1].map((s) => O.basket(this.beam, s * ARM, 0.22, 0, 0.96, 0.6, false)); this.deck = [-1, 1].map((s) => { const g = grp(this.beam, s * ARM, 0.22, 0), w = O.wood('#E3B577', 1, 0.6), d = O.wood('#A9733F', 0.5, 0.3); add(g, box(2.9, 0.12, 2.3, 0.05), w, 0, 0.06, 0); for (const k of [-1, 1]) { add(g, box(2.9, 0.24, 0.1, 0.04), d, 0, 0.14, k * 1.15); add(g, box(0.1, 0.24, 2.3, 0.04), d, k * 1.45, 0.14, 0); } return g; });
    // 받침(먼저 생각하는 동안 시소를 붙잡아요)
    this.legs = [-1, 1].map((s) => { const g = grp(S, s * 2.55, 0, 0); for (const k of [-0.5, 0.5]) add(g, cyl(0.13, 0.15, H), log, 0, H / 2, k); add(g, box(0.4, 0.14, 1.5, 0.05), log, 0, H - 0.06, 0); return g; });
    // 손님이 서는 그루터기
    add(S, cyl(0.95, 1.1, 1.05), log, 0, 0.52, -2.1); add(S, cyl(0.9, 0.9, 0.05), '#E9C795', 0, 1.06, -2.1); O.shade(S, 0, 0, -2.1, 3.4, 2.6, 0.35);
    // 나무 사이 줄에 매달린 사과: 손님 한 명마다 빨갛게 익어요
    this.eave = new THREE.Group(); S.add(this.eave); this.rope = []; this.lamps = Array.from({ length: 8 }, () => { const g = new THREE.Group(), b = mesh(this.round, mat(0xCFE3A2, { roughness: 0.45 }), 0, -0.5, 0); b.scale.set(1.1, 1, 1.1); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), this.stem, 0, -0.1, 0), b, this.leaf(0.16, -0.08, 0)); this.eave.add(g); return { g, b: b.material, o: b }; });
    const C = new THREE.QuadraticBezierCurve3(V(-8.5, 7.2, -4.4), V(-2.25, 5, -4.4), V(13, 7, -6.8)); this.cord = C; this.eave.add(mesh(new THREE.TubeGeometry(C, 40, 0.055, 6), mat(0xF3E3C0))); O.bake(q); this.ang = this.vel = 0; this.seat = [[], []]; this.items = [];
  }
  frame() { const w = this.tall ? 4.9 : 5.3; return [[-w, 0, 4.1], [w, 0, 4.1], [-w, 4.1, -0.5], [w, 4.1, -0.5], [0, this.tall ? 4.9 : 6.6, -4.4]]; }
  start(kind, total) { super.start(kind, total); this.pitch = 0.27; this.lamps.forEach((l, i) => { l.g.position.copy(this.cord.getPoint(0.5 + (i - (total - 1) / 2) * 0.072)); l.g.scale.setScalar(0.8); }); }
  /* ── 손님: 말랑 친구 ── */
  pal(id, s, k) { const g = new THREE.Group(); g.userData = { k, s, mood: 'smile', hop: 0 }; g.scale.setScalar(s); O.shade(g, 0, 0, 0, 1.5, 1.1, 0.4); friend3d(id).then((f) => { g.add(f); g.userData.f = f; f.mood(g.userData.mood); }).catch(() => { const b = mesh(new THREE.SphereGeometry(0.5, 24, 18), mat(0xF7C978), 0, 0.5, 0); g.add(b); }); return g; }
  feel(g, m) { const u = g.userData; if (u.mood !== m) { u.mood = m; u.f?.mood(m); } }
  spot(i) { return i ? V((this.tall ? -6.8 : -4.6) - i * 1.5, 0, -2.6 - i * 0.7) : V(0, 1.08, -2.1); }
  arrive() { const i = this.n++, o = this.pal(GUEST[i % GUEST.length], 1.95); const p = V(-11 - this.guests.length * 2, 0, -3.8); o.position.copy(p); this.st.S.add(o); this.guests.push({ o, how: 'idle', until: 0, i }); }
  leave() { const g = this.guests.shift(), p = g.o.position.clone(); this.feel(g.o, 'cheer'); this.tween(1.3, (v) => { g.o.position.set(p.x + 13 * v, p.y * (1 - clamp(v * 4)) + Math.abs(Math.sin(v * 16)) * 0.35, p.z - 1.2 * v); g.o.rotation.y = 1.2; }, () => this.st.S.remove(g.o)); this.arrive(); }
  live(dt, t) {
    this.guests.forEach((g, i) => { if (t > g.until) g.how = 'idle'; const o = g.o, to = this.spot(Math.min(i, 2)), p = o.position, far = Math.hypot(to.x - p.x, to.z - p.z); if (far > 0.06) { const v = Math.min(far, 8 * dt); p.x += ((to.x - p.x) / far) * v; p.z += ((to.z - p.z) / far) * v; p.y = to.y * clamp(1 - far / 2.5) + Math.abs(Math.sin(t * 9 + i)) * 0.25; o.rotation.y = to.x < p.x ? -0.9 : 0.9; } else { o.rotation.y = 0; p.y = to.y; this.soft(o, t + i, g.how); } });
    // 시소: 무거운 쪽으로 기울며 통통 튀어요
    const W = (s) => this.seat[s].reduce((a, f) => a + (f.userData.fly ? 0 : f.userData.w), 0), goal = this.held ? 0 : lean(W(0), W(1), this.full), n = Math.max(1, Math.ceil(dt / 0.02)), e = dt / n; for (let i = 0; i < n; i++) { this.vel += ((goal - this.ang) * SPEED - this.vel * (this.fx.calm ? 10 : 4.2)) * e; this.ang += this.vel * e; if (Math.abs(this.ang) > 0.225) { this.ang = Math.sign(this.ang) * 0.225; if (Math.abs(this.vel) > 0.25) this.thud(this.ang > 0 ? -1 : 1); this.vel *= -0.3; } } this.beam.rotation.z = this.ang; this.goal = goal;
    this.beam.updateMatrixWorld(true); for (const f of this.items) { const u = f.userData; if (u.at && !u.fly) { f.position.copy(this.point(u.at)); f.rotation.z = this.ang; } if (u.pal && !u.fly) this.soft(f, t + u.i * 0.7, t < (u.joy || 0) ? 'cheer' : 'idle', f.position.y); }
  }
  /** 말랑하게 숨 쉬고, 기쁘면 통통 */
  soft(o, t, how, y = o.position.y) { const s = o.userData.s, j = how === 'cheer' ? Math.abs(Math.sin(t * 6)) : how === 'talk' ? Math.abs(Math.sin(t * 9)) * 0.25 : 0, b = this.fx.calm ? 0 : Math.sin(t * 2.2) * 0.018 + (j < 0.15 && j ? -0.06 : 0); this.feel(o, how === 'cheer' ? 'cheer' : 'smile'); o.scale.set(s * (1 - b * 0.6), s * (1 + b), s * (1 - b * 0.6)); o.position.y = y + j * (this.fx.calm ? 0.12 : 0.32); }
  thud(s) { if (this.fx.calm) return; this.fx.burst(s * 4.4, 0.25, 0.5, { n: 9, colors: [0xE3C18C, 0xF3E0B8], power: 1.5, up: 1.3, size: 0.12, life: 0.5 }); }
  /* ── 주문 ── */
  clean() { super.clean(); this.items = []; this.seat = [[], []]; this.tags = []; this.held = false; this.ang = this.vel = 0; }
  seesaw(o) {
    this.clean(); const ride = o.mode === 'ride'; this.o = o; this.full = ride ? 7 : 24; this.bask.forEach((g) => { g.visible = !ride; }); this.deck.forEach((g) => { g.visible = ride; }); this.legs.forEach((g) => { g.visible = false; });
    if (ride) {
      const b = this.pal(ID[o.big], TALL[o.big], 'big'); Object.assign(b.userData, { pal: true, w: PALS[o.big], i: 0, at: [0, 0, 0.12, 0] }); this.add(b); this.seat[0].push(b);
      for (let i = 0; i < MAXPAL; i++) { const f = this.pal(ID[o.small], TALL[o.small], i), step = 1.02; Object.assign(f.userData, { pal: true, w: PALS[o.small], i: i + 1, home: V((i - (MAXPAL - 1) / 2) * step, 0, 3.15 + (i % 2) * 0.45) }); f.position.copy(f.userData.home); this.add(f); this.pop(f, 0.1 + i * 0.04); }
      return;
    }
    const n = o.items.length, think = o.mode === 'size';
    this.stand ||= (() => { const g = new THREE.Group(), w = O.wood('#D7A066', 1, 0.5), d = O.wood('#A9733F', 0.5, 0.3); add(g, box(1, 0.16, 1.6, 0.05), w, 0, 0.42, 0); for (const k of [-0.46, 0.46]) add(g, box(0.06, 0.36, 1.3, 0.02), d, k, 0.18, 0); return g; })();
    if (!think) { this.stand.scale.x = n * 2.3; this.work.add(this.stand); this.stand.position.set(0, 0, 3.1); this.work.add(O.shade(new THREE.Group(), 0, 0, 3.1, n * 3, 3, 0.35)); }
    o.items.forEach((name, i) => { const g = new THREE.Group(), [f, s] = MAKE[name]; f(g, 0, 0, 0, s, 0.3); Object.assign(g.userData, { k: i, i, name, w: HEFT[name], home: V((i - (n - 1) / 2) * 2.3, 0.5, 2.95) }); g.position.copy(g.userData.home); const t = tag(name, '#FFFBF2', '#4A2418', 0.56); t.position.set(0, -0.02, 0.95); t.material.depthTest = false; t.renderOrder = 6; g.add(t); this.add(g); if (think) { g.userData.at = this.place(g, i); this.seat[i].push(g); g.position.copy(this.point(g.userData.at)); } this.pop(g, 0.1 + i * 0.07); });
    if (think) this.prop(true, true);
  }
  add(g) { this.work.add(g); this.items.push(g); this.hit.push(g); }
  /** 널빤지 위의 자리 [쪽, x, y, z] → 지금 어디인지 */
  point([s, x, y, z]) { return this.beam.localToWorld(V((s ? ARM : -ARM) + x, 0.22 + y, z)); }
  place(g, s) { const big = g.userData.name.startsWith('큰'); return [s, 0, big ? 0.36 : g.userData.name === '수박' ? 0.3 : 0.4, 0]; }
  toSeat(f, at) { const u = f.userData; u.at = at; u.fly = (u.fly || 0) + 1; const id = u.fly, p = f.position.clone(); this.tween(0.45, (v) => { if (u.fly !== id) return; f.position.lerpVectors(p, this.point(at), ease(v)); f.position.y += Math.sin(Math.PI * v) * 1.5; }, () => { if (u.fly !== id) return; u.fly = 0; const dir = at[0] ? -1 : 1; if (!this.held) this.vel += dir * 0.35; }); }
  toHome(f) { const u = f.userData; u.at = null; u.fly = (u.fly || 0) + 1; const id = u.fly, p = f.position.clone(); this.tween(0.42, (v) => { if (u.fly !== id) return; f.position.lerpVectors(p, u.home, ease(v)); f.position.y += Math.sin(Math.PI * v) * 1.3; f.rotation.z *= 1 - v; }, () => { if (u.fly === id) { u.fly = 0; f.position.copy(u.home); } }); }
  /** 과일: 올리기 / 이미 올린 것이면 내리기 */
  put(k) { const f = this.items[k], s = this.seat.findIndex((l) => l.includes(f)); if (s >= 0) { this.seat[s] = []; this.toHome(f); return 'down'; } const free = this.seat.findIndex((l) => !l.length); if (free < 0) return 'full'; this.seat[free].push(f); this.toSeat(f, this.place(f, free)); return 'up'; }
  /** 말랑이: 태우기 / 내리기. 세 마리씩 세 줄, 뒷줄은 조금 높게 */
  ride(k) { const f = this.items[k + 1], L = this.seat[1], i = L.indexOf(f); if (i >= 0) { L.splice(i, 1); this.toHome(f); this.tidy(); return true; } if (L.length >= MAXPAL) return false; L.push(f); this.toSeat(f, this.bench(L.length - 1)); return true; }
  bench(i) { const r = Math.floor(i / 3); return [1, (i % 3 - 1) * 0.94, 0.12 + r * 0.34, 0.66 - r * 0.68]; }
  tidy() { this.seat[1].forEach((f, i) => { const at = this.bench(i); if (f.userData.at.join() !== at.join()) this.toSeat(f, at); }); }
  prop(on, now) { if (on) { this.held = true; this.legs.forEach((g) => { g.visible = true; g.position.y = 0; g.rotation.z = 0; }); if (now) this.ang = this.vel = 0; return; } this.legs.forEach((g, i) => this.tween(0.45, (v) => { g.rotation.z = (i ? -1 : 1) * v * 1.4; g.position.y = -v * v * 0.9; }, () => { g.visible = false; })); this.tween(0.1, () => {}, () => { this.held = false; }, 0.3); }
  /** 시소가 멈출 때까지 기다리기 */
  settle(done, n = 0) { const go = this.items.some((f) => f.userData.fly) || Math.abs(this.ang - this.goal) > 0.012 || Math.abs(this.vel) > 0.03; if (!go || n > 24) return done(); this.tween(0.12, () => {}, () => this.settle(done, n + 1)); }
  win(k) { const f = this.items[k], p = f.position; this.fx.ring(p.x, p.y + 0.6, p.z + 1, 1.9, 0xFFB52E, { stand: true }); f.userData.sign = null; }
  level() { this.ang = this.vel = 0; this.items.forEach((f) => { if (f.userData.at) f.userData.joy = this.t + 6; }); this.fx.ring(0, H + 0.4, 1.2, 3, 0xFFB52E, { stand: true }); }
  /** 탄 친구를 하나씩 세기 */
  count(tickOne, done) { const L = this.seat[1]; L.forEach((f, i) => { let on = false; this.tween(0.25, () => { if (on) return; on = true; tickOne(); const t = tag(String(i + 1), '#FFD23D', '#4A2418', 0.56 / f.userData.s); t.position.set(0, 1.22, 0.3); t.material.depthTest = false; t.renderOrder = 8; f.add(t); }, null, 0.3 + i * 0.28); }); this.tween(0.1, () => {}, done, 0.6 + L.length * 0.28); }
  sparkle() { this.fx.burst(0, 3, 1, { n: 44, colors: [0xFFD23D, 0xE0573F, 0x4E9A57, 0xffffff], power: 4.5, up: 5, size: 0.17, life: 1 }); }
}
