// 새 길 네 개도 말랑 경주와 같은 기준으로 봐요 (화면 없이 계산만)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COURSES, makeCourse, WIDTH } from '../../friend-race/js/track.js';
import { makeRace, step } from '../../friend-race/js/sim.js';
// cast.js 에서 길 바꾸는 줄만 떼어 와요(그림 부품은 화면이 있어야 해서)
const src = readFileSync(new URL('../js/cast.js', import.meta.url), 'utf8'), code = src.split('\n').filter((l) => /^const turn|^const pic|^COURSES\.splice/.test(l)).join('\n'); new Function('COURSES', code)(COURSES);
test('길이 네 개예요', () => assert.deepEqual(COURSES.map((c) => c.id), ['hanok', 'tunnel', 'dino', 'desert']));
for (const def of COURSES) test(def.name, () => {
  const K = makeCourse(def); let near = 99; for (let s = 0; s < K.L; s += 4) { const p = K.at(s); assert.ok(Math.abs(p.bend) < 0.09 && Math.abs(p.slope) < 0.45, `${s} ${p.bend} ${p.slope}`); for (let q = s + 40; q < K.L && q < K.L - 40 + s; q += 4) { const r = K.at(q); near = Math.min(near, Math.hypot(p.x - r.x, p.z - r.z)); } } assert.ok(near > WIDTH + 5, '가까운 길 ' + near);
  // 지름길 들머리가 정말 그쪽으로 꺾여요
  const a = K.at(K.cut.a, K.cut.d0), m = K.cut.at(14), e = K.cut.at(K.cut.L), t = K.at(K.cut.b, K.cut.d0); assert.ok(Math.hypot(a.x - K.cut.at(0).x, a.z - K.cut.at(0).z) < 1); assert.ok(Math.hypot(e.x - t.x, e.z - t.z) < 1); const b = K.at(K.cut.a + 14); assert.ok(Math.sign((m.x - b.x) * b.rx + (m.z - b.z) * b.rz) === K.cut.side, '지름길 쪽'); assert.ok(K.cut.L < (K.cut.b - K.cut.a) * 0.92);
  const R = makeRace(K, Array.from({ length: 6 }, (_, i) => ({ id: 'k' + i, name: '' + i, human: !i })), { seed: 7 }); while (!R.over && R.t < 300) step(R, 1 / 30, [{ steer: -R.karts[0].d * 0.5, power: true, use: true }]); assert.ok(R.over && R.t > 40 && R.t < 170, '시간 ' + R.t); assert.equal(new Set(R.order).size, 6);
});
