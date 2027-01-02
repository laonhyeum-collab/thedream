import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEntrants, createRace, stepRace } from '../js/race.js';
import { createParty, stepParty } from '../js/party.js';
import { createKart, stepKart } from '../js/kart.js';
import { createDrop, stepDrop } from '../js/drop.js';
import { artUrl, canUse, itemsOf, useItem, POWERS } from '../js/items.js';
const MAKE = { field: [createRace, stepRace, {}], kart: [createKart, stepKart, {}], drop: [createDrop, stepDrop, { map: 'neon' }], ...Object.fromEntries(['arena', 'claw', 'hole', 'cannon', 'ladder'].map((g) => [g, [createParty, stepParty, { game: g }]])) };
for (const [name, [make, step, o]] of Object.entries(MAKE)) test(`${name}: 아이템을 마구 눌러도 끝까지 가고 등수가 하나씩`, () => {
  for (const n of [2, 9, 40]) for (const seed of [5, 412]) {
    const r = make(makeEntrants({ count: n }), { seed, mode: 'order', ...o }), L = itemsOf(r), used = new Set(); assert.ok(L.length >= 3); let k = 0; const left = Object.fromEntries(L.map((i) => [i.id, i.n + 2]));
    for (let i = 0; !r.done && i < 6000; i++) { step(r, 1 / 30); if (i % 11) continue; const it = L[k++ % L.length], p = r.runners[k % n]; if (left[it.id] && (!it.who || canUse(r, p)) && useItem(r, it.id, p)) { left[it.id]--; used.add(it.id); } }
    assert.ok(r.done); assert.equal(new Set(r.order).size, n); assert.deepEqual(r.runners.map((p) => p.place).sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i + 1)); for (const p of r.runners) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y)); if (n > 2) assert.ok(used.size >= 2, name + [...used]);
  }
});
test('사다리: 적은 내용이 한 사람에 하나씩, 빈칸은 꽝. 아이템을 써도 겹치지 않아요', () => {
  for (const seed of [1, 2, 3, 44]) { const r = createParty(makeEntrants({ count: 7 }), { seed, mode: 'order', game: 'ladder', prizes: ['사탕', '청소', '', '발표'] }); let i = 0; while (!r.done) { stepParty(r, 1 / 30); if (++i % 9 === 0) for (const id of ['rung', 'erase', 'boxes']) useItem(r, id, r.runners[i % 7]); } assert.deepEqual([...new Set(r.runners.map((p) => p.c))].length, 7); assert.deepEqual(r.runners.map((p) => r.prizes[p.place - 1]).sort(), ['사탕', '청소', '발표', '꽝', '꽝', '꽝', '꽝'].sort()); }
});
test('대포: 날아가며 아이템 상자를 먹어요', () => { const got = new Set(); for (let s = 1; s < 9; s++) { const r = createParty(makeEntrants({ count: 20 }), { seed: s, game: 'cannon' }); while (!r.done) stepParty(r, 1 / 30); for (const e of r.events) if (e.kind === 'item') got.add(e.it); } assert.deepEqual([...got].sort(), Object.keys(POWERS).sort()); for (const k of got) assert.ok(artUrl(k).length > 200); });
