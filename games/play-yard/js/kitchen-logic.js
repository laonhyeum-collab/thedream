// 냠냠 주문 키친 — 계산(화면 없이 시험할 수 있는 부분)
// 주문 하나 = { title, cust, say, lines:[{ text, from, to }], stack:[재료 id…](아래에서 위로), ordered, money? }
import { shuffle } from './logic.js';

const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

// 🍔 버거 가게 재료. cook: 철판에 구워야 해요(굽는 시간 ms)
export const ING = {
  bunB: { name: '아래 빵' },
  patty: { name: '패티', cook: 4200 },
  bacon: { name: '베이컨', cook: 3200 },
  egg: { name: '달걀', cook: 3600 },
  cheese: { name: '치즈' },
  lettuce: { name: '양상추' },
  tomato: { name: '토마토' },
  onion: { name: '양파' },
  pickle: { name: '피클' },
  ketchup: { name: '케첩' },
  hot: { name: '핫소스' },
  bunT: { name: '위 빵' },
};
const BURGER_ING = ING;
export const BUTTONS = ['bunB', 'patty', 'cheese', 'lettuce', 'tomato', 'onion', 'pickle', 'bacon', 'egg', 'ketchup', 'hot', 'bunT'];
export const BURN = 4500;   // 다 익고 나서 이만큼 더 두면 타요(ms)
const VEG = ['lettuce', 'tomato', 'onion', 'pickle'];
const SOFT = ['cheese', 'lettuce', 'tomato', 'onion', 'pickle'];
const FACES = ['🧒', '👧', '👦', '👩', '👨', '👵', '👴', '🧑'];
const NAMES = { patty: '불고기', cheese: '치즈', lettuce: '양상추', tomato: '토마토', onion: '양파', pickle: '피클', bacon: '베이컨', egg: '에그' };

// 코딩 키친 1~9단계: 순서(1~3) · 반복(4~6) · 조건(7~9)
export const KGROUPS = [
  { name: '순서', from: 1, to: 3, hint: '주문서 번호 순서대로, 아래 빵부터 쌓아요' },
  { name: '반복', from: 4, to: 6, hint: '「× 2」는 같은 재료를 두 번 쌓으라는 뜻이에요' },
  { name: '조건', from: 7, to: 9, hint: '「~이면」 줄은 손님 말을 듣고 골라요' },
];
export const KLEVELS = 9;
export const kGroup = (lv) => KGROUPS.find((g) => lv + 1 >= g.from && lv + 1 <= g.to);

// 줄 만들기 도우미: 줄마다 쌓을 재료를 적고, 주문 전체 stack을 이어 붙여요
function build(lines) {
  const stack = []; const out = [];
  for (const l of lines) { out.push({ text: l.text, from: stack.length, to: stack.length + l.ids.length }); stack.push(...l.ids); }
  return { lines: out, stack };
}
const one = (id) => ({ text: ING[id].name + (ING[id].cook ? ' (굽기)' : ''), ids: [id] });
const times = (id, n) => ({ text: `${ING[id].name}${ING[id].cook ? ' (굽기)' : ''} × ${n}`, ids: Array(n).fill(id) });

