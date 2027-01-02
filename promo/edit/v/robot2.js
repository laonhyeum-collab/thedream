// 블록 로봇 교실 미로 — 「성공일까, 실패일까?」 깃발에 왔는데 실패 → 블록 두 개를 더해 진짜 성공. 촬영은 board/cine/robot2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Black Han Sans', st = '#3A2413', D = duel(v, E, { C: 'robot2', F, st, hi: '#FFD83D' }), { film, head, S, T, K } = D, { clamp, back } = E, GR = '#2F8F4E', RED = '#D9402B';
  const A1 = ['→', '→', '↓', '↓', '→', '→'], A2 = ['→', '→', '↓', '↓', '←', '→', '→', '→'], ROT = { '→': 0, '↓': Math.PI / 2, '←': Math.PI, '↑': -Math.PI / 2 };
  const arrow = (g, d, z, col) => { const c = g.c; c.save(); c.rotate(ROT[d]); c.strokeStyle = c.fillStyle = col; c.lineWidth = z * 0.17; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-z * 0.27, 0); c.lineTo(z * 0.25, 0); c.moveTo(z * 0.02, -z * 0.23); c.lineTo(z * 0.27, 0); c.lineTo(z * 0.02, z * 0.23); c.stroke(); c.restore(); };
  // 명령 블록 줄. on: 지금 실행하는 블록, fresh: 새로 넣은 블록, hole: 물음표 자리
  const blocks = (g, L, t, { on = -1, fresh = [], y = 1610 } = {}) => { const per = v ? L.length : 4, z = v ? (L.length > 6 ? 112 : 142) : 128, gap = z * 1.1; L.forEach((d, i) => { const k = back((t - i * 0.05) / 0.22), r = Math.floor(i / per), x = D.x0 + (i % per - (per - 1) / 2) * gap, yy = (v ? y : 560) + r * gap; if (k <= 0) return; const now = i === on, q = d === '?'; g.at(x, yy, k * (now ? 1.18 : 1), 0, () => { g.box(-z / 2, -z / 2 + 8, z, z, z * 0.24, 'rgba(40,20,8,.5)'); g.box(-z / 2, -z / 2, z, z, z * 0.24, now ? '#FFD83D' : fresh.includes(i) ? RED : q ? '#fff' : i < on ? '#B9D8BF' : GR, { line: q ? RED : '#fff', lw: 6 }); if (q) g.text('?', 0, 4, z * 0.7, { f: F, wt: 400, col: RED }); else arrow(g, d, z, now || i < on ? st : '#fff'); }); }); };
  const at = (now, t0, n) => Math.min(n - 1, Math.floor((now - t0) / K().U) - 1);
  const scenes = () => [
    S(0, 'rb1', (g, t, now, d) => { film(g, 0, t); head(g, ['[성공]일까, [실패]일까?'], t + 0.2, 330, 118, { h: ['[성공]일까,', '[실패]일까?'], hs: 118, hy: 200 }); blocks(g, A1, t - 0.4); D.clock(g, t - (d - 2), 1330, 3, 540, 905); }, { at: 0.05, sfx: [['whoosh', 0], ...[0, 1, 2, 3, 4, 5].map((i) => ['pop', 0.4 + i * 0.07]), ...D.ticks(T()[1])] }),
    S(1, 'rb2', (g, t, now) => { film(g, T()[1], t); if (t < 0.9) head(g, ['[출발!]'], t, 330, 210, { hs: 170 }); blocks(g, A1, 9, { on: at(now, K().r1, 6) }); }, { at: 0, sfx: [['up', 0, 0.8], ...A1.map((_, i) => ['pop2', 0.15 + 0.45 * (i + 1), 0.9])] }),
    S(2, 'rb3', (g, t, now) => { g.shake(clamp(1 - Math.abs(t - 1.5) / 0.35) * 24); film(g, T()[2], t); if (t < 1.4) head(g, ['도착! [그런데…]'], t, 330, 140, { h: ['도착!', '[그런데…]'] }); else head(g, ['[실패?!]'], t - 1.4, 340, 230, { hi: '#FF7A5C', hs: 180 }); }, { sfx: [['ding', 0.05], ['no', 1.4, 1.2]] }),
    S(3, 'rb4', (g, t, now) => { film(g, T()[3], t); head(g, ['[별]을 두고 왔네!'], t, 330, 140, { h: ['[별]을', '두고 왔네!'] }); }, { sfx: [['whoosh2', 0.1], ['sparkle', 0.7]] }),
    S(4, 'rb5', (g, t, now, d) => { film(g, T()[4], t); head(g, ['[블록 2개]만 더하면?'], t, 330, 122, { h: ['[블록 2개]만', '더하면?'], hs: 110, hy: 200 }); blocks(g, ['→', '→', '↓', '↓', '?', '?', '→', '→'], t - 0.1); D.clock(g, t - (d - 2), 1330, 3, 540, 905); }, { sfx: [['pop', 0.1], ['pop', 0.4], ...D.ticks(T()[5] - T()[4])] }),
    S(5, 'rb6', (g, t, now) => { film(g, T()[5], t); head(g, ['[← →] 를 넣으면!'], t, 330, 130, { h: ['[← →]', '를 넣으면!'], hy: 200 }); blocks(g, A2, 9, { on: at(now, K().r2, 8), fresh: [4, 5] }); }, { sfx: [...A2.map((_, i) => ['pop2', 0.15 + 0.45 * (i + 1), 0.9]), ['sparkle', 0.15 + 0.45 * 5 + 0.3]] }),
    S(6, 'rb7', (g, t, now) => { film(g, T()[6], t); head(g, ['[진짜 성공!]'], t, 340, 200, { h: ['[진짜]', '[성공!]'], hs: 170 }); }, { sfx: [['tada', 0.05], ['boom', 0, 0.5]] }),
    D.end('rb8', ['#BFE8B0', '#6FBF73'], { name: ['블록 로봇', '교실 미로'], top: '다음 길은 여러분 차례!', say: ['화살표 블록으로', '말랑 친구의 길 찾기'], hi: RED, btn: RED, hero: [70, [0, 0.14, 1, 0.56]], sz: 150, hsz: 118 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[2] + 0.9) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['성공일까,', '[실패일까?]'], 340, 190, 130, 9, { f: F, wt: 400, st, sw: 28, hi: '#FFD83D', lh: 155, max: 620 }); A1.forEach((d, i) => g.at(130 + (i % 3) * 175, 480 + Math.floor(i / 3) * 150, 1, 0, () => { g.box(-70, -66, 140, 132, 32, GR, { line: '#fff', lw: 6, sh: 16 }); arrow(g, d, 130, '#fff'); })); };
  return { clips: [D.clip], fonts: [F], qr: 'robot-maze', music: 'robot', scenes, thumb, mix: { app: 0, music: 0.6 } };
};
