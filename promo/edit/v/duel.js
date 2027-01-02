// 새 컨셉(한 편 = 한 판의 승부) 공용 틀: 촬영한 화면 가득 + 제목 · 초읽기 · 점수판 · 꼬리표. 색·글꼴·문구는 편마다 달라요
//   const D = duel(v, E, { C: 촬영 이름, F: 글꼴, st: 글자 테두리, hi: 강조색, X·mx: 가로 제목 칸 가운데와 너비 })
export const duel = (v, E, { C, F, st, hi, cf = F, wt = 400, X = 345, mx = 600 }) => {
  const { clamp, back, ease } = E, clip = v ? C : C + 'h', x0 = v ? 540 : X, K = () => E.M.meta[clip].key, T = () => K().T;
  const film = (g, t0, t, o = {}) => { g.fill(st); g.clip(clip, Math.round(t0 * 30), t, { ...(v ? { x: -32, y: -57, w: 1144, h: 2034 } : { x: -57, y: -32, w: 2034, h: 1144 }), vol: 0, ...o }); };
  // 제목. h·hs·hy 는 가로 화면에서 쓸 줄 나눔·크기·높이
  const head = (g, L, t, y = 330, sz = 140, o = {}) => { const z = v ? sz : o.hs || 120; g.lines(v ? L : o.h || L, x0, v ? y : o.hy || 330, z, t, { f: F, wt, st, sw: z * 0.22, hi, max: v ? 980 : mx, lh: z * 1.16, sh: 14, ...o }); };
  // n초 세기: t 가 0일 때 시작, 한 칸에 0.65초
  const clock = (g, t, y, n = 3, x = x0, hy = 860) => { const k = n - Math.floor(t / 0.65), u = (t % 0.65) / 0.65, r = v ? 140 : 110; if (t < 0 || k < 1) return; if (!v) { y = hy; x = x0; } g.circle(x, y, r, 'rgba(25,20,40,.8)'); g.ring(x, y, r, 1 - t / (0.65 * n), hi, 20); g.text(k, x, y + 8, r * 1.28 * (1.25 - 0.25 * ease(u * 3)), { f: cf, wt }); };
  const ticks = (end, n = 3) => [...Array(n)].map((_, i) => ['tick', end - 0.05 - 0.65 * (n - i), 1.5]);
  const tag = (g, s, t, y, bg, o = {}) => g.tag(s, x0, v ? y : o.hy || 620, v ? o.sz || 118 : o.hs || 88, { bg, col: '#fff', hi, f: F, wt, sc: back(t / 0.22), line: '#fff', lw: 9, r: 40, pad: 48, ...o });
  // 점수판: [[이름, 색, 점수, 방금 올랐나]]. 앱이 센 점수를 그대로 넣어요
  const board = (g, L, t, y = 1560, hy = 580) => { const w = L.length > 2 ? 310 : 420; L.forEach(([n, c, p, up], i) => { const k = back((t - i * 0.08) / 0.25), s = up ? 1 + 0.25 * Math.max(0, 1 - Math.abs(t - 0.25) / 0.3) : 1; if (k > 0) g.at(v ? 540 + (i - (L.length - 1) / 2) * w : x0, v ? y : hy + i * 116, k * s * (v ? 1 : 0.82), 0, () => { const W = w - 20; g.box(-W / 2, -72, W, 144, 44, '#fff', { line: c, lw: 12, sh: 20, sha: 0.35 }); g.text(n, -W / 4, 4, 58, { f: F, wt, col: '#2b2118', max: W * 0.42 }); g.text(`${p}점`, W / 5, 4, 72, { f: F, wt, col: up ? '#E2452F' : '#2b2118', max: W * 0.5 }); }); }); };
  const S = (i, say, draw, o = {}) => ({ d: T()[i + 1] - T()[i], say, at: 0.1, ...o, draw: (g, t, d) => draw(g, t, T()[i] + t, d) });
  const end = (say, bg, o) => ({ say, at: 0.2, pad: 0.8, sfx: [['whoosh', 0], ['up', 0.2, 0.7]], draw(g, t) { g.fill(bg); g.rays(v ? 540 : 700, v ? 760 : 480, '#fff', t, 14, 0.2); g.end(t, { f: F, wt, col: st, sub: st, btnc: '#fff', hw: 880, hh: 600, ...o, name: v || !Array.isArray(o.name) ? o.name : o.name.join(' '), sz: v ? o.sz || 170 : o.hsz || 145, hero: v && o.hero ? [clip, ...o.hero] : undefined }); } });
  return { clip, K, T, film, head, clock, ticks, tag, board, S, end, x0 };
};
