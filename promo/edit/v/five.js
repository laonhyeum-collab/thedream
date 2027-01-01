// 다섯이면 땡! — 보는 사람이 로봇과 겨루는 순발력 문제
export default (v, E) => {
  const { clamp, back, spring, ease } = E, C = v ? 'five_v' : 'five_h', F = 'Jua', cx = v ? 540 : 960, TOP = v ? 470 : 230;
  const cap = (g, t, l, o = {}) => g.lines(v ? l : [l.join(' ')], cx, v ? 190 : 118, v ? 122 : 112, t, { f: F, wt: 400, st: '#7a1f12', sw: 26, hi: '#FFE14D', max: v ? 1000 : 1700, ...o });
  const table = (g, m, t, o = {}) => { g.fill(['#E8472B', '#B92C17']); g.clip(C, m, t, { x: 0, y: TOP, w: g.W, h: g.H - TOP, crop: v ? [0, 0.07, 1, 0.86] : [0, 0.07, 1, 0.93], fy: v ? 1 : 0.6, ...o }); g.box(-10, TOP - 14, g.W + 20, 20, 0, '#FFE14D'); };
  const score = (g, n, t) => { for (let i = 0; i < 3; i++) { const x = v ? 800 + i * 100 : 1590 + i * 112, y = v ? 1560 : 960; g.circle(x, y, 44, i < n ? '#FFE14D' : 'rgba(0,0,0,.4)', { line: '#fff', lw: 6 }); if (i < n) g.text('땡', x, y + 2, 40, { col: '#7a1f12', f: F, wt: 400, sc: i === n - 1 ? spring(t + 0.1) : 1 }); } };
  const think = (m, d, cp, n, say) => ({ d, say, sfx: [...Array(Math.floor(d / 0.5))].map((_, i) => [i % 2 ? 'tock' : 'tick', i * 0.5, 0.9]), draw(g, t, D) { table(g, m, 0, { vol: 0, zoom: 1 + 0.05 * ease(t / D), off: m === 'trap' ? 0.3 : 0.4 }); cap(g, t + 0.15, cp); const y = v ? 430 : 200; g.bar(cx - 400, y, 800, 36, 1 - t / D, t / D > 0.66 ? '#FF4B2B' : '#FFE14D', 'rgba(60,10,0,.75)', { line: '#fff', lw: 5 }); score(g, n, 9); } });
  const hit = (m, d, cp, n, say) => ({ d, say, at: 0.35, sfx: n ? [['ding', 0.02, 1.3], ['hit', 0.02, 0.6]] : [['no', 0, 1.5], ['hit', 0, 0.7]], draw(g, t) { g.shake(26 * (1 - t / 0.35)); table(g, m, t, { zoom: 1.0 + 0.1 * (1 - ease(t / 0.4)) }); g.flash(0.75 - t * 4); if (n) g.confetti(t, { y: g.H * 0.5 }); cap(g, t, cp, n ? {} : { hi: '#fff', col: '#FFD0C4' }); score(g, n || 2, n ? t : 9); if (!n) g.text('✕', cx, v ? 1240 : 660, 420, { col: '#FF3B1F', st: '#fff', sw: 30, wt: 900, sc: back(t / 0.2), a: clamp((1 - t) / 0.3), rot: -0.08 }); } });
  const s = [
    { say: 'five1', pad: 0.05, draw(g, t, d) { table(g, 'start', t, { off: 0.4, speed: 80 / 30 / Math.max(d, 1), vol: 0.6 }); cap(g, t < d * 0.5 ? t + 0.2 : t - d * 0.5, t < d * 0.5 ? ['로봇보다 [빨리]', '누를 수 있어요?'] : ['같은 간식이', '[딱 5개]면 땡!']); }, sfx: [['whoosh', 0]] },
    ...(v ? [] : [{ say: 'five7', draw(g, t, d) { table(g, 'five1', 0, { vol: 0, zoom: 1.04 + 0.03 * ease(t / d) }); cap(g, t + 0.2, t < d * 0.4 ? ['규칙은 [하나]뿐!'] : ['같은 간식이 모두 [5개]!']); } }]),
    hit('ding1', 1.9, ['3 + 2 = [5]', '땡!'], 1), think('five2', v ? 2.3 : 3, ['이번엔 [직접]', '찾아보세요!'], 1, 'five2'), hit('ding2', 1.9, ['4 + 1 = [5]', '땡!'], 2),
    think('trap', v ? 2 : 2.6, ['지금', '[눌러야 할까요?]'], 2, 'five3'), hit('oops', undefined, ['함정!', '4개였어요'], 0, 'five4'),
    think('five3', v ? 3 : 3.6, ['[세 장]을 다', '더해 보세요!'], 2, 'five5'), hit('ding3', 2, ['2 + 1 + 2 = [5]', '땡!'], 3),
    { say: 'five6', at: 0.35, d: v ? 3.8 : 5, sfx: [['whoosh', 0], ['up', 0.15, 0.8]], draw(g, t) { g.fill(['#E8472B', '#B92C17']); g.rays(cx, g.H * 0.4, '#FF7A4F', t, 16, 0.35); g.end(t, { name: '다섯이면 땡!', top: '손보다 눈이 먼저!', say: ['수 세기 카드 보드게임', '로봇과 혼자 · 친구와 함께'], f: F, y: 0.33, hero: [C, 'start', [0, 0.1, 1, 0.8]], hs: 1 }); } },
  ];
  return { clips: [C], fonts: [F], qr: 'five-bell', music: 'five', scenes: () => s, mix: { app: 0.55 }, shift: 70,
    thumb(g) { g.fill('#E8472B'); g.still('five_h', E.M.meta.five_h.marks.five3 + 12, { x: 0, y: 200, w: 1280, h: 520, crop: [0.1, 0.18, 0.8, 0.8], fy: 0.7 }); g.box(0, 0, 1280, 218, 0, '#C93019'); g.box(0, 212, 1280, 12, 0, '#FFE14D'); g.text('로봇보다 [빨리] 땡!', 640, 112, 150, { f: F, wt: 400, st: '#5b1408', sw: 24, max: 1200 }); g.text('5?', 1130, 560, 230, { f: F, wt: 400, col: '#FFE14D', st: '#5b1408', sw: 34, rot: 0.1 }); } };
};
