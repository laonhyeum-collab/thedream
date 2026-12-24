// 연산 문제은행 · 수학 개념 — 문제지 만드는 시간 재기 (부모님께)
export default (v, E) => {
  const { clamp, back, spring, ease } = E, C = v ? 'math_v' : 'math_h', F = 'Do Hyeon', cx = v ? 540 : 960, BG = ['#FFF3DC', '#FFE2B0'], ink = '#3b2616', T0 = v ? 1 : 1;
  const hd = (g, t, l) => (v ? g.lines(l, cx, l.length > 1 ? 180 : 230, 112, t, { f: F, wt: 400, col: ink, hi: '#D9480F', max: 1000 }) : g.lines([l.join(' ')], cx, 90, 100, t, { f: F, wt: 400, col: ink, hi: '#D9480F', max: 1800 }));
  const ph = (g, m, t, o = {}) => { const B = v ? { x: 70, y: 380, w: 940, h: 1300 } : { x: 150, y: 170, w: 1620, h: 870 }; g.clip(C, m, t, { ...B, crop: o.cr || (v ? [0, 0, 1, 0.78] : [0, 0, 1, 1]), r: 40, sh: 34, fy: 0, ...o }); g.box(B.x, B.y, B.w, B.h, 40, null, { line: ink, lw: 12 }); };
  const watch = (g, sec, run) => { const s = sec.toFixed(1).padStart(4, '0'); g.tag(`${s}초`, v ? 540 : 1590, v ? 1570 : 960, v ? 130 : 110, { bg: run ? '#1d1a16' : '#2F8F46', col: run ? '#FFD23F' : '#fff', wt: 900, f: 'Pretendard', r: 30, sh: 24 }); };
  const TM = v ? 7.5 : 8.5;   // 화면에 보이는 시간 그대로 재요
  const s = () => [
    { say: 'math1', pad: 0.05, sfx: [['pop', 0], ['tick', 1.5], ['tock', 2], ['tick', 2.5]], draw(g, t) { g.fill(BG); hd(g, t + 0.1, ['나눗셈 문제지', '만드는 데 [몇 초?]']); ph(g, 'home', 0.1, { vol: 0, zoom: 1 + 0.02 * t }); watch(g, 0, true); } },
    { say: 'math2', d: TM, sfx: [...[...Array(Math.floor(TM))].map((_, i) => [i % 2 ? 'tock' : 'tick', i, 0.9])], draw(g, t) { g.fill(BG); hd(g, t % (TM / 3), t < TM / 3 ? ['[학년] 고르고', ''] : t < TM * 2 / 3 ? ['[단원] 고르고', ''] : ['[난이도]와 문제 수', '']); ph(g, 'home', t, { off: 0.55, speed: (110 - 17) / 30 / TM }); watch(g, t, true); } },
    { say: 'math3', d: 2.2, sfx: [['ding', 0], ['ok', 0.1]], draw(g, t) { g.fill(BG); g.flash(0.6 - t * 3); hd(g, t, ['[끝!]', '']); ph(g, 'made', t); watch(g, TM, false); } },
    { say: 'math4', d: v ? 4 : 4.6, sfx: [['page', 0], ['page', 1.2]], draw(g, t, D) { g.fill(BG); hd(g, t, ['문제지도, [정답지]도', '한 번에']); ph(g, 'paper', t, { speed: 170 / 30 / D * 1.0, max: 345 }); } },
    { say: 'math5', d: v ? 5 : 6.4, sfx: [['whoosh', 0]], draw(g, t, D) { g.fill(BG); hd(g, t, ['"왜?" 할 때는', '[개념 설명]과 [영상]']); ph(g, 'concept', t, { speed: Math.min(1.7, 262 / 30 / D), max: 612 }); } },
    { say: 'math6', at: 0.2, pad: 0.8, sfx: [['whoosh', 0], ['up', 0.2, 0.6]], draw(g, t) { g.fill(['#F59F2C', '#E8791A']); g.end(t, { name: v ? ['연산 문제은행', '· 수학 개념'] : '연산 문제은행 · 수학 개념', top: '오늘 저녁 문제지는 직접!', say: ['초1부터 중3까지 · 정답지까지', '인쇄 · PDF 저장'], f: F, sz: v ? 142 : 116, y: 0.35, btn: ink, btnc: '#fff', hero: [C, 'paper', v ? [0, 0.1, 1, 0.42] : [0.3, 0, 0.68, 0.9]] }); } }];
  return { clips: [C], fonts: [F], qr: 'math-drill', music: 'math', scenes: s, mix: { app: 0.4, music: 0.55 }, shift: 100, thumb(g) { g.fill(BG); g.still('math_h', 170, { x: 660, y: 60, w: 580, h: 620, crop: [0.32, 0, 0.62, 1], r: 24, sh: 26, line: ink, lw: 8, fx: 0 }); g.text('나눗셈 문제지', 330, 180, 108, { f: F, wt: 400, col: ink, max: 610 }); g.text('[몇 초?]', 330, 360, 210, { f: F, wt: 400, hi: '#D9480F', max: 610 }); g.tag('정답지까지', 330, 570, 86, { bg: '#1d1a16', col: '#FFD23F', f: F, wt: 400 }); } };
};
