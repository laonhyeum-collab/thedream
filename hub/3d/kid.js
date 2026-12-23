// 게임에서 같이 쓰는 우리 반 아이(3D) — 배움섬 아이와 같은 모습. act(k, t, 자세)
import { makeExplorer } from '../../games/learning-island/js/explorer.js';
const LOOK = [{ hair: 1, style: 0, skin: 0, hat: -1, top: 1, bottom: 0 }, { hair: 0, style: 1, skin: 0, hat: 3, top: 3, bottom: 2 }, { hair: 2, style: 2, skin: 1, hat: -1, top: 2, bottom: 1 }, { hair: 1, style: 3, skin: 1, hat: 1, top: 0, bottom: 1 }, { hair: 0, style: 0, skin: 1, hat: 2, top: 3, bottom: 1 }, { hair: 2, style: 1, skin: 0, hat: -1, top: 1, bottom: 2 }];
export function kid(i, color) { const k = makeExplorer(color, i + 3, LOOK[i % LOOK.length]); k.userData.i = i; k.userData.now = ''; k.userData.y = 0; return k; }
export function act(k, t, how = 'idle') {
  const u = k.userData, p = t * 2 + u.i * 1.7, m = how === 'cheer' || (how === 'talk' && Math.floor(t * 5) % 2) ? 'cheer' : 'smile'; if (u.now !== m) { u.mood(m); u.now = m; }
  u.head.rotation.set(0, 0, Math.sin(p * 0.7) * 0.05); u.armL.rotation.set(Math.sin(p) * 0.08, 0, -0.42); u.armR.rotation.set(-Math.sin(p) * 0.08, 0, 0.42); u.legL.rotation.x = u.legR.rotation.x = 0; k.position.y = u.y;
  if (how === 'cheer') { const j = Math.abs(Math.sin(t * 5 + u.i)); k.position.y = u.y + j * 0.35 * k.scale.y; u.armL.rotation.z = -2.1 - j * 0.3; u.armR.rotation.z = 2.1 + j * 0.3; }
  if (how === 'talk') { u.armR.rotation.x = -0.9 + Math.sin(t * 6) * 0.25; u.armL.rotation.x = -0.5 - Math.sin(t * 5) * 0.2; }
  if (how === 'point') u.armR.rotation.z = 1.9 + Math.sin(t * 6) * 0.08;
  if (how === 'look') u.head.rotation.x = -0.28;
  if (how === 'run' || how === 'walk') { const s = how === 'run' ? 13 : 8, a = how === 'run' ? 0.95 : 0.6, w = Math.sin(t * s + u.i); u.legL.rotation.x = w * a; u.legR.rotation.x = -w * a; u.armL.rotation.set(-w * a, 0, -0.25); u.armR.rotation.set(w * a, 0, 0.25); k.position.y = u.y + Math.abs(Math.cos(t * s + u.i)) * (how === 'run' ? 0.16 : 0.06) * k.scale.y; }
  if (how === 'jump') { u.armL.rotation.z = -1.7; u.armR.rotation.z = 1.7; u.legL.rotation.x = 0.7; u.legR.rotation.x = -0.4; }
  if (how === 'sad') { u.head.rotation.x = 0.32; u.armL.rotation.z = -0.15; u.armR.rotation.z = 0.15; }
}
