// 꼬마 그림책 작가 — 「생쥐가 호랑이를 만나면?」 블록 하나(숨기 → 커지기)로 결말이 뒤집혀요. 촬영은 board/cine/book2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Dongle', st = '#5B3216', D = duel(v, E, { C: 'book2', F, st, hi: '#FFE063', wt: 700, X: 350, mx: 640 }), { film, head, S, T, K } = D, RED = '#D9422E', GR = '#2F8F78';
  const scenes = () => [
    S(0, 'bk1', (g, t) => { film(g, 0, t); head(g, ['생쥐가 [호랑이]를', '만나면?'], t + 0.2, 220, 215, { h: ['생쥐가 [호랑이]를', '만나면?'], hs: 160, hy: 170 }); }, { at: 0.05, sfx: [['page', 0], ['whoosh', 0.05], ...[0, 1, 2].map((i) => ['hit', K().go + 0.1 + i * 0.38, 0.5])] }),
    S(1, 'bk2', (g, t) => { film(g, T()[1], t); head(g, ['[뿅!] 숨었다'], t, 260, 260, { h: ['[뿅!]', '숨었다'], hs: 190, hy: 190 }); }, { at: 0.15, sfx: [['pop2', 0.05, 1.3], ['whoosh2', 0.1]] }),
    S(2, 'bk3', (g, t, now) => { film(g, T()[2], t); head(g, ['블록 [하나만] 바꿔!'], t, 200, 205, { h: ['블록 [하나만]', '바꿔!'], hs: 165, hy: 170 }); }, { at: 0.05, sfx: [['page', 0], ['whoosh', K().swap - T()[2]], ['ding', K().swap - T()[2] + 1.25]] }),
    S(3, 'bk4', (g, t, now, d) => { film(g, T()[3], t); head(g, ['이제 [어떻게 될까?]'], t, 220, 205, { h: ['이제', '[어떻게 될까?]'], hs: 165, hy: 170 }); D.clock(g, t - (d - 2), 1740); }, { sfx: [['page', 0.05], ...D.ticks(T()[4] - T()[3])] }),
    S(4, 'bk5', (g, t) => { film(g, T()[4], t); if (t < 1.9) head(g, ['[쑥!] 쑥! 쑥!'], t, 260, 270, { h: ['[쑥!]', '쑥! 쑥!'], hs: 190, hy: 190 }); else head(g, ['호랑이가 [도망가요!]'], t - 1.9, 240, 205, { h: ['호랑이가', '[도망가요!]'], hs: 165, hy: 180 }); }, { at: 0.05, sfx: [0, 1, 2, 3].map((i) => ['up', i * 0.45, 0.8 + i * 0.15]).concat([['whoosh', 0.95], ['sparkle', 1.9]]) }),
    S(5, 'bk6', (g, t) => { film(g, T()[5], t); head(g, ['[결말]이 뒤집혔다!'], t, 240, 220, { h: ['[결말]이', '뒤집혔다!'], hs: 180, hy: 180 }); if (t > 0.6) { D.tag(g, '숨기  →  [커지기]', t - 0.6, 1720, GR, { sz: 150, hs: 100, hy: 560 }); } }, { at: 0.15, sfx: [['tada', 0.05], ['pop', 0.6]] }),
    D.end('bk7', ['#FFEBC4', '#F2B880'], { name: ['꼬마 그림책', '작가'], top: '내 이야기는 어떻게 끝날까?', say: ['그림 블록으로 움직이는', '나만의 그림책'], hi: RED, btn: RED, hero: [Math.round((T()[5] - 0.6) * 30), [0, 0.28, 1, 0.7]], sz: 230, hsz: 200 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[5] - 1.0) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['생쥐가', '[커졌다!]'], 300, 190, 210, 9, { f: F, wt: 700, st, sw: 30, hi: '#FFE063', lh: 190, max: 560 }); };
  return { clips: [D.clip], fonts: [F], qr: 'picture-book', music: 'book', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
