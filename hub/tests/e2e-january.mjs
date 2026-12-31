// 1월 특강 처음부터 끝까지(가짜 저장소): 선생님이 두 학교 반을 만들고 차시를 고르면 아이 마을에 그 차시 편지와 앱이 나와요
//   BASE=http://localhost:8765/ SHOT=폴더 ONLY=maggok|spike|all|edit node hub/tests/e2e-january.mjs
import { createRequire } from 'node:module';
import { loadHub } from './fake-gas.mjs';
import { courseOf, sheetOf, toolOf, lessonName } from '../course/special/index.js';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/')('playwright'); }
const BASE = process.env.BASE || 'http://localhost:8765/', HUB = 'https://script.google.com/macros/s/TESTHUB/exec', SHOT = process.env.SHOT || '/tmp', only = process.env.ONLY || '';
const hub = loadHub('t1'), ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
const b = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), errs = []; let old = false;
async function open(vp) {
  const c = await b.newContext({ viewport: vp, hasTouch: true });
  await c.route(/^https:\/\/script\.google\.com\//, (r) => { const q = JSON.parse(r.request().postData() || '{}'); let d = old && /^(sheet|mySheet)/.test(q.action) ? { ok: false, error: '모르는 요청이에요' } : hub.call(q); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d) }); });
  const p = await c.newPage(); p.setDefaultTimeout(60000); c.on('page', (x) => x.on('pageerror', (e) => errs.push(e.message))); p.on('pageerror', (e) => errs.push(e.message + ' @' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); }); p.on('dialog', (d) => d.accept()); return p;
}
const shot = async (p, n) => { await p.waitForTimeout(700); await p.screenshot({ path: `${SHOT}/${n}.png` }); };
const url = (x) => `${BASE}${x}?hub=${encodeURIComponent(HUB)}`;
// 선생님: 묶음 단추 두 번이면 두 학교 반이 생겨요
const t = await open({ width: 1280, height: 860 }); await t.goto(url('hub/teacher/')); await t.fill('#tkey', 't1'); await t.click('#enter'); await t.waitForSelector('#tabs:not([hidden])'); await t.click('[data-tab=special]');
while (await t.locator('.preset button').count()) { const n = await t.locator('.preset button').count(); await t.click('.preset button >> nth=0'); await t.waitForFunction((k) => document.querySelectorAll('.preset button').length < k, n); }
const C = hub.T({ action: 'hubState' }).classes, of = (app) => C.find((c) => c.apps[0] === app); ok(C.length === 5, '두 학교 특강 반 다섯 개'); await t.waitForFunction(() => [...document.querySelectorAll('.today .hint')].every((x) => x.textContent)); await t.screenshot({ path: `${SHOT}/t1-special.png`, fullPage: true });
C.forEach((c, i) => hub.T({ action: 'createAccounts', classCode: c.code, prefix: '시험' + 'abcde'[i], count: 3, pin: '2027' }));
const card = (c) => t.locator('#specials .cls', { hasText: '반 코드 ' + c.code }), key = (c, id) => JSON.parse(hub.props.get(`k:${c.code}:kv_world.${id}`) || '{}');
const saved = async (f, m) => { for (let i = 0; i < 40 && !f(); i++) await t.waitForTimeout(250); ok(f(), m); };
async function login(p, id) { await p.waitForSelector('#bbId'); await p.fill('#bbId', id); await p.fill('#bbPin', '2027'); await p.click('#bbGo'); await p.waitForSelector('.lk'); await p.click('#lkOk'); await p.waitForSelector('.lk', { state: 'detached' }); await p.waitForSelector('.lab'); }
const again = async (p, n) => { await p.reload(); await p.waitForFunction((x) => document.querySelector('.today')?.textContent.startsWith(x), n); };
async function letter(p, S, n) {   // 우체국에서 편지를 열고 문제를 모두 풀어요
  await p.click('#gGo'); await p.waitForSelector('.near', { timeout: 60000 }); ok((await p.textContent('#nGo')).includes('활동지'), '우체국에 오늘 활동지가 와 있어요'); await p.click('#nGo'); await p.waitForSelector('.choices');
  for (const [i, q] of S.entries()) { ok((await p.textContent('.sheet .q')) === q.q, `문제 ${i + 1}: ${q.q}`); if (i === 0) { await p.click(`.choices button >> nth=${(q.answer + 1) % q.choices.length}`); ok((await p.textContent('.fb')).includes('다시'), '틀리면 다시 생각해요'); } if (i === 0 && n) await shot(p, n + '-q'); await p.click(`.choices button >> nth=${Math.max(0, q.answer)}`); if (q.why) { if (i === 0 && n) await shot(p, n + '-why'); await p.click('.sheet .go'); } else await p.waitForTimeout(900); }
  await p.waitForFunction(() => document.querySelector('.sheet h2')?.textContent.includes('다 풀었')); await p.click('.sheet .go'); await p.waitForSelector('#nBack'); await p.click('#nBack'); await p.waitForSelector('#guide:not(.near)');
}
async function tool(p, want, sel, n) {   // 만들기 공방에서 그 차시 앱
  await p.waitForTimeout(1200); await p.click('.lab[data-k=work]', { force: true }); await p.waitForSelector('.inapp iframe', { timeout: 60000 }); const f = await (await p.$('.inapp iframe')).contentFrame(); await f.waitForSelector(sel, { timeout: 60000 }); ok(f.url().includes(want), '만들기 공방: ' + want); if (n) await shot(p, n); await p.click('.inapp header .bt'); await p.waitForSelector('.lab');
}
const fits = async (p, m) => ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && [...document.querySelectorAll('#ui button,.sheet button')].every((e) => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1); })), m);
const PC = { width: 1280, height: 800 }, TAB = { width: 1024, height: 768 }, TEL = { width: 390, height: 844 };
async function lesson(c, n) { await card(c).locator('[data-t=week]').selectOption(String(n)); await t.waitForFunction(([code, k]) => [...document.querySelectorAll('#specials .cls')].find((x) => x.textContent.includes(code))?.querySelector('[data-t=week]').value === k && !document.querySelector('[data-t]:disabled'), [c.code, String(n)]); ok(hub.T({ action: 'hubState' }).classes.find((x) => x.code === c.code).week === n, `선생님: ${n}번째로 바꿨어요`); }

