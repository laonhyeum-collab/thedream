// 세계여행 내용 파일 검사: 주차 파일·테마 파일 모양이 맞는지(코드는 그대로, 내용만 더할 때 실수 막기)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';

const BUILD = ['hanok', 'gate', 'tower', 'wall', 'pine', 'mountain', 'cabin', 'tree', 'snowpine', 'snowman'];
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
