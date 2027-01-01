// 초1-2 과일 가게의 계산만. 과일 꼬치: 1 더해서 10 만들기, 2 세 수 더하기(10이 되는 두 수 먼저), 3 10을 이용해 더하고 빼기
import { josa } from './words.js';
import { int, mix } from './tens.js';
export const FRUITS = ['사과', '귤', '배', '딸기'];
const near = (r, ans, hi = 19) => [ans, ...mix(r, [ans - 2, ans - 1, ans + 1, ans + 2].filter((n) => n > 0 && n <= hi)).slice(0, 2)].sort((a, b) => a - b), obj = (f) => f + (f === '귤' ? '을' : '를');
function make(L, r) {
  const [f, g, e] = mix(r, FRUITS);
  if (!L) { const a = int(r, 1, 9); return { mode: 'fill', f, g, a, b: 10 - a }; }
  if (L === 1) { const a = int(r, 1, 9), c = int(r, 1, 9); if (c === 10 - a || c === a) return make(L, r); const nums = mix(r, [a, 10 - a, c]); return { mode: 'three', fs: [f, g, e], nums, c, ans: 10 + c, cards: near(r, 10 + c) }; }
  if (r() < 0.5) { const a = int(r, 6, 9), b = int(r, 11 - a, 9), ans = a + b; return { mode: 'plus', f, g, a, b, ans, cards: near(r, ans) }; }
  const a = int(r, 11, 17), b = int(r, a - 9, 9), ans = a - b; if (b <= a - 10) return make(L, r); return { mode: 'minus', f, g, a, b, ans, cards: near(r, ans, 9) };
}
const same = (x, y) => x.mode === y.mode && (x.mode === 'fill' ? x.a === y.a : x.ans === y.ans);
export function order(_, L, r = Math.random, prev = null) { let o, k = 0; do o = make(L, r); while (prev && same(o, prev) && ++k < 30); return o; }
/** got: 10 만들기는 꼬치에 꽂힌 수, 나머지는 고른 수 */
export function check(_, o, got) {
  if (o.mode === 'fill') return got === 10 ? { ok: true, say: `${o.a} + ${o.b} = 10` } : { ok: false, say: `꼬치에 ${got}개 있어요. 빈칸이 없게 더 꽂아 주세요` };
  if (got === o.ans) return { ok: true, say: { three: () => `${o.nums.join(' + ')} = ${o.ans}`, plus: () => `${o.a} + ${o.b} = ${o.ans}`, minus: () => `${o.a} − ${o.b} = ${o.ans}` }[o.mode]() };
  return { ok: false, say: o.mode === 'minus' ? '꼬치에 남은 것과 접시에 있는 것을 이어서 세어 봐요' : '가득 찬 꼬치가 10이에요. 접시에 남은 것을 이어서 세어 봐요' };
}
export const answer = (_, o) => o.ans ?? 10;
export const line = (o, v) => ({ fill: () => `${o.a} + ${v ?? '□'} = 10`, three: () => `${o.nums.join(' + ')} = ${v ?? '□'}`, plus: () => `${o.a} + ${o.b} = ${v ?? '□'}`, minus: () => `${o.a} − ${o.b} = ${v ?? '□'}` }[o.mode]());
export const talk = (_, o) => ({
  fill: () => `꼬치 하나에 과일 <b>10개</b>를 꽂아요. ${obj(o.g)} 몇 개 더 꽂을까요?`, three: () => '접시 세 개의 과일은 <b>모두 몇 개</b>일까요?',
  plus: () => `${o.f} ${o.a}개에 ${o.g} ${o.b}개를 더하면 <b>모두 몇 개</b>일까요?`, minus: () => `과일 ${o.a}개 가운데 <b>${o.b}개를 먹으면</b> 몇 개 남을까요?`,
}[o.mode]());
export const tip = (_, o) => ({
  fill: () => `꼬치에 꽂힌 ${josa(o.a, '을', '를')} 세고, 10까지 이어서 세어 봐요.`, three: () => '더해서 10이 되는 두 접시를 먼저 찾아요. 1과 9, 2와 8, 3과 7, 4와 6, 5와 5예요.',
  plus: () => `꼬치에 ${o.a}개가 있어요. 10이 되게 먼저 채우고, 남은 것을 더해요.`, minus: () => `10개 꼬치에서 ${josa(o.b, '을', '를')} 먼저 빼고, 접시에 있는 ${josa(o.a - 10, '을', '를')} 더해요.`,
}[o.mode]());
