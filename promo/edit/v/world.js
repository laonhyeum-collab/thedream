// 우리 반 게임 월드 — 전학 온 첫날 (내 눈으로 보는 화면)
export default (v, E) => {
  const { clamp, back, spring, ease } = E, C = v ? 'world_v' : 'world_h', F = 'Jua', cx = v ? 540 : 960, W = { f: F, wt: 400, st: 'rgba(40,24,14,.9)', sw: 20, hi: '#FFD84A' };
  const cap = (g, t, d, l) => { const y = v ? (l.length > 1 ? 190 : 260) : 988; l = v ? l : [l.join(' ')]; l.forEach((s, i) => g.text(s, cx, y + i * 124, v ? 112 : 104, { ...W, sc: back((t - i * 0.12) / 0.22), max: v ? 1000 : 1700 })); };
  const pov = (g, s) => g.tag(s, v ? 540 : 960, 1770, 62, { bg: 'rgba(255,255,255,.95)', col: '#3a2114', f: F, wt: 400, sh: 14 });
  const CR = v ? [0.042, 0.172, 0.916, 0.636] : [0.0175, 0.115, 0.732, 0.7], B = v ? { x: 40, y: 430, w: 1000, h: 1234 } : { x: 150, y: 28, w: 1620, h: 872 };
  const snow = (g) => { g.fill(['#D9622B', '#8E3414']); for (let i = 0; i < 40; i++) g.circle((E.rnd(i) * g.W + Math.sin(g.T + i) * 30), (E.rnd(i + 4) * g.H + g.T * 90) % g.H, 5 + E.rnd(i) * 9, '#fff', { a: 0.5 }); };
  const scr = (g, m, t, o = {}) => { snow(g); g.clip(C, m, t, { ...B, crop: CR, r: 40, sh: 34, line: '#fff', lw: 12, filter: 'brightness(1.08) saturate(1.12)', ...o }); };
  const go = (m, say, l, o = {}) => ({ say, at: 0.15, pad: 0.3, ...o, sfx: o.sfx || [['whoosh', 0, 0.8]], draw(g, t, D) { scr(g, m, t, { off: o.off || 0, speed: o.speed ?? 1, max: o.max, zoom: 1 + 0.04 * ease(t / D) }); g.flash(0.5 - t * 3); cap(g, t - 0.1, D, l); } });
  const s = () => { const M = E.M.meta[C].marks; return [
    { say: 'world1', at: 0.2, pad: 0.2, sfx: [['boom', 0, 0.7], ['whoosh', 2.2]], draw(g, t, D) { const h = D * 0.52; if (t < h) { g.fill('#1a120c'); g.lines(v ? ['전학 온', '첫날.'] : ['전학 온 첫날.'], cx, g.H * (v ? 0.42 : 0.5), 170, t, { f: F, wt: 400, how: 'fade', lh: 210 }); } else { const u = t - h; scr(g, 'in', u, { zoom: 1.25 - 0.25 * E.out(u / 0.8) }); const k = 1 - clamp(u / 0.5); if (k > 0) { g.box(0, -300, g.W, 300 + g.H / 2 * k, 0, '#1a120c'); g.box(0, g.H - g.H / 2 * k, g.W, g.H, 0, '#1a120c'); } cap(g, u - 0.3, D, ['교실이', '[게임 속]이다?!']); } } },
    go('walk', 'world2', ['눈 내리는 [마을]', '걸어 보는 중'], { d: v ? 3.4 : 4.6 }),
    { say: 'world3', at: 0.1, d: v ? 5.4 : 6.6, sfx: [['whoosh', 0], ['whoosh', 1.8], ['whoosh', 3.6]], draw(g, t, D) { const n = Math.min(2, Math.floor(t / (D / 3))), u = t - n * D / 3; scr(g, ['at_cocoa', 'at_rink', 'at_sled'][n], u, { zoom: 1 }); g.flash(0.6 - u * 3); cap(g, u, D / 3, [['[코코아 가게]'], ['[스케이트장]'], ['[눈썰매장]']][n]); } },
    go('at_tree', 'world4', ['게임은 전부', '[우리 반 친구들]이 만든 것'], { d: v ? 4.4 : 4.8, speed: 0.55 }),
    ...(v ? [] : [go('walk', 'world5', ['선생님이 주소만 올리면 [문이 열려요]'], { off: 2.6, speed: 0.4 })]),
    { say: 'world6', at: 0.2, pad: 1.4, sfx: [['up', 0.2, 0.7]], draw(g, t) { snow(g); g.end(t, { name: '우리 반 게임 월드', top: '우리 반도 하나 만들까요?', say: ['엔트리 · 스크래치 · 웹앱 작품을', '3D 월드에서 만나요'], f: F, sz: v ? 146 : 142, y: 0.35, cta: '우리 반 선생님과 함께 시작해요', hero: [C, 'at_rink', v ? [0.05, 0.27, 0.9, 0.4] : CR] }); } }]; };
  return { clips: [C], fonts: [F], qr: 'entry-playground', music: 'world', scenes: s, mix: { app: 0.4, music: 0.6 }, over(g, T, tot, s) { if (v && s.say !== 'world1' && s.say !== 'world6') pov(g, '전학 첫날, 내 눈에 보이는 것'); }, thumb(g) { const M = E.M.meta.world_h.marks; g.still('world_h', M.in + 30, { crop: CR, filter: 'brightness(1.08) saturate(1.12)' }); g.text('전학 왔는데', 640, 180, 150, { ...W, sw: 28 }); g.text('[교실이 게임 속]', 640, 560, 170, { ...W, sw: 32 }); } };
};
