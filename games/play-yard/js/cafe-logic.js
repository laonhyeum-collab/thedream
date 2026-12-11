// ☕ 냠냠 주문 키친 — 카페 가게 계산(화면 없이 시험할 수 있는 부분)
// 주문 모양은 버거 가게와 같아요: { title, cust, say, lines:[{ text, from, to }], stack:[재료 id…](컵부터 뚜껑까지), ordered, money? }
import { shuffle } from './logic.js';

const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

// cook: 기계에서 만들어야 해요(만드는 시간 ms). 다 되고 오래 두면 식어서 버려요
export const CAFE_ING = {
  cup: { name: '컵' },
  shot: { name: '커피 샷', cook: 4000, unit: '번' },
  foam: { name: '스팀 우유', cook: 3600, unit: '번' },
  pearl: { name: '펄', cook: 4600, unit: '번' },
  water: { name: '물', unit: '번' },
  milk: { name: '우유', unit: '번' },
  ice: { name: '얼음', unit: '개' },
  choco: { name: '초코 시럽', unit: '번' },
  berry: { name: '딸기 시럽', unit: '번' },
  lemon: { name: '레몬즙', unit: '번' },
  soda: { name: '탄산수', unit: '번' },
  cream: { name: '휘핑크림', unit: '번' },
  lid: { name: '뚜껑' },
};
export const CAFE_BUTTONS = ['cup', 'shot', 'foam', 'pearl', 'water', 'milk', 'ice', 'choco', 'berry', 'lemon', 'soda', 'cream', 'lid'];
const FACES = ['🧒', '👧', '👦', '👩', '👨', '👵', '👴', '🧑'];

// 메뉴(컵과 뚜껑 사이에 넣는 순서)
const M = {
  americano: ['아메리카노', ['shot', 'water']],
  latte: ['카페라테', ['shot', 'foam']],
  hotchoco: ['핫초코', ['choco', 'foam']],
  berrymilk: ['딸기우유', ['berry', 'milk']],
  chocomilk: ['초코우유', ['choco', 'milk']],
  iceAme: ['아이스 아메리카노', ['ice', 'shot', 'water']],
  iceLatte: ['아이스 라테', ['ice', 'shot', 'milk']],
  iceChoco: ['아이스 초코', ['ice', 'choco', 'milk']],
  lemonade: ['레몬에이드', ['ice', 'lemon', 'soda']],
  berryade: ['딸기에이드', ['ice', 'berry', 'soda']],
  bubble: ['버블티', ['pearl', 'ice', 'milk']],
  chocoBubble: ['초코 버블티', ['pearl', 'ice', 'choco', 'milk']],
  creamChoco: ['크림 핫초코', ['choco', 'foam', 'cream']],
  creamBerry: ['딸기 크림 라테', ['berry', 'foam', 'cream']],
  berryBubble: ['딸기 버블티', ['pearl', 'berry', 'milk']],
};
const LV = [
  ['americano', 'latte', 'hotchoco', 'berrymilk', 'chocomilk'],
  ['iceAme', 'iceLatte', 'iceChoco', 'lemonade', 'berryade'],
  ['bubble', 'chocoBubble', 'creamChoco', 'creamBerry', 'berryBubble'],
];

function build(lines) {
  const stack = []; const out = [];
  for (const l of lines) { out.push({ text: l.text, from: stack.length, to: stack.length + l.ids.length }); stack.push(...l.ids); }
  return { lines: out, stack };
}
const nm = (id) => CAFE_ING[id].name + (CAFE_ING[id].cook ? ' (기계)' : '');
const one = (id) => ({ text: nm(id), ids: [id] });
const times = (id, n) => ({ text: `${nm(id)} × ${n}`, ids: Array(n).fill(id) });

