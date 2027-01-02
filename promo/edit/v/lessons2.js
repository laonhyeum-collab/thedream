// 수업 교안 — 「파일 어디 있어요?」 손 열두 개, 몇 초면 내려갈까? 텔레비전 QR 하나로 끝. 촬영은 board/cine/lessons2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Bagel Fat One', st = '#4A2C18', D = duel(v, E, { C: 'lessons2', F, st, hi: '#FFD84A', X: 350, mx: 620 }), { film, head, S, T, K } = D, RED = '#E2533C', GR = '#3E8F4E';
  const scenes = () => [
    S(0, 'ls1', (g, t) => { film(g, 0, t); head(g, ['선생님~', '[파일 어디 있어요?]'], t + 0.2, 230, 120, { h: ['선생님~', '[파일 어디]', '[있어요?]'], hs: 110, hy: 270 }); }, { at: 0.1, sfx: [['whoosh', 0], ...K().ask.map((q, i) => ['pop', q, 0.7 + (i % 4) * 0.12])] }),
    S(1, 'ls2', (g, t, now, d) => { film(g, T()[1], t); head(g, ['손 [열두 개!]', '몇 초면 내려갈까?'], t, 220, 120, { h: ['손 [열두 개!]', '몇 초면', '내려갈까?'], hs: 104, hy: 260 }); D.clock(g, t - (d - 2), 1700); }, { sfx: [['whoosh', 0], ...D.ticks(T()[2] - T()[1])] }),
    S(2, 'ls3', (g, t) => { film(g, T()[2], t); if (t > 0.3) head(g, ['[QR] 하나면 끝!'], t - 0.3, 250, 150, { h: ['[QR] 하나면', '끝!'], hs: 128, hy: 280 }); }, { at: 0.25, sfx: [['whoosh2', 0.25], ['tada', 0.4]] }),
    S(3, 'ls4', (g, t, now) => { film(g, T()[3], t); const q = now - K().open[11] - 0.3; head(g, q > 0 ? ['[2초]도 안 걸렸다!'] : ['찍으면 [바로 열려요]'], q > 0 ? q : t, 1700, 124, { h: q > 0 ? ['[2초]도', '안 걸렸다!'] : ['찍으면', '[바로 열려요]'], hs: 108, hy: 280 }); }, { at: 0.1, sfx: [...K().open.map((q, i) => ['ding', q - T()[3], 0.45 + i * 0.05])] }),
    S(4, 'ls5', (g, t) => { film(g, T()[4], t); head(g, ['넘기기만 하면 [수업 완성]'], t, 250, 112, { h: ['넘기기만 하면', '[수업 완성]'], hs: 104, hy: 290 }); }, { at: 0.15, sfx: K().pg.map((q) => ['tock', q - T()[4], 1.1]) }),
    S(5, 'ls6', (g, t, now) => { film(g, T()[5], t); const q = now - K().fly; if (q > 0.5) head(g, ['[눈썰매] 씽씽!'], q - 0.5, 230, 156, { h: ['[눈썰매]', '씽씽!'], hs: 146, hy: 290 }); }, { at: 0.15, sfx: [['whoosh2', K().fly - T()[5]], ['up', K().fly - T()[5], 1], ['tada', K().cut - T()[5]], ['sparkle', K().cut - T()[5] + 0.2]] }),
    D.end('ls7', ['#DDF0DC', '#F9D28E'], { f: 'Jua', name: ['수업 교안'], top: '내일 수업, 준비 끝!', say: ['선생님은 TV로 띄우고', '아이들은 QR로 자료 받기'], hi: RED, btn: GR, hero: [Math.round((K().cut + 0.7) * 30), [0, 0.42, 1, 0.98]], sz: 190, hsz: 160 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[2] - 0.2) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['선생님~', '[파일 어디]', '[있어요?]'], 255, 190, 104, 9, { f: F, wt: 400, st, sw: 28, hi: '#FFD84A', lh: 136, max: 470 }); };
  return { clips: [D.clip], fonts: [F, 'Jua'], qr: 'lessons2', music: 'yard', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
