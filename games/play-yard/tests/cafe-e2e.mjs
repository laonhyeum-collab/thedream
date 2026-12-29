// 냠냠 주문 키친 ☕ 카페 가게 브라우저 시험: node games/play-yard/tests/cafe-e2e.mjs  (SHOT=폴더 로 화면 사진)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || '/tmp') + '/';
const ROOT = new URL('../../../', import.meta.url).pathname;
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', json: 'application/json', jpg: 'image/jpeg' };
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const NAME = { cup: '컵', shot: '커피 샷', foam: '스팀 우유', pearl: '펄', water: '물', milk: '우유', ice: '얼음', choco: '초코 시럽', berry: '딸기 시럽', lemon: '레몬즙', soda: '탄산수', cream: '휘핑크림', lid: '뚜껑' };
const COOK = ['shot', 'foam', 'pearl'];
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); const errors = [];
for (const vp of [{ width: 1180, height: 820, name: 'tab' }, { width: 390, height: 844, name: 'phone' }]) {
  const c = await b.newContext({ viewport: vp });
  await c.route('http://yard.test/**', async (r) => {
    let p = new URL(r.request().url()).pathname.replace(/^\//, '') || 'index.html'; if (p.startsWith('thumbs/')) p = 'site/' + p;
    try { await r.fulfill({ status: 200, contentType: TYPES[p.split('.').pop()] || 'text/plain', body: readFileSync(ROOT + p) }); } catch { await r.fulfill({ status: 404, body: '' }); }
  });
  const s = await c.newPage(); s.on('pageerror', (e) => errors.push(e.message)); s.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await s.goto('http://yard.test/games/play-yard/index.html');
  await s.click('#view'); await s.click('#list .pk[data-id=kitchen]');
  await s.click('.kshop:has-text("카페")');
  ok(await s.evaluate(() => window.__yard.st.kitchen.shop === 'cafe'), '카페 고름');
  await s.screenshot({ path: `${SHOT}${vp.name}-cafe-pick.png`, fullPage: true });
  await s.click('.stage-grid .stage >> nth=0');
  await s.waitForSelector('.kticket');
  ok(await s.$eval('.point .nm', (e) => e.textContent) === '컵', '튜토리얼: 컵 가리킴');
  const ing = (id) => s.click(`.king:has(.nm:text-is("${NAME[id] + (COOK.includes(id) ? ' ⚙️' : '')}"))`);
  await ing('lid');
  ok(await s.evaluate(() => window.__kitchen.plate.length === 0), '컵 없이 뚜껑은 안 담김');
  await ing('cup'); await ing('shot');
  await s.screenshot({ path: `${SHOT}${vp.name}-cafe-tut.png` });
  await s.waitForSelector('.kslot.cooked', { timeout: 8000 }); await s.click('.kslot.cooked');
  await ing('lid'); await s.click('.kserve');
  ok(await s.evaluate(() => window.__yard.st.kitchen.cafe.tut === true && window.__kitchen.served === 1), '카페 튜토리얼 끝');
  const make = async () => {
    await s.evaluate(() => { for (const c of window.__kitchen.cust) c.left = c.total; });   // 느린 컴퓨터에서도 손님이 시험 중에 돌아가지 않게
    const st = await s.evaluate(() => window.__kitchen.cust[window.__kitchen.sel].o.stack);
    for (const id of st) {
      await ing(id);
      if (COOK.includes(id)) { await s.evaluate(() => { for (const g of window.__kitchen.grill) if (g) Object.defineProperty(g, 't', { get: () => 4700, set() {} }); /* 다 된 채로 멈춰 두기 */ }); await s.waitForSelector('.kslot.cooked'); await s.click('.kslot.cooked >> nth=0'); }
    }
    await s.screenshot({ path: `${SHOT}${vp.name}-cafe-cup.png` });
    await s.click('.kserve');
  };
  for (let k = 0; k < 3; k++) { await s.waitForSelector('.kticket'); await make(); }
  ok(await s.evaluate(() => window.__kitchen.served === 4), '4잔 내보냄 ' + await s.evaluate(() => { const k = window.__kitchen; return `판 ${k.served} 돌아감 ${k.lost} 틀림 ${k.wrong}`; }));
  await s.waitForTimeout(2600);
  await s.screenshot({ path: `${SHOT}${vp.name}-cafe-play.png` });
  await s.evaluate(() => { window.__kitchen.left = 0.2; });
  await s.waitForSelector('#done:not([hidden])');
  ok(/음료 4잔/.test(await s.textContent('#dText')), '끝: ' + await s.textContent('#dText'));
  await s.click('#dNext'); await s.waitForSelector('.kticket');
  await s.evaluate(() => { window.__yard.st.kitchen.cafe.code = { 0: 3, 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 2 }; });
  await s.click('#kplay .ar-btns button:text-is("그만하기")'); await s.click('.stage-grid .stage >> nth=8');
  await s.waitForSelector('.kticket .bubble'); await make();
  await s.waitForTimeout(2600);
  await s.screenshot({ path: `${SHOT}${vp.name}-cafe-lv9.png` });
  await s.click('#kplay .ar-btns button:text-is("그만하기")'); await s.click('.ktab >> nth=1'); await s.click('.kgo');
  await s.waitForSelector('.kticket'); await s.evaluate(() => { window.__kitchen.cust[0].o.money = null; });
  await make(); await s.waitForTimeout(2600);
  await s.screenshot({ path: `${SHOT}${vp.name}-cafe-math.png` });
  await c.close();
}
await b.close();
console.log(errors.length ? '오류: ' + errors.join('\n') : '오류 없음');
