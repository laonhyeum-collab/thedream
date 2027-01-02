// 낱말 짓는 집 — 「남은 여섯 장, 낱말 두 개!」 로봇이 앞선 마지막 판에 한 장도 안 남기고 뒤집어요. 촬영은 board/cine/word2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Do Hyeon', st = '#4A2412', D = duel(v, E, { C: 'word2', F, st, hi: '#FFE066' }), { film, head, S, T, K } = D, { clamp, back } = E, RED = '#D9583B', GR = '#2F8F6B', YE = '#E0A21B';
  const sc = (a, up) => [['나', RED, a, up], ['초록', GR, 12], ['노랑', YE, 9]];
  const left = (g, now, y) => { const s = Math.max(0, Math.ceil(T()[5] + 1.5 - now)); D.tag(g, `남은 시간 [${s}초]`, 9, y, s < 6 ? '#D92B1C' : '#4A2412', { sz: 84, hs: 72, hy: 640 }); };   // 앱 시계와 같은 값
  const scenes = () => [
    S(0, 'wd1', (g, t, now, d) => { film(g, 0, t); head(g, ['낱말 [2개], 보여요?'], t + 0.2, 330, 132, { h: ['낱말 [2개],', '보여요?'], hs: 124 }); D.clock(g, t - (d - 2), 1700, 3, 180); }, { at: 0.05, sfx: [['whoosh', 0], ['page', 0.3], ...D.ticks(T()[1])] }),
    S(1, 'wd2', (g, t, now) => { film(g, T()[1], t); head(g, ['로봇이 [앞서요!]'], t, 330, 140, { h: ['로봇이', '[앞서요!]'] }); D.board(g, sc(9), t - 0.2, 1610); }, { sfx: [['hit', 0.1], ['pop', 0.3], ['pop', 0.4]] }),
    S(2, 'wd3', (g, t, now) => { const w = now - K().w1[2] - 0.2; film(g, T()[2], t); if (w < 0) { head(g, ['무, 지…'], t, 1060, 130); left(g, now, 1690); } else { head(g, ['[무지개!] +6점'], w, 330, 140, { h: ['[무지개!]', '+6점'] }); D.board(g, sc(15, 1), w, 1610); } }, { sfx: [...K().w1.map((x) => ['pop2', x - T()[2] + 0.15]), ['ding', K().w1[2] - T()[2] + 0.2]] }),
    S(3, 'wd4', (g, t, now) => { film(g, T()[3], t); head(g, ['[딱 세 장] 남았다!'], t, 1115, 130, { h: ['[딱 세 장]', '남았다!'] }); left(g, now, 1690); }, { sfx: [['heart', 0.1, 1.1], ['heart', 0.8, 1.2], ['heart', 1.5, 1.3]] }),
    S(4, 'wd5', (g, t, now) => { const w = now - K().w2[2] - 0.2; g.shake(clamp(1 - Math.abs(w) / 0.35) * 22); film(g, T()[4], t); if (w < 0) { head(g, ['마지막 낱말은…'], t, 1110, 130, { h: ['마지막', '낱말은…'] }); left(g, now, 1690); } else head(g, ['[비행기!]'], w, 360, 220, { hs: 160 }); }, { sfx: [...K().w2.map((x) => ['pop2', x - T()[4] + 0.15]), ['hit', K().w2[2] - T()[4] + 0.2]] }),
    S(5, 'wd6', (g, t, now) => { film(g, T()[5], t); const k = t > 1.2; head(g, k ? ['[+10점] 역전!'] : ['한 장도 [안 남았다!]'], k ? t - 1.2 : t, 330, k ? 180 : 128, { h: k ? ['[+10점]', '역전!'] : ['한 장도', '[안 남았다!]'], hs: k ? 120 : 112 }); D.board(g, sc(k ? 31 : 21, 1), k ? t - 1.1 : t, 1610); }, { sfx: [['ok', 0.1], ['boom', 1.15, 0.7], ['tada', 1.2]] }),
    D.end('wd7', ['#FFE9B8', '#F5B45C'], { name: ['낱말', '짓는 집'], top: '몇 개나 지을 수 있어요?', say: ['글자 카드로 낱말을 짓는', '한글 보드게임'], hi: RED, btn: '#B93A22', hero: [60, [0, 0.1, 1, 0.5]] }),
  ];
  const thumb = (g) => { g.clip(D.clip, 45, 0, { x: 0, y: 0, w: 1280, h: 720, crop: [0.1, 0, 0.9, 1], vol: 0 }); g.lines(['낱말 [2개],', '보여요?'], 330, 150, 130, 9, { f: F, wt: 400, st, sw: 28, hi: '#FFE066', lh: 150, max: 600 }); [...'지무행개비기'].forEach((c, i) => { const x = 110 + (i % 3) * 200, y = 420 + Math.floor(i / 3) * 150; g.box(x - 20, y - 20, 180, 136, 34, '#1F7A58', { sh: 20 }); g.text(c, x + 70, y + 50, 104, { f: F, wt: 400 }); }); };
  return { clips: [D.clip], fonts: [F], qr: 'word-house', music: 'word', scenes, thumb, mix: { app: 0, music: 0.6 } };
};
