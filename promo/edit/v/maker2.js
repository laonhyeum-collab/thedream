// MY APP MAKER — 「빈터가 게임 가게로? 수업 네 번이면!」 앱의 4차시 흐름 그대로. 촬영은 board/cine/maker2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Do Hyeon', st = '#5A3318', D = duel(v, E, { C: 'maker2', F, st, hi: '#FFDD4A', X: 350, mx: 620 }), { film, head, S, T, K } = D, RED = '#E2533C', GR = '#2F8F7B';
  // 차시 표: 네 칸이 하나씩 켜져요
  const steps = (g, n, t) => [1, 2, 3, 4].forEach((i) => { const on = i <= n, z = i === n ? 1 + 0.25 * Math.max(0, 1 - Math.abs(t - 0.2) / 0.25) : 1; g.at((v ? 540 : 350) + (i - 2.5) * (v ? 200 : 140), v ? 470 : 560, z, 0, () => { const w = v ? 176 : 122; g.box(-w / 2, -48, w, 96, 48, on ? RED : 'rgba(255,248,234,.92)', { line: on ? '#FFF6E2' : '#D9B98A', lw: 8 }); g.text(v ? `${i}교시` : i, 0, 5, v ? 54 : 58, { f: F, wt: 400, col: on ? '#FFF6E2' : '#B99468' }); }); });
  const scene = (i, say, L, h, at, o = {}) => S(i, say, (g, t, now) => { film(g, T()[i], t); head(g, L, t, 250, 124, { h, hs: 112, hy: 260 }); steps(g, now >= at ? i : i - 1, now - at); }, o);
  const scenes = () => [
    S(0, 'my1', (g, t) => { film(g, 0, t); head(g, ['수업 [네 번]이면', '게임 가게 오픈?'], t + 0.2, 250, 132, { h: ['수업 [네 번]이면', '게임 가게', '오픈?'], hs: 112, hy: 240 }); }, { at: 0.05, sfx: [['whoosh', 0], ['ding', 0.1]] }),
    scene(1, 'my2', ['[주제] 정하기'], ['[주제]', '정하기'], K().s1, { sfx: [['whoosh', 0], ['pop', K().s1 - T()[1], 1.3], ['sparkle', K().s1 - T()[1] + 0.1]] }),
    scene(2, 'my3', ['[게임 설계]하기'], ['[게임 설계]', '하기'], K().s2, { sfx: [['whoosh', 0], ['page', K().sheet - T()[2]], ['boom', K().s2 - T()[2] + 0.6, 0.5]] }),
    scene(3, 'my4', ['[AI와 함께] 만들기'], ['[AI와 함께]', '만들기'], K().s3, { sfx: [['whoosh', 0], ['boom', K().s3 - T()[3] + 0.35, 0.8], ...[0, 1, 2, 3, 4].map((i) => ['pop', K().fruit - T()[3] + i * 0.18, 0.7 + i * 0.1])] }),
    scene(4, 'my5', ['드디어 [오픈!]'], ['드디어', '[오픈!]'], K().s4, { sfx: [['whoosh', 0], ['boom', K().s4 - T()[4] + 0.35, 0.6], ['tada', K().s4 - T()[4] + 0.4], ['sparkle', K().crowd - T()[4]]] }),
    S(5, 'my6', (g, t) => { film(g, T()[5], t); head(g, ['[열두 가게]가 가득!'], t, 260, 132, { h: ['[열두 가게]가', '가득!'], hs: 116, hy: 270 }); }, { at: 0.2, sfx: [['whoosh2', 0], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ['pop', K().all - T()[5] + 0.2 + i * 0.13, 0.6 + i * 0.05]), ['tada', K().all - T()[5] + 1.8]] }),
    D.end('my7', ['#FFF0CC', '#9ADBCF'], { name: ['MY APP', 'MAKER'], top: '내가 기획하고, AI와 함께 만들고', say: ['주제 고르기 · 기획서 · 내 앱', '우리 반 앱 월드에 열어요'], hi: RED, btn: RED, hero: [Math.round((K().crowd + 1.2) * 30), [0, 0.34, 1, 0.9]], sz: 168, hsz: 150 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((K().crowd + 1.4) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['수업 [네 번]', '내 게임', '[가게 오픈]'], 250, 190, 112, 9, { f: F, wt: 400, st, sw: 28, hi: '#FFDD4A', lh: 142, max: 460 }); };
  return { clips: [D.clip], fonts: [F], qr: 'maker2', music: 'yard', scenes, thumb, mix: { app: 0, music: 0.5 } };
};
