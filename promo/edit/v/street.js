// 겨울 골목 음악 가게 — 호떡집 알바 첫날, 손글씨 일기
export default (v, E) => {
  const { clamp, back, spring, ease } = E, C = v ? 'street_v' : 'street_h', F = 'Nanum Pen Script', cx = v ? 540 : 960, ink = '#3a2a20';
  const page = (g) => { g.fill('#F6EBD3'); const c = g.c; c.strokeStyle = 'rgba(160,110,60,.22)'; c.lineWidth = 3; for (let y = 120; y < g.H; y += 96) { c.beginPath(); c.moveTo(0, y); c.lineTo(g.W, y); c.stroke(); } c.strokeStyle = 'rgba(210,80,60,.4)'; c.beginPath(); c.moveTo(v ? 70 : 90, 0); c.lineTo(v ? 70 : 90, g.H); c.stroke(); };
  // 글자가 한 자씩 써져요
  const pen = (g, t, ls, x, y, sz) => { let n = Math.floor(t * 17); ls.forEach((l, i) => { const p = l.replace(/[[\]]/g, ''); if (n <= 0) return; const cut = p.slice(0, n), hi = /\[/.test(l), full = n >= p.length; g.text(full && hi ? l : cut, x, y + i * sz * 1.08, sz, { f: F, wt: 400, col: ink, hi: '#D2452B', al: 'left', max: v ? 960 : 700 }); n -= p.length; }); };
  const SC = v ? [0.045, 0.118, 0.91, 0.39] : [0.02, 0.1, 0.6, 0.85], NT = v ? [0.045, 0.5, 0.91, 0.49] : null;
  const pic = (g, m, t, o = {}) => { page(g); const r = o.rot ?? -0.018; const B = v ? { w: 960, h: o.h || 760 } : { w: 1020, h: 800 }; g.at(v ? 550 : 1330, v ? 990 + ((o.h || 760) - 760) / 2 : 540, 1, r, () => { g.box(-B.w / 2 - 28, -B.h / 2 - 28, B.w + 56, B.h + 100, 6, '#fff', { sh: 26 }); g.clip(C, m, t, { x: -B.w / 2, y: -B.h / 2, w: B.w, h: B.h, crop: o.cr || SC, ...o, rot: 0 }); g.box(-90, -B.h / 2 - 62, 180, 60, 2, 'rgba(240,190,90,.75)', { rot: 0.03 }); }); };
  const tx = v ? 110 : 140, ty = v ? 260 : 300, sz = v ? 122 : 112;
  const day = (m, d, ls, o = {}) => ({ d, sfx: [['page', 0, 0.8], ...(o.sfx || [])], draw(g, t, D) { pic(g, m, t, o); pen(g, t, ls, tx, ty, sz); if (o.fx) o.fx(g, t); if (o.mark && t > 0.9) g.text(o.mark, v ? 880 : 420, v ? 1620 : 830, v ? 200 : 180, { f: F, wt: 400, col: '#D2452B', rot: -0.15, sc: back((t - 0.9) / 0.2) }); } });
  const s = () => [
    { d: 3, sfx: [['page', 0]], draw(g, t) { pic(g, 'home', t, { vol: 0, off: 0.2, cr: v ? [0, 0, 1, 0.6] : [0, 0, 1, 1] }); pen(g, t + 0.25, ['12월 24일 눈.', '호떡집 [알바 첫날]'], tx, ty, sz); } },
    day('open', v ? 2.8 : 3.4, ['손님이 말 대신', '[악보]를 내민다…?'], { cr: v ? [0.045, 0.34, 0.91, 0.39] : [0.02, 0.05, 0.96, 0.93], speed: 0.5 }),
    day('wrong', 3, ['음… 이건 [레!]', '…아니었다'], { sfx: [['no', 0.9]], h: 930, cr: v ? NT : [0.02, 0.05, 0.96, 0.93], rot: 0.015, speed: 0.64, mark: '땡' }),
    day('first', 2.4, ['맨 아래 덧줄은', '[도!]'], { h: 930, cr: v ? NT : [0.02, 0.05, 0.96, 0.93], sfx: [['ok', 0.8, 0.6]], speed: 0.45, max: E.M.meta[C].marks.first + (v ? 19 : 19) }),
    day('burnt', v ? 3 : 3.6, ['잠깐 멍때렸더니', '[태워 먹었다]'], { off: -1.2, rot: 0.02, mark: '으악', sfx: [['sizzle', 0.2, 1.4]] }),
    day('good', v ? 4.2 : 6, ['그런데 점점', '[손이 외운다]'], { off: 5.5, rot: -0.01, cr: v ? undefined : [0.02, 0.05, 0.96, 0.93] }),
    ...(v ? [] : [day('good', 4.6, ['도, 레, 미. 악보를', '[읽는 나], 뭐지?'], { off: 11, cr: [0.02, 0.05, 0.96, 0.93], rot: 0.012 })]),
    day('end', 3.2, ['호떡 [16개] 완판!', '별도 세 개.'], { cr: v ? [0.04, 0, 0.92, 0.6] : [0.1, 0, 0.8, 0.95], sfx: [['up', 0.5]], off: 0.4 }),
    { d: 4.4, sfx: [['page', 0], ['sparkle', 0.4]], draw(g, t) { page(g); g.end(t, { name: '겨울 골목 음악 가게', top: '악보 읽는 호떡집,', say: ['음표를 보고 계이름을 누르면 호떡이 구워져요', '1~10단계'], f: F, col: ink, sz: v ? 170 : 160, btn: '#D2452B', btnc: '#fff', y: 0.35, hl: '#fff', hero: [C, 'good', SC] }); } }];
  return { clips: [C], fonts: [F], qr: 'music-street', music: 'street', scenes: s, mix: { app: 0.8, music: 0.5 }, shift: 40, thumb(g) { page(g); g.at(900, 380, 1, 0.03, () => { g.box(-330, -270, 660, 580, 6, '#fff', { sh: 26 }); g.still('street_h', E.M.meta.street_h.marks.good + 200, { x: -305, y: -245, w: 610, h: 460, crop: [0.02, 0.05, 0.6, 0.85] }); }); g.text('호떡집 알바', 290, 170, 150, { f: F, wt: 400, col: ink, max: 520 }); g.text('첫날인데', 290, 310, 150, { f: F, wt: 400, col: ink }); g.text('주문이 [악보]', 290, 500, 170, { f: F, wt: 400, col: ink, hi: '#D2452B', max: 530 }); } };
};
