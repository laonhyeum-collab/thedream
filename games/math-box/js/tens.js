// 초1 과일 가게의 계산만. 10개씩 묶음과 낱개 — 「10개씩 상자」(50까지의 수)와 「배달 수레」(받아올림 없는 두 자리 수 덧셈과 뺄셈)
import { josa } from './words.js';
export const FRUITS = ['사과', '귤', '배'], MAXBOX = 5;
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), of = (r, l) => l[int(r, 0, l.length - 1)], mix = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** 26 → 「10개씩 2상자와 낱개 6개」 */
export const say = (n) => [n >= 10 && `10개씩 ${Math.floor(n / 10)}상자`, (n % 10 || !n) && `낱개 ${n % 10}개`].filter(Boolean).join('와 ');
/** 답과 헷갈리기 쉬운 수 셋을 작은 것부터 */
export function near(r, ans, lo, hi) { const t = Math.floor(ans / 10), o = ans % 10, L = [...new Set([o * 10 + t, ans + 10, ans - 10, ans + 1, ans - 1])].filter((n) => n !== ans && n >= lo && n <= hi); return [ans, ...mix(r, L).slice(0, 2)].sort((a, b) => a - b); }
const again = (make, same) => (_, L, r = Math.random, prev = null) => { let o, k = 0; do o = make(L, r); while (prev && same(o, prev) && ++k < 40); return o; };

/* ── 10개씩 상자 ── */
function makePack(L, r) {
  const f = of(r, FRUITS);
  if (!L) { const n = int(r, 1, 2) * 10 + int(r, 1, 9); return { mode: 'bundle', f, n, ans: n, cards: near(r, n, 10, 50) }; }
  if (L === 1) return { mode: 'make', f, n: r() < 0.12 ? 50 : int(r, 2, 4) * 10 + int(r, 0, 9) };
  if (r() < 0.5) { const a = int(r, 11, 46), hole = int(r, 1, 2), ans = a + hole; return { mode: 'gap', f, row: [0, 1, 2, 3].map((i) => a + i), hole, ans, cards: near(r, ans, 10, 50) }; }
  let t, u; do { t = int(r, 1, 4); u = int(r, 1, 4); } while (t === u); const row = [t * 10 + u, u * 10 + t, int(r, 11, 49)], ask = r() < 0.5 ? 'big' : 'small'; if (new Set(row).size < 3) return makePack(L, r);
  const m = mix(r, row); return { mode: 'most', f, row: m, ask, ans: Math[ask === 'big' ? 'max' : 'min'](...m), cards: m };
}
export const packOrder = again(makePack, (a, b) => a.mode !== 'bundle' && a.mode === b.mode && a.mode !== 'make' || (a.n || a.ans) === (b.n || b.ans));
export function packCheck(_, o, got) {
  if (o.mode === 'make') { if (got === o.n) return { ok: true, say: `${say(o.n)}, 모두 ${o.n}개!` }; return { ok: false, say: `지금은 ${say(got)}예요. ${got < o.n ? '더 담아 주세요' : '너무 많아요. 덜어 주세요'}` }; }
  if (o.mode === 'bundle') return got === o.ans ? { ok: true, say: `${say(o.n)}는 ${o.n}!` } : { ok: false, say: `상자는 ${Math.floor(o.n / 10)}개예요. 낱개를 다시 세어 봐요` };
  if (o.mode === 'gap') return got === o.ans ? { ok: true, say: `${o.ans - 1} 다음 수는 ${o.ans}!` } : { ok: false, say: `${o.ans - 1}보다 1만큼 더 큰 수를 찾아요` };
  return got === o.ans ? { ok: true, say: `${josa(o.ans, '이', '가')} 가장 ${o.ask === 'big' ? '커요' : '작아요'}!` } : { ok: false, say: `10개씩 상자가 가장 ${o.ask === 'big' ? '많은' : '적은'} 수를 먼저 찾아요` };
}
export const packTalk = (_, o) => ({
  bundle: () => `흩어진 ${josaw(o.f, '을', '를')} <b>10개씩 상자에</b> 담아요. 모두 <b>몇 개</b>일까요?`, make: () => `${o.f} <b>${o.n}개</b> 주세요!`,
  gap: () => '상자 번호를 차례로 붙였어요. <b>빈 곳</b>에 들어갈 수는 무엇일까요?', most: () => `세 친구가 ${josaw(o.f, '을', '를')} 모았어요. <b>가장 ${o.ask === 'big' ? '큰' : '작은'} 수</b>는 무엇일까요?`,
}[o.mode]());
export const packTip = (_, o) => ({
  bundle: () => '10개씩 상자를 먼저 10, 20 세고, 남은 낱개를 이어서 세어요.', make: () => '앞의 숫자는 10개씩 상자의 수, 뒤의 숫자는 낱개의 수예요. 낱개 10개가 모이면 한 상자가 돼요.',
  gap: () => '앞에서부터 차례로 읽어 봐요. 1씩 커져요.', most: () => '앞의 숫자(10개씩 상자)를 먼저 견줘요. 같으면 뒤의 숫자(낱개)를 견줘요.',
}[o.mode]());
const josaw = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);

