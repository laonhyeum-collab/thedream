import test from 'node:test';
import assert from 'node:assert/strict';
import { boothSpots, makeStepper, V_SPAWN, toVNet, fromVNet, isVNet, encodeChat, decodeChat, PHRASES, PLAZA_PHR, VILLAGE_PHR } from '../js/village.js';
import { COLORS } from '../js/animals.js';
import { toNet } from '../js/world.js';

test('부스 자리: 서로 겹치지 않고 문 앞은 걸을 수 있어요', () => {
  for (const n of [1, 5, 15, 16, 17, 40]) {
    const s = boothSpots(n), st = makeStepper(s, n);
    assert.equal(s.length, n);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) assert.ok(Math.hypot(s[i].x - s[j].x, s[i].z - s[j].z) > 3.3, `${n}: ${i}-${j}`);
    for (const p of s) assert.ok(!st.blocked(p.door.x, p.door.z));
    assert.ok(!st.blocked(V_SPAWN.x, V_SPAWN.z));
  }
});
test('걸어서 부스 앞에 닿아요', () => {
  const s = boothSpots(15), st = makeStepper(s, 15);
  for (const k of [0, 7, 14]) {
    let p = { ...V_SPAWN };
    for (let i = 0; i < 600; i++) { const r = st.step(p, { target: s[k].door }, 0.05); p = { x: r.x, z: r.z }; if (r.arrived) break; }
    assert.equal(st.near(p), k);
  }
});
test('마을 좌표는 섬 좌표와 나뉘어요', () => {
  const p = { x: -12.3, z: 17.8 };
  assert.ok(isVNet(toVNet(p))); assert.ok(!isVNet(toNet({ x: 30, z: 30 }))); assert.ok(!isVNet(toNet({ x: -30, z: -30 })));
  const b = fromVNet(toVNet(p)); assert.ok(Math.abs(b.x - p.x) < 0.06 && Math.abs(b.z - p.z) < 0.06);
});
test('고르는 말은 색 값에 숨겨서 보내요(소문자 12자 안)', () => {
  for (const c of Object.keys(COLORS)) for (let i = 0; i < PHRASES.length; i++) {
    const e = encodeChat(c, { i, s: 25 });
    assert.match(e, /^[a-z]{1,12}$/);
    assert.deepEqual(decodeChat(e, COLORS), { color: c, chat: { i, s: 25 } });
  }
  assert.deepEqual(decodeChat('sky', COLORS), { color: 'sky', chat: null });
  assert.equal(encodeChat('red', null), 'red');
  assert.deepEqual(decodeChat('zzzqab', COLORS).chat, null);
});

test('광장 고르는 말: 번호가 모두 있고 마을 말과 함께 보내져요', () => {
  assert.ok(PHRASES.length <= 26);
  assert.equal(VILLAGE_PHR.length, 12);
  for (const i of PLAZA_PHR) {
    assert.ok(PHRASES[i]);
    assert.deepEqual(decodeChat(encodeChat('orange', { i, s: 3 }), COLORS).chat, { i, s: 3 });
  }
});
