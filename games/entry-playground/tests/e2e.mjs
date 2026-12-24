// 브라우저로 직접 해 보기(수동): 저장소 루트에서 python3 -m http.server 8790 을 켠 뒤
//   node games/entry-playground/tests/e2e.mjs
// 가짜 Apps Script(Code.gs 를 그대로 돌림)로 두 기기가 함께 들어오는 것까지 시험해요.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8790/games/entry-playground/';
const SAMPLE = new URL('../samples/sample.ent', import.meta.url).pathname;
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

const b = await chromium.launch();
const errors = [];
const watch = (p, tag) => { p.on('pageerror', (e) => errors.push(`${tag} ${e.message}`)); };

// 1) 저장소 없이: 선생님 화면은 잠겨 있고, 학생은 들어올 수 없어요(우리 반 주소로만)
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
  const t = await ctx.newPage(); watch(t, 'local-teacher');
  await t.goto(BASE + 'teacher.html');
  ok(await t.locator('#unlocked').isHidden(), '선생님 화면은 열쇠 전에는 잠겨 있음');
  await t.click('#connect');
  ok(/모두 넣어/.test(await t.textContent('#connState')), '빈칸이면 안내');
  // js/config.js 에 우리 반 주소가 들어 있으면(지금 저장소) 학생 첫 화면은 그 주소로 연결돼요 — 그때는 이 확인을 건너뛰어요
  const { CLASS_CONFIG } = await import('../js/config.js');
  if (!CLASS_CONFIG.endpoint) {
    const s = await ctx.newPage(); watch(s, 'local-student');
    await s.goto(BASE); await s.waitForTimeout(800);
    ok(await s.locator('#loginForm').isHidden() && /주소/.test(await s.textContent('#lobbySub')), '주소 없이는 입장 불가');
  }
  await ctx.close();
}

