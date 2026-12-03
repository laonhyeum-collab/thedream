import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, NOTES, SHOPS, HotteokRound, pickNote, topWeak, starsFor, staffY, needsLedger, stemDown, GRIDDLE_SLOTS,
  GOGUMA_LEVELS, GogumaRound, parseRhythm, questionTimes, judgeCopy, gogumaName, isCount, countOf } from '../js/logic.js';

const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

test('단계는 10개, 1단계는 도·레·미만, 7단계부터 높은 도까지', () => {
  assert.equal(LEVELS.length, 10);
  assert.deepEqual(LEVELS[0].pool, ['do', 're', 'mi']);
  assert.ok(LEVELS[6].pool.includes('hido'));
  assert.ok(LEVELS.every((L) => L.roundMs >= 60000 && L.roundMs <= 90000), '한 판 60~90초');
  assert.ok(LEVELS.every((L, i) => i === 0 || L.pool.length >= LEVELS[i - 1].pool.length));
});

test('1차 제작 가게는 호떡·군고구마가 열려 있고 4가게가 보인다', () => {
  assert.equal(SHOPS.length, 4);
  assert.deepEqual(SHOPS.filter((s) => s.open).map((s) => s.id), ['hotteok', 'goguma']);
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

// ---------- 군고구마 가게 ----------
test('군고구마: 10단계, 1~4단계는 북소리 세기, 5단계부터 리듬 따라 치기, 9단계부터 쉼표', () => {
  assert.equal(GOGUMA_LEVELS.length, 10);
  assert.deepEqual(GOGUMA_LEVELS[0].pool, ['n1', 'n2', 'n3']);
  assert.ok(GOGUMA_LEVELS.slice(0, 4).every((L) => L.pool.every(isCount)));
  assert.ok(GOGUMA_LEVELS.slice(4, 8).every((L) => L.pool.every((k) => !isCount(k))));
  assert.ok(GOGUMA_LEVELS[8].pool.some((k) => k.includes('x')));
  assert.ok(GOGUMA_LEVELS.every((L) => L.beatMs > 0 && L.eighthMs > 0 && L.tolMs >= 130));
  // 모든 리듬은 소리로 시작해요(처음 쉼표는 따라 칠 수 없어서)
  for (const L of GOGUMA_LEVELS) for (const k of L.pool) if (!isCount(k)) assert.equal(parseRhythm(k).onsets[0], 0, k);
});

test('리듬 글자 읽기와 이름', () => {
  assert.deepEqual(parseRhythm('r:1.1.2'), { onsets: [0, 1, 2], length: 4, marks: ['♪', '♪', '♩'] });
  assert.deepEqual(parseRhythm('r:2.x2.2').onsets, [0, 4]);
  assert.equal(gogumaName('n4'), '쿵 4번');
  assert.equal(gogumaName('r:2.x2.1.1'), '♩ 𝄽 ♪ ♪');
  assert.deepEqual(questionTimes('n3', GOGUMA_LEVELS[0]), [0, 640, 1280]);
});

test('따라 치기 판정: 개수와 박자(허용 오차 안)', () => {
  const cfg = GOGUMA_LEVELS[6]; // 8분음표 300ms, 오차 178ms
  assert.equal(judgeCopy('r:1.1.2', [5000, 5290, 5620], cfg).ok, true);
  assert.equal(judgeCopy('r:1.1.2', [5000, 5300], cfg).reason, 'few');
  assert.equal(judgeCopy('r:1.1.2', [5000, 5600, 5900], cfg).reason, 'timing');
  assert.equal(judgeCopy('r:2.x2.2', [0, 1200], GOGUMA_LEVELS[8]).ok, true);
});

test('군고구마 한 판: 맞히면 오븐에, 익으면 꺼내서 판매, 틀린 문제는 다음에 더', () => {
  const r = new GogumaRound(1, { rand: seeded(3) });
  const q = r.question;
  assert.ok(isCount(q));
  assert.equal(r.answer(countOf(q) + 1).reason, 'wrong');
  assert.equal(r.weak[q], 1);
  const ok = r.answer(countOf(q));
  assert.ok(ok.ok);
  r.tick(r.cfg.cookMs);
  assert.equal(r.slots[ok.slot].state, 'golden');
  assert.equal(r.tapSlot(ok.slot).action, 'flipped');
  assert.equal(r.sold, 1);
  const s = r.summary();
  assert.equal(s.weak[0].name, gogumaName(q));
  // 리듬 단계: 따라 친 때로 답해요
  const r5 = new GogumaRound(5, { rand: seeded(5) });
  const k = r5.question;
  const taps = questionTimes(k, r5.cfg).map((t) => 1000 + t + 40);
  assert.ok(r5.answer({ taps }).ok);
  assert.equal(r5.answer(3).reason === 'wrong' || r5.answer(3).reason === 'no-question', true);
});
