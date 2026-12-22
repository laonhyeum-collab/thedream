// ☁ 기본 주소(?api=·?class= 없이)로 로그인 → 쿠키 가게에서 계정 기록이 이어지는지
//   node games/learning-island/tests/default-address-e2e.mjs   (웹 서버 없이 파일을 바로 읽어요)
// script.google.com 은 모두 가짜 저장소(Code.gs 를 이 안에서 돌림)로 답해요. 그 밖의 바깥 주소는 막아요.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const CLS = CLASS_CONFIG.classCode, ROOT = new URL('../../../', import.meta.url), HOME = 'http://localhost:8790/games/';

const props = new Map(), cache = new Map(), log = [];
const ctx = {
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (props.has(k) ? props.get(k) : null), setProperty: (k, v) => props.set(k, String(v)), deleteProperty: (k) => props.delete(k), getProperties: () => Object.fromEntries(props) }) },
  CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
  Utilities: { formatDate: () => new Date().toISOString().slice(0, 10), getUuid: () => crypto.randomUUID() },
  ContentService: { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: { JSON: 'json' } },
};
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('games/entry-playground/backend/Code.gs', ROOT), 'utf8').replace("'CHANGE-ME-CLASS'", `'${CLS}'`).replace("'CHANGE-ME-TEACHER'", "'t1'"), ctx);
const ask = (o) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ classCode: CLS, ...o }) } }));
ask({ action: 'createAccounts', teacherKey: 't1', from: 1, count: 2 });
const [k1, k2] = ask({ action: 'accounts', teacherKey: 't1' }).accounts;
props.set(`kv_stars.${k1.loginId}`, '12');

const b = await chromium.launch();
try {
  const c = await b.newContext({ viewport: { width: 1280, height: 860 } }), errors = [];
  await c.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === 'script.google.com') { const body = r.request().postData() || '{}'; log.push(JSON.parse(body)); return r.fulfill({ contentType: 'application/json', body: ctx.doPost({ postData: { contents: body } }) }); }
    if (u.origin !== 'http://localhost:8790') return r.abort();
    const f = decodeURIComponent(u.pathname).slice(1), type = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', svg: 'image/svg+xml' };
    const p = f.endsWith('/') ? f + 'index.html' : f;
    try { return await r.fulfill({ contentType: type[p.split('.').pop()] || 'application/octet-stream', body: readFileSync(new URL(p, ROOT)) }); } catch { return r.fulfill({ status: 404, body: 'no' }); }
  });
  const p = await c.newPage(); p.on('pageerror', (e) => errors.push(e.message));
  // 이 기기에만 쌓였던 기록(두 아이)
  await p.goto(HOME + 'learning-island/style.css');
  await p.evaluate(([cls, a, z]) => { localStorage.setItem(`island.${cls}.cookies.${a}`, '3'); localStorage.setItem(`island.local.stars.${a}`, '5'); localStorage.setItem(`island.local.stars.${z}`, '9'); }, [CLS, k1.loginId, k2.loginId]);

  await p.goto(HOME + 'entry-playground/');
  await p.waitForSelector('#loginForm:not([hidden])');
  await p.fill('#loginId', k1.loginId); await p.fill('#loginPin', k1.pin); await p.click('#btnLogin');
  await p.waitForFunction(() => document.querySelector('#lobby').hidden);
  ok(await p.evaluate(() => localStorage.getItem('entry-playground.config')) === null, '기본 주소: 기기에 저장된 설정 없음');
  ok(log.some((x) => x.action === 'kvLoad'), '로그인하면 kvLoad 를 불러요');
  ok(props.get(`kv_stars.${k1.loginId}`) === '17', '계정 별 12 + 기기(local) 별 5 = 17');
  log.length = 0;
  await p.goto(HOME + 'learning-island/plaza.html?show=cookie');
  await p.waitForSelector('#view h2');
  ok(log.some((x) => x.action === 'kvLoad' && x.loginId === k1.loginId && x.classCode === CLS), '쿠키 가게에서 kvLoad 를 불러요');
  const n = Number(props.get(`kv_cookies.${k1.loginId}`));
  ok(n >= 3, `기기에만 있던 쿠키 3개가 계정으로 이어졌어요(오늘 쿠키 포함 ${n}개)`);
  const left = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('island.local.')));
  ok(left.join() === `island.local.stars.${k2.loginId}`, '다른 아이 기록은 그대로 남아 있어요');
  ok(!props.has(`kv_stars.${k2.loginId}`), '다른 아이 계정은 건드리지 않아요');
  ok(!errors.length, '페이지 오류 없음 ' + errors.join(' | '));
} finally { await b.close(); }
