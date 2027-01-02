// 고무줄 도형의 셈: 점은 0~4 모눈. 화면과 문제 내기와 시험이 같이 써요
export const N = 5; const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), on = (a, b, p) => cross(a, b, p) === 0 && p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);
const meet = (a, b, c, d) => { const s = (v) => Math.sign(v), x = s(cross(a, b, c)), y = s(cross(a, b, d)), z = s(cross(c, d, a)), w = s(cross(c, d, b)); return (x !== y && z !== w) || on(a, b, c) || on(a, b, d) || on(c, d, a) || on(c, d, b); };
/** 곧게 이어진 점을 뺀 진짜 꼭짓점 */
export const corners = (p) => p.filter((v, i) => cross(p[(i + p.length - 1) % p.length], v, p[(i + 1) % p.length]) !== 0);
/** 선이 서로 엇갈리지 않나요 */
export const simple = (p) => { const n = p.length; if (n < 3) return false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = p[i], b = p[(i + 1) % n], c = p[j], d = p[(j + 1) % n]; if (j === i + 1) { if (on(a, b, d) || on(c, d, a)) return false; } else if (i === 0 && j === n - 1) { if (on(a, b, c) || on(c, d, b)) return false; } else if (meet(a, b, c, d)) return false; } return true; };
export const inside = (p, q) => { let w = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { if (on(p[i], p[j], q)) return false; if ((p[i][1] > q[1]) !== (p[j][1] > q[1]) && q[0] < (p[j][0] - p[i][0]) * (q[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) w = !w; } return w; };
/** 무엇이 틀렸는지: '' 이면 맞아요 */
export const judge = (q, p) => { if (!simple(p)) return 'cross'; const k = corners(p); if (k.length !== q.n) return 'n' + k.length; for (const g of q.pin || []) if (!k.some((v) => v[0] === g[0] && v[1] === g[1])) return 'pin'; if ((q.star || []).some((s) => !inside(k, s))) return 'star'; return ''; };
/** 되는 모양 하나를 찾아요 */
export const solve = (q, int) => { for (let t = 0; t < 4000; t++) { const p = (q.pin || []).map((v) => [...v]); while (p.length < q.n) { const v = [int(0, N - 1), int(0, N - 1)]; if (!p.some((w) => w[0] === v[0] && w[1] === v[1])) p.push(v); } const cx = p.reduce((a, v) => a + v[0], 0) / q.n, cy = p.reduce((a, v) => a + v[1], 0) / q.n; p.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx)); if (!judge(q, p)) return p; } return null; };
