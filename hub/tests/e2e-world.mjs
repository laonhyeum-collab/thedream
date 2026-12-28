// 세계여행 샘플 화면 시험(가짜 저장소): 아이 홈 → 수업 맵 활동지 → 선생님 수업 마침 → 배 출발 → 광장 · 함께 하기 · 교안 · 특강(겨울)
import { createRequire } from 'node:module';
import { loadHub } from './fake-gas.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
const HUB = 'https://script.google.com/macros/s/TESTHUB/exec';
const SHOT = process.env.SHOT || '/tmp';
const hub = loadHub('t1');
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
const school = hub.T({ action: 'schoolAdd', name: '마곡초' }).schools[0].id;
let st = hub.T({ action: 'classAdd', school, name: '4학년 2반', kind: 'regular', apps: ['app-invent'] });
const REG = st.classes[0].code;
st = hub.T({ action: 'classAdd', school, name: '3~4학년', kind: 'special', term: '겨울방학', apps: ['game-workshop'] });
const SP = st.classes[1].code;
hub.T({ action: 'createAccounts', classCode: REG, prefix: 'mg', count: 4, pin: '2027' });
hub.T({ action: 'createAccounts', classCode: SP, prefix: 'w', count: 2, pin: '2027' });

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errs = [];
async function open(url, vp = { width: 1280, height: 800 }) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.route(/^https:\/\/script\.google\.com\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hub.call(JSON.parse(r.request().postData() || '{}'))) }));
  await ctx.route('https://fonts.googleapis.com/**', (r) => r.abort());
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(url + ' ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load resource/.test(m.text())) errs.push(url + ' ' + m.text()); });
  p.on('dialog', (d) => d.accept());
  await p.goto(url); return p;
}
const login = async (p, id) => { await p.waitForSelector('#bbId', { timeout: 60000 }); await p.fill('#bbId', id); await p.fill('#bbPin', '2027'); await p.click('#bbGo'); };
const Q = (c) => `?hub=${encodeURIComponent(HUB)}&class=${c}`;

// 아이 홈(정규: 한국)
const go = await open(BASE + 'hub/world/' + Q(REG)); await go.waitForURL(/hub\/voyage\/\?.*class=/); ok(true, '예전 첫 화면 주소로 와도 지금 학생 화면이 열려요'); await go.context().close();
const k = await open(BASE + 'hub/me/' + Q(REG));
await login(k, 'mg01');
// 처음 들어오면 내 캐릭터 만들기
await k.waitForSelector('.lk', { timeout: 60000 }); await k.waitForTimeout(500);
await k.screenshot({ path: SHOT + '/w0-maker.png' });
await k.click('.lk [data-t="1"]'); await k.click('.op[data-i="1"][data-v="2"]'); await k.click('.lk [data-t="0"]'); await k.click('.op[data-i="6"][data-v="3"]'); await k.click('#lkOk');
await k.waitForSelector('#buddy[code]');
const look = hub.props.get('k:' + REG + ':look_mg01');
ok(look && JSON.parse(look)[1] === '2' && JSON.parse(look)[6] === '3', '내 캐릭터를 만들어 계정에 저장해요');
ok(await k.getAttribute('#buddy', 'code') === JSON.parse(look), '마이페이지에 내 캐릭터가 보여요'); await k.waitForTimeout(1500);
await k.screenshot({ path: SHOT + '/w1-home.png' });
// 수업 맵
await k.goto(BASE + 'hub/world/lesson.html' + Q(REG));
await k.waitForSelector('.pin'); await k.waitForTimeout(1500);
await k.screenshot({ path: SHOT + '/w2-lesson.png' });
await k.click('.pin >> text=활동지');
for (const a of [1, 0, 1]) { await k.waitForSelector('.sheet .choice:not([disabled])'); await k.click(`.sheet .choice[data-k="${a}"]`); await k.waitForTimeout(900); }
await k.waitForSelector('#toApp'); ok(true, '활동지 3문제를 풀어요');
await k.screenshot({ path: SHOT + '/w3-sheet-done.png' });
await k.click('.sheet', { position: { x: 5, y: 5 } });
ok((await k.textContent('.pin >> nth=0')).includes('✔'), '활동지 완료 표시');
await k.click('.pin >> text=항구'); await k.waitForSelector('.toast');
ok((await k.textContent('.toast')).includes('수업 마침'), '수업 마침 전에는 항구가 잠겨요');

// 선생님: 진도·테마에서 수업 마침
const t = await open(BASE + 'hub/teacher/' + Q(REG));
await t.fill('#tkey', 't1'); await t.click('#enter'); await t.waitForSelector('#tabs:not([hidden])');
await t.click('[data-tab=plan]'); await t.waitForSelector('#plans .cls');
await t.screenshot({ path: SHOT + '/w4-teacher-plan.png' });
await t.click('#plans .cls >> nth=0 >> [data-a=port]');
await t.waitForFunction(() => document.querySelector('#plans [data-a=port]').textContent.includes('닫기'));
ok(true, '선생님: 수업 마침(항구 열기)');

