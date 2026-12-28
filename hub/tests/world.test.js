// 세계여행 내용 파일 검사: 주차 파일·테마 파일 모양이 맞는지(코드는 그대로, 내용만 더할 때 실수 막기)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';

const BUILD = ['hanok', 'gate', 'tower', 'wall', 'pine', 'mountain', 'cabin', 'tree', 'snowpine', 'snowman', 'blossom', 'flowerbed', 'palm', 'parasol', 'beachball', 'scarecrow', 'haystack', 'pumpkin'];
test('테마 파일: 이름·색·그릴 것', async () => {
  for (const f of readdirSync(new URL('../world/themes/', import.meta.url))) {
    const t = (await import(new URL('../world/themes/' + f, import.meta.url))).default;
    assert.ok(t.id && t.name && t.hello, f + ' 이름');
    for (const k of ['sky', 'ground', 'path', 'accent', 'ink', 'paper']) assert.match(t.palette[k], /^#[0-9A-Fa-f]{6}$/, f + ' 색 ' + k);
    for (const b of t.build) assert.ok(BUILD.includes(b.kind), f + ' 모르는 모양 ' + b.kind);
  }
});
test('주차 파일: 나라 테마가 있고 문제 답이 맞는 자리', async () => {
  const { WEEKS } = await import('../course/world/index.js');
  const themes = readdirSync(new URL('../world/themes/', import.meta.url)).map((f) => f.replace('.js', ''));
  for (const [w, load] of Object.entries(WEEKS)) {
    const c = (await load()).default;
    assert.equal(c.week, +w, w + '주차 번호');
    assert.ok(themes.includes(c.country), w + '주차 나라 테마 파일 없음: ' + c.country);
    assert.ok(c.sheet.length >= 1);
    for (const q of c.sheet) assert.ok(q.answer === -1 || (q.answer >= 0 && q.answer < q.choices.length), w + '주차 답 자리');
    assert.ok(c.tv.every((s) => ['arrive', 'lesson', 'port', 'end'].includes(s.kind)));
  }
});
test('30주 뱃길: 한국에서 출발해 한국으로, 주차 번호가 차례대로', async () => {
  const { ROUTE, nextStop } = await import('../course/world/route.js');
  assert.equal(ROUTE.length, 30);
  ROUTE.forEach((r, i) => assert.equal(r.week, i + 1));
  assert.equal(ROUTE[0].id, 'korea'); assert.equal(ROUTE[29].id, 'korea');
  assert.equal(nextStop(1).name, '일본');
  assert.equal(nextStop(30), null);
  const { WEEKS } = await import('../course/world/index.js');
  for (const [w, load] of Object.entries(WEEKS)) assert.equal((await load()).default.country, ROUTE[w - 1].id, w + '주차 나라가 뱃길 순서와 달라요');
});
test('계절 테마 4개가 모두 있어요(고른 계절과 다른 배경이 나오지 않게)', async () => {
  for (const id of ['spring', 'summer', 'autumn', 'winter']) assert.equal((await import(new URL('../world/themes/' + id + '.js', import.meta.url))).default.id, id);
});

test('예전 섬 화면은 지웠어요: 학생 화면은 hub/voyage 하나', () => {
  assert.deepEqual(readdirSync(new URL('../world/', import.meta.url)).filter((f) => /\.html$/.test(f)).sort(), ['together.html', 'tv.html']);
});
