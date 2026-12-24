// 순발력 신호등 — 화면을 보며 같이 하는 반응속도 테스트
export default (v, E) => {
  const { clamp, back, spring, ease } = E, C = v ? 'signal_v' : 'signal_h', F = 'Do Hyeon', cx = v ? 540 : 960, CR = v ? [0.05, 0.272, 0.9, 0.56] : null;
  const stage = (g, m, t, col, o = {}) => { g.fill('#15171c'); const b = v ? { x: 40, y: 480, w: 1000, h: 1105 } : { x: 460, y: 190, w: 1420, h: 850 }; g.clip(C, m, t, { ...b, crop: v ? CR : E.M.boxCrop?.(C) || [0.2, 0.2, 0.6, 0.7], r: 60, ...o }); g.box(b.x, b.y, b.w, b.h, 60, null, { line: col, lw: 26 }); };
  const W = { go: ['#17B65B', '톡!'], no: ['#F0352B', '참아!'], q: ['#FFC933', ''] };
  const head = (g, t, s, col = '#fff') => (v ? g.lines(s, cx, s.length > 1 ? 210 : 270, 132, t, { f: F, wt: 400, col, hi: '#FFC933', max: 1000 }) : g.lines([s.join(' ')], cx, 100, 118, t, { f: F, wt: 400, col, hi: '#FFC933', max: 1800 }));
  const big = (g, t, k) => { if (t < 0) return; const [c, s] = W[k], x = v ? 540 : 235, y = v ? 610 : 610; g.tag(s, x, y, v ? 150 : 130, { bg: c, f: F, wt: 400, sc: spring(t), r: 50, pad: 60 }); };
  const mk = (n) => { const M = E.M.meta[C].marks; return Object.keys(M).find((k) => k.startsWith('s' + n + '_')); };
  const shot = (n, d, k, hd, say, o = {}) => ({ d, say, at: o.at || 0, sfx: [[k === 'go' ? 'ding' : 'tock', 0, 0.7]], draw(g, t, D) { stage(g, mk(n), t, W[o.q && t < 0.75 ? 'q' : k][0]); head(g, t, hd); big(g, t - (o.q ? 0.75 : 0.12), k); } });
  const s = () => [
    { ...shot(1, undefined, 'go', ['반응속도', '[테스트]'], 'sig1'), draw(g, t, D) { stage(g, mk(1), 0, t < D - 0.9 ? '#444' : W.go[0], { vol: 0, zoom: 1 + 0.04 * ease(t / D) }); head(g, t + 0.3, t < 1.3 ? ['반응속도', '[테스트]'] : ['초록 불이면', '화면을 [톡!]']); big(g, t - D + 0.9, 'go'); } },
    shot(2, 1.0, 'go', ['초록 불이면', '화면을 [톡!]']), shot(3, undefined, 'no', ['빨간 불이면', '[꾹 참기!]'], 'sig2'), shot(4, 0.95, 'go', ['초록!', '']), shot(5, 1.3, 'no', ['빨강!', '']), shot(6, 0.95, 'go', ['초록!', '']),
    { say: 'sig3', pad: 0.1, sfx: [['hit', 0], ['riser', 0.6, 0.6]], draw(g, t) { g.fill('#F0352B'); g.shake(14 * (1 - t / 0.4)); g.lines(v ? ['여기서부터', '진짜 어려워요', '[과일]일 때만', '[톡!]'] : ['여기서부터 진짜 어려워요', '[과일]일 때만 [톡!]'], cx, v ? 680 : 420, v ? 160 : 170, t, { f: F, wt: 400, hi: '#FFE14D', gap: 0.35, lh: v ? 200 : 210, max: v ? 980 : 1700 }); } },
    shot(11, 1.9, 'no', ['오이는', '[과일?]'], 'sig4', { q: 1 }), shot(13, 1.05, 'go', ['포도는', '[과일?]'], 'sig5', { q: 0 }), shot(14, 1.0, 'go', ['딸기는', '[과일?]']), shot(15, undefined, 'no', ['토끼는', '[과일?]'], 'sig6', { q: 1 }), shot(17, 0.95, 'go', ['바나나는', '[과일?]']),
    shot(18, 1.0, 'go', ['더 [빠르게!]', ''], 'sig7'), shot(19, 1.1, 'no', ['토끼 또!', '']), shot(20, 1.0, 'go', ['감은', '[과일?]']), shot(21, 1.0, 'go', ['포도!', '']), ...(v ? [] : [shot(22, 1.3, 'no', ['토끼', '[또 나왔다!]'])]),
    { say: 'sig8', at: 0.2, pad: 0.6, sfx: [['whoosh', 0], ['up', 0.2, 0.8]], draw(g, t) { g.fill('#15171c'); [['#F0352B', 0], ['#FFC933', 1], ['#17B65B', 2]].forEach(([c, i]) => v || g.circle(cx - 270 + (i - 1) * 170, 130, 54, c, { a: 0.25 + 0.75 * clamp(1 - Math.abs(((t * 1.6) % 3) - i)) })); g.end(t, { name: '순발력 신호등', top: '여러분은 몇 점?', say: ['60초 순발력 놀이', '수업 시작 집중 놀이로도 좋아요'], f: F, y: 0.35, btn: '#17B65B', btnc: '#fff', hero: [C, 's4_go_탭!', CR], hm: 's5_no_멈춰!' }); } },
  ];
  return { clips: [C, ...(v ? [] : [])], fonts: [F], qr: 'signal-tap', music: 'signal', scenes: s, mix: { app: 0.5 }, shift: 60,
    thumb(g) { g.fill('#15171c'); [['#F0352B', 0], ['#FFC933', 1], ['#17B65B', 2]].forEach(([c, i]) => { g.circle(250, 150 + i * 210, 92, c, { a: i === 0 ? 1 : 0.25 }); }); g.text('참을 수', 830, 200, 190, { f: F, wt: 400 }); g.text('[있어요?]', 830, 400, 210, { f: F, wt: 400 }); g.tag('반응속도 테스트', 830, 590, 92, { bg: '#F0352B', f: F, wt: 400 }); } };
};
