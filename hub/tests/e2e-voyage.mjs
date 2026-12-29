// 배 여행(학생 화면) 시험(가짜 저장소): 로그인 → 지도 → 활동지 → 퍼즐 → 도장 → 출항 → 다음 나라, 자유 놀이, 여권, 쪽지, 특강
//   BASE=http://localhost:8765/ SHOT=폴더 ONLY=pc node hub/tests/e2e-voyage.mjs   (한 가지만: pc · puzzle · trip · pass · phone · special · teacher)
import { createRequire } from 'node:module';
import { loadHub } from './fake-gas.mjs';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/')('playwright'); }
const BASE = process.env.BASE || 'http://localhost:8765/', HUB = 'https://script.google.com/macros/s/TESTHUB/exec', SHOT = process.env.SHOT || '/tmp';
const hub = loadHub('t1'), ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
const school = hub.T({ action: 'schoolAdd', name: '[예시] 별빛초' }).schools[0].id;
let st = hub.T({ action: 'classAdd', school, name: '4학년 2반', kind: 'regular', apps: ['app-invent'] }); const REG = st.classes[0].code;
st = hub.T({ action: 'classAdd', school, name: '3~4학년', kind: 'special', term: '겨울방학', apps: ['game-workshop'] }); const SP = st.classes[1].code;
hub.T({ action: 'createAccounts', classCode: REG, prefix: '별빛', count: 3, pin: '2027' }); hub.T({ action: 'createAccounts', classCode: SP, prefix: '눈꽃', count: 2, pin: '2027' });
const key = (c, id) => { const v = hub.props.get(`k:${c}:kv_world.${id}`); return v ? JSON.parse(v) : null; };
const b = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), errs = []; let net = true;
async function open(vp) {
  const c = await b.newContext({ viewport: vp }); await c.route(/^https:\/\/script\.google\.com\//, (r) => (net ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hub.call(JSON.parse(r.request().postData() || '{}'))) }) : r.abort()));
  const p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => errs.push(e.message + ' @' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); }); return p;
}
const shot = async (p, n) => { await p.waitForTimeout(700); await p.screenshot({ path: `${SHOT}/${n}.png` }); };
const fits = async (p, m) => ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && [...document.querySelectorAll('#ui button,#ui input')].every((e) => { const r = e.getBoundingClientRect(); return !r.width || e.closest('.signs') || (r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1); })), m);
async function login(p, id, look = true) { await p.fill('#bbId', id); await p.fill('#bbPin', '2027'); await p.click('#bbGo'); if (look) { await p.waitForSelector('.lk'); await p.click('#lkOk'); } await p.waitForSelector('.lk', { state: 'detached' }); await p.waitForSelector('.here,.guide'); }
// 숫자 추리: 남은 것을 앞에서부터 하나씩 골라 봐요
async function numbers(p) { for (let i = 0; i < 200 && await p.locator('.pz').count(); i++) { await p.evaluate((n) => { const L = [...document.querySelectorAll('.item-n:not(.no):not(.yes)')]; L[n % L.length]?.click(); }, i); await p.waitForTimeout(120); } }
// 나라 거리: 이름표를 눌러 걸어가요
const walkTo = async (p, k) => { await p.waitForSelector('#guide:not(.near)'); await p.waitForTimeout(300); await p.evaluate((q) => document.querySelector(`.lab[data-k=${q}]`).click(), k); };
const letter = async (p, k) => { await walkTo(p, k); await p.waitForSelector('.near', { timeout: 40000 }); await p.waitForTimeout(1200); };
const sight = async (p, n) => { await p.click('.spots .bt >> nth=0'); await shot(p, n + '-look'); await p.click('#nGo'); await p.waitForTimeout(1500); await shot(p, n + '-act'); await p.click('#nGo');
  for (let i = 0; i < 3; i++) { const h = await p.textContent('.sheet h2'); for (const c of [0, 1, 2]) { await p.click(`.choices button >> nth=${c}`, { force: true }); if ((await p.textContent('.fb')).includes('맞았')) break; } await p.waitForFunction((t) => document.querySelector('.sheet h2')?.textContent !== t, h); }
  await p.click('#nGo'); await p.waitForSelector('.pcard.big img', { timeout: 30000 }); await shot(p, n + '-card'); await p.click('.sheet .go'); await p.waitForSelector('#guide:not(.near)'); };
