// 「교안 만들기」 템플릿: 쪽 순서 · 빠진 칸 · 이상한 글자
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAMPLE } from '../../hub/tests/sample-lesson.mjs';
globalThis.location = { href: 'http://localhost/lessons/auto.html', search: '' };
const src = readFileSync(new URL('../common/auto.js', import.meta.url), 'utf8').replace("import { drawQrs } from './shell.js';", 'const drawQrs = () => {};').replace('import.meta.url', "'http://localhost/lessons/common/auto.js'");
const { buildPages, normalize, SUBJECTS } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
const META = { subject: 'entry', course: '엔트리 캠프', grade: '3~4학년', n: 2 };

test('표지 → 목표 → 활동 → 미션 → 정리 순서', () => {
  assert.deepEqual(buildPages(SAMPLE, META).pages.map((p) => p.id), ['cover', 'goal', 'act1', 'act2', 'act3', 'mission', 'quiz', 'end']);
  assert.equal(buildPages(SAMPLE, { ...META, app: { url: 'https://a.b/c', label: '앱' } }).pages[2].id, 'open');
});
test('빠지거나 엉뚱한 내용이 와도 깨지지 않아요', () => {
  for (const c of [null, {}, [], { acts: 'x', goals: [null], quiz: [{ q: '?', opts: ['하나'] }], missions: [{}], learned: [5] }]) {
    const r = buildPages(c, {}); assert.equal(r.pages[0].id, 'cover'); r.pages.forEach((p) => assert.equal(typeof p.html(), 'string'));
  }
  assert.equal(normalize({ quiz: [{ q: 'q', opts: ['a', 'b'], a: 9 }] }).quiz[0].a, 1);
});
test('글 속의 태그는 글자로만 보여요', () => {
  const bad = '<img src=x onerror=alert(1)>';
  const c = JSON.parse(JSON.stringify(SAMPLE, (k, v) => (typeof v === 'string' ? bad : v)));
  const r = buildPages(c, { ...META, course: bad, grade: bad, school: bad, app: { url: bad, label: bad } });
  assert.ok(!(r.pages.map((p) => p.html()).join('') + JSON.stringify(r.quiz)).includes('<img src=x'));
});
test('과목마다 이름과 색이 있어요', () => { for (const s of SUBJECTS) assert.ok(s.name && ['coding', 'math', 'music', 'play', 'make', 'life', 'common'].includes(s.cat)); });
