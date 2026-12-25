import { range, shuffle, sum, tell, fan, SEAT } from '../js/core.js';
export const cow = (v) => (v === 55 ? 7 : v % 11 === 0 ? 5 : v % 10 === 0 ? 3 : v % 5 === 0 ? 2 : 1);
export default {
  id: 'six-row', name: '여섯 번째는 싫어', cat: 'math', icon: '🐮', color: '#F9DDBE', place: 'farm', n: [2, 4], low: true, secret: true, line: '모두 함께 수를 내고 여섯 번째 카드를 피해요',
  how: ['모두 한 장씩 골라 한꺼번에 보여 줘요. 작은 수부터 놓아요.', '줄의 끝 수보다 크면서 가장 가까운 줄에 붙여요.', '내 카드가 줄의 여섯 번째가 되면 앞의 다섯 장을 모두 가져와요.', '어느 줄에도 못 붙이는 작은 수를 내면 한 줄을 골라 가져와요.', '카드에 그려진 소의 수가 벌점이에요. 벌점이 가장 적으면 이겨요.'],
  setup({ n, r, level }) { const k = level === 'easy' ? 7 : 10, d = shuffle(r, range(level === 'easy' ? 60 : 104, 1)); return { hand: range(n).map(() => d.splice(0, k).sort((a, b) => a - b)), row: range(4).map(() => [d.pop()]), pick: Array(n).fill(null), q: [] }; },
  moves(s) { return s.turn < 0 ? [null] : s.must ? range(4).map((i) => ['row', i]) : range(s.hand[s.turn].length).map((i) => ['c', i]); },
  play(s, m) {
    if (s.turn >= 0 && !s.must) { const p = s.turn; s.pick[p] = s.hand[p].splice(m[1], 1)[0]; if (p + 1 < s.n) { s.turn++; return; } s.q = range(s.n).sort((a, b) => s.pick[a] - s.pick[b]); s.turn = -1; s.wait = 1500; return; }
    const take = (p, k, v) => { const b = sum(s.row[k].map(cow)); s.score[p] += b; s.row[k] = [v]; tell(s, 'bad', p, `소 ${b}마리`); }; const p = s.must ? s.turn : s.q[0]; if (p === undefined) { if (!s.hand[0].length) { s.over = true; return; } s.pick = s.pick.map(() => null); s.turn = 0; return; } const v = s.pick[p];
    if (s.must) { take(p, m[1], v); s.must = false; } else { const k = range(4).filter((i) => s.row[i].at(-1) < v).sort((a, b) => s.row[b].at(-1) - s.row[a].at(-1))[0]; if (k === undefined) { s.must = true; s.turn = p; return; } if (s.row[k].length === 5) take(p, k, v); else s.row[k].push(v); } s.pick[p] = null; s.q.shift(); s.turn = -1; s.wait = 750;
  },
  bot(s, L, r) { const b = (i) => sum(s.row[i].map(cow)); if (s.must) return L.sort((x, y) => b(x[1]) - b(y[1]))[0]; const h = s.hand[s.turn]; return L.map((m) => { const v = h[m[1]], k = range(4).filter((i) => s.row[i].at(-1) < v).sort((a, c) => s.row[c].at(-1) - s.row[a].at(-1))[0]; const cost = k === undefined ? Math.min(...range(4).map(b)) + 1 : s.row[k].length === 5 ? b(k) + 3 : (s.row[k].length * (v - s.row[k].at(-1))) / 14; return { m, v: cost + r() * 0.8 }; }).sort((x, y) => x.v - y.v)[0].m; }, chip: (s, i) => `🐮${s.score[i]}`,
  draw(s, { me, tall, names }) {
    const it = [], C = (v, o) => ({ k: 'card', w: 1.2, d: 1.5, t: v, s: '🐮'.repeat(Math.min(3, cow(v))) + (cow(v) > 3 ? cow(v) : ''), c: ['', '#FFFDF6', '#FFF0C4', '#FFE09A', '', '#F9BFA0', '', '#EE8A70'][cow(v)], a: `${v}, 소 ${cow(v)}마리`, ...o }); s.row.forEach((a, i) => { const z = i * 1.65, go = s.must && s.turn === me ? { go: ['row', i], a: `${i + 1}째 줄 가져오기` } : {}; it.push({ id: `r${i}`, x: 0, z, w: 7.2, d: 1.58, h: 0.05, c: go.go ? '#FFD766' : '#DDBB83', ...go }); a.forEach((v, j) => it.push(C(v, { id: `c${v}`, x: (j - 2.5) * 1.2, z, y: 0.05 }))); it.push({ id: `x${i}`, x: 3, z, w: 1, d: 1.3, h: 0.07, c: '#C99A62', e: '🐮' }); });
    s.pick.forEach((v, p) => { if (v === null) return; const x = tall ? (p - (s.n - 1) / 2) * 1.6 : 5.2, z = tall ? -2 : p * 1.7; it.push(s.turn >= 0 && !s.must ? { id: `c${v}`, k: 'card', w: 1.2, d: 1.5, x, z, back: true, c: SEAT[p] } : C(v, { id: `c${v}`, x, z })); }); const h = s.hand[me] || [], at = fan(h.length, 7.1, tall, 1.32, 1.7); h.forEach((v, i) => it.push(C(v, { id: `c${v}`, ...at[i], ...(s.turn === me && !s.must ? { go: ['c', i] } : {}) }))); void names;
    return { items: it, say: s.turn === me ? (s.must ? '가져올 줄을 골라요' : '낼 카드를 골라요') : '' };
  },
};
