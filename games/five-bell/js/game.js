// 다섯이면 땡! 규칙 — 화면과 상관없이 여기서만 정해요.
export const KINDS = ['donut', 'fish', 'songpyeon', 'pudding'];
export const KIND_NAME = { donut: '도넛', fish: '붕어빵', songpyeon: '송편', pudding: '푸딩' };
export const GOAL = 5;
const COPIES = { 1: 5, 2: 3, 3: 3, 4: 2, 5: 1 }; // 개수별 카드 장수(간식마다 14장)

export function shuffle(list, rng = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createDeck() {
  return KINDS.flatMap((kind) => Object.entries(COPIES).flatMap(([n, c]) => Array.from({ length: c }, () => ({ kind, n: Number(n) }))));
}

export function newGame(players, rng = Math.random) {
  if (players < 2 || players > 4) throw new Error('2~4명이 해요');
  const decks = Array.from({ length: players }, () => []);
  shuffle(createDeck(), rng).forEach((card, i) => decks[i % players].push(card));
  return { decks, piles: decks.map(() => []), turn: 0, hits: decks.map(() => 0), misses: decks.map(() => 0) };
}

const live = (g) => g.decks.filter((d) => d.length).length;
export const isOver = (g) => live(g) <= 1;
export const counts = (g) => g.decks.map((d, i) => d.length + g.piles[i].length);

/** 지금 보이는(맨 위) 카드만 세요. */
export function totals(g) {
  const t = Object.fromEntries(KINDS.map((k) => [k, 0]));
  for (const p of g.piles) if (p.length) { const c = p[p.length - 1]; t[c.kind] += c.n; }
  return t;
}
export const fiveKind = (g) => KINDS.find((k) => totals(g)[k] === GOAL) || null;
/** 그 간식이 보이는 카드들의 개수. 예: [2, 3] */
export const partsOf = (g, kind) => g.piles.map((p) => p[p.length - 1]).filter((c) => c && c.kind === kind).map((c) => c.n);

function nextTurn(g, from) {
  const n = g.decks.length;
  for (let s = 1; s <= n; s++) if (g.decks[(from + s) % n].length) return (from + s) % n;
  return from;
}

/** 차례인 사람이 한 장 뒤집어요. */
export function flip(g) {
  if (!g.decks[g.turn].length) g.turn = nextTurn(g, g.turn);
  const who = g.turn;
  const card = g.decks[who].pop();
  if (!card) return null;
  g.piles[who].push(card);
  g.turn = nextTurn(g, who);
  return { who, card };
}

/** who가 종을 쳤어요. 맞으면 펼친 카드를 모두 갖고, 틀리면 다른 사람에게 한 장씩 줘요. */
export function ring(g, who, rng = Math.random) {
  const kind = fiveKind(g);
  if (kind) {
    const parts = partsOf(g, kind);
    const won = shuffle(g.piles.flat(), rng);
    g.piles = g.piles.map(() => []);
    g.decks[who].unshift(...won);
    g.turn = who;
    g.hits[who]++;
    return { ok: true, kind, parts, won: won.length };
  }
  const gave = [];
  for (let s = 1; s < g.decks.length; s++) {
    const to = (who + s) % g.decks.length;
    const card = g.decks[who].pop();
    if (!card) break;
    g.decks[to].unshift(card);
    gave.push(to);
  }
  if (!g.decks[g.turn].length) g.turn = nextTurn(g, g.turn);
  g.misses[who]++;
  return { ok: false, gave };
}

/** 카드가 많은 순서. 같으면 같은 등수예요. */
export function ranking(g) {
  const c = counts(g);
  return c.map((cards, who) => ({ who, cards, rank: 1 + c.filter((x) => x > cards).length })).sort((a, b) => a.rank - b.rank || a.who - b.who);
}
