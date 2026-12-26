// 🧩 나라 퍼즐 네 가지의 규칙만(화면 없음): 조각 맞추기 · 판 채우기 · 배 빼내기 · 숫자 추리
// ── 조각 맞추기 ──────────────────────────────────
export const centroid = (p) => { let x = 0, y = 0; for (const [a, b] of p) { x += a; y += b; } return [x / p.length, y / p.length]; };
export const centered = (p) => { const [cx, cy] = centroid(p); return p.map(([x, y]) => [x - cx, y - cy]); };
export function rotate(p, deg) {
  const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return p.map(([x, y]) => [x * c - y * s, x * s + y * c]);
}
export function area(p) { let a = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1; } return Math.abs(a) / 2; }
// 두 모양(가운데를 맞춘 꼭짓점들)이 같은지
export function sameShape(a, b, tol = 0.12) {
  if (a.length !== b.length) return false;
  return a.every(([x, y]) => b.some(([u, v]) => Math.hypot(x - u, y - v) < tol));
}
// 조각(base: 가운데 맞춘 꼭짓점, angle, 위치 cx,cy)을 빈자리(slots: {k, p, by})에 놓을 수 있으면 그 번호
export function snapSlot(piece, slots, near = 0.7) {
  const shape = rotate(piece.base, piece.angle);
  let best = -1, bd = near;
  slots.forEach((s, i) => {
    if (s.by != null || s.k !== piece.k) return;
    const [sx, sy] = centroid(s.p), d = Math.hypot(piece.cx - sx, piece.cy - sy);
    if (d < bd && sameShape(shape, centered(s.p))) { best = i; bd = d; }
  });
  return best;
}

// ── 판 채우기 ───────────────────────────────────
export function normCells(cells) {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
export const turnCells = (cells) => normCells(cells.map(([x, y]) => [-y, x]));   // 시계 방향 90°
export function canPlace(w, h, used, cells, ox, oy) {
  return cells.every(([x, y]) => { const X = x + ox, Y = y + oy; return X >= 0 && Y >= 0 && X < w && Y < h && !used.has(X + ',' + Y); });
}
// 답이 있는지(테스트·문제 만들 때). 돌리기만, 뒤집기 없음
export function boardSolution(w, h, pieces) {
  const total = pieces.reduce((s, p) => s + p.length, 0);
  if (total !== w * h) return null;
  const forms = pieces.map((p) => { const out = []; let c = normCells(p); for (let i = 0; i < 4; i++) { if (!out.some((f) => JSON.stringify(f) === JSON.stringify(c))) out.push(c); c = turnCells(c); } return out; });
  const used = new Set(), left = pieces.map((_, i) => i), plan = [];
  function go() {
    let fx = -1, fy = -1;
    outer: for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!used.has(x + ',' + y)) { fx = x; fy = y; break outer; }
    if (fx < 0) return true;
    for (let li = 0; li < left.length; li++) {
      const pi = left[li];
      for (const f of forms[pi]) {
        const [ax, ay] = f[0], ox = fx - ax, oy = fy - ay;   // 첫 칸(위·왼쪽)을 빈칸에 맞춰요
        if (!canPlace(w, h, used, f, ox, oy)) continue;
        f.forEach(([x, y]) => used.add((x + ox) + ',' + (y + oy))); left.splice(li, 1); plan.push({ pi, f, ox, oy });
        if (go()) return true;
        plan.pop(); left.splice(li, 0, pi); f.forEach(([x, y]) => used.delete((x + ox) + ',' + (y + oy)));
      }
    }
    return false;
  }
  return go() ? plan : null;
}

// ── 배 빼내기 ───────────────────────────────────
export const N = 6, EXIT_ROW = 2;
export const cellsOf = ([r, c, len, d]) => Array.from({ length: len }, (_, k) => (d === 'v' ? [r + k, c] : [r, c + k]));
function occ(boats, skip = -1) { const s = new Set(); boats.forEach((b, i) => { if (i !== skip) cellsOf(b).forEach(([r, c]) => s.add(r + ',' + c)); }); return s; }
// 배 i가 갈 수 있는 범위(앞쪽 칸 번호): [가장 작은 값, 가장 큰 값]
export function slideRange(boats, i) {
  const [r, c, len, d] = boats[i], o = occ(boats, i), free = (rr, cc) => rr >= 0 && cc >= 0 && rr < N && cc < N && !o.has(rr + ',' + cc);
  let lo = d === 'v' ? r : c, hi = lo;
  if (d === 'v') { while (free(lo - 1, c)) lo--; while (free(hi + len, c)) hi++; } else { while (free(r, lo - 1)) lo--; while (free(r, hi + len)) hi++; }
  return [lo, hi];
}
export const slideWin = (boats) => boats[0][1] + boats[0][2] === N;
// 가장 적은 움직임 수(테스트용 BFS). 못 풀면 -1
export function slideBest(start) {
  const keyOf = (bs) => bs.map((b) => b[0] + '' + b[1]).join('|');
  const seen = new Set([keyOf(start)]); let q = [start], steps = 0;
  while (q.length) {
    const nq = [];
    for (const bs of q) {
      if (slideWin(bs)) return steps;
      bs.forEach((b, i) => {
        const [lo, hi] = slideRange(bs, i), cur = b[3] === 'v' ? b[0] : b[1];
        for (let v = lo; v <= hi; v++) {
          if (v === cur) continue;
          const nb = bs.map((x) => x.slice()); if (b[3] === 'v') nb[i][0] = v; else nb[i][1] = v;
          const k = keyOf(nb); if (!seen.has(k)) { seen.add(k); nq.push(nb); }
        }
      });
    }
    q = nq; steps++;
  }
  return -1;
}

