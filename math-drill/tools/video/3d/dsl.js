// 영상 내용(units/*.js)을 짧게 쓰는 말. 그림 코드는 없고 숫자와 글만 있어요 → 그리는 일은 kit.js
// 시각 t: 정수부 = 몇 번째 문장(0부터), 소수부 = 그 문장의 어디쯤. 1.5 = 둘째 문장의 한가운데
// 공통 옵션: out 사라질 때 · s 크기 · z 앞뒤 · c 색(R G Y K W P O) · mv [[t,x,y,z?,걸리는 초], …] 움직이기 · hop [t, …] 톡 뛰기 · fx 'drop' 떨어지기 · tint [t, 색] · dim t 흐려지기
export const spread = (n, at) => Array.from({ length: n }, (_, i) => (Array.isArray(at) ? at[0] + (n > 1 ? (at[1] - at[0]) * i / (n - 1) : 0) : at));
const it = (t, v, x, y, at, o = {}) => ({ t, v, x, y, at, ...o });
export const T = (v, x, y, at, o) => it('text', String(v), x, y, at, o);          // 입체 식 (^2 위첨자, [R|3] 색)
export const S = (v, x, y, at, o) => it('sign', v, x, y, at, o);                    // 한글 표지판 (w, h, bg, fg)
export const C = (v, x, y, at, o) => it('card', String(v), x, y, at, o);           // 숫자 카드
export const O = (kind, x, y, at, o) => it(kind, null, x, y, at, o);                // 물건
export const F = (a, b, x, y, at, o) => it('frac', [String(a), String(b)], x, y, at, o);  // 분수
export const W = (d, x, y, at, o) => it('write', String(d), x, y, at, o);          // 연필로 숫자 쓰기 (dur 초)
export const row = (kind, n, x, dx, y, at, o = {}) => spread(n, at).map((a, i) => it(kind, null, x + (i - (n - 1) / 2) * dx, y, a, { ...o, ...(o.each ? o.each(i) : {}) }));
export const cards = (L, x, dx, y, at, o = {}) => spread(L.length, at).map((a, i) => C(L[i], x + (i - (L.length - 1) / 2) * dx, y, a, { ...o, ...(o.each ? o.each(i) : {}) }));
// 수 모형: h 백 · t 십 · u 일 을 왼쪽부터. 반환 = 물건 목록
export const base = (h, t, u, x, y, at, o = {}) => { const L = [], w = o.gap || 0.24, us = o.s > 1 ? o.s * 1.06 : 1; let p = x; const put = (k, dx) => { L.push(it(k, null, p + dx / 2, y, at, { ...o })); p += dx + w; }; for (let i = 0; i < h; i++) put('flat', o.stack ? 0.32 : 1.6); if (h && t) p += 0.25; for (let i = 0; i < t; i++) put('rod', 0.18); if ((h || t) && u) p += 0.2; for (let i = 0; i < u; i++) L.push(it('unit', null, p + 0.12 + Math.floor(i / 5) * 0.36 * us, y + (i % 5) * 0.3 * us, at, { ...o })); return L; };
// 세로셈: 숫자를 자리에 맞춰. rows = [[글, 나올 때, 옵션], …], 오른쪽 끝 x, 맨 위 y
export const column = (rows, x, y, o = {}) => { const dx = o.dx || 0.95, dy = o.dy || 1.05; return rows.flatMap(([v, at, p = {}], r) => [...v].map((c, i) => (c === ' ' ? null : T(c, x - (v.length - 1 - i) * dx, y - r * dy, Array.isArray(at) ? at[v.length - 1 - i] : at, { s: o.s || 1.15, ...p }))).filter(Boolean)); };
// 좌표평면 위 직선 y = ax + b (x0 ~ x1) — O('plane', …, { xr, yr, L: [ln(…)] })
export const ln = (a, b, x0, x1, at, o = {}) => ({ p: [[x0, a * x0 + b], [x1, a * x1 + b]], at, ...o });
export const E = (v, x, y, at, o) => T(v, x, y, at, { plate: 1, s: 0.85, ...o });    // 크림색 판을 댄 식
export const line = (x, y, w, at, o = {}) => it('line', w, x, y, at, o);
export const end = (say, signs) => ({ say, end: signs });
