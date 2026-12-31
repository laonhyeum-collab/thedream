// 브라우저로 직접 해 보기(수동): 저장소 루트에서 python3 -m http.server 8790 을 켠 뒤  node games/island-maker/tests/e2e.mjs
// 진짜 Code.gs 를 가짜 Apps Script 위에서 돌려, 만들기 → 이기기 → 걸기 → 친구가 하기 → 👍 → 인기 작품관 → 선생님 내리기까지 봐요.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = process.env.BASE || 'http://localhost:8790/games/', SHOT = process.env.SHOT || '', API = 'https://script.google.com/macros/s/TEST/exec';
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
function backend() {
  const props = new Map(), cache = new Map();
  const ctx = { PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props.get(k) ?? null, setProperty: (k, v) => props.set(k, String(v)), deleteProperty: (k) => props.delete(k), getProperties: () => Object.fromEntries(props) }) }, CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) }, Utilities: { formatDate: () => new Date().toISOString().slice(0, 10), getUuid: () => crypto.randomUUID() }, ContentService: { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: {} } };
  vm.createContext(ctx); vm.runInContext(readFileSync(new URL('../../entry-playground/backend/Code.gs', import.meta.url), 'utf8').replace("'CHANGE-ME-CLASS'", "'c1'").replace("'CHANGE-ME-TEACHER'", "'t1'"), ctx);
  return (b) => ctx.doPost({ postData: { contents: b } });
}
const srv = backend(), call = (p) => JSON.parse(srv(JSON.stringify({ classCode: 'c1', ...p })));
call({ action: 'createAccounts', teacherKey: 't1', from: 1, count: 2 });
const accs = call({ action: 'accounts', teacherKey: 't1' }).accounts, b = await chromium.launch(), errors = [];
async function kid(i, view = { width: 1180, height: 820 }, quick = false, login = true) {
  const r = call({ action: 'login', loginId: accs[i].loginId, pin: accs[i].pin }), c = await b.newContext({ viewport: view, hasTouch: view.width < 900 });
  await c.route('https://script.google.com/**', (q) => q.fulfill({ status: 200, contentType: 'application/json', body: srv(q.request().postData() || '{}') }));
  if (quick) await c.route('**/island-maker/js/sim.js', (q) => q.fulfill({ contentType: 'text/javascript', body: readFileSync(new URL('../js/sim.js', import.meta.url), 'utf8').replace('S.need = N;', 'S.need = 1;') }));   // 1초만 버티면 이기게
  if (login) await c.addInitScript(([api, a]) => { if (!/^http/.test(location.href)) return; localStorage.setItem('entry-playground.config', JSON.stringify({ endpoint: api, classCode: 'c1' })); localStorage.setItem('entry-playground.auth', JSON.stringify({ ...a, classCode: 'c1' })); }, [API, { loginId: r.loginId, token: r.token }]);
  const p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', (e) => errors.push(e.message)); return p;
}
const shot = (p, n, full = false) => SHOT && p.screenshot({ path: `${SHOT}/${n}.png`, fullPage: full });
const wide = async (p, m) => { const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) throw new Error(`실패: ${m} 가로로 ${w}px 넘쳐요`); };
const small = async (p, m) => { const l = await p.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.offsetParent && (x.offsetHeight < 47.5 || x.offsetWidth < 47.5)).map((x) => x.textContent + x.offsetWidth + 'x' + x.offsetHeight)); if (l.length) throw new Error(`실패: ${m} 작은 단추 ${l}`); };
const opt = (p, t) => p.locator('.opt', { hasText: t }).first().click();

