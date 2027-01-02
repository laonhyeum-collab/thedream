// 배움섬 둘째 편 — 「이 그림 속으로 뛰어들면?」 액자 속 「바다청소」(앱의 예시 작품). 촬영은 board/cine/island2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Jua', st = '#155563', D = duel(v, E, { C: 'island2', F, st, hi: '#FFE14D', X: 350, mx: 620 }), { film, head, S, T, K } = D, RED = '#E2533C';
  const scenes = () => [
    S(0, 'is1', (g, t) => { film(g, 0, t); head(g, ['그림 속으로 [뛰어들면?]'], t + 0.2, 230, 124, { h: ['그림 속으로', '[뛰어들면?]'], hs: 116, hy: 800 }); }, { at: 0.05, sfx: [['whoosh', 0], ['whoosh2', K().jump], ['boom', K().hit, 0.5], ['sparkle', K().hit + 0.05]] }),
    S(1, 'is2', (g, t) => { film(g, T()[1], t); head(g, ['친구가 만든', '[바다청소]'], t, 220, 132, { h: ['친구가 만든', '[바다청소]'], hs: 122, hy: 290 }); }, { at: 0.1, sfx: [['whoosh', 0], ['pop', 0.3, 0.6], ['pop', 0.45, 0.5]] }),
    S(2, 'is3', (g, t, now, d) => { film(g, T()[2], t); head(g, ['쓰레기 [6개]를 찾아라!'], t, 230, 120, { h: ['쓰레기 [6개]를', '찾아라!'], hs: 112, hy: 290 }); D.clock(g, t - (d - 2), 1690); }, { sfx: [['ding', 0.05], ...D.ticks(T()[3] - T()[2])] }),
    S(3, 'is4', (g, t) => { film(g, T()[3], t); head(g, ['물고기가 [외친다!]'], t, 220, 132, { h: ['물고기가', '[외친다!]'], hs: 122, hy: 290 }); }, { sfx: K().talk.flatMap((q) => [['pop', q - T()[3], 1.2], ['pop', q - T()[3] + 0.12, 0.8]]) }),
    S(4, 'is5', (g, t, now) => { film(g, T()[4], t); const n = K().pick.filter((q) => now >= q + 0.05).length, q = now - K().clean; if (q > 0) head(g, ['[바다청소 완료!]'], q, 250, 140, { h: ['[바다청소]', '[완료!]'], hs: 140, hy: 300 }); else head(g, [`[${n}개] 주웠다!`], n ? 0.18 + Math.min(1, now - K().pick[n - 1]) : t, 250, 156, { h: [`[${n}개]`, '주웠다!'], hs: 140, hy: 300 }); }, { at: 0.2, sfx: [...K().pick.map((q, i) => ['pop', q - T()[4], 0.8 + i * 0.08]), ['tada', K().clean - T()[4]], ['sparkle', K().clean - T()[4] + 0.15]] }),
    S(5, 'is6', (g, t, now) => { film(g, T()[5], t); const q = now - K().like; if (q > 0) head(g, ['[재미있어요] 꾹!'], q, 210, 140, { h: ['[재미있어요]', '꾹!'], hs: 118, hy: 290 }); }, { at: 0.2, sfx: [['whoosh2', 0], ['pop', K().like - T()[5], 1.4], ['ding', K().like - T()[5] + 0.06, 1.2], ['tada', K().like - T()[5] + 0.4]] }),
    D.end('is7', ['#FFF0CC', '#8ED8CF'], { name: ['배움섬'], top: '우리 반 친구들 작품이 기다려요', say: ['친구가 만든 엔트리 작품을', '액자에서 바로 만나요'], hi: RED, btn: RED, hero: [Math.round((K().like + 1.2) * 30), [0, 0.28, 1, 0.84]], sz: 190, hsz: 160 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[2] + 1) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['쓰레기', '[6개]를', '찾아라!'], 245, 190, 120, 9, { f: F, wt: 400, st, sw: 28, hi: '#FFE14D', lh: 146, max: 450 }); };
  return { clips: [D.clip], fonts: [F], qr: 'island2', music: 'book', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
