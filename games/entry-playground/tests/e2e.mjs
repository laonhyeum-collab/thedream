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
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (props.has(k) ? props.get(k) : null), setProperty: (k, v) => props.set(k, String(v)), deleteProperty: (k) => props.delete(k) }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    DriveApp: { getFoldersByName: () => ({ hasNext: () => true, next: () => ({ createFile: (blob) => { const id = 'f' + ++fid; files.set(id, blob); return { getId: () => id }; } }) }), getFileById: (id) => ({ setTrashed: () => {}, getBlob: () => files.get(id) }) },
    Utilities: { base64Decode: (s) => [...Buffer.from(s, 'base64')], base64Encode: (b) => Buffer.from(b).toString('base64'), newBlob: (bytes) => ({ getBytes: () => bytes }), formatDate: () => new Date().toISOString().slice(0, 10) },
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

// 1) 이 기기 미리 보기: 선생님 화면에서 올리고 → 놀이마당에서 실행
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
  const t = await ctx.newPage(); watch(t, 'local-teacher');
  await t.goto(BASE + 'teacher.html');
  await t.setInputFiles('#files', { name: '05_네모 달리기.ent', mimeType: 'application/octet-stream', buffer: readFileSync(SAMPLE) });
  await t.waitForSelector('#pending .ok');
  ok((await t.inputValue('#pending tbody input[type=number]')) === '5', '파일 이름 앞 번호 05 → 5번 마당');
  await t.click('#uploadAll');
  await t.waitForFunction(() => /걸었어요/.test(document.querySelector('#upState').textContent));
  ok((await t.locator('#current tbody tr').count()) === 1, '걸린 작품 목록에 1개');
  const s = await ctx.newPage(); watch(s, 'local-student');
  await s.goto(BASE);
  await s.waitForFunction(() => window.__pg && window.__pg.state.byNo.size === 1);
  ok(/미리 보기/.test(await s.textContent('#notice')), '저장소 없으면 미리 보기 안내');
  // 첫 화면 → 월드 입장 → 모험 게임관(작품 1개는 자동으로 모험관) → 액자 누르기
  ok(await s.locator('#lobby').isVisible(), '첫 화면(월드 입장)');
  await s.click('#btnEnterWorld');
  await s.waitForFunction(() => window.__pg.world, null, { timeout: 15000 });
  await s.click('#map', { position: { x: 300, y: 200 } });
  await s.waitForTimeout(1500);
  ok(await s.evaluate(() => Math.hypot(window.__pg.pos.x, window.__pg.pos.z - 19) > 0.5), '월드를 누르면 그곳으로 걸어감');
  await s.screenshot({ path: SHOT + '/pg-village.png' });
  await s.click('#quick button[aria-label^="모험 게임관"]');
  await s.waitForSelector('#hall:not([hidden])');
  ok((await s.locator('#frames .frame:not(.empty)').count()) === 1, '모험 게임관에 작품 1개');
  await s.click('#frames .frame:not(.empty)');
  await s.waitForSelector('#room:not([hidden])', { timeout: 15000 });
  ok(true, '게임관 액자를 누르면 작품이 열림');
  await s.waitForFunction(() => !document.querySelector('#btnStart').disabled, null, { timeout: 120000 });
  const x0 = await s.evaluate(() => Entry.container.objects_[0].entity.x);
  await s.click('#btnStart'); await s.waitForTimeout(1200);
  const st = await s.evaluate(() => [Entry.engine.state, Entry.container.objects_[0].entity.x]);
  ok(st[0] === 'run' && st[1] !== x0, `엔트리 작품이 실제로 실행됨 (x ${x0} → ${st[1]})`);
  await s.screenshot({ path: SHOT + '/pg-room.png' });
  await s.click('#btnLike');
  ok((await s.textContent('#btnLike')).includes('눌렀어요'), '👍 한 번 누르면 바뀜');
  await s.click('#btnExit');
  ok(await s.locator('#room').isHidden(), '나가기');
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
  await t.waitForFunction(() => /실패/.test(document.querySelector('#connState').textContent));
  ok(true, '선생님 열쇠가 틀리면 연결 실패');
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

  const s1 = await mk('srv-s1'); const s2 = await mk('srv-s2');
  await s1.goto(link); await s2.goto(link);
  await s1.click('#btnEnterWorld'); await s2.click('#btnEnterWorld');
  await s1.waitForFunction(() => /2명/.test(document.querySelector('#online').textContent), null, { timeout: 15000 });
  ok(true, '두 기기 → 「🟢 지금 2명 함께」');
  const nick2 = await s2.textContent('#meNick');
  await s1.waitForFunction((n) => document.querySelector('#friends').textContent.includes(n), nick2);
  ok(true, '친구 목록에 다른 기기 별명');
  await s2.click('#emotes button[data-k="wave"]');
  await s1.waitForFunction(() => [...window.__pg.state.others.values()].some((o) => o.emo && o.emo.k === 'wave'), null, { timeout: 10000 });
  ok(true, '이모션 👋가 다른 기기에 보임');
  await s1.screenshot({ path: SHOT + '/pg-emote.png' });
  await s2.evaluate(() => window.__pg.openRoom(1));
  await s1.waitForFunction(() => document.querySelector('#friends').textContent.includes('모험관 1번'), null, { timeout: 10000 });
  ok(true, '친구가 모험관 1번 작품에 들어간 게 보임');
  await s1.waitForTimeout(500);
  await s1.screenshot({ path: SHOT + '/pg-map.png' });
  await s2.waitForFunction(() => !document.querySelector('#btnStart').disabled, null, { timeout: 120000 });
  await s2.click('#btnLike');
  await s1.evaluate(() => window.__pg.openRoom(9));
  await s1.waitForSelector('#stage iframe');
  ok((await s1.getAttribute('#stage iframe', 'src')) === 'https://playentry.org/iframe/abc123' && !(await s1.locator('#btnOpen').isHidden()), '링크 작품은 창 안 + 새 탭 단추');
  await s1.click('#btnExit');
  await s1.evaluate(() => window.__pg.state && null);
  for (const c of ctxs) await c.close();
}
await b.close();
ok(errors.length === 0, '페이지 오류 없음' + (errors.length ? ': ' + errors.join(' | ') : ''));