try {
  // 1) 휴대폰으로 만들기 + 그림 그리기
  const p = await kid(0, { width: 390, height: 844 }, true);
  await p.goto(ROOT + 'island-maker/'); await p.waitForSelector('.empty'); ok(/아직 친구들이 건/.test(await p.textContent('.empty')) && await p.locator('.frame').count() === 9, '빈 오락실: 예시 게임이 첫 화면에 바로 보여요'); await wide(p, '오락실'); await small(p, '오락실'); await shot(p, 'm1', true);
  await p.click('text=🔨 게임 만들기');
  for (const t of ['혼자 하기', '내 마음대로', '사방으로 걷기', '끝까지 버티기', '쫓아와요']) { await wide(p, t); await small(p, t); await opt(p, t); }
  await shot(p, 'm2', true); await opt(p, '내가 그리기');
  const cv = await p.locator('.paper canvas').boundingBox(); for (const [x, y, x2, y2] of [[.3, .2, .7, .2], [.7, .2, .7, .5], [.5, .5, .5, .9]]) { await p.mouse.move(cv.x + cv.width * x, cv.y + cv.height * y); await p.mouse.down(); await p.mouse.move(cv.x + cv.width * x2, cv.y + cv.height * y2, { steps: 8 }); await p.mouse.up(); }
  await wide(p, '그림판'); await small(p, '그림판'); await shot(p, 'm3', true); await p.click('text=이 그림으로 할래요');
  await opt(p, '로봇'); await opt(p, '숲'); await opt(p, '쉬움');
  await p.fill('#gname', '바보 게임'); await p.click('text=뚝딱 만들기'); ok(/속상한/.test(await p.textContent('.err')), '나쁜 말 이름은 막아요');
  await p.fill('#gname', '번개 대작전'); await wide(p, '이름'); await p.click('text=뚝딱 만들기'); await p.waitForSelector('.hang'); ok(await p.locator('.hang .btn').isEnabled() && !/🔒/.test(await p.textContent('.hang')), '이기지 않아도 바로 걸 수 있어요(자물쇠 없음)');
  await wide(p, '완성'); await small(p, '완성'); await p.click('text=시작하기'); await p.waitForTimeout(500); await shot(p, 'm4', true);
  await p.waitForSelector('.card.win'); ok(/이겼어요/.test(await p.textContent('.hang')), '이기면 알려 줘요');
  await p.click('text=반짝 별'); ok(await p.locator('.hang .btn').isEnabled(), '바꿔도 그대로 걸 수 있어요');
  await p.waitForTimeout(1000); const p1 = await kid(0, { width: 820, height: 1180 }, true); await p1.goto(ROOT + 'island-maker/'); await p1.click('text=만들던 게임 이어서'); ok(await p1.locator('text=번개 대작전').count() > 0, '다른 기기에서 이어서 만들어요'); await wide(p1, '태블릿'); await shot(p1, 't1', true);
  await p.click('text=시작하기'); await p.waitForSelector('.card.win'); await p.click('text=오락실에 걸기'); await p.waitForSelector('.frame'); await p.waitForTimeout(700); ok(/번개 대작전/.test(await p.textContent('.grid')), '오락실에 걸렸어요'); await shot(p, 'm5', true); await small(p, '걸린 뒤');
  // 다른 학교(앞글자가 다른 아이디) 친구가 건 게임은 안 보여요
  { call({ action: 'createAccounts', teacherKey: 't1', prefix: '해솔', from: 1, count: 1 }); const o = call({ action: 'accounts', teacherKey: 't1' }).accounts.find((x) => x.loginId === '해솔01'), oa = call({ action: 'login', loginId: o.loginId, pin: o.pin }), who = { loginId: oa.loginId, token: oa.token };
    const mine = call({ action: 'mkAll', teacherKey: 't1' }).list[0]; const put = call({ action: 'mkPut', ...who, title: '다른 학교 게임', data: JSON.stringify({ ...JSON.parse(mine.data), name: '다른 학교 게임' }) });
    await p1.goto(ROOT + 'island-maker/'); await p1.waitForSelector('.frame >> text=번개 대작전'); ok(put.ok && call({ action: 'mkAll', teacherKey: 't1' }).list.length === 2 && await p1.locator('text=다른 학교 게임').count() === 0, '다른 학교 친구 게임은 안 보여요'); }
  // 1-2) 로그인 없이 연 화면: 이 기기에 걸기, 로그인하고 걸기, 로그인이 풀렸을 때
  const make = async (q, nm) => { await q.click('text=🔨 게임 만들기'); for (const t of ['혼자 하기', '내 마음대로', '사방으로 걷기', '끝까지 버티기', '쫓아와요', '소방관', '로봇', '숲', '쉬움']) await opt(q, t); await q.fill('#gname', nm); await q.click('text=뚝딱 만들기'); await q.click('text=오락실에 걸기'); };
  const n = await kid(1, { width: 390, height: 844 }, true, false); await n.route('**/entry-playground/js/config.js', (q) => q.fulfill({ contentType: 'text/javascript', body: `export const CLASS_CONFIG = { endpoint: '${API}', classCode: 'c1' };` }));
  await n.goto(ROOT + 'island-maker/'); await make(n, '혼자 게임'); await n.waitForSelector('#login[open]'); await wide(n, '로그인 창'); await small(n, '로그인 창'); await shot(n, 'm5'); await n.click('#logLocal'); await n.waitForSelector('.frame >> text=혼자 게임'); ok(true, '로그인 없이도 이 기기에 걸려요');
  await n.reload(); await n.waitForSelector('.frame >> text=혼자 게임'); ok(true, '다시 열어도 남아 있어요');
  await make(n, '같이 게임'); await n.fill('#logId', accs[1].loginId); await n.fill('#logPin', '0'); await n.click('#logGo'); await n.waitForFunction(() => /맞지 않아요/.test(document.querySelector('#logSay').textContent)); ok(true, '틀린 비밀번호는 알려 줘요');
  await n.fill('#logPin', accs[1].pin); await n.click('#logGo'); await n.waitForSelector('.frame >> text=같이 게임'); ok(/번개 대작전/.test(await n.textContent('.grid')) && call({ action: 'mkAll', teacherKey: 't1' }).list.some((x) => x.title === '같이 게임'), '그 자리에서 로그인하면 바로 걸리고 친구 게임도 보여요');
  await n.click('#plaza'); await n.waitForURL(/entry-playground/); await n.waitForFunction(() => window.__pg?.me?.id, null, { timeout: 30000 }); ok(await n.locator('#loginForm').isHidden(), '광장으로 돌아가면 로그인이 이어져요'); await n.goto(ROOT + 'island-maker/');
  await n.evaluate(() => { const a = JSON.parse(localStorage.getItem('entry-playground.auth')); a.token = 'old'; localStorage.setItem('entry-playground.auth', JSON.stringify(a)); }); await n.reload(); await n.click('.empty .btn'); await n.fill('#logId', accs[1].loginId); await n.fill('#logPin', accs[1].pin); await n.click('#logGo'); await n.waitForSelector('.frame >> text=같이 게임'); ok(true, '로그인이 풀려도 다시 들어가요');
  await call({ action: 'mkHide', teacherKey: 't1', id: call({ action: 'mkAll', teacherKey: 't1' }).list.find((x) => x.title === '같이 게임').id });
  // 2) 특별 게임 여섯 가지가 열리고, 이긴 소식이 와요
  const s = await kid(0); s.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_/.test(m.text()) && errors.push(m.text()));
  for (const sp of ['tap', 'pong', 'brick', 'snake', 'race', 'tag']) {
    const g = { kind: 'sp', sp, hero: '공주', foeArt: '몬스터', good: '과자', place: '운동장', level: 'easy', name: '특별 ' + sp }; await s.goto('about:blank'); await s.goto(ROOT + 'island-maker/#g=' + Buffer.from(JSON.stringify(g)).toString('base64url'));
    const f = s.frameLocator('iframe.sp'); await f.locator('#startBtn').click(); await s.waitForTimeout(700); await shot(s, 'sp-' + sp, true); await wide(s, sp);
  }
  ok(true, '특별 게임 6가지가 열려요');
  await s.goto('about:blank'); await s.goto(ROOT + 'island-maker/'); await s.click('text=🔨 게임 만들기'); const yes = s.locator('#askYes'); if (await yes.isVisible()) await yes.click();
  await opt(s, '혼자 하기'); await opt(s, '탁구'); await opt(s, '닌자'); await opt(s, '교실'); await opt(s, '보통'); await s.click('text=뚝딱 만들기'); await s.frameLocator('iframe.sp').locator('#startBtn').click();
  await s.frames().find((q) => /special/.test(q.url())).evaluate(() => end('win', '이겼어요')); await s.waitForFunction(() => /이겼어요/.test(document.querySelector('.hang').textContent)); ok(await s.locator('.hang .btn').isEnabled(), '특별 게임도 걸 수 있어요');
  // 3) 친구가 배움섬 안에서 하고 👍 → 인기 작품관
  const k = await kid(1, undefined, false, false); await k.route('**/entry-playground/js/config.js', (q) => q.fulfill({ contentType: 'text/javascript', body: `export const CLASS_CONFIG = { endpoint: '${API}', classCode: 'c1' };` })); await k.goto(ROOT + 'entry-playground/?class=c1&api=' + encodeURIComponent(API)); await k.fill('#loginId', accs[1].loginId); await k.fill('#loginPin', accs[1].pin); await k.click('#btnLogin'); await k.waitForTimeout(1500); if (await k.locator('#btnEnterWorld').isVisible()) await k.click('#btnEnterWorld'); await k.waitForTimeout(2500); await shot(k, 'k0');
  await k.evaluate(() => window.__pg.openPlace('arcade')); await k.waitForTimeout(1200);
  if (!await k.locator('#stage iframe').count()) { throw new Error('실패: 배움섬에서 오락실이 안 열려요'); }
  const kf = k.frameLocator('#stage iframe'); await kf.locator('.frame .open').first().click(); await kf.locator('text=👍 재미있어요').click(); await kf.locator('text=👍 눌렀어요').waitFor(); ok(true, '배움섬 안에서 친구 게임을 하고 👍'); await shot(k, 'k1');
  await k.click('#btnExit'); await kf.locator('.hero').waitFor(); ok(await k.locator('#stage iframe').count() === 1, '게임 중 「나가기」는 게임만 끝나고 오락실로 돌아와요'); await k.click('#btnExit'); ok(await k.locator('#stage iframe').count() === 0, '오락실에서 「나가기」는 광장으로 가요'); await k.evaluate(() => window.__pg.openPlace('arcade')); await kf.locator('.hero').waitFor();
  await k.click('#btnOpen'); await k.waitForURL(/island-maker/); ok(k.context().pages().length === 1, '「크게 보기」는 같은 창에서 열려요'); await k.click('#plaza'); await k.waitForURL(/entry-playground/); await k.waitForFunction(() => window.__pg?.me?.id, null, { timeout: 30000 }); await k.evaluate(() => window.__pg.openPlace('arcade')); ok(true, '같은 창에서 광장으로 돌아와요(로그인 그대로)');
  await kf.locator('#plaza').click(); await k.waitForFunction(() => !document.querySelector('#stage iframe')); ok(true, '배움섬 창 안에서도 「광장으로」로 닫혀요'); await k.evaluate(() => window.__pg.openPlace('popular')); await k.waitForTimeout(1500); await shot(k, 'k2');
  ok(/번개 대작전/.test(await k.textContent('#frames')) && !/다른 학교 게임/.test(await k.textContent('#frames')), '인기 작품관에 우리 학교 것만 보여요'); await k.locator('#frames .frame').first().click(); await k.frameLocator('#stage iframe').locator('.say').waitFor(); ok(true, '인기 작품관에서 바로 열려요'); await k.waitForTimeout(500); await k.click('#btnExit'); ok(await k.locator('#stage iframe').count() === 0, '인기 작품관에서 연 게임은 나가면 작품관으로');
  // 4) 선생님이 내려요
  const t = await b.newPage(); t.on('pageerror', (e) => errors.push(e.message)); await t.route('https://script.google.com/**', (q) => q.fulfill({ status: 200, contentType: 'application/json', body: srv(q.request().postData() || '{}') }));
  call({ action: 'mkHide', teacherKey: 't1', id: 'mk_해솔01_1' });
  await t.goto(ROOT + 'entry-playground/teacher.html?class=c1&api=' + encodeURIComponent(API)); t.setDefaultTimeout(8000); await t.fill('#endpoint', API); await t.fill('#classCode', 'c1'); await t.fill('#teacherKey', 't1'); await t.click('#connect'); await t.locator('#mkLoad').click(); await t.waitForSelector('#mkTable tbody tr'); await t.locator('#mkSec').scrollIntoViewIfNeeded(); await shot(t, 'teacher');
  t.on('dialog', (d) => d.accept()); await t.click('#mkTable button'); await t.waitForFunction(() => /내렸어요/.test(document.querySelector('#mkState').textContent)); ok(call({ action: 'mkAll', teacherKey: 't1' }).list.length === 0, '선생님이 내렸어요');
  ok(!errors.length, '화면 오류 없음 ' + errors.join(' | '));
} catch (e) { console.log(e.message.split('\n').slice(0, 4).join('\n'), errors); process.exitCode = 1; } finally { await b.close(); }
