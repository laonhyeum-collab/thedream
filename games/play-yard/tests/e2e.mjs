// 에듀랜드 브라우저 시험: node games/play-yard/tests/e2e.mjs  (SHOT=폴더 로 화면 사진)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const SHOT = process.env.SHOT || '/tmp';
const ROOT = new URL('../', import.meta.url);
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png' };
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const b = await chromium.launch(); const errors = [];
for (const vp of [{ width: 1180, height: 820, name: 'tab' }, { width: 390, height: 844, name: 'phone' }]) {
  const c = await b.newContext({ viewport: vp });
  await c.route('http://yard.test/**', async (r) => {
    let p = new URL(r.request().url()).pathname.replace(/^\//, '') || 'index.html';
    try { await r.fulfill({ status: 200, contentType: TYPES[p.split('.').pop()] || 'text/plain', body: readFileSync(new URL(p, ROOT)) }); } catch { await r.fulfill({ status: 404, body: '' }); }
  });
  const s = await c.newPage(); s.on('pageerror', (e) => errors.push(e.message)); s.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await s.goto('http://yard.test/index.html');
  await s.waitForSelector('.card');
  if (vp.name === 'tab') {
    ok((await s.$$('.card')).length === 2 && (await s.$$('.band')).length === 3, '처음: 학년 3개 · 게임 2개');
    await s.screenshot({ path: `${SHOT}/yard-home.png` });
    // 버블팡: 정답만 눌러 10문제
    for (const band of [1, 2, 3]) {
      await s.click(`.band:nth-child(${band})`);
      await s.click('.card:nth-child(1)');
      await s.waitForSelector('.bub');
      if (band === 3) { await s.waitForTimeout(1200); await s.screenshot({ path: `${SHOT}/yard-bubble.png` }); }
      // 틀린 방울 하나 누르기
      await s.evaluate(() => { [...document.querySelectorAll('.bub')].find((x) => x.dataset.v !== window.__yard.ans).click(); });
      for (let i = 0; i < 10; i++) {
        await s.waitForFunction(() => !document.querySelector('.bub.pop'));
        await s.evaluate(() => { [...document.querySelectorAll('.bub:not(:disabled)')].find((x) => x.dataset.v === window.__yard.ans).click(); });
        await s.waitForTimeout(700);
      }
      await s.waitForSelector('#done:not([hidden])');
      ok(/★/.test(await s.textContent('#dStars')), `버블팡 ${band}단계 끝`);
      await s.click('#dNext');
    }
    // 로봇: 1-1 정답(오른쪽 3) → ★3, 2-1 벽 부딪힘
    await s.click('.band:nth-child(1)'); await s.click('.card:nth-child(2)');
    await s.click('.stage:nth-child(1)');
    for (let i = 0; i < 3; i++) await s.click('.palette .blk:nth-child(4)');
    await s.screenshot({ path: `${SHOT}/yard-robot.png` });
    await s.click('#runBtn');
    await s.waitForSelector('#done:not([hidden])', { timeout: 5000 });
    ok((await s.textContent('#dStars')) === '★★★', '로봇 1-1: 가장 짧은 길 ★3');
    await s.click('#dNext');
    ok(/2/.test(await s.textContent('#rStage')), '다음 판으로');
    await s.click('.palette .blk:nth-child(4)'); await s.click('#runBtn');   // 2판: 오른쪽은 나무
    await s.waitForFunction(() => /부딪/.test(document.querySelector('#say').textContent), null, { timeout: 4000 });
    ok(await s.locator('.program li.err').count() === 1, '벽에 부딪히면 그 블록이 빨갛게');
    await s.goto('http://yard.test/index.html'); await s.click('.band:nth-child(3)'); await s.click('.card:nth-child(2)'); await s.click('.stage:nth-child(1)');
    await s.screenshot({ path: `${SHOT}/yard-robot3.png` });
    ok(JSON.parse(await s.evaluate(() => localStorage.getItem('play-yard.v1'))).robot['1-0'] === 3, '기록은 기기에 저장');
  } else {
    await s.click('.card:nth-child(1)'); await s.waitForSelector('.bub'); await s.waitForTimeout(1000);
    await s.screenshot({ path: `${SHOT}/yard-phone-bubble.png` });
    await s.goto('http://yard.test/index.html'); await s.click('.card:nth-child(2)'); await s.click('.stage:nth-child(1)');
    await s.screenshot({ path: `${SHOT}/yard-phone-robot.png`, fullPage: true });
  }
  await c.close();
}
ok(!errors.length, '오류 없음 ' + errors.join(' | '));
await b.close();
