// 꼭 맞는 도시락 — 말 없이 소리로 보는 빈칸 채우기
export default (v, E) => {
  const { clamp, back, spring, ease } = E, C = v ? 'lunch_v' : 'lunch_h', F = 'Gowun Batang', cx = v ? 540 : 960, M = () => E.M.meta[C].marks;
  const sm = (g, s, t, d, y) => !s ? 0 : (!v ? g.tag(s, 345, 125, 66, { f: F, wt: 700, bg: 'rgba(24,46,34,.86)', a: Math.min(clamp(t / 0.4), clamp((d - t) / 0.4)), hi: '#FFE08A', r: 26, pad: 44 }) : g.text(s, cx, v ? 170 : 1000, v ? 92 : 62, { f: F, wt: 700, col: v ? '#24507a' : '#fff', st: v ? null : 'rgba(30,60,90,.75)', sw: 14, a: Math.min(clamp(t / 0.4), clamp((d - t) / 0.4)), hi: '#D2452B', max: v ? 980 : 1700 }));
  const CR = v ? [0, 0.2, 1, 0.72] : [0.08, 0.16, 0.84, 0.84];
  const view = (g, m, t, o = {}) => { if (v) { g.fill('#5DAF3C'); g.clip(C, m, t, { x: 0, y: 260, w: 1080, h: 1660, crop: [0, 0.1354, 1, 0.8646], ...o, zoom: Math.max(1, o.zoom || 1) }); g.box(-10, -100, 1100, 362, 0, '#F6F1E2'); } else g.clip(C, m, t, { crop: CR, ...o, fx: 0.42, fy: 1, zoom: 1 + ((o.zoom || 1) - 1) * 0.35 }); };
  const put = (r, i, txt, sp = 1) => ({ get d() { return 1; }, r, i, txt, sp });
  const s = () => { const m = M(), L = [];
    L.push({ d: 2.8, draw(g, t, d) { view(g, 'put1_2', t, { off: -1.6, speed: 0.62, zoom: 1.12 - 0.04 * t }); sm(g, '소리를 켜고 보세요', t, d, v ? 330 : 120); } });
    const T = ['돌리고', '뒤집고', '맞춰 보면', '딱.'];
    for (const r of [1, 2, 3]) { const k = `play${r}`, a = m[k] + (r > 1 ? 40 : 10), b = m['done' + r] + (r === 3 ? 40 : 26), sp = r === 1 ? 0.95 : r === 2 ? 1.15 : 1.3, d = (b - a) / 30 / sp; L.push({ d, sfx: [['sparkle', d - 0.95, 0.8]], draw(g, t, D) { view(g, a, t, { speed: sp, zoom: 1 + 0.12 * ease((t - D + 2) / 1.4), fy: 0.3 }); const q = r === 1 ? T : r === 2 ? ['이번엔 구름 칸', '당근 옆엔 오이', '김밥은 여기', '딱.'] : ['마지막 도시락', '새우도 넣고', '조금만 더', '꼭 맞았어요']; if (r === 1 || v || 1) { const i = Math.min(3, Math.floor(t / D * 4)); sm(g, r === 1 ? q[i] : i === 3 ? q[3] : i === 0 ? q[0] : '', t - i * D / 4, D / 4); } } }); if (v && r === 2) { /* 세로는 두 판이면 충분해요 */ } }
    if (v) L.splice(2, 1);
    L.push({ d: v ? 4 : 5, sfx: [['sparkle', 0.3, 0.7]], draw(g, t) { g.fill(['#86C36A', '#4F9A47']); g.c.save(); g.c.globalAlpha = 0.18; for (let x = 0; x < g.W; x += 180) g.box(x, 0, 90, g.H, 0, '#fff'); for (let y = 0; y < g.H; y += 180) g.box(0, y, g.W, 90, 0, '#fff'); g.c.restore(); g.end(t, { name: '꼭 맞는 도시락', top: '빈칸이 채워질 때의 기분', say: ['반찬 조각을 돌리고 뒤집는', '도형 보드게임'], f: F, wt: 700, y: 0.35, btn: '#FFE08A', hero: [C, 'done3', [0, 0.36, 1, 0.34]], hm: E.M.meta[C].marks.done3 + 34, sh: 14 }); } });
    return L; };
  return { clips: [C], fonts: [F], weights: { [F]: [400, 700] }, qr: 'lunch-fit', music: 'lunch', scenes: s, shift: 60, mix: { app: 1.35, music: 0.34, sfx: 0.45 }, thumb(g) { g.fill('#5FA652'); g.still('lunch_h', E.M.meta.lunch_h.marks.put3_2 + 14, { x: 0, y: 0, w: 1280, h: 540, crop: [0.08, 0.44, 0.84, 0.56], fy: 0.75 }); g.box(0, 540, 1280, 180, 0, '#24452c'); g.text('딱. 소리에 [기분 좋아지는] 영상', 640, 634, 96, { f: F, wt: 700, hi: '#FFE08A', max: 1220 }); } };
};
