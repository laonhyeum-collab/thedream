// 수업 한 바퀴를 브라우저로 직접 해 보기(수동): 저장소 루트에서 python3 -m http.server 8790 을 켠 뒤
//   node games/game-workshop/tests/e2e.mjs
// 가짜 Apps Script(Code.gs 를 그대로 돌림)로: 1차시 같이 만들기 → 출시 → 로그인 → 선생님께 내기
// → 선생님 제출함 ✅ 통과 → 아이 화면에 통과 → 게임 가게(폰) → 바로 하기 · 📥 받은 파일로 하기
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const ROOT = process.env.BASE || 'http://localhost:8790/';
const SHOT = process.env.SHOT || '/tmp';
const API = 'https://script.google.com/macros/s/TEST/exec';

function fakeBackend() {
  const props = new Map(), cache = new Map();
  const ctx = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (props.has(k) ? props.get(k) : null), setProperty: (k, v) => props.set(k, String(v)), deleteProperty: (k) => props.delete(k), getProperties: () => Object.fromEntries(props) }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    DriveApp: { getFoldersByName: () => ({ hasNext: () => false }), createFolder: () => ({}) },
    Utilities: { base64Encode: (b) => Buffer.from(b).toString('base64'), formatDate: () => new Date().toISOString().slice(0, 10), getUuid: () => crypto.randomUUID() },
    ContentService: { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: { JSON: 'json' } },
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../../entry-playground/backend/Code.gs', import.meta.url), 'utf8').replace("'CHANGE-ME-CLASS'", "'c1'").replace("'CHANGE-ME-TEACHER'", "'t1'"), ctx);
  return (body) => ctx.doPost({ postData: { contents: body } });
}
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const backend = fakeBackend();
const call = (p) => JSON.parse(backend(JSON.stringify({ classCode: 'c1', ...p })));
call({ action: 'createAccounts', teacherKey: 't1', prefix: '', from: 1, count: 3 });
const pin01 = call({ action: 'accounts', teacherKey: 't1' }).accounts.find((a) => a.loginId === '01').pin;

const b = await chromium.launch();
const errs = [];
async function page(ctx, url) {
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => errs.push(url + ' ' + e.message));
  pg.on('console', (m) => m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text()) && errs.push(url + ' ' + m.text()));
  await pg.route(API, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: backend(r.request().postData() || '{}') }));
  await pg.goto(url); return pg;
}
const Q = `?api=${encodeURIComponent(API)}&class=c1`;
const pc = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });

// ① 아이: 1차시 같이 만들기 → 블록 넣기 → 출시
const kid = await page(pc, ROOT + 'games/game-workshop/' + Q);
await kid.click('#together');
ok(await kid.evaluate(() => P.item === 'dodge' && P.hero === '소방관' && P.place === '마을'), '1차시 같이 만들기: 소방관 · 불꽃 피하기');
for (const st of [1, 2, 3]) { await kid.click(`#steps button[data-s="${st}"]`); while (await kid.$('#box button.blk')) await kid.click('#box button.blk'); }
ok(await kid.evaluate(() => P.script.length === IT().blocks.length), '블록을 모두 넣었어요');
await kid.click('#startBtn'); await kid.keyboard.down('ArrowLeft'); await kid.waitForTimeout(400); await kid.keyboard.up('ArrowLeft');
ok(await kid.evaluate(() => S.run && S.t > 0.2), '해 보기가 돌아가요');
await kid.click('#steps button[data-s="4"]');
ok(/출시하기/.test(await kid.textContent('#send')), '출시 전에는 내기 대신 안내');
await kid.fill('#dev', '별빛'); await kid.click('#launch');
await kid.waitForSelector('#lid');
// 틀린 비밀번호 → 다시
await kid.fill('#lid', '01'); await kid.fill('#lpin', '0000'); await kid.click('#lgo');
await kid.waitForSelector('.state.err'); ok(/아이디 또는 비밀번호/.test(await kid.textContent('#send')), '틀린 비밀번호 안내');
await kid.fill('#lid', '01'); await kid.fill('#lpin', pin01); await kid.click('#lgo');
await kid.waitForSelector('#subGo', { timeout: 8000 }).catch(async () => { console.log('SEND:', await kid.textContent('#send')); throw new Error('no subGo'); });
await kid.waitForFunction(() => /아직 안 냈어요/.test(document.querySelector('#subState').textContent));
ok(true, '로그인했고 아직 안 냈어요');
await kid.click('#subGo');
await kid.waitForFunction(() => /보고 있어요/.test(document.querySelector('#subState').textContent));
ok(true, '📮 선생님께 냈어요 (기다림)');
// 💾 백업 파일
const [dl0] = await Promise.all([kid.waitForEvent('download'), kid.click('#saveFile')]);
ok(dl0.suggestedFilename() === 'mygame-dodge.html', '💾 내 게임 파일로 저장: ' + dl0.suggestedFilename());
const saved = SHOT + '/gw_saved.html'; await dl0.saveAs(saved);

