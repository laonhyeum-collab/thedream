// 말랑 친구들이 손님으로 오는 과수원 마당: 풀밭 · 사과나무 · 줄에 매달린 사과(손님 한 명마다 익어요) · 손님의 움직임 · 물건 옮기기
// 과일 저울 · 10개씩 상자 · 배달 수레 · 과일 꼬치 · 가게 문 열기가 같이 써요
import { FruitView } from './fruit-view.js';
import { THREE, V, mat, mesh, tag, clamp, ease } from './world.js';
import { light, rn } from '../../../hub/3d/toy.js';
import * as O from '../../../hub/3d/orchard.js';
import { friend3d } from '../../../friends/friends3d.js';
const GUEST = ['daram', 'gae', 'girin', 'goyang', 'wonsung', 'peng'];
export const TREES = [[-9, -5.8, 1.35, 0], [-14, -9, 1.3, 1], [-3.9, -10.5, 1.2, 1], [1.6, -13, 1.2, 0], [13.8, -8, 1.3, 0], [-9, -14, 1.3, 1], [18, -13, 1.3, 1], [-20, -12, 1.4, 0]];
export class MallangView extends FruitView {
  constructor(canvas) { super(canvas, { top: '#9AD0E4', bottom: '#FFF0CC', own: true }); }
  /** 바깥 풍경. more(q): 움직이지 않는 물건 더하기 */
  field({ trees = TREES, stall = [7.4, -6.6, -0.32, 1.1], road = [[-22, 9], [-9, 4.6], [0, 1.6], [5, -2], [6.6, -6], [9, -14]], free = (x, z) => Math.abs(z - 1.6 + x * 0.42) > 3.4 && !(Math.abs(x) < 6 && z > -1.5 && z < 6), rope = [[-8.5, 7.2, -4.4], [-2.25, 5, -4.4], [13, 7, -6.8]], more } = {}) {
    const st = this.st, S = st.S, had = new Set(S.children), l = light(S, st.R, 15); for (const o of [...S.children]) if (!had.has(o)) S.remove(o); l.dispose();   // 은은한 하늘 반사만 남겨요
    st.sun.color.set('#FFE7BC'); st.sun.intensity = 2.7; st.off.set(-18, 22, 14); Object.assign(st.sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 80 }); st.sun.shadow.camera.updateProjectionMatrix(); st.hemi.color.set('#F4FBFF'); st.hemi.groundColor.set('#F0DDB0'); st.hemi.intensity = 1.5; S.fog = new THREE.Fog('#F4EBCB', 34, 120);
    this.stem = mat(0x7A5230); this.leafM = mat(0x5B9B41); this.leafG = new THREE.SphereGeometry(0.14, 10, 7); this.round = new THREE.SphereGeometry(0.43, 24, 16); this.work.position.y = 0;
    O.grass(S); O.hill(S, -30, -56, 36, 5.5, '#A9CF78'); O.hill(S, 20, -64, 46, 7, '#B9D88A'); if (road) O.path(S, road, 2.4);
    const q = new THREE.Group(); S.add(q); trees.forEach((t) => O.appleTree(q, ...t)); if (stall) O.stall(q, ...stall); more?.(q); O.fence(q, [-22, 0, -11.6], [1.4, 0, -11.6], 34);
    const spot = []; for (let i = 0; i < 190; i++) { const x = rn(i) * 36 - 18, z = rn(i + 3) * 17 - 8; if (free(x, z)) spot.push([x, z]); } O.tuft(S, spot); O.daisies(S, spot.slice(0, 44).map(([x, z], i) => [x + 0.3, z + 0.1, ['#fff', '#FFE2A0', '#F9B6A6'][i % 3]]));
    // 나무 사이 줄에 매달린 사과: 손님 한 명마다 빨갛게 익어요
    this.eave = new THREE.Group(); S.add(this.eave); this.rope = []; this.lamps = Array.from({ length: 8 }, () => { const g = new THREE.Group(), b = mesh(this.round, mat(0xCFE3A2, { roughness: 0.45 }), 0, -0.5, 0); b.scale.set(1.1, 1, 1.1); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), this.stem, 0, -0.1, 0), b, this.leaf(0.16, -0.08, 0)); this.eave.add(g); return { g, b: b.material, o: b }; });
    const C = new THREE.QuadraticBezierCurve3(...rope.map((p) => V(...p))); this.cord = C; this.eave.add(mesh(new THREE.TubeGeometry(C, 40, 0.055, 6), mat(0xF3E3C0))); O.bake(q); this.items = [];
  }
  start(kind, total) { super.start(kind, total); this.pitch = 0.27; this.lamps.forEach((l, i) => { l.g.position.copy(this.cord.getPoint(0.5 + (i - (total - 1) / 2) * 0.072)); l.g.scale.setScalar(0.8); }); }
  /* ── 손님: 말랑 친구 ── */
  pal(id, s, k) { const g = new THREE.Group(); g.userData = { k, s, mood: 'smile', hop: 0 }; g.scale.setScalar(s); O.shade(g, 0, 0, 0, 1.5, 1.1, 0.4); friend3d(id).then((f) => { g.add(f); g.userData.f = f; f.mood(g.userData.mood); }).catch(() => { const b = mesh(new THREE.SphereGeometry(0.5, 24, 18), mat(0xF7C978), 0, 0.5, 0); g.add(b); }); return g; }
  feel(g, m) { const u = g.userData; if (u.mood !== m) { u.mood = m; u.f?.mood(m); } }
  spot(i) { return i ? V((this.tall ? -6.8 : -4.6) - i * 1.5, 0, -2.6 - i * 0.7) : V(0, 1.08, -2.1); }
  /** 손님이 서서 보는 쪽 */
  toward() { return 0; }
  arrive() { const i = this.n++, o = this.pal(GUEST[i % GUEST.length], 1.95); const p = V(-11 - this.guests.length * 2, 0, -3.8); o.position.copy(p); this.st.S.add(o); this.guests.push({ o, how: 'idle', until: 0, i }); }
  leave() { const g = this.guests.shift(), p = g.o.position.clone(); this.feel(g.o, 'cheer'); this.tween(1.3, (v) => { g.o.position.set(p.x + 13 * v, p.y * (1 - clamp(v * 4)) + Math.abs(Math.sin(v * 16)) * 0.35, p.z - 1.2 * v); g.o.rotation.y = 1.2; }, () => this.st.S.remove(g.o)); this.arrive(); }
  live(dt, t) {
    this.guests.forEach((g, i) => { if (t > g.until) g.how = 'idle'; const o = g.o, to = this.spot(Math.min(i, 2)), p = o.position, far = Math.hypot(to.x - p.x, to.z - p.z); if (far > 0.06) { const v = Math.min(far, 8 * dt); p.x += ((to.x - p.x) / far) * v; p.z += ((to.z - p.z) / far) * v; p.y = to.y * clamp(1 - far / 2.5) + Math.abs(Math.sin(t * 9 + i)) * 0.25; o.rotation.y = to.x < p.x ? -0.9 : 0.9; } else { o.rotation.y = this.toward(i); p.y = to.y; this.soft(o, t + i, g.how); } });
  }
  /** 말랑하게 숨 쉬고, 기쁘면 통통 */
  soft(o, t, how, y = o.position.y) { const s = o.userData.s, j = how === 'cheer' ? Math.abs(Math.sin(t * 6)) : how === 'talk' ? Math.abs(Math.sin(t * 9)) * 0.25 : 0, b = this.fx.calm ? 0 : Math.sin(t * 2.2) * 0.018 + (j < 0.15 && j ? -0.06 : 0); this.feel(o, how === 'cheer' ? 'cheer' : 'smile'); o.scale.set(s * (1 - b * 0.6), s * (1 + b), s * (1 - b * 0.6)); o.position.y = y + j * (this.fx.calm ? 0.12 : 0.32); }
  /* ── 물건 ── */
  clean() { super.clean(); this.items = []; this.tags = []; }
  add(g) { this.work.add(g); this.items.push(g); this.hit.push(g); }
  /** 물건을 to 로 옮기기. 옮기는 사이에 또 옮겨도 괜찮아요 */
  move(f, to, high = 1.2, wait = 0, done) { const u = f.userData; u.to = to; u.fly = (u.seq = (u.seq || 0) + 1); const id = u.fly; let p; this.tween(0.42, (v) => { if (u.fly !== id) return; p ||= f.position.clone(); f.position.lerpVectors(p, to, ease(v)); f.position.y += Math.sin(Math.PI * v) * high; }, () => { if (u.fly !== id) return; u.fly = 0; f.position.copy(to); done?.(); }, wait); }
  /** 글자표. 물건이 커도 작아도 같은 크기 */
  name(f, text, y, z = 0.3, bg = '#FFFBF2', size = 0.56) { const t = tag(String(text), bg, '#4A2418', size / f.scale.x); t.position.set(0, y / f.scale.x, z / f.scale.x); t.material.depthTest = false; t.renderOrder = 8; f.add(t); (this.tags ||= []).push(t); return t; }
  untag() { for (const t of this.tags || []) t.removeFromParent(); this.tags = []; }
  /** 차례로 짚으며 세기. list: [[물건, 붙일 글자, 높이]] */
  tell(list, tick, done, wait = 0.3, gap = 0.28) { list.forEach(([f, text, y, z], i) => { let on = false; this.tween(0.25, () => { if (on) return; on = true; tick(); this.name(f, text, y, z, '#FFD23D'); }, null, wait + i * gap); }); this.tween(0.1, () => {}, done, wait + 0.35 + list.length * gap); }
  sparkle() { this.fx.burst(0, 3, 1, { n: 44, colors: [0xFFD23D, 0xE0573F, 0x4E9A57, 0xffffff], power: 4.5, up: 5, size: 0.17, life: 1 }); }
}
