// 모든 게임을 처음부터 끝까지 로봇끼리 해 보고, 화면에서 고를 수 있는 것이 규칙과 맞는지 살펴요.
import test from 'node:test'; import assert from 'node:assert'; import { readdirSync } from 'node:fs';
import { seeded, think, clone, ranking, SEAT } from '../js/core.js'; import { sceneOf } from '../js/scene.js';
globalThis.matchMedia ||= () => ({ matches: false, addEventListener() {} });
const only = process.env.G?.split(','), dir = new URL('../g/', import.meta.url), files = readdirSync(dir).filter((f) => f.endsWith('.js') && !f.startsWith('_') && (!only || only.includes(f.slice(0, -3)))), J = JSON.stringify, K = (m) => J(m === undefined ? 'undefined' : m);
/** 화면을 눌러 닿을 수 있는 수 모으기 */
export function reach(g, s, me, tall, depth = 4) {
  const got = new Set(), seen = new Set(); let list = [{}], n = 0; for (let d = 0; d < depth && list.length; d++) { const more = []; for (const ui of list) { if (n++ > 260) break; const v = g.draw(s, { me, ui, tall, names: ['가', '나', '다', '라'], humans: 1 }); for (const o of [...v.items, ...(v.btn || []).map((b) => b[1])]) { if (o.go !== undefined) got.add(K(o.go)); if (o.ui) { const u = { ...ui, ...o.ui }, k = J(u); if (!seen.has(k)) { seen.add(k); more.push(u); } } } } list = more; } let q = 7; for (let w = 0; w < 24; w++) { let ui = {}; for (let d = 0; d < 9; d++) { const v = g.draw(s, { me, ui, tall, names: ['가', '나', '다', '라'], humans: 1 }), a = [...v.items, ...(v.btn || []).map((b) => b[1])]; for (const o of a) if (o.go !== undefined) got.add(K(o.go)); const u = a.filter((o) => o.ui); if (!u.length) break; q = (q * 131 + 17) % 9973; ui = { ...ui, ...u[q % u.length].ui }; } } return got;
}
export function look(g, s, me, tall) { const v = g.draw(s, { me, ui: {}, tall, names: ['가', '나', '다', '라'], humans: 1 }), ids = new Set(); for (const it of v.items) { assert(it.id !== undefined && !ids.has(it.id), `${g.id} 같은 이름 ${it.id}`); ids.add(it.id); for (const k of ['x', 'z']) assert(Number.isFinite(it[k]), `${g.id} ${it.id} ${k} ${it[k]}`); } assert(v.items.length > 0 && v.items.length < 420, `${g.id} 물건 ${v.items.length}`); return v; }
for (const f of files) test(f, async () => {
  const g = (await import(new URL(f, dir))).default; for (const k of ['id', 'name', 'cat', 'icon', 'line', 'place', 'how']) assert(g[k], `${f} ${k}`); assert(g.how.length >= 3);
  const sc = await sceneOf(g.id); if (sc) { assert(sc.guide?.goal && sc.guide.turn.length >= 2 && sc.guide.end, `${g.id} 놀이 방법`); const d0 = g.draw; if (sc.set) g.draw = (s, o) => { const d = d0.call(g, s, o); return { ...d, ...sc.set(d, s, o) }; }; }
  const [lo, hi] = g.n || [2, 2]; let miss = new Map(), most = 0;
  for (const level of ['easy', 'mid', 'hard']) for (const n of [...new Set([lo, hi])]) for (let seed = 1; seed <= 2; seed++) {
    const r = seeded(seed * 31 + n + level.length), s = g.setup({ n, level, r, humans: 1 }); s.n = n; s.turn ??= 0; s.score ??= Array(n).fill(0); s.ev = []; let k = 0;
    while (!s.over) {
      if (++k > 4000) assert.fail(`${g.id} ${level} ${n}명 끝나지 않아요 turn ${s.turn}`); if (g.live) { g.tick(s, 0.1, r, level); if (s.over) break; }
      if (!g.live && s.turn < 0) { g.play(s, null, r); continue; } const L = g.moves(s); if (g.live && !L.length) continue; assert(L.length, `${g.id} 할 것이 없어요 ${J(s).slice(0, 300)}`);
      if (seed === 1 && (k < 14 || k % 29 === 0)) { const p = g.live ? 0 : s.turn; look(g, s, p, k % 2 > 0); if (s.n > 1 && !g.live) look(g, s, (p + 1) % s.n, true); const pad = g.draw(s, { me: p, ui: {}, tall: true, names: ['가', '나', '다', '라'], humans: 1 }).pad, can = reach(g, s, p, k % 2 > 0), all = new Set(L.map(K)); if (pad) { assert(pad.key !== undefined && pad.title); assert(g.ok(s, pad.go(pad.kind === 'draw' ? [['#000', 0.01, [0, 0]]] : ['가나']))); }
        assert(can.size || g.live || pad, `${g.id} 누를 것이 없어요 ${J(L).slice(0, 200)}`); for (const c of can) if (!all.has(c) && !(g.ok && c !== '"undefined"' && g.ok(s, JSON.parse(c)))) assert.fail(`${g.id} 규칙에 없는 수 ${c} / ${[...all].slice(0, 5)}`); for (const a of all) if (!can.has(a)) miss.set(a, 1); most = Math.max(most, all.size); }
      const before = g.live ? null : clone(s), m = g.live ? (r() < 0.12 ? L[Math.floor(r() * L.length)] : undefined) : think(g, s, r, level, 25); if (m === undefined && g.live) continue; if (before) before.ev = s.ev; assert(L.some((x) => K(x) === K(m)) || g.ok?.(s, m), `${g.id} 로봇이 엉뚱한 수 ${K(m)}`); g.play(s, m, r); s.ev = [];
    }
    if (!g.team && n > 1) { const v = g.final ? g.final(s) : s.win !== undefined ? s.score.map((_, i) => +(i === s.win)) : s.score, top = ranking(v, g.low).filter((x) => x.rank === 1).map((x) => x.i); assert(v.length === n && v.every(Number.isFinite), `${g.id} 등수로 쓸 수 없는 값 ${v}`); if (s.win >= 0) assert(top.includes(s.win), `${g.id} 이긴 사람 ${s.win}이 1등이 아니에요 ${v}`); }
    if (!g.team && n > 1) assert(s.score.length === n && s.score.every(Number.isFinite), `${g.id} 점수 ${s.score}`); else assert(s.end || n > 1 || s.win !== undefined, `${g.id} 끝말`);
  }
  if (process.env.V) console.log(g.id, '화면에서 못 고른 수', miss.size, [...miss.keys()].slice(0, 4).join(' '), '최대', most); assert(SEAT.length === 4);
});