// ② 선생님: 제출함에서 해 보기 · 통과
const tch = await page(pc, ROOT + 'games/entry-playground/teacher.html' + Q);
await tch.fill('#endpoint', API); await tch.fill('#classCode', 'c1'); await tch.fill('#teacherKey', 't1'); await tch.click('#connect');
await tch.waitForSelector('#subTable tbody tr');
ok((await tch.textContent('#subTable tbody')).includes('불꽃 피하기'), '제출함에 아이 게임이 보여요');
const playHref = await tch.getAttribute('#subTable tbody a', 'href');
const tp = await page(pc, playHref); await tp.click('#startBtn'); await tp.waitForTimeout(300);
ok(await tp.evaluate(() => S.run && P.name === '불꽃 피하기'), '선생님 ▶ 해 보기로 열려요');
await tch.click('#subTable tbody .btn.go');
await tch.waitForFunction(() => /통과/.test(document.querySelector('#subTable tbody').textContent));
ok(true, '✅ 통과');
await tch.screenshot({ path: SHOT + '/gw_teacher.png', fullPage: false });

// ③ 아이 화면: 통과 확인
await kid.click('#subRe');
await kid.waitForFunction(() => /통과/.test(document.querySelector('#subState').textContent));
ok(await kid.$('#shop'), '아이 화면에 통과 · 게임 가게 단추');
await kid.screenshot({ path: SHOT + '/gw_kid_ok.png', fullPage: true });
// 고치면 다시 내라고 알려 줘요
await kid.evaluate(() => { P.v.speed = '빠르게'; save(); });
await kid.click('#subRe'); await kid.waitForFunction(() => /한 번 더 내요/.test(document.querySelector('#subState').textContent));
ok(true, '낸 뒤에 고치면 다시 내라고 알려 줘요');

// ④ 폰: 게임 가게 → 바로 하기 · 받기
const phone = await b.newContext({ ...devices['iPhone 13'], acceptDownloads: true });
const shop = await page(phone, ROOT + 'games/game-workshop/games.html' + Q);
await shop.waitForSelector('.game');
ok((await shop.textContent('.game h2')).includes('불꽃 피하기'), '게임 가게에 올라왔어요');
ok(await shop.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '폰 화면 가로 넘침 없음');
await shop.screenshot({ path: SHOT + '/gw_shop.png' });
const href = await shop.getAttribute('.game a', 'href');
const pp = await page(phone, href);
await pp.tap('#startBtn'); await pp.tap('.pad button[data-k="ArrowLeft"]'); await pp.waitForTimeout(300);
ok(await pp.evaluate(() => S.run && document.documentElement.scrollWidth <= innerWidth), '▶ 바로 하기: 폰에서 돌아가요');
await pp.screenshot({ path: SHOT + '/gw_play_phone.png' });
const [dl] = await Promise.all([shop.waitForEvent('download'), shop.click('.game button')]);
const file = SHOT + '/gw_download.html'; await dl.saveAs(file);
const html = readFileSync(file, 'utf8');
ok(!html.includes('src="engine.js"') && html.includes('"item":"dodge"'), '📥 받은 파일 하나에 게임이 다 들어 있어요');
const off = await phone.newPage(); off.on('pageerror', (e) => errs.push('download ' + e.message));
await off.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));   // 인터넷 없이
await off.goto('file://' + file); await off.tap('#startBtn'); await off.waitForTimeout(300);
ok(await off.evaluate(() => S.run && document.title.includes('불꽃 피하기')), '📥 받은 파일: 인터넷 없이 돌아가요');
// 망가진 주소
const bad = await page(phone, ROOT + 'games/game-workshop/play.html#g=zzz');
ok((await bad.textContent('#playBox')).includes('열 수 없어요'), '망가진 주소는 안내만');

// ⑤ 저장소 연결이 없을 때도 게임 만들기는 돼요
const solo = await page(await b.newContext(), ROOT + 'games/game-workshop/');
await solo.click('#together'); await solo.click('#steps button[data-s="4"]'); await solo.click('#launch');
await solo.waitForFunction(() => /저장소가 아직|아이디로 들어와요/.test(document.querySelector('#send').textContent));
ok(true, '연결이 없거나 로그인 전에도 화면이 멈추지 않아요');
// 💾 저장한 파일을 다른 컴퓨터에서 📂 열어 이어 하기
const other = await page(await b.newContext(), ROOT + 'games/game-workshop/');
await other.setInputFiles('#openFile', saved);
await other.waitForFunction(() => P.item === 'dodge' && P.name === '불꽃 피하기' && P.script.length === 6);
ok(true, '📂 저장한 파일 열기로 블록까지 그대로 이어져요');
await other.setInputFiles('#openFile', { name: 'x.html', mimeType: 'text/html', buffer: Buffer.from('<p>hi') });
await other.waitForSelector('#toast:not([hidden])'); ok(/아니에요/.test(await other.textContent('#toast')), '다른 파일은 안내만');

console.log(errs.length ? '오류:\n' + errs.join('\n') : '✔ 콘솔 오류 없음');
await b.close();
if (errs.length) process.exit(1);
