import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, NOTES, SHOPS, HotteokRound, pickNote, topWeak, starsFor, staffY, needsLedger, stemDown, GRIDDLE_SLOTS } from '../js/logic.js';

const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

test('단계는 10개, 1단계는 도·레·미만, 7단계부터 높은 도까지', () => {
  assert.equal(LEVELS.length, 10);
  assert.deepEqual(LEVELS[0].pool, ['do', 're', 'mi']);
  assert.ok(LEVELS[6].pool.includes('hido'));
  assert.ok(LEVELS.every((L) => L.roundMs >= 60000 && L.roundMs <= 90000), '한 판 60~90초');
  assert.ok(LEVELS.every((L, i) => i === 0 || L.pool.length >= LEVELS[i - 1].pool.length));
});

test('1차 제작 가게는 호떡만 열려 있고 4가게가 보인다', () => {
  assert.equal(SHOPS.length, 4);
  assert.deepEqual(SHOPS.filter((s) => s.open).map((s) => s.id), ['hotteok']);
});

test('오선 위치: 미는 맨 아랫줄, 도는 덧줄, 시부터 기둥 아래', () => {
  assert.equal(staffY(2), 100);
  assert.equal(staffY(4), 84); // 솔 = 둘째 줄
  assert.ok(needsLedger(0) && !needsLedger(1));
  assert.ok(!stemDown(5) && stemDown(6) && stemDown(7));
  assert.equal(NOTES.length, 8);
});

test('자주 틀린 음은 더 자주 나오고, 같은 음이 연달아 나오지 않는다', () => {
  const rand = seeded(7);
  const count = { do: 0, re: 0, mi: 0 };
  let last = null;
  for (let i = 0; i < 3000; i++) {
    const n = pickNote(['do', 're', 'mi'], { mi: 3 }, rand, last);
    assert.notEqual(n, last);
    count[n]++;
    last = n;
  }
  assert.ok(count.mi > count.do && count.mi > count.re, JSON.stringify(count));
  assert.deepEqual(topWeak({ do: 1, sol: 3, re: 0 }).map((w) => w.name), ['솔', '도']);
});

test('맞히면 반죽이 철판에, 틀리면 그 음이 약한 음으로 기록된다', () => {
  const r = new HotteokRound(1, { rand: seeded(3) });
  const q = r.question;
  const wrong = r.cfg.pool.find((n) => n !== q);
  assert.equal(r.answer(wrong).reason, 'wrong');
  assert.equal(r.weak[q], 1);
  const ok = r.answer(q);
  assert.ok(ok.ok);
  assert.equal(r.slots[ok.slot].state, 'cooking');
});

test('굽기 → 노릇 → 뒤집기 → 판매, 늦으면 타고 다시 주문을 받는다', () => {
  const r = new HotteokRound(1, { rand: seeded(5) }); // 1단계: 한 명 1개, 줄 2명
  const first = r.front;
  r.answer(r.question);
  assert.equal(first.answered, first.qty, '앞 손님 주문 다 받음');
  assert.notEqual(r.orderCustomer.id, first.id, '굽는 동안 뒤 손님 주문을 받아요');
  assert.equal(r.tapSlot(0).action, 'too-early');
  r.tick(r.cfg.cookMs);
  assert.equal(r.slots[0].state, 'golden');
  assert.equal(r.tapSlot(0).action, 'flipped');
  assert.equal(r.sold, 1);
  assert.notEqual(r.front.id, first.id, '다음 손님');
  // 이번엔 태우기
  const c = r.orderCustomer;
  r.answer(r.question);
  assert.equal(c.answered, 1);
  r.tick(r.cfg.cookMs);
  r.tick(r.cfg.goldenMs);
  assert.equal(r.slots[0].state, 'burnt');
  assert.equal(c.answered, 0, '탄 만큼 주문을 되돌려요');
  assert.equal(r.orderCustomer.id, c.id);
  assert.equal(r.tapSlot(0).action, 'discarded');
  assert.equal(r.burnt, 1);
});

test('여러 손님 주문을 미리 받아도 판매는 줄 순서대로, 받은 주문 수 = 접시 + 굽는 중', () => {
  const r = new HotteokRound(5, { rand: seeded(11) });
  for (let step = 0; step < 300 && !r.over; step++) {
    if (r.question) r.answer(r.question);
    r.tick(700);
    if (step % 3 === 0) r.slots.forEach((s, i) => { if (s && s.state === 'golden') r.tapSlot(i); });
    r.slots.forEach((s, i) => { if (s && s.state === 'burnt') r.tapSlot(i); });
    const owed = r.customers.reduce((n, c) => n + c.answered, 0);
    const supply = r.plate + r.slots.filter((s) => s && s.state !== 'burnt').length;
    assert.equal(owed, supply, `step ${step}`);
  }
  assert.ok(r.sold > 0);
});

test('철판 8칸이 꽉 차면 더 못 넣는다', () => {
  const r = new HotteokRound(7, { rand: () => 0.99 }); // 7단계: 한 명 최대 3개
  let placed = 0;
  for (let i = 0; i < 40 && placed < GRIDDLE_SLOTS; i++) {
    const q = r.question;
    if (!q) break;
    if (r.answer(q).ok) placed++;
  }
  assert.ok(placed <= GRIDDLE_SLOTS);
});

test('시간이 다 되면 끝나고 별을 계산한다', () => {
  const r = new HotteokRound(1, { rand: seeded(9) });
  let sold = 0;
  while (!r.over) {
    if (r.question) r.answer(r.question);
    r.tick(r.cfg.cookMs);
    r.slots.forEach((s, i) => { if (s && s.state === 'golden') r.tapSlot(i); });
    sold = r.sold;
  }
  const s = r.summary();
  assert.equal(s.sold, sold);
  assert.equal(s.stars, starsFor(1, sold));
  assert.ok(s.stars >= 1);
  assert.equal(starsFor(1, 0), 0);
});
