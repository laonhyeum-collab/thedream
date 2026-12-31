// 모든 보드게임이 같이 쓰는 계산: 섞기·줄 세우기·로봇 생각. 화면과 상관없어서 node 로 시험해요.
export const range = (n, a = 0) => Array.from({ length: n }, (_, i) => i + a);
export const seeded = (seed) => { let q = (seed * 7919 + 13) % 2147483647 || 1; return () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646; };
export const int = (r, n) => Math.floor(r() * n);
export const pick = (r, a) => a[int(r, a.length)];
export const shuffle = (r, a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = int(r, i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const clone = (s) => structuredClone(s);
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const drop = (a, v) => { const i = a.indexOf(v); if (i >= 0) a.splice(i, 1); return i >= 0; };
export const count = (a) => { const m = {}; for (const v of a) m[v] = (m[v] || 0) + 1; return m; };
/** 자리 색: 나·로봇들 */
export const SEAT = ['#D9482F', '#35804F', '#F2B233', '#E27A93'];
export const HUE = ['#E0573F', '#F3B63F', '#3FA37F', '#F28F3B', '#F29BA6', '#8A5A3C', '#9CC15B', '#FFFDF6'];
export const HUE_NAME = ['빨강', '노랑', '초록', '주황', '분홍', '밤색', '연두', '하양'];
/** 있었던 일을 화면에 알리기. kind: good bad say · at: 물건 이름이나 자리 번호 */
export const tell = (s, kind, at, text) => { (s.ev ||= []).push({ kind, at, text }); };
export const next = (s) => { s.turn = (s.turn + 1) % s.n; };
export const best = (a, f) => { let b = null, v = -Infinity; for (const x of a) { const q = f(x); if (q > v) { v = q; b = x; } } return b; };
/** n개를 가운데 맞춰 놓을 자리들. max개가 넘으면 다음 줄로 */
export function rows(n, gap, z, max = 99, dz = 2) { return range(n).map((i) => { const line = Math.floor(i / max), k = Math.min(max, n - line * max); return { x: (i % max - (k - 1) / 2) * gap, z: z + line * dz }; }); }
/** 보기 단추로 고르기: 식탁 아래 큰 카드 */
export const choices = (list, z, { gap = 2.6, max = 4, w = 2.4, d = 1.3 } = {}) => { const at = rows(list.length, gap, z, max, d + 0.25); return list.map((o, i) => ({ id: `ch${i}`, w, d, h: 0.25, c: '#FFD766', ...at[i], ...o })); };
/** 격자 이웃 */
export const D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], D8 = [...D4, [1, 1], [-1, 1], [-1, -1], [1, -1]];
/** 점수 큰 차례로 등수 */
export const ranking = (score, low) => { const l = score.map((v, i) => ({ i, v })).sort((a, b) => (low ? a.v - b.v : b.v - a.v)); return l.map((x) => ({ ...x, rank: l.filter((y) => (low ? y.v < x.v : y.v > x.v)).length + 1 })); };

/** 로봇이 고를 수. g.bot 이 있으면 그것, g.deep 이면 몇 수 앞까지, 아니면 g.rate 로 한 수 앞을 봐요 */
export function think(g, s, r, level = 'mid', ms = 260) {
  const L = g.moves(s); if (L.length < 2) return L[0]; const me = s.turn, wild = { easy: 0.45, mid: 0.12, hard: 0 }[level]; if (!g.noWild && r() < wild) return g.bot && r() < 0.6 ? g.bot(s, L, r, level) : pick(r, L); if (g.bot) return g.bot(s, L, r, level); if (!g.rate) return pick(r, L);
  const val = (q, p) => (q.over ? (q.win === p ? 1e6 : q.win >= 0 ? -1e6 : 0) : 0) + g.rate(q, p), end = Date.now() + ms;
  const step = (q, m) => { const c = clone(q); c.ev = []; g.play(c, m, r); return c; };
  const look = (q, d, a, b) => { if (q.over || !d || Date.now() > end) return val(q, me) + (q.over ? d : 0); const mine = q.turn === me; let v = mine ? -Infinity : Infinity; for (const m of (g.good?.(q) || g.moves(q)).slice(0, 60)) { const x = look(step(q, m), d - 1, a, b); if (mine) { v = Math.max(v, x); a = Math.max(a, v); } else { v = Math.min(v, x); b = Math.min(b, v); } if (a >= b) break; } return v; };
  const D = g.deep ? { easy: 0, mid: 1, hard: g.deep }[level] : 0, list = shuffle(r, g.good?.(s) || L); let top = null, all = [];
  for (let d = 0; d <= D; d++) { const now = []; let a = -Infinity; for (const m of d ? all.map((x) => x.m) : list) { if (d && Date.now() > end) break; const v = look(step(s, m), d, a, Infinity); now.push({ m, v }); a = Math.max(a, v); } if (d && now.length < all.length) break; all = now.sort((x, y) => y.v - x.v); top = all[0].m; }
  return top;
}
/** 손에 든 카드 자리: 많으면 겹치지 않게 줄을 나눠요 */
export const fan = (n, z, tall, w = 1.4, d = 1.95) => rows(n, w, z, tall ? Math.max(5, Math.ceil(n / Math.ceil(n / 7))) : 14, d);
/** 바둑판 칸 만들기 */
export const grid = (W, H, fn, u = 1) => range(W * H).map((i) => { const x = i % W, z = Math.floor(i / W); return { id: `c${i}`, x: (x - (W - 1) / 2) * u, z: (z - (H - 1) / 2) * u, w: u * 0.95, d: u * 0.95, h: 0.16, ...fn(i, x, z) }; });

/** 이름이나 수 뒤에 알맞은 말 붙이기: josa(26, '을', '를') → 26을 */
export const josa = (w, a, b) => { const c = String(w).at(-1), n = c.charCodeAt(0) - 0xAC00; return `${w}${/\d/.test(c) ? ('013678'.includes(c) ? a : b) : n >= 0 && n < 11172 && n % 28 ? a : b}`; };

/** 구불구불한 길: 점 P 를 부드럽게 이어 같은 간격으로 n 곳. [x, z, 방향] */
export function trail(P, n, round) {
  const at = (k) => P[round ? (k + P.length * 4) % P.length : Math.max(0, Math.min(P.length - 1, k))], m = round ? P.length : P.length - 1, L = []; for (let i = 0; i < m; i++) for (let j = 0; j < 24; j++) { const t = j / 24, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; L.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } L.push(round ? L[0] : P.at(-1));
  const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); return range(n).map((k) => { const w = (k / (round ? n : n - 1)) * D.at(-1); let i = 1; while (i < D.length - 1 && D[i] < w) i++; const t = (w - D[i - 1]) / (D[i] - D[i - 1] || 1), a = L[i - 1], b = L[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, -Math.atan2(b[1] - a[1], b[0] - a[0])]; });
}
