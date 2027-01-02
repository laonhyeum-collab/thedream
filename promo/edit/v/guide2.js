// 따라 만들기 길잡이 — 「막힌 친구는 누구?」 찾기 놀이. 힌트를 2개 열면 선생님 화면에 주황으로 보여요. 촬영은 board/cine/guide2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Do Hyeon', st = '#3B2A1C', D = duel(v, E, { C: 'guide2', F, st, hi: '#FFD84A', X: 350, mx: 620 }), { film, head, S, T, K } = D, OR = '#E8741A', GR = '#3E8F4E';
  const scenes = () => [
    S(0, 'gd1', (g, t, now, d) => { film(g, 0, t); head(g, ['[막힌 친구]는 누구?'], t + 0.2, 220, 146, { h: ['[막힌 친구]는', '누구?'], hs: 122, hy: 270 }); D.clock(g, t - (d - 2), 480); }, { at: 0.05, sfx: [['whoosh', 0], ...K().hop.flatMap((q) => [['pop', q + 0.45, 0.8], ['pop', q + 0.57, 0.6]]), ...D.ticks(T()[1])] }),
    S(1, 'gd2', (g, t) => { film(g, T()[1], t); head(g, ['[7번] 친구!'], t, 250, 170, { h: ['[7번]', '친구!'], hs: 160, hy: 280 }); }, { at: 0.05, sfx: [['ding', 0, 1.2], ['whoosh2', 0]] }),
    S(2, 'gd3', (g, t) => { film(g, T()[2], t); head(g, ['손 안 들어도 [괜찮아]'], t, 230, 130, { h: ['손 안 들어도', '[괜찮아]'], hs: 116, hy: 270 }); }, { sfx: [['whoosh', 0], ['pop', K().h1 - T()[2], 1.3], ['sparkle', K().h1 - T()[2] + 0.05]] }),
    S(3, 'gd4', (g, t, now) => { film(g, T()[3], t); const q = now > K().cut; head(g, q ? ['선생님께 [바로 보여요]'] : ['힌트 [두 개]째!'], q ? now - K().cut : t, 230, q ? 124 : 146, { h: q ? ['선생님께', '[바로]', '[보여요]'] : ['힌트', '[두 개]째!'], hs: 122, hy: 270 }); if (q) D.tag(g, '힌트 2개 = [주황 불]', now - K().cut - 0.5, 1690, OR, { sz: 86, hs: 66, hy: 760 }); }, { at: 0.1, sfx: [['pop', K().h2 - T()[3], 1.3], ['whoosh2', K().cut - T()[3]], ['ding', K().cut - T()[3] + 0.3, 1.2], ['ding', K().cut - T()[3] + 1.0, 1]] }),
    S(4, 'gd5', (g, t) => { film(g, T()[4], t); head(g, ['다시 [따라잡기!]'], t, 220, 146, { h: ['다시', '[따라잡기!]'], hs: 120, hy: 270 }); }, { at: 0.1, sfx: K().run.flatMap((q, i) => [['pop', q - T()[4] + 0.44, 0.9 + i * 0.07]]) }),
    S(5, 'gd6', (g, t) => { film(g, T()[5], t); head(g, ['다 같이 [완성!]'], t, 250, 160, { h: ['다 같이', '[완성!]'], hs: 146, hy: 280 }); }, { at: 0.15, sfx: [['tada', 0.05], ['sparkle', 0.3]] }),
    D.end('gd7', ['#FFF0CC', '#A9DDB0'], { name: ['따라 만들기', '길잡이'], top: '막힌 친구가 바로 보이는 수업', say: ['단계 카드와 힌트로', '스스로 끝까지 완성해요'], hi: GR, btn: GR, hero: [Math.round((T()[5] + 1.2) * 30), [0, 0.36, 1, 0.92]], sz: 158, hsz: 130 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round(0.15 * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['막힌', '[친구는]', '[누구?]'], 250, 200, 136, 9, { f: F, wt: 400, st, sw: 30, hi: '#FFD84A', lh: 156, max: 460 }); };
  return { clips: [D.clip], fonts: [F], qr: 'guide2', music: 'book', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
