import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalize, isRight, pickRound, rng, SOURCES, answerText, fileOf } from '../js/bank.js';
import { key, safe, rankPodium, starsFor, whoAmI } from '../js/progress.js';
import { raceStep, LEN, SLIP_S } from '../js/race-logic.js';
import { chestSpots, walk, inIsland } from '../js/treasure-logic.js';

const all = SOURCES.flatMap((s) => normalize(JSON.parse(readFileSync(new URL(`../../${fileOf(s)}`, import.meta.url))), s));

test('문제 은행: 활동지 문제만 그대로(글쓰기 문제는 빼요)', () => {
  assert.ok(all.length >= 10);
  assert.ok(all.every((q) => ['choice', 'ox', 'blank', 'order'].includes(q.type)));
  assert.ok(all.every((q) => q.q && q.tag));
  assert.equal(new Set(all.map((q) => q.id)).size, all.length);
  for (const q of all) if (q.type === 'choice') assert.ok(q.options[q.answer] != null);
});
test('정답 확인: 고르기·빈칸(띄어쓰기 무시)·OX·순서', () => {
  const c = { type: 'choice', options: ['a', 'b'], answer: 1 };
  assert.ok(isRight(c, 1)); assert.ok(!isRight(c, 0));
  const b = { type: 'blank', answer: ['사물 함'] };
  assert.ok(isRight(b, ' 사물함 ')); assert.ok(!isRight(b, '책상'));
  assert.ok(isRight({ type: 'ox', answer: false }, false));
  const o = { type: 'order', items: ['1', '2', '3'] };
  assert.ok(isRight(o, ['1', '2', '3'])); assert.ok(!isRight(o, ['2', '1', '3']));
  assert.equal(answerText(o), '1 → 2 → 3');
});
test('한 판 문제: 묶음을 고르게 섞고 겹치지 않아요', () => {
  const r = pickRound(all, 10, rng(5));
  assert.equal(r.length, 10); assert.equal(new Set(r.map((q) => q.id)).size, 10);
  assert.equal(new Set(r.slice(0, 3).map((q) => q.src)).size, 3);
  assert.equal(pickRound(all, 999, rng(1)).length, all.length);
});
test('반별 저장 키: 반 코드가 맨 앞, 이상한 글자는 빼요', () => {
  assert.equal(key('A-1', 'stars', '03'), 'island.A-1.stars.03');
  assert.equal(key('', 'stars', 'x'), 'island.local.stars.x');
  assert.equal(safe('a.b/c<d>'), 'abcd');
  assert.notEqual(key('A-1', 'stars', '03'), key('B-2', 'stars', '03'));
  assert.equal(whoAmI('?class=Z9&me=07').cls, 'Z9');
});
test('시상대: 많이 맞힌 순 → 빠른 순, 한 사람은 가장 좋은 기록 하나', () => {
  const p = rankPodium([{ id: 'a', right: 7, ms: 900 }, { id: 'b', right: 8, ms: 2000 }, { id: 'a', right: 8, ms: 1000 }, { id: 'c', right: 8, ms: 1500 }]);
  assert.deepEqual(p.map((r) => r.id), ['a', 'c', 'b']);
  assert.equal(starsFor(8, true), 10); assert.equal(starsFor(3, false), 3);
});
test('레이스: 부스트는 빨라지고 미끄러지면 잠깐 멈춰요, 결승에서 끝', () => {
  const a = { d: 0, v: 1, boost: 0, slip: 0, done: 0 }, b = { d: 0, v: 1, boost: 1, slip: 0, done: 0 }, c = { d: 0, v: 1, boost: 0, slip: SLIP_S, done: 0 };
  for (let i = 0; i < 10; i++) { raceStep(a, 0.1, true); raceStep(b, 0.1, true); raceStep(c, 0.1, true); }
  assert.ok(b.d > a.d && a.d > c.d);
  const f = { d: LEN - 0.1, v: 5, boost: 0, slip: 0, done: 0 }; raceStep(f, 0.1, true, 500);
  assert.equal(f.d, LEN); assert.equal(f.done, 500);
});
test('보물 탐험: 상자 6개는 섬 안, 걸어가면 상자 앞에서 멈춰요', () => {
  const s = chestSpots(); assert.equal(s.length, 6); assert.ok(s.every((p) => inIsland(p.x, p.z)));
  let p = { x: 0, z: 0 }; for (let i = 0; i < 200 && !p.arrived; i++) p = walk(p, s[0], 0.05);
  assert.ok(p.arrived); assert.ok(Math.abs(Math.hypot(s[0].x - p.x, s[0].z - p.z) - 1.4) < 0.01);
});

