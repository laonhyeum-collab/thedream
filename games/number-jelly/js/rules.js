// 숫자 콩콩이 — 규칙(화면 없이 동작하는 순수 로직)
// 젤리 60개(1~60). 맛 = (n-1) % 5, 별 = floor((n-1)/5) % 3 + 1
// 모둠마다 맛별로 하나씩 5개를 숨겨 받고(작은 수 → 큰 수 순서), 젤리를 뒤집고 단서를 받아 내 숫자 5개를 맞혀요.

export const FLAVORS = [
  { id: 'straw', name: '딸기', color: '#ff5d6c', dark: '#c93848', light: '#ffd9dd' },
  { id: 'orange', name: '귤', color: '#ff9a3c', dark: '#d06a14', light: '#ffe4c8' },
  { id: 'lemon', name: '레몬', color: '#ffd23f', dark: '#c99a00', light: '#fff3c4' },
  { id: 'melon', name: '멜론', color: '#5cc96b', dark: '#2f9a40', light: '#d8f4dc' },
  { id: 'peach', name: '복숭아', color: '#ff9ec4', dark: '#d9669a', light: '#ffe3ef' },
];
export const MAX = 60;
export const flavorOf = (n) => (n - 1) % 5;
export const starsOf = (n) => (Math.floor((n - 1) / 5) % 3) + 1;

export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// 새 게임: names = 모둠 이름 2~6개
export function newGame(names, rng = Math.random) {
  if (names.length < 2 || names.length > 6) throw new Error('모둠은 2~6개예요');
  const supply = [[], [], [], [], []];
  for (const n of shuffle(Array.from({ length: MAX }, (_, i) => i + 1), rng)) supply[flavorOf(n)].push(n);
  const teams = names.map((name) => ({
    name,
    rack: supply.map((s) => s.pop()).sort((a, b) => a - b),
    sorts: [[], [], [], [], [], []], // 칸 사이 6곳(맨 앞, 1과 2 사이, …, 맨 뒤)
    cmps: [[], [], [], [], []],       // 젤리 아래: { n, same }
    out: false,
    hints: [],                        // 힌트: { k, lo, hi } — k번째 젤리는 lo~hi 사이
  }));
  const center = supply.map((s) => s.pop());
  return { teams, supply, center, turn: 0, phase: 'reveal', winner: null, log: [], round: 1 };
}

const cur = (g) => g.teams[g.turn];
export const supplyLeft = (g) => g.supply.reduce((a, s) => a + s.length, 0);

// 1단계: 맛을 골라 젤리 하나 뒤집기
export function reveal(g, flavor) {
  if (g.winner != null) throw new Error('게임이 끝났어요');
  if (g.phase !== 'reveal') throw new Error('지금은 단서를 받을 차례예요');
  const s = g.supply[flavor];
  if (!s.length) throw new Error(`${FLAVORS[flavor].name} 젤리가 다 떨어졌어요`);
  const n = s.pop();
  g.center.push(n);
  g.phase = 'clue';
  g.log.push({ t: 'reveal', team: g.turn, n });
  return n;
}
// 뒤집을 젤리가 하나도 없으면 바로 단서 단계로
export function skipReveal(g) {
  if (g.phase === 'reveal' && supplyLeft(g) === 0) g.phase = 'clue';
}

// 줄 세우기: 이 젤리가 내 5개 사이 어디에 들어가는지 (0~5)
export const sortPos = (rack, n) => rack.filter((x) => x < n).length;

function takeFromCenter(g, n) {
  if (g.winner != null) throw new Error('게임이 끝났어요');
  if (g.phase !== 'clue') throw new Error('먼저 젤리를 하나 뒤집어요');
  const i = g.center.indexOf(n);
  if (i < 0) throw new Error('가운데에 없는 젤리예요');
  g.center.splice(i, 1);
}
export function clueSort(g, n) {
  takeFromCenter(g, n);
  const t = cur(g); const pos = sortPos(t.rack, n);
  t.sorts[pos].push(n);
  g.log.push({ t: 'sort', team: g.turn, n, pos });
  nextTurn(g);
  return pos;
}
// 비교하기: 고른 젤리와 내 젤리(slot)의 별 개수가 같은가?
export function clueCompare(g, n, slot) {
  if (!(slot >= 0 && slot < 5)) throw new Error('비교할 내 젤리를 골라요');
  takeFromCenter(g, n);
  const t = cur(g); const same = starsOf(n) === starsOf(t.rack[slot]);
  t.cmps[slot].push({ n, same });
  g.log.push({ t: 'cmp', team: g.turn, n, slot, same });
  nextTurn(g);
  return same;
}

export const alive = (g) => g.teams.map((t, i) => (t.out ? -1 : i)).filter((i) => i >= 0);

export function nextTurn(g) {
  if (g.winner != null) return;
  const live = alive(g);
  if (!live.length) return;
  let i = g.turn;
  do { i = (i + 1) % g.teams.length; if (i === 0) g.round++; } while (g.teams[i].out);
  g.turn = i;
  g.phase = 'reveal';
  if (!g.center.length && supplyLeft(g) === 0) g.phase = 'done'; // 더 받을 단서가 없어요 — 이제 맞히기만
  else skipReveal(g);
}

// 알았다! — 아무 때나, 차례가 아니어도 (한 번뿐)
export function guess(g, team, nums) {
  if (g.winner != null) throw new Error('게임이 끝났어요');
  const t = g.teams[team];
  if (!t || t.out) throw new Error('이미 탈락한 모둠이에요');
  const ok = nums.length === 5 && nums.every((n, i) => +n === t.rack[i]);
  g.log.push({ t: 'guess', team, nums: nums.map(Number), ok });
  if (ok) { g.winner = team; return { ok, winner: team }; }
  t.out = true;
  const live = alive(g);
  if (live.length === 1) { g.winner = live[0]; return { ok, winner: live[0], last: true }; }
  if (g.turn === team) nextTurn(g);
  return { ok, winner: null };
}

// 💡 힌트 — 모둠마다 2번. 아직 힌트 받지 않은 젤리 하나가 어느 범위(1~20, 21~40, 41~60)에 있는지 알려 줘요.
export const HINTS = 2;
export function useHint(g, team, rng = Math.random) {
  if (g.winner != null) throw new Error('게임이 끝났어요');
  const t = g.teams[team];
  if (!t || t.out) throw new Error('이미 탈락한 모둠이에요');
  t.hints = t.hints || [];
  if (t.hints.length >= HINTS) throw new Error(`힌트는 ${HINTS}번까지예요`);
  const left = [0, 1, 2, 3, 4].filter((k) => !t.hints.some((h) => h.k === k));
  const k = left[Math.floor(rng() * left.length)];
  const lo = Math.floor((t.rack[k] - 1) / 20) * 20 + 1;
  const h = { k, lo, hi: lo + 19 };
  t.hints.push(h);
  g.log.push({ t: 'hint', team, ...h });
  return h;
}