/* ── 배달 수레: 낱개는 9를 넘지 않고, 모자라지도 않아요 ── */
function makeCart(L, r) {
  const f = of(r, FRUITS);
  if (!L) {
    const k = int(r, 0, 2); let a, b; if (!k) { a = int(r, 1, 4) * 10; b = int(r, 1, 4) * 10; } else { const u = int(r, 1, 5), v = int(r, 1, Math.min(4, 9 - u)); a = int(r, 1, 5) * 10 + u; b = (k === 1 ? 0 : int(r, 1, 3) * 10) + v; }
    return { mode: 'add', f, a, b, ans: a + b, cards: near(r, a + b, 10, 99) };
  }
  if (L === 1) { const k = int(r, 0, 2), t = int(r, 2, 6), u = k ? int(r, 1, 9) : 0, a = t * 10 + u, b = (k === 1 ? 0 : int(r, 1, Math.min(4, t - 1)) * 10) + (k ? int(r, 1, Math.min(4, u)) : 0); return { mode: 'take', f, a, b, ans: a - b, cards: near(r, a - b, 1, 99) }; }
  const t = int(r, 1, 4), u = int(r, 0, 5), bt = int(r, 0, 3), bu = int(r, bt ? 0 : 1, 4), a = t * 10 + u, b = bt * 10 + bu; return { mode: 'goal', f, a, b, n: a + b };
}
export const cartOrder = again(makeCart, (a, b) => a.a + a.b === b.a + b.b || a.a === b.a);
/** got: 덧셈과 뺄셈은 고른 수, 목표 맞추기는 수레에 실린 수 */
export function cartCheck(_, o, got) {
  if (o.mode === 'goal') return got === o.n ? { ok: true, say: `${o.a} + ${o.b} = ${o.n}, 모두 ${o.n}개!` } : { ok: false, say: `지금은 ${say(got)}예요. ${got < o.n ? '더 실어 주세요' : '너무 많아요. 덜어 주세요'}` };
  if (got === o.ans) return { ok: true, say: `${o.a} ${o.mode === 'add' ? '+' : '−'} ${o.b} = ${o.ans}` };
  return { ok: false, say: Math.floor(got / 10) === Math.floor(o.ans / 10) ? '낱개의 수를 다시 세어 봐요' : got % 10 === o.ans % 10 ? '10개씩 상자의 수를 다시 세어 봐요' : '상자는 상자끼리, 낱개는 낱개끼리 세어 봐요' };
}
export const cartTalk = (_, o) => ({ add: () => `수레에 ${o.f} ${o.a}개가 있어요. <b>${o.b}개를 더</b> 실으면 모두 몇 개일까요?`, take: () => `수레에 ${o.f} ${o.a}개가 있어요. <b>${o.b}개를 내리면</b> 몇 개 남을까요?`, goal: () => `지금 ${o.f} ${o.a}개가 있어요. <b>모두 ${o.n}개</b>가 되게 더 실어 주세요!` }[o.mode]());
export const cartTip = (_, o) => ({ add: () => `${josa(o.b, '은', '는')} ${say(o.b)}예요. 상자는 상자끼리, 낱개는 낱개끼리 더해요.`, take: () => `${josa(o.b, '은', '는')} ${say(o.b)}예요. 상자는 상자끼리, 낱개는 낱개끼리 빼요.`, goal: () => `${josa(o.n, '은', '는')} ${say(o.n)}예요. 상자부터 맞추고 낱개를 맞춰요.` }[o.mode]());
export const line = (o, v) => `${o.a} ${o.mode === 'take' ? '−' : '+'} ${o.b} = ${v ?? '□'}`;
export const answer = (_, o) => o.ans ?? o.n;
