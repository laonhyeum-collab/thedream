// 흔들흔들 저울: 계산만 해요 (그림은 scale-view.js)
// 한쪽은 { x: 상자 수, n: 추의 합 }. n 이 음수면 추 대신 위로 당기는 풍선이에요(풍선 하나 = −1)
import { josa } from './words.js';
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export function makeScale(kind, r = Math.random) {
  for (;;) {
    let a, b, c = 0, d, x;
    if (kind === 1) { a = int(r, 1, 4); x = int(r, 1, 6); b = int(r, 1, 8); d = a * x + b; if (a === 1 && b < 3) continue; if (d > 24) continue; }
    else if (kind === 2) { a = int(r, 2, 6); c = int(r, 1, 5); x = int(r, 1, 6); b = int(r, 0, 9); d = (a - c) * x + b; if (a === c || d < 0 || d > 18 || (!b && !d)) continue; if (Math.abs(a - c) < 2 && r() < 0.5) continue; }
    else { a = int(r, 2, 5); c = int(r, 0, 3); x = int(r, -5, 6); b = int(r, -8, 8); d = (a - c) * x + b; if (a <= c || !x || !b || !d || Math.abs(d) > 12 || (b > 0 && d > 0 && x > 0)) continue; }
    return newScale({ x: a, n: b }, { x: c, n: d }, x);
  }
}
export function newScale(L, R, sol) { const g = { L: { ...L }, R: { ...R }, sol, first: { L: { ...L }, R: { ...R } }, pend: { L: { x: 0, n: 0 }, R: { x: 0, n: 0 } }, steps: [] }; g.min = best(g); return g; }
const val = (s, x) => s.x * x + s.n;
/** 왼쪽이 무거우면 +, 오른쪽이 무거우면 − */
export const tilt = (g) => val(g.L, g.sol) - val(g.R, g.sol);
export const level = (g) => ['x', 'n'].every((k) => g.pend.L[k] === g.pend.R[k]);
export const solved = (g) => level(g) && ((g.L.x === 1 && !g.L.n && !g.R.x) || (g.R.x === 1 && !g.R.n && !g.L.x));
function best(g) { const lo = Math.min(g.L.x, g.R.x), big = g.L.x > g.R.x ? g.L : g.R; return (lo ? 1 : 0) + (big.n ? 1 : 0) + (Math.abs(g.L.x - g.R.x) > 1 ? 1 : 0); }
export const side = (s, v = 'x') => { const X = s.x ? (s.x === 1 ? v : s.x + v) : '', N = s.n || !s.x ? (s.x ? (s.n < 0 ? ` − ${-s.n}` : ` + ${s.n}`) : String(s.n).replace('-', '−')) : ''; return X + N; };
export const eq = (g) => `${side(g.L)} = ${side(g.R)}`;
const name = (k, n) => (k === 'x' ? (n === 1 ? 'x' : `${n}x`) : `${n}`);
function log(g, s) {   // 같은 일을 이어서 하면 한 단계로 묶어요
  const p = g.steps.at(-1);
  if (s.op === 'add' && p?.op === 'add' && p.k === s.k) { p.d += s.d; if (!p.d) { g.steps.pop(); return; } } else g.steps.push(s);
  const q = g.steps.at(-1); q.eq = eq(g); q.text = q.op === 'div' ? `양쪽을 ${q.d}로 나눠요` : `양쪽${q.d < 0 ? '에서' : '에'} ${name(q.k, Math.abs(q.d))}${q.d < 0 ? ' 빼기' : ' 더하기'}`;
}
/** 한쪽에서만 하나 덜거나(-1) 올려요(+1) */
export function touch(g, where, k, d = -1) {
  const s = g[where]; if (k === 'x' && s.x + d < 0) return { ok: false, text: '덜어 낼 x 상자가 없어요' };
  s[k] += d; g.pend[where][k] += d;
  const p = g.pend, same = level(g);
  if (same) { for (const q of ['x', 'n']) if (p.L[q]) log(g, { op: 'add', k: q, d: p.L[q] }); g.pend = { L: { x: 0, n: 0 }, R: { x: 0, n: 0 } }; }
  return { ok: true, level: same };
}
/** 양쪽에 똑같이 더하거나 빼요 */
export function both(g, k, d) {
  if (!level(g)) return { ok: false, text: '저울이 기울었어요. 먼저 평평하게 만들어요' };
  if (k === 'x' && Math.min(g.L.x, g.R.x) + d < 0) return { ok: false, text: `x 상자가 ${Math.min(g.L.x, g.R.x)}개뿐인 쪽이 있어요. 그만큼만 뺄 수 있어요` };
  if (Math.abs(g.L.n + (k === 'n' ? d : 0)) > 30 || Math.abs(g.R.n + (k === 'n' ? d : 0)) > 30 || Math.max(g.L.x, g.R.x) + (k === 'x' ? d : 0) > 9) return { ok: false, text: '접시가 꽉 찼어요' };
  g.L[k] += d; g.R[k] += d; log(g, { op: 'add', k, d }); return { ok: true };
}
export function divide(g, d) {
  if (!level(g)) return { ok: false, text: '저울이 기울었어요. 먼저 평평하게 만들어요' };
  const bad = [[g.L, '왼쪽'], [g.R, '오른쪽']].find(([s]) => s.x % d || s.n % d);
  if (bad) return { ok: false, text: `${bad[1]}을 ${d}묶음으로 똑같이 나눌 수 없어요` };
  for (const s of [g.L, g.R]) { s.x /= d; s.n /= d; } g.L.n ||= 0; g.R.n ||= 0; log(g, { op: 'div', d }); return { ok: true };
}
/** 다음에 하면 좋은 일 */
export function advise(g) {
  if (!level(g)) { const k = g.pend.L.x !== g.pend.R.x ? 'x' : 'n', d = g.pend.L[k] - g.pend.R[k]; return { op: 'touch', k, where: 'R', d, text: '한쪽만 바뀌었어요. 다른 쪽도 똑같이 바꿔서 저울을 평평하게 만들어요.' }; }
  const lo = Math.min(g.L.x, g.R.x), big = g.L.x > g.R.x ? g.L : g.R;
  if (lo) return { op: 'add', k: 'x', d: -lo, text: `x 상자가 양쪽에 다 있어요. 양쪽에서 ${name('x', lo)}만큼 빼면 한쪽에만 남아요.` };
  if (big.n) return { op: 'add', k: 'n', d: -big.n, text: big.n > 0 ? `x 옆에 추 ${big.n}개가 있어요. 양쪽에서 ${josa(big.n, '을', '를')} 빼 봐요.` : `x 옆에 풍선 ${-big.n}개(${side({ x: 0, n: big.n })})가 있어요. 양쪽에 추 ${-big.n}개를 더하면 풍선이 사라져요.` };
  if (big.x > 1) return { op: 'div', d: big.x, text: `x 상자가 ${big.x}개예요. 양쪽을 똑같이 ${big.x}묶음으로 나눠요.` };
  return null;
}
export function doStep(g, s) { return s.op === 'div' ? divide(g, s.d) : both(g, s.k, s.d); }
export const stars = (g) => (g.steps.length <= g.min ? 3 : g.steps.length <= g.min + 2 ? 2 : 1);
/** 로봇: 가끔 한 번에 다 덜지 못하고 나눠서 덜어요 */
export function robotStep(g, lv, r = Math.random) { const s = advise(g); if (!s) return null; if (s.op === 'add' && Math.abs(s.d) > 2 && g.steps.at(-1)?.k !== s.k && r() < [0.7, 0.35, 0][lv]) return { ...s, d: Math.trunc(s.d / 2) }; return s; }
