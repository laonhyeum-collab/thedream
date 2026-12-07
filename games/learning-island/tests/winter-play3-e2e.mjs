// ❄ 겨울 시즌 3단계 놀이 브라우저 시험(웹 서버 없이 저장소 파일을 바로 읽어요)
//   node games/learning-island/tests/winter-play3-e2e.mjs   (SHOT=폴더 로 화면 사진 저장)
//   댄스는 30초 판을 기다려서 길면 1분쯤 걸려요
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const SHOT = process.env.SHOT || '';
const ROOT = new URL('../../../', import.meta.url);
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png' };
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 1100, height: 900 } });
await c.route('http://localhost:8790/**', async (r) => {
  let p = decodeURIComponent(new URL(r.request().url()).pathname).replace(/^\//, '');
  if (p.endsWith('/') || !p) p += 'index.html';
  const f = new URL(p, ROOT);
  if (!existsSync(f)) return r.fulfill({ status: 404, body: '' });
  r.fulfill({ status: 200, contentType: TYPES[p.split('.').pop()] || 'application/octet-stream', body: readFileSync(f) });
});
await c.route(/fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
const errors = [];
const page = await c.newPage();
page.on('pageerror', (e) => errors.push(e.message));
const URL0 = 'http://localhost:8790/games/learning-island/winter-play.html?class=test&me=tester&nick=눈꽃&play=';
const done = () => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.includes('.winter.done.')) || '[]')));
const stars = async () => Number(await page.textContent('#stars'));
const finished = () => page.waitForSelector('button:has-text("한 번 더")', { timeout: 60000 });

// 🎪 축제 무대: 고르기
await page.goto(URL0 + 'stage'); await page.waitForSelector('.wp-menu');
ok((await page.textContent('h1')).includes('축제 무대'), '축제 무대 화면 열림');
ok(await page.locator('.wp-menu button').count() === 3, '댄스·불꽃놀이·랜덤뽑기 세 가지');
await page.click('button:has-text("불꽃놀이")'); await page.waitForSelector('.wp-grid');
ok(page.url().includes('play=firework') && page.url().includes('class=test'), '불꽃놀이로 (반 코드 그대로)');

// 🎆 불꽃놀이: 하트 모양 점 찍기 → 3·2·1
const heart = [14, 15, 19, 20, 25, 28, 31, 34, 37, 46, 50, 57, 61, 64, 68, 75, 78, 81, 82, 90, 91, 92, 101];
ok(await page.locator('button:has-text("하늘에 올리기")').isDisabled(), '점이 모자라면 못 쏴요');
for (const [j, i] of heart.entries()) { if (j === 12) await page.click('.wp-sw >> nth=1'); await page.click(`.wp-cell >> nth=${i}`); }
if (SHOT) await page.screenshot({ path: `${SHOT}/winter-firework-draw.png` });
await page.click('button:has-text("하늘에 올리기")');
await page.waitForFunction(() => document.querySelectorAll('svg circle').length > 60, null, { timeout: 15000 });
await page.waitForTimeout(900);
if (SHOT) await page.screenshot({ path: `${SHOT}/winter-firework.png` });
await finished();
ok((await done()).includes('firework'), '불꽃놀이 완료');

// 🎁 선물 집
await page.goto(URL0 + 'gift'); await page.waitForSelector('#giftTxt');
await page.fill('#giftTxt', 'a'); await page.click('button:has-text("선물 상자 받기")');
ok(await page.locator('#giftTxt').count() === 1, '한 글자는 안 돼요');
await page.fill('#giftTxt', '줄넘기 100번 넘었어요');
await page.click('button:has-text("선물 상자 받기")');
await page.click('.wp-box', { force: true });
await finished();
if (SHOT) await page.screenshot({ path: `${SHOT}/winter-gift.png` });
ok((await page.textContent('#say')).includes('털모자'), '별이 적으면 털모자 선물');
ok((await page.textContent('.wp-wall')).includes('줄넘기 100번'), '우리 반 선물 벽에 걸림');
ok((await done()).includes('gift'), '선물 집 완료');

// ❓ 겨울 퀴즈: 정답을 알고 누르기(문제 은행 정답)
await page.goto(URL0 + 'quiz'); await page.waitForSelector('.wp-quiz .card');
if (SHOT) await page.screenshot({ path: `${SHOT}/winter-quiz.png` });
for (let k = 0; k < 5; k++) {
  if (await page.locator('button:has-text("한 번 더")').count()) break;
  await page.waitForSelector('.wp-quiz .card:not(.is-ok):not(.is-no)', { timeout: 5000 });
  const t = await page.locator('.wp-quiz .card .ch button, .wp-quiz .card input').first();
  if (await page.locator('.wp-quiz input').count()) { await page.fill('.wp-quiz input', '모름'); await page.click('.wp-quiz button[type=submit]'); }
  else await t.click();
  await page.waitForTimeout(2300);
}
await finished();
ok(/맞혔어요/.test(await page.textContent('#say')), '퀴즈 5문제 끝');

// 💃 댄스: 화살표를 박자에 맞게(페이지 안에서 같은 계산으로 시간 맞춰 누르기)
await page.goto(URL0 + 'dance'); await page.waitForSelector('.wp-arrow');
await page.evaluate(async () => {
  const W = await import('../entry-playground/js/winter.js');
  let r = W.danceRound(Date.now()); if (Date.now() > r.play - 1500) r = W.danceRound(r.end);
  for (const s of W.danceSteps(r.no)) setTimeout(() => dispatchEvent(new KeyboardEvent('keydown', { key: W.ARROW_KEYS[s.a] })), r.play + s.t - Date.now() + 20);
  window.__danceAt = r.play;
});
const wait = await page.evaluate(() => window.__danceAt - Date.now());
await page.waitForTimeout(Math.max(0, wait) + 5000);
if (SHOT) await page.screenshot({ path: `${SHOT}/winter-dance.png` });
await finished();
ok((await done()).includes('dance'), '댄스 파티 완료: ' + await page.textContent('#say'));
ok((await stars()) >= 6, `별(지금 ${await stars()})`);
ok(!errors.length, '스크립트 오류 없음 ' + errors.join(' / '));
await b.close();
