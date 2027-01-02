// 문방구 앞 인형뽑기 — 「잡힐까, 놓칠까?」 한 번은 미끄러지고, 초록 불이 켜진 가운데에서 다시 뽑아요. 촬영은 board/cine/claw2.cjs
import { duel } from './duel.js';
export default (v, E) => {
  const F = 'Bagel Fat One', st = '#5A1F14', D = duel(v, E, { C: 'claw2', F, st, hi: '#FFE04A' }), { film, head, S, T, K } = D, { clamp, back } = E, RED = '#E2442F', GR = '#2F9A4E';
  const scenes = () => [
    S(0, 'dc1', (g, t, now, d) => { film(g, 0, t); head(g, ['[잡힐까,] 놓칠까?'], t + 0.2, 330, 142, { h: ['[잡힐까,]', '놓칠까?'] }); D.clock(g, t - (d - 2), 1640); }, { at: 0.05, sfx: [['whoosh', 0], ...D.ticks(T()[1])] }),
    S(1, 'dc2', (g, t) => { film(g, T()[1], t); if (t < 1.0) head(g, ['[잡았다!]'], t, 330, 220, { hs: 170 }); else { g.shake(clamp(1 - Math.abs(t - 1.05) / 0.3) * 18); head(g, ['어? [아깝다!]'], t - 1.0, 330, 180, { h: ['어?', '[아깝다!]'], hs: 150, hi: '#FF9A7A' }); } }, { at: 0.05, sfx: [['hit', 0, 0.9], ['ok', 0.1, 0.8], ['no', 1.0, 1.2], ['whoosh2', 1.05]] }),
    S(2, 'dc3', (g, t) => { film(g, T()[2], t); head(g, ['[가운데]가 아니었네!'], t, 330, 130, { h: ['[가운데]가', '아니었네!'] }); }, { sfx: [['page', 0.1], ['pop', 0.4]] }),
    S(3, 'dc4', (g, t, now) => { const k = now - K().d2; film(g, T()[3], t); if (k < 0) head(g, ['[초록 불]이 켜질 때…'], t, 330, 126, { h: ['[초록 불]이', '켜질 때…'], hi: '#8CF07A' }); else head(g, ['[지금이야!]'], k, 330, 200, { hs: 150 }); }, { sfx: [['heart', 0.2, 1.1], ['heart', 0.9, 1.2], ['ding', K().d2 - T()[3]], ['whoosh2', K().d2 - T()[3] + 0.3]] }),
    S(4, 'dc5', (g, t) => { film(g, T()[4], t); head(g, t < 2.6 ? ['[제발…] 조금만 더!'] : ['[떨어져라!]'], t < 2.6 ? t : t - 2.6, 330, t < 2.6 ? 132 : 180, { h: t < 2.6 ? ['[제발…]', '조금만 더!'] : ['[떨어져라!]'] }); }, { at: 0.3, sfx: [['hit', 0, 0.9], ['heart', 0.7, 1.1], ['heart', 1.3, 1.2], ['heart', 1.9, 1.3], ['riser', 1.2, 0.8], ['whoosh', 2.7]] }),
    S(5, 'dc6', (g, t) => { film(g, T()[5], t); head(g, ['[뽑았다!]'], t, 330, 230, { hs: 170 }); const k = back((t - 1.1) / 0.3); if (k > 0) g.at(D.x0, v ? 1480 : 640, k, -0.03, () => { const W = v ? 900 : 560, H = v ? 300 : 220; g.box(-W / 2, -H / 2, W, H, 50, '#FFFBF0', { line: RED, lw: 14, sh: 24 }); g.text('나온 것', 0, -H * 0.24, v ? 58 : 42, { f: F, wt: 400, col: GR }); g.text('급식 먼저 먹기', 0, H * 0.14, v ? 112 : 72, { f: F, wt: 400, col: RED }); }); }, { sfx: [['tada', 0.05], ['boom', 0, 0.5], ['pop', 1.1, 1.2], ['sparkle', 1.2]] }),
    D.end('dc7', ['#CDEFDD', '#5DB894'], { f: 'Jua', name: ['문방구 앞', '인형뽑기'], top: '우리 반은 무엇을 걸까?', say: ['뽑을 것은 선생님이 정하는', '교실 뽑기'], hi: RED, btn: RED, hero: [Math.round(80), [0, 0.1, 1, 0.52]], sz: 168, hsz: 132 }),
  ];
  const thumb = (g) => { g.clip(D.clip, Math.round((T()[1] + 0.35) * 30), 0, { x: 0, y: 0, w: 1280, h: 720, vol: 0 }); g.lines(['[잡힐까,]', '놓칠까?'], 320, 290, 150, 9, { f: F, wt: 400, st, sw: 30, hi: '#FFE04A', lh: 180, max: 600 }); };
  return { clips: [D.clip], fonts: [F, 'Jua'], qr: 'doll-claw', music: 'five', scenes, thumb, mix: { app: 0, music: 0.55 } };
};
