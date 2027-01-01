// 초1-1 과일 가게의 계산만. 4단원 과일 저울: 1 두 과일, 2 세 과일, 3 크기에 속지 않기, 4 말랑 시소(몇 마리면 똑바를까)
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), of = (r, l) => l[int(r, 0, l.length - 1)], mix = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** 무게 차례(실제로 들었을 때의 차례와 같아요) */
export const HEFT = { '큰 풍선': 1, '큰 비치볼': 3, 딸기: 4, 귤: 8, 사과: 14, 배: 22, 수박: 60 };
export const FRUITS = ['딸기', '귤', '사과', '배', '수박'], BIG = ['큰 풍선', '큰 비치볼'];
/** 말랑 시소의 무게. 놀이에서 정한 무게예요 */
export const PALS = { 병아리: 1, 쥐: 1, 토끼: 2, 돼지: 4, 양: 4, 호랑이: 6, 말: 8, 곰: 8, 소: 10 };
const SMALL = ['병아리', '쥐', '토끼'], LARGE = ['돼지', '양', '호랑이', '말', '곰', '소'];
export const MAXPAL = 9, UNIT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
const bat = (w) => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 > 0, j = (w, a, b) => w + (bat(w) ? a : b); export const is = (w) => j(w, '은', '는'), sub = (w) => j(w, '이', '가'), and = (w) => j(w, '과', '와'), obj = (w) => j(w, '을', '를');
/** 시소가 기우는 각(왼쪽이 무거우면 +). 차이가 작아도 눈에 보이게 */
export const lean = (l, r, full = 20) => (l === r ? 0 : Math.sign(l - r) * (0.07 + 0.125 * Math.min(1, Math.abs(l - r) / full)));
const pickOf = (items, ask) => items.reduce((a, b) => ((ask === 'heavy') === HEFT[b] > HEFT[a] ? b : a));
function make(L, r) {
  if (L === 3) { let big, small, n; do { big = of(r, LARGE); small = of(r, SMALL); n = PALS[big] / PALS[small]; } while (n > MAXPAL - 1 || n < 2); return { mode: 'ride', big, small, n }; }
  const ask = r() < 0.55 ? 'heavy' : 'light', items = L === 2 ? (r() < 0.72 ? mix(r, [of(r, BIG), of(r, FRUITS.slice(0, 4))]) : mix(r, ['수박', of(r, FRUITS.slice(0, 4))])) : mix(r, FRUITS).slice(0, L + 2);
  return { mode: ['two', 'three', 'size'][L], items, ask, ans: items.indexOf(pickOf(items, ask)) };
}
const key = (o) => (o.mode === 'ride' ? o.big + o.small : [...o.items].sort().join());
/** 앞 손님과 같은 주문은 피해요 */
export function order(_, L, r = Math.random, prev = null) { let o, k = 0; do o = make(L, r); while (prev && key(o) === key(prev) && ++k < 30); return o; }
const word = (o) => (o.mode === 'three' ? '가장' : '더') + (o.ask === 'heavy' ? ' 무거' : ' 가벼');
/** got: 고른 것의 차례. 말랑 시소는 태운 마릿수 */
export function check(_, o, got) {
  if (o.mode === 'ride') {
    if (got === o.n) return { ok: true, say: `${o.big} 한 마리는 ${o.small} ${UNIT[o.n]} 마리와 무게가 같아요!` };
    return { ok: false, say: got < o.n ? `아직 ${o.big} 쪽이 내려가 있어요. ${obj(o.small)} 더 태워 주세요` : `${o.small} 쪽이 내려갔어요. ${obj(o.small)} 내려 주세요` };
  }
  const w = word(o), a = o.items[o.ans]; if (got === o.ans) { const other = o.items[1 - o.ans]; return { ok: true, say: o.mode === 'three' ? `${sub(a)} ${w}워요!` : `${sub(a)} ${other}보다 ${w}워요!` }; }
  const way = o.ask === 'heavy' ? '무거운 쪽은 아래로 내려가요' : '가벼운 쪽은 위로 올라가요'; return { ok: false, say: o.mode === 'size' ? `${way}. 시소에서는 ${sub(a)} ${w}워요` : `${way}. 시소를 다시 봐요` };
}
export const answer = (_, o) => (o.mode === 'ride' ? o.n : o.ans);
export const talk = (_, o) => (o.mode === 'ride' ? `${o.big} 한 마리는 <b>${o.small} 몇 마리</b>와 무게가 같을까요?` : o.mode === 'three' ? `과일 세 개 가운데 <b>${word(o)}운 것</b>은 무엇일까요?` : `${and(o.items[0])} ${o.items[1]} 가운데 <b>${word(o)}운 것</b>은 무엇일까요?`);
export const tip = (_, o) => ({
  two: () => '두 과일을 모두 올려요. 무거운 쪽은 내려가고, 가벼운 쪽은 올라가요.',
  three: () => `두 개를 먼저 올려 봐요. ${o.ask === 'heavy' ? '내려간' : '올라간'} 과일은 그대로 두고, 나머지를 다른 과일과 바꿔 봐요.`,
  size: () => '크다고 꼭 무거운 것은 아니에요. 손으로 들면 어느 쪽이 더 힘들지 떠올려 봐요.',
  ride: () => `${obj(o.small)} 한 마리 태울 때마다 널빤지를 봐요. 어느 쪽도 내려가지 않으면 무게가 같아요.`,
}[o.mode]());
