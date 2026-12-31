import { range, int, sum, tell, SEAT, HUE } from '../js/core.js';
const LEN = 21, EGG = { 6: 3, 13: 5, 20: 7 };
export default {
  id: 'turtle-dice', name: '거북이 섬 한 바퀴', cat: 'math', icon: '🐢', color: '#CDE9D6', place: 'sea', n: [2, 4], fast: true, line: '주사위를 더 굴릴지 멈출지 골라 거북이를 옮겨요',
  how: ['주사위를 하나씩, 세 개까지 굴려요. 한 번 굴릴 때마다 멈출지 더 굴릴지 정해요.', '나온 수의 합에 굴린 주사위 개수를 곱한 만큼 나아가요.', '합이 7을 넘으면 물에 빠져 출발점으로 돌아가요.', '한 칸에 거북이가 모이면 위로 올라타요. 아래 거북이가 움직이면 위 거북이도 함께 가요.', '섬에 닿으면 알을 받아요. 알을 가장 많이 모으면 이겨요.'],
  setup({ n, level }) { return { at: Array(n).fill(0), up: range(n), d: [], goal: level === 'easy' ? 15 : 21 }; },
  moves: (s) => (s.d.length === 0 ? ['roll'] : s.d.length < 3 ? ['roll', 'go'] : ['go']),
  play(s, m, r) {
    const p = s.turn; if (m === 'roll') { const v = int(r, 6) + 1; s.d.push(v); if (sum(s.d) > 7) { tell(s, 'bad', `t${p}`, `합이 ${sum(s.d)}! 풍덩`); s.at[p] = 0; s.up[p] = Math.max(-1, ...s.up.filter((_, i) => i !== p && s.at[i] === 0)) + 1; s.d = []; s.turn = (p + 1) % s.n; } return; }
    const step = sum(s.d) * s.d.length, from = s.at[p], ride = from ? range(s.n).filter((i) => s.at[i] === from && s.up[i] >= s.up[p]).sort((a, b) => s.up[a] - s.up[b]) : [p]; let to = from + step, win = false; if (to >= LEN) { win = true; to = 0; } const base = to ? Math.max(-1, ...range(s.n).filter((i) => !ride.includes(i) && s.at[i] === to).map((i) => s.up[i])) + 1 : 0; ride.forEach((i, k) => { s.at[i] = to; s.up[i] = to ? base + k : i; }); s.d = [];
    if (win) { const top = ride.at(-1), v = 3 + int(r, 5); s.score[top] += v; tell(s, 'good', top, `섬 도착! 알 ${v}개`); if (s.score[top] >= s.goal) { s.over = true; return; } } s.turn = (p + 1) % s.n;
  },
  bot(s, L, r, lv) { if (L.length < 2) return L[0]; const t = sum(s.d), k = s.d.length, safe = Math.max(0, 7 - t) / 6, now = t * k, more = safe * (t + (7 - t + 1) / 2) * (k + 1), p = s.turn; return more > now + (lv === 'easy' ? 0 : s.at[p] * 0.35 * (1 - safe)) ? 'roll' : 'go'; }, chip: (s, i) => `🥚${s.score[i]}`,
  draw(s, { me, tall }) {
    const it = [], R = tall ? [3.3, 4.6] : [6.2, 3], pos = (i) => { const a = (i / LEN) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * R[0], Math.sin(a) * R[1]]; }; it.push({ id: 'sea', k: 'isle', w: tall ? 5 : 6.4, x: 0, z: 0 }); range(LEN).forEach((i) => { const [x, z] = pos(i); it.push({ id: `c${i}`, k: 'step', w: i ? (tall ? 1.16 : 1.3) : tall ? 1.5 : 2, pk: i + 1, x, z, t: i || '출발' }); });
    const n = {}; s.at.forEach((a, p) => { const [x, z] = pos(a), k = a ? s.up[p] : 0; const b = (a / LEN) * Math.PI * 2 - Math.PI / 2; it.push({ id: `t${p}`, k: 'turtle', w: 1.12, x: a ? x : x + (p - (s.n - 1) / 2) * 0.95, z: a ? z : z - 0.62, y: 0.17 + k * 0.36, ry: -Math.atan2(Math.cos(b) * R[1], -Math.sin(b) * R[0]), c: SEAT[p], puff: 'water', a: `${p + 1}번 거북이` }); void n; }); s.d.forEach((v, i) => it.push({ id: `d${i}`, k: 'die', w: 1.05, x: (i - 1) * 1.35, z: -0.3, y: 0.08, pips: v, c: '#FFFDF6' })); it.push({ id: 'sum', k: 'text', x: 0, z: 0.95, y: 0.07, w: tall ? 3.4 : 4.2, d: 0.7, t: s.d.length ? `${sum(s.d)} × ${s.d.length} = ${sum(s.d) * s.d.length}칸` : '주사위를 굴려요' }); void HUE; void EGG;
    return { items: it, btn: [...(s.d.length < 3 ? [['주사위 굴리기', { go: 'roll' }, true]] : []), ...(s.d.length ? [[`${sum(s.d) * s.d.length}칸 가기`, { go: 'go' }]] : [])], say: s.turn === me ? (s.d.length ? `합이 7을 넘으면 안 돼요. 지금 ${sum(s.d)}` : '첫 주사위를 굴려요') : '' };
  },
};