if (!only || only === 'maggok') for (const [app, n, vp, id, sel] of [['picture-book', 3, TAB, '시험a01', 'body'], ['game-workshop', 3, PC, '시험b01', 'body'], ['app-invent', 2, TEL, '시험c01', 'body']].filter((x) => !process.env.APP || process.env.APP === x[0])) {
  const c = of(app), co = courseOf(c), p = await open(vp); await lesson(c, n); await p.goto(url('hub/voyage/') + '&class=' + c.code); await login(p, id); ok((await p.textContent('.today')).startsWith(lessonName(co, n)), '마을에 오늘 차시: ' + lessonName(co, n)); await fits(p, '마을이 한 화면에 들어와요'); await shot(p, app + '-town');
  await letter(p, await sheetOf(co, n), app); await saved(() => key(c, id)['w' + n]?.done, '계정에 그 차시로 저장돼요'); await tool(p, toolOf(co, n).path, sel, app + '-app'); await saved(() => key(c, id)['w' + n]?.app, '앱을 연 것도 저장돼요');
  if (co.lessons[n - 1].tv) { const [tv] = await Promise.all([t.context().waitForEvent('page'), card(c).locator('a', { hasText: 'TV 교안' }).click()]); await tv.waitForSelector('h1,h2'); ok(tv.url().includes(co.lessons[n - 1].tv), 'TV 교안이 열려요'); await tv.waitForTimeout(800); await tv.keyboard.press('End'); await tv.close(); } else ok(await card(c).locator('a', { hasText: 'TV 교안' }).count() === 0, '교안이 없는 과정은 단추가 없어요');
  if (app === 'picture-book') {   // 들어와 있는 아이의 마을이 저절로 다음 차시로 바뀌어요
    await card(c).locator('[data-t=port]').click(); await card(c).locator('[data-t=next]').waitFor(); await t.screenshot({ path: `${SHOT}/t2-done.png` }); await card(c).locator('[data-t=next]').click(); await card(c).locator('[data-t=port].main').waitFor();
    await p.waitForFunction((x) => document.querySelector('.today')?.textContent.startsWith(x), lessonName(co, 4), { timeout: 60000 }); ok(true, '30초 안에 아이 마을이 다음 차시로 바뀌어요'); await shot(p, 'next-lesson'); ok(await p.locator('.lab.on[data-k=post]').count() === 1, '새 편지가 와 있어요'); ok(key(c, id).w3.done && !key(c, id).w4?.done, '지난 차시 기록은 그대로');
  }
  await p.context().close();
}
if (!only || only === 'spike') for (const [app, vp, id] of [['lego-note-e', TEL, '시험d01'], ['lego-note-p', TAB, '시험e01']]) {
  const c = of(app), co = courseOf(c), p = await open(vp); await lesson(c, 1); await p.goto(url('hub/voyage/') + '&class=' + c.code); await login(p, id); await shot(p, app + '-town'); await letter(p, await sheetOf(co, 1), app); await saved(() => key(c, id).w1?.done, '1회차 활동지 저장'); await p.click('#gGo'); await p.waitForSelector('.make', { timeout: 60000 }); await shot(p, app + '-make'); for (const b of await p.locator('[data-m]').all()) await b.click(); ok((await p.textContent('.make .fb')).includes('다 만들었'), '만들기 회차 공방: 오늘 만들 것과 확인'); await saved(() => key(c, id).w1.app, '다 만든 것도 저장돼요'); await p.click('#mBack'); await p.waitForFunction(() => document.querySelector('.today').textContent.includes('끝'));
  await lesson(c, 2); await again(p, lessonName(co, 2)); ok(await p.locator('.lab.on[data-k=work]').count() === 1, '놀이 미션 회차에는 공방이 먼저예요'); await shot(p, app + '-mission'); await tool(p, toolOf(co, 2).path.split('?')[1], '#top:not([hidden]),#next', app + '-note'); ok(true, '로그인하지 않고 그날 발명 노트가 열려요');
  await lesson(c, 10); await card(c).locator('[data-t=port]').click(); await card(c).locator('.today .tag').waitFor(); await p.reload(); await p.waitForSelector('.lab'); await p.click('#tPass'); await p.waitForSelector('.lamps'); ok(await p.locator('.lamps .on').count() === 8, '마지막 회차를 마치면 등불이 모두 켜져요'); await p.context().close();
}
if (!only || only === 'all') for (const c of C.filter((x) => !process.env.APP || process.env.APP.split(',').includes(x.apps[0]))) {   // 모든 차시(APP=picture-book 처럼 나눠 돌려도 돼요): 편지 문제와 공방이 내용 파일 그대로 나와요
  const co = courseOf(c), id = `시험${'abcde'[C.indexOf(c)]}02`, p = await open(PC); await p.goto(url('hub/voyage/') + '&class=' + c.code); await login(p, id);
  for (let n = 1; n <= co.lessons.length; n++) { hub.T({ action: 'classEdit', classCode: c.code, week: n }); await again(p, lessonName(co, n)); const S = await sheetOf(co, n), T = toolOf(co, n); if (!(T || co.lessons[n - 1].make) !== !(await p.locator('.lab[data-k=work]').count())) ok(false, lessonName(co, n) + ' 공방'); if (S.length) { await p.evaluate(() => document.querySelector('.lab[data-k=post]').click()); await p.waitForSelector('.near', { timeout: 60000 }); await p.click('#nGo'); await p.waitForSelector('.choices'); if ((await p.textContent('.sheet .q')) !== S[0].q) ok(false, lessonName(co, n) + ' 편지'); } console.log('✓ ' + lessonName(co, n)); }
  await p.context().close();
}
if (!only || only === 'edit') {
  const c = of('game-workshop'), co = courseOf(c), p = await open(TAB); await lesson(c, 4); await p.goto(url('hub/voyage/') + '&class=' + c.code); await login(p, '시험b03'); await letter(p, await sheetOf(co, 4));
  await card(c).locator('[data-t=sheet]').click(); await t.waitForSelector('#sheetBox[open]'); await shot(t, 't3-edit'); await t.fill('.qedit[data-i="0"] [data-k=q]', '[예시] 오늘 내 게임을 해 볼 친구는 몇 명일까요?'); await t.fill('.qedit[data-i="0"] [data-c="1"]', ''); await t.click('#sheetOk'); ok((await t.textContent('#sheetSay')) === '', '비운 보기는 빼고 저장해요'); await t.waitForSelector('#sheetBox', { state: 'hidden' });
  const S = hub.T({ action: 'sheetGet', classCode: c.code, n: 4 }).sheet; ok(S.length === 3 && S[0].choices.length === 2 && S[0].answer === 1, '정답 자리도 맞게 옮겨져요'); await t.waitForFunction(() => document.querySelector('#specials').textContent.includes('고친 것')); await shot(t, 't4-edited');
  await p.waitForFunction(() => document.querySelector('.lab.on')?.dataset.k === 'post', null, { timeout: 60000 }); ok(true, '들어와 있는 아이에게 새 편지가 와요'); await letter(p, S); await saved(() => key(c, '시험b03').w4?.v && key(c, '시험b03').w4.done, '바꾼 활동지로 다시 저장돼요');
  await card(c).locator('[data-t=sheet]').click(); await t.click('#sheetAdd'); await t.click('#sheetOk'); ok((await t.textContent('#sheetSay')).includes('4번'), '빈 문제는 알려 줘요'); await t.click('#sheetReset'); await t.waitForSelector('#sheetBox', { state: 'hidden' }); ok(hub.T({ action: 'sheetGet', classCode: c.code, n: 4 }).sheet === null, '처음 활동지로 돌아가요');
  old = true; await card(c).locator('[data-t=sheet]').click(); await t.click('#sheetOk'); await t.waitForFunction(() => document.querySelector('#sheetSay').textContent.includes('배포')); ok(true, '저장소가 예전 것이면 알려 줘요'); await shot(t, 't5-old'); await t.click('#sheetClose'); old = false;
  await t.click('[data-tab=plan]'); await t.waitForSelector('#plans .today'); await t.screenshot({ path: `${SHOT}/t6-plan.png`, fullPage: true }); await card(c).count(); await t.setViewportSize(TEL); await t.click('[data-tab=special]'); await t.screenshot({ path: `${SHOT}/t7-phone.png`, fullPage: true }); ok(await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '휴대폰에서 옆으로 넘치지 않아요'); await p.context().close();
}
await b.close(); ok(errs.length === 0, '화면 오류 0건 ' + errs.slice(0, 5).join(' | '));
