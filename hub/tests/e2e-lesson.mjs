// 화면 시험: 교안 만들기 전체 흐름(가짜 저장소·가짜 AI). 쓰는 법: 저장소 맨 위에서 python3 -m http.server 8790 → node hub/tests/e2e-lesson.mjs [그림 폴더]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { loadHub } from './fake-gas.mjs';
import { SAMPLE, answer } from './sample-lesson.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:8790', OUT = process.argv[2];
let ai = () => answer(SAMPLE);
const hub = loadHub('t1', (...a) => ai(...a));
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1366, height: 860 } });
const errs = [];
ctx.on('page', (p) => { p.on('pageerror', (e) => errs.push(e.message)); });
await ctx.route('https://script.google.com/**', (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(hub.call(JSON.parse(r.request().postData()))) }));
await ctx.route('https://fonts.g*/**', (r) => r.abort());
const p = await ctx.newPage(), ok = (t) => console.log('✔', t);
const shot = (n, pg = p) => OUT && pg.screenshot({ path: `${OUT}/${n}.png` });

await p.goto(BASE + '/lessons/make/');
await p.fill('#tkey', 'no'); await p.click('#enter'); await p.waitForFunction(() => /열쇠가 맞지/.test(document.querySelector('#gateSay').textContent)); ok('틀린 열쇠');
await p.fill('#tkey', 't1'); await p.click('#enter'); await p.waitForSelector('#write:not([hidden])');
assert.ok(await p.isVisible('#noAi')); assert.ok(await p.isDisabled('#make')); ok('AI 열쇠가 없으면 알려 줘요');
hub.props.set('GEMINI_API_KEY', 'k'); await p.reload(); await p.waitForSelector('#write:not([hidden])'); assert.ok(!await p.isVisible('#noAi'));
await p.click('#make'); assert.match(await p.textContent('#makeSay'), /학년/);
await p.fill('#grade', '3~4학년'); await p.click('#make'); assert.match(await p.textContent('#makeSay'), /주요 내용/);
await p.fill('#topic', '반복하기 블록 배우기'); await shot('1-write');
ai = () => [429, {}]; await p.click('#make'); await p.waitForFunction(() => /바빠요/.test(document.querySelector('#makeSay').textContent)); ok('AI가 바쁘면 알려 줘요');
ai = () => answer(SAMPLE); await p.click('#make'); await p.waitForSelector('#review:not([hidden])');
const v = p.frameLocator('#view'); await v.locator('.au-cover h1').waitFor(); assert.equal(await v.locator('.au-cover h1').textContent(), SAMPLE.title); await p.waitForTimeout(600); await shot('2-review');
await p.fill('[data-p=title]', '끝없이 걷는 고양이'); await v.locator('h1', { hasText: '끝없이 걷는 고양이' }).waitFor(); ok('고치면 미리보기가 바로 바뀌어요');
await p.click('#tabs [data-id=act2]'); await v.locator('h2', { hasText: '계속 걷게' }).waitFor(); await p.waitForTimeout(300); await shot('3-act');
await p.fill('[data-p="acts.1.steps"]', '하나\n둘\n'); await v.locator('.check li', { hasText: '둘' }).waitFor(); assert.equal(await v.locator('.check li').count(), 2);
await p.click('#cut'); assert.equal(await p.locator('#tabs button').count(), 7); await p.click('#undo'); assert.equal(await p.locator('#tabs button').count(), 8); ok('활동 빼기 · 되돌리기');
await p.click('#tabs [data-id=quiz]'); await p.check('[data-a="0"][value="1"]');
await p.reload(); await p.click('#resume'); await p.waitForSelector('#review:not([hidden])'); assert.equal(await p.inputValue('[data-p=title]'), '끝없이 걷는 고양이'); ok('새로고침해도 초안이 남아요');
ai = (u, o) => { assert.match(o.payload, /더 쉽게/); return answer({ ...SAMPLE, title: '쉬운 고양이' }); };
await p.fill('#ask', '더 쉽게'); await p.press('#ask', 'Enter'); await v.locator('h1', { hasText: '쉬운 고양이' }).waitFor(); ok('AI에게 고쳐 달라고 하기');
await p.click('#undo'); await v.locator('h1', { hasText: '끝없이 걷는 고양이' }).waitFor();
await p.click('#put'); await p.waitForSelector('#done:not([hidden])'); ok('넣기');
await p.click('#doneOpen'); await p.waitForSelector('.au-cover'); assert.equal(await p.textContent('.au-cover h1'), '끝없이 걷는 고양이');
for (let i = 1; i <= 8; i++) {
  const over = await p.evaluate(() => { const g = document.querySelector('.pg'), s = document.querySelector('#stage').getBoundingClientRect(); return [...g.querySelectorAll('.card,.check li,.tip,.opt,.au-side p,h1,h2')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > s.bottom + 1 || r.right > s.right + 1; }).length; });
  assert.equal(over, 0, i + '쪽이 넘쳐요'); await p.waitForTimeout(400); await shot('p' + i); if (i < 8) { await p.click('#next'); assert.ok(p.url().includes('id=')); }
}
await p.click('#prev'); await p.click('.opt[data-o="1"]'); assert.ok(await p.isVisible('.why')); assert.match(await p.textContent('.opt.right'), /튕|그림/); ok('쪽 8개 · 넘침 없음 · 확인 문제');
await p.goto(BASE + '/lessons/'); await p.waitForSelector('a[href^="auto.html?id="]'); assert.match(await p.textContent('#list'), /끝없이 걷는 고양이/); assert.match(await p.textContent('#list'), /다 같이 첫 게임/); ok('수업 목록에 보여요');
await p.goto(BASE + '/lessons/make/'); await p.click('[data-do=edit]'); await p.fill('[data-p=title]', '두 번째 제목'); await p.click('#put'); await p.waitForSelector('#done:not([hidden])'); assert.equal(hub.call({ action: 'lessonCards' }).list.length, 1);
await p.click('#nextN'); assert.equal(await p.inputValue('#n'), '2'); ok('다시 고치기 · 다음 차시');
p.on('dialog', (d) => d.accept()); await p.waitForSelector('[data-do=del]'); await p.click('[data-do=del]'); await p.waitForFunction(() => /아직 넣은/.test(document.querySelector('#mine').textContent)); ok('지우기');
await p.setViewportSize({ width: 390, height: 844 }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '휴대폰 가로 넘침'); await shot('m');
assert.deepEqual(errs, []); ok('오류 없음'); await b.close();
