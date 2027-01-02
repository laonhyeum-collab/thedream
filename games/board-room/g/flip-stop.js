import { range, shuffle, sum, tell, fan } from '../js/core.js';
export default {
  id: 'flip-stop', name: '멈출까 말까', cat: 'math', icon: '✋', color: '#FBD3BE', place: 'castle', n: [2, 4], line: '같은 수가 나오기 전에 멈춰서 점수를 지켜요',
  how: ['숫자가 큰 카드일수록 더미에 많이 들어 있어요. 12는 열두 장, 1은 한 장이에요.', '내 차례에 한 장 더 받을지, 멈출지 골라요.', '이미 가진 수가 또 나오면 이번 판 점수가 모두 사라져요.', '멈추면 카드 수를 더한 만큼 점수가 돼요. 서로 다른 수 일곱 장을 모으면 15점을 더 받고 판이 끝나요.', '누구든 100점(쉬움은 60점)이 되면 그 판에서 끝나고, 점수가 가장 큰 사람이 이겨요.'],
  setup({ n, r, level }) { return { deck: this.mix(r), row: range(n).map(() => []), st: Array(n).fill(''), goal: level === 'easy' ? 60 : 100 }; },
  mix: (r) => shuffle(r, [0, ...range(12, 1).flatMap((v) => Array(v).fill(v)), ...[2, 4, 6, 8, 10].map((v) => v + 100)]),
  moves: (s) => (s.turn < 0 ? [null] : s.row[s.turn].length ? ['hit', 'stay'] : ['hit']), val: (row) => sum(row.map((v) => v % 100)),
  play(s, m, r) {
    if (s.turn < 0) { if (Math.max(...s.score) >= s.goal) { s.over = true; return; } s.row = s.row.map(() => []); s.st = s.st.map(() => ''); s.first = ((s.first || 0) + 1) % s.n; s.turn = s.first; return; }
    const p = s.turn; let end = false; if (m === 'stay') s.st[p] = 'stay'; else { if (!s.deck.length) s.deck = this.mix(r); const c = s.deck.pop(); if (c < 100 && s.row[p].includes(c)) { s.st[p] = 'bust'; s.row[p].push(c); tell(s, 'bad', p, `${c} 또 나왔어요!`); } else { s.row[p].push(c); if (s.row[p].filter((v) => v < 100).length === 7) { tell(s, 'good', p, '일곱 장!'); s.seven = p; end = true; } } }
    if (end || s.st.every(Boolean)) { s.row.forEach((a, i) => { if (s.st[i] !== 'bust') s.score[i] += this.val(a) + (s.seven === i ? 15 : 0); }); s.seven = -1; s.turn = -1; s.wait = 2200; return; } do s.turn = (s.turn + 1) % s.n; while (s.st[s.turn]);
  },
  bot(s, L, r, lv) { const a = s.row[s.turn].filter((v) => v < 100), risk = sum(a) / 85, v = this.val(s.row[s.turn]); return L.length < 2 || v * risk < (1 - risk) * (lv === 'hard' ? 7.5 : 6) ? 'hit' : 'stay'; },
  draw(s, { me, tall, names }) {
    const it = [], W = tall ? 4 : 7; let z = 0; range(s.n).forEach((q) => { const p = (me + 1 + q) % s.n, mine = p === me, k = mine ? 1 : 0.72, a = s.row[p]; if (mine) z += 0.5; it.push({ id: `nm${p}`, k: 'text', x: -(W * 1.4 * k) / 2 - 0.9, z, w: 1.6, d: 0.55, t: names[p] }, { id: `nv${p}`, k: 'text', x: -(W * 1.4 * k) / 2 - 0.9, z: z + 0.55, w: 1.6, d: 0.5, t: s.st[p] === 'bust' ? '터졌어요' : s.st[p] === 'stay' ? `${this.val(a)} 멈춤` : this.val(a), fg: '#B04A2E' });
      it.push({ id: `ln${p}`, x: 0.5, z, w: W * 1.4 * k + 0.1, d: 1.95 * k, h: 0.02, c: mine ? '#FFE3A6' : '#F6D3A0' });
      a.forEach((c, i) => it.push({ id: `c${p}-${i}`, k: 'card', w: 1.3 * k, d: 1.8 * k, y: 0.03, x: ((i % W) - (W - 1) / 2) * 1.4 * k + 0.5, z: z + Math.floor(i / W) * 1.9 * k, t: c > 99 ? `+${c - 100}` : c, c: s.st[p] === 'bust' ? '#E6D8C6' : c > 99 ? '#F6C445' : '#FFFDF6', fg: ['#B04A2E', '#26795F', '#A8641C', '#7A4A2C'][c % 4] })); z += (Math.max(1, Math.ceil(a.length / W)) - 1) * 1.9 * k + 1.9 * (mine ? 1 : 0.76); });
    it.push({ id: 'deck', k: 'card', x: (W * 1.4) / 2 + 1.2, z: z - 2.2, back: true, h: 0.1 + s.deck.length * 0.008, a: '한 장 더 받기', ...(s.turn === me ? { go: 'hit' } : {}) }); void fan;
    const n = s.row[me]?.filter((v) => v < 100) || []; return { items: it, btn: [['한 장 더', { go: 'hit' }, true], ...(s.row[me]?.length ? [['멈추기', { go: 'stay' }]] : [])], say: s.turn === me ? (n.length ? `다시 나오면 안 되는 수: ${n.join(' ')}` : '첫 카드를 받아요') : '' };
  },
};
