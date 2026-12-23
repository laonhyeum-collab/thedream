// ❄ 겨울 시즌 1단계 브라우저 시험: 저장소 루트에서 python3 -m http.server 8790 후
//   node games/entry-playground/tests/winter-e2e.mjs   (SHOT=폴더 로 화면 사진 저장)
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
const s = await c.newPage(); s.on('pageerror', (e) => errors.push(e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load resource/.test(m.text())) errors.push(m.text()); });
await s.goto(BASE + `?api=${encodeURIComponent(API)}&class=c1&season=winter&time=${process.env.TIME || 'day'}`);
await s.waitForSelector('#loginForm:not([hidden])', { timeout: 8000 }).catch(async (e) => { console.log('ERR', errors, await s.textContent('#lobbySub')); throw e; });
await s.fill('#loginId', '01'); await s.fill('#loginPin', pin); await s.click('#btnLogin');
await s.waitForFunction(() => document.querySelector('#lobby').hidden);
await s.waitForTimeout(1500);
ok(!(await s.locator('#wbar').isHidden()), '할 일 막대가 보여요');
ok(/0\/12/.test(await s.textContent('#wCount')), '오늘 놀이 0/12');
await s.screenshot({ path: SHOT + '/winter-world.png' });

// 🗺 지도 → 코코아 가게로 순간 이동 → 들어가기 = 코코아
await s.click('#wMapBtn'); await s.waitForSelector('#wDlg:not([hidden]) svg');
await s.screenshot({ path: SHOT + '/winter-map.png' });
await s.click('.wpin[aria-label^="코코아"]');
ok(await s.locator('#wDlg').isHidden(), '지도에서 누르면 그 자리로');
await s.waitForSelector('#enter:not([hidden])'); await s.click('#enter');
await s.waitForTimeout(300);
ok(/1\/12/.test(await s.textContent('#wCount')), '코코아 → 1/12');
ok(await s.evaluate(() => window.__pg.me.look.w.mug === true), '코코아를 손에 들어요');

// 별 조각: 첫 별 자리로 가면 주워요
await s.evaluate(() => { const st = [-10.3, 12.3]; window.__pg.walkTo({ x: st[0], z: st[1] }); });
await s.waitForFunction(() => /별 조각 1\/12/.test(document.querySelector('#wtoast').textContent), null, { timeout: 15000 });
ok(true, '별 조각 1/12 주움');

// 스케이트장: 들어가면 큰 스케이트장 화면이 열려요 → 15점 모으면 완료
await s.evaluate(() => window.__pg.winter.teleport('rink'));
await s.waitForSelector('#enter:not([hidden])'); await s.click('#enter');
const kf = await (await s.waitForSelector('#stage iframe')).contentFrame();
ok(/skate\.html/.test(kf.url()), '스케이트장 → 새 화면(skate.html)');
await kf.waitForSelector('#introGo'); await kf.click('#introGo');
await kf.waitForFunction(() => window.__skate.running, null, { timeout: 8000 });
await kf.waitForTimeout(600);
await s.screenshot({ path: SHOT + '/winter-rink.png' });
for (let i = 0; i < 16; i++) { await kf.evaluate(() => { const k = window.__skate; k.items = [{ kind: 'flake', x: k.me.x, z: k.me.z }]; }); await kf.waitForTimeout(120); }
ok((await kf.evaluate(() => window.__skate.score)) >= 15, '스케이트 15점');
await s.click('#btnExit');
await s.evaluate(() => window.__pg.winter.paint());
ok((await s.textContent('#wCount')).startsWith('2/'), '스케이트 완료 → 2/12');