const only = process.env.ONLY || '';

if (!only || only === 'pc') {
  const p = await open({ width: 1280, height: 800 }); await p.goto(`${BASE}hub/voyage/?hub=${encodeURIComponent(HUB)}`); await p.waitForSelector('#bbId'); await fits(p, '로그인 화면이 한 화면에 들어와요'); await shot(p, 'a1-login');
  await p.fill('#bbId', '별빛01'); await p.fill('#bbPin', '9'); await p.click('#bbGo'); await p.waitForSelector('.help.bad'); ok(true, '틀리면 알려 줘요');
  await login(p, '별빛01'); ok((await p.textContent('.here')).includes('한국 부산'), '지도: 부산에서 출발'); await fits(p, '지도 단추가 다 보여요'); await shot(p, 'a2-map');
  await p.click('#tAll'); await shot(p, 'a3-all'); await p.click('#tAll'); await p.click('#goLand'); await p.waitForSelector('.lab.on'); ok(await p.locator('.lab').count() === 6, '부산 거리: 볼거리 셋과 공방, 퍼즐 집, 항구'); await fits(p, '거리가 한 화면에 들어와요'); await shot(p, 'a4-korea');
  await walkTo(p, 'port'); await p.waitForSelector('.toast', { timeout: 40000 }); ok((await p.textContent('.toast')).includes('퍼즐'), '도장 전에는 배가 기다려요');
  await letter(p, 'hanok'); await fits(p, '한옥이 한 화면에 들어와요'); await shot(p, 'a4-hanok'); await p.click('#nGo'); await p.waitForSelector('.choices'); const W = (await import('../course/world/w01.js')).default; net = false;
  for (const q of W.sheet) { await p.click(`.choices button:not(.ok) >> nth=${Math.max(0, q.answer)}`); await p.waitForTimeout(1000); }
  ok(await p.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('bb.voyage.') && !/last|seen/.test(k))), '인터넷이 끊기면 기기에 적어 둬요'); net = true; await p.click('.sheet .go');
  await p.waitForFunction(() => !Object.keys(localStorage).some((k) => k.startsWith('bb.voyage.') && !/last|seen/.test(k))); ok(key(REG, '별빛01').w1.done, '다시 이어지면 계정에 저장돼요'); await sight(p, 'a4-hanok'); ok(key(REG, '별빛01').tour.korea.hanok === 1, '한옥 엽서가 계정에 남아요');
  await letter(p, 'market'); await sight(p, 'a4-market'); await letter(p, 'gate'); await sight(p, 'a4-gate'); await p.click('#tPass'); await p.click('[data-t=card]'); await p.waitForFunction(() => document.querySelectorAll('.cards img').length === 3); await shot(p, 'a4-album'); ok(true, '내 여권에 엽서 세 장');
  await p.context().close();
}
if (!only || only === 'puzzle') {
  const p = await open({ width: 1280, height: 800 }); await p.goto(`${BASE}hub/voyage/?hub=${encodeURIComponent(HUB)}`); await p.waitForSelector('#bbId'); await login(p, '별빛01', !!only); await p.click('#goLand'); await p.waitForSelector('.lab');
  await walkTo(p, 'puzzle'); await p.waitForSelector('.choices', { timeout: 40000 }); await p.click('.choices [data-k=board]'); await p.waitForSelector('.pz svg'); await shot(p, 'a5-board'); await p.click('#pzBack'); await p.click('.choices [data-k=tangram]'); await shot(p, 'a6-tangram'); await p.click('#pzBack'); await p.click('.choices [data-k=slide]'); await shot(p, 'a7-slide'); await p.click('#pzBack');
  await p.click('.choices [data-k=number]'); await p.waitForSelector('.item-n'); await shot(p, 'a8-number');
  await numbers(p);
  await p.waitForSelector('#no'); ok(key(REG, '별빛01').pz.korea.number === 1, '숫자 추리를 풀면 저장돼요'); await p.click('#no');
  await p.context().close();
}
if (!only || only === 'trip') {
  const p = await open({ width: 1280, height: 800 }); await p.goto(`${BASE}hub/voyage/?hub=${encodeURIComponent(HUB)}`); await p.waitForSelector('#bbId'); await login(p, '별빛03'); await p.click('#goLand'); await p.waitForSelector('.lab'); await walkTo(p, 'puzzle'); await p.waitForSelector('.choices', { timeout: 40000 }); await p.click('.choices [data-k=board]'); await p.click('#pzBack'); await p.mouse.click(5, 400);
  // 나머지 세 퍼즐은 저장값으로 채우고, 숫자 추리를 다시 풀면 도장
  const v = { stamps: [] }; v.pz = {}; v.pz.korea = { tangram: 1, board: 1, slide: 1 }; hub.props.set(`k:${REG}:kv_world.별빛03`, JSON.stringify(v)); await p.reload(); await p.waitForSelector('#goLand'); await p.click('#goLand'); await p.waitForSelector('.lab'); await walkTo(p, 'puzzle'); await p.waitForSelector('.choices', { timeout: 40000 }); await p.click('.choices [data-k=number]');
  await numbers(p);
  await p.waitForSelector('.slam'); await shot(p, 'a9-stamp'); await p.waitForTimeout(500); ok(key(REG, '별빛03').stamps.includes('korea'), '네 단계를 다 풀면 국기 도장'); await p.click('.sheet .go');
  await walkTo(p, 'port'); await p.waitForSelector('.next', { timeout: 30000 }); ok((await p.textContent('.next')).includes('일본 도쿄'), '출항: 다음 나라를 알려 줘요'); await shot(p, 'b1-sea');
  await p.click('#seaMap'); ok((await p.textContent('.here')).includes('일본'), '지도: 일본으로 가는 길'); await shot(p, 'b2-way');
  await p.context().close();
}
if (!only || only === 'pass') {
  hub.T({ action: 'classEdit', classCode: REG, week: 1 }); const p = await open({ width: 1280, height: 800 }); await p.goto(`${BASE}hub/voyage/?hub=${encodeURIComponent(HUB)}`); await p.waitForSelector('#bbId'); await login(p, '별빛01', !only ? false : true);
  await p.click('#goFree'); await p.waitForSelector('.inapp iframe'); await p.waitForTimeout(3500); await shot(p, 'b3-free'); await shot(p, 'b4-app'); await p.click('.inapp .bt'); await p.waitForSelector('.inapp', { state: 'detached' }); await p.waitForSelector('#goFree'); ok(true, '배로 섬에 가서 놀이를 하고 돌아와요');
  hub.T({ action: 'msgSend', classCode: REG, to: 'all', text: '[예시] 다음 주에는 일본으로 가요!' });
  await p.click('#tPass'); await p.waitForSelector('.book .ph[src]'); await shot(p, 'b5-pass'); await p.click('.nick'); await p.fill('.write input', '바다별'); await p.click('.write .bt'); await p.waitForTimeout(600); ok(key(REG, '별빛01').nick === '바다별', '별명을 지어요');
  await p.click('[data-t=mail]'); await p.waitForSelector('.write textarea'); await p.fill('.write textarea', '[예시] 퍼즐 다 풀었어요'); await p.click('.write .bt'); await p.waitForSelector('.item.mine'); await shot(p, 'b6-mail'); ok(true, '선생님께 쪽지를 보내요');
  for (const [t, n] of [['file', 'b7'], ['art', 'b8'], ['face', 'b9']]) { await p.click(`[data-t=${t}]`); await shot(p, n + '-' + t); }
  await p.context().close();
}
if (!only || only === 'phone') {
  const cs = hub.T({ action: 'classEdit', classCode: REG, week: 2, port: false }); ok(!!cs, '선생님: 이번 주를 일본으로');
  const p = await open({ width: 390, height: 844 }); await p.addInitScript(() => { if (!localStorage.getItem('bb.voyage.last')) localStorage.setItem('bb.voyage.last', '2'); }); await p.goto(`${BASE}hub/voyage/?hub=${encodeURIComponent(HUB)}`); await p.waitForSelector('#bbId'); await fits(p, '휴대폰 로그인이 한 화면에 들어와요'); await shot(p, 'c1-login');
  await login(p, '별빛02'); await fits(p, '휴대폰 지도가 한 화면에 들어와요'); await shot(p, 'c2-map'); await p.click('#tAll'); await shot(p, 'c3-all'); await p.click('#tAll'); await p.click('#goLand'); await p.waitForSelector('.lab'); await fits(p, '휴대폰 나라 화면이 한 화면에 들어와요'); await shot(p, 'c4-japan');
  await letter(p, 'sakura'); await fits(p, '휴대폰 벚나무가 한 화면에 들어와요'); await shot(p, 'c5-near'); await p.click('#nGo'); await p.waitForSelector('.choices'); await shot(p, 'c5-sheet'); await p.mouse.click(195, 5); await p.waitForSelector('.sheet', { state: 'detached' }); await p.click('#nBack'); await letter(p, 'sushi'); await sight(p, 'c5-sushi'); await letter(p, 'fuji'); await sight(p, 'c5-fuji'); for (const k of ['tangram', 'board', 'slide', 'number']) { await walkTo(p, 'puzzle'); await p.waitForSelector('.choices', { timeout: 40000 }); await p.click(`.choices [data-k=${k}]`); await shot(p, 'c6-' + k); await p.click('#pzBack'); await p.mouse.click(195, 5); }
  hub.T({ action: 'classEdit', classCode: REG, port: true }); await p.reload(); await p.waitForSelector('#goLand'); await p.click('#goLand'); await p.waitForSelector('.lab'); await walkTo(p, 'port'); await p.waitForSelector('.next', { timeout: 30000 }); ok(!(key(REG, '별빛02')?.stamps || []).includes('japan'), '수업 마침으로 떠나면 도장은 퍼즐을 풀 때까지 기다려요'); await shot(p, 'c7-sea'); await p.click('#seaMap'); await p.click('#goFree'); await p.waitForSelector('.inapp iframe'); await p.waitForTimeout(3000); await shot(p, 'c8-free'); await p.click('.inapp .bt'); await p.waitForSelector('.inapp', { state: 'detached' }); await p.click('#tPass'); await p.waitForSelector('.book .ph[src]'); await shot(p, 'c9-pass'); await p.context().close();
}
// 특강: 배·세계지도 없이 산타 마을을 걸어요 (special 태블릿 · special-phone 휴대폰)
for (const [name, id, vp] of [['special', '눈꽃01', { width: 1024, height: 768 }], ['special-phone', '눈꽃02', { width: 390, height: 844 }]]) if (!only || only === name) {
  const q = name === 'special' ? 'd' : 'f'; hub.T({ action: 'classEdit', classCode: SP, week: 1, port: false, season: 'winter' });
  const p = await open(vp); await p.goto(`${BASE}hub/voyage/?class=${SP}&hub=${encodeURIComponent(HUB)}`); await p.waitForSelector('#bbId'); ok(!(await p.textContent('#ui')).includes('배에'), '특강 로그인: 마을 입구'); await fits(p, '로그인이 한 화면에 들어와요'); await shot(p, q + '0-login');
  await login(p, id); await p.waitForSelector('.lab.on'); ok(!/여권|지도|배로/.test(await p.textContent('#ui')), '특강: 여권·지도·배가 없어요'); await fits(p, '마을이 한 화면에 들어와요'); await shot(p, q + '1-town');
  await p.click('#gGo'); await p.waitForSelector('.near', { timeout: 40000 }); await p.waitForTimeout(1500); await fits(p, '우체국이 한 화면에 들어와요'); await shot(p, q + '2-post');
  await p.click('#nGo'); for (const x of (await import('../../lessons/game/maggok-34/01/quiz.js')).default) { await p.click(`.choices button >> nth=${x.a}`); await p.click('.sheet .go'); } await p.click('.sheet .go'); ok(key(SP, id).w1.done, '선생님 활동지는 편지로 와요');
  const see = async (n) => { await p.waitForTimeout(400); await p.click('.spots .bt >> nth=0'); await shot(p, q + n + 'look'); await p.click('#nGo'); await p.waitForTimeout(500); await shot(p, q + n + 'act'); await p.click('#nGo'); if (n === '3') await shot(p, q + n + 'quiz');
    for (let i = 0; i < 3; i++) { const h = await p.textContent('.sheet h2'); for (const c of [0, 1, 2]) { await p.click(`.choices button >> nth=${c}`, { force: true }); if ((await p.textContent('.fb')).includes('맞았')) break; } await p.waitForFunction((t) => document.querySelector('.sheet h2')?.textContent !== t, h); }
    await p.click('#nGo'); await p.waitForSelector('.pcard.big img', { timeout: 30000 }); await shot(p, q + n + 'card'); await p.click('.sheet .go'); await p.waitForSelector('#guide:not(.near)'); };
  await see('3'); ok(key(SP, id).tour.finland.post === 1, '사진을 찍으면 엽서가 계정에 남아요');
  await p.click('.lab[data-k=work]', { force: true }).catch(() => {}); await p.waitForSelector('.inapp iframe', { timeout: 40000 }); ok((await p.textContent('.inapp .bt')).includes('마을로'), '공방에서 수업 앱이 열려요'); await p.click('.inapp .bt'); await p.waitForSelector('#gGo');
  await p.click('#gGo'); await p.waitForSelector('.near', { timeout: 40000 }); await p.waitForTimeout(1500); await shot(p, q + '4-deer'); await see('5'); await p.click('#gGo'); await p.waitForSelector('.near', { timeout: 40000 }); await p.waitForTimeout(1500); await shot(p, q + '6-aurora'); await see('7');
  await p.click('#tPass'); await p.waitForFunction(() => document.querySelectorAll('.cards img').length === 3); await shot(p, q + '8-room'); ok(true, '내 방에 엽서 세 장'); await p.click('#px');
  await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('bb.card.')).forEach((k) => localStorage.removeItem(k))); hub.T({ action: 'classEdit', classCode: SP, week: 4, port: true }); await p.reload(); await p.waitForSelector('.lab'); await p.click('#tPass'); await p.waitForFunction(() => document.querySelectorAll('.cards img').length === 3); ok(await p.locator('.lamps .on').count() === 8, '마지막 차시를 마치면 등불이 모두 켜져요'); await shot(p, q + '9-other'); await p.click('#px');
  hub.T({ action: 'msgSend', classCode: SP, to: 'all', text: '[예시] 오늘도 잘했어요' }); await p.reload(); await p.waitForSelector('#tPass i'); ok(!(await p.locator('#tMail').count()), '쪽지 단추 없이 내 방 하나, 새 쪽지는 숫자로'); await shot(p, q + 'm-new'); await p.click('#tPass'); await p.waitForSelector('.item'); ok((await p.textContent('.list')).includes('잘했어요'), '새 쪽지가 있으면 쪽지부터 열려요'); await p.click('#px'); await p.waitForFunction(() => !document.querySelector('#tPass i')); await walkTo(p, 'play'); await p.waitForSelector('.inapp iframe', { timeout: 40000 }); await p.waitForTimeout(3000); await shot(p, q + 'a-play'); await p.context().close();
}
if (!only || only === 'teacher') {   // 선생님 계정: 반을 골라 학생 화면에 들어가요
  hub.T({ action: 'teacherAcc', loginId: 'sample-t', pin: '2027' }); const p = await open({ width: 1280, height: 800 }); await p.goto(`${BASE}hub/voyage/?hub=${encodeURIComponent(HUB)}`); await p.waitForSelector('#bbId'); await p.fill('#bbId', 'sample-t'); await p.fill('#bbPin', '2027'); await p.click('#bbGo');
  await p.waitForSelector('.bb-acc .pick'); await shot(p, 'e1-pick'); await p.click('.bb-acc .pick >> nth=0'); await p.waitForTimeout(800); if (await p.locator('.bb-acc .pick').count()) await p.click('.bb-acc .pick >> nth=0'); await p.waitForSelector('.lk,.here'); if (await p.locator('.lk').count()) await p.click('#lkOk'); await p.waitForSelector('.here'); ok(true, '선생님도 학생 화면에 들어와요'); await shot(p, 'e2-teacher'); await p.context().close();
}
await b.close(); ok(errs.length === 0, '화면 오류 0건 ' + errs.slice(0, 5).join(' | '));
