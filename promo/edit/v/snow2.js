// 배움섬(눈사람 만들기) — 「언제 손을 뗄까?」 점선에 딱 맞춰 멈추는 눈덩이 굴리기. 촬영은 board/cine/snow2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Cute Font', st = '#1F5F6B', D = duel(v, E, { C: 'snow2', F, cf: 'Jua', st, hi: '#FFE45C', wt: 400, X: 360, mx: 660 }), { film, head, S, T, K } = D, RED = '#D9402F';
  const scenes = () => [
    S(0, 'sn1', (g, t) => { film(g, 0, t); head(g, ['언제 [손을 뗄까?]'], t + 0.2, 260, 250, { h: ['언제', '[손을 뗄까?]'], hs: 200, hy: 180 }); }, { at: 0.05, sfx: [['whoosh', 0], ['riser', 0.6, 0.6]] }),
    S(1, 'sn2', (g, t) => { film(g, T()[1], t); head(g, ['[딱!] 맞았다'], t, 260, 290, { h: ['[딱!]', '맞았다'], hs: 230, hy: 180 }); }, { at: 0.05, sfx: [['ding', 0], ['sparkle', 0.05]] }),
    S(2, 'sn3', (g, t, now) => { const k = now - K().cut; film(g, T()[2], t); if (k < 0) head(g, ['이번엔…'], t, 260, 260, { hs: 210, hy: 220 }); else { g.shake(Math.max(0, 1 - k / 0.3) * 16); head(g, ['앗, [너무 컸다!]'], k, 260, 250, { h: ['앗,', '[너무 컸다!]'], hs: 200, hy: 180, hi: '#FFB0A0' }); } }, { at: K().cut - T()[2] + 0.1, sfx: [['riser', 0, 0.6], ['no', K().cut - T()[2], 1.1], ['whoosh2', K().cut - T()[2]]] }),
    S(3, 'sn4', (g, t, now, d) => { film(g, T()[3], t); head(g, ['[지금!] 외쳐 봐'], t, 260, 260, { h: ['[지금!]', '외쳐 봐'], hs: 210, hy: 180 }); D.clock(g, t - (d - 2), 1690); }, { sfx: [['page', 0.05], ...D.ticks(T()[4] - T()[3])] }),
    S(4, 'sn5', (g, t, now) => { const k = now - K().stack; film(g, T()[4], t); if (k < 0) head(g, ['[딱!] 맞았다'], t, 260, 290, { h: ['[딱!]', '맞았다'], hs: 230, hy: 180 }); else head(g, ['[영차!] 완성!'], k, 200, 250, { h: ['[영차!]', '완성!'], hs: 220, hy: 180 }); }, { at: K().stack - T()[4] + 0.1, sfx: [['ding', 0], ['sparkle', 0.05], ...[0.35, 0.8].map((q) => ['hit', K().stack - T()[4] + q + 0.28, 0.7]), ...[0, 1, 2, 3, 4].map((i) => ['pop2', K().stack - T()[4] + 1.4 + i * 0.2, 0.9 + i * 0.1])] }),
    S(5, 'sn6', (g, t) => { film(g, T()[5], t); head(g, ['[우리 반] 눈사람!'], t, 200, 250, { h: ['[우리 반]', '눈사람!'], hs: 210, hy: 180 }); }, { at: 0.2, sfx: [['tada', 0.05], ...[0, 1, 2, 3, 4, 5].map((i) => ['pop', 0.15 + i * 0.09, 0.9 + i * 0.08])] }),
    D.end('sn7', ['#D9F1F4', '#8CCBD3'], { name: '배움섬', top: '나는 몇 번 만에 딱 맞출까?', say: ['수업 끝나고 모이는', '우리 반 놀이 섬'], hi: RED, btn: RED, hero: [Math.round((T()[6] - 0.3) * 30), [0, 0.13, 1, 0.58]], sz: 240, hsz: 230, gap: 0.8 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[1] - 0.5) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['언제', '[손을 뗄까?]'], 300, 190, 210, 9, { f: F, wt: 400, st, sw: 30, hi: '#FFE45C', lh: 190, max: 560 }); };
  return { clips: [D.clip], fonts: [F, 'Jua'], qr: 'learning-island', music: 'snow', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
