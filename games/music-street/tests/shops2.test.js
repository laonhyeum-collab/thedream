import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOTES } from '../js/logic.js';
import { EOMUK_LEVELS, EomukRound, SHAPES, parsePitch, pitchAnswer, shapeOf, eomukName, CHOCO_LEVELS, ChocoRound, LENGTHS, parseLength, judgePour, chocoName } from '../js/shops2.js';
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const step = (id) => NOTES.find((n) => n.id === id).step;

test('어묵: 10단계, 모든 문제에 답이 하나, 같은 소리는 없어요', () => {
  assert.equal(EOMUK_LEVELS.length, 10);
  for (const L of EOMUK_LEVELS) for (const k of L.pool) {
    const { kind, notes } = parsePitch(k); assert.equal(new Set(notes).size, notes.length, k);
    const a = pitchAnswer(k);
    if (kind === 's') assert.ok(SHAPES.some((s) => s.id === a), k);
    else { const s = notes.map(step); assert.ok(s.every((v, i) => i === a - 1 || (kind === 'h' ? v < s[a - 1] : v > s[a - 1])), k); }
  }
  // 단계가 오를수록 두 소리가 가까워져요
  const gap = (L) => Math.min(...L.pool.map((k) => { const s = parsePitch(k).notes.map(step); return Math.abs(s[0] - s[1]); }));
  assert.deepEqual(EOMUK_LEVELS.slice(0, 5).map(gap), [5, 4, 3, 2, 1]);
});
test('어묵: 몇 번째가 답인지·모양이 한쪽으로 치우치지 않아요', () => {
  for (const L of EOMUK_LEVELS) {
    const n = {}; for (const k of L.pool) { const t = parsePitch(k).kind === 's' ? 's' : 'n'; (n[t] ||= {})[pitchAnswer(k)] = (n[t][pitchAnswer(k)] || 0) + 1; }
    for (const by of Object.values(n)) { const v = Object.values(by); assert.ok(Math.min(...v) / Math.max(...v) > 0.75, `${L.level}단계 ${JSON.stringify(by)}`); }
  }
  assert.deepEqual([['do', 'mi', 'sol'], ['sol', 'mi', 'do'], ['do', 'sol', 'mi'], ['sol', 'do', 'mi']].map(shapeOf), ['up', 'down', 'hill', 'valley']);
  assert.equal(eomukName('h:do.sol'), '도·솔 중 높은 소리');
});
test('핫초코: 10단계, 컵 크기 = 박, 고를 컵이 늘 단추에 있어요', () => {
  assert.equal(CHOCO_LEVELS.length, 10); assert.deepEqual(Object.values(LENGTHS).map((l) => l.beats).sort(), [0.5, 1, 2, 3, 4]);
  for (const L of CHOCO_LEVELS) for (const k of L.pool) { const { kind, beats } = parseLength(k); assert.ok(beats >= 0.5 && beats <= 4, k); if (kind === 'c') assert.ok(L.cups.includes(beats), k); else assert.ok(beats >= 1, k); }
  assert.equal(chocoName('c:8+8+4'), '8분음표 + 8분음표 + 4분음표(2박)');
});
test('핫초코: 꾹 누른 길이 채점 — 앞뒤 박과 헷갈리지 않아요', () => {
  const cfg = CHOCO_LEVELS[5];
  assert.ok(judgePour('p:2', 2 * cfg.beatMs + 200, cfg).ok); assert.equal(judgePour('p:2', cfg.beatMs, cfg).reason, 'short'); assert.equal(judgePour('p:2', 3 * cfg.beatMs, cfg).reason, 'over');
  assert.ok(CHOCO_LEVELS.every((L) => L.tol < 0.5));
});
for (const [name, Round, right, wrong] of [
  ['어묵', EomukRound, (k) => pitchAnswer(k), () => 99],
  ['핫초코', ChocoRound, (k, c) => (parseLength(k).kind === 'c' ? parseLength(k).beats : { hold: parseLength(k).beats * c.beatMs }), () => ({ hold: 1 })],
]) test(`${name}: 문제마다 6초씩 걸려도 모든 단계에서 별을 받을 수 있어요`, () => {
  for (let lv = 1; lv <= 10; lv++) {
    const r = new Round(lv, { rand: seeded(lv + 2) }); assert.equal(r.answer(wrong()).reason, 'wrong');
    let wait = 0;
    while (!r.over) { r.tick(250); wait += 250; if (!r.over && wait >= 6000 && r.question) { assert.ok(r.answer(right(r.question, r.cfg)).ok); wait = 0; } r.slots.forEach((s, i) => { if (s && s.state === 'golden' && s.t >= 750) r.tapSlot(i); }); }
    const s = r.summary(); assert.ok(s.stars >= 2, `${lv}단계 ${s.sold}개`); assert.equal(s.burnt, 0); assert.ok(s.weak[0].name.length > 3);
  }
});
