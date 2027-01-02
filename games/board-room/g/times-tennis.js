import { range, int, tell, next, SEAT } from '../js/core.js';
const NUMS = [...new Set(range(9, 1).flatMap((a) => range(9, 1).map((b) => a * b)))].sort((a, b) => a - b);
export default {
  id: 'times-tennis', name: '곱셈 테니스', cat: 'math', icon: '🎾', color: '#DCEBAE', place: 'gym', n: [2, 2], line: '곱셈으로 공을 상대에게서 먼 칸으로 보내요',
  how: ['아래 숫자 줄에서 표시 하나를 옮겨 두 수를 정해요.', '두 수를 곱한 답이 적힌 칸으로 공이 날아가요.', '상대 선수는 가로, 세로, 대각선으로 두 칸까지만 달려가 공을 받을 수 있어요.', '못 받으면 내가 1점을 얻어요.', '목표 점수(쉬움 3점, 보통 4점, 어려움 5점)에 먼저 닿으면 이겨요.'],
  setup({ level }) { return { a: 3, b: 6, man: [[2, 1], [2, 1]], ball: null, goal: { easy: 3, mid: 4, hard: 5 }[level], rally: 0 }; },
  /** 답이 적힌 6×6 코트: 곱의 답 36가지 */
  moves(s) { const L = []; for (let v = 1; v < 10; v++) { if (v !== s.a) L.push([v, s.b]); if (v !== s.b) L.push([s.a, v]); } return L.filter((m, i) => L.findIndex((q) => q[0] === m[0] && q[1] === m[1]) === i); },
  spot(v) { const i = NUMS.indexOf(v); return [i % 6, Math.floor(i / 6)]; }, far(m, q) { return Math.max(Math.abs(m[0] - q[0]), Math.abs(m[1] - q[1])); },
  play(s, m) { const p = s.turn, o = 1 - p, v = m[0] * m[1], q = this.spot(v); s.a = m[0]; s.b = m[1]; s.ball = q; s.rally++; const d = this.far(s.man[o], q); if (d <= 2) s.man[o] = q; else { s.score[p]++; tell(s, 'good', p, `${m[0]} × ${m[1]} = ${v} 득점!`); s.man = [[2, 2], [2, 2]]; s.rally = 0; if (s.score[p] >= s.goal) { s.over = true; return; } } if (s.rally > 40) { s.rally = 0; s.man[o] = [0, 0]; } next(s); },
  rate(s, p) { return s.score[p] * 20 - s.score[1 - p] * 20 + (s.ball ? this.far(s.man[p], [2, 2]) * -1 + this.far(s.man[1 - p], [2, 2]) : 0); }, deep: 2,
  draw(s, { me, ui, tall }) {
    const it = [], u = 1.18; NUMS.forEach((v, i) => { const x = (i % 6) - 2.5, z = Math.floor(i / 6); it.push({ id: `c${i}`, x: x * u, z: z * u, w: u * 0.95, d: u * 0.95, h: 0.16, c: (i + Math.floor(i / 6)) % 2 ? '#8CC06A' : '#A5D07F', t: v, fg: '#234A20' }); }); const at = ([x, z]) => ({ x: (x - 2.5) * u, z: z * u }); s.man.forEach((q, p) => { const a = at(q); it.push({ id: `m${p}`, k: 'pawn', w: 0.62, c: SEAT[p], x: a.x + (p ? 0.28 : -0.28), z: a.z, y: 0.16 }); }); if (s.ball) { const a = at(s.ball); it.push({ id: 'ball', k: 'ball', w: 0.42, c: '#F6E04A', x: a.x, z: a.z + 0.36, y: 0.16 }); }
    const w = tall ? 0.78 : 0.92, my = s.turn === me, z = 6 * u + 0.5; [['a', s.a], ['b', s.b]].forEach(([k, v], j) => range(9, 1).forEach((n) => { const on = n === v, go = k === 'a' ? [n, s.b] : [s.a, n]; it.push({ id: `${k}${n}`, x: (n - 5) * w, z: z + j * 1.05, w: w * 0.94, d: 0.92, h: on ? 0.34 : 0.18, c: on ? '#FFC93C' : '#FFFDF6', t: n, ...(my && !on ? { go, a: `${go[0]} 곱하기 ${go[1]}` } : {}) }); })); void ui; return { items: it, say: my ? `지금 ${s.a} × ${s.b}. 수 하나를 바꿔 공을 보내요` : '' };
  },
};
