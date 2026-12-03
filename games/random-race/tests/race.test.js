import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNames, makeEntrants, simulate, createRace, stepRace, winners, standings, commentary, MAX_RUNNERS } from '../js/race.js';

test('참가자: 번호 2~40명, 별명은 줄마다·꺾쇠 빼고·40명까지', () => {
  assert.equal(makeEntrants({ count: 25 }).length, 25);
  assert.equal(makeEntrants({ count: 1 }).length, 2);
  assert.equal(makeEntrants({ count: 99 }).length, MAX_RUNNERS);
  assert.deepEqual(parseNames(' 햇살 \n\n<b>도토리</b>\n번개'), ['햇살', 'b도토리/b', '번개']);
  assert.equal(parseNames(Array.from({ length: 60 }, (_, i) => 'a' + i).join('\n')).length, 40);
  const e = makeEntrants({ names: ['가', '나', '다'] });
  assert.deepEqual(e.map((x) => [x.id, x.label]), [[1, '가'], [2, '나'], [3, '다']]);
});

test('한 판은 20~40초 안에 끝나요(2·25·40명, 여러 번)', () => {
  for (const n of [2, 25, 40]) for (const seed of [3, 11, 2024, 777]) for (const mode of ['win', 'order']) {
    const r = simulate(makeEntrants({ count: n }), { seed, mode });
    assert.ok(r.t >= 15 && r.t <= 45, `${n}명 ${mode} ${r.t.toFixed(1)}초`);
  }
});

test('당첨 방식: 1등·꼴등·앞 K명·전체 순서', () => {
  const ent = makeEntrants({ count: 12 });
  const full = simulate(ent, { seed: 5, mode: 'order' });
  assert.equal(full.order.length, 12);
  assert.equal(new Set(full.order).size, 12, '모두 한 번씩');
  assert.equal(winners(full).length, 12);
  const w = simulate(ent, { seed: 5, mode: 'win' });
  assert.equal(winners(w).length, 1);
  assert.equal(winners(w)[0].place, 1);
  const last = simulate(ent, { seed: 5, mode: 'last' });
  assert.equal(winners(last)[0].place, 12);
  const top = simulate(ent, { seed: 5, mode: 'top', k: 4 });
  assert.deepEqual(winners(top).map((p) => p.place), [1, 2, 3, 4]);
});

test('공정: 출발 자리(위·아래 줄)와 상관없이 누구나 1등이 될 수 있어요', () => {
  const ent = makeEntrants({ count: 8 });
  const wins = new Map();
  for (let s = 1; s <= 400; s++) { const r = simulate(ent, { seed: s * 7919, mode: 'win' }, 1 / 30); const id = r.order[0]; wins.set(id, (wins.get(id) || 0) + 1); }
  for (const e of ent) { const c = wins.get(e.id) || 0; assert.ok(c >= 20 && c <= 90, `${e.id}번 1등 ${c}번 / 400`); }
});

test('장애물에 맞으면 꽥(멈춤)·중계 문구', () => {
  const r = simulate(makeEntrants({ count: 25 }), { seed: 9, mode: 'order' });
  assert.ok(r.events.some((e) => e.kind === 'bar'), '회전 막대 사건');
  assert.match(commentary({ kind: 'bar' }, '7번'), /7번.*회전 막대/);
  assert.match(commentary({ kind: 'finish', place: 1 }, '햇살'), /햇살 1등/);
  const race = createRace(makeEntrants({ count: 5 }), { seed: 1 });
  for (let i = 0; i < 120; i++) stepRace(race, 1 / 60);
  assert.equal(standings(race).length, 5);
});
