// 초1-1 과일 가게의 계산만. 2단원 상자 쌓기: 1 같은 모양 모두 찾기, 2 몇 층으로 쌓기, 3 그림처럼 쌓기
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), mix = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const SHAPE = { box: '상자 모양', can: '둥근 기둥 모양', ball: '공 모양' };
/** 물건 이름: 모양마다 셋씩. 색과 크기는 모두 달라요 */
export const WARE = { box: ['선물 상자', '과자 상자', '나무 상자'], can: ['통조림', '잼 통', '음료수 캔'], ball: ['수박', '멜론', '공'] };
export const COUNT = ['', '하나', '둘', '셋', '넷', '다섯'];
const KEYS = Object.keys(SHAPE), N = 6, last = (w) => (w.charCodeAt(w.length - 1) - 0xAC00) % 28, topic = (w) => w + (last(w) ? '은' : '는'), sub = (w) => w + (last(w) ? '이' : '가');
/** 모양 목록 → 물건 여섯(같은 모양이라도 생김새는 달라요) */
function wares(r, shapes) { const n = { box: int(r, 0, 2), can: int(r, 0, 2), ball: int(r, 0, 2) }; return mix(r, shapes.map((s) => ({ s, i: n[s]++ % 3 }))); }
const fill = (r, l, from) => { const a = [...l]; while (a.length < N) a.push(from[int(r, 0, from.length - 1)]); return a; };
function make(L, r) {
  if (!L) { const want = KEYS[int(r, 0, 2)], other = KEYS.filter((k) => k !== want), n = int(r, 2, 3); return { mode: 'find', want, n, items: wares(r, fill(r, [...Array(n).fill(want), ...other], other)) }; }
  if (L === 1) {
    const n = int(r, 2, 4), only = r() < 0.5 && n < 4 ? KEYS[int(r, 0, 1)] : null;
    return { mode: 'tall', n, only, items: wares(r, only ? fill(r, [...Array(n).fill(only), 'ball', only === 'box' ? 'can' : 'box'], KEYS) : fill(r, [...Array.from({ length: n }, () => KEYS[int(r, 0, 1)]), 'ball'], ['ball', 'box', 'can'])) };
  }
  let pic; do pic = Array.from({ length: int(r, 3, 4) }, () => KEYS[int(r, 0, 1)]); while (new Set(pic).size < 2);
  return { mode: 'copy', n: pic.length, pic, items: wares(r, fill(r, [...pic, 'ball'], KEYS)) };
}
const same = (a, b) => a.mode === b.mode && a.n === b.n && a.want === b.want && a.only === b.only && String(a.pic) === String(b.pic);
export function order(_, L, r = Math.random, prev = null) { let o, k = 0; do o = make(L, r); while (prev && (same(o, prev) || (o.want && o.want === prev.want)) && ++k < 30); return o; }
/** got: 고른(쌓은) 물건 번호, 쌓을 때는 맨 아래부터 */
export function check(_, o, got) {
  const s = got.map((i) => o.items[i].s);
  if (o.mode === 'find') {
    const no = got.find((i) => o.items[i].s !== o.want), d = o.n - got.length;
    if (no !== undefined) { const w = o.items[no]; return { ok: false, say: `${topic(WARE[w.s][w.i])} ${SHAPE[w.s]}이에요` }; }
    return d ? { ok: false, say: `${SHAPE[o.want]}이 ${COUNT[d]} 더 있어요` } : { ok: true, say: { box: '상자 모양은 차곡차곡 잘 쌓여요!', can: '둥근 기둥 모양은 세우면 쌓여요!', ball: '공 모양은 데굴데굴 잘 굴러가요!' }[o.want] };
  }
  if (o.mode === 'tall') {
    if (o.only && s.some((x) => x !== o.only)) return { ok: false, say: `${sub(SHAPE[s.find((x) => x !== o.only)])} 섞였어요. ${SHAPE[o.only]}만 쌓아요` };
    if (s.length !== o.n) return { ok: false, say: `지금 ${s.length}층이에요. ${COUNT[Math.abs(o.n - s.length)]} ${s.length < o.n ? '더 쌓아요' : '내려요'}` };
    return { ok: true, say: `${o.n}층 완성! 평평한 면이 있어서 잘 쌓여요` };
  }
  const at = o.pic.findIndex((x, i) => s[i] && s[i] !== x);
  if (at >= 0) return { ok: false, at, say: `${at + 1}층을 다시 봐요. 그림은 ${SHAPE[o.pic[at]]}이에요` };
  if (s.length !== o.n) return { ok: false, say: `그림은 ${o.n}층이에요. ${COUNT[Math.abs(o.n - s.length)]} ${s.length < o.n ? '더 쌓아요' : '내려요'}` };
  return { ok: true, say: '그림과 똑같아요!' };
}
/** 눌러야 하는 물건 번호 */
export function answer(_, o) {
  const free = o.items.map((_, i) => i), take = (f) => free.splice(free.findIndex((i) => f(o.items[i].s)), 1)[0];
  if (o.mode === 'find') return free.filter((i) => o.items[i].s === o.want);
  return o.mode === 'tall' ? Array.from({ length: o.n }, () => take((s) => (o.only ? s === o.only : s !== 'ball'))) : o.pic.map((p) => take((s) => s === p));
}
/** 쌓은 모습 그림(맨 아래가 첫째) */
export function picture(pic) {
  const H = 30, h = pic.length * H + 8, line = 'stroke="#4A2418" stroke-width="2.5" stroke-linejoin="round"';
  return `<svg class="tower" viewBox="0 0 76 ${h}" width="76" height="${h}" role="img" aria-label="맨 아래부터 ${pic.map((p) => SHAPE[p]).join(', ')}">${pic.map((p, i) => { const y = h - 4 - (i + 1) * H; return p === 'box' ? `<rect x="8" y="${y + 3}" width="60" height="${H - 3}" fill="#F3C27C" ${line}/>` : `<path d="M14 ${y + 6}v${H - 9}a24 4 0 0 0 48 0v${-(H - 9)}" fill="#F08F7F" ${line}/><ellipse cx="38" cy="${y + 6}" rx="24" ry="4" fill="#FBC9BE" ${line}/>`; }).join('')}</svg>`;
}
export const talk = (_, o) => (o.mode === 'find' ? `<b>${SHAPE[o.want]}</b>을 <b>모두</b> 골라 주세요!` : o.mode === 'tall' ? `${o.only ? `<b>${SHAPE[o.only]}</b>만 골라서 ` : ''}<b>${o.n}층</b>으로 쌓아 주세요!` : `${picture(o.pic)}그림처럼 쌓아 주세요!`);
export const tip = (_, o) => (o.mode === 'find' ? `색깔과 크기는 보지 않아요. ${{ box: '평평한 면과 뾰족한 곳이 있는 것을 찾아요.', can: '위아래는 평평하고 옆은 둥근 것을 찾아요.', ball: '어디를 만져도 둥글둥글한 것을 찾아요.' }[o.want]}` : o.mode === 'tall' ? '평평한 면이 있으면 쌓을 수 있어요. 공 모양은 굴러가요.' : `맨 아래부터 봐요. 맨 아래는 ${SHAPE[o.pic[0]]}이에요.`);
