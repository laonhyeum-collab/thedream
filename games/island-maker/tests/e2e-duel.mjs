// 친구랑 한판! 직접 해 보기(수동): e2e.mjs 와 같은 방법으로  node games/island-maker/tests/e2e-duel.mjs
// 주문서 → 그림자 남기기 → 걸기 → 친구가 그림자와 겨루기 → 넷이서 글쇠·손가락으로 하기 → 나가기까지 봐요.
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
  const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errors.push(e.message)); return p;
}
const shot = (p, n, full = false) => SHOT && p.screenshot({ path: `${SHOT}/${n}.png`, fullPage: full });
const wide = async (p, m) => { const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) throw new Error(`실패: ${m} 가로로 ${w}px 넘쳐요`); };
const small = async (p, m) => { const l = await p.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.offsetParent && (x.offsetHeight < 47.5 || x.offsetWidth < 47.5)).map((x) => x.textContent + x.offsetWidth + 'x' + x.offsetHeight)); if (l.length) throw new Error(`실패: ${m} 작은 단추 ${l}`); };
const opt = (p, t) => p.locator('.opt', { hasText: t }).first().click();

const start = (p) => p.waitForFunction(() => globalThis.__duel && !__duel.S().wait, null, { timeout: 45000 });
const auto = (p, t) => p.evaluate(async (t) => { const R = await import('./js/duel/race.js'), S = __duel.S(), m = S.p.map(() => ({})); while (!S.over && S.t < t) R.stepRace(S, S.p.map((q) => R.raceBot(S, q, m[q.i], 1 / 60)), 1 / 60); }, t);   // 느린 컴퓨터라 계산만 빨리 감아요
const press = (p, sel, on, id = 1) => p.evaluate(([sel, on, id]) => document.querySelector(sel).dispatchEvent(new PointerEvent(on ? 'pointerdown' : 'pointerup', { bubbles: true, cancelable: true, pointerId: id })), [sel, on, id]);
try {
  if (process.argv[2] !== '2') {
  const p = await kid(0); await p.addInitScript(() => { globalThis.__duelTest = 1; }); await p.goto(ROOT + 'island-maker/'); await p.click('text=🔨 게임 만들기');
  await opt(p, '친구랑 하기'); await wide(p, '대결'); await small(p, '대결'); ok(await p.locator('.opt').count() === 11 && await p.locator('h3', { hasText: '경주' }).count() === 1, '경주 8가지 + 배틀 3가지'); await p.waitForTimeout(500); await shot(p, 'o1', true);
  await opt(p, '자동차 경주'); await opt(p, '마을'); ok(await p.locator('.nav .go').isDisabled(), '아이템 세 개는 골라야 해요'); for (const t of ['로켓 신발', '바나나 껍질', '방패', '자리 바꾸기']) await opt(p, t); await wide(p, '아이템'); await small(p, '아이템'); await shot(p, 'o2', true); await p.click('text=이 아이템으로 할래요');
  await opt(p, '쉬움'); await p.fill('#gname', '번개 경주'); await p.click('text=뚝딱 만들기'); await p.waitForSelector('.duel-go'); await p.waitForTimeout(1200); await wide(p, '완성'); await shot(p, 'o3', true);
  await p.click('text=그림자 경주'); await p.click('.duel-go'); await start(p); ok(await p.evaluate(() => __duel.S().p.length === 1 && __duel.S().solo), '그림자는 혼자 달려요'); await auto(p, 200); await p.waitForSelector('.duel-end', { timeout: 20000 }); ok(/내 기록/.test(await p.textContent('.duel-end')), '내 기록이 나와요'); await p.click('text=사람 바꾸기'); ok(/그림자 .*초/.test(await p.textContent('.hang')), '그림자가 게임에 남아요');
  await p.click('text=오락실에 걸기'); await p.waitForSelector('.frame'); await p.waitForTimeout(900); ok(/번개 경주/.test(await p.textContent('.grid')), '오락실에 걸렸어요'); await shot(p, 'o4', true);
  const q = await kid(1); await q.addInitScript(() => { globalThis.__duelTest = 1; }); await q.goto(ROOT + 'island-maker/'); await q.locator('.frame .open', { hasText: '번개 경주' }).click(); await q.click('text=그림자 경주'); await q.click('.duel-go'); await start(q); await q.waitForTimeout(400); ok(/의 그림자/.test(await q.textContent('.ar-rows')), '친구 그림자와 겨뤄요'); await auto(q, 6); await q.waitForTimeout(900); await shot(q, 'g1'); await auto(q, 200); await q.waitForSelector('.duel-end', { timeout: 20000 }); ok(await q.locator('.duel-end li').count() === 2, '결과에 그림자도 나와요'); await shot(q, 'g2');
  await q.evaluate(() => window.islandBack()); await q.waitForSelector('.hero'); ok(await q.locator('.duel').count() === 0, '나가기를 누르면 오락실로 돌아와요');
  } else {
  // 넷이서: 글쇠 네 벌이 따로 먹고, 화면 단추도 함께 눌려요
  const g = { kind: 'duel', duel: 'run', place: '운동장', items: ['rocket', 'shield', 'star'], level: 'easy', name: '넷이서', seed: 1 }, r = await kid(0, { width: 1180, height: 820 }, false, false); await r.addInitScript(() => { globalThis.__duelTest = 1; }); const open = async (g) => { await r.goto('about:blank'); await r.goto(ROOT + 'island-maker/#g=' + Buffer.from(JSON.stringify(g)).toString('base64url')); await r.waitForSelector('.duel-go'); };
  await open(g); await r.click('.duel-modes button:has-text("4명")'); ok(await r.locator('.duel-kid').count() === 4, '네 명이 저마다 캐릭터를 골라요'); const b0 = await r.locator('.duel-kid img').first().getAttribute('src').catch(() => ''); await r.locator('.duel-kid .btn').nth(1).click(); await r.waitForTimeout(1500); ok(await r.locator('.duel-kid img').first().getAttribute('src') !== b0, '캐릭터를 바꿔요'); await wide(r, '넷'); await small(r, '넷'); await shot(r, 'f1', true);
  await r.click('.duel-go'); await start(r); const at = () => r.evaluate(() => __duel.S().p.map((p) => p.x)), x0 = await at(); for (const k of ['a', 'ArrowRight', 'j', 'l']) await r.keyboard.down(k); await r.waitForTimeout(700); const x = (await at()).map((v, i) => v - x0[i]); ok(x[0] < -0.3 && x[1] > 0.6, '글쇠 네 벌이 저마다 먹어요 ' + x.map((v) => v.toFixed(1))); for (const k of ['a', 'ArrowRight', 'j', 'l']) await r.keyboard.up(k);
  const y0 = await r.evaluate(() => { const l = __duel.S().p; l.forEach((p, i) => { p.x = [0, -4, 5, 2.6][i]; p.z += i * 4; p.vx = 0; }); return l.map((p) => p.x); }); await press(r, '.at0 .pad-b', true, 1); await press(r, '.at3 .pad-b', true, 2); await r.waitForTimeout(600); const y = (await at()).map((v, i) => v - y0[i]); ok(y[0] < -0.5 && y[3] < -0.5, '화면 단추 두 개를 함께 눌러요'); await press(r, '.at0 .pad-b', false, 1); await press(r, '.at3 .pad-b', false, 2);
  await r.evaluate(() => { const p = __duel.S().p[1]; p.item = 'rocket'; p.stun = 0; }); await r.keyboard.press('ArrowDown'); await r.waitForTimeout(500); ok(await r.evaluate(() => __duel.S().p[1].boost > 0), '아이템 글쇠로 로켓을 써요'); await shot(r, 'f2');
  await r.click('text=편안한 화면'); await r.click('text=그만하기'); await r.waitForSelector('.duel-go'); ok(await r.locator('.duel').count() === 0, '그만하면 고르는 화면으로 와요');
  await open({ ...g, duel: 'push', place: '우주' }); await r.click('.duel-modes button:has-text("2명")'); await r.click('.duel-go'); await start(r); const z = await r.evaluate(() => __duel.S().p.map((p) => [p.x, p.z])); const sb = await r.locator('.at0 .stick').boundingBox(); await r.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await r.mouse.down(); await r.mouse.move(sb.x + sb.width * 0.95, sb.y + sb.height / 2); await r.keyboard.down('ArrowUp'); await r.waitForTimeout(600); const w = await r.evaluate(() => __duel.S().p.map((p) => [p.x, p.z])); await r.mouse.up(); await r.keyboard.up('ArrowUp'); ok(w[0][0] > z[0][0] + 0.8 && w[1][1] < z[1][1] - 0.8, '동그란 조종기와 글쇠로 움직여요'); await shot(r, 'f3');
  }
  ok(!errors.length, '화면 오류 없음 ' + errors.join(' | '));
} catch (e) { console.log(e.message.split('\n').slice(0, 4).join('\n'), errors); process.exitCode = 1; } finally { await b.close(); }