export function codeOrder(lv, r = Math.random) {
  const L = [one('bunB')]; let say = '', title = '';
  const soft = shuffle(SOFT, r);
  if (lv === 0) { const x = pick(r, ['patty', 'cheese', 'lettuce', 'tomato']); L.push(one(x)); title = NAMES[x]; }
  else if (lv === 1) { L.push(one('patty'), one(soft[0])); title = NAMES[soft[0]]; }
  else if (lv === 2) { const mid = shuffle(['patty', soft[0], soft[1]], r); L.push(...mid.map(one)); title = NAMES[soft[0]]; }
  else if (lv === 3) { L.push(one('patty'), times(soft[0], 2)); title = '더블 ' + NAMES[soft[0]]; }
  else if (lv === 4) { L.push(times(soft[0], 2), one('patty'), times(soft[1], pick(r, [2, 3]))); title = '듬뿍 ' + NAMES[soft[1]]; }
  else if (lv === 5) {
    const y = pick(r, ['cheese', 'bacon', 'lettuce']);
    L.push({ text: `( 패티 (굽기) → ${ING[y].name}${ING[y].cook ? ' (굽기)' : ''} ) × 2`, ids: ['patty', y, 'patty', y] }, one(soft.find((s) => s !== y)));
    title = '2층 ' + NAMES[y];
  } else if (lv === 6) {
    const spicy = r() < 0.5; say = spicy ? pick(r, ['매운 거 좋아요!', '맵게 해 주세요!']) : pick(r, ['안 매운 걸로 주세요', '매운 건 못 먹어요']);
    L.push(one('patty'), { text: '매운맛이면 → 핫소스, 아니면 → 케첩', ids: [spicy ? 'hot' : 'ketchup'] }, one(soft[0])); title = spicy ? '매운' : '케첩';
  } else if (lv === 7) {
    const veg = r() < 0.5; say = veg ? pick(r, ['채소 좋아해요!', '채소 많이 주세요']) : pick(r, ['채소는 싫어요', '채소 빼 주세요']);
    L.push(one('patty'), { text: '채소를 좋아하면 → 양상추, 토마토 / 아니면 → 치즈 × 2', ids: veg ? ['lettuce', 'tomato'] : ['cheese', 'cheese'] }); title = veg ? '채소' : '더블 치즈';
  } else {
    const hungry = r() < 0.5, spicy = r() < 0.5;
    say = `${hungry ? '아주 배고파요!' : '조금만 배고파요.'} ${spicy ? '매운 거 좋아요!' : '안 맵게 해 주세요.'}`;
    L.push({ text: '아주 배고프면 → 패티 (굽기) × 2, 아니면 → 패티 (굽기)', ids: hungry ? ['patty', 'patty'] : ['patty'] },
      { text: '매운맛이면 → 핫소스, 아니면 → 케첩', ids: [spicy ? 'hot' : 'ketchup'] }, one(soft[0]));
    title = hungry ? '든든' : '한입';
  }
  L.push(one('bunT'));
  return { title: title + ' 버거', cust: pick(r, FACES), say, ordered: true, ...build(L) };
}

// 수학 키친 1~2학년: 10 안의 덧셈·뺄셈 + 거스름돈(1000원 단위)
export function mathOrder(band, r = Math.random) {
  const L = [one('bunB'), one('patty')]; let say;
  const [x, y] = shuffle(['cheese', 'tomato', 'lettuce', 'pickle', 'onion'], r);
  const kind = pick(r, ['add', 'sub', 'more']);
  if (kind === 'add') {
    const a = int(r, 1, 4), b = int(r, 1, 6 - a); say = `${ING[x].name} ${a}장이랑 ${b}장 더 주세요`;
    L.push({ text: `${ING[x].name} ${a} + ${b} 장`, ids: Array(a + b).fill(x), math: { a, b, op: '+' } });
  } else if (kind === 'sub') {
    const a = int(r, 4, 7), b = int(r, 1, a - 1 > 4 ? 4 : a - 1); say = `${ING[x].name} ${a}장 중에 ${b}장은 빼 주세요`;
    L.push({ text: `${ING[x].name} ${a} − ${b} 장`, ids: Array(a - b).fill(x), math: { a, b, op: '−' } });
  } else {
    const a = int(r, 1, 2), b = int(r, 1, 2); say = `${ING[x].name} ${a}장, ${ING[y].name}는 ${ING[x].name}보다 ${b}장 더요`;
    L.push({ text: `${ING[x].name} ${a} 장`, ids: Array(a).fill(x) }, { text: `${ING[y].name} ${a} + ${b} 장`, ids: Array(a + b).fill(y), math: { a, b, op: '+' } });
  }
  L.push(one('bunT'));
  const o = { title: '계산 버거', cust: pick(r, FACES), say, ordered: false, ...build(L) };
  o.lines.forEach((l, i) => { if (L[i].math) l.math = L[i].math; });
  if (r() < 0.5) {   // 거스름돈 문제
    const price = int(r, 2, 4) * 1000, paid = pick(r, [5000, 10000].filter((p) => p > price)), ans = paid - price;
    const opts = [ans, ans + 1000, ans > 1000 ? ans - 1000 : ans + 2000];
    o.money = { price, paid, ans, opts: shuffle(opts, r) };
  }
  return o;
}

