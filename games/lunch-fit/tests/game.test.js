import test from 'node:test';
import assert from 'node:assert/strict';
import { SHAPES, turn, flip, flips, newBoard, put, fits, lift, done, newMatch, nextRound, reward, score, ranking, isLast } from '../js/game.js';
import { PUZZLES } from '../js/puzzles.js';

test('조각은 네 번 돌리면 제자리, 칸 수는 그대로', () => { for (const id in SHAPES) { assert.deepEqual(turn(id, 4), turn(id, 0)); assert.equal(new Set(turn(id, 1, 1).map(String)).size, SHAPES[id].length); } });
test('모든 도시락은 주사위 여섯 무늬마다 꼭 맞는 답이 있어요', () => {
  for (const n of [3, 4]) for (const p of PUZZLES[n]) { assert.equal(p.sets.length, 6); assert.equal(new Set(p.sets.map((s) => s.map((q) => q[0]).sort().join())).size, 6);
    for (let s = 0; s < 6; s++) { const b = newBoard(p, s); assert.equal(b.pieces.length, n); b.answer.forEach(([, r, f, x, y], i) => { Object.assign(b.pieces[i], { r, f }); assert.ok(!done(b)); assert.ok(put(b, i, x, y)); }); assert.ok(done(b)); } }
});
test('겹치거나 빈칸 밖이면 놓을 수 없고, 들어 올리면 다시 놓을 수 있어요', () => { const b = newBoard({ rows: ['###', '###'], sets: [[['I3', 0, 0, 0, 0], ['V3', 0, 0, 0, 1]]] }, 0); assert.ok(put(b, 0, 0, 0)); assert.ok(!fits(b, 1, 0, 0)); assert.ok(!fits(b, 0, 1, 0)); assert.ok(put(b, 0, 0, 1)); lift(b, 0); assert.ok(fits(b, 1, 0, 0)); });
test('한 판에서 사람마다 다른 도시락, 같은 무늬', () => { const m = newMatch(4, 9, PUZZLES[4]), seen = new Set(); while (!isLast(m)) { const { boards, symbol } = nextRound(m); assert.equal(new Set(boards.map((b) => b.puzzle)).size, 4); assert.ok(boards.every((b) => b.symbol === symbol)); boards.forEach((b) => seen.add(b.puzzle)); } assert.equal(seen.size, 36); });
test('과일: 1등 귤+뽑기, 2등 밤+뽑기, 3등 뽑기만, 못 끝내면 없음', () => { const m = newMatch(4, 3, PUZZLES[3]), out = reward(m, [2, 0, 3], () => 0); assert.deepEqual(out.map((o) => o.got), [['orange', 'berry'], ['chestnut', 'berry'], ['berry']]); assert.deepEqual([0, 1, 2, 3].map((i) => score(m, i)), [5, 0, 7, 4]); assert.deepEqual(ranking(m).map((r) => [r.who, r.rank]), [[2, 1], [0, 2], [3, 3], [1, 4]]); });
test('뒤집기: 보이는 모습의 왼쪽·오른쪽이 바뀌고, 막대·네모는 그대로예요', () => { for (const id in SHAPES) for (let r = 0; r < 4; r++) { const p = { id, r, f: 0 }, a = turn(id, r, 0), w = Math.max(...a.map((c) => c[0])), want = a.map(([x, y]) => `${w - x},${y}`).sort().join(' '), can = flips(p); flip(p); assert.equal(turn(p.id, p.r, p.f).map(String).sort().join(' '), want); assert.equal(can, want !== a.map(String).sort().join(' ')); } assert.ok(flips({ id: 'L5', r: 0, f: 0 })); for (const id of ['I2', 'I3', 'I4', 'O4']) assert.ok(!flips({ id, r: 0, f: 0 })); });
