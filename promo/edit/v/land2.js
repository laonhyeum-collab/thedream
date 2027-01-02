// 에듀랜드 — 「말랑이 여덟, 모두 데려올 수 있을까?」 부르면 졸졸 따라오는 친구를 모아 섬을 한 바퀴 돌아요. 촬영은 board/cine/land2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Jua', st = '#6B2A12', D = duel(v, E, { C: 'land2', F, st, hi: '#FFE45C', X: 360, mx: 640 }), { film, head, S, T } = D, RED = '#E2452F', GOT = [0.07, 0.97, 1.5, 2.43, 2.9, 3.9, 4.67];   // 한 마리씩 따라붙은 때(촬영 기록)
  const count = (g, u, y = 1600) => { const n = GOT.filter((q) => q <= u).length, last = GOT[n - 1] ?? 0; if (n) D.tag(g, `[${n}]마리`, Math.min(0.3, 0.12 + u - last), y, RED, { sz: 130, hs: 100, hy: 560 }); };
  const pops = (a, b) => GOT.filter((q) => q >= a && q < b).map((q, i) => ['pop2', q - a + 0.02, 0.9 + GOT.indexOf(q) * 0.09]);
  const scenes = () => { const b = T()[2] - T()[1]; return [
    S(0, 'ld1', (g, t) => { film(g, 0, t); head(g, ['말랑이 [여덟,]', '다 데려올까?'], t + 0.2, 250, 160, { h: ['말랑이 [여덟,]', '다 데려올까?'], hs: 118, hy: 190 }); }, { at: 0.05, sfx: [['whoosh', 0], ['pop', 0.3]] }),
    S(1, 'ld2', (g, t) => { film(g, T()[1], t); head(g, ['부르면 [졸졸졸]'], t, 260, 170, { h: ['부르면', '[졸졸졸]'], hs: 140, hy: 190 }); count(g, t); }, { at: 0.1, sfx: pops(0, b) }),
    S(2, 'ld3', (g, t) => { film(g, T()[2], t); head(g, ['[친구가] 늘어난다!'], t, 260, 150, { h: ['[친구가]', '늘어난다!'], hs: 132, hy: 190 }); count(g, t + b); }, { sfx: [['whoosh2', 0], ...pops(b, 9)] }),
    S(3, 'ld4', (g, t, now, d) => { film(g, T()[3], t); head(g, ['[마지막 한 마리]는', '저 멀리!'], t, 250, 146, { h: ['[마지막]', '한 마리는', '저 멀리!'], hs: 116, hy: 170 }); D.clock(g, t - (d - 2), 1330); }, { at: 0.15, sfx: [['riser', 0.2, 0.6], ...D.ticks(T()[4] - T()[3])] }),
    S(4, 'ld5', (g, t) => { film(g, T()[4], t); head(g, ['[여덟] 다 모였다!'], t, 260, 170, { h: ['[여덟]', '다 모였다!'], hs: 140, hy: 190 }); if (t > 0.5) D.tag(g, '[8]마리', t - 0.5, 1600, RED, { sz: 150, hs: 110, hy: 560 }); }, { at: 0.1, sfx: [['tada', 0.05], ['pop2', 0.5, 1.6], ['sparkle', 0.6]] }),
    S(5, 'ld6', (g, t) => { film(g, T()[5], t); head(g, ['놀이 마을이 [일곱!]'], t, 260, 156, { h: ['놀이 마을이', '[일곱!]'], hs: 120, hy: 190 }); }, { at: 0.3, sfx: [['up', 0, 0.8], ['whoosh', 0.3], ['sparkle', 1.6]] }),
    D.end('ld7', ['#FFF0C9', '#F7BE6A'], { name: '에듀랜드', top: '어느 마을부터 가 볼까?', say: ['걸어 다니며 고르는', '놀이 마을'], hi: RED, btn: RED, hero: [Math.round((T()[5] - 0.5) * 30), [0, 0.3, 1, 0.68]], sz: 210, hsz: 190 }),
  ]; };
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[5] - 0.9) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['[여덟]', '다 모였다!'], 300, 200, 150, 9, { f: F, wt: 400, st, sw: 30, hi: '#FFE45C', lh: 180, max: 560 }); };
  return { clips: [D.clip], fonts: [F], qr: 'eduland', music: 'yard', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
