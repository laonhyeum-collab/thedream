import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../js/invent.js';

test('카드 뽑기: 장르·시스템·소재 한 장씩', () => {
  const c = I.draw(() => 0);
  assert.deepEqual(c, { g: 'game', s: 'grow', t: 'dino' });
  const z = I.draw(() => 0.9999);
  assert.deepEqual(z, { g: 'life', s: 'explore', t: 'animal' });
  assert.equal(I.formula(c), '게임 + 성장 + 공룡');
});
test('다시 뽑기는 같은 카드가 또 나오지 않아요', () => {
  const c = { g: 'game', s: 'grow', t: 'dino' };
  for (let i = 0; i < 20; i++) {
    const r = I.redraw(c, 's', () => i / 20);
    assert.notEqual(r.s, 'grow'); assert.equal(r.g, 'game'); assert.equal(r.t, 'dino');
  }
  assert.equal(I.redraw(c, 'x'), c);
});
test('기획서: 꺾쇠·길이 정리, 꼭 쓸 칸 3개', () => {
  const p = I.cleanPlan({ name: '<b>공룡</b> 박사 RPG 아주아주 긴 이름이에요 정말로', does: '퀴즈', one: '자라요' });
  assert.ok(!/[<>]/.test(p.name)); assert.ok(p.name.length <= 20);
  assert.equal(I.planDone(p), true);
  assert.equal(I.planDone({ name: 'a', does: '' , one: 'b' }), false);
});
test('프롬프트 초안: 카드 공식·특별 시스템·HTML 한 파일', () => {
  const d = I.promptDraft({ mode: 'card', cards: { g: 'quiz', s: 'grow', t: 'dino' }, sys: 'grow', plan: { name: '공룡 박사', does: '퀴즈를 풀어요', one: '자라요', s1: '퀴즈', s2: '레벨업' } });
  assert.match(d, /발명 공식: 퀴즈 \+ 성장 \+ 공룡/);
  assert.match(d, /특별 시스템: 성장/);
  assert.match(d, /시작 → 퀴즈 → 레벨업 → 끝/);
  assert.match(d, /HTML 한 파일/);
  const f = I.promptDraft({ mode: 'free', idea: '칭찬 모으기', plan: {} });
  assert.match(f, /내 아이디어: 칭찬 모으기/);
});
test('고치기 주문 틀', () => {
  const o = I.fixOrder({ what: '시작 버튼', got: '아무 일도 안 일어나', want: '문제가 나오기', error: 'x is not defined' });
  assert.match(o, /「시작 버튼」을\(를\) 눌렀더니/);
  assert.match(o, /오류가 나와: x is not defined/);
  assert.match(I.fixOrder(), /「___」/);
});
test('Gem 대답에서 코드만 골라요', () => {
  const t = '좋아요! 여기 코드예요.\n```html\n<!DOCTYPE html><html><body><h1>안녕</h1></body></html>\n```\n즐겁게 써 봐요';
  assert.equal(I.extractHtml(t), '<!DOCTYPE html><html><body><h1>안녕</h1></body></html>');
  assert.equal(I.extractHtml('설명\n<html><body>a</body></html>\n끝'), '<html><body>a</body></html>');
  assert.equal(I.looksLikeHtml('그냥 글이에요'), false);
  assert.equal(I.looksLikeHtml('<button>a</button>'), true);
});
test('미리보기: 막힌 칸 지킴이를 head 바로 뒤에, 같은 줄에', () => {
  const d = I.previewDoc('<!doctype html><html><head><title>a</title></head><body></body></html>');
  assert.match(d, /<head><script>\(function\(\)\{function mem/);
  assert.ok(!d.includes('\n'), '줄 수가 늘지 않아요');
  assert.ok(I.previewDoc('<p>a</p>').startsWith('<script>'));
});
test('막힌 칸은 같은 사이트 권한을 주지 않아요', () => {
  assert.ok(!I.SANDBOX.includes('allow-same-origin'));
  assert.ok(!I.SANDBOX.includes('allow-top-navigation'));
  assert.ok(!I.SANDBOX.includes('allow-popups'));
});
test('앱 정보는 작고, 이름·번호 같은 개인정보 칸이 없어요', () => {
  const m = JSON.parse(I.appMeta({ mode: 'card', cards: { g: 'quiz', s: 'grow', t: 'dino' }, sys: 'grow', plan: { one: '자라요' } }));
  assert.deepEqual(Object.keys(m).sort(), ['formula', 'one', 'sys', 'v']);
  assert.equal(I.CHEERS.length, 4);
});
test('내용 파일만 바꿔 끼우면 다른 수업이 돼요', async () => {
  const base = (await import('../content/maggok-56.js')).default;
  assert.equal(I.C.lesson, 'ai-maggok56');
  I.useContent({ lesson: 'test-class', topics: [{ id: 'sea', icon: '🌊', name: '바다' }], searchAsk: '{what} 찾아 줘' });
  assert.equal(I.C.lesson, 'test-class');
  assert.equal(I.draw(() => 0).t, 'sea');
  assert.equal(I.GENRES.length, base.genres.length, '안 바꾼 내용은 기본 그대로');
  assert.equal(I.searchAsk('우주 퀴즈'), '우주 퀴즈 찾아 줘');
  I.useContent(base);
  assert.equal(I.setName('../x'), ''); assert.equal(I.setName('my-class'), 'my-class');
});
test('내용 파일에 필요한 칸이 다 있어요', async () => {
  const c = (await import('../content/maggok-56.js')).default;
  for (const k of ['lesson', 'title', 'genres', 'systems', 'topics', 'examples', 'help', 'planFields', 'planNeed', 'promptAsk', 'searchAsk', 'fixTail', 'cheers']) assert.ok(c[k], k);
  assert.match(c.lesson, /^[a-z0-9-]{1,20}$/);
  for (const e of c.examples) { assert.ok(c.genres.some((g) => g.id === e.g)); assert.ok(c.systems.some((s) => s.id === e.s)); assert.ok(c.topics.some((t) => t.id === e.t)); }
  for (const k of c.planNeed) assert.ok(c.planFields.some((f) => f.k === k), k);
});
