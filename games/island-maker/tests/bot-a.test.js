// 🤖 아이가 고를 수 있는 짝을 봇이 하나씩 이겨 봐요(어렵기·판 모양까지 모두 보려면 node tests/sweep.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { combos, cleanGame, PLACES } from '../js/parts.js';
import { play } from './bot.js';
const places = Object.keys(PLACES);
for (const m of 'walk drive jump'.split(' ')) test(m + ': 모든 짝을 이길 수 있어요', () => {
  combos().filter((c) => c[0] === m).forEach(([move, goal, foe], i) => { const g = cleanGame({ kind: 'mix', move, goal, foe, seed: i % 6, place: places[(i * 5 + 1) % 6] }); let r; for (let n = 0; n < 5 && !r?.win; n++) r = play(g, { noise: 1 + n * 25 }); assert.ok(r.win, [move, goal, foe, g.seed, g.place, r.got, r.need].join(' ')); });
});
