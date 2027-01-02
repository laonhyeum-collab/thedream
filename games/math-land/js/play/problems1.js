// 1학년(1학기) 문제 내기. 미션 하나에 다섯 문제: 쉬움 → 보통 → 보통 → 어려움 → 보통. 글은 짧게, 수는 50까지
// 시험은 tests/problems1.test.js
import { josa } from './problems4.js';
const H = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'], S = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'], TH = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'], TEN = ['', '열', '스물', '서른', '마흔', '쉰'];
export const sino = (n) => (n < 10 ? S[n] : (n >= 20 ? S[(n / 10) | 0] : '') + '십' + (n % 10 ? S[n % 10] : '')), pure = (n) => (n < 10 ? H[n] : TEN[(n / 10) | 0] + (n % 10 ? H[n % 10] : ''));

// ---------- 9까지의 수: 버스에 친구 태우기 ----------
const ride = (n, ask, sub, help) => ({ key: ask + sub + n, as: 'count', want: n, ask, sub, help: help || ['하나, 둘, 셋 … 소리 내어 세어 봐요', `${pure(n)}까지 세고 멈춰요`] });
const nth = (k, back) => ({ key: `${back}${k}`, as: 'nth', want: back ? 9 - k : k - 1, ask: `${back ? '뒤' : '앞'}에서 ${TH[k]}`, sub: '그 친구만 버스에 태워요', help: [back ? '줄의 맨 뒤부터 세어요' : '「앞」 깃발이 있는 쪽부터 세어요', `${back ? '뒤' : '앞'}에서 첫째, 둘째 … 차례로 짚어 봐요`] });
const show = (t, n) => t.pick([() => ride(n, `${n}명 태워요`, `${pure(n)}`), () => ride(n, '점의 수만큼 태워요', '●'.repeat(n)), () => ride(n, `「${S[n]}」만큼 태워요`, '숫자로는 몇일까요?')])();
const BUS = [
  (t, h) => show(t, t.int(h === 2 ? 4 : 1, 5)),
  (t, h) => (h === 2 && t.int(0, 1) ? ride(0, '0명 태워요', '아무도 없는 것이 0이에요', ['0은 아무것도 없다는 뜻이에요', '아무도 태우지 말고 출발해요']) : show(t, t.int(h === 0 ? 5 : 6, 9))),
  (t, h) => nth(t.int(h === 0 ? 1 : 2, h === 0 ? 3 : 8), h === 2),
  (t, h) => { const up = t.int(0, 1), n = t.int(up ? 2 : 3, up ? 8 : 9); return ride(up ? n + 1 : n - 1, `${n}보다 1만큼 더 ${up ? '큰' : '작은'} 수`, '그 수만큼 태워요', [up ? `${n} 바로 다음 수예요` : `${n} 바로 앞의 수예요`, up ? `${n}명에서 한 명 더 태워요` : `${n}명에서 한 명 내려요`]); },
  (t, h, i) => { if (i === 2) return nth(t.int(2, 5), 1); if (i === 3) { const a = t.int(2, 7); return ride(a + 1, `${josa(String(a), '과', '와')} ${a + 2} 사이의 수`, '그 수만큼 태워요', [`${a} 다음에 오는 수예요`, `${a}, □, ${a + 2}. 가운데 수를 찾아요`]); } let a, b; do { a = t.int(2, 9); b = t.int(2, 9); } while (Math.abs(a - b) < (h ? 1 : 2)); const big = t.int(0, 1); return ride(big ? Math.max(a, b) : Math.min(a, b), `${a}와 ${b} 가운데 더 ${big ? '큰' : '작은'} 수`, '그 수만큼 태워요', ['수를 차례로 세면 나중에 나오는 수가 더 커요', `${Math.min(a, b)}는 ${Math.max(a, b)}보다 작아요`]); },
];

