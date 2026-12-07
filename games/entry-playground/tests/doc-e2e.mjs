// 📄 PDF·그림·구글 슬라이드 작품(파워포인트 작품 전시) 브라우저 시험
//   node games/entry-playground/tests/doc-e2e.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8790/games/entry-playground/';

const SHOT = process.env.SHOT || '/tmp';

function fakeBackend() {
  const props = new Map(), cache = new Map(), files = new Map(); let fid = 0;
  const ctx = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (props.has(k) ? props.get(k) : null), setProperty: (k, v) => props.set(k, String(v)), deleteProperty: (k) => props.delete(k), getProperties: () => Object.fromEntries(props) }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    DriveApp: { getFoldersByName: () => ({ hasNext: () => true, next: () => ({ createFile: (blob) => { const id = 'f' + ++fid; files.set(id, blob); return { getId: () => id }; } }) }), getFileById: (id) => ({ setTrashed: () => {}, getBlob: () => files.get(id) }) },
    Utilities: { base64Decode: (s) => [...Buffer.from(s, 'base64')], base64Encode: (b) => Buffer.from(b).toString('base64'), newBlob: (bytes) => ({ getBytes: () => bytes }), formatDate: () => new Date().toISOString().slice(0, 10), getUuid: () => crypto.randomUUID() },
    ContentService: { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: { JSON: 'json' } },
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../backend/Code.gs', import.meta.url), 'utf8').replace("'CHANGE-ME-CLASS'", "'c1'").replace("'CHANGE-ME-TEACHER'", "'t1'"), ctx);
  return (body) => ctx.doPost({ postData: { contents: body } });
}
const API = 'https://script.google.com/macros/s/TEST/exec';
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const handle = fakeBackend();
const made = JSON.parse(handle(JSON.stringify({ action: 'createAccounts', classCode: 'c1', teacherKey: 't1', from: 1, count: 2 })));
const pin = (made.made || made.accounts || [])[0]?.pin || JSON.parse(handle(JSON.stringify({ action: 'accounts', classCode: 'c1', teacherKey: 't1' }))).accounts[0].pin;

const b = await chromium.launch();
const errors = [];
const c = await b.newContext({ viewport: { width: 1280, height: 860 } });
// 저장소 파일을 그대로 보여 줘요(따로 웹 서버를 켜지 않아도 돼요)
const ROOT = new URL('../../../', import.meta.url);
const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', ent: 'application/octet-stream' };
await c.route('http://localhost:8790/**', async (r) => {
  let p = decodeURIComponent(new URL(r.request().url()).pathname).replace(/^\//, '');
  if (p.endsWith('/') || !p) p += 'index.html';
  try { const body = readFileSync(new URL(p, ROOT)); await r.fulfill({ status: 200, contentType: TYPES[p.split('.').pop()] || 'application/octet-stream', body }); }
  catch { await r.fulfill({ status: 404, body: 'no' }); }
});
await c.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
await c.route(API + '*', async (r) => r.fulfill({ status: 200, contentType: 'application/json', body: handle(r.request().postData() || '{}') }));
const pdf = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 320 180]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF');
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAJCAIAAAC0SDtlAAAAF0lEQVR4nGP4z8BAEmIY1TCqYfhqAABx/I9xWXr0AAAAAElFTkSuQmCC', 'base64');
const t = await c.newPage(); t.on('pageerror', (e) => errors.push(e.message));
await t.goto(BASE + 'teacher.html');
await t.fill('#endpoint', API); await t.fill('#classCode', 'c1'); await t.fill('#teacherKey', 't1'); await t.click('#connect');
await t.waitForFunction(() => /연결돼/.test(document.querySelector('#connState').textContent));
await t.setInputFiles('#files', [{ name: '01_우리학교소개.pdf', mimeType: 'application/pdf', buffer: pdf }, { name: '02_포스터.png', mimeType: 'image/png', buffer: png }, { name: '03_가짜.pdf', mimeType: 'application/pdf', buffer: Buffer.from('nope') }]);
await t.waitForFunction(() => document.querySelectorAll('#pending .ok, #pending .bad').length === 3);
const chk = await t.$$eval('#pending tbody tr', (r) => r.map((x) => x.cells[2].textContent));
console.log(chk); ok(/PDF 문서/.test(chk[0]) && /그림/.test(chk[1]) && /❌/.test(chk[2]), 'PDF·그림은 ✅, 가짜 파일은 ❌');
ok((await t.$$eval('#pending tbody tr input[type=text]', (r) => r.map((x) => x.value))).join() === '우리학교소개,포스터,가짜', '파일 이름에서 제목');
await t.click('#uploadAll');
await t.waitForFunction(() => /걸었어요/.test(document.querySelector('#upState').textContent), null, { timeout: 15000 });
await t.fill('#linkNo', '4'); await t.fill('#linkTitle', '슬라이드'); await t.fill('#linkUrl', 'https://docs.google.com/presentation/d/AbC_12-x/edit?usp=sharing');
await t.click('#linkAdd');
await t.waitForFunction(() => document.querySelectorAll('#current tbody tr').length === 3);
ok(true, 'PDF·그림·슬라이드 링크 3개 걸림');
const list = JSON.parse(handle(JSON.stringify({ action: 'works', classCode: 'c1', teacherKey: 't1' })));
ok((list.works || []).find((w) => w.no === 2)?.thumb, '그림 작품은 카드 그림이 생겨요');

const s = await c.newPage(); s.on('pageerror', (e) => errors.push(e.message));
await s.goto(BASE + `?api=${encodeURIComponent(API)}&class=c1`);
await s.waitForSelector('#loginForm:not([hidden])');
await s.fill('#loginId', '01'); await s.fill('#loginPin', pin); await s.click('#btnLogin');
await s.waitForFunction(() => document.querySelector('#lobby').hidden);
await s.waitForFunction(() => window.__pg.state.byNo.size === 3);
await s.evaluate(() => window.__pg.openRoom(1));
await s.waitForSelector('#stage iframe.doc-view', { state: 'attached' });
ok(/^blob:/.test(await s.getAttribute('#stage iframe.doc-view', 'src')) && !(await s.locator('#btnOpen').isHidden()) && await s.locator('#stageMsg').isHidden(), 'PDF 작품은 창 안 + 새 탭 단추');
await s.screenshot({ path: SHOT + '/doc-pdf.png' });
await s.click('#btnExit');
await s.evaluate(() => window.__pg.openRoom(2));
await s.waitForSelector('#stage img.doc-view');
ok(await s.$eval('#stage img.doc-view', (i) => i.complete && i.naturalWidth === 16) && await s.locator('#btnStart').isHidden() && !(await s.locator('#btnLike').isHidden()), '그림 작품이 보여요(시작 단추 없음, 👍 있음)');
await s.screenshot({ path: SHOT + '/doc-png.png' });
await s.click('#btnExit');
ok(await s.locator('#stage .doc-view').count() === 0, '나가면 치워져요');
await s.evaluate(() => window.__pg.openRoom(4));
await s.waitForSelector('#stage iframe');
ok((await s.getAttribute('#stage iframe', 'src')).startsWith('https://docs.google.com/presentation/d/AbC_12-x/embed'), '구글 슬라이드는 창 안에(embed)');
ok(!errors.length, '오류 없음 ' + errors.join(' | '));
await b.close();
