// 나의 발명 노트(레고 활동지 앱) 시험: 아이가 그리고·색칠하고·별 주고 내면 → 선생님 제출함에서 열려요
// 실행: 저장소 맨 위에서 python3 -m http.server 8765 를 켜고 node hub/tests/e2e-note.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { loadHub } from './fake-gas.mjs';
const BASE = process.env.BASE || 'http://localhost:8765/', HUB = 'https://script.google.com/macros/s/TESTHUB/exec', SHOT = process.env.SHOT || '';
const hub = loadHub('t1'), T = { teacherKey: 't1' };
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
const must = (r) => { if (!r.ok) throw new Error(r.error); return r; };
const st = must(hub.call({ ...T, action: 'schoolAdd', name: '시험초' })), sid = (st.schools || []).at(-1)?.id || st.school?.id;
const mk = (name, app) => { must(hub.call({ ...T, action: 'classAdd', school: sid, name, kind: 'special', apps: [app] })); return must(hub.call({ ...T, action: 'hubState' })).classes.find((c) => c.name === name).code; };
const C = { e: mk('저학년', 'lego-note-e'), p: mk('고학년', 'lego-note-p') };
must(hub.call({ ...T, action: 'createAccounts', classCode: C.e, prefix: 'le', count: 2, pin: '1234' })); must(hub.call({ ...T, action: 'createAccounts', classCode: C.p, prefix: 'lp', count: 2, pin: '1234' }));
const browser = await chromium.launch(), Q = 'hub=' + encodeURIComponent(HUB);
const open = async (vp) => { const c = await browser.newContext({ viewport: vp }); await c.route(/^https:\/\/script\.google\.com\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hub.call(JSON.parse(r.request().postData() || '{}'))) })); const p = await c.newPage(); p.on('pageerror', (e) => { console.log('pageerror', e.message); process.exitCode = 1; }); return p; };
const shot = (p, n) => (SHOT ? p.waitForTimeout(500).then(() => p.screenshot({ path: `${SHOT}/${n}.png` })) : null);
const fits = async (p, n) => ok(await p.evaluate(() => { const m = document.querySelector('#main'); return document.documentElement.scrollWidth <= innerWidth && m.scrollWidth <= m.clientWidth + 1; }), n + ' 화면이 옆으로 넘치지 않아요');
const login = async (p, id) => { await p.fill('#bbId', id); await p.fill('#bbPin', '1234'); await p.click('#bbGo'); await p.waitForSelector('#top:not([hidden])'); };

