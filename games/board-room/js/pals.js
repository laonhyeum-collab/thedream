// 🧸 함께 노는 말랑 친구(입체): friends/friends3d.js 의 친구를 불러와 통통 움직여요. table.js 가 써요.
import { THREE, calm } from '../../../hub/3d/stage.js'; import { friend3d } from '../../../friends/friends3d.js'; import { M } from '../../../hub/3d/boardgame.js';
const TALL = 3.9, mats = new Map(), seatMat = (c) => { let m = mats.get(c); if (!m) mats.set(c, (m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }))); return m; };
const pad = new THREE.LatheGeometry([[0, 0], [1.28, 0], [1.44, 0.1], [1.44, 0.2], [1.26, 0.3], [0, 0.32]].map(([x, y]) => new THREE.Vector2(x, y)), 40);
/** 방석(자리 색)에 앉은 친구. 불러오는 동안은 방석만 보여요 */
export function pal(id, seat) {
  const g = new THREE.Group(), body = new THREE.Group(), cushion = new THREE.Mesh(pad, seatMat(seat)); cushion.castShadow = cushion.receiveShadow = true; body.position.y = 0.26; g.add(cushion, body); g.userData = { body, joy: 0, sad: 0, hit: 0, mood: '' };
  friend3d(id).then((f) => { f.scale.setScalar(TALL); body.add(f); g.userData.f = f; }).catch(() => {}); return g;
}
export function movePal(b, t, dt, i = 0, on = false, quiet = calm) {
  const u = b.userData, p = t * 2 + i * 2.1; u.joy = Math.max(0, u.joy - dt); u.sad = Math.max(0, u.sad - dt); const want = u.joy > 0 ? 'cheer' : u.sad > 0 ? 'cry' : 'smile'; if (u.f && u.mood !== want) { u.mood = want; u.f.mood(want); }
  const j = quiet ? 0 : u.joy > 0 ? Math.abs(Math.sin(t * 7 + i)) : on ? Math.abs(Math.sin(t * 3.4)) * 0.28 : 0, k = quiet ? 0 : Math.sin(p) * 0.018 + (j > 0.02 ? (j - 0.3) * 0.07 : 0); u.body.position.y = 0.26 + j * 0.7; u.body.scale.set(1 - k * 0.6, 1 + k, 1 - k * 0.6); u.body.rotation.z = quiet ? 0 : u.sad > 0 ? Math.sin(t * 9) * 0.05 : Math.sin(p * 0.5) * 0.035; u.body.rotation.y = quiet ? 0 : Math.sin(p * 0.37) * 0.16;
}
/** 판 위를 다니는 말랑이 말: 키 w, 밑에 자리 색 받침 */
const foot = new THREE.CylinderGeometry(0.46, 0.52, 0.12, 30).translate(0, 0.06, 0);
export function piece(g, it) {
  const w = it.w ?? 1, f = new THREE.Mesh(foot, seatMat(it.c || '#FFD34F')), tag = (g.userData.tag = {}); f.scale.setScalar(w * 0.95); if (!it.bare) g.add(f);
  friend3d(it.who).then((o) => { if (g.userData.tag !== tag) return; o.scale.setScalar(w); o.position.y = it.bare ? 0 : w * 0.1; o.rotation.y = Math.PI / 2; o.traverse((m) => { m.castShadow = m.castShadow || false; }); g.add(o); if (it.mood) o.mood(it.mood); }).catch(() => {}); return w * 1.1;
}
void M;
