// 규칙만 있어요(화면 없음). 자음 11개와 모음 9개를 받아 정해진 시간 동안 가로세로로 낱말을 만들어요.
import { CON, VOW, compose, split, pieces } from './hangul.js';
import { EASY } from './easy.js';
export const COLS = 6, ROWS = 6, NC = 11, NV = 9, BONUS = 10;
const BAG_C = { ㄱ: 5, ㄴ: 4, ㄷ: 4, ㄹ: 4, ㅁ: 4, ㅂ: 3, ㅅ: 4, ㅇ: 6, ㅈ: 3, ㅊ: 1, ㅋ: 1, ㅌ: 1, ㅍ: 2, ㅎ: 2 }, BAG_V = { ㅏ: 7, ㅑ: 1, ㅓ: 4, ㅕ: 2, ㅗ: 5, ㅛ: 1, ㅜ: 5, ㅠ: 1, ㅡ: 3, ㅣ: 7 }; // 자음 44개, 모음 36개
const bag = (o) => Object.entries(o).flatMap(([j, n]) => Array(n).fill(j)), mix = (l, rnd) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const BAG = [bag(BAG_C), bag(BAG_V)];

/** 한 판 나누기: 사람마다 {tiles: [자모], at: [조각이 놓인 칸 또는 null], cells: 칸마다 놓인 조각 번호 차례} */
export function deal(n, rnd = Math.random) { const c = mix(BAG[0], rnd), v = mix(BAG[1], rnd); return Array.from({ length: n }, (_, i) => { const by = (l, o) => l.sort((a, b) => o.indexOf(a) - o.indexOf(b)); return { tiles: [...by(c.slice(i * NC, (i + 1) * NC), CON), ...by(v.slice(i * NV, (i + 1) * NV), VOW)], cells: Array.from({ length: COLS * ROWS }, () => []) }; }); }
export const used = (b, t) => b.cells.some((c) => c.includes(t));
export const read = (b, cell) => compose(b.cells[cell].map((t) => b.tiles[t]));
/** 조각 놓기. 글자가 될 수 없으면 false */
export function put(b, cell, t) { if (used(b, t) || !compose([...b.cells[cell], t].map((x) => b.tiles[x]))) return false; b.cells[cell].push(t); return true; }
export const pop = (b, cell) => b.cells[cell].pop();
export const clear = (b, cell) => b.cells[cell].splice(0);
export function swap(b, x, y) { [b.cells[x], b.cells[y]] = [b.cells[y], b.cells[x]]; }

/** 놓인 낱말 찾기. 이어진 글자는 처음부터 끝까지가 한 낱말이고, 그 일부분은 따로 세지 않아요 */
export function words(b, ok) {
  const at = b.cells.map((c) => (c.length ? compose(c.map((t) => b.tiles[t])) : null)), out = [], alone = new Set(at.flatMap((x, i) => (x ? [i] : [])));
  const scan = (line) => { let run = []; for (const i of [...line, -1]) { if (i >= 0 && at[i]) { run.push(i); continue; } if (run.length > 1) { const w = run.map((k) => at[k].ch).join(''); run.forEach((k) => alone.delete(k)); out.push({ w, cells: run, ok: run.every((k) => at[k].full) && ok(w) }); } run = []; } };
  for (let r = 0; r < ROWS; r++) scan(Array.from({ length: COLS }, (_, c) => r * COLS + c)); for (let c = 0; c < COLS; c++) scan(Array.from({ length: ROWS }, (_, r) => r * COLS + c));
  for (const i of alone) out.push({ w: at[i].ch, cells: [i], ok: at[i].full && ok(at[i].ch) }); return out;
}
export const worth = (n) => (n * (n + 1)) / 2; // 1글자 1점, 2글자 3점, 3글자 6점, 4글자 10점 …
/** 점수: 같은 낱말을 두 번 만들어도 한 번만. 조각 20개를 모두 맞는 낱말에 쓰면 10점 더 */
export function score(b, ok) { const l = words(b, ok), good = l.filter((x, i) => x.ok && l.findIndex((y) => y.w === x.w) === i), all = b.tiles.every((_, t) => used(b, t)) && l.every((x) => x.ok); return { list: l, good, all, pt: good.reduce((s, x) => s + worth(x.cells.length), 0) + (all ? BONUS : 0) }; }

