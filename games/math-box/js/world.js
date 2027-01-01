// 세 게임이 같이 쓰는 밝은 바깥 무대: 풍경 · 친구들 · 손가락으로 가리킨 곳 찾기 · 효과
import { THREE, outdoors, paint, rbox, mat, mesh, tag, clamp, ease } from '../../../hub/3d/stage.js';
import { BoardStage, makeRobot, moveRobot, SEAT } from '../../../hub/3d/boardgame.js';
import { Fx } from '../../../hub/3d/fx.js';
import { kid, act } from '../../../hub/3d/kid.js';
export { THREE, paint, rbox, mat, mesh, tag, clamp, ease, SEAT };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export class World extends BoardStage {
  constructor(canvas, { top = '#9ED8EE', bottom = '#FFF4D8', ground = 0x9CCB6B, near = 15, seed = 3, free, own = false } = {}) {
    super(canvas, { room: null }); const S = this.st.S; this.on = false; this.who = []; this.fx = new Fx(S); this.shakeOk = true;
    S.background = paint(4, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, top); g.addColorStop(0.6, bottom); g.addColorStop(1, bottom); c.fillStyle = g; c.fillRect(0, 0, 4, 512); });
    if (!own) outdoors(S, { ground, seed, near, spread: 48, trees: 40, free: free || ((x, z) => z < 4) }); this.ray = new THREE.Raycaster(); this.go();
  }
  set calm(v) { this.fx.calm = v; this.sway = !v; }
  pts() { return this.on ? this.frame() : []; }
  /** 화면 픽셀 → 높이 y 인 바닥의 자리 */
  floor(px, py, y = 0) { this.aimRay(px, py); const p = V(0, 0, 0); return this.ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -y), p) ? p : null; }
  aimRay(px, py) { const c = this.st.canvas.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2(((px - c.left) / c.width) * 2 - 1, 1 - ((py - c.top) / c.height) * 2), this.st.cam); return this.ray; }
  /** 놀이하는 친구들. list: [{ robot, x, z, y, s, ry }] — 아이는 모두 다른 모습, 로봇은 로봇 */
  cast(list) {
    this.who.forEach((w) => this.st.S.remove(w.o));
    this.who = list.map((q, i) => { const o = q.robot ? makeRobot(SEAT[i]) : kid([0, 1, 2, 3][i], SEAT[i]); o.scale.setScalar((q.s || 1) * (q.robot ? 0.62 : 1)); o.position.set(q.x, q.y || 0, q.z); o.rotation.y = q.ry || 0; if (!q.robot) o.userData.y = q.y || 0; this.st.S.add(o); return { o, robot: q.robot, how: 'idle', until: 0, i }; });
  }
  mood(i, how, sec = 2) { const w = this.who[i]; if (!w) return; w.how = how; w.until = this.t + sec; if (w.robot) { w.o.userData.joy = how === 'cheer' ? sec : 0; w.o.userData.sad = how === 'sad' ? sec : 0; } }
  step(dt, t) {
    for (const w of this.who) { if (t > w.until) w.how = w.rest || 'idle'; if (w.robot) moveRobot(w.o, t, dt, w.i, w.active); else act(w.o, t, w.how); }
    this.fx.move(dt, t); this.live(dt, t);
  }
  live() {}
  party() { this.fx.party(this.t, { x: 0, y: -2, z: 0, w: 20 }); }
}
/** 납작한 글자표(바닥이나 물건 위에 붙여요) */
export function label(str, size = 1, fg = '#4A3426', bg = null) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: paint(192, 192, (c) => { if (bg) { c.fillStyle = bg; c.beginPath(); c.arc(96, 96, 90, 0, 7); c.fill(); } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${str.length > 2 ? 92 : 124}px Jua, sans-serif`; c.fillText(str, 96, 104); }), transparent: true, depthWrite: false })); return p;
}
