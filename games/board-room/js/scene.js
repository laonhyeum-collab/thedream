// 🎬 장면 입히기: 게임(g/*.js)이 준 물건 목록을 scenes/*.js 의 장소에 맞게 다시 놓아요. 규칙은 건드리지 않아요.
//   장면 = { world: 바깥 세상(worlds.js 모양), set(d, s, o): { items, cam, … }, guide: { goal, turn, end, tip } }
import { INDEX } from '../scenes/index.js';
export async function sceneOf(id) { const f = Object.keys(INDEX).find((k) => INDEX[k].split(' ').includes(id)); if (!f) return null; const m = await import(`../scenes/${f}.js`); return m.default[id] || null; }
export const drawn = (g, sc, s, o) => { const d = g.draw(s, o); return sc?.set ? { ...d, ...sc.set(d, s, o) } : d; };
/** 이름 앞글자마다 다르게 바꾸기: remap(items, { t: (it, 번호) => 바뀐 것 | null | 여러 개, _: 나머지 }) */
export const remap = (items, F) => items.flatMap((it) => { const m = /^([a-zA-Z]+)(.*)$/.exec(String(it.id)) || [0, '_', it.id], f = m[1] in F ? F[m[1]] : F._; if (f === undefined) return [it]; if (f === null) return []; const k = m[2], r = f(it, /^-?\d+$/.test(k) ? +k : k, m[1]); return !r ? [] : Array.isArray(r) ? r : [r]; });
/** 둥글게 늘어놓기: n개 가운데 i번째. r 반지름, z 가운데의 앞뒤, gap 사이 각도 */
export const arc = (i, n, r, z = 0, gap = 0.16, x = 0) => { const a = (i - (n - 1) / 2) * gap; return { x: x + Math.sin(a) * r, z: z - Math.cos(a) * r + r, ry: -a }; };
/** 앞에 비스듬히 세운 것: 내 쪽으로 잘 보이게 */
export const up = (it, rx = 0.8, o = {}) => ({ ...it, rx, ...o });
export const mid = (L) => L.reduce((a, b) => a + b, 0) / (L.length || 1);
/** 물건 묶음을 통째로 옮기고 키우기 */
export const shift = (it, x, z, k = 1, y = 0) => ({ ...it, x: it.x * k + x, z: it.z * k + z, y: (it.y || 0) * k + y, ...(k === 1 ? {} : { w: (it.w ?? 1) * k, ...(it.d ? { d: it.d * k } : {}) }) });
