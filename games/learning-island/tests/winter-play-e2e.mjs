// ❄ 겨울 시즌 2단계 놀이 브라우저 시험(웹 서버 없이 저장소 파일을 바로 읽어요)
//   node games/learning-island/tests/winter-play-e2e.mjs   (SHOT=폴더 로 화면 사진 저장)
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
const URL0 = 'http://localhost:8790/games/learning-island/winter-play.html?class=test&me=tester&play=';
const done = () => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.includes('.winter.done.')) || '[]')));
const stars = async () => Number(await page.textContent('#stars'));

// 🛷 썰매
await page.goto(URL0 + 'sled'); await page.waitForSelector('svg');
ok((await page.textContent('h1')).includes('썰매 레이스'), '썰매 화면 열림');
await page.click('button:has-text("출발!")');
for (let i = 0; i < 20; i++) { await page.keyboard.press(i % 2 ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(200); }
if (SHOT) await page.screenshot({ path: `${SHOT}/winter-sled.png` });
await page.waitForSelector('button:has-text("한 번 더")', { timeout: 30000 });
ok((await done()).includes('sled'), '썰매 완료 기록'); ok((await stars()) >= 2, '썰매 ★2');

// 🔥 마시멜로: 노릇할 때 꺼내기 2번
await page.goto(URL0 + 'marshmallow'); await page.waitForSelector('svg');
for (let k = 0; k < 2; k++) {
  const hold = page.locator('.wp-big'); const box = await hold.boundingBox();
  await page.mouse.move(box.x + 20, box.y + 20); await page.mouse.down(); await page.waitForTimeout(2400); await page.mouse.up();
  if (SHOT && k === 0) await page.screenshot({ path: `${SHOT}/winter-marshmallow.png` });
  await page.click('button:has-text("꺼내기")');
  await page.waitForTimeout(300);
}
await page.waitForSelector('button:has-text("한 번 더")', { timeout: 5000 });
ok((await done()).includes('marshmallow'), '마시멜로 노릇 2개 → 완료');

// 🌀 팽이: 초록 칸에서 치기(화면 값을 보고 누르기)
await page.goto(URL0 + 'top'); await page.waitForSelector('svg');
await page.click('button:has-text("돌리기 시작")');
let t0 = Date.now(), shot = false;
while (Date.now() - t0 < 26000) {
  if (await page.locator('button:has-text("한 번 더")').count()) break;
  const z = await page.evaluate(() => { const d = document.querySelectorAll('circle')[1]; const x = +d.getAttribute('cx') - 640, y = +d.getAttribute('cy') - 190; let a = Math.atan2(x, -y) / (2 * Math.PI); if (a < 0) a += 1; return a; });
  if (z > 0.78 && z < 0.9) { await page.keyboard.press('Space'); await page.waitForTimeout(260); }
  else await page.waitForTimeout(30);
  if (SHOT && !shot && Date.now() - t0 > 5000) { shot = true; await page.screenshot({ path: `${SHOT}/winter-top.png` }); }
}
ok((await done()).includes('top'), '팽이 20초 → 완료');

// ❄ 눈싸움: 나온 친구를 누르고 ❗엔 숨기
await page.goto(URL0 + 'snowball'); await page.waitForSelector('svg');
await page.click('button:has-text("시작!")');
t0 = Date.now(); shot = false;
while (Date.now() - t0 < 42000) {
  if (await page.locator('button:has-text("한 번 더")').count()) break;
  const up = await page.evaluate(() => [...document.querySelectorAll('.wp-pop')].map((g, i) => (g.style.transform === 'translateY(0px)' ? i : -1)).filter((i) => i >= 0));
  if (SHOT && !shot && up.length) { shot = true; await page.screenshot({ path: `${SHOT}/winter-snowball.png` }); }
  if (await page.locator('.wp-hide.warn').count()) await page.click('.wp-hide');
  for (const i of up) await page.keyboard.press(String(i + 1));
  await page.waitForTimeout(120);
}
ok((await done()).includes('snowball'), '눈싸움 8번 맞히기 → 완료');
ok((await stars()) === 8, `별은 처음 한 번씩만(지금 ${await stars()})`);
ok(!errors.length, '스크립트 오류 없음 ' + errors.join(' / '));
await b.close();
