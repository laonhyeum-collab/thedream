// 규칙만 있어요(화면 없음). 주사위 세 개(8·10·12면) 가운데 두 개나 세 개를 한 번씩 써서 별의 수를 만들어요.
export const FACES = [8, 10, 12], ROWS = [4, 3, 2, 1]; // 아래 줄부터 놓이는 별의 수. 줄마다 1·2·3·4점
export const OPS = { add: ['+', '−'], mul: ['+', '−', '×'], all: ['+', '−', '×', '÷'] };
/** 두 수 계산. 작은 수에서 큰 수를 빼거나 나누어떨어지지 않으면 null */
export function calc(a, op, b) { if (op === '+') return a + b; if (op === '−') return a >= b ? a - b : null; if (op === '×') return a * b; return b && a % b === 0 ? a / b : null; }

/** 만들 수 있는 모든 수 → 가장 쉬운 만드는 차례 [[a, op, b, 답], …] */
export function solve(dice, ops) {
  const out = new Map(), hard = { '+': 1, '−': 2, '×': 3, '÷': 5 }, add = (steps) => { const n = steps.at(-1)[3], cost = steps.reduce((s, x) => s + 4 + hard[x[1]], 0), old = out.get(n); if (!old || old.cost > cost) out.set(n, { steps, cost }); };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) for (const p of ops) {
    const r = calc(dice[i], p, dice[j]); if (r === null) continue; const one = [dice[i], p, dice[j], r], c = dice[3 - i - j]; add([one]);
    for (const q of ops) for (const [a, b] of [[r, c], [c, r]]) { const s = calc(a, q, b); if (s !== null) add([one, [a, q, b, s, a === r && b === c ? 0 : 1]]); }
  }
  return new Map([...out].filter(([n]) => n > 0).map(([n, x]) => [n, x.steps]));
}
/** 차례를 한 줄 식으로. 괄호는 꼭 필요할 때만 */
export function text(steps) {
  const [[a, p, b, r], two] = steps; if (!two) return `${a} ${p} ${b} = ${r}`;
  const [x, q, y, s, right] = two, low = (o) => o === '+' || o === '−', wrap = (low(p) && !low(q)) || (right && (q === '−' || q === '÷') ), one = wrap ? `(${a} ${p} ${b})` : `${a} ${p} ${b}`;
  return right ? `${x} ${q} ${one} = ${s}` : `${one} ${q} ${y} = ${s}`;
}

/* ── 별 더미 ── 줄이 높을수록 만들기 어려운 큰 수 */
const twice = (l) => [...l, ...l], BIG = [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16], [13, 15, 17, 18, 19, 20, 21, 22, 24, 25, 27], [28, 30, 32, 35, 36, 40, 42, 48], [54, 56, 60, 70, 72]];
export const PACK = { add: [twice([1, 2, 3, 4, 5, 6, 7]), twice([8, 9, 10, 11, 12, 13]).slice(0, 11), twice([14, 15, 16, 17]), [18, 19, 20, 21, 22]], mul: BIG, all: BIG };
export const SIZE = { short: [7, 5, 4, 2], mid: [10, 8, 5, 3], long: [14, 11, 8, 5] }; // 줄마다 준비하는 별
const mix = (l, rnd) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function newMatch(n, ops = 'all', size = 'mid', rnd = Math.random) {
  const piles = PACK[ops].map((l, r) => mix(l, rnd).slice(0, SIZE[size][r])), g = { n, ops, piles, sky: ROWS.map((k) => Array(k).fill(null)), got: Array.from({ length: n }, () => []), round: 0, over: false }; fill(g); return g;
}
/** 빈자리에 별 채우기. 한 줄이라도 다 못 채우면 놀이가 끝나요. 새로 놓은 자리를 돌려줘요 */
export function fill(g) {
  const put = []; g.sky.forEach((row, r) => row.forEach((x, c) => { if (x !== null) return; const p = g.piles[r]; if (!p.length) { g.over = true; return; } const on = g.sky.flat(), k = Math.max(0, p.findIndex((v) => !on.includes(v))); row[c] = p.splice(k, 1)[0]; put.push([r, c]); })); return put;
}
/** 적어도 두 별은 딸 수 있게 굴려요 */
export function roll(g, rnd = Math.random) {
  let d, can; for (let k = 0; k < 400; k++) { d = FACES.map((f) => 1 + Math.floor(rnd() * f)); can = open(g, d); if (can.length >= 2) break; } g.round++; return { dice: d, can };
}
/** 이 주사위로 딸 수 있는 별 [{r, c, n, steps}] */
export function open(g, dice) { const m = solve(dice, OPS[g.ops]), l = []; g.sky.forEach((row, r) => row.forEach((n, c) => { if (n !== null && m.has(n)) l.push({ r, c, n, steps: m.get(n) }); })); return l; }
/** 별을 가져가요. 맞으면 점수, 틀리면 벌점 */
export function take(g, who, r, c, ok) { const n = g.sky[r][c]; if (n === null) return null; g.sky[r][c] = null; g.got[who].push({ n, pt: r + 1, ok }); return n; }
export const score = (g, who) => g.got[who].reduce((s, x) => s + (x.ok ? x.pt : -x.pt), 0);
export function ranking(g) { const l = g.got.map((x, who) => ({ who, score: score(g, who), ok: x.filter((y) => y.ok).length, no: x.filter((y) => !y.ok).length })).sort((a, b) => b.score - a.score); l.forEach((x, i) => { x.rank = i && l[i - 1].score === x.score ? l[i - 1].rank : i + 1; }); return l; }
