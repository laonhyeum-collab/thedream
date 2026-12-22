// 별·쿠키가 계정으로 이어지는지(수동): 루트에서 python3 -m http.server 8790 을 켠 뒤  node games/learning-island/tests/account-e2e.mjs
// 기본 주소(?api 없음)로 두 기기에서 들어가요. 저장소는 Code.gs 를 그대로 돌린 가짜예요.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = 'http://localhost:8790/games/', CLS = CLASS_CONFIG.classCode;
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const props = new Map(), cache = new Map();
const ctx = { PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props.get(k) ?? null, setProperty: (k, v) => props.set(k, String(v)), deleteProperty: (k) => props.delete(k), getProperties: () => Object.fromEntries(props) }) }, CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) }, Utilities: { formatDate: () => new Date().toISOString().slice(0, 10), getUuid: () => crypto.randomUUID() }, ContentService: { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: {} } };
vm.createContext(ctx); vm.runInContext(readFileSync(new URL('../../entry-playground/backend/Code.gs', import.meta.url), 'utf8').replace("'CHANGE-ME-CLASS'", `'${CLS}'`).replace("'CHANGE-ME-TEACHER'", "'t1'"), ctx);
const srv = (b) => ctx.doPost({ postData: { contents: b } }), call = (p) => JSON.parse(srv(JSON.stringify({ classCode: CLS, ...p })));
call({ action: 'createAccounts', teacherKey: 't1', from: 1, count: 1 }); const { pin } = call({ action: 'accounts', teacherKey: 't1' }).accounts[0];
const b = await chromium.launch();
async function device(before = {}) {
  const c = await b.newContext({ viewport: { width: 1000, height: 760 } }); await c.route('https://script.google.com/**', (q) => q.fulfill({ contentType: 'application/json', body: srv(q.request().postData() || '{}') }));
  const p = await c.newPage(); p.on('pageerror', (e) => console.log('오류', e.message)); await p.goto(ROOT + 'entry-playground/');
  await p.evaluate(([o, cls]) => { for (const k in o) localStorage.setItem(`island.${cls}.${k}.01`, JSON.stringify(o[k])); }, [before, CLS]);
  await p.fill('#loginId', '01'); await p.fill('#loginPin', pin); await p.click('#btnLogin'); await p.waitForFunction(() => /⭐/.test(document.querySelector('#wStars')?.textContent || '') && document.querySelector('#lobby').hidden);
  const at = (k) => p.evaluate(([k2, cls]) => JSON.parse(localStorage.getItem(`island.${cls}.${k2}.01`)), [k, CLS]);
  return { c, p, at };
}
try {
  const a = await device({ stars: 37, cookies: 5 });   // 예전에 이 기기에만 쌓인 기록
  await a.p.waitForTimeout(400); ok(props.get('kv_stars.01') === '37' && props.get('kv_cookies.01') === '5', '기기에만 있던 별·쿠키가 계정으로 올라가요');
  const shop = await a.c.newPage(); await shop.goto(ROOT + 'learning-island/plaza.html?show=cookie'); await shop.waitForTimeout(1200);
  const n = Number(props.get('kv_cookies.01')); ok(n >= 5, `쿠키 가게가 계정에 이어져요(오늘 쿠키까지 ${n}개)`);
  const d = await device(); ok(await d.at('stars') === 37 && await d.at('cookies') === n, '다른 기기에서도 별·쿠키가 똑같아요'); ok(/37/.test(await d.p.textContent('#wStars')), '배움섬 화면에 별 37');
} catch (e) { console.log(e.message); process.exitCode = 1; } finally { await b.close(); }