// 2) 우리 반 저장소(가짜 Apps Script): 선생님 올리기 + 두 아이가 함께
{
  const handle = fakeBackend();
  const ctxs = [];
  const mk = async (tag) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 860 } }); ctxs.push(c);
    await c.route(API + '*', async (r) => r.fulfill({ status: 200, contentType: 'application/json', body: handle(r.request().postData() || '{}') }));
    const p = await c.newPage(); watch(p, tag); return p;
  };
  const t = await mk('srv-teacher');
  await t.goto(BASE + 'teacher.html');
  await t.fill('#endpoint', API); await t.fill('#classCode', 'c1'); await t.fill('#teacherKey', 'wrong');
  await t.click('#connect');
  await t.waitForFunction(() => /열리지 않아요/.test(document.querySelector('#connState').textContent));
  ok(await t.locator('#unlocked').isHidden(), '틀린 열쇠면 계속 잠김');
  
  await t.fill('#teacherKey', 't1'); await t.click('#connect');
  await t.waitForFunction(() => /연결돼/.test(document.querySelector('#connState').textContent));
  await t.setInputFiles('#files', [{ name: '1_네모.ent', mimeType: 'application/octet-stream', buffer: readFileSync(SAMPLE) }, { name: '깨진파일.ent', mimeType: 'application/octet-stream', buffer: Buffer.from('not an ent') }]);
  await t.waitForFunction(() => document.querySelectorAll('#pending .ok, #pending .bad').length === 2);
  ok(/링크로/.test(await t.textContent('#pending .bad')), '깨진 파일은 링크로 걸라고 안내');
  await t.click('#uploadAll');
  await t.waitForFunction(() => /걸었어요/.test(document.querySelector('#upState').textContent));
  await t.fill('#linkNo', '9'); await t.fill('#linkTitle', '링크 작품'); await t.fill('#linkUrl', 'https://playentry.org/project/abc123');
  await t.click('#linkAdd');
  await t.waitForFunction(() => document.querySelectorAll('#current tbody tr').length === 2);
  ok(true, '파일 1개 + 링크 1개 걸림');
  const link = await t.evaluate(() => document.querySelector('#studentLink').textContent.trim());
  ok(link.includes('api=') && link.includes('class=c1') && (await t.locator('#qr img').count()) === 1, '학생 주소·QR');
  await t.screenshot({ path: SHOT + '/pg-teacher.png', fullPage: true });

  await t.click('#accMake');
  await t.waitForFunction(() => /만들었어요/.test(document.querySelector('#accState').textContent));
  const pins = await t.$$eval('#accTable tbody tr', (r) => r.map((x) => x.cells[1].textContent));
  const s1 = await mk('srv-s1'); const s2 = await mk('srv-s2');
  for (const [s, i] of [[s1, 0], [s2, 1]]) {
    await s.goto(link); await s.waitForSelector('#loginForm:not([hidden])');
    await s.fill('#loginId', String(i + 1).padStart(2, '0')); await s.fill('#loginPin', pins[i]); await s.click('#btnLogin');
    await s.waitForFunction(() => document.querySelector('#lobby').hidden);
  }
  ok(true, '선생님이 만든 계정으로 로그인');
  await s1.waitForFunction(() => /2명/.test(document.querySelector('#online').textContent), null, { timeout: 15000 });
  ok(true, '두 기기 → 「🟢 지금 2명 함께」');
  const nick2 = await s2.textContent('#meNick');   // 02
  await s1.waitForFunction((n) => document.querySelector('#friends').textContent.includes(n), nick2);
  ok(true, '친구 목록에 다른 아이 아이디');
  await s2.click('#emotes button[data-k="wave"]');
  await s1.waitForFunction(() => [...window.__pg.state.others.values()].some((o) => o.emo && o.emo.k === 'wave'), null, { timeout: 10000 });
  ok(true, '이모션 👋가 다른 기기에 보임');
  await s1.waitForFunction(() => document.querySelector('#gLog').textContent.includes('👋 안녕'), null, { timeout: 8000 });
  ok(true, '이모션도 친구 말 목록(오른쪽 아래)에 보임');
  await s1.screenshot({ path: SHOT + '/pg-emote.png' });
  await s2.evaluate(() => window.__pg.openRoom(1));
  await s1.waitForFunction(() => document.querySelector('#friends').textContent.includes('엔트리 놀이관 1번'), null, { timeout: 10000 });
  ok(true, '친구가 엔트리 놀이관 1번 작품에 들어간 게 보임');
  await s1.waitForTimeout(500);
  await s1.screenshot({ path: SHOT + '/pg-map.png' });
  await s2.waitForFunction(() => !document.querySelector('#btnStart').disabled, null, { timeout: 120000 });
  await s2.evaluate(() => { document.querySelector('#howto').hidden = true; });   // 하는 법 창 닫기
  await s2.click('#btnLike');
  await s1.evaluate(() => window.__pg.openRoom(9));
  await s1.waitForSelector('#stage iframe');
  ok((await s1.getAttribute('#stage iframe', 'src')) === 'https://playentry.org/iframe/abc123' && !(await s1.locator('#btnOpen').isHidden()), '링크 작품은 창 안 + 새 탭 단추');
  await s1.evaluate(() => { document.querySelector('#howto').hidden = true; });
  await s1.click('#btnExit');
  await s1.evaluate(() => window.__pg.state && null);

  // 3) 여러 반: 선생님이 반을 더하고 고르면, 그 반 아이들은 다른 반 친구·작품을 못 봐요
  await t.waitForFunction(() => document.querySelectorAll('#classList tbody tr').length === 1);
  await t.fill('#newClassCode', 'class-2'); await t.fill('#newClassName', '5학년 2반'); await t.click('#addClass');
  await t.waitForFunction(() => document.querySelectorAll('#classList tbody tr').length === 2);
  ok(true, '「반 추가」로 두 번째 반');
  await t.click('#classList tbody tr:nth-child(2) button');
  await t.waitForFunction(() => document.querySelector('#classList tbody tr:nth-child(2)').textContent.includes('지금 고른 반'));
  await t.waitForFunction(() => /아직 걸린 작품이 없어요/.test(document.querySelector('#current').textContent));
  ok(true, '2반을 고르면 2반 작품 목록(비어 있음)');
  const link2 = await t.evaluate(() => document.querySelector('#studentLink').textContent.trim());
  ok(link2.includes('class=class-2'), '2반 학생 주소에 반 코드');
  await t.click('#accMake');
  await t.waitForFunction(() => /만들었어요/.test(document.querySelector('#accState').textContent));
  await t.waitForFunction(() => document.querySelector('#accTable tbody tr')?.cells.length > 1, null, { timeout: 60000 });   // 새 반 표가 그려질 때까지
  const pins2 = await t.$$eval('#accTable tbody tr', (r) => r.map((x) => x.cells[1].textContent));
  await t.locator('#classList').locator('xpath=..').screenshot({ path: SHOT + '/pg-classes.png' });
  const s3 = await mk('srv-s3');
  await s3.goto(link2); await s3.waitForSelector('#loginForm:not([hidden])', { timeout: 120000 });
  await s3.fill('#loginId', '01'); await s3.fill('#loginPin', pins[0] === pins2[0] ? '0000' : pins[0]); await s3.click('#btnLogin');
  await s3.waitForFunction(() => /맞지 않아요/.test(document.body.textContent), null, { timeout: 60000 });
  ok(true, '1반 비밀번호로는 2반에 못 들어감');
  await s3.fill('#loginPin', pins2[0]); await s3.click('#btnLogin');
  await s3.waitForFunction(() => document.querySelector('#lobby').hidden);
  await s3.waitForTimeout(7000);
  ok(/1명/.test(await s3.textContent('#online')) && !(await s3.textContent('#friends')).includes(nick2), '2반 아이에게 1반 친구는 안 보임');
  ok(/2명/.test(await s1.textContent('#online')), '1반은 그대로 2명');
  await s3.screenshot({ path: SHOT + '/pg-class2-world.png' });
  for (const c of ctxs) await c.close();
}
await b.close();
ok(errors.length === 0, '페이지 오류 없음' + (errors.length ? ': ' + errors.join(' | ') : ''));
