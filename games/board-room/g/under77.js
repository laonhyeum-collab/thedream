import { range, shuffle, tell, fan } from '../js/core.js';
const FACE = { x0: ['0', '더하지 않아요'], x10: ['-10', '열을 빼요'], x76: ['=76', '바로 76이 돼요'], rev: ['↺', '거꾸로 돌아요'], two: ['×2', '다음 사람은 두 장 내요'] };
export default {
  id: 'under77', name: '77 넘지 마', cat: 'math', icon: '💣', color: '#F8D7A8', place: 'desert', n: [2, 4], secret: true, line: '합을 셈하며 77과 11의 배수를 피해요',
  how: ['카드를 다섯 장 들고, 차례마다 한 장을 내며 가운데 합에 더해요.', '합이 77이거나 더 커지면 별 하나를 잃고 새 판을 시작해요.', '합이 11, 22, 33처럼 같은 숫자 두 개가 되어도 별 하나를 잃어요.', '열 빼기, 거꾸로 돌기, 바로 76 같은 도움 카드를 잘 써요.', '별 세 개를 다 잃고 한 번 더 걸리면 놀이에서 빠져요. 끝까지 남으면 이겨요.'],
  setup({ n, r }) { const s = { n, life: Array(n).fill(3), out: Array(n).fill(false), turn: 0 }; this.deal(s, r); return s; },
  deal(s, r) { s.deck = shuffle(r, [...range(9, 2).flatMap((v) => (v === 10 ? Array(8).fill(10) : [v, v, v])), 11, 22, 33, 44, 55, 66, ...['x0', 'x0', 'x0', 'x0', 'x10', 'x10', 'x10', 'x10', 'x76', 'rev', 'rev', 'rev', 'rev', 'rev', 'two', 'two', 'two', 'two']]); s.hand = range(s.n).map((i) => (s.out[i] ? [] : s.deck.splice(0, 5))); s.sum = 0; s.dir = 1; s.need = 1; s.trash = []; },
  moves: (s) => (s.turn < 0 ? [null] : range(s.hand[s.turn].length)),
  after: (t, c) => (c === 'x10' ? t - 10 : c === 'x76' ? 76 : typeof c === 'number' ? t + c : t), step(s) { do s.turn = (s.turn + s.dir + s.n) % s.n; while (s.out[s.turn]); },
  play(s, i, r) {
    if (s.turn < 0) { s.turn = s.back; if (s.out[s.turn]) { s.dir = 1; this.step(s); } const t = s.turn; this.deal(s, r); s.turn = t; return; }
    const p = s.turn, c = s.hand[p].splice(i, 1)[0], v = this.after(s.sum, c), plain = typeof c === 'number' || c === 'x10'; s.trash.push(c); if (!s.deck.length) { s.deck = shuffle(r, s.trash.splice(0, s.trash.length - 1)); } if (s.deck.length) s.hand[p].push(s.deck.pop()); if (c === 'rev') s.dir *= -1; const lose = v >= 77 || (plain && v > 0 && v % 11 === 0); s.sum = v;
    if (lose) { tell(s, 'bad', p, v >= 77 ? `${v}! ${v === 77 ? '딱 77이에요' : '77을 넘었어요'}` : `${v}! 11의 배수예요`); if (s.life[p]) s.life[p]--; else s.out[p] = true; if (v >= 77 || s.out[p]) { const on = range(s.n).filter((q) => !s.out[q]); if (on.length === 1) { s.over = true; s.win = on[0]; return; } s.back = p; s.turn = -1; s.wait = 1900; return; } }
    if (--s.need > 0) return; s.need = c === 'two' ? 2 : 1; this.step(s);
  },
  bot(s, L) { const h = s.hand[s.turn]; return L.map((i) => { const c = h[i], v = this.after(s.sum, c), bad = v >= 77 ? 100 : (typeof c === 'number' || c === 'x10') && v > 0 && v % 11 === 0 ? 60 : 0; return { i, v: -bad + (typeof c === 'number' ? c / 10 : s.sum > 55 ? 3 : -4) }; }).sort((a, b) => b.v - a.v)[0].i; },
  chip: (s, i) => (s.out[i] ? '빠짐' : `⭐${s.life[i]}`),
  draw(s, { me, tall }) { const it = [{ id: 'sum', k: 'disc', x: 0, z: 0, w: 3.6, h: 0.4, c: s.sum > 60 ? '#E8654E' : s.sum > 40 ? '#F4B74A' : '#FFF3D0', t: s.sum, s: '지금 합' }], C = (c, o) => ({ k: 'card', t: FACE[c]?.[0] ?? c, c: FACE[c] ? '#F9D676' : '#FFFDF6', fg: typeof c === 'number' && c % 11 === 0 ? '#C2452A' : '#3A2A1E', a: FACE[c]?.[1] ?? `${c}`, ...o }); if (s.trash.length) it.push(C(s.trash.at(-1), { id: `t${s.trash.length}`, x: 2.9, z: 0 })); it.push({ id: 'deck', k: 'card', back: true, x: -2.9, z: 0, h: 0.1 + s.deck.length * 0.008 }); const h = s.hand[me] || [], at = fan(h.length, 3.3, tall); h.forEach((c, i) => it.push(C(c, { id: `h${me}-${i}`, ...at[i], ...(s.turn === me ? { go: i } : {}) }))); return { items: it, say: s.turn === me ? (s.need > 1 ? '두 장을 내야 해요' : `${s.sum}에 더할 카드를 내요`) : '' }; },
};
