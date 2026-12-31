import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { FRIENDS, ZODIAC, MOODS, friendSvg, randomFriend, friendById } from '../friends.js';

test('친구 18마리, 12띠가 순서대로', () => {
  assert.equal(FRIENDS.length, 18);
  assert.deepEqual(FRIENDS.slice(0, 12).map((f) => f.animal), ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '강아지', '돼지']);
  assert.equal(ZODIAC.length, 12);
  assert.equal(new Set(FRIENDS.map((f) => f.id)).size, 18);
  assert.equal(new Set(FRIENDS.map((f) => f.name)).size, 18);
});
test('모든 친구·표정이 그려지고 빈 값이 없어요', () => {
  for (const f of FRIENDS) for (const m of MOODS) {
    const s = friendSvg(f, { mood: m });
    assert.match(s, /^<svg [^>]*viewBox="0 0 140 140"/);
    assert.doesNotMatch(s, /undefined|NaN|null/, `${f.id} ${m}`);
  }
});
test('친구마다 표정 다섯 가지 그림이 있고 가벼워요', () => {
  for (const f of FRIENDS) for (const m of MOODS) {
    const n = statSync(new URL(`../img/${f.id}-${m}.webp`, import.meta.url)).size;
    assert.ok(n > 2000 && n < 40000, `${f.id} ${m} ${n}`);
    assert.ok(friendSvg(f, { mood: m }).includes(`/img/${f.id}-${m}.webp`));
  }
});
test('무작위: 같은 key는 같은 친구, rnd로 고를 수 있어요', () => {
  assert.equal(randomFriend('', () => 0).id, 'jwi');
  assert.equal(randomFriend('', () => 0.9999).id, FRIENDS[17].id);
  const a = randomFriend('앱'), b = randomFriend('앱');
  assert.equal(a, b);
  assert.equal(friendById('없음'), null);
  assert.equal(friendSvg('없음'), '');
});
test('게임에 세우는 입체: 18마리 모두 있고, 몸 두 가지와 표정 세 가지가 들어 있어요', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of FRIENDS) { const b = readFileSync(new URL(`../3d/${f.id}.bin`, import.meta.url)), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n).toString()); assert.deepEqual(Object.keys(h).sort(), ['down', 'face-cheer', 'face-cry', 'face-smile', 'up'], f.id); assert.equal(b.length, 4 + n + Object.values(h).reduce((s, [v, t]) => s + v * 12 + t * 2, 0), f.id); assert.ok(b.length < 900000, f.id); }
});
