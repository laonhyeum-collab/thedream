// 문제 만들기: 빈칸 하나를 서로 다른 조각 묶음 6가지로 채울 수 있는 도시락만 골라요. node tools/make-puzzles.mjs
import { writeFileSync } from 'node:fs';
import { SHAPES, turn } from '../js/game.js';
let q = 20261224; const rnd = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646, pick = (l) => l[Math.floor(rnd() * l.length)];
const IDS = Object.keys(SHAPES), ORI = Object.fromEntries(IDS.map((id) => { const m = new Map(); for (const f of [0, 1]) for (let r = 0; r < 4; r++) { const c = turn(id, r, f), k = c.map(String).sort().join('|'); if (!m.has(k)) m.set(k, { r, f, c }); } return [id, [...m.values()]]; }));
const combos = (n, s = 0) => (n ? IDS.slice(s).flatMap((id, i) => combos(n - 1, s + i + 1).map((c) => [id, ...c])) : [[]]);
const SETS = { 3: combos(3), 4: combos(4) }, area = (c) => c.reduce((a, id) => a + SHAPES[id].length, 0);
function solve(free, ids) { if (!ids.length) return []; let first = null; for (const k of free) { const [x, y] = k.split(',').map(Number); if (!first || y < first[1] || (y === first[1] && x < first[0])) first = [x, y]; } for (const id of ids) for (const o of ORI[id]) for (const [ax, ay] of o.c) { const X = first[0] - ax, Y = first[1] - ay, ks = o.c.map(([a, b]) => `${a + X},${b + Y}`); if (!ks.every((k) => free.has(k))) continue; const rest = new Set(free); ks.forEach((k) => rest.delete(k)); const s = solve(rest, ids.filter((i) => i !== id)); if (s) return [[id, o.r, o.f, X, Y], ...s]; } return null; }
function shape(n, W, H) { const on = new Set(); for (const id of pick(SETS[n])) { let best = []; for (const o of ORI[id]) for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const ks = o.c.map(([a, b]) => [a + x, b + y]); if (ks.some(([a, b]) => a >= W || b >= H || on.has(`${a},${b}`))) continue; const t = ks.reduce((s, [a, b]) => s + [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([p, r]) => on.has(`${a + p},${b + r}`)).length, 0); if (!on.size || t >= 2) best.push(ks); } if (!best.length) return null; pick(best).forEach(([a, b]) => on.add(`${a},${b}`)); } return on; }
const out = {};
for (const [n, W, H, want] of [[3, 5, 4, 40], [4, 6, 5, 40]]) {
  const seen = new Set(), list = [];
  while (list.length < want) {
    const on = shape(n, W, H); if (!on) continue; const P = [...on].map((k) => k.split(',').map(Number)), x0 = Math.min(...P.map((p) => p[0])), y0 = Math.min(...P.map((p) => p[1])), w = Math.max(...P.map((p) => p[0])) - x0 + 1, h = Math.max(...P.map((p) => p[1])) - y0 + 1, free = new Set(P.map(([x, y]) => `${x - x0},${y - y0}`));
    const rows = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (free.has(`${x},${y}`) ? '#' : '.')).join('')); if (seen.has(rows.join()) || free.size === w * h || h < 3) continue; seen.add(rows.join());
    const ok = []; for (const c of SETS[n].filter((c) => area(c) === free.size).sort(() => rnd() - 0.5)) { const s = solve(free, c); if (s) ok.push(s); if (ok.length === 6) break; }
    if (ok.length === 6) list.push({ rows, sets: ok });
  } out[n] = list;
}
writeFileSync(new URL('../js/puzzles.js', import.meta.url), `// tools/make-puzzles.mjs 로 만든 문제(고치지 마세요)\nexport const PUZZLES = {\n${Object.entries(out).map(([n, l]) => `  ${n}: [\n${l.map((p) => '    ' + JSON.stringify(p)).join(',\n')},\n  ]`).join(',\n')},\n};\n`);
console.log(Object.values(out).map((l) => l.length));
