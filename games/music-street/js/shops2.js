// 어묵 꼬치 가게(높고 낮은 소리) · 핫초코 카페(음표 길이)의 문제와 채점. 장사 흐름은 logic.js 의 HotteokRound 그대로예요.
import { LEVELS, NOTES, HotteokRound, noteById } from './logic.js';

const STEP = Object.fromEntries(NOTES.map((n) => [n.id, n.step]));
const SHORT = (id) => noteById(id).name;

// ---------- 어묵 꼬치 가게 ----------
// 문제 글자: 'h:do.sol' = 가장 높은 소리 고르기 · 'l:…' = 가장 낮은 소리 고르기 · 's:do.mi.sol' = 소리가 움직인 모양
export const parsePitch = (key) => { const [kind, notes] = key.split(':'); return { kind, notes: notes.split('.') }; };
export const SHAPES = [
  { id: 'up', name: '올라가요' },
  { id: 'down', name: '내려가요' },
  { id: 'hill', name: '올라갔다 내려가요' },
  { id: 'valley', name: '내려갔다 올라가요' },
];
export function shapeOf(notes) {
  const [a, b, c] = notes.map((n) => STEP[n]);
  return b > a ? (c > b ? 'up' : 'hill') : c < b ? 'down' : 'valley';
}
// 정답: 몇 번째 소리(1부터) 또는 모양 이름
export function pitchAnswer(key) {
  const { kind, notes } = parsePitch(key);
  if (kind === 's') return shapeOf(notes);
  const s = notes.map((n) => STEP[n]);
  return s.indexOf(kind === 'h' ? Math.max(...s) : Math.min(...s)) + 1;
}
// 소리 n개를 서로 min~max 칸 떨어지게 고른 모든 경우(같은 소리 없음)
function spread(n, min, max) {
  const out = [];
  const go = (list) => {
    if (list.length === n) { out.push(list.map((i) => NOTES[i].id).join('.')); return; }
    NOTES.forEach((_, i) => { if (list.every((j) => Math.abs(i - j) >= min && Math.abs(i - j) <= max)) go([...list, i]); });
  };
  go([]);
  return out;
}
const q = (kinds, list) => kinds.flatMap((k) => list.map((l) => `${k}:${l}`));
// 모양 문제는 네 모양이 고르게 나오게 같은 수만큼만 골라요
function shapes(min, max) {
  const by = {};
  for (const l of spread(3, 1, 7)) { const p = l.split('.'), d = [STEP[p[1]] - STEP[p[0]], STEP[p[2]] - STEP[p[1]]].map(Math.abs); if (Math.min(...d) >= min && Math.max(...d) <= max) (by[shapeOf(p)] ||= []).push(`s:${l}`); }
  const n = Math.min(...Object.values(by).map((v) => v.length));
  return SHAPES.flatMap(({ id }) => { const v = by[id], step = v.length / n; return Array.from({ length: n }, (_, i) => v[Math.floor(i * step)]); });
}
const E_POOLS = [
  q(['h'], spread(2, 5, 7)),
  q(['h'], spread(2, 4, 6)),
  q(['h', 'l'], spread(2, 3, 5)),
  q(['h', 'l'], spread(2, 2, 3)),
  q(['h', 'l'], spread(2, 1, 2)),
  q(['h'], spread(3, 2, 7)),
  q(['h', 'l'], spread(3, 1, 4)),
  shapes(2, 4),
  shapes(1, 3),
  [...shapes(1, 2), ...q(['h', 'l'], spread(3, 1, 3))],
];
const E_TEXT = ['두 소리 · 아주 달라요', '두 소리 · 달라요', '높은·낮은 소리', '조금 달라요', '비슷한 두 소리', '세 소리 · 높은 소리', '세 소리 · 높은·낮은', '올라가요·내려가요', '비슷한 소리의 모양', '모양·세 소리 섞어서'];
export const EOMUK_LEVELS = E_POOLS.map((pool, i) => {
  const L = LEVELS[i], lv = i + 1;
  return { level: lv, pool, text: E_TEXT[i], roundMs: L.roundMs, cookMs: L.cookMs + 1500, goldenMs: L.goldenMs + 600, maxQty: lv <= 4 ? 1 : 2, queue: lv <= 2 ? 2 : 3, hint: true,
    gapMs: lv <= 3 ? 750 : 620, // 소리와 소리 사이
    show: lv <= 2, // 1~2단계는 들을 때 소리 높이를 눈으로도 보여요
    stars: [2, 4, 6].map((n) => n + Math.floor(i * 0.5)) };
});
export const eomukName = (key) => { const { kind, notes } = parsePitch(key), n = notes.map(SHORT).join('·'); return kind === 's' ? `${n} 모양` : `${n} 중 ${kind === 'h' ? '높은' : '낮은'} 소리`; };
export class EomukRound extends HotteokRound {
  constructor(level, opts = {}) { super(level, { ...opts, levels: EOMUK_LEVELS }); this.nameOf = eomukName; }
  matches(input, key) { return input === pitchAnswer(key); }
}

