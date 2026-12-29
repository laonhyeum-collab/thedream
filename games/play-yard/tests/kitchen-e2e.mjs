// 냠냠 주문 키친 브라우저 시험: node games/play-yard/tests/kitchen-e2e.mjs  (SHOT=폴더 로 화면 사진)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const SHOT = (process.env.SHOT || '/tmp') + '/';
const ROOT = new URL('../../../', import.meta.url).pathname;
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', json: 'application/json', jpg: 'image/jpeg' };
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); const errors = [];
for (const vp of [{ width: 1180, height: 820, name: 'tab' }, { width: 390, height: 844, name: 'phone' }]) {
  const c = await b.newContext({ viewport: vp });
  await c.route('http://yard.test/**', async (r) => {
    let p = new URL(r.request().url()).pathname.replace(/^\//, '') || 'index.html'; if (p.startsWith('thumbs/')) p = 'site/' + p;
    try { await r.fulfill({ status: 200, contentType: TYPES[p.split('.').pop()] || 'text/plain', body: readFileSync(ROOT + p) }); } catch { await r.fulfill({ status: 404, body: '' }); }
  });
  const s = await c.newPage(); s.on('pageerror', (e) => errors.push(e.message)); s.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await s.goto('http://yard.test/games/play-yard/index.html');
  await s.click('#view'); await s.waitForSelector('#list .pk');
  await s.screenshot({ path: `${SHOT}${vp.name}-home.png` });
  await s.click('#list .pk[data-id=kitchen]');
  await s.waitForSelector('.kshop');
  await s.screenshot({ path: `${SHOT}${vp.name}-pick.png`, fullPage: true });
  await s.click('.stage-grid .stage >> nth=0');
  await s.waitForSelector('.kticket');
  ok(await s.$eval('.point .nm', (e) => e.textContent).catch(() => '') === '아래 빵', '튜토리얼: 아래 빵 가리킴');
  await s.screenshot({ path: `${SHOT}${vp.name}-tut1.png` });
  const ing = (n) => s.click(`.king:has(.nm:text-is("${n}"))`);
  await ing('아래 빵'); await ing('패티 🔥');
  ok(await s.$eval('.kslot.point', () => true).catch(() => false), '튜토리얼: 철판 가리킴');
  await s.screenshot({ path: `${SHOT}${vp.name}-tut2.png` });
  await s.waitForSelector('.kslot.cooked', { timeout: 8000 });
  await s.click('.kslot.cooked');
  await ing('위 빵');
  ok(await s.$eval('.kserve', (e) => e.classList.contains('point')), '튜토리얼: 내보내기 가리킴');
  await s.click('.kserve');
  ok(await s.evaluate(() => window.__yard.st.kitchen.tut === true && window.__kitchen.served === 1), '튜토리얼 끝: 1개 내보냄');
  // 틀리게 내기
  await s.waitForSelector('.kticket');
  await ing('위 빵'); await s.click('.kserve');
  ok(/번째|덜|많이/.test(await s.textContent('.ksay')), '틀리면 알려 줌: ' + await s.textContent('.ksay'));
  s.once('dialog', (d) => d.accept()); await s.click('text=🗑 접시 비우기');
  // 주문서대로 쌓기(굽는 건 바로 익힌 셈 치고 시간 앞당기기)
  const make = async () => {
    const st = await s.evaluate(() => window.__kitchen.cust[window.__kitchen.sel].o.stack);
    for (const id of st) {
      const cook = ['patty', 'bacon', 'egg'].includes(id);
      const name = await s.evaluate((id) => ({ bunB: '아래 빵', bunT: '위 빵', patty: '패티', bacon: '베이컨', egg: '달걀', cheese: '치즈', lettuce: '양상추', tomato: '토마토', onion: '양파', pickle: '피클', ketchup: '케첩', hot: '핫소스' })[id], id);
      await ing(name + (cook ? ' 🔥' : ''));
      if (cook) { await s.evaluate(() => { for (const g of window.__kitchen.grill) if (g) g.t = Math.max(g.t, 4300); }); await s.waitForSelector('.kslot.cooked'); await s.click('.kslot.cooked >> nth=0'); }
    }
    await s.click('.kserve');
  };
  for (let k = 0; k < 4; k++) { await s.waitForSelector('.kticket'); await make(); }
  ok(await s.evaluate(() => window.__kitchen.served === 5), '5개 내보냄');
  await s.screenshot({ path: `${SHOT}${vp.name}-play1.png` });
  // 탄 음식
  await ing('패티 🔥'); await s.evaluate(() => { for (const g of window.__kitchen.grill) if (g) g.t = 99999; }); await s.waitForSelector('.kslot.burnt'); await s.click('.kslot.burnt');
  ok(await s.evaluate(() => window.__kitchen.burnt === 1), '탄 패티 버림');
  await s.evaluate(() => { window.__kitchen.left = 0.2; });
  await s.waitForSelector('#done:not([hidden])');
  ok(/인분/.test(await s.textContent('#dText')), '끝: ' + await s.textContent('#dText'));
  await s.screenshot({ path: `${SHOT}${vp.name}-end.png` });
  await s.click('#dNext');
  await s.waitForSelector('.kticket');
  if (vp.name === 'tab') {
    // 조건 단계 화면
    await s.evaluate(() => { window.__yard.st.kitchen.code = { 0: 3, 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 2 }; });
    await s.click('#kplay .ar-btns button:text-is("그만하기")'); await s.click('.stage-grid .stage >> nth=8');
    await s.waitForSelector('.kticket .bubble');
    await make();
    await s.waitForTimeout(3000);
    await s.screenshot({ path: `${SHOT}${vp.name}-lv9.png` });
  } else {
    await s.waitForTimeout(2800);
    await s.screenshot({ path: `${SHOT}${vp.name}-lv2.png` });
  }
  // 수학 키친
  await s.click('#kplay .ar-btns button:text-is("그만하기")'); await s.click('.ktab >> nth=1'); await s.click('.kgo');
  await s.waitForSelector('.kticket');
  await s.evaluate(() => { const c = window.__kitchen.cust[0]; c.o.money = { price: 3000, paid: 5000, ans: 2000, opts: [3000, 2000, 1000] }; });
  await make();
  await s.waitForSelector('.kmoney');
  await s.click('.kmoney button:text-is("3,000원")');
  ok(/💵/.test(await s.textContent('.kmoney .mh')), '거스름돈 틀리면 힌트');
  await s.screenshot({ path: `${SHOT}${vp.name}-money.png` });
  await s.click('.kmoney button:text-is("2,000원")');
  ok(!(await s.$('.kmoney')), '거스름돈 맞음');
  await s.waitForTimeout(2600);
  await s.screenshot({ path: `${SHOT}${vp.name}-math.png` });
  // 수학: 수가 틀리면 그림 힌트
  const o = await s.evaluate(() => window.__kitchen.cust[window.__kitchen.sel].o);
  s.once('dialog', (d) => d.accept()); await s.click('text=🗑 접시 비우기');
  await ing('아래 빵'); await ing('위 빵'); await s.click('.kserve');
  console.log('  수학 틀림:', await s.textContent('.ksay'));
  await s.click('#kplay .ar-btns button:text-is("그만하기")'); await s.click('#back');
  ok((await s.textContent('#list .pk[data-id=kitchen] small')).startsWith('★'), '처음 카드 별: ' + await s.textContent('#list .pk[data-id=kitchen] small'));
  await c.close();
}
await b.close();
console.log(errors.length ? '오류: ' + errors.join('\n') : '오류 없음');
