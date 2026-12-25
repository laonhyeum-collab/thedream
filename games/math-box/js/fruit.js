// 초1-1 과일 가게의 계산만. 1단원 과일 담기: 1 다섯까지, 2 아홉까지, 3 하나 더 · 하나 적게
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), mix = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const FRUITS = ['사과', '귤', '배', '복숭아'], FULL = 10;
/** 하나, 둘, 셋… 과 한 개, 두 개, 세 개… */
export const COUNT = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
export const UNIT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const obj = (f) => f + (f === '귤' ? '을' : '를'), top = (f) => f + (f === '귤' ? '이' : '가');
function make(L, r) {
  const crates = mix(r, FRUITS).slice(0, 3), want = crates[int(r, 0, 2)], word = r() < 0.5;
  if (L < 2) return { crates, want, n: L ? int(r, 5, 9) : int(r, 1, 5), word };
  const d = r() < 0.6 ? 1 : -1, base = d > 0 ? int(r, 1, 8) : int(r, 2, 9); return { crates, want, n: base + d, base, d };
}
/** 앞 손님과 같은 수는 피해요 */
export function order(_, L, r = Math.random, prev = null) { let o, k = 0; do o = make(L, r); while (prev && o.n === prev.n && ++k < 20); return o; }
/** got: 담은 과일 이름들 */
export function check(_, o, got) {
  const other = got.filter((f) => f !== o.want), k = got.length, d = Math.abs(k - o.n);
  if (other.length) return { ok: false, other: true, say: `${top(other[0])} 들어 있어요. ${o.want}만 담아 주세요` };
  if (d) return { ok: false, say: `모두 ${UNIT[k]} 개예요. ${COUNT[d]} ${k < o.n ? '더 담아 주세요' : '많아요. 덜어 주세요'}` };
  return { ok: true, say: o.d ? `${o.base}보다 1만큼 더 ${o.d > 0 ? '큰' : '작은'} 수는 ${o.n}!` : `${o.want} ${UNIT[k]} 개! 딱 맞아요` };
}
export const answer = (_, o) => Array(o.n).fill(o.want);
export const talk = (_, o) => (o.d ? `앞 손님은 ${obj(o.want)} <b>${o.base}개</b> 샀어요. 나는 <b>하나 ${o.d > 0 ? '더 많이' : '더 적게'}</b> 주세요!` : `${o.want} <b>${o.word ? `${UNIT[o.n]} 개` : `${o.n}개`}</b> 주세요!`);
export const tip = (_, o) => (o.d ? `수를 차례로 세어 봐요. ${o.base} 바로 ${o.d > 0 ? '뒤' : '앞'}의 수예요.` : o.n < 5 ? `하나씩 담으며 세어요. ${COUNT.slice(1, o.n + 1).join(', ')}!` : `윗줄이 꽉 차면 다섯이에요.${o.n > 5 ? ` 아랫줄에 ${COUNT[o.n - 5]} 더!` : ''}`);
