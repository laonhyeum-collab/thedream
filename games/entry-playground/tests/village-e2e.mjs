// 🎄 크리스마스 엔트리 마을(수동): 저장소 루트에서 python3 -m http.server 8790 을 켠 뒤
//   node games/entry-playground/tests/village-e2e.mjs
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
const TITLES = ['80초 버티기', '환경 지키기', '치즈를 모아라', '우주전쟁', '쥐 잡기', '엔트리봇 피해라', '슬라임', '불피하기', '눈사람 만들기', '산타 배달', '미로 탈출', '공 튀기기', '별 모으기', '두더지 잡기', '피아노'];

const b = await chromium.launch();
const errors = [];
const handle = fakeBackend();
const mk = async (tag, vp = { width: 1280, height: 800 }) => {
  const c = await b.newContext({ viewport: vp });
  await c.route(API + '*', async (r) => r.fulfill({ status: 200, contentType: 'application/json', body: handle(r.request().postData() || '{}') }));
  const p = await c.newPage(); p.on('pageerror', (e) => errors.push(`${tag} ${e.message}`)); return p;
};
const t = await mk('teacher');
await t.goto(BASE + 'teacher.html');
await t.fill('#endpoint', API); await t.fill('#classCode', 'c1'); await t.fill('#teacherKey', 't1'); await t.click('#connect');
await t.waitForFunction(() => /연결돼/.test(document.querySelector('#connState').textContent));
await t.setInputFiles('#files', TITLES.map((n, i) => ({ name: `${i + 1}_${n}.ent`, mimeType: 'application/octet-stream', buffer: readFileSync(SAMPLE) })));
await t.waitForFunction((n) => document.querySelectorAll('#pending .ok').length === n, TITLES.length);
await t.click('#uploadAll');
await t.waitForFunction(() => /걸었어요/.test(document.querySelector('#upState').textContent), null, { timeout: 60000 });
// 나중에 2개를 따로 더 올려도(번호 없는 이름) 앞 작품을 덮어쓰지 않고 16·17번이 돼요
await t.setInputFiles('#files', ['산타 배달_최종.ent', '눈썰매_최종.ent'].map((n) => ({ name: n, mimeType: 'application/octet-stream', buffer: readFileSync(SAMPLE) })));
await t.waitForFunction(() => document.querySelectorAll('#pending .ok').length === 2);
await t.click('#uploadAll');
await t.waitForFunction(() => /2개를 게임 월드에 걸었어요/.test(document.querySelector('#upState').textContent), null, { timeout: 60000 });
await t.waitForFunction(() => document.querySelectorAll('#current tbody tr').length === 17);
ok(true, '15개 + 따로 2개 = 17개 모두 걸림(덮어쓰기 없음)');
await t.click('#accMake');
await t.waitForFunction(() => /만들었어요/.test(document.querySelector('#accState').textContent));
const pins = await t.$$eval('#accTable tbody tr', (r) => r.map((x) => x.cells[1].textContent));
const link = await t.evaluate(() => document.querySelector('#studentLink').textContent.trim());
const s1 = await mk('s1'), s2 = await mk('s2', { width: 390, height: 844 });
for (const [s, i] of [[s1, 0], [s2, 1]]) {
  await s.goto(link); await s.waitForSelector('#loginForm:not([hidden])');
  await s.fill('#loginId', String(i + 1).padStart(2, '0')); await s.fill('#loginPin', pins[i]); await s.click('#btnLogin');
  await s.waitForFunction(() => document.querySelector('#lobby').hidden);
  await s.waitForFunction(() => window.__pg.world && window.__pg.state.byNo.size === 17, null, { timeout: 20000 });
  await s.evaluate(() => window.__pg.openPlace('entry'));
  await s.waitForFunction(() => !document.querySelector('#village').hidden);
}
ok(true, '엔트리 놀이관 → 크리스마스 마을이 화면 가득 열림');
ok(await s1.locator('#hall').isHidden(), '목록 대신 마을');
await s1.waitForFunction(() => [...window.__pg.state.others.values()].some((o) => o.inV), null, { timeout: 12000 });
ok(true, '마을 안 친구가 서로 보임');
await s2.click('#vTalk'); await s2.click('#vPhr button:nth-child(9)');
await s1.waitForFunction(() => /메리 크리스마스/.test(document.querySelector('#vLog').textContent), null, { timeout: 12000 });
ok(true, '고르는 말이 친구 화면 이야기 칸에 보임');
await s1.waitForTimeout(600);
await s1.screenshot({ path: SHOT + '/village-pc.png' });
await s2.screenshot({ path: SHOT + '/village-phone.png' });
// 부스를 누르면 걸어가서 작품이 열려요
await s1.evaluate(() => window.__pg.village.pick({ booth: 3 }));
await s1.waitForFunction(() => !document.querySelector('#room').hidden, null, { timeout: 15000 }).catch(async (e) => { console.log(await s1.evaluate(() => JSON.stringify({ pos: window.__pg.village.pos, place: !!window.__pg.state.place, room: !!window.__pg.state.room, v: window.__pg.state.village, enter: document.querySelector('#vEnter').textContent }))); throw e; });
ok((await s1.textContent('#roomTitle')) === TITLES[2], '부스까지 걸어가면 3번 작품이 열림');
await s2.waitForFunction(() => [...window.__pg.state.others.values()].some((o) => o.booth === 3), null, { timeout: 12000 });
ok(true, '친구 화면에 「3번 하는 중」');
await s1.evaluate(() => { document.querySelector('#howto').hidden = true; });
await s1.click('#btnExit');
ok(!(await s1.locator('#village').isHidden()), '작품을 닫으면 다시 마을');
await s1.click('#vList');
ok(!(await s1.locator('#hall').isHidden()) && (await s1.locator('#frames .frame').count()) === 17, '📋 작품 목록도 열 수 있음');
await s1.click('#hallExit');
await s1.click('#vExit');
ok(await s1.locator('#village').isHidden(), '🏝 광장으로');
await s2.waitForFunction(() => [...window.__pg.state.others.values()].every((o) => !o.inV), null, { timeout: 12000 });
ok(true, '광장으로 간 친구는 마을에서 사라짐');
await b.close();
ok(errors.length === 0, '페이지 오류 없음' + (errors.length ? ': ' + errors.join(' | ') : ''));
