// 뮤직 플레이 팩토리 — 「소리 틀린 곳 찾기」 정답 노래와 내 노래를 듣고 몇 층이 다른지 맞히기. 촬영은 board/cine/mfact2.cjs, 소리는 board/cine/music/sound.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Bagel Fat One', F2 = 'Jua', st = '#5A2418', D = duel(v, E, { C: 'mfact2', F, st, hi: '#FFE066' }), { film, head, S, T, K } = D, { back } = E, RED = '#D9402F';
  const pill = (g, s, t, bg) => D.tag(g, s, t, 1690, bg, { f: F2, sz: 96, hs: 74, hy: 700 });
  const scenes = () => [
    S(0, 'mf1', (g, t, now) => { film(g, 0, t); const k = now - K().s1; if (k < 0) head(g, ['[귀로만] 찾아봐!'], t + 0.2, 300, 128, { h: ['[귀로만]', '찾아봐!'] }); else { head(g, ['[정답] 노래 ♪'], k, 300, 140, { h: ['[정답]', '노래 ♪'] }); } }, { at: 0.05, sfx: [['whoosh', 0], ['wav:mf/good', K().s1, 1.5]] }),
    S(1, 'mf2', (g, t) => { film(g, T()[1], t); head(g, ['[내] 노래 ♪'], t, 300, 150, { h: ['[내]', '노래 ♪'] }); }, { at: 0.05, sfx: [['pop', 0], ['wav:mf/mine', K().s2 - T()[1], 1.5]] }),
    S(2, 'mf3', (g, t, now, d) => { film(g, T()[2], t); head(g, ['[몇 층]이 달라?'], t, 300, 140, { h: ['[몇 층]이', '달라?'] }); D.clock(g, t - (d - 2), 1740); }, { sfx: [['page', 0.05], ...D.ticks(T()[3] - T()[2])] }),
    S(3, 'mf4', (g, t) => { film(g, T()[3], t); head(g, ['[3층!] 왕 망고!'], t, 280, 140, { h: ['[3층!]', '왕 망고!'] }); if (t > 1.1) pill(g, '4박이나 울렸네!', t - 1.1, RED); }, { at: 0.2, sfx: [['boom', 0.15, 0.6], ['pop2', 0.2], ['pop', 1.1]] }),
    S(4, 'mf5', (g, t, now) => { const k = now - K().sh; film(g, T()[4], t); if (now < K().s3) head(g, ['작게, [작게!]'], t, 280, 140, { h: ['작게,', '[작게!]'] }); else head(g, ['[똑같아!]'], now - K().s3, 280, 170, { hs: 130 }); if (k > 0.2) pill(g, '망고 [1박]', k - 0.2, '#2F7F6E'); }, { at: 0.1, sfx: [['pop', 0.1], ['pop', 0.2], ['pop', 0.3], ['pop2', K().sh - T()[4], 1.2], ['wav:mf/good', K().s3 - T()[4], 1.5]] }),
    S(5, 'mf6', (g, t) => { film(g, T()[5], t); head(g, ['[딱 맞았다!]'], t, 300, 180, { h: ['[딱]', '[맞았다!]'], hs: 140 }); }, { sfx: [['tada', 0.05]] }),
    D.end('mf7', ['#FFDCCB', '#F4A58C'], { f: F2, name: ['뮤직 플레이', '팩토리'], top: '내 귀는 몇 점일까?', say: ['쌓은 모양이 음악이 되는', '빙수컵 연주'], hi: RED, btn: RED, hero: [Math.round((T()[5] - 0.5) * 30), [0, 0.2, 1, 0.62]], sz: 160, hsz: 128 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[3] - 0.3) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['몇 층이', '[다를까?]'], 300, 230, 128, 9, { f: F, wt: 400, st, sw: 28, hi: '#FFE066', lh: 150, max: 560 }); };
  return { clips: [D.clip], fonts: [F, F2], qr: 'mfact', get music() { return [['parking', T()[5] + 0.2, 0]]; }, scenes, thumb, mix: { app: 0, music: 0.5, sfx: 1.1 } };   // 노래를 들어야 하니 배경 음악은 마지막 화면에만
};
