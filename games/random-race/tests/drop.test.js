import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEntrants, winners, goalText, parsePicks, parseNames, simulate, targetsOf } from '../js/race.js';
import { createDrop, stepDrop, simulateDrop, shakeDrop, useSkill, dropStandings } from '../js/drop.js';
import { SKILLS, CHARS, charOf, capColor, capsuleSvg } from '../js/chars.js';

test('당첨 방식 6가지', () => {
  const ent = makeEntrants({ count: 20 }), go = (o) => simulateDrop(ent, { seed: 8, len: 1, ...o });
  assert.deepEqual(winners(go({ mode: 'win' })).map((p) => p.place), [1]);
  assert.deepEqual(winners(go({ mode: 'last' })).map((p) => p.place), [20]);
  assert.deepEqual(winners(go({ mode: 'top', k: 3 })).map((p) => p.place), [1, 2, 3]);
  assert.equal(winners(go({ mode: 'order' })).length, 20);
  const pick = go({ mode: 'pick', picks: [15, 3, 7] });
  assert.deepEqual(winners(pick).map((p) => p.place), [3, 7, 15]);
  assert.equal(goalText(pick), '3등·7등·15등 당첨');
  const lucky = go({ mode: 'lucky' }); assert.equal(winners(lucky)[0].place, lucky.targets[0]);
  assert.deepEqual(winners(simulate(ent, { seed: 8, mode: 'pick', picks: [5] })).map((p) => p.place), [5], '운동장도 같은 방식');
});

test('등수 읽기: 섞여 있어도 숫자만, 사람 수보다 큰 등수는 빼요', () => {
  assert.deepEqual(parsePicks('3, 7등 / 15 · 3 · 99 · 0', 20), [3, 7, 15]);
  assert.deepEqual(parsePicks('', 20), []);
  assert.deepEqual(parseNames('햇살\t도토리\n번개'), ['햇살', '도토리', '번개'], '표에서 붙여넣기');
});

test('행운의 등수는 고르게 나와요', () => {
  const c = Array(11).fill(0); for (let s = 1; s <= 5000; s++) c[targetsOf({ mode: 'lucky', n: 10, seed: s * 7919 })[0]]++;
  for (let i = 1; i <= 10; i++) assert.ok(c[i] > 400 && c[i] < 600, `${i}등 ${c[i]}번`);
});

test('스킬 12가지가 모두 터져도 경주가 끝나요 · 끄면 하나도 안 터져요', () => {
  assert.equal(SKILLS.length, 12);
  for (let id = 0; id < 12; id++) {
    const r = createDrop(makeEntrants({ count: 12 }), { seed: 5 + id, mode: 'order', skills: false, len: 1 });
    for (let i = 0; i < 120; i++) stepDrop(r, 1 / 60);
    assert.equal(useSkill(r, dropStandings(r)[6], id), true, SKILLS[id][0]);
    while (!r.done) stepDrop(r, 0.05);
    assert.equal(r.order.length, 12); assert.ok(r.t < 80);
    assert.equal(r.events.filter((e) => e.kind === 'skill').length, 1);
  }
  const seen = new Set(); for (let s = 1; s < 60; s++) for (const e of simulateDrop(makeEntrants({ count: 20 }), { seed: s, mode: 'order' }).events) if (e.kind === 'skill') seen.add(e.skill);
  assert.equal(seen.size, 12, '저절로도 12가지가 다 나와요');
});

test('흔들기는 3초에 한 번', () => {
  const r = createDrop(makeEntrants({ count: 10 }), { seed: 1 });
  assert.equal(shakeDrop(r), true); assert.equal(shakeDrop(r), false);
  for (let i = 0; i < 190; i++) stepDrop(r, 1 / 60);
  assert.equal(shakeDrop(r), true);
});

test('캐릭터 24종, 40명이 모두 다른 모습', () => {
  assert.equal(CHARS.length, 24);
  assert.equal(new Set(Array.from({ length: 40 }, (_, i) => charOf(i + 1) + capColor(i + 1))).size, 40);
  assert.match(capsuleSvg(40), /^<svg/);
});
