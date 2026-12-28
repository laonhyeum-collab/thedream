// 선생님 계정으로 학생 화면에 들어가기: 언제나 학교·반을 고르고, 들어간 뒤에도 어느 학교 반인지 보여요
import { createRequire } from 'node:module';
import { loadHub } from './fake-gas.mjs';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/')('playwright'); }
const BASE = process.env.BASE || 'http://localhost:8765/', HUB = 'https://script.google.com/macros/s/TESTHUB/exec', SHOT = process.env.SHOT || '/tmp', hub = loadHub('t1'), ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
let st = hub.T({ action: 'schoolAdd', name: '[예시] 별빛초' }); st = hub.T({ action: 'schoolAdd', name: '[예시] 달빛초' }); const [A, B] = st.schools.map((s) => s.id);
for (const [s, n, a] of [[A, '1~2학년', 'picture-book'], [A, '3~4학년', 'game-workshop'], [B, '1~2학년', 'lego-note-e']]) st = hub.T({ action: 'classAdd', school: s, name: n, kind: 'special', term: '겨울방학', apps: [a] });
hub.T({ action: 'teacherAcc', loginId: '선생님', pin: '2027' }); const L = st.classes;
const b = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
const c = await b.newContext({ viewport: { width: 1024, height: 768 } }); await c.route(/^https:\/\/script\.google\.com\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hub.call(JSON.parse(r.request().postData() || '{}'))) }));
let p; const tab = async () => { p = await c.newPage(); p.setDefaultTimeout(30000); p.on('pageerror', (e) => errs.push(e.message)); }; await tab(); const U = `${BASE}hub/voyage/?hub=${encodeURIComponent(HUB)}`, shot = (n) => p.screenshot({ path: `${SHOT}/${n}.png` });
const login = async () => { await p.waitForSelector('#bbId'); await p.fill('#bbId', '선생님'); await p.fill('#bbPin', '2027'); await p.click('#bbGo'); };
const inside = async (cls) => { await p.waitForSelector('.lk,.lab'); if (await p.locator('.lk').count()) await p.click('#lkOk'); await p.waitForSelector('.lab'); const t = await p.textContent('#bb-teacher'); ok(t.includes(cls), '들어간 반이 보여요: ' + t); };
await p.goto(U); await login(); await p.waitForSelector('.bb-acc .pick'); ok(await p.locator('.bb-acc .pick').count() === 3, '처음 로그인: 학교마다 반 목록'); await shot('ti-1'); await p.click('.bb-acc .pick >> nth=0'); await inside('별빛초 · 1~2학년'); await shot('ti-2');
await p.reload(); await inside('별빛초 · 1~2학년'); await p.close(); await tab(); await p.goto(U); await p.waitForSelector('#agPick'); ok(/별빛초/.test(await p.textContent('.again')), '새로 열면 첫 화면에 지금 반이 보여요'); await p.click('#agPick'); await p.waitForSelector('.bb-acc .pick'); await shot('ti-3'); const pick = await p.locator('.bb-acc .pick').count(); ok(pick === 3, '다시 열어도 어느 학교 반으로 볼지 먼저 물어요'); ok((await p.textContent('.bb-acc')).includes('지금'), '지난번에 본 반이 표시돼요'); await p.click('.bb-acc .pick >> nth=2'); await inside('달빛초 · 1~2학년');
await p.click('#bb-teacher'); await p.waitForSelector('.bb-acc .pick'); await p.click('.bb-acc .pick >> nth=1'); await p.waitForTimeout(800); await inside('별빛초 · 3~4학년');
await p.goto(U + '&class=' + L[2].code, { referer: BASE + 'hub/teacher/' }); await inside('달빛초 · 1~2학년'); await p.evaluate(() => localStorage.clear()); await p.goto(U + '&class=' + L[0].code); await login(); await inside('별빛초 · 1~2학년'); ok(true, '반 주소(교실 관리의 아이 화면)로 오면 그 반으로 바로');
await b.close(); ok(!errs.length, '화면 오류 0건 ' + errs.join('|'));
