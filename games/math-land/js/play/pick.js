// 답을 단추로 고르는 놀이가 같이 쓰는 틀: 번호(p0~)나 답(n0~) 단추, 이름표, 틀렸을 때의 말
import { T, add, grp, box, label } from '../../../../hub/3d/toy.js';
import { Play, CARD, rich } from './kit.js';
import { frac3 } from '../props.js';
import { josa } from './problems4.js';
export class PickPlay extends Play {
  /** 답 단추. 분수는 쌓아서 보여 줘요 */
  picks(q = this.q, go) { if (q.as === 'set' || q.as === 'paint') return this.keys([{ k: 'go', t: go, go: 1 }]); const p = q.as === 'pick', L = q.list || q.polys || q.letters || q.nets, w = this.keys(L.map((v, i) => ({ k: (p ? 'p' : 'n') + i, t: p ? `${i + 1}번` : `${v}${q.unit || ''}`, go: 1 }))); if (!p) [...w.children].forEach((b) => { if (b.textContent.includes('{')) rich(b, b.textContent); }); w.classList.toggle('tight', L.length > 3); return w; }
  code(e) { const q = this.q, m = e.code.match(/^Digit([1-5])$/); if (q.as === 'set' || q.as === 'paint') return ['Enter', 'Space'].includes(e.code) ? 'go' : undefined; return m && m[1] <= (q.list || [1, 2, 3]).length ? (q.as === 'pick' ? 'p' : 'n') + (m[1] - 1) : undefined; }
  ok(k) { const q = this.q; return q.as === 'pick' ? +k[1] === q.want : q.list[+k[1]] === q.want; }
  nope(k) { const q = this.q, i = +k[1]; if (q.as === 'pick') return `${i + 1}번은 아니에요.`; const v = String(q.list[i]), f = v.match(/\{(\d+)\/\d+\}$/); return /다$/.test(v) && !/^.$/.test(v) ? '다른 말을 골라요.' : q.unit ? `${v}${q.unit}가 아니에요.` : f ? `${v}${josa(f[1], '이', '가').slice(f[1].length)} 아니에요.` : `${josa(v, '이', '가')} 아니에요.`; }
}
/** 눈에 띄는 노란 이름표 종이 */
export const HINT = new T.MeshStandardMaterial({ color: '#FFD968', emissive: '#FFC53D', emissiveIntensity: 0.45, roughness: 0.6 });
/** 글이 적힌 이름표. 분수도 돼요 */
export function tag(g, t, x, y, z, h = 1, { col = CARD, w = 0, rx = 0 } = {}) { const q = grp(g, x, y, z), m = t.match(/^(\d*)\{(\d+)\/(\d+)\}(.*)$/); q.rotation.x = rx; const W = w || (m ? h * (1.15 + (m[1] ? 0.55 : 0) + (m[4] ? 0.5 : 0)) : h * (0.5 + t.length * 0.56)); add(q, box(W, m ? h * 1.9 : h * 1.35, 0.2, 0.22), col); if (m) { const o = m[1] ? h * 0.3 : 0; if (m[1]) label(q, m[1], h, '#4A2A1A', -h * 0.42, 0, 0.13); frac3(q, [+m[2], +m[3]], h * 1.6, '#4A2A1A', o, 0, 0.13); if (m[4]) label(q, m[4], h * 0.8, '#4A2A1A', h * 0.9, 0, 0.13); } else label(q, t, h, '#4A2A1A', 0, 0, 0.13); return q; }