// 코딩 카페 1~9단계: 순서(1~3) · 반복(4~6) · 조건(7~9) — 묶음과 단계 수는 버거 가게와 같아요
export function cafeCode(lv, r = Math.random) {
  const L = [one('cup')]; let say = '', title = '';
  if (lv <= 2) { const [t, ids] = M[pick(r, LV[lv])]; L.push(...ids.map(one)); title = t; }
  else if (lv === 3) {
    const k = pick(r, [0, 1, 2]);
    if (k === 0) { L.push(times('shot', 2), one('water')); title = '진한 아메리카노'; }
    else if (k === 1) { L.push(times('ice', 2), one(pick(r, ['lemon', 'berry'])), one('soda')); title = '얼음 듬뿍 에이드'; }
    else { L.push(one('choco'), times('foam', 2)); title = '우유 듬뿍 핫초코'; }
  } else if (lv === 4) {
    const k = pick(r, [0, 1]);
    if (k === 0) { L.push(times('ice', 2), times('shot', 2), one('milk')); title = '진한 아이스 라테'; }
    else { L.push(times('pearl', 2), one('ice'), times(pick(r, ['milk', 'choco']), 2)); title = '펄 듬뿍 버블티'; }
  } else if (lv === 5) {
    const [a, b, t] = pick(r, [['choco', 'milk', '층층 초코우유'], ['berry', 'milk', '층층 딸기우유'], ['lemon', 'soda', '층층 레몬에이드']]);
    L.push(one('ice'), { text: `( ${nm(a)} → ${nm(b)} ) × 2`, ids: [a, b, a, b] }); title = t;
  } else if (lv === 6) {
    const hot = r() < 0.5; say = hot ? pick(r, ['따뜻하게 주세요', '추워요, 따뜻한 걸로요!']) : pick(r, ['시원하게 주세요', '더워요, 시원한 걸로요!']);
    const base = pick(r, [['shot', '라테'], ['choco', '초코']]);
    L.push(one(base[0]), { text: '따뜻하게면 → 스팀 우유 (기계), 아니면 → 얼음, 우유', ids: hot ? ['foam'] : ['ice', 'milk'] });
    title = (hot ? '따뜻한 ' : '아이스 ') + base[1];
  } else if (lv === 7) {
    const sweet = r() < 0.5; say = sweet ? pick(r, ['달콤한 게 좋아요!', '달게 해 주세요']) : pick(r, ['새콤한 게 좋아요!', '상큼하게 해 주세요']);
    L.push(one('ice'), { text: '달콤하게면 → 딸기 시럽, 아니면 → 레몬즙', ids: [sweet ? 'berry' : 'lemon'] }, one('soda'));
    title = sweet ? '딸기에이드' : '레몬에이드';
  } else {
    const strong = r() < 0.5, hot = r() < 0.5;
    say = `${strong ? '진하게' : '연하게'} 해 주세요. ${hot ? '따뜻한 걸로요!' : '시원한 걸로요!'}`;
    L.push({ text: '진하게면 → 커피 샷 (기계) × 2, 아니면 → 커피 샷 (기계)', ids: strong ? ['shot', 'shot'] : ['shot'] },
      { text: '따뜻하게면 → 스팀 우유 (기계), 아니면 → 얼음, 우유', ids: hot ? ['foam'] : ['ice', 'milk'] });
    title = (strong ? '진한 ' : '') + (hot ? '카페라테' : '아이스 라테');
  }
  L.push(one('lid'));
  return { title, cust: pick(r, FACES), say, ordered: true, ...build(L) };
}

// 수학 카페 1~2학년: 10 안의 덧셈·뺄셈 + 거스름돈(1000원 단위). 컵 → 우유 → (센 만큼) → 뚜껑
export function cafeMath(band, r = Math.random) {
  const L = [one('cup'), one('milk')]; let say;
  const [x, y] = shuffle(['ice', 'choco', 'berry', 'cream'], r);
  const X = CAFE_ING[x], Y = CAFE_ING[y];
  const kind = pick(r, ['add', 'sub', 'more']);
  if (kind === 'add') {
    const a = int(r, 1, 4), b = int(r, 1, 6 - a); say = `${X.name} ${a}${X.unit}에 ${b}${X.unit} 더 주세요`;
    L.push({ text: `${X.name} ${a} + ${b} ${X.unit}`, ids: Array(a + b).fill(x), math: { a, b, op: '+' } });
  } else if (kind === 'sub') {
    const a = int(r, 4, 7), b = int(r, 1, Math.min(4, a - 1)); say = `${X.name} ${a}${X.unit}에서 ${b}${X.unit} 빼 주세요`;
    L.push({ text: `${X.name} ${a} − ${b} ${X.unit}`, ids: Array(a - b).fill(x), math: { a, b, op: '−' } });
  } else {
    const a = int(r, 1, 2), b = int(r, 1, 2); say = `${X.name} ${a}${X.unit}, ${Y.name}은 ${X.name}보다 ${b}${Y.unit} 더요`;
    L.push({ text: `${X.name} ${a} ${X.unit}`, ids: Array(a).fill(x) }, { text: `${Y.name} ${a} + ${b} ${Y.unit}`, ids: Array(a + b).fill(y), math: { a, b, op: '+' } });
  }
  L.push(one('lid'));
  const o = { title: '계산 음료', cust: pick(r, FACES), say, ordered: false, ...build(L) };
  o.lines.forEach((l, i) => { if (L[i].math) l.math = L[i].math; });
  if (r() < 0.5) {
    const price = int(r, 2, 4) * 1000, paid = pick(r, [5000, 10000].filter((p) => p > price)), ans = paid - price;
    o.money = { price, paid, ans, opts: shuffle([ans, ans + 1000, ans > 1000 ? ans - 1000 : ans + 2000], r) };
  }
  return o;
}