// ---------- 여러 가지 모양: box 상자 · can 둥근기둥 · ball 공 ----------
export const KIND = { box: '상자', can: '둥근기둥', ball: '공' }; const KS = ['box', 'can', 'ball'];
const roll = (t, want, n, ask, sub, help) => { let list; do { list = Array.from({ length: n }, () => t.pick(KS)); } while (!list.some((k) => want.includes(k)) || !list.some((k) => !want.includes(k)) || list.filter((k) => want.includes(k)).length > 3); return { key: ask + list, as: 'pick', list: list.map((k, i) => ({ k, v: i })), want: list.map((k, i) => (want.includes(k) ? i : -1)).filter((i) => i >= 0), ask, sub, help }; };
const TELL = { box: [['뾰족한 부분이 있어요', '뾰족한 곳과 평평한 곳이 있는 것은 상자예요'], ['평평한 부분만 있어요', '어디를 만져도 평평한 것은 상자예요']], can: [['눕히면 굴러가고 세우면 서 있어요', '위와 아래가 동그랗고 평평한 기둥이에요'], ['평평한 곳도 있고 둥근 곳도 있어요', '둥근기둥이에요. 음료수 캔처럼 생겼어요']], ball: [['어느 쪽으로도 잘 굴러가요', '모든 곳이 둥근 것은 공이에요'], ['둥근 부분만 있어요', '평평한 곳이 하나도 없는 것은 공이에요']] };
const CAN = [[['box', 'can'], '위로 쌓을 수 있는 것을 모두', '평평한 부분이 있으면 쌓을 수 있어요', '상자와 둥근기둥은 쌓을 수 있어요'], [['ball', 'can'], '굴러가는 것을 모두', '둥근 부분이 있으면 굴러가요', '공과 둥근기둥은 굴러가요'], [['box'], '굴러가지 않는 것을 모두', '둥근 부분이 없는 것을 찾아요', '상자는 굴러가지 않아요'], [['ball'], '쌓을 수 없는 것을 모두', '평평한 부분이 없는 것을 찾아요', '공은 쌓으면 떨어져요']];
const robot = (t, h) => { const k = {}; do { for (const q of KS) k[q] = t.int(1, h === 2 ? 5 : h ? 4 : 3); } while (k.box + k.can + k.ball > (h === 0 ? 6 : 9)); const w = t.pick(KS), n = k[w], list = t.mix([...new Set([n, n + 1, n > 1 ? n - 1 : n + 2])]); return { key: `r${w}${Object.values(k)}`, as: 'count', body: t.mix(KS.flatMap((q) => Array(k[q]).fill(q))), w, want: n, list, ask: `${KIND[w]} 모양은 몇 개?`, sub: '눌러서 불을 켜며 세어 봐요', help: [`${KIND[w]} 모양만 세어요`, `${KIND[w]} 모양에 모두 불을 켜면 ${n}개예요`] }; };
const ROLL = [
  (t, h, i) => { const k = KS[(i + 2) % 3]; return roll(t, [k], h === 0 ? 3 : h === 1 ? 4 : 5, `${KIND[k]} 모양을 모두 골라요`, '', [`${KIND[k]}처럼 생긴 것을 찾아요`, TELL[k][0][1]]); },
  (t, h, i) => { const k = KS[(i * 2 + 1) % 3], w = t.pick(TELL[k]); return roll(t, [k], h === 0 ? 3 : 4, w[0], '이런 모양을 모두 골라요', ['손으로 만진다고 생각해 봐요', w[1]]); },
  (t, h) => { const [k, ask, a, b] = t.pick(CAN); return roll(t, k, h === 0 ? 4 : 5, ask, '알맞은 물건을 골라요', [a, b]); },
  (t, h) => robot(t, h),
  (t, h, i) => (i % 2 ? robot(t, 2) : ROLL[i ? 2 : 1](t, 1, i)),
];

