import test from 'node:test';
import assert from 'node:assert/strict';
import { splitItems, same, markHave, findSample, sampleRecipe, fmtQty, SAMPLES } from '../js/logic.js';

test('재료 나누기·겹침 빼기', () => {
  assert.deepEqual(splitItems('계란, 밥\n김치, 계란 '), ['계란', '밥', '김치']);
});
test('이름 비교: 띄어쓰기·포함', () => {
  assert.ok(same('대파', '대 파')); assert.ok(same('참치', '참치 통조림')); assert.ok(!same('파', '양파'));
});
test('예시 레시피 찾기', () => {
  assert.equal(findSample('김치 볶음밥').title, '김치볶음밥');
  assert.equal(findSample('카레').title, '카레라이스');
  assert.equal(findSample('주먹밥').title, '참치마요 주먹밥');
  assert.equal(findSample('스테이크'), null);
});
test('분수 표시', () => {
  assert.equal(fmtQty(0.25), '1/4'); assert.equal(fmtQty(1.5), '1과 1/2'); assert.equal(fmtQty(2), '2'); assert.equal(fmtQty(0.75), '3/4');
});
test('인분 곱하기', () => {
  const r = sampleRecipe(findSample('김치볶음밥'), 2, []);
  assert.equal(r.ingredients.find((x) => x.name === '밥').amount, '2 공기');
  assert.equal(r.ingredients.find((x) => x.name === '김치').amount, '160g');
  assert.equal(r.ingredients.find((x) => x.name === '양파').amount, '1/2 개');
});
test('있어요/필요해요 · 빼기 · 넣어도 좋아요 · 안 쓰는 재료', () => {
  const have = ['밥', '김치', '햄', '우유', '두부'];
  const r = markHave(sampleRecipe(findSample('김치볶음밥'), 1, have), have);
  assert.ok(r.ingredients.find((x) => x.name === '밥').have);
  assert.ok(!r.ingredients.find((x) => x.name === '계란').have);
  assert.deepEqual(r.remove.map((x) => x.name), ['우유']);
  assert.equal(r.add[0].name, '햄');
  assert.deepEqual(r.unused, ['두부']);
  assert.equal(r.need, 3);
});
test('AI 레시피 바로잡기: AI가 틀리게 표시해도 내 재료 기준', () => {
  const r = markHave({ ingredients: [{ name: '계란', amount: '2개', have: false }, { name: '양파', amount: '1개', have: true }], sauces: [], remove: [{ name: '사과', reason: 'x' }], add: [{ name: '계란', reason: 'x' }, { name: '치즈', reason: 'y' }] }, ['계란']);
  assert.ok(r.ingredients[0].have); assert.ok(!r.ingredients[1].have);
  assert.equal(r.remove.length, 0); assert.deepEqual(r.add.map((x) => x.name), ['치즈']);
});
test('추천 레시피 40개 모두 순서·재료가 있어요', () => {
  assert.equal(SAMPLES.length, 40);
  assert.equal(new Set(SAMPLES.map((s) => s.title)).size, 40);
  for (const s of SAMPLES) assert.ok(['lunch', 'toast', 'snack', 'meal'].includes(s.cat), s.title);
  for (const s of SAMPLES) { assert.ok(s.steps.length >= 3, s.title); assert.ok(s.ingredients.length >= 1, s.title); }
});
test('도시락·간식 별명으로 찾기', () => {
  assert.equal(findSample('김밥').title, '꼬마 김밥');
  assert.equal(findSample('쏘야').title, '소시지 야채볶음');
  assert.equal(findSample('팬케이크').title, '바나나 팬케이크');
  assert.equal(findSample('삼각김밥').title, '참치마요 주먹밥');
});
test('추천 재료를 이미 가지고 있으면 「더 넣으면 좋아요」에 남아요', () => {
  const have = ['밥', '오이'];
  const r = markHave(sampleRecipe(findSample('김밥'), 1, have), have);
  assert.ok(r.add.some((a) => a.name === '오이')); assert.deepEqual(r.unused, []);
});
test('새 추천 레시피 별명으로 찾기', () => {
  assert.equal(findSample('오뎅볶음').title, '어묵볶음');
  assert.equal(findSample('김치찌개').title, '참치 김치찌개');
  assert.equal(findSample('햄버거').title, '미니 햄버거');
  assert.equal(findSample('짜장').title, '짜장밥');
});
test('비슷한 재료는 같은 재료로 보고 레시피를 내 재료로 바꿔요', () => {
  const have = ['모닝빵', '슬라이스햄', '치즈', '토마토', '달걀후라이', '로메인'];
  const r = markHave(sampleRecipe(findSample('햄치즈 토스트'), 1, have), have);
  const names = r.ingredients.map((x) => `${x.have ? 'O' : 'X'}${x.name}`);
  assert.deepEqual(names, ['O모닝빵', 'O슬라이스햄', 'O슬라이스 치즈', 'O달걀후라이', 'X양배추']);
  assert.equal(r.ingredients[0].was, '식빵');
  assert.ok(r.steps.some((s) => s.text.includes('모닝빵')) && !r.steps.some((s) => s.text.includes('식빵')));
  assert.ok(r.add.some((a) => a.name === '토마토'));
  assert.ok(r.add.some((a) => a.name === '로메인')); assert.deepEqual(r.unused, []);
});
test('파·양파는 다른 재료', () => { assert.ok(!same('파', '양파')); assert.ok(same('쪽파', '대파')); });
