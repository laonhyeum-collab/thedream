import { range, shuffle, tell, fan, HUE, SEAT } from '../js/core.js';
const COL = [HUE[1], HUE[2], HUE[3], '#5A4639'], CN = ['노랑', '초록', '주황', '검정'], num = (c) => (c % 20) + 1, col = (c) => Math.floor(c / 20);
export const wins = (t) => { const lead = col(t[0].c); return t.reduce((b, x) => { const k = (c) => (col(c) === 3 ? 100 : col(c) === lead ? 50 : 0) + num(c); return k(x.c) > k(b.c) ? x : b; }).p; };
export default {
  id: 'bid-win', name: '몇 번 이길까', cat: 'math', icon: '🎩', color: '#F4D6B6', place: 'harbor', n: [3, 4], secret: true, line: '몇 번 이길지 미리 말하고 꼭 그만큼 이겨요',
  how: ['첫 판은 한 장, 둘째 판은 두 장처럼 카드가 한 장씩 늘어나요.', '카드를 보고 이번 판에 몇 번 이길지 먼저 말해요.', '처음 낸 색이 있으면 같은 색을 내야 해요. 가장 큰 수가 이겨요.', '검정 카드는 다른 색보다 언제나 세요.', '말한 만큼 이기면 큰 점수를 받고, 틀리면 점수가 깎여요.'],
  setup({ n, r, level }) { const s = { n, round: 0, last: { easy: 5, mid: 7, hard: 9 }[level] }; this.deal(s, r); return s; },
  deal(s, r) { s.round++; const d = shuffle(r, range(4).flatMap((q) => range(12).map((v) => q * 20 + v))); s.hand = range(s.n).map(() => d.splice(0, s.round).sort((a, b) => a - b)); s.bid = Array(s.n).fill(null); s.won = Array(s.n).fill(0); s.t = []; s.lead = (s.round - 1) % s.n; s.turn = s.lead; },
  moves(s) { if (s.turn < 0) return [null]; if (s.bid[s.turn] === null) return range(s.round + 1).map((v) => ['bid', v]); const h = s.hand[s.turn], q = s.t.length ? col(s.t[0].c) : -1, f = h.some((c) => col(c) === q); return h.flatMap((c, i) => (!f || col(c) === q || col(c) === 3 ? [['c', i]] : [])); },
  play(s, m, r) {
    if (s.turn < 0) { if (s.t.length) { const w = wins(s.t); s.won[w]++; tell(s, 'good', w); s.t = []; s.lead = w; if (s.hand[w].length) { s.turn = w; return; } s.bid.forEach((b, i) => { s.score[i] += b === s.won[i] ? (b ? b * 20 : s.round * 10) : -10 * Math.abs(b - s.won[i]); }); tell(s, s.bid[0] === s.won[0] ? 'good' : 'bad', 0, s.bid[0] === s.won[0] ? '딱 맞혔어요!' : '맞히지 못했어요'); s.wait = 1900; return; } if (s.round >= s.last) { s.over = true; return; } return this.deal(s, r); }
    const p = s.turn; if (m[0] === 'bid') { s.bid[p] = m[1]; s.turn = (p + 1) % s.n; return; } s.t.push({ p, c: s.hand[p].splice(m[1], 1)[0] }); if (s.t.length === s.n) { s.turn = -1; s.wait = 1300; } else s.turn = (p + 1) % s.n;
  },
  bot(s, L) { const p = s.turn, h = s.hand[p]; if (L[0][0] === 'bid') { const e = h.reduce((a, c) => a + (col(c) === 3 ? 0.55 + num(c) / 28 : Math.max(0, (num(c) - 6.5) / 8)), 0) * (3 / s.n); return ['bid', Math.min(s.round, Math.round(e))]; } const want = s.bid[p] > s.won[p], v = (m) => { const c = h[m[1]], w = s.t.length ? wins([...s.t, { p, c }]) === p : num(c) > 8 || col(c) === 3, pow = num(c) + (col(c) === 3 ? 12 : 0); return want ? (w ? 50 - (s.t.length === s.n - 1 ? pow : -pow) : -pow) : w ? -50 - pow : pow; }; return [...L].sort((a, b) => v(b) - v(a))[0]; },
  chip: (s, i) => `${s.score[i]}점`,
  draw(s, { me, tall, names }) {
    const it = [], C = (c, o) => ({ k: 'card', t: num(c), c: COL[col(c)], fg: '#FFFDF6', a: `${CN[col(c)]} ${num(c)}`, ...o }); range(s.n).forEach((p) => { const x = (p - (s.n - 1) / 2) * 2.1; it.push({ id: `sl${p}`, x, z: 0, w: 1.7, d: 2.2, h: 0.06, c: '#E7CDA0' }, { id: `nm${p}`, x, z: -1.75, w: 1.9, d: 0.95, h: 0.1, c: SEAT[p], t: names[p], s: s.bid[p] === null ? '생각 중' : `${s.won[p]} / ${s.bid[p]}번` }); const q = s.t.find((k) => k.p === p); if (q) it.push(C(q.c, { id: `k${q.c}`, x, z: 0, y: 0.06 })); });
    const h = s.hand[me] || [], at = fan(h.length, 2.7, tall), my = s.turn === me, L = my ? this.moves(s) : [], bid = my && s.bid[me] === null; h.forEach((c, i) => { const ok = my && !bid && L.some((m) => m[1] === i); it.push(C(c, { id: `k${c}`, ...at[i], ...(ok ? { go: ['c', i] } : {}) })); });
    return { items: it, btn: bid ? range(s.round + 1).map((v) => [`${v}번`, { go: ['bid', v] }]) : [], say: bid ? `${s.round}장으로 몇 번 이길까요?` : my ? '낼 카드를 골라요' : '' };
  },
};