// 몇 줄까지 맞게 쌓았는지(주문서 ✓ 표시). 순서 주문은 앞에서부터 같아야 해요
export function doneLines(o, plate) {
  if (o.ordered) {
    let k = 0; while (k < plate.length && k < o.stack.length && plate[k] === o.stack[k]) k++;
    return o.lines.map((l) => k >= l.to);
  }
  const cnt = count(plate.slice(1));
  return o.lines.map((l, i) => {
    if (i === 0) return plate[0] === o.stack[0];
    if (i === o.lines.length - 1) return plate.length > 1 && plate[plate.length - 1] === o.stack.at(-1);
    const id = o.stack[l.from]; return (cnt[id] || 0) >= l.to - l.from && l.to > l.from;
  });
}
const count = (a) => a.reduce((m, id) => ((m[id] = (m[id] || 0) + 1), m), {});

// 받침(은/는 · 이/가 · 을/를 · 으로/로)
export const jo = (w, pair) => { const c = w.charCodeAt(w.length - 1) - 0xAC00, has = c >= 0 && c <= 11171 && c % 28 !== 0;
  return w + (pair === '으로' ? (has && c % 28 !== 8 ? '으로' : '로') : has ? pair[0] : pair[1]); };

// 내보낼 때 확인: { ok, msg } · ing: 가게 재료표(버거 가게 ING · 카페 CAFE_ING)
export function judge(o, plate, ING = BURGER_ING) {
  if (!plate.length) return { ok: false, msg: '접시가 비었어요. 재료를 쌓아요' };
  if (o.ordered) {
    for (let k = 0; k < Math.max(plate.length, o.stack.length); k++) {
      if (plate[k] === o.stack[k]) continue;
      if (k >= plate.length) return { ok: false, msg: `아직 덜 쌓았어요. ${k + 1}번째에 ${jo(ING[o.stack[k]].name, '이가')} 와야 해요` };
      if (k >= o.stack.length) return { ok: false, msg: `너무 많이 쌓았어요. ${jo(ING[plate[k]].name, '은는')} 주문서에 없어요` };
      return { ok: false, msg: `${k + 1}번째가 달라요. 주문서를 다시 읽어 봐요` };
    }
    return { ok: true };
  }
  const first = o.stack[0], end = o.stack.at(-1);
  if (plate[0] !== first) return { ok: false, msg: `맨 처음에는 ${jo(ING[first].name, '이가')} 와야 해요` };
  if (plate[plate.length - 1] !== end || plate.length < 2) return { ok: false, msg: `맨 끝에는 ${jo(ING[end].name, '이가')} 와야 해요` };
  const want = count(o.stack), got = count(plate);
  for (const l of o.lines) {
    const id = o.stack[l.from]; if (!id || id === first || id === end) continue;
    if ((got[id] || 0) !== want[id]) {
      const hint = l.math ? `${'●'.repeat(l.math.a)} ${l.math.op} ${'●'.repeat(l.math.b)} 를 세어 봐요` : '주문서를 다시 읽어 봐요';
      return { ok: false, msg: `${ING[id].name} 수가 달라요. ${hint}` };
    }
  }
  for (const id of Object.keys(got)) if (!want[id]) return { ok: false, msg: `${jo(ING[id].name, '은는')} 주문서에 없어요` };
  if ((got[first] || 0) > 1 || (got[end] || 0) > 1) return { ok: false, msg: `${ING[first].name}, ${jo(ING[end].name, '은는')} 하나씩만 놓아요` };
  return { ok: true };
}

// 점수: 100 + 남은 기다림 시간(초) + 연속 5번마다 10%
export const orderScore = (leftSec, streak) => Math.round((100 + Math.max(0, Math.floor(leftSec))) * (1 + 0.1 * Math.floor(streak / 5)));
// 기다릴 수 있는 시간(초): 쌓을 게 많을수록 길게
export const patience = (o, ING = BURGER_ING) => 30 + o.stack.length * 6 + o.stack.filter((id) => ING[id].cook).length * 6;
// 근무가 끝나면 별: 목표만큼 내보내면 ★, 실수(틀리게 낸 것·태운 것·놓친 손님)가 2번 이하면 ★★, 0번이면 ★★★
export const shiftGoal = (min) => (min >= 5 ? 7 : 4);
export function shiftStars(served, min, mistakes) {
  if (served < shiftGoal(min)) return 0;
  return mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
}
// 동시에 기다리는 손님 수: 처음 1명 → 2명 → 3명(1~3단계는 2명까지)
export const maxCustomers = (served, mode, lv) => Math.min(mode === 'code' && lv < 3 ? 2 : 3, served < 2 ? 1 : served < 5 ? 2 : 3);