// ---------- 덧셈과 뺄셈(9까지): 수레에 당근 담기 ----------
const load = (have, want, ask, sub, help, o = {}) => ({ key: ask + have, have, want, ask, sub, help, ...o });
const plus = (t, h) => { let a, b; do { a = t.int(1, h === 0 ? 4 : 7); b = t.int(1, h === 0 ? 3 : 6); } while (a + b > 9 || (h === 2 && a + b < 7)); return [a, b]; }, minus = (t, h) => { const a = t.int(h === 0 ? 3 : 5, h === 0 ? 5 : 9); return [a, t.int(1, a - 1)]; };
const CART = [
  (t, h) => { const [a, b] = plus(t, h); return load(0, a + b, `${josa(String(a), '과', '와')} ${josa(String(b), '을', '를')} 모으면?`, '모은 수만큼 수레에 담아요', ['두 접시의 당근을 이어서 세어요', `${a} 다음부터 ${b}개를 더 세면 ${a + b}예요`], { side: [a, b] }); },
  (t, h) => { const [a, b] = plus(t, h ? 1 : 0), n = a + b; return load(0, b, `${n}은 ${a}와 몇?`, `${n}개를 갈랐어요. 남은 쪽을 수레에 담아요`, [`${n}개 가운데 ${a}개는 접시에 있어요`, `${a}와 ${b}를 모으면 ${n}이에요`], { side: [a] }); },
  (t, h) => { const [a, b] = plus(t, h); return load(a, a + b, `${a} + ${b}`, `당근 ${a}개가 있어요. ${b}개 더 담아요`, [`지금 ${a}개예요. 몇 개를 더 담을까요?`, `${a} 다음부터 ${b}개를 더 세면 ${a + b}예요`]); },
  (t, h) => { const [a, b] = minus(t, h); return load(a, a - b, `${a} − ${b}`, `당근 ${a}개가 있어요. ${b}개를 꺼내요`, ['수레의 당근을 누르면 밖으로 나와요', `${b}개를 꺼내면 ${a - b}개가 남아요`]); },
  (t, h, i) => { if (i === 0) { const a = t.int(2, 9), p = t.int(0, 1); return load(a, a, p ? `${a} + 0` : `${a} − 0`, '0은 아무것도 없다는 뜻이에요', ['0을 더하거나 빼면 그대로예요', '그대로 출발해요']); } if (i === 1) { const a = t.int(2, 9); return load(a, 0, `${a} − ${a}`, `당근 ${a}개를 모두 꺼내요`, ['모두 꺼내면 몇 개가 남을까요?', '수레를 비우고 출발해요']); } if (i === 3) { const [a, b] = plus(t, 2); return load(0, b, `${a} + □ = ${a + b}`, '□에 들어갈 수만큼 담아요', [`${a}에서 몇을 더하면 ${josa(String(a + b), '이', '가')} 될까요?`, `${a} 다음부터 ${a + b}까지 세어 봐요. ${b}번 세어요`]); } const [a, b] = i === 2 ? plus(t, 1) : minus(t, 1); return i === 2 ? load(a, a + b, `${a}보다 ${b}만큼 더 큰 수`, '그 수만큼 담아요', [`${a}개에서 ${b}개를 더 담아요`, `모두 ${a + b}개예요`]) : load(a, a - b, `${a}보다 ${b}만큼 더 작은 수`, '그 수만큼 남겨요', [`${a}개에서 ${b}개를 꺼내요`, `${a - b}개가 남아요`]); },
];

// ---------- 비교하기: 셋 가운데 하나 고르기 ----------
const WAY = { long: ['긴', '짧은', '길이'], tall: ['높은', '낮은', '높이'], heavy: ['무거운', '가벼운', '무게'], wide: ['넓은', '좁은', '넓이'], full: ['많이 담기는', '적게 담기는', '크기'] };
const comp = (t, w, h, i) => { let v; do v = [t.int(2, 9), t.int(2, 9), t.int(2, 9)]; while (Math.min(Math.abs(v[0] - v[1]), Math.abs(v[1] - v[2]), Math.abs(v[0] - v[2])) < (h === 2 && w !== 'wide' ? 1 : 2)); const up = [1, 0, 1, t.int(0, 1), 0][i], o = [0, 1, 2].sort((a, b) => v[b] - v[a]), want = up ? o[0] : o[2]; const tip = { long: ['한쪽 끝을 맞추고 다른 쪽 끝을 봐요', '끝이 더 많이 나간 것이 더 길어요'], tall: ['바닥에서 꼭대기까지 봐요', '위로 더 올라간 것이 더 높아요'], heavy: ['시소는 무거운 쪽이 내려가요', '두 시소를 차례로 보고 견주어요'], wide: ['겹쳐 놓았다고 생각해 봐요', '남는 부분이 있는 것이 더 넓어요'], full: ['그릇이 클수록 많이 담겨요', '높이와 너비를 함께 봐요'] }[w]; return { key: w + up + v, w, v, want, up, ask: `가장 ${WAY[w][up ? 0 : 1]} 것`, sub: w === 'heavy' ? '시소를 보고 골라요' : '', shift: w === 'long' && h ? t.mix([0, 1, 2]) : [0, 0, 0], help: tip }; };
const COMP = [(t, h, i) => comp(t, 'long', h, i), (t, h, i) => comp(t, 'tall', h, i), (t, h, i) => comp(t, 'heavy', h, i), (t, h, i) => comp(t, 'wide', h, i), (t, h, i) => comp(t, ['full', 'full', 'heavy', 'full', 'long'][i], h, i)];

