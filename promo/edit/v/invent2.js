// 세상에 없던 앱 발명 — 「커지게 해 줘」라고만 했더니? 말 한마디를 더하면 앱이 돼요. 촬영은 board/cine/invent2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Jua', st = '#4B2410', D = duel(v, E, { C: 'invent2', F, st, hi: '#FFD84A', X: 365, mx: 660 }), { film, head, S, T, K } = D, RED = '#E2533C', GR = '#2F8F74';
  const scenes = () => [
    S(0, 'iv1', (g, t) => { film(g, 0, t); head(g, ['[커지게 해 줘!]', '그랬더니…'], t + 0.2, 240, 136, { h: ['[커지게]', '[해 줘!]', '그랬더니…'], hs: 120, hy: 260 }); }, { at: 0.1, sfx: [['whoosh', 0], ...Array.from({ length: 10 }, (_, i) => ['tick', 0.15 + i * 0.07, 0.5]), ['pop', K().on], ['up', K().on + 0.15, 0.8]] }),
    S(1, 'iv2', (g, t) => { film(g, T()[1], t); head(g, ['안 [멈춰!]'], t, 220, 170, { h: ['안', '[멈춰!]'], hs: 150, hy: 250 }); }, { at: 0.1, sfx: [['up', 0, 0.6], ['up', 0.7, 0.75], ['up', 1.4, 0.9], ['hit', 1.72, 1.2], ['hit', 1.95, 0.8]] }),
    S(2, 'iv3', (g, t, now, d) => { film(g, T()[2], t); head(g, ['[무슨 말]이 빠졌을까?'], t, 240, 124, { h: ['[무슨 말]이', '빠졌을까?'], hs: 120, hy: 260 }); D.clock(g, t - (d - 2), 490); }, { sfx: [['whoosh', 0], ...D.ticks(T()[3] - T()[2])] }),
    S(3, 'iv4', (g, t) => { film(g, T()[3], t); head(g, ['[언제] 커질지 말하기!'], t, 240, 126, { h: ['[언제] 커질지', '말하기!'], hs: 112, hy: 260 }); }, { at: 0.15, sfx: [['ding', 0.1], ...Array.from({ length: 12 }, (_, i) => ['tick', 0.1 + i * 0.07, 0.5]), ['pop', T()[4] - T()[3] - 0.9]] }),
    S(4, 'iv5', (g, t, now) => { film(g, T()[4], t); head(g, ['맞힐 때마다 [쑥!]'], t, 240, 136, { h: ['맞힐 때마다', '[쑥!]'], hs: 120, hy: 260 }); }, { at: 0.1, sfx: [...K().k.map((q, i) => ['ding', q - T()[4], 0.9 + (i % 3) * 0.12]), ['tada', K().l2 - T()[4], 1.1], ['tada', K().l3 - T()[4], 1.2]] }),
    S(5, 'iv6', (g, t) => { film(g, T()[5], t); head(g, ['말이 또렷하면', '[앱이 된다!]'], t, 240, 136, { h: ['말이 또렷하면', '[앱이 된다!]'], hs: 112, hy: 230 }); if (t > 0.7) D.tag(g, '퀴즈 + 성장 + 공룡 = [공룡 박사 RPG]', t - 0.7, 1690, GR, { sz: 58, hs: 44, hy: 580, pad: 36 }); }, { at: 0.2, sfx: [['tada', 0.05], ['sparkle', 0.3], ['pop', 0.7]] }),
    D.end('iv7', ['#FFE7C4', '#F5AE6A'], { name: ['세상에 없던', '앱 발명'], top: '너라면 어떤 앱을 만들래?', say: ['발명 카드로 기획하고', 'AI에게 또렷하게 말해요'], hi: RED, btn: RED, hs: 0.3, hero: [Math.round((T()[1] + 1.9) * 30), [0, 0.1, 1, 0.62]], sz: 150, hsz: 130 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[1] + 1.95) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['커지게', '해 줬더니', '[지붕이?!]'], 250, 190, 116, 9, { f: F, wt: 400, st, sw: 28, hi: '#FFD84A', lh: 140, max: 470 }); };
  return { clips: [D.clip], fonts: [F], qr: 'invent2', music: 'parking', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
