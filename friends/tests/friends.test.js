import { test } from 'node:test';
import assert from 'node:assert/strict';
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
test('같은 화면에 두 번 그려도 clipPath 이름이 겹치지 않아요', () => {
  const a = friendSvg('so'), b = friendSvg('so');
  const id = (s) => s.match(/clipPath id="([^"]+)"/)[1];
  assert.notEqual(id(a), id(b));
  assert.ok(a.includes(`url(#${id(a)})`));
});
test('파랑·보라 디자인 색을 쓰지 않아요', () => {
  const all = FRIENDS.map((f) => friendSvg(f)).join('');
  const hexes = [...new Set(all.match(/#[0-9A-Fa-f]{6}/g))];
  for (const h of hexes) {
    const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
    assert.ok(!(b > r + 30 && b > g + 10), `파랑·보라 색 ${h}`);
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
