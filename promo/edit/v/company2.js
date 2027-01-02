// 우리 게임 회사 — 「할머니 + 우주 + 점프?」 카드 석 장이 그대로 게임이 돼요. 촬영은 board/cine/company2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Do Hyeon', st = '#4A2A18', D = duel(v, E, { C: 'company2', F, st, hi: '#FFD84A', X: 350, mx: 640 }), { film, head, S, T, K } = D, RED = '#E2533C', GR = '#2F8F74';
  const scenes = () => [
    S(0, 'gc1', (g, t) => { film(g, 0, t); head(g, ['카드 [석 장]이면', '게임이 된다?'], t + 0.2, 250, 142, { h: ['카드 [석 장]이면', '게임이 된다?'], hs: 104, hy: 190 }); }, { at: 0.05, sfx: [['whoosh', 0], ...Array.from({ length: 16 }, (_, i) => ['tick', 0.1 + i * 0.12, 0.6]), ['ding', K().s1], ['ding', K().s2, 1.1], ['ding', K().s3, 1.2]] }),
    S(1, 'gc2', (g, t) => { film(g, T()[1], t); head(g, ['[할머니]가 우주 점프!'], t, 240, 124, { h: ['[할머니]가', '우주 점프!'], hs: 120, hy: 190 }); }, { at: 0.1, sfx: [0, 1, 2].map((i) => ['up', 0.25 + i * 1.25, 0.9 + i * 0.1]) }),
    S(2, 'gc3', (g, t, now) => { film(g, T()[2], t); if (now < K().go2) head(g, ['다시 [돌리면?]'], t, 240, 150, { h: ['다시', '[돌리면?]'], hs: 130, hy: 190 }); else head(g, ['[요리사]야, 피해라!'], now - K().go2, 240, 126, { h: ['[요리사]야,', '피해라!'], hs: 120, hy: 190 }); }, { at: K().go2 - T()[2], sfx: [['whoosh', 0], ...[K().n1, K().n2, K().n3].map((q, i) => ['ding', q - T()[2], 1 + i * 0.1]), ...[0, 1, 2].map((i) => ['hit', K().go2 - T()[2] + 0.62 + i * 0.75, 0.6])] }),
    S(3, 'gc4', (g, t, now, d) => { film(g, T()[3], t); head(g, ['[마지막 카드]는?'], t, 240, 146, { h: ['[마지막]', '카드는?'], hs: 130, hy: 190 }); D.clock(g, t - (d - 2), 1690); }, { sfx: [['whoosh', 0], ['ding', K().m1 - T()[3]], ['ding', K().m2 - T()[3], 1.1], ...D.ticks(T()[4] - T()[3])] }),
    S(4, 'gc5', (g, t) => { film(g, T()[4], t); head(g, ['[받아라!] 과자다!'], t, 240, 140, { h: ['[받아라!]', '과자다!'], hs: 130, hy: 190 }); }, { at: 0.1, sfx: [['tada', 0], ...[0, 1, 2, 3, 4].map((i) => ['pop2', 0.33 + i * 0.55, 0.9 + i * 0.1])] }),
    S(5, 'gc6', (g, t) => { film(g, T()[5], t); head(g, ['카드만으로 [720가지]'], t, 250, 124, { h: ['카드만으로', '[720가지]'], hs: 120, hy: 170 }); if (t > 0.7) D.tag(g, '사람 [10] × 장소 [6] × 게임 [12]', t - 0.7, 1690, GR, { sz: 66, hs: 52, hy: 560, pad: 40 }); }, { at: 0.2, sfx: [['tada', 0.05], ['sparkle', 0.3], ['pop', 0.7]] }),
    D.end('gc7', ['#FFE3C2', '#F4A868'], { name: '우리 게임 회사', top: '내 카드는 무엇이 나올까?', say: ['카드로 기획하고', '블록으로 코딩해요'], hi: RED, btn: RED, hero: [Math.round((T()[4] + 1.2) * 30), [0, 0.3, 1, 0.62]], sz: 150, hsz: 150 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[1] + 0.75) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['할머니가', '[우주 점프!]'], 300, 210, 120, 9, { f: F, wt: 400, st, sw: 28, hi: '#FFD84A', lh: 150, max: 560 }); };
  return { clips: [D.clip], fonts: [F], qr: 'game-workshop', music: 'parking', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