// 아이: 다시 열면 항구 출발
await k.reload(); await k.waitForSelector('.pin'); await k.waitForTimeout(800);
await k.click('.pin >> text=항구');
await k.waitForTimeout(2500); await k.screenshot({ path: SHOT + '/w5-sailing.png' });
await k.waitForSelector('.stamp', { timeout: 10000 });
ok((await k.textContent('.sheet .next')).includes('일본'), '배가 떠나고 여권 도장 + 다음 나라 일본');
await k.screenshot({ path: SHOT + '/w6-stamp.png' });
await k.context().close(); await t.context().close();

// 광장(한국)
const pz = await open(BASE + 'hub/world/plaza.html' + Q(REG));
await login(pz, 'mg02'); await pz.waitForSelector('.pin'); await pz.waitForTimeout(1500);
ok(!(await pz.textContent('#pins')).includes('눈송이'), '정규 반 광장에는 겨울 특강 앱이 없어요');
await pz.screenshot({ path: SHOT + '/w7-plaza-korea.png' });
await pz.context().close();

// 함께 하기(TV)
const tg = await open(BASE + 'hub/world/together.html' + Q(REG));
await tg.waitForSelector('.gate input'); await tg.fill('.gate input', 't1'); await tg.click('#go');
await tg.waitForSelector('.kid'); await tg.waitForTimeout(1500);
ok((await tg.$$('.kid kid-look')).length === 2, '함께 하기: 들어온 아이 2명이 내 캐릭터로 맵에 보여요');
await tg.screenshot({ path: SHOT + '/w8-together.png' });
await tg.context().close();

// 교안 3장면
const tv = await open(BASE + 'hub/world/tv.html' + Q(REG), { width: 1600, height: 900 });
await tv.waitForSelector('.cover'); ok((await tv.textContent('.cover')).includes('1주차'), '교안 첫 장면: 표지에 1주차'); await tv.waitForTimeout(1500); await tv.screenshot({ path: SHOT + '/w9-tv1.png' });
await tv.keyboard.press('ArrowRight'); await tv.waitForSelector('.paper'); await tv.waitForTimeout(500); await tv.screenshot({ path: SHOT + '/w9-tv2.png' });
ok((await tv.textContent('.paper .bubble')).length > 0, '교안: 안내 친구가 말풍선으로 설명해요');
await tv.keyboard.press('ArrowRight'); await tv.waitForTimeout(3500); await tv.screenshot({ path: SHOT + '/w9-tv3.png' });
ok((await tv.textContent('.title .next')).includes('일본'), '교안 항구: 다음 나라 일본');
ok(true, '교안 3장면');
await tv.context().close();

// 마이페이지: 내 캐릭터 + 바꾸기
const me = await open(BASE + 'hub/me/' + Q(REG));
await login(me, 'mg01'); await me.waitForSelector('#buddy[code]');
ok((await me.getAttribute('#buddy', 'code')) === JSON.parse(hub.props.get('k:' + REG + ':look_mg01')), '마이페이지에 내 캐릭터');
await me.click('#lookEdit'); await me.waitForSelector('.lk'); await me.click('.lk [data-t="2"]'); await me.click('.op[data-i="7"][data-v="1"]'); await me.click('#lkOk');
await me.waitForFunction(() => document.querySelector('#buddy').getAttribute('code')[7] === '1');
ok(JSON.parse(hub.props.get('k:' + REG + ':look_mg01'))[7] === '1', '마이페이지에서 캐릭터를 바꿔요');
await me.context().close();

// 특강(겨울)
const sp = await open(BASE + 'hub/world/plaza.html' + Q(SP));
await login(sp, 'w01'); await sp.waitForSelector('.pin'); await sp.waitForTimeout(1500);
ok((await sp.textContent('#pins')).includes('눈송이') && (await sp.textContent('#place')).includes('겨울'), '특강 반 광장: 겨울 배경 + 겨울 앱');
await sp.screenshot({ path: SHOT + '/w10-plaza-winter.png' });
await sp.context().close();
const sl = await open(BASE + 'hub/world/lesson.html' + Q(SP), { width: 390, height: 844 });
await login(sl, 'w02'); await sl.waitForSelector('.pin', { timeout: 60000 }); await sl.waitForTimeout(1500);
ok(!(await sl.textContent('#pins')).includes('항구'), '특강 수업 맵에는 항구가 없어요');
await sl.screenshot({ path: SHOT + '/w11-lesson-winter-phone.png' });

await b.close();
console.log(errs.length ? '오류:\n' + errs.join('\n') : 'e2e 통과');
process.exit(errs.length ? 1 : 0);
