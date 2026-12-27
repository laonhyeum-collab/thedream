// 칸 여러 개로 된 조각: 돌리기·뒤집기와 놓을 자리 찾기(모서리 땅·조각 이불에서 함께 써요)
export const POLY = { a1: 'x', a2: 'xx', a3: 'xxx', b3: 'xx|x', a4: 'xxxx', b4: 'xxx|x', c4: 'xxx|.x', d4: 'xx|.xx', e4: 'xx|xx', a5: 'xxxxx', b5: 'xxxx|x', c5: 'xxxx|.x', d5: 'xxx|xx', e5: 'xxx|x.x', f5: 'xxx|x|x', g5: 'xxx|.x|.x', h5: '.x|xxx|.x', i5: 'xx|.xx|..x', j5: 'xx|.x|.xx', k5: 'xxx|..xx', l5: 'xx|.xx|.x' };
export const cellsOf = (s) => s.split('|').flatMap((r, z) => [...r].flatMap((c, x) => (c === 'x' ? [[x, z]] : [])));
const norm = (L) => { const a = Math.min(...L.map((c) => c[0])), b = Math.min(...L.map((c) => c[1])); return L.map(([x, z]) => [x - a, z - b]).sort((p, q) => p[1] - q[1] || p[0] - q[0]); };
/** 돌리고 뒤집은 여덟 모습(같은 것도 그대로) */
export const spins = (L) => { const out = []; let c = L; for (let f = 0; f < 2; f++) { for (let k = 0; k < 4; k++) { out.push(norm(c)); c = c.map(([x, z]) => [-z, x]); } c = L.map(([x, z]) => [-x, z]); } return out; };
const cache = {}; export const SPIN = (id) => (cache[id] ||= spins(cellsOf(POLY[id])));
export const uniq = (id) => { const S = SPIN(id), seen = new Set(); return S.flatMap((c, i) => { const k = JSON.stringify(c); if (seen.has(k)) return []; seen.add(k); return [i]; }); };
/** 모습 o 와 똑같은 가장 앞 번호 */
export const base = (id, o) => { const S = SPIN(id), k = JSON.stringify(S[o]); return S.findIndex((c) => JSON.stringify(c) === k); };
export const span = (L) => [Math.max(...L.map((c) => c[0])) + 1, Math.max(...L.map((c) => c[1])) + 1];
