import { range, shuffle, sum, tell, pick, SEAT } from '../js/core.js';
const LOOK = ['#E0573F', '#F3B63F', '#3FA37F', '#F28F3B', '#F29BA6', '#9CC15B'];
export default {
  id: 'make-ten', name: '열이 보인다', cat: 'math', icon: '🔟', color: '#FFE6A6', place: 'orchard', n: [2, 4], live: true, friends: false, line: '펼쳐진 수에서 더해서 10이 되는 묶음을 먼저 찾아요',
  how: ['숫자 조각이 하나씩 뒤집혀요.', '더해서 꼭 10이 되는 조각을 두 개 이상 찾아 눌러요.', '맞으면 그 조각들을 모두 가져와요. 조각 하나가 1점이에요.', '10이 아니면 잠깐 쉬어요. 로봇보다 먼저 찾아요.', '조각이 다 없어지면 많이 모은 사람이 이겨요.'],
  setup({ n, r, level }) { return { bag: shuffle(r, range(level === 'easy' ? 48 : 72).map((i) => (i % (level === 'easy' ? 7 : 9)) + 1)), on: Array(12).fill(0), t: 0, next: 0.6, rest: 0, bot: Array(n).fill(0), id: 0, sel: [] }; },
  groups(s) { const f = s.on.flatMap((c, i) => (c ? [i] : [])), L = []; for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) { const q = s.on[f[a]].v + s.on[f[b]].v; if (q === 10) L.push([f[a], f[b]]); else if (q < 10) for (let c = b + 1; c < f.length; c++) if (q + s.on[f[c]].v === 10) L.push([f[a], f[b], f[c]]); } return L; },
  moves(s) { return s.rest > 0 ? [] : s.on.flatMap((c, i) => (c ? [i] : [])); },
  play(s, i) { if (s.rest > 0 || !s.on[i]) return; if (s.sel.includes(i)) { s.sel.splice(s.sel.indexOf(i), 1); return; } s.sel.push(i); const t = sum(s.sel.map((k) => s.on[k].v)); if (t === 10) this.take(s, 0, s.sel); else if (t > 10) { tell(s, 'bad', `n${s.on[i].id}`, `${t}! 10을 넘었어요`); s.sel = []; s.rest = 1.5; } },
  take(s, p, L) { tell(s, 'good', p ? p : `n${s.on[L[0]].id}`, p ? undefined : '10!'); for (const i of L) s.on[i] = 0; s.score[p] += L.length; s.sel = s.sel.filter((i) => s.on[i]); s.next = 0.5; },
  tick(s, dt, r, level) {
    s.rest = Math.max(0, s.rest - dt); let ch = false; if ((s.next -= dt) <= 0) { const e = s.on.flatMap((c, i) => (c ? [] : [i])); if (e.length && s.bag.length) { s.on[pick(r, e)] = { v: s.bag.pop(), id: s.id++ }; ch = true; } s.next = e.length > 6 ? 0.5 : 2.4; }
    const G = this.groups(s); s.t = G.length ? s.t + dt : 0; if (!G.length && (!s.bag.length || s.on.every(Boolean))) { if (!s.bag.length || (s.re = (s.re || 0) + 1) > 4) { s.over = true; return true; } s.on = s.on.map((c) => { s.bag.unshift(c.v); return 0; }); s.bag = shuffle(r, s.bag); s.sel = []; ch = true; }
    if (G.length && s.t > 1) for (let p = 1; p < s.n; p++) { s.bot[p] ||= { easy: 9, mid: 5.5, hard: 3 }[level] * (0.7 + r() * 0.9); if ((s.bot[p] -= dt) <= 0) { s.bot[p] = 0; this.take(s, p, pick(r, G)); s.t = 0; return true; } } return ch;
  },
  draw(s, { tall }) { const c = tall ? 3 : 4, it = [{ id: 'bag', k: 'text', x: 0, z: (tall ? 4 : 3) * 1.6 - 0.5, w: 4, d: 0.6, t: `남은 조각 ${s.bag.length}` }]; s.on.forEach((q, i) => { const x = ((i % c) - (c - 1) / 2) * 1.75, z = Math.floor(i / c) * 1.6 - 0.8; it.push({ id: `p${i}`, x, z, w: 1.5, d: 1.4, h: 0.06, c: '#E4C38E' }); if (q) it.push({ id: `n${q.id}`, k: 'disc', w: 1.35, h: 0.3, x, z, y: 0.06, t: q.v, c: LOOK[q.v % 6], on: s.sel.includes(i), go: i, a: `${q.v}` }); }); void SEAT; return { items: it, say: s.rest > 0 ? '잠깐 쉬어요' : s.sel.length ? `지금 합 ${sum(s.sel.map((i) => s.on[i].v))}` : '더해서 10이 되는 조각을 눌러요' }; },
};
