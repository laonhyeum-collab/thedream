// 영상 속 아이들 — 앱과 똑같은 아이(Blender 에서 빚은 부품, hub/3d/kidparts.js)를 불러와요
// 키 약 2.6 · userData.{armL, armR, legL, legR, head, mood} — mood: smile · talk · cheer · blink
import { makeExplorer } from '../../../../games/learning-island/js/explorer.js';
const KIDS = [
  [0xE5452F, { hair: 0, style: 0, skin: 0, hat: -1, top: 1, bottom: 0 }],
  [0xFFB62E, { hair: 2, style: 1, skin: 0, hat: 3, top: 3, bottom: 2 }],
  [0x35A565, { hair: 3, style: 4, skin: 1, hat: 6, top: 2, bottom: 1 }],
  [0xF58A4B, { hair: 0, style: 5, skin: 1, hat: -1, top: 0, bottom: 1 }],
];
export function makeKid(i) { const [c, look] = KIDS[i % 4], g = makeExplorer(c, i + 1, look, { pack: false }); Object.assign(g.userData, { i, now: '' }); return g; }
