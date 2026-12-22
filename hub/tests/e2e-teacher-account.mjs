// 선생님 계정 시험: 만들기 → 학생 사이트 로그인 → 반 고르기 → 반 바꾸기 · 반 카드의 「학생 화면 보기」
// 실행: 저장소 맨 위에서 python3 -m http.server 8765 를 켜고 node hub/tests/e2e-teacher-account.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { loadHub } from './fake-gas.mjs';
const BASE = process.env.BASE || 'http://localhost:8765/', HUB = 'https://script.google.com/macros/s/TESTHUB/exec', SHOT = process.env.SHOT || '', Q = 'hub=' + encodeURIComponent(HUB);
const hub = loadHub('t1'), ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
for (const [n, apps] of [['마곡초', ['picture-book']], ['산양초', ['lego-note-e']]]) { const st = hub.T({ action: 'schoolAdd', name: n }); for (const c of ['1-2학년', '3-6학년']) hub.T({ action: 'classAdd', school: st.schools.at(-1).id, name: c, kind: 'special', apps }); }
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const open = async (vp) => { const c = await browser.newContext({ viewport: vp }); await c.route(/^https:\/\/script\.google\.com\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hub.call(JSON.parse(r.request().postData() || '{}'))) })); c.on('page', (p) => p.on('pageerror', (e) => { console.log('pageerror', e.message); process.exitCode = 1; })); return c.newPage(); };
const shot = (p, n) => (SHOT ? p.screenshot({ path: `${SHOT}/${n}.png` }) : null);
const t = await open({ width: 1200, height: 900 });
await t.goto(BASE + 'hub/teacher/?' + Q); await t.fill('#tkey', 't1'); await t.click('#enter'); await t.waitForSelector('#tabs:not([hidden])');
await t.click('[data-tab=special]'); await t.locator('#specials [data-a=see]').first().click(); await t.waitForSelector('#teaBox', { state: 'visible' }); ok(true, '선생님 계정이 없으면 만드는 곳으로 가요');
await t.waitForFunction(() => /아직 없어요/.test(document.querySelector('#teaSay').textContent)); await t.fill('#teaPin', '9876'); await t.click('#teaForm .btn.main'); await t.waitForFunction(() => /저장했어요/.test(document.querySelector('#teaSay').textContent)); ok(true, '선생님 계정을 만들어요'); await shot(t, 'make');
await t.click('[data-tab=special]'); const [s] = await Promise.all([t.context().waitForEvent('page'), t.locator('#specials .school').nth(1).locator('[data-a=see]').first().click()]);
await s.waitForSelector('#bb-teacher', { timeout: 30000 }); ok(/산양초 1-2학년/.test(await s.getAttribute('#bb-teacher', 'title')), '반 카드에서 누르면 로그인 없이 그 반 학생 화면'); ok(!(await t.$('#bb-teacher')), '선생님 앱에는 표가 없어요'); await s.close();
// 다른 기기에서 아이디로
for (const [vp, tag] of [[{ width: 1180, height: 820 }, 'pc'], [{ width: 390, height: 844 }, 'phone']]) {
  const p = await open(vp); await p.goto(`${BASE}hub/spike/note.html?id=e02&${Q}`); await p.fill('#bbId', '선생님'); await p.fill('#bbPin', '9876'); await p.click('#bbGo');
  await p.waitForSelector('.bb-acc [data-c]'); ok((await p.$$('.bb-acc [data-c]')).length === 4, '모든 학교·반이 나와요'); await shot(p, tag + '-pick');
  await p.locator('.bb-acc [data-c]').nth(2).click(); await p.waitForSelector('#bb-teacher'); ok(/산양초 1-2학년/.test(await p.getAttribute('#bb-teacher', 'title')), '고른 반으로 들어가요'); await shot(p, tag + '-in');
  await p.click('#bb-teacher'); await p.locator('.bb-acc [data-c]').nth(1).click(); await p.waitForFunction(() => /마곡초 3-6학년/.test((document.querySelector('#bb-teacher') || {}).title || '')); ok(true, '반을 바꿔요');
  const c2 = hub.T({ action: 'hubState' }).classes[2].code; await p.goto(`${BASE}hub/spike/note.html?id=e02&class=${c2}&${Q}`); await p.waitForSelector('#bb-teacher'); ok(/산양초 1-2/.test(await p.getAttribute('#bb-teacher', 'title')), '반 링크로 열면 다시 로그인하지 않아요');
  await p.click('#bb-teacher'); await p.click('.bb-acc [data-out]'); await p.waitForSelector('#bbId'); ok(true, '나가면 로그인 화면'); await p.context().close();
}
await browser.close(); console.log('e2e 통과');
