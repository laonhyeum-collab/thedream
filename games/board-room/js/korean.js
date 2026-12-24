// 우리말 낱말 확인: 쉬운 낱말은 바로 쓰고, 큰 사전은 놀이를 여는 동안 불러와요.
import { EASY } from '../../word-house/js/easy.js'; import { PICS } from '../../word-house/js/pics.js'; import { parse } from '../../word-house/js/dict.js'; import { shuffle } from './core.js';
export const EZ = [...new Set([...EASY, ...Object.keys(PICS)])].filter((w) => w.length > 1 && w.length < 5); const small = new Set(EZ); let big = null, asked = false;
export function wake() { if (asked || typeof window === 'undefined') return; asked = true; import('../../word-house/js/words.js').then((m) => { big = parse(m.default); }).catch(() => {}); }
export const real = (w) => w.length > 1 && (small.has(w) || !!big?.has(w));
/** 낱말을 이룰 수 있는 글자 더미 */
export const letters = (r, n) => { const L = shuffle(r, EZ), o = []; for (const w of L) { if (o.length >= n) break; o.push(...w); } return shuffle(r, o.slice(0, n)); };
/** 가진 글자로 만들 수 있는 낱말의 글자 자리들 */
export const makes = (have, skip = []) => { const by = new Map(); have.forEach((c, i) => { if (c) by.set(c, [...(by.get(c) || []), i]); }); const out = []; for (const w of EZ) { if (skip.includes(w)) continue; const used = {}, L = []; for (const c of w) { const q = by.get(c), k = used[c] || 0; if (!q || k >= q.length) { L.length = 0; break; } used[c] = k + 1; L.push(q[k]); } if (L.length) out.push(L); } return out; };