import { pickShow, boardLines, top3 } from '../js/plaza-logic.js';
test('광장: 보여 줄 곳 · 오늘의 수업 · 시상대 1~3등', () => {
  assert.equal(pickShow('?show=cookie'), 'cookie');
  assert.equal(pickShow('?show=<x>'), 'board');
  const b = boardLines([{ src: 'robot-maze', tag: '코딩 ① 순차' }, { src: 'robot-maze', tag: '코딩 ① 순차' }, { src: 'signal-tap', tag: '코딩 ③ 조건' }]);
  assert.deepEqual(b.topics, ['코딩 ① 순차 (2문제)', '코딩 ③ 조건 (1문제)']);
  assert.ok(b.open.some((t) => t.includes('지식 레이스')) && b.soon.some((t) => t.includes('탈출 게임')));
  const t = top3([{ id: 'a', right: 9, total: 10 }, { id: 'b', right: 8, total: 10 }, { id: 'c', right: 7, total: 10 }, { id: 'd', right: 1, total: 10 }]);
  assert.equal(t.length, 3); assert.equal(t[0].medal, '🥇');
});

// ⛸ 겨울 스케이트장
import * as SK from '../js/skate-logic.js';
test('스케이트: 미끄러지고, 펜스 안에 머물고, 주우면 점수', () => {
  let p = { x: 0, z: 0, vx: 0, vz: 0 };
  for (let i = 0; i < 30; i++) p = { ...p, ...SK.glide(p, { x: 1, z: 0 }, 1 / 60) };
  const v0 = p.vx; const q = SK.glide(p, null, 1 / 60);
  assert.ok(q.vx > 0 && q.vx < v0, '손을 떼도 조금씩 느려지며 미끄러짐');
  for (let i = 0; i < 600; i++) { p = { ...p, ...SK.glide(p, { x: 1, z: 0.4 }, 1 / 60) }; assert.ok(SK.inside(p.x, p.z) < 1, '얼음판 밖으로 안 나감'); }
  let sd = 3; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 50; i++) { const s = SK.spawnSpot(rnd, { x: 0, z: 0 }); assert.ok(SK.inside(s.x, s.z, 1.4) <= 1 && Math.hypot(s.x, s.z) >= 3.5); }
  const c = SK.collect({ x: 0, z: 0 }, [{ kind: 'flake', x: 0.5, z: 0 }, { kind: 'star', x: 0, z: 0.3 }, { kind: 'flake', x: 5, z: 0 }], 2);
  assert.equal(c.score, 6); assert.equal(c.left.length, 1);
  assert.ok(SK.hitPenguin({ x: 0, z: 0 }, { x: 0.5, z: 0.5 }) && !SK.hitPenguin({ x: 0, z: 0 }, { x: 3, z: 0 }));
});

// 📚 반 수업 과목: 그 과목 활동지만 문제로, 없으면 「오늘의 문제 없음」
test('과목에 맞는 문제만 불러와요', async () => {
  const { loadBank, subjectOf, hasSubject } = await import('../js/bank.js');
  const asked = [];
  const fake = async (u) => { asked.push(String(u)); return { ok: true, json: async () => ({ questions: [{ type: 'ox', q: 'q', answer: true }] }) }; };
  assert.equal(subjectOf(''), 'coding');
  assert.equal(subjectOf('?subj=itq-ppt'), 'itq-ppt');
  assert.equal(subjectOf('?subj=<x>'), 'coding');
  assert.equal((await loadBank(new URL('http://x/'), fake, 'coding')).length, 3);
  assert.equal(asked.length, 3);
  assert.equal((await loadBank(new URL('http://x/'), fake, 'itq-ppt')).length, 0);
  assert.equal(asked.length, 3);
  assert.ok(hasSubject('coding') && !hasSubject('itq-ppt'));
});
// 📖 이번 주 수업: 선생님이 이 반에 고른 수업이 있으면 그것만, 고른 순서대로(맨 끝 = 오늘 수업)
test('반에 고른 수업 문제가 먼저, 없으면 앱에 든 문제', async () => {
  const { loadBank, sourcesOf } = await import('../js/bank.js');
  const fake = async () => ({ ok: true, json: async () => ({ questions: [{ type: 'ox', q: 'q', answer: true }] }) });
  const remote = async () => ({ subject: 'lego', lessons: [{ id: 'a1', title: '깃털·모피·가족', questions: [{ type: 'ox', q: '1', answer: true }, { type: 'write', q: 'x' }] }, { id: 'b2', title: '트롤이 내 수프를 훔쳤다', questions: [{ type: 'ox', q: '2', answer: false }] }] });
  const b = await loadBank(new URL('http://x/'), fake, 'lego', remote);
  assert.equal(b.length, 2);
  assert.deepEqual(sourcesOf(b).map((s) => s.label), ['레고 깃털·모피·가족', '레고 트롤이 내 수프를 훔쳤다']);
  assert.equal((await loadBank(new URL('http://x/'), fake, 'lego', async () => ({ lessons: [] }))).length, 1);
  assert.equal((await loadBank(new URL('http://x/'), fake, 'coding', async () => { throw new Error('old'); })).length, 3);
});
