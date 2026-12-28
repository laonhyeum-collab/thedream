// 선생님 앱 화면 시험: 가짜 저장소로 특강 묶음 만들기 → 계정 만들기 → 아이 로그인 → 제출함
// 실행: 저장소 맨 위에서 python3 -m http.server 8765 를 켜고 node hub/tests/e2e-teacher.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { loadHub } from './fake-gas.mjs';

const BASE = process.env.BASE || 'http://localhost:8765/';
const HUB = 'https://script.google.com/macros/s/TESTHUB/exec';
const SHOT = process.env.SHOT || '';
const hub = loadHub('t1');
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
page.on('pageerror', (e) => console.log('pageerror', e.message));
page.on('dialog', (d) => d.accept(d.type() === 'prompt' ? d.defaultValue() : undefined));
await page.context().route(/^https:\/\/script\.google\.com\//, (r) => {
  const out = hub.call(JSON.parse(r.request().postData() || '{}'));
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
});
await page.goto(BASE + 'hub/teacher/?hub=' + encodeURIComponent(HUB));
await page.fill('#tkey', 'nope'); await page.click('#enter');
await page.waitForSelector('#gateSay.bad'); ok(/열쇠/.test(await page.textContent('#gateSay')), '틀린 열쇠는 못 들어가요');
await page.fill('#tkey', 't1'); await page.click('#enter');
await page.waitForSelector('#tabs:not([hidden])'); ok(true, '선생님 열쇠로 들어가요');

await page.click('[data-tab=special]');
await page.click('.preset button');
await page.waitForSelector('.preset .tag');
ok((await page.$$('#specials .cls')).length === 3, '마곡초 겨울방학 특강 반 3개가 한꺼번에 생겨요');
if (SHOT) await page.screenshot({ path: SHOT + '/teacher-special.png', fullPage: true });

await page.locator('#specials .cls').nth(2).locator('[data-a=link]').click();
ok(/hub\/voyage\/\?class=/.test(await page.inputValue('#linkList input >> nth=0')), '특강 반 링크 맨 위는 아이 마을이에요');
const url = await page.inputValue('#linkList input >> nth=1');
ok(/games\/app-invent\/\?class=[a-z0-9]{8}/.test(url), '5~6학년 반 링크에 반 코드가 붙어요');
ok(!!(await page.$('#linkList svg')), 'QR 이 보여요');
if (SHOT) await page.screenshot({ path: SHOT + '/teacher-qr.png' });
await page.click('#linkClose');

await page.locator('#specials .cls').nth(2).locator('[data-a=acc]').click();
await page.fill('#makePrefix', 'mg'); await page.fill('#makePin', '2027'); await page.fill('#makeCount', '3'); await page.click('#makeForm .btn.main');
await page.waitForSelector('#accTable tbody tr:nth-child(3)');
ok((await page.textContent('#accSay')).includes('3개 만들었어요'), '계정 3개를 만들어요');
ok((await page.$$eval('#accTable .pin', (els) => els.map((e) => e.textContent.trim()))).every((x) => x === '2027'), '비밀번호를 한 번에 2027 로 넣어요');
await page.fill('#makePin', '4321'); await page.click('#allPins');
await page.waitForFunction(() => document.querySelector('#accSay').textContent.includes('4321'));
ok((await page.$$eval('#accTable .pin', (els) => els.map((e) => e.textContent.trim()))).every((x) => x === '4321'), '반 비밀번호를 모두 4321 로 바꿔요');
const pin = (await page.textContent('#accTable tbody tr:first-child .pin')).trim();
if (SHOT) await page.screenshot({ path: SHOT + '/teacher-accounts.png', fullPage: true });

// 아이 로그인: 반 링크로 열면 아이디 칸이 바로 나와요
const kid = await browser.newPage({ viewport: { width: 420, height: 800 } });
await kid.context().route(/^https:\/\/script\.google\.com\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hub.call(JSON.parse(r.request().postData() || '{}'))) }));
await kid.goto(BASE + 'hub/tests/kid.html?hub=' + encodeURIComponent(HUB) + '&' + url.split('?')[1].split('&')[0]);
await kid.waitForSelector('#bbId');
ok(!(await kid.$('.bb-acc .pick')) && !!(await kid.$('#bbId')), '반을 고르지 않고 바로 아이디·비밀번호');
await kid.fill('#bbId', 'mg01'); await kid.fill('#bbPin', '0000'); await kid.click('#bbGo');
await kid.waitForSelector('#bbSay.bad'); ok(true, '틀린 비밀번호는 막아요');
await kid.fill('#bbPin', pin); await kid.click('#bbGo');
await kid.waitForSelector('#me'); ok((await kid.textContent('#me')).includes('mg01'), '아이 mg01 이 들어가요 (앞글자+번호)');
if (SHOT) await kid.screenshot({ path: SHOT + '/kid-login.png' });

// 아이가 글을 내면 제출함에 보여요
await kid.evaluate(async () => { await window.Account.call({ action: 'subSubmit', lesson: 'ai-maggok56', kind: 'text', title: '내 생각', data: '구름 우산 앱' }); });
await page.click('[data-tab=inbox]');
await page.waitForSelector('#inTable tbody tr');
ok((await page.textContent('#inTable')).includes('구름 우산 앱'), '제출함에 아이 작품이 보여요');
await page.click('#inTable [data-a=ok]');
await page.waitForFunction(() => document.querySelector('#inTable').textContent.includes('통과'));
ok(true, '통과시켜요');
if (SHOT) await page.screenshot({ path: SHOT + '/teacher-inbox.png', fullPage: true });
await browser.close();
console.log('e2e 통과');
