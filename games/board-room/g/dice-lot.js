import { range, int, shuffle, sum, tell, count, SEAT } from '../js/core.js';
export default {
  id: 'dice-lot', name: '주사위 나눔터', cat: 'math', icon: '🎲', color: '#FFD9B0', place: 'market', n: [2, 4], line: '주사위를 숫자 가게에 놓아 가장 많으면 상금을 받아요',
  how: ['여덟 개의 주사위를 굴려요.', '같은 숫자를 하나 골라, 그 숫자 주사위를 모두 그 가게에 놓아요.', '남은 주사위로 다음 차례에 또 굴려요.', '모두 다 놓으면 가게마다 주사위가 가장 많은 사람이 큰 상금을 받아요.', '개수가 똑같은 사람끼리는 둘 다 못 받아요. 세 판 동안 모은 상금이 큰 사람이 이겨요.'],
  setup({ n, r }) { const s = { n, round: 0, turn: 0 }; this.deal(s, r); return s; },
  deal(s, r) { s.round++; const bag = shuffle(r, range(54).map((i) => (i % 9) + 1)); s.shop = range(6).map(() => { const m = []; while (sum(m) < 5) m.push(bag.pop()); return { m: m.sort((a, b) => b - a), d: Array(s.n).fill(0) }; }); s.left = Array(s.n).fill(8); this.roll(s, r); },
  roll(s, r) { s.d = range(s.left[s.turn]).map(() => int(r, 6) + 1).sort(); },
  moves: (s) => (s.turn < 0 ? [null] : [...new Set(s.d)]),
  play(s, m, r) {
    if (s.turn < 0) { if (s.round >= 3) { s.over = true; return; } s.turn = (s.round) % s.n; this.deal(s, r); return; }
    const p = s.turn, k = s.d.filter((v) => v === m).length; s.shop[m - 1].d[p] += k; s.left[p] -= k; s.last = m; let q = p; do q = (q + 1) % s.n; while (!s.left[q] && q !== p); if (s.left[q]) { s.turn = q; this.roll(s, r); s.dice = { v: [...s.d] }; return; }
    s.d = []; s.shop.forEach((h, i) => { const c = count(h.d), o = h.d.map((v, j) => ({ v, j })).filter((x) => x.v && c[x.v] === 1).sort((a, b) => b.v - a.v); h.m.forEach((v, k) => { if (o[k]) { s.score[o[k].j] += v; tell(s, 'good', `shop${i}`, k ? undefined : undefined); } }); }); tell(s, 'say', 0, `${s.round}판 끝!`); s.turn = -1; s.wait = 2600; },
  rate(s, p) { let v = s.score[p] * 2; if (s.shop) for (const h of s.shop) { const c = count(h.d), o = h.d.map((x, j) => ({ x, j })).filter((q) => q.x && c[q.x] === 1).sort((a, b) => b.x - a.x); h.m.forEach((m, k) => { if (o[k]?.j === p) v += m; }); } return v + s.left[p] * 0.7; },
  draw(s, { me, tall }) {
    const it = [], cols = tall ? 3 : 6, g = 2.9; s.shop.forEach((h, i) => { const x = ((i % cols) - (cols - 1) / 2) * g, z = Math.floor(i / cols) * 4.6; it.push({ id: `shop${i}`, x, z, w: 2.6, d: 4.2, h: 0.18, c: ['#FBE3B9', '#F9CFB4', '#DDE8BE', '#F8DBC9', '#F5E6A8', '#E9D6BE'][i] }, { id: `num${i}`, k: 'die', x: x - 0.8, z: z - 1.45, y: 0.18, w: 0.72, pips: i + 1, c: '#FFFDF6' }, { id: `pay${i}`, x: x + 0.42, z: z - 1.45, y: 0.18, w: 1.4, d: 0.7, h: 0.08, c: '#6FA76B', t: h.m.join(' · '), fg: '#fff' });
      const all = h.d.flatMap((k, p) => range(k).map((j) => [p, j])); all.forEach(([p, j], q) => it.push({ id: `d${i}-${p}-${j}`, k: 'die', w: 0.5, x: x + ((q % 4) - 1.5) * 0.58, z: z - 0.5 + Math.floor(q / 4) * 0.6, y: 0.18, c: SEAT[p], pips: i + 1 })); });
    const z = Math.floor(5 / cols) * 4.6 + 3.4, n = s.d.length; s.d.forEach((v, i) => it.push({ id: `r${i}`, k: 'die', x: (i - (n - 1) / 2) * 1.02, z, w: 0.86, c: SEAT[s.turn], pips: v, go: v, a: `주사위 ${v}` })); void me;
    return { items: it, say: s.turn === me ? '놓을 숫자를 골라요. 같은 숫자는 모두 함께 가요' : '' };
  },
};
