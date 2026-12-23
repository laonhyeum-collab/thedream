// 🪄 교안 만들기: 저장소(Code.gs)와 템플릿
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadHub } from './fake-gas.mjs';
import { SAMPLE, answer } from './sample-lesson.mjs';

const META = { subject: 'entry', subjectName: '엔트리', course: '엔트리 캠프', grade: '3~4학년', n: 2, minutes: 40 };
const withKey = (ai) => { const s = loadHub('t1', ai); s.props.set('GEMINI_API_KEY', 'secret-key-1'); return s; };

test('선생님 열쇠 없이는 AI·넣기·지우기를 못 해요', () => {
  const s = withKey(() => { throw new Error('부르면 안 돼요'); });
  for (const action of ['lessonReady', 'lessonDraft', 'lessonSave', 'lessonRemove']) assert.match(s.call({ action, meta: META, topic: 'x', content: SAMPLE }).error, /열쇠/);
});
test('AI 열쇠가 없으면 알려 주고, 열쇠 글자는 어디에도 나가지 않아요', () => {
  const s = loadHub('t1');
  assert.equal(s.T({ action: 'lessonReady' }).ai, false);
  assert.match(s.T({ action: 'lessonDraft', meta: META, topic: 'x' }).error, /GEMINI_API_KEY/);
  const k = withKey(() => answer(SAMPLE));
  for (const a of ['lessonReady', 'hubState', 'lessonCards']) assert.ok(!JSON.stringify(k.T({ action: a })).includes('secret-key'));
  assert.ok(!/AIza[\w-]{20}/.test(readFileSync(new URL('../backend/Code.gs', import.meta.url), 'utf8')));
});
test('주요 내용이 AI에게 가고, 내용이 돌아와요', () => {
  let sent; const s = withKey((u, o) => { sent = [u, o]; return answer(SAMPLE); });
  const r = s.T({ action: 'lessonDraft', meta: META, topic: '반복하기 블록 배우기' });
  assert.equal(r.ok, true); assert.deepEqual(r.content, SAMPLE);
  assert.equal(sent[1].headers['x-goog-api-key'], 'secret-key-1'); assert.ok(!sent[0].includes('secret'));
  const b = JSON.parse(sent[1].payload), text = b.contents[0].parts[0].text;
  for (const w of ['반복하기 블록 배우기', '엔트리', '3~4학년', '2차시', '40분']) assert.ok(text.includes(w), w);
  assert.equal(b.generationConfig.responseMimeType, 'application/json');
  s.T({ action: 'lessonDraft', meta: META, topic: 'x', prev: SAMPLE, ask: '더 쉽게' });
  assert.match(JSON.parse(sent[1].payload).contents[0].parts[0].text, /고칠 것: 더 쉽게[\s\S]*멈추지 않는 고양이/);
  assert.match(s.T({ action: 'lessonDraft', meta: META, topic: ' ' }).error, /주요 내용/);
});
test('모델이 없어졌거나 바쁘면 다음 모델로 넘어가고, 다 안 되면 쉬운 말로 알려요', () => {
  const seen = []; const s = withKey((u) => { seen.push(u); return seen.length === 1 ? [404, {}] : seen.length === 2 ? [503, '<html>'] : answer(SAMPLE); });
  assert.equal(s.T({ action: 'lessonDraft', meta: META, topic: 'x' }).ok, true); assert.equal(new Set(seen).size, 3);
  assert.match(withKey(() => [429, {}]).T({ action: 'lessonDraft', meta: META, topic: 'x' }).error, /바빠요/);
  assert.match(withKey(() => [400, { error: { message: 'API key not valid' } }]).T({ action: 'lessonDraft', meta: META, topic: 'x' }).error, /열쇠를 확인/);
  assert.match(withKey(() => [200, { candidates: [{ content: { parts: [{ text: '{"title":"가' }] } }] }]).T({ action: 'lessonDraft', meta: META, topic: 'x' }).error, /한 번 더/);
});
test('넣기 → 목록 → 열기 → 고치기 → 지우기', () => {
  const s = withKey(() => answer(SAMPLE));
  const c = s.T({ action: 'lessonSave', meta: META, topic: '반복', content: SAMPLE }).card;
  assert.match(c.id, /^[a-z0-9]{8}$/);
  const l = s.call({ action: 'lessonCards' }); assert.equal(l.list.length, 1); assert.equal(l.list[0].title, SAMPLE.title); assert.ok(!('fileId' in l.list[0]));
  const g = s.call({ action: 'lessonGet', id: c.id }); assert.deepEqual(g.content, SAMPLE); assert.equal(g.meta.n, 2);
  s.T({ action: 'lessonSave', id: c.id, meta: META, topic: '반복', content: { ...SAMPLE, title: '새 제목' } });
  assert.equal(s.call({ action: 'lessonCards' }).list.length, 1); assert.equal(s.call({ action: 'lessonGet', id: c.id }).content.title, '새 제목');
  assert.equal(s.T({ action: 'lessonRemove', id: c.id }).ok, true); assert.equal(s.call({ action: 'lessonCards' }).list.length, 0);
  assert.match(s.call({ action: 'lessonGet', id: c.id }).error, /찾지 못했어요/);
  assert.match(s.T({ action: 'lessonSave', meta: META, content: { ...SAMPLE, title: ' ' } }).error, /제목/);
  assert.match(s.T({ action: 'lessonSave', meta: META, content: { ...SAMPLE, sub: 'ㄱ'.repeat(50000) } }).error, /길어요/);
});
