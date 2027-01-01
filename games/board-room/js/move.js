// 🎥 움직임: 시점(가까이·위에서·따라가기·돌려 보기), 굴러가는 주사위, 한 칸씩 걷는 말. table.js 가 써요.
//   게임의 draw 가 cam: { yaw, pitch, see: [[x, y, z]…], bots: [[x, y, z, 방향, 크기]…], close } 을 주면 네모 판 없이 장면 속에서 놀아요.
import { THREE, clamp, calm } from '../../../hub/3d/stage.js'; const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), soft = (k) => k * k * (3 - 2 * k), turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const box = (x, y, z, r, d = r * 0.6, h = 1) => [[x - r, y, z - d], [x + r, y, z - d], [x - r, y, z + d], [x + r, y, z + d], [x, y + h, z]];
/** 지금 화면에 담을 점들. 시점의 방향도 여기서 정해요 */
export function sight(v) {
  const c = v.cam, f = v.follow && !v.over ? v.map.get(v.follow) : null, d = v.rolling && !v.over ? v.rolling : null; let see = c.see, yaw = c.yaw || 0, pitch = c.pitch ?? 0.7, p = null; v.camPace = 3.2; v.camNear = 9;
  if (d) { p = [d.at[0], d.y, d.at[1]]; see = box(...p, d.r); pitch = Math.max(0.5, pitch - 0.08); v.camPace = 5; } else if (f) { const g = f.g.position; p = [g.x, g.y, g.z]; see = box(...p, c.close || 4.2, (c.close || 4.2) * 0.55, 1.4); pitch = c.low ?? Math.max(0.36, pitch - 0.2); yaw = c.chase ? turn(yaw, f.g.rotation.y - PI / 2, c.chase) : yaw; }
  if (v.over) { pitch = c.above ?? 1.28; yaw = c.flat ?? 0; } if (c.orbit && !v.over) { const a = v.yawNow ?? yaw, d = Math.atan2(Math.sin(yaw - a), Math.cos(yaw - a)); yaw = v.yawNow = a + d * (v.still ? 1 : 0.07); v.camPace = 30; } v.camYaw = yaw + (v.drag?.[0] || 0); v.pitch = clamp(pitch + (v.drag?.[1] || 0), c.floor ?? 0.2, 1.42);
  if (!p) { see = [...see, ...v.bots.flatMap((o) => (o.visible ? [[o.position.x, o.position.y + 4.6 * o.scale.x, o.position.z]] : []))]; p = [0, 0, 0]; for (const q of see) for (let i = 0; i < 3; i++) p[i] += q[i] / see.length; } v.camAt = p; return see;
}
/** 말이 path 를 따라 한 칸씩 뛰어요. 걸리는 시간을 돌려줘요 */
export function walk(v, e, it, y) {
  const g = e.g, P = [[g.position.x, g.position.y, g.position.z], ...it.path], n = P.length - 1, per = (it.per || 0.36) * (v.fast ? 0.65 : 1), hop = it.hop ?? 0.55, id = (e.run = (e.run || 0) + 1), T = n * per; let seg = -1, from = g.rotation.y; Object.assign(e, { x: it.x, y, z: it.z, ry: it.ry || 0 }); if (it.lead) v.follow = it.id;
  v.tween(T, (k) => { if (e.run !== id) return; const f = Math.min(n - 1e-6, k * n), i = Math.floor(f), t = f - i, a = P[i], b = P[i + 1], s = soft(t); if (it.orb) { g.position.set(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s); g.position.multiplyScalar((it.orb + Math.sin(k * PI) * (it.fly || 1.2)) / g.position.length()); return; } if (i !== seg) { if (i) { if (it.puff) v.live.land(a[0], a[1], a[2], it.puff); if (it.lead) v.tap?.(); } seg = i; from = g.rotation.y; } g.position.set(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + Math.sin(t * PI) * hop, a[2] + (b[2] - a[2]) * s); if (Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.05) g.rotation.y = turn(from, -Math.atan2(b[2] - a[2], b[0] - a[0]), Math.min(1, t * 2.5)); g.scale.set(1 + Math.sin(t * PI) * 0.03, 1 - Math.sin(t * PI * 2) * 0.05, 1); },
    () => { if (e.run !== id) return; g.scale.setScalar(1); if (it.puff) v.live.land(it.x, y, it.z, it.puff); const a = g.rotation.y; v.tween(0.2, (k) => { if (e.run === id) g.rotation.y = turn(a, it.ry || 0, k); }); if (it.lead) v.tween(0.45, () => {}, () => { if (v.follow === it.id) v.follow = null; }); });
  return calm ? 0.2 : T + 0.35;
}
/** 주사위를 던져요: 날아와 튀고 구르다가 나온 수가 위로 오게 멈춰요. d: { v: [수], c: [색], at: [x, z], from: [x, z], w, y, gap } */
export function roll(v, d, make, done) {
  const w = d.w || 1, y = d.y || 0, gap = d.gap || w * 1.35, n = d.v.length, G = d.v.map((k, i) => { const o = new THREE.Group(), q = new THREE.Group(); q.position.y = -w / 2; make(q, { w, v: k, max: d.max, c: d.c?.[i] || '#FFFDF6' }); o.add(q); o.visible = false; v.st.S.add(o); return o; }); let left = n; v.rolling = { at: d.at, y, r: d.see || 4.4 }; v.lost = G;
  G.forEach((o, i) => {
    const X = d.at[0] + (i - (n - 1) / 2) * gap, Z = d.at[1], [fx, fz] = d.from || [X - 6, Z + 3], dx = X - fx, dz = Z - fz, far = Math.hypot(dx, dz), axis = V(dz / far, 0, -dx / far), up = V(0, 1, 0), Q = new THREE.Quaternion(), S = new THREE.Quaternion(); let hit = 0;
    v.tween(d.fast ? 0.85 : 1.35, (k) => { o.visible = true; const e = 1 - (1 - k) ** 2.4, rest = (1 - e) * far, b = Math.min(3, k * 3.6), j = Math.floor(b), t = b - j, h = j < 3 ? [2.3, 0.85, 0.3][j] * Math.sin(Math.max(j ? 0 : 0.35, j ? t : 0.35 + t * 0.65) * PI) : 0; if (j > hit) { hit = j; v.tap?.(); v.live.land(fx + dx * e, y, fz + dz * e, d.puff || 'dust'); } o.position.set(fx + dx * e, y + w / 2 + h, fz + dz * e); Q.setFromAxisAngle(axis, (-rest / w) * 2.1); S.setFromAxisAngle(up, (1 - e) * 2.4); o.quaternion.copy(S).multiply(Q); },
      () => { o.quaternion.identity(); v.fx.ring(X, y + 0.05, Z, w * 0.9, '#F2A93B'); if (!--left) v.tween(d.fast ? 0.35 : 0.55, () => {}, () => { v.rolling = null; for (const q of G) v.st.S.remove(q); v.lost = null; done?.(); }); }, i * 0.14);
  });
}
/** 돌림판 돌리기: 여러 바퀴 돌다가 나온 수가 화살표 밑에 와요. 돌아가는 판은 모형의 userData.turn 이에요 */
export function spin(v, d, done) { const e = v.map.get(d.wheel), o = e?.g.getObjectByName('turn'); if (!o) return done(); const n = o.userData.n || 6, a = o.rotation.z, to = ((d.v[0] - 1) / n) * PI * 2, far = PI * 2 * (d.fast ? 2 : 4) + ((((to - a) % (PI * 2)) + PI * 2) % (PI * 2)); let last = 0; v.follow = null; v.tween(d.fast ? 1 : 2.3, (k) => { const s = 1 - (1 - k) ** 3; o.rotation.z = a + far * s; const c = Math.floor((far * s) / (PI / 3)); if (c !== last) { last = c; v.tap?.(); } }, () => v.tween(0.5, () => {}, done)); }
/** 던지던 주사위 치우기 */
export const tidy = (v) => { for (const o of v.lost || []) v.st.S.remove(o); v.lost = v.rolling = v.follow = null; v.tw = []; };
