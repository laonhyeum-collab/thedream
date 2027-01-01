// 말랑 친구 배역: 모든 게임에 있고, 한 게임 안에서는 겹치지 않고, 18마리가 골고루 나와요.
import test from 'node:test'; import assert from 'node:assert'; import { readdirSync } from 'node:fs'; import { CAST } from '../js/cast.js'; import { FRIENDS } from '../../../friends/friends.js';
test('배역표', () => {
  const ids = readdirSync(new URL('../g/', import.meta.url)).filter((f) => f.endsWith('.js') && !f.startsWith('_')).map((f) => f.slice(0, -3)), n = Object.fromEntries(FRIENDS.map((f) => [f.id, 0]));
  for (const id of ids) { const L = CAST[id]; assert(L?.length >= 2, id); assert(new Set(L).size === L.length, `${id} 겹쳐요`); for (const k of L) { assert(n[k] !== undefined, `${id} ${k}`); n[k]++; } } const v = Object.values(n); if (process.env.V) console.log(n); assert(Math.max(...v) - Math.min(...v) <= 6, JSON.stringify(n));
});
