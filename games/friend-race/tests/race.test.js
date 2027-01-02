import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, makeCourse, WIDTH } from '../js/track.js';
import { makeRace, step, dist, pose, ITEMS } from '../js/sim.js';
const who = (n, h) => Array.from({ length: n }, (_, i) => ({ id: 'k' + i, name: String(i), human: i < h }));
const play = (R, f, max = 400) => { const seen = {}; while (!R.over && R.t < max) for (const e of step(R, 1 / 30, f(R))) seen[e.k] = (seen[e.k] || 0) + 1; return seen; };
for (const def of COURSES) {
  const K = makeCourse(def);
  test(`${def.name}: 길이 이어지고 서로 겹치지 않아요`, () => {
    assert.ok(K.L > 420 && K.L < 1100, 'L ' + K.L); const a = K.at(0), b = K.at(K.L); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.5);
    let near = 99; for (let s = 0; s < K.L; s += 4) for (let q = s + 40; q < K.L - 40 + s && q < K.L; q += 4) { const p = K.at(s), r = K.at(q); near = Math.min(near, Math.hypot(p.x - r.x, p.z - r.z)); } assert.ok(near > WIDTH + 5, '가까운 두 길 ' + near.toFixed(1));
    for (let s = 0; s < K.L; s += 2) { const p = K.at(s); assert.ok(Math.abs(p.bend) < 0.09, `굽이 ${s} ${p.bend}`); assert.ok(Math.abs(p.slope) < 0.45, '기울기 ' + p.slope); }
  });
  test(`${def.name}: 지름길이 본길보다 짧아요`, () => { assert.ok(K.cut.L < (K.cut.b - K.cut.a) * 0.92, `${K.cut.L} / ${K.cut.b - K.cut.a}`); const e = K.cut.at(K.cut.L), m = K.at(K.cut.b, K.cut.d0); assert.ok(Math.hypot(e.x - m.x, e.z - m.z) < 1); });
  test(`${def.name}: 아무것도 안 눌러도 끝까지 가고, 말랑이도 모두 달려요`, () => {
    const R = makeRace(K, who(6, 1), { seed: 7 }), seen = play(R, () => []); assert.ok(R.over, '끝'); assert.equal(new Set(R.order).size, 6); assert.ok(R.t > 40 && R.t < 260, '시간 ' + R.t); assert.ok(seen.jump && seen.box && seen.use && seen.pad); for (const k of R.karts) for (const v of [k.s, k.d, k.v]) assert.ok(Number.isFinite(v));
  });
  test(`${def.name}: 핸들로 굽은 길을 잘 돌면 더 빨라요`, () => {
    const time = (f) => { const R = makeRace(K, who(1, 1), { seed: 3 }); play(R, f); return R.karts[0].done; }, idle = time(() => []), good = time((R) => { const k = R.karts[0]; return [{ steer: -k.d * 0.6, use: !!k.item }]; }); assert.ok(good < idle, `${good} ${idle}`); assert.ok(good > 45 && good < 130, '한 판 ' + good);
  });
}
test('지름길로 들어가면 본길 자리로 이어져요', () => {
  const K = makeCourse(COURSES[0]), R = makeRace(K, who(1, 1)), k = R.karts[0]; k.s = K.cut.a - 3; k.v = 25; k.d = K.cut.side * 4.5; let cut = false, last = dist(R, k); for (let i = 0; i < 400; i++) { const e = step(R, 1 / 30, [{ steer: 0 }]); cut ||= e.some((x) => x.k === 'cut'); const d = dist(R, k); assert.ok(d >= last - 0.01, '뒤로 가지 않아요'); last = d; const p = pose(R, k); assert.ok(Number.isFinite(p.x)); } assert.ok(cut); assert.equal(k.cut, null);
});
test('방패가 있으면 눈뭉치를 막고, 없으면 빙글 돌아요', () => {
  for (const s of [0, 5]) { const K = makeCourse(COURSES[0]), R = makeRace(K, who(2, 2)); R.karts[0].s = 100; R.karts[1].s = 112; R.karts[0].d = R.karts[1].d = 0; R.karts[1].shield = s; R.karts[0].item = 'snow'; let got = ''; for (let i = 0; i < 60; i++) for (const e of step(R, 1 / 30, [{ use: i === 0 }])) if (e.i === 1 && /snowed|pop/.test(e.k)) got = e.k; assert.equal(got, s ? 'pop' : 'snowed'); }
  assert.equal(Object.keys(ITEMS).length, 4);
});
test('네 명이 함께 달려도 순위가 1~4위로 나뉘어요', () => { const R = makeRace(makeCourse(COURSES[1]), who(4, 4), { seed: 5 }); play(R, (r) => r.karts.map((k) => ({ steer: Math.sin(r.t + k.i) - k.d * 0.4, use: true }))); assert.deepEqual(R.karts.map((k) => k.place).sort(), [1, 2, 3, 4]); });
test('힘은 달리면 차고, 꽉 찼을 때만 한 번 슝 달려요', () => {
  const R = makeRace(makeCourse(COURSES[0]), who(1, 1)), k = R.karts[0]; step(R, 1 / 30, [{ power: true }]); assert.equal(k.boost, 0); let t = 0; while (k.power < 1 && t++ < 1500) step(R, 1 / 30, [{ steer: -k.d * 0.5 }]); assert.ok(t > 300 && t < 900, '차는 시간 ' + t); const e = step(R, 1 / 30, [{ power: true }]); assert.ok(e.some((x) => x.k === 'power')); assert.ok(k.boost > 1.5); assert.ok(k.power < 0.01);
});
test('얼굴을 보여 주는 동안에는 저절로 길 가운데로 달려요', () => { for (const def of COURSES) { const K = makeCourse(def), R = makeRace(K, who(1, 1)), k = R.karts[0]; for (let i = 0; i < 1500 && !k.done; i++) { step(R, 1 / 30, [{ steer: 1, auto: true }]); assert.ok(Math.abs(k.d) < WIDTH / 2, '길 안 ' + k.d); } } });