// 눈사람: 굴리기 → 쌓기 → 꾸미기 → 전시
await s.evaluate(() => window.__pg.winter.teleport('snowman'));
await s.waitForSelector('#enter:not([hidden])'); await s.click('#enter');
const f = s.frameLocator('#stage iframe');
const fr = await (await s.waitForSelector('#stage iframe')).contentFrame();
await fr.waitForSelector('#rollBtn');
for (let i = 0; i < 3; i++) {
  await fr.evaluate(() => { window.__sm.rollStart(); });
  await fr.waitForFunction((k) => { const T = [74, 55.5, 41.4][k]; return window.__sm.size >= T * 0.97; }, i);
  await fr.evaluate(() => window.__sm.rollEnd());
}
await fr.waitForSelector('[aria-label="큰 공 쌓기"]');
await fr.click('[aria-label="작은 공 쌓기"]');
ok(/가장 큰 공/.test(await fr.textContent('#say')), '순서가 틀리면 안내');
for (const n of ['큰', '중간', '작은']) await fr.click(`[aria-label="${n} 공 쌓기"]`);
await fr.waitForSelector('#showBtn');
await fr.click('text=반짝 눈'); await fr.click('[aria-label="목도리 색 하늘"]');
await s.screenshot({ path: SHOT + '/winter-snowman-deco.png' });
await fr.click('#showBtn');
await fr.waitForSelector('.sm-card');
await s.screenshot({ path: SHOT + '/winter-snowman-done.png' });
await f.locator('text=🏝 광장으로').last().click();
await s.waitForTimeout(500);
ok(await s.locator('#room').isHidden(), '광장으로 → 창 닫힘'); await s.waitForTimeout(3000); ok(await s.locator('#lobby').isHidden(), '로그인 화면으로 안 나가요');
ok(/3\/12/.test(await s.textContent('#wCount')), '눈사람 → 3/12');
const stars = await s.textContent('#wStars');
ok(/⭐ (\d+)/.exec(stars)[1] === '6', `별 6개(코코아1+스케이트2+눈사람3): ${stars}`);

// 꾸미기: 목도리(0별) 열림, 털모자(5별) 열림, 귀마개(15별) 잠김
await s.evaluate(() => window.__pg.openLook());
await s.waitForSelector('#lookDlg:not([hidden])');
ok(await s.locator('button:has-text("🔒 귀마개")').isDisabled(), '귀마개는 별 15개부터');
await s.click('button:has-text("🧣 목도리")'); await s.click('button:has-text("🧶 털모자")'); await s.click('[aria-label="겨울 색 빨강"]');
for (const b of ['윗옷 멜빵옷', '아래옷 치마', '모자·소품 없음']) await s.click(`[aria-label="${b}"]`);   // 👕 옷 고르기
await s.waitForTimeout(600);
await s.screenshot({ path: SHOT + '/winter-look.png' });
await s.click('#lookSave');
ok(await s.evaluate(() => { const l = JSON.parse(localStorage.getItem('entry-playground.look.' + window.__pg.me.id)); return l.top === 3 && l.bottom === 2 && l.hat === 5; }), '윗옷·아래옷·모자 없음 저장');
ok(await s.evaluate(() => { const w = window.__pg.me.look.w; return w.scarf && w.beanie && w.mug; }), '겨울 꾸미기 저장');
await s.evaluate(() => window.__pg.winter.teleport('snowman'));
await s.waitForTimeout(1200);
await s.screenshot({ path: SHOT + '/winter-snowman-show.png' });

// 3단계: 선물 집 · 겨울 퀴즈 · 축제 무대(선생님이 열면 댄스·불꽃놀이)
for (const [id, play] of [['gift', 'gift'], ['wquiz', 'quiz']]) {
  await s.evaluate(() => window.__pg.closeRoom?.());
  await s.evaluate((i) => window.__pg.winter.teleport(i), id);
  await s.waitForTimeout(700);
  if (id === 'gift') await s.screenshot({ path: SHOT + '/winter-gift-house.png' });
  await s.waitForSelector('#enter:not([hidden])'); await s.click('#enter');
  const f = await (await s.waitForSelector('#stage iframe')).contentFrame();
  ok(f.url().includes('play=' + play), `${id} → winter-play ${play}`);
}
await s.evaluate(() => window.__pg.closeRoom?.());
handle(JSON.stringify({ action: 'setFestival', classCode: 'c1', teacherKey: 't1', on: true }));
await s.evaluate(async () => { window.__pg.state.festival = true; await window.__pg.openPlace('stage'); });
const sf = await (await s.waitForSelector('#stage iframe')).contentFrame();
await sf.waitForSelector('.wp-menu');
ok(sf.url().includes('play=stage') && (await sf.locator('.wp-menu button').count()) === 3, '축제 무대 → 댄스·불꽃놀이·랜덤뽑기');
ok(!errors.length, '오류 없음 ' + errors.join(' | '));
await b.close();
