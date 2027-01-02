// 종이 자르기의 셈: 볼록한 도형을 곧은 선 하나로 둘로 나누고, 무슨 도형인지 알아봐요
const X = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
/** 겹친 점과 곧게 이어진 점을 뺀 꼭짓점 */
export const clean = (p) => { let q = p.filter((v, i) => !same(v, p[(i + 1) % p.length])); q = q.filter((v, i) => Math.abs(X(q[(i + q.length - 1) % q.length], v, q[(i + 1) % q.length])) > 1e-6); return q; };
/** 꼭짓점 i가 직각인가요 */
export const right = (p, i) => { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length]; return Math.abs((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])) < 1e-6; };
/** 테두리에 있는 모눈 점 */
export const edge = (p) => { const r = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], g = (x, y) => (y ? g(y, x % y) : Math.abs(x)), n = g(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let k = 0; k < n; k++) r.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }); return r; };
/** 점 a, b를 잇는 선으로 자르기. 잘리지 않으면 null */
export const cut = (p, a, b) => { const one = [], two = []; p.forEach((v, i) => { const w = p[(i + 1) % p.length], s = X(a, b, v), t = X(a, b, w); if (s >= -1e-9) one.push(v); if (s <= 1e-9) two.push(v); if (s * t < -1e-9) { const k = s / (s - t), m = [v[0] + (w[0] - v[0]) * k, v[1] + (w[1] - v[1]) * k]; one.push(m); two.push(m); } }); const r = [clean(one), clean(two)]; return r.every((q) => q.length > 2) ? r : null; };
export const KIND = { tri: '직각삼각형', rect: '직사각형', sq: '정사각형' };
export const is = (p, k) => { const n = p.length, r = p.map((_, i) => right(p, i)); if (k === 'tri') return n === 3 && r.some(Boolean); if (n !== 4 || !r.every(Boolean)) return false; return k === 'rect' || Math.abs(Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) - Math.hypot(p[1][0] - p[2][0], p[1][1] - p[2][1])) < 1e-6; };
/** 되는 자르기 모두 */
export const ways = (p, k) => { const e = edge(p), r = []; for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) { const c = cut(p, e[i], e[j]); if (c && c.some((q) => is(q, k))) r.push([e[i], e[j]]); } return r; };