/* ── 로봇: 쉬운 낱말만 써요 ── */
const VOCAB = EASY.map((w) => ({ w, need: count(pieces(w)) })); function count(l) { const o = {}; for (const j of l) o[j] = (o[j] || 0) + 1; return o; }
/** 낱말을 놓을 차례 [{w, cells, tiles}]. most: 몇 낱말까지, tries: 몇 번 고쳐 생각하는지 */
export function plan(b, { most = 9, tries = 60, long = 4 } = {}, rnd = Math.random) {
  let best = [], top = -1;
  for (let k = 0; k < tries; k++) {
    const have = count(b.tiles), grid = {}, got = [], fits = (n) => Object.entries(n).every(([j, c]) => (have[j] || 0) >= c); let pt = 0;
    while (got.length < most) {
      const can = VOCAB.filter((v) => v.w.length <= long && !got.some((g) => g.w === v.w)); let pick = null;
      if (got.length && rnd() < 0.7) { // 이미 놓인 글자에 걸치기
        const list = mix(can.filter((v) => [...v.w].some((ch) => got.some((g) => g.w.includes(ch)))), rnd); for (const v of list) { pick = cross(v.w, grid); if (pick) { const n = count(pick.fresh.flatMap(split)); if (fits(n)) { pick.need = n; break; } pick = null; } }
      }
      if (!pick) { const list = mix(can.filter((v) => fits(v.need)), rnd).slice(0, 6).sort((x, y) => y.w.length - x.w.length); for (const v of list) { const c = free(v.w, grid); if (c) { pick = { w: v.w, cells: c, need: v.need }; break; } } }
      if (!pick) break; for (const j in pick.need) have[j] -= pick.need[j]; pick.cells.forEach((c, i) => { grid[c] = pick.w[i]; }); got.push(pick); pt += worth(pick.w.length);
    }
    if (Object.values(have).every((n) => !n)) pt += BONUS; if (pt > top) { top = pt; best = got; }
  }
  const left = b.tiles.map((j, i) => [j, i]), done = new Set(); return best.map(({ w, cells }) => ({ w, cells, put: cells.flatMap((c, i) => { if (done.has(c)) return []; done.add(c); return split(w[i]).map((j) => { const k = left.findIndex((x) => x[0] === j); return [c, left.splice(k, 1)[0][1]]; }); }) }));
}
const line = (r, c, n, down) => (down ? r + n <= ROWS : c + n <= COLS) ? Array.from({ length: n }, (_, i) => (down ? (r + i) * COLS + c : r * COLS + c + i)) : null;
const MIDDLE = Array.from({ length: COLS * ROWS }, (_, i) => i).sort((a, b) => far(a) - far(b)); function far(i) { return Math.abs(Math.floor(i / COLS) - 2) + Math.abs((i % COLS) - 1.6); } // 가운데부터
/** 다른 글자와 닿지 않는 빈 자리 */
function free(w, grid) { for (const s of MIDDLE) for (const down of [false, true]) { const r = Math.floor(s / COLS), c = s % COLS; const l = line(r, c, w.length, down); if (l && l.every((x) => !grid[x] && touch(x).every((y) => !grid[y]))) return l; } return null; }
const touch = (c) => { const r = Math.floor(c / COLS), x = c % COLS, o = []; if (r) o.push(c - COLS); if (r < ROWS - 1) o.push(c + COLS); if (x) o.push(c - 1); if (x < COLS - 1) o.push(c + 1); return o; };
/** 한 글자를 같이 쓰며 엇갈리는 자리 */
function cross(w, grid) { for (const [c, ch] of Object.entries(grid)) for (let i = 0; i < w.length; i++) if (w[i] === ch) for (const down of [false, true]) { const r = Math.floor(c / COLS) - (down ? i : 0), x = (c % COLS) - (down ? 0 : i); if (r < 0 || x < 0) continue; const l = line(r, x, w.length, down); if (!l) continue; const inside = new Set(l); if (l.every((y, k) => (k === i ? touch(y).every((z) => inside.has(z) || !grid[z] || (down ? Math.abs(z - y) === 1 : Math.abs(z - y) === COLS)) : !grid[y] && touch(y).every((z) => inside.has(z) || !grid[z])))) return { w, cells: l, fresh: [...w].filter((_, k) => k !== i) }; } return null; }
/* ── 도움: 남은 조각으로 지을 수 있는 쉬운 낱말 ── */
const simple = (w) => w.length < 4 && [...w].every((ch) => split(ch).length === 2), STEP = [VOCAB.filter((v) => simple(v.w)), VOCAB.filter((v) => v.w.length < 3 && !simple(v.w)), VOCAB.filter((v) => v.w.length > 2 && !simple(v.w))];
const minus = (have, need) => { const o = { ...have }; for (const j in need) o[j] -= need[j]; return o; }, room = (have, need) => { for (const j in need) if ((have[j] || 0) < need[j]) return false; return true; };
/** 이 조각들로 목록의 낱말을 몇 개까지 지을 수 있는지(여러 번 해 본 값) */
function most(have, list, rnd, tries = 6) { const l = list.filter((v) => room(have, v.need)); let top = 0; for (let k = 0; k < tries; k++) { let h = have, c = 0; for (const v of mix(l, rnd)) if (room(h, v.need)) { h = minus(h, v.need); c++; } top = Math.max(top, c); } return top; }
/** 지금 판에 놓을 수 있는 낱말 {w, cells}. 받침 없는 쉬운 낱말부터 골라요. 없으면 null */
export function suggest(b, skip = new Set(), rnd = Math.random) {
  const grid = {}, have = count(b.tiles.filter((_, t) => !used(b, t))), fits = (n) => Object.entries(n).every(([j, c]) => (have[j] || 0) >= c); b.cells.forEach((c, i) => { if (c.length) grid[i] = read(b, i).ch; });
  const made = new Set(words(b, () => true).map((x) => x.w)), can = (l) => mix(l.filter((v) => !skip.has(v.w) && !made.has(v.w)), rnd);
  for (const list of STEP) {
    // 이 낱말을 짓고 나서도 쉬운 낱말을 가장 많이 더 지을 수 있는 것으로
    let best = null, top = -1; for (const v of can(list).filter((v) => fits(v.need)).slice(0, 24)) { const cells = free(v.w, grid); if (!cells) continue; const n = most(minus(have, v.need), list, rnd); if (n > top) { top = n; best = { w: v.w, cells }; } } if (best) return best;
    for (const v of can(list)) { const p = cross(v.w, grid); if (p && p.fresh.length && fits(count(p.fresh.flatMap(split)))) return { w: v.w, cells: p.cells }; }
  } return null;
}
/** 도움 낱말에서 다음에 할 일: {cell, tile}, 다 지었으면 'done', 이제 지을 수 없으면 null */
export function nextStep(b, { w, cells }) {
  for (let i = 0; i < w.length; i++) { const left = split(w[i]); for (const t of b.cells[cells[i]]) { const k = left.indexOf(b.tiles[t]); if (k < 0) return null; left.splice(k, 1); } if (!left.length) continue; const tile = b.tiles.findIndex((j, t) => j === left[0] && !used(b, t)); return tile < 0 ? null : { cell: cells[i], tile }; } return 'done';
}
/** 쉬운 판: 여러 번 나눠 보고, 사람마다 쉬운 낱말을 가장 많이 지을 수 있는 것을 골라요 */
export function dealEasy(n, humans, rnd = Math.random) {
  let best, top = -1; for (let k = 0; k < 30; k++) { const d = deal(n, rnd), low = Math.min(...humans.map((i) => most(count(d[i].tiles), STEP[0], rnd))); if (low > top) { top = low; best = d; } } return best;
}
export function ranking(pts) { const l = pts.map((score, who) => ({ who, score })).sort((a, b) => b.score - a.score); l.forEach((x, i) => { x.rank = i && l[i - 1].score === x.score ? l[i - 1].rank : i + 1; }); return l; }
