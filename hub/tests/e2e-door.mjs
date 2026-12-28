// 🚪 드나들기: 첫 화면 → 들어가기 → 앱 → 돌아오기 → 나가기 → 다른 아이. 태블릿을 여럿이 돌려 써도 섞이지 않아요
import { createRequire } from 'node:module';
import { loadHub } from './fake-gas.mjs';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/')('playwright'); }
const BASE = process.env.BASE || 'http://localhost:8765/', HUB = 'https://script.google.com/macros/s/TESTHUB/exec', SHOT = process.env.SHOT || '/tmp', hub = loadHub('t1'), errs = [];
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
const sc = hub.T({ action: 'schoolAdd', name: '[예시] 별빛초' }).schools[0].id, add = (o) => hub.T({ action: 'classAdd', school: sc, apps: ['picture-book'], ...o }).classes.at(-1).code;
const SP = add({ name: '1~2학년', kind: 'special', term: 'x' }), REG = add({ name: '3학년', kind: 'regular' }); hub.T({ action: 'classEdit', classCode: SP, season: 'winter' });
hub.T({ action: 'createAccounts', classCode: SP, prefix: '눈꽃', count: 2, pin: '2027' }); hub.T({ action: 'createAccounts', classCode: REG, prefix: '별빛', count: 2, pin: '2027' }); hub.T({ action: 'teacherAcc', loginId: '선생님', pin: '2027' });
const b = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), Q = 'hub=' + encodeURIComponent(HUB), U = `${BASE}hub/voyage/?${Q}`;
const [w, h] = (process.env.SIZE || '1024x768').split('x').map(Number); let net = true, p;
const c = await b.newContext({ viewport: { width: w, height: h } }); await c.route(/^https:\/\/script\.google\.com\//, (r) => { const q = JSON.parse(r.request().postData() || '{}'); return !net && q.action === 'kvSet' ? r.abort() : r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hub.call(q)) }); });
const tab = async () => { await p?.close(); p = await c.newPage(); p.setDefaultTimeout(40000); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(U); };
const shot = (n) => p.screenshot({ path: `${SHOT}/door-${n}-${w}.png` }), seen = (s) => p.waitForSelector(s), INN = '.lk,#goLand,.labs .lab';
const fill = async (id) => { await seen('#bbId'); await p.fill('#bbId', id); await p.fill('#bbPin', '2027'); await p.click('#bbGo'); }, inn = async () => { await p.locator(INN).first().waitFor(); if (await p.locator('.lk').count()) await p.click('#lkOk'); await seen('#tOut'); };
const inView = async (s) => { const r = await p.locator(s).boundingBox(); return r && r.x >= 0 && r.x + r.width <= w && r.y >= 0 && r.y + r.height <= h && r.height >= 48; };

for (const id of ['눈꽃01', '별빛01']) {
  await tab(); await fill(id); await inn(); await p.waitForTimeout(900); ok(await inView('#tOut') && await inView('#tPass'), `${id}: 들어가면 위에 「나가기」가 보여요`);
  ok(await p.evaluate(() => { const r = [...document.querySelectorAll('.top>*:not(.sp)')].map((e) => e.getBoundingClientRect()); return r.every((a, i) => !i || a.left >= r[i - 1].right - 1); }), '위쪽 단추가 겹치지 않아요'); await shot('in-' + (id < '별' ? 'a' : 'b'));
  await p.reload(); await inn(); ok(!(await p.locator('#agGo').count()), '새로 고치면 그대로 이어져요');
  await p.goto(`${BASE}games/picture-book/?${Q}`); await p.click('a[data-exit]'); await inn(); ok(!(await p.locator('#agGo').count()), '앱에서 「홈으로」를 누르면 바로 돌아와요');
  await p.goto(U); await seen('#agGo'); ok(true, '같은 탭에 주소를 다시 쳐도 첫 화면');
  await tab(); await seen('#agGo'); ok((await p.textContent('.again')).includes(id), '새로 열면 첫 화면이고, 누구로 들어와 있는지 보여요'); ok(await inView('#agGo') && await inView('#agNew'), '첫 화면 단추가 다 보여요'); await p.waitForTimeout(700); await shot('main');
  await p.click('#agGo'); await inn(); await p.click('#tOut'); await seen('#lvOk'); await shot('ask'); await p.click('#lvNo'); ok(!(await p.locator('#lvOk').count()), '「계속 하기」는 그대로 남아요');
  await p.click('#tOut'); await p.click('#lvOk'); await seen('#bbId'); ok(await p.isVisible('#bbId') && !(await p.locator('#agGo').count()), '나가면 아이디를 넣는 첫 화면'); await shot('out');
  ok(await p.evaluate(() => !(JSON.parse(localStorage.getItem('bb.account') || '{}').token)), '이 기기에서 계정이 지워져요');
}
// 다른 아이디로 / 저장이 안 될 때
await fill('눈꽃01'); await inn(); await tab(); await seen('#agNew'); await p.click('#agNew'); await fill('눈꽃02'); await inn(); ok(await p.evaluate(() => JSON.parse(localStorage.getItem('bb.account')).loginId) === '눈꽃02', '다른 아이디로 들어가기');
// 같이 들어온 우리 반 친구만 마을에 보여요
const st = await p.evaluate(async () => (await (await import('/hub/account.js')).Account.call({ action: 'hello', place: 'home' })).friends); ok(st.length === 0, '나간 친구는 바로 사라져요(지금은 나 혼자)');
{ const r = hub.call({ action: 'login', loginId: '눈꽃01', pin: '2027' }), me = { classCode: SP, loginId: '눈꽃01', token: r.token }; hub.call({ action: 'kvSet', key: 'world.눈꽃01', value: JSON.stringify({ nick: '눈송이' }), ...me }); hub.call({ action: 'hello', place: 'lesson', ...me }); }
const two = await p.evaluate(async () => (await (await import('/hub/account.js')).Account.call({ action: 'hello', place: 'home' })).friends); ok(two.length === 1 && two[0].nick === '눈송이' && /^\d{8}$/.test(two[0].look) && !JSON.stringify(two).includes('눈꽃'), '친구가 들어오면 별명과 꾸민 모습만 와요(아이디는 없어요)');
await p.reload(); await inn(); await p.waitForTimeout(2500); await shot('friend');
// 인터넷이 끊겨도 한 것이 사라지지 않아요
net = false; await p.click('#tPass'); await p.click('.nick'); await p.fill('.write input', '초코'); await p.click('.write .bt'); await p.waitForTimeout(300); await p.reload(); await inn(); await p.click('#tOut'); await p.click('#lvOk'); await p.waitForFunction(() => document.querySelector('#lvOk')?.textContent === '그래도 나가기'); ok(true, '저장이 덜 됐으면 나가기 전에 알려 줘요'); await shot('slow'); await p.click('#lvOk'); await seen('#bbId');
net = true; await fill('눈꽃02'); await inn(); await p.waitForTimeout(800); ok(hub.props.get(`k:${SP}:kv_world.눈꽃02`).includes('초코'), '다시 들어오면 못 한 저장을 이어서 해요');
// 앱 안에서 나갔으면 마을이 아니라 첫 화면으로
await p.evaluate(() => document.querySelector('.lab[data-k=work]').click()); await seen('.inapp header .bt'); await p.evaluate(() => localStorage.setItem('bb.account', '{}')); await p.click('.inapp header .bt'); await seen('#bbId'); ok(true, '앱 안에서 로그아웃하고 돌아오면 첫 화면'); await fill('눈꽃02'); await inn();
// 선생님
await p.click('#tOut'); await p.click('#lvOk'); await fill('선생님'); await seen('.bb-acc .pick'); await p.click('.bb-acc .pick >> nth=0'); await inn(); await tab(); await seen('#agPick'); ok(/별빛초.*1~2학년/.test(await p.textContent('.again')), '선생님: 어느 학교 반인지 첫 화면에 보여요'); await p.waitForTimeout(500); await shot('teacher');
await p.click('#agPick'); await p.click('.bb-acc .pick >> nth=1'); await inn(); ok(/3학년/.test(await p.textContent('#bb-teacher')), '선생님: 다른 반 고르기'); await p.click('#tOut'); await p.click('#lvOk'); await seen('#bbId'); ok(await p.isVisible('#bbId') && !(await p.locator('#bb-teacher').count()), '선생님도 나가면 첫 화면');
await b.close(); ok(!errs.length, '화면 오류 0건 ' + errs.join('|'));
