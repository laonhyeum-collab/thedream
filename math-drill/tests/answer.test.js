// 화면에서 푸는 문제: 고른 문제가 가벼운지, 정답은 맞고 다른 답은 틀리는지
const { test } = require('node:test'); const assert = require('node:assert/strict');
const GEN = require('../js/generators.js'), U = require('../js/units.js'); const UNITS = U.UNITS || U;
test('모든 단원에서 가벼운 문제 다섯 개가 나오고, 정답은 맞고 다른 답은 틀려요', async () => {
  const { lightSet, isLight } = await import('../js/light.mjs'), { judgeAnswer, rightOf, textOf } = await import('../js/answer.mjs'); let n = 0;
  for (const u of UNITS) for (let s = 1; s <= 12; s++) {
    const set = lightSet(GEN, u.id, 5, s * 7919); assert.equal(set.length, 5, u.id); assert.equal(new Set(set.map((p) => textOf(p.q) + p.svg)).size, 5, u.id);
    for (const p of set) {
      n++; const a = p.a, right = rightOf(a); assert.ok(isLight(p)); assert.ok(judgeAnswer(a, right).ok, `${u.id} ${p.ans}`);
      if (a.kind === 'pick') { assert.equal(new Set(a.opts.map(textOf)).size, a.opts.length); a.opts.forEach((_, i) => assert.equal(judgeAnswer(a, i).ok, i === a.right)); }
      else if (a.kind === 'multi') { assert.ok(!judgeAnswer(a, a.opts).ok || a.opts.length === a.right.length); assert.ok(!judgeAnswer(a, []).ok); }
      else if (a.kind === 'list') assert.ok(!judgeAnswer(a, `${right}, 999`).ok);
      else a.blanks.forEach((b, i) => { const g = right.map((x) => ({ ...x })), k = b.d === undefined ? 'v' : 'n'; g[i][k] = String(Number(g[i][k].replace('−', '-')) + 1).replace('-', '−'); assert.ok(!judgeAnswer(a, g).ok, `${u.id} ${p.ans}`); });
    }
  }
  console.log('확인한 문제', n);
});
test('분수: 약분을 덜 했으면 알려 주고, 약분하라고 하지 않은 문제는 그대로 맞아요', async () => {
  const { answerOf, judgeAnswer } = await import('../js/answer.mjs'), h = (n, d) => `<span class="fr"><span class="nu">${n}</span><span class="de">${d}</span></span>`;
  const a = answerOf({ q: '', ans: h(1, 2), chk: { t: 'num' } }), r = judgeAnswer(a, [{ n: '2', d: '4' }]); assert.equal(r.ok, false); assert.match(r.note, /약분/);
  assert.ok(judgeAnswer(answerOf({ q: '', ans: h(2, 8), chk: { t: 'num', unreduced: true } }), [{ n: '1', d: '4' }]).ok); assert.ok(!judgeAnswer(a, [{ n: '1', d: '0' }]).ok);
});