// ── 숫자 추리 ───────────────────────────────────
// 힌트 종류: 크다·작다·짝수·홀수·3의 배수·아니다
function cluePool(max) {
  const out = [];
  for (let k = 2; k < max; k++) { out.push({ t: 'gt', k, txt: `${k}보다 큰 수예요.`, ok: (n) => n > k }); out.push({ t: 'lt', k, txt: `${k}보다 작은 수예요.`, ok: (n) => n < k }); }
  out.push({ t: 'even', txt: '짝수예요. (2, 4, 6 …)', ok: (n) => n % 2 === 0 });
  out.push({ t: 'odd', txt: '홀수예요. (1, 3, 5 …)', ok: (n) => n % 2 === 1 });
  out.push({ t: 'm3', txt: '3의 배수예요. (3, 6, 9 …)', ok: (n) => n % 3 === 0 });
  out.push({ t: 'nm3', txt: '3의 배수가 아니에요.', ok: (n) => n % 3 !== 0 });
  for (let k = 1; k <= max; k++) out.push({ t: 'ne', k, txt: `${k}은(는) 아니에요.`, ok: (n) => n !== k });
  return out;
}
// 한 판: 답 하나 + 힌트 2~4개(답이 딱 하나 남을 때까지)
export function makeRound(max, rnd = Math.random) {
  const pool = cluePool(max);
  for (let tries = 0; tries < 200; tries++) {
    const answer = 1 + Math.floor(rnd() * max);
    let cand = Array.from({ length: max }, (_, i) => i + 1);
    const clues = [];
    const usable = pool.filter((c) => c.ok(answer) && c.t !== 'ne');
    while (cand.length > 1 && clues.length < 4) {
      // 후보를 줄이지만 너무 한 번에 끝내지 않는 힌트(재미): 남는 수가 가장 많은 것 중 하나
      // 같은 종류 힌트는 한 번만("6보다 작다" 다음에 "5보다 작다" 같은 겹치는 힌트 없게)
      const opts = usable.filter((c) => !clues.some((u) => u.t === c.t)).map((c) => ({ c, left: cand.filter(c.ok).length })).filter((o) => o.left < cand.length);
      if (!opts.length) break;
      const goal = clues.length < 1 ? Math.ceil(cand.length / 2) : 1;
      opts.sort((a, b) => Math.abs(a.left - goal) - Math.abs(b.left - goal) || rnd() - 0.5);
      const top = opts.filter((o) => Math.abs(o.left - goal) === Math.abs(opts[0].left - goal));
      const pick = top[Math.floor(rnd() * top.length)];
      clues.push(pick.c); cand = cand.filter(pick.c.ok);
    }
    if (cand.length === 1 && clues.length >= 2) return { answer, clues: clues.map(({ t, k, txt }) => ({ t, k, txt })) };
  }
  return { answer: 2, clues: [{ t: 'even', txt: '짝수예요. (2, 4, 6 …)' }, { t: 'lt', k: 4, txt: '4보다 작은 수예요.' }] };
}
const CLUE_OK = { gt: (n, k) => n > k, lt: (n, k) => n < k, even: (n) => n % 2 === 0, odd: (n) => n % 2 === 1, m3: (n) => n % 3 === 0, nm3: (n) => n % 3 !== 0, ne: (n, k) => n !== k };
export const clueOk = (c, n) => CLUE_OK[c.t](n, c.k);
// 고른 수가 어느 힌트에 안 맞는지(-1이면 다 맞음)
export const firstMiss = (round, n) => round.clues.findIndex((c) => !clueOk(c, n));
export const matches = (round, max) => Array.from({ length: max }, (_, i) => i + 1).filter((n) => firstMiss(round, n) < 0);
