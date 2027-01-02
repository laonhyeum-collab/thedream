// 픽셀 마법사 연구소 — 「별 16개를 블록 15개로?」 46개 탑이 15개로 줄어드는 승부. 촬영은 board/cine/pixel2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Galmuri11', st = '#2F4410', D = duel(v, E, { C: 'pixel2', F, st, hi: '#FFD93D', wt: 700 }), { film, head, S, T, K } = D, { clamp, back } = E;
  const star = (g, x, y, r, on) => { g.at(x, y, r / 60, 0, () => { g.text('★', 0, 0, 150, { f: 'Jua', wt: 400, col: on ? '#FFC93C' : '#D9D3C4', st: '#4A3426', sw: 16 }); }); };
  const count = (g, n, t, o = {}) => { const k = back(t / 0.25); if (k > 0) g.at(D.x0, v ? o.y || 1650 : 690, k * (v ? 1 : 0.8), 0, () => { g.box(-330, -95, 660, 190, 30, '#FFFDF3', { line: '#4A3426', lw: 12, sh: 22 }); g.text('블록', -185, 6, 74, { f: F, wt: 700, col: '#4A3426' }); g.text(`${n}개`, 95, 6, 118, { f: F, wt: 700, col: o.col || '#4A3426', max: 340 }); }); };
  const stars = (g, n, t, y = 1450) => [0, 1, 2].forEach((i) => { const k = back((t - i * 0.16) / 0.25); if (k > 0) star(g, D.x0 + (i - 1) * (v ? 180 : 150), v ? y : 520, (v ? 60 : 50) * k, i < n); });
  const scenes = () => [
    S(0, 'px1', (g, t) => { film(g, 0, t); head(g, ['별 16개를', '[블록 15개]로?'], t + 0.2, 290, 128, { h: ['별 16개를', '[블록 15개]로?'], hs: 82 }); }, { at: 0.05, sfx: [['whoosh', 0], ['pop', 0.3]] }),
    S(1, 'px2', (g, t, now) => { film(g, T()[1], t); const n = clamp(Math.floor((now - K().run1) / K().g1) + 1, 0, 46); head(g, ['하나씩 놓으면…'], t, 250, 112, { hs: 84, hy: 300 }); if (n) count(g, n, t - 0.15, { col: n > 15 ? '#D9402F' : '#4A3426', y: 440 }); }, { at: 0.05, sfx: [...Array(15)].map((_, i) => ['tock', 0.15 + i * 0.2, 0.9]) }),
    S(2, 'px3', (g, t) => { film(g, T()[2], t); head(g, ['[46개]나 썼어!'], t, 250, 128, { h: ['[46개]나', '썼어!'], hs: 104, hy: 190 }); stars(g, 2, t - 0.7, 650); count(g, 46, 9, { col: '#D9402F', y: 440 }); }, { sfx: [['boom', 0, 0.6], ['pop', 0.7], ['pop', 0.86], ['no', 1.1]] }),
    S(3, 'px4', (g, t, now, d) => { film(g, T()[3], t); head(g, ['[15개]로 줄이려면?'], t, 250, 112, { h: ['[15개]로', '줄이려면?'], hs: 104 }); D.clock(g, t - (d - 2), 1640); }, { sfx: D.ticks(T()[4] - T()[3]) }),
    S(4, 'px5', (g, t, now) => { film(g, T()[4], t); head(g, ['반복 속에 [또 반복!]'], t, 210, 104, { h: ['반복 속에', '[또 반복!]'], hs: 104 }); }, { at: 0.1, sfx: [['boom', 0, 0.7], ...[...Array(5)].map((_, i) => ['pop2', 0.4 + i * 0.13, 0.9]), ['up', K().run2 - T()[4]], ...[...Array(16)].map((_, i) => ['pop', K().run2 - T()[4] + [0, 3, 6, 9, 18, 21, 24, 27, 36, 39, 42, 45, 54, 57, 60, 63][i] * K().g2, 0.7])] }),
    S(5, 'px6', (g, t) => { film(g, T()[5], t); head(g, ['[딱 15개!]'], t, 330, 190, { hs: 120 }); stars(g, 3, t - 0.3); count(g, 15, 9, { col: '#3F7D12' }); }, { sfx: [['tada', 0.05], ['pop', 0.3], ['pop', 0.46], ['pop', 0.62]] }),
    D.end('px7', ['#E9F2C4', '#9CC75E'], { name: ['픽셀 마법사', '연구소'], top: '나는 몇 개로 그릴까?', say: ['블록으로 그림을 그리는', '코딩 놀이터'], hi: '#D9402F', btn: '#4F7A17', hero: [45, [0, 0.14, 1, 0.56]], sz: 128, hsz: 104 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[3] - 0.5) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['블록 46개를', '[15개로!]'], 330, 210, 100, 9, { f: F, wt: 700, st, sw: 26, hi: '#FFD93D', lh: 130, max: 600 }); };
  return { clips: [D.clip], fonts: [F, 'Jua'], qr: 'pixel', music: 'pixel', scenes, thumb, mix: { app: 0, music: 0.55 } };
};
