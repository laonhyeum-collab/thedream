// 1학년 「몇 마리 낚시」: 헤엄치는 물고기를 눌러 열 칸 뗏목에 담고, 다 담았으면 세어 봐요
import { T, c, add, box, cyl, ball } from '../../../hub/3d/toy.js';
import { fish } from './props.js';
import { fishList } from './problems.js';
import { plop, soft, good, tap } from './sound.js';
const lerp = (a, b, t) => a + (b - a) * t, CX = -41, CZ = 48, Y = 1.35, COLS = [c.orange, c.red, c.gold, c.pink, c.leaf];
export class FishGame {
  constructor(W) {
    this.W = W; this.list = fishList(); this.cam = { pos: [CX, 13.5, CZ + 20], look: [CX, 0.6, CZ - 0.5], tall: [CX, 24, CZ + 24] }; const g = this.g = new T.Group(); W.S.add(g); this.fish = [];
    for (let i = 0; i < 12; i++) { const q = new T.Group(); fish(q, 0, 0, 0, 1.5, COLS[i % 5]); const hit = new T.Mesh(new T.SphereGeometry(1.35, 8, 6), new T.MeshBasicMaterial({ visible: false })); hit.userData.i = i; q.add(hit); g.add(q); this.fish.push({ q, hit, a: i * 2.4, r: 2.4 + (i * 1.9) % 7.4, v: (i % 2 ? 1 : -1) * (0.16 + (i % 4) * 0.035), at: null, t: 1 }); }
    { const m = new T.Mesh(new T.PlaneGeometry(170, 60), new T.MeshStandardMaterial({ color: '#72DCD8', roughness: 0.25 })); m.rotation.x = -Math.PI / 2; m.position.set(CX, 1.2, 88.4); g.add(m); }
    // 열 칸 뗏목: 다섯 칸씩 두 줄이라 한눈에 세기 쉬워요
    const raft = new T.Group(); raft.position.set(CX, 1, CZ + 7.5); g.add(raft); for (let i = 0; i < 6; i++) add(raft, cyl(0.28, 0.28, 13.4, 12), i % 2 ? '#D99F62' : '#C98D52', 0, 0.1, -2.4 + i * 0.96, [0, 0, Math.PI / 2]); this.slot = []; for (let i = 0; i < 10; i++) { const x = (i % 5 - 2) * 2.55, z = i < 5 ? -1.2 : 1.3; add(raft, box(2.35, 0.2, 2.2, 0.1), i < 5 ? '#FFF3D6' : '#FFE3AE', x, 0.45, z); this.slot.push([CX + x, 2.1, CZ + 7.5 + z]); } for (const s of [-1, 1]) { add(raft, cyl(0.16, 0.16, 1.6, 10), c.red, s * 6.6, 1, -2); add(raft, ball(0.3), c.gold, s * 6.6, 1.9, -2); }
  }
  ask(n) { this.n = n; this.wrong = 0; this.fish.forEach((f) => { if (f.at !== null) this.back(f); }); return this.list[n].ask; }
  get have() { return this.fish.filter((f) => f.at !== null); }
  back(f) { f.at = null; f.t = 0; f.from = f.q.position.clone(); }
  controls(el, done) { const b = document.createElement('button'); b.type = 'button'; b.className = 'big'; b.textContent = '다 담았어요'; b.onclick = () => done(); el.replaceChildren(b); }
  tip() { return '물고기를 누르면 뗏목에 담겨요. 다시 누르면 놓아줘요.'; }
  tap(ray) { const h = ray.intersectObjects(this.fish.map((f) => f.hit), false)[0]; if (!h) return; const f = this.fish[h.object.userData.i]; if (f.t < 1) return; if (f.at !== null) { this.back(f); tap(); } else { const used = new Set(this.have.map((q) => q.at)), i = this.slot.findIndex((_, j) => !used.has(j)); if (i < 0) return this.W.tip('뗏목이 가득 찼어요'); f.at = i; f.t = 0; f.from = f.q.position.clone(); plop(); this.W.fx.burst(f.from.x, 1.6, f.from.z, { n: 12, colors: [0xFFFFFF, 0xBDEFEB], power: 3 }); } }
  /** 맞으면 true. 틀리면 몇 마리인지 하나씩 통통 튀며 세어 보여요 */
  check() { const q = this.list[this.n], L = this.have.sort((a, b) => a.at - b.at); if (L.length === q.want) { good(); L.forEach((f) => this.W.fx.burst(...this.slot[f.at], { n: 10 })); return true; } this.wrong++; soft(); this.count = this.time; if (!L.length) this.W.tip('아직 한 마리도 없어요. 물고기를 눌러 봐요.'); else this.W.tip(/보다/.test(q.ask) && this.wrong > 1 ? `수를 차례로 세어 봐요: ${q.want > 1 ? q.want - 1 + ', ' : ''}${q.want}, ${q.want + 1}` : `세어 보니 ${L.length}마리예요. ${L.length < q.want ? '더 담아 볼까요?' : '몇 마리 놓아줄까요?'}`); return false; }
  tick(dt, t) {
    this.time = t; const slow = this.W.calm() ? 0.45 : 1, V = new T.Vector3(); for (const [i, f] of this.fish.entries()) { f.t = Math.min(1, f.t + dt * 2.2); f.a += f.v * dt * slow; const sx = CX + Math.cos(f.a) * f.r * 1.55, sz = CZ - 1 + Math.sin(f.a) * f.r * 0.52; let hop = 0; if (f.at !== null && this.count !== undefined) { const u = (t - this.count) * 3.2 - f.at; if (u > 0 && u < 1) hop = Math.sin(u * Math.PI) * 0.8; }
      if (f.at !== null) V.set(...this.slot[f.at]); else V.set(sx, Y + Math.sin(t * 2.4 * slow + i) * 0.16, sz); if (f.t < 1) { const e = f.t; f.q.position.lerpVectors(f.from, V, e); f.q.position.y += Math.sin(e * Math.PI) * 3; } else f.q.position.copy(V); f.q.position.y += hop; f.q.scale.setScalar(lerp(f.q.scale.x, f.at !== null ? 0.8 : 1, Math.min(1, dt * 6))); const dir = -Math.sin(f.a) * f.v > 0 ? 0 : Math.PI; f.q.rotation.y += ((f.at !== null ? 0 : dir) - f.q.rotation.y) * Math.min(1, dt * 6); f.q.rotation.x = f.at !== null ? -0.5 : 0; }
  }
  end() { this.W.S.remove(this.g); this.g.traverse((o) => o.geometry?.dispose()); }
}
