// 대륙별 Comfort Food — 「냄비도 없이 어떻게 익힐까?」 앱의 뉴질랜드 쪽에 나오는 항이 이야기. 촬영은 board/cine/comfort2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Jua', st = '#4A2A14', D = duel(v, E, { C: 'comfort2', F, st, hi: '#FFE15A', X: 340, mx: 620 }), { film, head, S, T, K } = D, { back } = E, OR = '#D9562B';
  const pick = (g, t, i, s, c, big) => { const k = back(t / 0.25); if (k > 0) g.at(v ? 540 : 340, v ? 470 + i * 138 : 420 + i * 122, k * (big || 1), 0, () => { const W = v ? 560 : 480, H = v ? 124 : 104; g.box(-W / 2, -H / 2, W, H, H / 2, c, { line: '#fff', lw: 9, sh: 14 }); g.text(s, 0, 5, v ? 74 : 62, { f: F, wt: 400 }); }); };
  const Q = [['① 햇볕에', '#E08A1E'], ['② 땅속에', '#8A5A34'], ['③ 바닷물에', '#2E8C86']];
  const scenes = () => [
    S(0, 'cf1', (g, t) => { film(g, 0, t); head(g, ['[냄비] 없이', '익히려면?'], t + 0.2, 300, 170, { hs: 140, hy: 170 }); }, { at: 0.05, sfx: [['whoosh', 0], ['pop', 0.15]] }),
    S(1, 'cf2', (g, t, now, d) => { film(g, T()[1], t); head(g, ['[어디에] 넣을까?'], t, 300, 138, { h: ['[어디에]', '넣을까?'], hs: 112, hy: 130 }); Q.forEach(([s, c], i) => pick(g, t - 0.1 - i * 0.8, i, s, c)); D.clock(g, t - (d - 2), 965); }, { at: 0.05, sfx: [['page', 0], ...[0, 1, 2].map((i) => ['pop', 0.15 + i * 0.8]), ...D.ticks(T()[2] - T()[1])] }),
    S(2, 'cf3', (g, t, now) => { film(g, T()[2], t); if (now < K().heat) head(g, ['[땅속!]'], t, 300, 240, { hs: 190, hy: 280 }); else head(g, ['[뜨거운 돌]을 깔고'], now - K().heat, 300, 136, { h: ['[뜨거운 돌]을', '깔고'], hs: 110, hi: '#FFB054' }); }, { at: 0.1, sfx: [['ding', 0.05], ['boom', 0.15, 0.6], ...[0, 1, 2, 3].map((i) => ['tock', K().stone - T()[2] + 0.4 + i * 0.22, 1.4]), ['sizzle', K().heat - T()[2], 1.2]] }),
    S(3, 'cf4', (g, t, now) => { film(g, T()[3], t); if (now < K().cover) head(g, ['고기랑 [채소] 올리고'], t, 300, 124, { h: ['고기랑 [채소]', '올리고'], hs: 110 }); else head(g, ['[꼭꼭] 덮어요'], now - K().cover, 300, 170, { h: ['[꼭꼭]', '덮어요'], hs: 140 }); }, { sfx: [...[0, 1, 2, 3].map((i) => ['pop2', 0.5 + i * 0.42]), ['whoosh2', K().cover - T()[3]], ['hit', K().cover - T()[3] + 0.42]] }),
    S(4, 'cf5', (g, t) => { film(g, T()[4], t); head(g, ['[몇 시간] 뒤…'], t, 300, 170, { h: ['[몇 시간]', '뒤…'], hs: 150 }); }, { sfx: [0, 1, 2, 3, 4, 5].map((i) => [i % 2 ? 'tock' : 'tick', 0.1 + i * 0.35, 1.3]).concat([['riser', 1.0, 0.7]]) }),
    S(5, 'cf6', (g, t) => { film(g, T()[5], t); head(g, ['[항이 완성!]'], t, 300, 200, { h: ['[항이]', '완성!'], hs: 160, hy: 250 }); const k = t - 0.9; if (k > 0) D.tag(g, '뉴질랜드 마오리의 잔치 음식', k, 1740, OR, { sz: 72, hs: 44, hy: 590 }); }, { at: 0.15, sfx: [['boom', 0.1, 0.6], ['tada', 0.35], ['sizzle', 0.3, 0.8]] }),
    D.end('cf7', ['#FFF0D2', '#E9A66B'], { name: ['대륙별', 'Comfort Food'], top: '다른 나라 집밥은 어떨까?', say: ['세계 지도에서 골라 보는', '나라별 집밥 이야기'], hi: OR, btn: OR, hero: [Math.round((T()[6] - 1.2) * 30), [0, 0.3, 1, 0.72]], sz: 150, hsz: 124 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[3] + 2.1) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['땅속에서', '[요리를?]'], 310, 210, 150, 9, { f: F, wt: 400, st, sw: 30, hi: '#FFE15A', lh: 176, max: 580 }); };
  return { clips: [D.clip], fonts: [F], qr: 'comfort-food', music: 'comfort', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
