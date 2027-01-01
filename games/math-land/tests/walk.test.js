import test from 'node:test'; import assert from 'node:assert/strict';
import { build, ZONES, route, MAIN, id } from '../js/terrain.js'; import { Ground, key } from '../js/walk.js'; import { bridge, STOPS, GAPS } from '../js/plan.js';
const make = (open) => { const g = new Ground(build(), new Map()); bridge((x, y, z) => g.blocks.set(key(x, y, z), 1)); for (const k in GAPS) for (const [x, y, z] of GAPS[k].cells.flat()) if (open) g.blocks.set(key(x, y, z), 1); else g.shut.add(id(x, z)); return g; };
test('다리가 이어지면 마을에서 여섯 학년 모두 걸어서 갈 수 있어요', () => { const g = make(true); for (const k in STOPS) { const s = STOPS[k], y = g.top(...s.at, 90, 0); assert.ok(y !== null, k + ' 자리'); const r = g.route([0, 24], s.at, 6.5); assert.ok(r.ok, k + ' 까지 길'); } });
test('끊긴 곳은 블록을 채우기 전에는 지나갈 수 없어요', () => { const g = make(false); for (const k in GAPS) for (const [x, y, z] of GAPS[k].cells.flat()) assert.equal(g.top(x, z, y + 1), null); });
test('한 걸음에 두 칸은 못 올라가요', () => { const g = make(true); const r = g.route([0, 24], STOPS[3].at, 6.5).way; let y = 6.5; for (const p of r) { const t = g.stand(...p, y); assert.ok(t !== null && t - y <= 1.01); y = t; } });
test('큰길은 구역 순서대로 이어져요', () => { assert.equal(ZONES.length, 7); assert.ok(route.length > 200 && MAIN[0][2] === 6 && MAIN.at(-1)[2] === 46); });
