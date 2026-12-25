// 수 길 막기: 계산만 해요 (그림은 path-view.js)
import { josa } from './words.js';
export const divisors = (n) => { const a = []; for (let i = 1; i <= n; i++) if (n % i === 0) a.push(i); return a; };
export function newPath({ n, cols }, players) { return { n, cols, players, used: [], cur: 0, turn: 0, over: false, loser: -1 }; }
/** 지금 갈 수 있는 돌 */
export function moves(g, cur = g.cur, used = g.used) {
  const out = [];
  for (let k = 1; k <= g.n; k++) if (!used.includes(k) && (cur ? k !== cur && (cur % k === 0 || k % cur === 0) : k % 2 === 0 && k < g.n / 2)) out.push(k);
  return out;
}
/** 왜 되는지, 왜 안 되는지 */
export function reason(g, k) {
  const c = g.cur;
  if (g.used.includes(k)) return { ok: false, used: true, text: `${josa(k, '은', '는')} 이미 밟은 돌이에요` };
  if (!c) return moves(g).includes(k) ? { ok: true, text: `${k}에서 출발!` } : { ok: false, text: `첫 돌은 ${g.n / 2}보다 작은 짝수예요` };
  if (c % k === 0) return { ok: true, kind: '약수', text: `${c} ÷ ${k} = ${c / k} · ${josa(k, '은', '는')} ${c}의 약수` };
  if (k % c === 0) return { ok: true, kind: '배수', text: `${c} × ${k / c} = ${k} · ${josa(k, '은', '는')} ${c}의 배수` };
  const [big, small] = k > c ? [k, c] : [c, k];
  return { ok: false, text: `${big} ÷ ${small} = ${Math.floor(big / small)} ··· ${big % small} · 나누어떨어지지 않아서 약수도 배수도 아니에요` };
}
export function step(g, k) {
  if (g.over || !moves(g).includes(k)) return false;
  g.used.push(k); g.cur = k; g.turn = (g.turn + 1) % g.players;
  if (!moves(g).length) { g.over = true; g.loser = g.players > 1 ? g.turn : -1; }
  return true;
}
/** 앞을 몇 수 내다봐요: 1이면 둘 차례인 쪽이 이겨요, -1이면 져요, 0이면 아직 몰라요 */
function look(g, cur, used, depth) {
  const m = moves(g, cur, used); if (!m.length) return -1; if (!depth) return 0;
  let best = -1; for (const k of m) { const v = -look(g, k, [...used, k], depth - 1); if (v > best) best = v; if (best === 1) break; }
  return best;
}
/** 로봇: 쉬움·보통은 처음엔 갈 곳이 많은 돌을 골라 길게 놀고, 보통은 여덟 돌이 지나면 막아요. 어려움은 처음부터 막아요 */
export function robotPath(g, level, r = Math.random) {
  const m = moves(g); if (!m.length) return 0;
  const after = m.map((k) => [k, moves(g, k, [...g.used, k]).length]), late = g.used.length >= 8;
  if (level === 2 || (level === 1 && late)) { const s = after.map(([k, o]) => [k, -look(g, k, [...g.used, k], level === 2 ? 3 : 1) * 100 - o + r()]); return s.sort((a, b) => b[1] - a[1])[0][0]; }
  if (level === 0 && late) return m[Math.floor(r() * m.length)];
  const wide = after.filter(([k, o]) => k !== 1 && o > 1).sort((a, b) => b[1] - a[1]).slice(0, 3); return (wide.length ? wide : after)[Math.floor(r() * (wide.length || after.length))][0];
}
