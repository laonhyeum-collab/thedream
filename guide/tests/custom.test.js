import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATES, fromTemplate, buildLesson, packLesson, unpackLesson, newId, codeFor, emptyStep } from '../js/custom.js';
import { validateLesson, PRESENCE_BASE } from '../js/core.js';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test('예시 3개(게임·애니메이션·퀴즈)는 빈칸 없이 바로 단계 카드가 돼요', () => {
  assert.equal(TEMPLATES.length, 3);
  for (const t of TEMPLATES) { const { lesson } = buildLesson(fromTemplate(t), newId(() => 0.5)); assert.ok(validateLesson(lesson).ok, t.key); assert.ok(lesson.steps.length >= 3); }
});

test('직접 만들기: 캡처는 c1.png 처럼 이름만 남고, 빈 단계는 빠지고, 힌트가 비면 기본 문구', () => {
  const d = { title: '<b>내 수업</b>', goal: '', steps: [{ goal: '1단계', img: PNG, hints: ['', ''], answer: { text: '', img: PNG } }, emptyStep()], challenges: [] };
  const { lesson, images } = buildLesson(d, 'my-abc123');
  assert.equal(lesson.title, 'b내 수업/b');
  assert.equal(lesson.steps.length, 1);
  assert.deepEqual(Object.keys(images), ['c1.png', 'c2.png']);
  assert.equal(lesson.steps[0].img, 'c1.png'); assert.equal(lesson.steps[0].answer.img, 'c2.png');
  assert.ok(lesson.steps[0].hints.every((h) => h.length > 0));
  assert.ok(lesson.code >= 500 && lesson.code < 1000 && lesson.code + PRESENCE_BASE > PRESENCE_BASE + 499, '교안 번호와 겹치지 않는 함께 보기 채널');
  assert.throws(() => buildLesson({ title: '', steps: [] }, 'my-abc123'), /비어 있는 칸/);
  assert.throws(() => buildLesson({ title: 'x', steps: [{ goal: 'a', img: 'javascript:alert(1)' }] }, 'my-abc123'), /PNG·JPG/);
});

test('수업 파일: 내려받은 파일을 다른 기기에서 열면 같은 수업, 이상한 파일은 거절', () => {
  const { lesson, images } = buildLesson(fromTemplate(TEMPLATES[0]), 'my-zz9900');
  lesson.steps[0].img = 'c1.png';
  const text = packLesson(lesson, { 'c1.png': PNG });
  const got = unpackLesson(text);
  assert.equal(got.lesson.title, lesson.title);
  assert.equal(got.lesson.code, codeFor('my-zz9900'));
  assert.equal(got.images['c1.png'], PNG);
  assert.throws(() => unpackLesson('{"format":"x"}'), /수업 파일이 아니에요/);
  assert.throws(() => unpackLesson(JSON.stringify({ format: 'guide-lesson-v1', lesson: { ...lesson, id: '../x' } })), /번호/);
  assert.throws(() => unpackLesson(JSON.stringify({ format: 'guide-lesson-v1', lesson, images: { 'c1.png': 'data:text/html;base64,AAAA' } })), /그림/);
});
