// 브라우저 시험: 저장소 루트에서 python3 -m http.server 8790 후 node games/learning-island/tests/e2e.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8790/games/learning-island/';
const SHOT = process.env.SHOT || '/tmp';
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const b = await chromium.launch();
const errors = [];
async function page(vp, cls, id) {
  const ctx = await b.newContext({ viewport: vp });
  await ctx.addInitScript(([c, i]) => { localStorage.setItem('entry-playground.config', JSON.stringify({ endpoint: '', classCode: c })); localStorage.setItem('entry-playground.auth', JSON.stringify({ loginId: i, token: 't', classCode: c })); }, [cls, id]);
  await ctx.route(/script\.google(usercontent)?\.com/, (r) => r.abort());   // 실제 반 저장소에는 절대 보내지 않아요
  const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return p;
}
// 정답을 알고 누르기(맞히기) — 문제는 window.__race.qs 순서
async function answerAll(p, wrongAt = []) {
  for (let i = 0; i < 10; i++) {
    await p.waitForSelector('#cardBox .card:not(.is-ok):not(.is-no)', { timeout: 8000 });
    const q = await p.evaluate((n) => window.__race.qs[n], i);
    const bad = wrongAt.includes(i);
    if (q.type === 'choice') await p.locator('#cardBox .c').nth(bad ? (q.answer + 1) % q.options.length : q.answer).click();
    else if (q.type === 'blank') { await p.fill('#cardBox input', bad ? '모름' : q.answer[0]); await p.click('#cardBox button[type=submit]'); }
    await p.waitForTimeout(i === 9 ? 100 : 2300);
  }
}
{
  const p = await page({ width: 1280, height: 800 }, 'A-1', '03');
  await p.goto(BASE + 'race.html');
  await p.waitForSelector('#introGo:not([disabled])');
  ok(await p.evaluate(() => window.__race.qs.length) === 10, '문제 10개(활동지 3묶음에서)');
  await p.click('#introGo');
  await p.waitForSelector('#cardBox .card', { timeout: 6000 });
  await p.waitForTimeout(1200);
  await p.screenshot({ path: SHOT + '/island-race.png' });
  await answerAll(p, [3, 7]);
  await p.waitForSelector('#result .result', { timeout: 8000 });
  await p.waitForTimeout(1200);
  const txt = await p.textContent('#result');
  ok(/10문제 중 8개 정답/.test(txt), '결과: 10문제 중 8개');
  ok(/받은 별 ★ \+10/.test(txt), '별: 맞힌 8 + 완주 2');
  ok(/다시 볼 문제: 4번 · 8번/.test(txt), '틀린 문제 번호');
  await p.click('text=🔁 틀린 문제'); ok(await p.locator('.rv').count() === 2, '틀린 문제 다시 보기 2개');
  await p.screenshot({ path: SHOT + '/island-result.png' });
  const keys = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('island.')));
  ok(keys.length && keys.every((k) => k.startsWith('island.A-1.')), '새 저장 키는 모두 반 코드로 시작: ' + keys.join(', '));
  await p.click('text=톡! 깨 보기'); ok(await p.locator('.slip').count() === 1, '포춘쿠키 깨기');
}
{ // 다른 반: A-1 기록이 안 보여요(같은 기기여도)
  const p = await page({ width: 390, height: 844 }, 'B-2', '03');
  await p.goto(BASE + 'race.html');
  await p.waitForSelector('#introGo:not([disabled])');
  ok(/모은 별 0/.test(await p.textContent('#who')), '다른 반(B-2)은 별 0부터 — 반별로 따로');
  await p.click('#introGo'); await p.waitForSelector('#cardBox .card', { timeout: 6000 }); await p.waitForTimeout(1000);
  await p.screenshot({ path: SHOT + '/island-race-phone.png' });
  const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 390, '휴대폰 가로 넘침 없음');
}
{ // 보물 탐험: 상자 6개 열기(1번 상자는 한 번 틀리고 다시)
  const p = await page({ width: 1280, height: 800 }, 'A-1', '05');
  await p.goto(BASE + 'treasure.html');
  await p.waitForSelector('#introGo:not([disabled])'); await p.click('#introGo');
  await p.waitForTimeout(600);
  await p.screenshot({ path: SHOT + '/island-treasure.png' });
  for (let i = 0; i < 6; i++) {
    for (let k = 0; k < 2; k++) {
      await p.click('#next');
      await p.waitForSelector('#cardBox .card:not(.is-ok):not(.is-no)', { timeout: 8000 });
      const q = await p.evaluate((n) => window.__treasure.chests[n].q, i);
      const bad = i === 0 && k === 0;
      if (q.type === 'choice') await p.locator('#cardBox .c').nth(bad ? (q.answer + 1) % q.options.length : q.answer).click();
      else { await p.fill('#cardBox input', bad ? '모름' : q.answer[0]); await p.click('#cardBox button[type=submit]'); }
      if (i === 5 && !bad) await p.waitForTimeout(1300);
      await p.waitForSelector('#cardBox', { state: 'hidden', timeout: 6000 });
      if (!bad) break;
    }
  }
  await p.waitForTimeout(800);
  await p.screenshot({ path: SHOT + '/island-treasure-done.png' });
  await p.waitForSelector('#result .result', { timeout: 8000 });
  const txt = await p.textContent('#result');
  ok(/6문제 중 5개 정답/.test(txt), '보물 탐험: 한 번에 연 상자 5개');
  ok(/받은 별 ★ \+7/.test(txt), '보물 탐험 별 5+2');
}
ok(!errors.length, '페이지 오류 없음 ' + errors.join(' | '));
await b.close();