// ---------- 50까지의 수: 10개씩 한 줄, 낱개 ----------
const bead = (n, ask, sub, help, o = {}) => ({ key: ask + sub + (o.pile || ''), want: n, ask, sub, help: help || [`10개씩 ${(n / 10) | 0}줄이에요`, `10개씩 ${(n / 10) | 0}줄과 낱개 ${n % 10}개예요`], ...o });
const say = (t, n) => t.pick([() => bead(n, `${n}`, `구슬 ${n}개를 꿰어요`), () => bead(n, sino(n), '이 수만큼 꿰어요'), () => bead(n, pure(n), '이 수만큼 꿰어요')])();
const BEAD = [
  (t, h) => { if (h < 2) return say(t, h === 0 ? t.int(10, 13) : t.int(12, 19)); const k = t.int(5, 9); return bead(10 + k, `10과 ${k}`, '10개씩 한 줄과 낱개예요', ['10개는 한 줄로 꿰어요', `한 줄과 낱개 ${k}개, 모두 ${10 + k}개예요`]); },
  (t, h) => { const n = h === 0 ? t.pick([20, 30]) : t.int(h === 1 ? 14 : 26, h === 1 ? 28 : 38); return bead(n, '모두 몇 개일까요?', '구슬을 누르면 10개씩 묶여요', ['10개씩 묶어 세어 봐요', `10개씩 ${(n / 10) | 0}묶음과 낱개 ${n % 10}개예요`], { pile: n }); },
  (t, h) => say(t, h === 0 ? t.pick([20, 30, 40, 50]) : t.int(h === 1 ? 21 : 31, 49)),
  (t, h) => { const n = h === 2 ? t.pick([19, 20, 29, 30, 39, 40]) : t.int(12, 48), k = t.int(0, 2); return k === 0 ? bead(n, `${n - 1} 다음 수`, '바로 뒤에 오는 수예요', [`${n - 1}에서 하나 더해요`, `${n - 1} 다음은 ${n}이에요`]) : k === 1 ? bead(n, `${n + 1} 바로 앞의 수`, '하나 작은 수예요', [`${n + 1}에서 하나를 빼요`, `${n} 다음이 ${n + 1}이에요`]) : bead(n, `${n - 1}과 ${n + 1} 사이의 수`, '', [`${n - 1} 다음에 오는 수예요`, `${n - 1}, ${n}, ${n + 1} 차례예요`]); },
  (t, h, i) => { if (i === 3) { let a, b; do { a = t.int(1, 4); b = t.int(1, 4); } while (a === b); const up = t.int(0, 1), n = up ? Math.max(a, b) * 10 + Math.min(a, b) : Math.min(a, b) * 10 + Math.max(a, b); return bead(n, `${a}, ${b}로 만든 가장 ${up ? '큰' : '작은'} 수`, '두 수를 한 번씩 써요', [`10개씩 줄이 ${up ? '많을' : '적을'}수록 ${up ? '큰' : '작은'} 수예요`, `${n}이에요`]); } let a, b; do { a = t.int(11, 49); b = i % 2 ? (a - a % 10) + t.int(1, 9) : t.int(11, 49); } while (a === b || (!(i % 2) && ((a / 10) | 0) === ((b / 10) | 0))); const up = t.int(0, 1), n = up ? Math.max(a, b) : Math.min(a, b); return bead(n, `${a}와 ${b} 가운데 더 ${up ? '큰' : '작은'} 수`, '그 수만큼 꿰어요', [i % 2 ? '10개씩 줄이 같으니 낱개를 견주어요' : '10개씩 줄이 많은 쪽이 더 커요', `더 ${up ? '큰' : '작은'} 수는 ${n}이에요`]); },
];
export const MAKE1 = { bus: BUS, roll: ROLL, cart: CART, comp: COMP, bead: BEAD };
