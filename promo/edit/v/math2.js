// 연산 문제은행 — 「하루 36문제, 일주일이면?」 252문제 탑 → 그 많은 문제를 앱이 만들어 줘요. 촬영은 board/cine/math2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Gasoek One', st = '#4A2C18', D = duel(v, E, { C: 'math2', F, st, hi: '#FFD84A', X: 365, mx: 660 }), { film, head, S, T, K } = D, RED = '#E2533C', GR = '#2F8F74';
  const scenes = () => [
    S(0, 'mt1', (g, t, now, d) => { film(g, 0, t); head(g, ['하루에 [36문제]', '일주일이면?'], t + 0.2, 230, 132, { h: ['하루에', '[36문제]', '일주일이면?'], hs: 108, hy: 250 }); D.clock(g, t - (d - 2), 1690); }, { at: 0.05, sfx: [['whoosh', 0], ...K().day.map((q, i) => ['up', q, 0.45 + i * 0.05]), ...D.ticks(T()[1])] }),
    S(1, 'mt2', (g, t) => { film(g, T()[1], t); if (t > 1.9) { head(g, ['[252]문제!'], t - 1.9, 250, 190, { h: ['[252]', '문제!'], hs: 170, hy: 270 }); D.tag(g, '36 × 7 = [252]', t - 2.3, 1660, GR, { sz: 92, hs: 76, hy: 690 }); } }, { at: 2.0, sfx: [...[0, 1, 2, 3, 4, 5, 6].map((i) => ['hit', i * 0.27 + 0.28, 0.7 + i * 0.07]), ['whoosh2', 0.1], ['tada', 2.1]] }),
    S(2, 'mt3', (g, t) => { film(g, T()[2], t); head(g, ['언제 다 [만들지…?]'], t, 250, 128, { h: ['언제 다', '[만들지…?]'], hs: 116, hy: 260 }); }, { sfx: [['whoosh', 0]] }),
    S(3, 'mt4', (g, t) => { film(g, T()[3], t); head(g, ['[고르고] 누르면 끝!'], t, 240, 128, { h: ['[고르고]', '누르면 끝!'], hs: 116, hy: 260 }); }, { at: 0.1, sfx: [...K().pick.map((q) => ['pop', q - T()[3], 1.1]), ['hit', K().press - T()[3], 0.8], ['whoosh2', K().press - T()[3] + 0.05], ['tada', K().press - T()[3] + 0.5]] }),
    S(4, 'mt5', (g, t, now) => { film(g, T()[4], t); const q = now > K().ans; head(g, q ? ['[정답지]도 같이!'] : ['번호만 바꾸면 [새 문제]'], q ? now - K().ans : t, 220, 118, { h: q ? ['[정답지]도', '같이!'] : ['번호만', '바꾸면', '[새 문제]'], hs: 112, hy: 250 }); }, { at: 0.1, sfx: [...K().n.map((q) => ['whoosh2', q - T()[4], 0.9]), ['ding', K().ans - T()[4] + 0.5, 1.2], ['whoosh2', K().ans - T()[4]]] }),
    S(5, 'mt6', (g, t) => { film(g, T()[5], t); head(g, ['[초1]부터 [중3]까지!'], t, 240, 132, { h: ['[초1]부터', '[중3]까지!'], hs: 120, hy: 260 }); }, { at: 0.1, sfx: [['tada', 0.05], ['whoosh', 0.2], ['whoosh2', 0.8], ['whoosh', 1.5], ['sparkle', 0.4]] }),
    D.end('mt7', ['#CDEFE2', '#F9CF7E'], { name: ['연산', '문제은행'], top: '하루에 몇 문제 풀어 볼까?', say: ['학년과 단원만 고르면', '문제지와 정답지가 뚝딱'], hi: RED, btn: RED, hs: 0.3, hero: [Math.round((T()[1] + 3.2) * 30), [0, 0.2, 1, 0.75]], sz: 176, hsz: 138 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[1] - 0.3) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['하루에', '[36문제]', '일주일이면?'], 260, 200, 112, 9, { f: F, wt: 400, st, sw: 28, hi: '#FFD84A', lh: 150, max: 470 }); };
  return { clips: [D.clip], fonts: [F], qr: 'math2', music: 'parking', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
