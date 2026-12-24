import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as K from '../js/parts.js';
import { HEROES, FOES, GOODS, packPts, unpackPts, cleanDrawing, heroSvg, thingSvg, MAX_PTS } from '../js/art.js';
import { setup, step } from '../js/sim.js';
import { groupOf, myGroupGames } from '../../entry-playground/js/group.js';

test('아이디 앞글자가 같은 친구 게임만 보여요', () => {
  assert.equal(groupOf('마곡05'), groupOf('마곡12')); assert.notEqual(groupOf('마곡05'), groupOf('해솔05')); assert.notEqual(groupOf('3-105'), groupOf('3-205')); assert.equal(groupOf('01'), groupOf('25'));
  const l = [{ id: 'mk_마곡01_1' }, { id: 'mk_해솔01_1' }, { id: 'mk_01_2' }];
  assert.deepEqual(myGroupGames(l, '마곡07').map((x) => x.id), ['mk_마곡01_1']); assert.deepEqual(myGroupGames(l, '03').map((x) => x.id), ['mk_01_2']); assert.deepEqual(myGroupGames(null, '03'), []);
});

test('고를 수 있는 짝은 192가지, 특별 게임 6가지', () => { assert.equal(K.combos().length, 192); assert.equal(Object.keys(K.SPECIALS).length, 6); });
test('받은 게임은 아는 값만 남겨요', () => {
  for (const bad of [null, 1, [], {}, { kind: 'mix', move: 'run', goal: 'deliver', foe: 'fall' }, { kind: 'mix', move: '__proto__', goal: 'reach', foe: 'fall' }, { kind: 'sp', sp: 'constructor' }]) assert.equal(K.cleanGame(bad), null);
  const g = K.cleanGame({ kind: 'mix', move: 'walk', goal: 'reach', foe: 'fall', hero: '<b>', name: '<script>이름이아주아주아주아주아주길어요정말', twist: ['tiny', 'giant', 'fast', 'x'], seed: 99, level: {}, draw: 'x', extra: 1 });
  assert.equal(g.hero, '남학생'); assert.equal(g.name.length, 16); assert.ok(!/[<>]/.test(g.name)); assert.deepEqual(g.twist, ['tiny']); assert.equal(g.seed, 0); assert.equal(g.level, 'normal'); assert.ok(!('extra' in g) && !('draw' in g));
  assert.deepEqual(K.cleanGame(JSON.parse(JSON.stringify(g))), g);
});
test('그림판 그림은 줄여 담았다가 그대로 풀려요', () => {
  const pts = [[0, 0], [40, 87], [87, 3]]; assert.deepEqual(unpackPts(packPts(pts)).map((p) => p.map(Math.round)), pts);
  assert.ok(cleanDrawing([[0, 1, packPts(pts)]]));
  const full = cleanDrawing([[0, 1, packPts(Array.from({ length: MAX_PTS - 1 }, (_, i) => [i % 87, 5]))]]); assert.ok(JSON.stringify(K.cleanGame({ kind: 'sp', sp: 'tap', draw: full })).length < 5000, '꽉 찬 그림도 저장돼요');
});
test('모든 그림과 문장이 비지 않아요', () => {
  for (const h of Object.keys(HEROES)) assert.match(heroSvg(h), /^<svg/); for (const n of [...FOES, ...GOODS]) assert.match(thingSvg(n), /^<svg/);
  for (const [move, goal, foe] of K.combos()) assert.ok(!/undefined|null/.test(K.sentence(K.cleanGame({ kind: 'mix', move, goal, foe }))));
});
test('가만히 있으면 저절로 이기지 않아요(버티기 말고)', () => {
  for (const [move, goal, foe] of K.combos()) if (goal !== 'survive') { const S = setup(K.cleanGame({ kind: 'mix', move, goal, foe })); for (let i = 0; i < 2400 && !S.done; i++) step(S, {}, 1 / 60); assert.notEqual(S.done, 'win', `${move} ${goal} ${foe}`); }
});
test('학생 화면에 선생님 열쇠·바깥 주소가 없어요', () => {
  const all = ['index.html', 'special.html', ...readdirSync(new URL('../js/', import.meta.url), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => 'js/' + f)].map((f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')).join('\n');
  assert.ok(!/teacherKey|TEACHER_KEY/.test(all)); assert.deepEqual([...all.matchAll(/https?:\/\/([^/"'`\s]+)/g)].map((m) => m[1]).filter((h) => !['www.w3.org', 'fonts.googleapis.com'].includes(h)), []);
});
