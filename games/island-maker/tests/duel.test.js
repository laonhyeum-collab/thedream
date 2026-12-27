import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../js/parts.js';
import { DUELS, ITEMS, isRace, unpackGhost, trackKey } from '../js/duel/kinds.js';
import * as R from '../js/duel/race.js';
import * as B from '../js/duel/battle.js';
const game = (duel, o = {}) => K.cleanGame({ kind: 'duel', duel, items: Object.keys(ITEMS).slice(0, 6), level: 'normal', name: '시험', ...o }), races = Object.keys(DUELS).filter((d) => DUELS[d].race), fights = Object.keys(DUELS).filter((d) => !DUELS[d].race);
function race(g, n, seed, bots = n, opt = {}) { const S = R.setupRace(g, n, { seed, ...opt }), m = Array.from({ length: n }, () => ({})); S.wait = false; let k = 0; const seen = new Set(); while (!S.over && k++ < 60 * 200) { R.stepRace(S, S.p.map((p) => (p.i < bots ? R.raceBot(S, p, m[p.i], 1 / 60) : {})), 1 / 60).forEach((e) => seen.add(e.k)); for (const p of S.p) assert.ok(Number.isFinite(p.x + p.z + p.y + p.v), `${g.duel} 값이 깨졌어요`); } return { S, seen }; }
test('경주 8가지 × 어렵기 3 × 판 모양 6: 모두 제시간에 끝나요', () => {
  for (const d of races) for (const level of ['easy', 'normal', 'hard']) for (let seed = 0; seed < 6; seed++) { const { S } = race(game(d, { level, seed }), 4, seed + 1); assert.ok(S.first > 15 && S.first < 75, `${d} ${level} ${seed}: 1등 ${S.first.toFixed(1)}초`); assert.ok(S.t < 110); const w = R.ranks(S); assert.ok(w[0].done && w.every((p, i) => !i || !p.done || p.done >= w[i - 1].done)); }
});
test('경주 아이템이 나오고 맞으면 효과가 있어요', () => {
  const all = new Set(); for (const d of races) for (const it of [Object.keys(ITEMS).slice(0, 5), Object.keys(ITEMS).slice(5)]) for (let s = 1; s < 4; s++) race(game(d, { items: it, seed: s }), 4, s).seen.forEach((k) => all.add(k));
  for (const k of ['box', 'use', 'spin', 'ice', 'slow', 'block', 'swap', 'pad', 'trip', 'splash', 'caught', 'goal', 'jump']) assert.ok(all.has(k), k + ' 가 한 번도 없어요');
});
test('가만히 있어도 고장 나지 않고, 뒤처져도 화면 안에 있어요', () => { for (const d of races) { const { S } = race(game(d), 2, 3, 1); assert.ok(S.over); for (const p of S.p) assert.ok(p.z >= S.tr.L - R.GAP - 0.01, `${d} ${p.z}`); } });
test('네 자리가 공평해요(한 자리만 이기지 않아요)', () => { for (const d of races) { const w = [0, 0, 0, 0]; for (let s = 1; s <= 24; s++) w[R.ranks(race(game(d, { seed: s % 6 }), 4, s * 13).S)[0].i]++; assert.ok(Math.max(...w) <= 16, `${d} ${w}`); } });
test('무궁화: 술래가 볼 때 움직이면 뒤로 가고, 멈추면 괜찮아요', () => {
  const S = R.setupRace(game('freeze'), 2, {}); S.wait = false; let caught = [0, 0]; for (let i = 0; i < 60 * 25 && !S.over; i++) for (const e of R.stepRace(S, [{ a: true }, { a: S.look.on === 0 }], 1 / 60)) if (e.k === 'caught') caught[e.i]++; assert.ok(caught[0] > 1 && caught[1] === 0, String(caught));
});
test('다다다: 번갈아 눌러야 빨라져요', () => { const S = R.setupRace(game('tap', { items: ['shield', 'magnet', 'star'] }), 2, {}); S.wait = false; for (let i = 0; i < 300; i++) R.stepRace(S, [{ L: i % 16 === 0, R: i % 16 === 8 }, { L: i % 8 === 0 }], 1 / 60); assert.ok(S.p[0].z > S.p[1].z + 15); });
test('그림자: 기록을 글자로 줄였다가 그대로 펴요 · 판을 바꾸면 못 써요', () => {
  for (const d of races) { const g = game(d, { seed: 2 }), { S } = race(g, 1, 5, 1, { solo: true }), p = R.ghostOf(S), t = S.p[0].done, q = K.cleanGame({ ...g, ghost: { k: trackKey(g), t, p } }); assert.ok(q.ghost, d); assert.ok(JSON.stringify(q).length < 2000); const u = unpackGhost(q.ghost.p, R.W); S.rec.forEach((r, i) => { assert.ok(Math.abs(u[i][0] - r[0]) < 0.1 && Math.abs(u[i][1] - r[1]) < 0.1, d); }); assert.ok(Math.abs(R.ghostAt(u, t, t)[0] - S.tr.L) < 0.2); assert.equal(K.cleanGame({ ...q, seed: 3 }).ghost, undefined); assert.equal(K.cleanGame({ ...q, ghost: { ...q.ghost, p: '가나다라마바사아' } }).ghost, undefined); }
});
test('배틀 3가지: 60초에 끝나고 점수가 나요', () => {
  for (const d of fights) { let sum = 0; const all = new Set(), w = [0, 0, 0, 0]; for (let seed = 0; seed < 12; seed++) { const g = game(d, { seed: seed % 6, items: Object.keys(ITEMS).slice(seed % 2 ? 4 : 0, seed % 2 ? 10 : 6) }), S = B.setupBattle(g, 4, { seed: seed + 1 }), m = [{}, {}, {}, {}]; S.wait = false; let k = 0; while (!S.over && k++ < 4000) B.stepBattle(S, S.p.map((p) => B.battleBot(S, p, m[p.i], 1 / 60)), 1 / 60).forEach((e) => all.add(e.k)); assert.ok(S.over); for (const p of S.p) { assert.ok(p.n >= 0 && Number.isFinite(p.x + p.z)); sum += p.n; } w[B.ranks(S)[0].i]++; } assert.ok(sum > 60, `${d} 점수 ${sum}`); assert.ok(Math.max(...w) <= 9, `${d} ${w}`); for (const k of ['use', 'spin', 'ice', 'slow', 'block', 'swap']) assert.ok(all.has(k), d + ' ' + k); }
});
test('친구랑 게임도 저장한 값만 남겨요', () => {
  const g = K.cleanGame({ kind: 'duel', duel: 'car', items: ['star', 'star', 'x', 'constructor'] }); assert.ok(g.items.includes('star') && g.items.length === 3); assert.equal(K.cleanGame({ kind: 'duel', duel: '__proto__' }), null); for (const d of Object.keys(DUELS)) { const q = game(d); assert.ok(!/undefined/.test(K.sentence(q) + K.kindName(q) + K.any.name(q))); assert.equal(isRace(q), !!DUELS[d].race); }
});
