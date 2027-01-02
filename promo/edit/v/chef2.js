// 냉장고 셰프 — 「식빵이 없는데 토스트가 될까?」 앱이 식빵 자리를 모닝빵으로 바꿔 줘요. 촬영은 board/cine/chef2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Yeon Sung', F2 = 'Jua', st = '#6B3410', D = duel(v, E, { C: 'chef2', F, st, hi: '#FFD93D', X: 400, mx: 680 }), { film, head, S, T, K } = D, RED = '#DD4326', GR = '#2F8A4A';
  const scenes = () => [
    S(0, 'ch1', (g, t) => { film(g, 0, t); head(g, ['식빵이 [없는데]', '토스트?'], t + 0.2, 290, 170, { hs: 150, hy: 220 }); }, { at: 0.05, sfx: [['whoosh', 0], ['pop', 0.15]] }),
    S(1, 'ch2', (g, t) => { film(g, T()[1], t); head(g, ['[다섯 개]뿐!'], t - 0.5, 300, 190, { hs: 160, hy: 260 }); }, { at: 0.1, sfx: [['whoosh2', 0.1], ...[0, 1, 2, 3, 4].map((i) => ['pop', K().fly - T()[1] + 0.5 + i * 0.28])] }),
    S(2, 'ch3', (g, t, now, d) => { film(g, T()[2], t); head(g, ['식빵 대신 [뭘?]'], t, 222, 138, { h: ['식빵 대신', '[뭘 쓸까?]'], hs: 130, hy: 170 }); D.clock(g, t - (d - 2), 1060); }, { sfx: [['page', 0.05], ...D.ticks(T()[3] - T()[2])] }),
    S(3, 'ch4', (g, t, now) => { const k = now - K().hop - 0.5; film(g, T()[3], t); if (k > 0) head(g, ['[모닝빵!]'], k, 220, 150, { hs: 170, hy: 200 }); if (now > K().flip) D.tag(g, '재료가 [다 있어요!]', now - K().flip, 1060, GR, { f: F2, sz: 96, hs: 62, hy: 400, hi: '#FFE98A' }); }, { at: 0.55, sfx: [['whoosh', 0.1], ['pop2', 0.6, 1.3], ['ok', K().flip - T()[3], 1.1]] }),
    S(4, 'ch5', (g, t) => { film(g, T()[4], t); const L = ['모닝빵', '[양배추] 계란', '[햄]', '[치즈]', '[케첩] 찍!', '[덮어요!]'], i = K().lay.findLastIndex((a) => t >= a + 0.2); if (i >= 0) head(g, [L[i]], t - K().lay[i] - 0.05, 300, 200, { hs: 160, hy: 260 }); }, { at: 0.65, sfx: K().lay.map((a, i) => [i === 5 ? 'boom' : 'pop2', a + 0.3, i === 5 ? 0.6 : 1.2]) }),
    S(5, 'ch6', (g, t) => { film(g, T()[5], t); head(g, ['[완성!]'], t, 300, 260, { hs: 210, hy: 270 }); }, { sfx: [['tada', 0.05], ['sizzle', 0, 0.5]] }),
    D.end('ch7', ['#FFF0BF', '#F5B95A'], { f: F2, name: '냉장고 셰프', top: '우리 집 냉장고엔 뭐가 있지?', say: ['가진 재료로 찾는', '오늘의 레시피'], hi: RED, btn: RED, hero: [Math.round((T()[6] - 0.9) * 30), [0, 0.38, 1, 0.62]], sz: 176, hsz: 150 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[5] - 0.15) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['식빵 없이', '[토스트?]'], 330, 240, 170, 9, { f: F, wt: 400, st, sw: 30, hi: '#FFD93D', lh: 190, max: 600 }); };
  return { clips: [D.clip], fonts: [F, F2], qr: 'chef', music: 'chef', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