// ---------- 핫초코 카페 ----------
// 컵 크기 = 음표 길이 (뮤직 플레이 팩토리의 「크기 = 박자」와 같아요)
// 문제 글자: 'c:4+4' = 알맞은 컵 고르기 · 'p:2' = 박만큼 꾹 눌러 따르기. 음표: 8 ♪ · 4 ♩ · 2 · 2. · 1
export const LENGTHS = {
  8: { beats: 0.5, name: '8분음표' },
  4: { beats: 1, name: '4분음표' },
  2: { beats: 2, name: '2분음표' },
  '2.': { beats: 3, name: '점2분음표' },
  1: { beats: 4, name: '온음표' },
};
export const beatText = (b) => (b === 0.5 ? '½박' : `${b}박`);
export const parseLength = (key) => { const [kind, n] = key.split(':'), notes = n.split('+'); return { kind, notes, beats: notes.reduce((a, k) => a + LENGTHS[k].beats, 0) }; };
const C_POOLS = [
  ['c:4', 'c:2'],
  ['c:4', 'c:2', 'c:1'],
  ['c:8', 'c:4', 'c:2', 'c:1'],
  ['p:4', 'p:2'],
  ['p:4', 'p:2', 'p:1'],
  ['p:4', 'p:2', 'p:2.', 'p:1'],
  ['c:4+4', 'c:8+8', 'c:2+2', 'c:4+2', 'c:2+4', 'c:2.+4'],
  ['p:4+4', 'p:4+2', 'p:2+4', 'p:2+2', 'p:2.', 'p:8+8'],
  ['c:8+8+4', 'c:4+4+4', 'c:4+4+2', 'c:2+4+4', 'c:8+8+2', 'c:4+8+8', 'c:2.+4'],
  ['c:8+8+4', 'c:4+4+2', 'c:8+8+2', 'c:4+2', 'p:4+4', 'p:8+8+4', 'p:2+4', 'p:8+8+2', 'p:4+4+2'],
];
const C_TEXT = ['컵 고르기 · 1·2박', '컵 고르기 · 1·2·4박', '컵 고르기 · ½~4박', '꾹 따르기 · 1·2박', '꾹 따르기 · 1·2·4박', '꾹 따르기 · 1~4박', '음표 두 개 더하기', '더해서 꾹 따르기', '음표 세 개 더하기', '컵·따르기 섞어서'];
export const CHOCO_LEVELS = C_POOLS.map((pool, i) => {
  const L = LEVELS[i], lv = i + 1;
  return { level: lv, pool, text: C_TEXT[i], roundMs: L.roundMs + (lv >= 4 && lv <= 7 ? 15000 : 0), cookMs: L.cookMs + 1500, goldenMs: L.goldenMs + 900, maxQty: lv <= 4 ? 1 : 2, queue: lv <= 2 ? 2 : 3, hint: true,
    cups: [...new Set(pool.filter((k) => k[0] === 'c').map((k) => parseLength(k).beats))].sort((a, b) => a - b),
    beatMs: 700, // 한 박
    tol: lv <= 5 ? 0.45 : 0.4, // 따르기 허용 오차(박): 태블릿 지연과 아이 손을 생각해 넉넉히
    auto: lv <= 5, // 5단계까지는 문제가 나오면 소리를 먼저 들려줘요(그 뒤에는 🔊 단추로)
    show: lv <= 2 || lv === 4, // 몇 박인지 점으로도 보여요
    stars: [2, 4, 6].map((n) => n + Math.floor(i * 0.5)) };
});
export const chocoName = (key) => { const { notes, beats } = parseLength(key); return `${notes.map((n) => LENGTHS[n].name).join(' + ')}(${beatText(beats)})`; };
// 꾹 누른 시간(ms) → 맞았는지, 모자랐는지, 넘쳤는지
export function judgePour(key, ms, cfg) {
  const { beats } = parseLength(key), off = ms / cfg.beatMs - beats;
  return { ok: Math.abs(off) <= cfg.tol, reason: Math.abs(off) <= cfg.tol ? 'ok' : off < 0 ? 'short' : 'over', beats: ms / cfg.beatMs };
}
export class ChocoRound extends HotteokRound {
  constructor(level, opts = {}) { super(level, { ...opts, levels: CHOCO_LEVELS }); this.nameOf = chocoName; }
  // 숫자(컵의 박) 또는 { hold: 누른 ms }
  matches(input, key) {
    const { kind, beats } = parseLength(key);
    return kind === 'c' ? input === beats : !!input && Number.isFinite(input.hold) && judgePour(key, input.hold, this.cfg).ok;
  }
}
