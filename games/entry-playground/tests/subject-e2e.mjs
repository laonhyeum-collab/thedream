// 📚 반 수업 과목 브라우저 시험: 과목을 ITQ로 바꾸면 게이트에 「오늘의 문제 없음」
//   node games/entry-playground/tests/subject-e2e.mjs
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
const t = await c.newPage(); t.on('pageerror', (e) => errors.push(e.message));
await t.goto(BASE + 'teacher.html');
await t.fill('#endpoint', API); await t.fill('#classCode', 'c1'); await t.fill('#teacherKey', 't1'); await t.click('#connect');
await t.waitForFunction(() => /연결돼/.test(document.querySelector('#connState').textContent));
ok(await t.inputValue('#classSubject') === '', '처음 과목은 코딩');
await t.selectOption('#classSubject', 'itq-ppt'); await t.click('#subjectSave');
await t.waitForFunction(() => /ITQ 파워포인트/.test(document.querySelector('#subjectState').textContent));
await t.waitForFunction(() => /ITQ 파워포인트/.test(document.querySelector('#classList tbody').textContent));
ok(true, '과목 저장 → 반 목록에 ITQ 파워포인트');
await t.fill('#newClassCode', 'itq-2'); await t.selectOption('#newClassSubject', 'itq-ppt'); await t.click('#addClass');
await t.waitForFunction(() => document.querySelectorAll('#classList tbody tr').length === 2);
ok((await t.textContent('#classList tbody tr:nth-child(2)')).includes('ITQ 파워포인트'), '반 추가할 때 과목도 정해요');
await t.screenshot({ path: SHOT + '/subject-teacher.png', fullPage: true });

const s = await c.newPage(); s.on('pageerror', (e) => errors.push(e.message));
await s.goto(BASE + `?api=${encodeURIComponent(API)}&class=c1`);
await s.waitForSelector('#loginForm:not([hidden])');
await s.fill('#loginId', '01'); await s.fill('#loginPin', pin); await s.click('#btnLogin');
await s.waitForFunction(() => document.querySelector('#lobby').hidden);
await s.evaluate(() => window.__pg.openPlace('adventure'));
await s.click('button[aria-label="지식 레이스 열기"]');
const f = await (await s.waitForSelector('#stage iframe')).contentFrame();
ok(/subj=itq-ppt/.test(f.url()), '게이트 주소에 과목이 넘어가요');
await f.waitForFunction(() => /오늘의 문제 없음/.test(document.querySelector('#intro p').textContent));
ok(await f.locator('#introGo').isDisabled(), '지식 레이스: 오늘의 문제 없음(출발 못 해요)');
await s.screenshot({ path: SHOT + '/subject-race.png' });
const p = await c.newPage(); p.on('pageerror', (e) => errors.push(e.message));
await p.goto('http://localhost:8790/games/learning-island/treasure.html?subj=itq-ppt');
await p.waitForFunction(() => /오늘의 문제 없음/.test(document.querySelector('#intro p').textContent));
ok(true, '보물 탐험: 오늘의 문제 없음');
await p.goto('http://localhost:8790/games/learning-island/plaza.html?show=board&subj=itq-ppt');
await p.waitForFunction(() => /오늘의 문제 없음/.test(document.querySelector('#view').textContent));
ok(true, '오늘의 수업: 오늘의 문제 없음');
await p.goto('http://localhost:8790/games/learning-island/race.html');
await p.waitForFunction(() => !document.querySelector('#introGo').disabled);
ok(true, '과목이 없으면(코딩) 예전처럼 문제가 나와요');
ok(!errors.length, '오류 없음 ' + errors.join(' | '));
await b.close();
