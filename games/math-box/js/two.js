// 초1-1 과일 가게의 계산만. 3단원 두 바구니: 1 모으기와 가르기, 2 덧셈(모두 몇 개), 3 뺄셈(남은 수, 더 많은 수). 모두 9까지
import { FRUITS, COUNT, UNIT } from './fruit.js';
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), mix = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const MAX = 9, SIDE = ['빨간 바구니', '초록 바구니'];
// 수 뒤에 붙는 말: 삼과/사와, 삼은/사는, 삼이/사가, 삼으로/사로
const BAT = [1, 1, 0, 1, 0, 0, 1, 1, 1, 0], RO = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0], and = (n) => `${n}${BAT[n] ? '과' : '와'}`, is = (n) => `${n}${BAT[n] ? '은' : '는'}`, sub = (n) => `${n}${BAT[n] ? '이' : '가'}`, to = (n) => `${n}${RO[n] ? '으로' : '로'}`;
const top = (f) => f + (f === '귤' ? '은' : '는'), obj = (f) => f + (f === '귤' ? '을' : '를'), with_ = (f) => f + (f === '귤' ? '과' : '와');
/** 답과 가까운 수 셋을 작은 것부터 */
function cards(r, ans) { const near = [ans - 2, ans - 1, ans + 1, ans + 2].filter((n) => n >= 0 && n <= MAX); return [ans, ...mix(r, near).slice(0, 2)].sort((a, b) => a - b); }
function make(L, r) {
  const [f, g] = mix(r, FRUITS);
  if (!L) {
    const mode = ['split', 'join', 'free'][int(r, 0, 2)];
    if (mode === 'free') return { mode, f, n: int(r, 3, 7) };
    const n = int(r, 4, MAX), a = int(r, 1, n - 1); return { mode, f, n, a };
  }
  if (L === 1) { const a = int(r, 1, 8), b = r() < 0.08 ? 0 : int(r, 1, MAX - a), ans = a + b; return { mode: 'add', f, g, a, b, ans, cards: cards(r, ans) }; }
  if (r() < 0.6) { const a = int(r, 3, MAX), b = r() < 0.08 ? a : int(r, 1, a - 1), ans = a - b; return { mode: 'take', f, a, b, ans, cards: cards(r, ans) }; }
  const a = int(r, 3, MAX), b = int(r, 1, a - 1), ans = a - b; return { mode: 'more', f, g, a, b, ans, cards: cards(r, ans) };
}
const same = (a, b) => a.mode === b.mode && (a.n === b.n || a.mode === 'free') && a.a === b.a && a.b === b.b;
/** 앞 손님과 같은 주문은 피해요 */
export function order(_, L, r = Math.random, prev = null) { let o, k = 0; do o = make(L, r); while (prev && (same(o, prev) || (o.ans !== undefined && o.ans === prev.ans)) && ++k < 30); return o; }
/** got: 모으기와 가르기는 [빨강, 초록] 개수, 덧셈과 뺄셈은 고른 수 */
export function check(_, o, got) {
  if (o.mode === 'free') { const [a, b] = got; if (!a || !b) return { ok: false, say: '한 바구니가 비었어요. 두 바구니에 모두 담아 주세요' }; return { ok: true, say: `${is(o.n)} ${and(a)} ${to(b)} 가를 수 있어요` }; }
  if (o.mode === 'split') { const [a, b] = got, d = Math.abs(a - o.a); if (d) return { ok: false, side: 0, say: `빨간 바구니에 ${UNIT[a] ? `${UNIT[a]} 개` : '하나도 없어요. ' + UNIT[d] + ' 개를 담아 주세요'}${UNIT[a] ? ` 있어요. ${COUNT[d]} ${a < o.a ? '더 담아 주세요' : '옮겨 주세요'}` : ''}` }; return { ok: true, say: `${is(o.n)} ${and(a)} ${to(b)} 가를 수 있어요` }; }
  if (o.mode === 'join') { const n = o.a + got[1], d = Math.abs(n - o.n); if (d) return { ok: false, say: `모으면 ${UNIT[n]} 개예요. ${COUNT[d]} ${n < o.n ? '더 담아 주세요' : '많아요. 덜어 주세요'}` }; return { ok: true, say: `${and(o.a)} ${BAT[got[1]] ? got[1] + '을' : got[1] + '를'} 모으면 ${sub(o.n)} 돼요` }; }
  if (o.mode === 'add') return got === o.ans ? { ok: true, say: `${o.a} + ${o.b} = ${o.ans}, 모두 ${UNIT[o.ans]} 개!` } : { ok: false, say: `두 바구니를 이어서 세면 ${UNIT[o.ans]} 개예요` };
  if (got === o.ans) return { ok: true, say: o.mode === 'take' ? `${o.a} − ${o.b} = ${o.ans}, ${o.ans ? `${UNIT[o.ans]} 개 남았어요` : '하나도 안 남았어요'}` : `${o.a} − ${o.b} = ${o.ans}, ${UNIT[o.ans]} 개 더 많아요` };
  return { ok: false, say: o.mode === 'take' ? (o.ans ? `남은 것을 세면 ${UNIT[o.ans]} 개예요` : '모두 팔아서 하나도 안 남았어요') : `짝이 없는 것을 세면 ${UNIT[o.ans]} 개예요` };
}
export const answer = (_, o) => ({ split: () => [o.a, o.n - o.a], join: () => [o.a, o.n - o.a], free: () => [1, o.n - 1] }[o.mode]?.() ?? o.ans);
/** 판에 크게 보이는 식 */
export const line = (o, v) => (o.cards ? `${o.a} ${o.mode === 'add' ? '+' : '−'} ${o.b} = ${v ?? '□'}` : '');
export const talk = (_, o) => ({
  split: () => `${o.f} ${o.n}개를 두 바구니에 나눠 담아요. <b>${SIDE[0]}에 ${o.a}개</b>, 나머지는 모두 <b>${SIDE[1]}</b>에!`,
  join: () => `두 바구니를 모으면 <b>${o.n}개</b>가 되게 <b>${SIDE[1]}</b>를 채워 주세요!`,
  free: () => `${o.f} ${o.n}개를 두 바구니에 <b>마음대로 나눠</b> 담아 주세요!`,
  add: () => (o.b ? `${o.f} ${o.a}개, ${o.g} ${o.b}개예요. <b>모두 몇 개</b>예요?` : `${SIDE[0]}에 ${o.f} ${o.a}개, ${SIDE[1]}는 비었어요. <b>모두 몇 개</b>예요?`),
  take: () => `${o.f} ${o.a}개 가운데 ${o.b}개를 살게요. <b>몇 개 남아요</b>?`,
  more: () => `${top(o.f)} ${obj(o.g).slice(0, -1)}보다 <b>몇 개 더 많아요</b>?`,
}[o.mode]());
export const tip = (_, o) => ({
  split: () => `${SIDE[0]}를 ${COUNT.slice(1, o.a + 1).join(', ')} 세며 채워요. 남은 것은 ${SIDE[1]}에 담아요.`,
  join: () => `${o.a} 다음부터 이어서 세어요. ${COUNT.slice(o.a + 1, o.n + 1).join(', ')}!`,
  free: () => '몇 개씩이어도 괜찮아요. 두 바구니에 하나는 꼭 담아요.',
  add: () => (o.b ? `${o.a} 다음부터 이어서 세어요. ${COUNT.slice(o.a + 1, o.ans + 1).join(', ')}!` : '0을 더하면 수가 그대로예요.'),
  take: () => (o.ans ? `${o.a}개에서 ${o.b}개를 손가락으로 가리고 남은 것만 세어요.` : '있는 것을 모두 덜어 내면 0이에요.'),
  more: () => `${with_(o.f)} ${obj(o.g)} 하나씩 짝지어요. 짝이 없는 ${obj(o.f)} 세면 돼요.`,
}[o.mode]());