async function essential(vp, tag, who) {
  const p = await open(vp); await p.goto(`${BASE}hub/spike/note.html?kit=essential&${Q}`); await p.waitForSelector('.days a'); await shot(p, tag + '-menu');
  await p.click('.days a:nth-child(3)'); await p.click('.bb-acc .x'); await p.waitForSelector('.days a'); ok(!(await p.$('#nm')) && /kit=essential/.test(p.url()), '로그인 화면에서 닫으면 활동지 고르는 화면으로 돌아가요');
  await p.click('.days a:nth-child(3)'); await login(p, who);
  const b = await p.locator('canvas').boundingBox();
  for (const [c, pts] of [[1, [[.2, .7], [.5, .75], [.8, .7]]], [4, [[.3, .3], [.4, .5], [.6, .5], [.7, .3]]]]) { await p.click(`[data-p="${c}"]`); await p.mouse.move(b.x + b.width * pts[0][0], b.y + b.height * pts[0][1]); await p.mouse.down(); for (const [x, y] of pts.slice(1)) await p.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: 6 }); await p.mouse.up(); }
  await p.fill('#nm', '씽씽 썰매'); await fits(p, tag + ' 그리기'); await shot(p, tag + '-1');
  await p.click('#next'); await p.fill('[data-c="0.0"]', '3칸'); await fits(p, tag + ' 표'); await shot(p, tag + '-2');
  await p.click('#next'); await p.click('[data-k="#FFAB19"]'); await p.click('[data-b="start"]'); ok(!(await p.$('[data-b="start"].in')), '다른 색이면 안 칠해져요');
  for (const k of await p.$$eval('[data-b]', (e) => e.map((x) => x.dataset.b))) { const c = await p.$eval(`[data-b="${k}"] em`, (e) => e.style.background); await p.locator('[data-k]').evaluateAll((bs, c) => bs.find((b) => b.style.background === c).click(), c); await p.click(`[data-b="${k}"]`); }
  ok(/모두 색칠/.test(await p.textContent('#tip')), '블록을 모두 색칠해요'); await fits(p, tag + ' 색칠'); await shot(p, tag + '-3');
  await p.click('#next'); await p.click('[data-s="0.3"]'); await p.click('[data-s="1.2"]'); await fits(p, tag + ' 별'); await shot(p, tag + '-4');
  await p.reload(); await p.waitForSelector('#nm'); ok(await p.inputValue('#nm') === '씽씽 썰매', '다시 열어도 하던 것이 남아 있어요');
  for (let i = 0; i < 4; i++) await p.click('#next'); await p.click('#send'); await p.waitForFunction(() => /보냈어요/.test(document.querySelector('.say').textContent)); ok(true, '선생님께 내요'); await shot(p, tag + '-5');
  const p2 = await open(vp); await p2.goto(`${BASE}hub/spike/note.html?id=e06&${Q}`); await login(p2, who); ok(await p2.inputValue('#nm') === '씽씽 썰매', '다른 기기에서도 낸 활동지를 이어서 해요');
}
await essential({ width: 1180, height: 820 }, 'e', 'le01');
await essential({ width: 390, height: 844 }, 'em', 'le02');
for (const [vp, tag, who] of [[{ width: 1180, height: 820 }, 'p', 'lp01'], [{ width: 390, height: 844 }, 'pm', 'lp02']]) {
  const p = await open(vp); await p.goto(`${BASE}hub/spike/note.html?id=p08&${Q}`); await login(p, who);
  await p.fill('[data-c="0.0"]', '빨강'); await p.fill('#rec', '9점'); await fits(p, tag + ' 기록'); await shot(p, tag + '-1');
  await p.click('#next'); await p.fill('#chg', '분홍을 초록으로'); await p.fill('#res', '<b>초록</b>에 끄덕!'); await fits(p, tag + ' 바꾼 것'); await shot(p, tag + '-2');
  await p.click('#next'); await p.click('.chips button'); await p.type('#ans', '가 색을 보면 고개를 끄덕여요'); ok(!!(await p.$('.chips .on')), '낱말을 쓰면 켜져요'); await fits(p, tag + ' 질문'); await shot(p, tag + '-3');
  await p.click('#next'); await p.click('[data-s="0.3"]'); await p.click('#next'); await p.click('#send'); await p.waitForFunction(() => /보냈어요/.test(document.querySelector('.say').textContent)); ok(true, tag + ' 내기');
}
// 선생님
const t = await open({ width: 1200, height: 900 }); await t.goto(BASE + 'hub/teacher/?' + Q); await t.fill('#tkey', 't1'); await t.click('#enter'); await t.waitForSelector('#tabs:not([hidden])'); await t.click('[data-tab=inbox]');
const see = async (code, app, want, n) => { await t.selectOption('#inClass', code); await t.waitForTimeout(200); await t.selectOption('#inApp', app); await t.waitForSelector('#inTable tbody tr'); await shot(t, 'inbox-' + n); const [v] = await Promise.all([t.context().waitForEvent('page'), t.click('#inTable a')]); await v.waitForSelector('.rate'); ok((await v.textContent('#main')).includes(want), n + ' 활동지를 선생님이 열어 봐요'); ok(!(await v.$('#main p.a b')), '아이가 쓴 글은 글자로만 보여요'); await v.setViewportSize({ width: 1000, height: 1300 }); await shot(v, 'view-' + n); };
await see(C.e, 'lego-note-e|lego-e06', '씽씽 썰매', 'e'); await see(C.p, 'lego-note-p|lego-p08', '<b>초록</b>에 끄덕!', 'p');
await browser.close(); console.log('e2e 통과');
