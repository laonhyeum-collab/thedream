// 브라우저로 한 바퀴: 들어가기 → 카드 뽑기·기획서 → 프롬프트 → 코드 붙여 실행·오류 → 올리기 → 친구 앱·스티커
// 저장소(구글 앱스 스크립트)는 가짜로 대답해요. 실행: node tests/e2e.mjs (사이트 뿌리에서 http.server 8765)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/games/app-invent/';
const OUT = process.env.OUT || '/tmp';
const kv = {}, subs = {}, cheers = {}; let fileN = 0; const files = {};
function api(p) {
  const a = p.action;
  if (a === 'classList') return { ok: true, schools: [{ id: 'sm', name: '마곡초' }], classes: [{ code: 'testcls1', school: 'sm', name: '5~6학년', kind: 'special', term: '겨울방학', apps: ['app-invent'] }] };
  if (a === 'login') return p.pin === '1234' ? { ok: true, loginId: p.loginId, token: 't-' + p.loginId } : { ok: false, error: '아이디나 비밀번호가 달라요' };
  if (a === 'kvLoad') return { ok: true, mine: kv[p.loginId] || {} };
  if (a === 'kvSet') { (kv[p.loginId] ||= {})[p.key] = p.value; return { ok: true }; }
  if (a === 'subSubmit') { const d = JSON.parse(p.data); const old = subs[p.loginId]; const f = old ? JSON.parse(old.data).f : 'file' + String(++fileN).padStart(8, '0'); files[f] = p.html; d.f = f; subs[p.loginId] = { id: p.loginId, kind: 'app', title: p.title, data: JSON.stringify(d), state: 'wait' }; return { ok: true, sub: subs[p.loginId] }; }
  if (a === 'subMine') return { ok: true, sub: subs[p.loginId] || null };
  if (a === 'subShelf') return { ok: true, list: Object.values(subs).filter((s) => s.state === 'ok').map((s) => ({ title: s.title, kind: 'app', data: s.data, cheer: { idea: 0, fun: 0, pretty: 0, fix: 0, ...(cheers[JSON.parse(s.data).f] || {}) } })) };
  if (a === 'subApp') return files[p.f] ? { ok: true, title: 'x', html: files[p.f] } : { ok: false, error: '앱을 찾지 못했어요' };
  if (a === 'appCheer') { const c = (cheers[p.f] ||= {}); c[p.cheer] = (c[p.cheer] || 0) + 1; return { ok: true, cheer: { idea: 0, fun: 0, pretty: 0, fix: 0, ...c } }; }
  return { ok: false, error: '모르는 요청' };
}
// 친구 앱 하나 미리 통과
files.file99999999 = '<!doctype html><html><body><h1>친구의 공룡 퀴즈</h1><button>시작</button></body></html>';
subs.friend = { id: 'friend', kind: 'app', title: '공룡 퀴즈', data: JSON.stringify({ v: 1, formula: '퀴즈 + 성장 + 공룡', one: '퀴즈로 자라요', f: 'file99999999' }), state: 'ok' };

const errs = [];
const b = await chromium.launch();
for (const [name, vp] of [['pc', { width: 1280, height: 860 }], ['phone', { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { if (!/oops/.test(e.message)) errs.push(name + ': ' + e.message); });  // oops 는 일부러 넣은 오류
  p.on('dialog', (d) => d.accept());
  await p.route(/^https:\/\/script\.google\.com\//, async (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(api(JSON.parse(r.request().postData() || '{}'))) }));
  await p.goto(BASE + '?hub=https://script.google.com/macros/s/TEST/exec&class=testcls1');
  await p.waitForSelector('#bbId');
  await p.screenshot({ path: `${OUT}/ai-${name}-0login.png` });
  await p.waitForSelector('#bbId'); await p.fill('#bbId', name === 'pc' ? '07' : '12'); await p.fill('#bbPin', '1234'); await p.click('#bbGo');
  await p.waitForSelector('#p-plan:not([hidden])');
  await p.click('#drawBtn'); await p.click('[data-redraw="t"]');
  if (await p.locator('[data-redraw]').count()) errs.push(name + ': 다시 뽑기가 두 번 돼요');
  await p.fill('[data-plan="name"]', '공룡 박사 RPG'); await p.fill('[data-plan="does"]', '공룡 퀴즈를 풀어요'); await p.fill('[data-plan="one"]', '퀴즈를 맞혀 공룡 박사로 자라요');
  await p.click('#planSave'); await p.waitForFunction(() => /저장했어요/.test(document.getElementById('planSay').textContent));
  await p.screenshot({ path: `${OUT}/ai-${name}-1plan.png`, fullPage: true });
  await p.click('.nextbar button');
  await p.waitForSelector('#p-prompt:not([hidden])');
  if (!/발명 공식/.test(await p.inputValue('#draft'))) errs.push(name + ': 초안에 발명 공식이 없어요');
  await p.fill('#prompt', '공룡 퀴즈 앱을 만들어 줘. 정답 3개마다 레벨이 오르고 탐험가가 박사로 자라. HTML 한 파일로.');
  await p.click('#promptSave'); await p.waitForFunction(() => /저장했어요/.test(document.getElementById('promptSay').textContent));
  await p.screenshot({ path: `${OUT}/ai-${name}-2prompt.png`, fullPage: true });
  await p.click('.nextbar button');
  await p.waitForSelector('#p-build:not([hidden])');
  const gem = '네! 만들었어요.\n```html\n<!DOCTYPE html><html><head><title>공룡</title></head><body style="font-family:sans-serif;text-align:center"><h1>🦖 공룡 박사</h1><p id="s">레벨 1</p><button id="b" style="font-size:24px">정답!</button><script>localStorage.setItem("lv","1");document.getElementById("b").onclick=function(){oops();}</script></body></html>\n```\n재미있게 해 봐요!';
  await p.fill('#code', gem); await p.click('#runBtn');
  const fr = p.frameLocator('#frameWrap iframe');
  await fr.locator('h1').waitFor();
  await fr.locator('#b').click();
  await p.waitForSelector('#bug:not([hidden])');
  await p.click('#bugUse'); await p.fill('#fixWhat', '정답 버튼'); await p.fill('#fixGot', '아무 일도 안 일어나'); await p.fill('#fixWant', '레벨이 오르기');
  if (!/oops/.test(await p.inputValue('#fixOut'))) errs.push(name + ': 고치기 주문에 오류가 안 들어가요');
  if (/```/.test(await p.inputValue('#code'))) errs.push(name + ': 설명 글이 안 빠져요');
  await p.screenshot({ path: `${OUT}/ai-${name}-3build.png`, fullPage: true });
  await p.click('.nextbar button');
  await p.waitForSelector('#p-share:not([hidden])');
  await p.click('#sendBtn'); await p.waitForFunction(() => /올렸어요/.test(document.getElementById('sendSay').textContent));
  await p.waitForSelector('.app [data-open]');
  await p.screenshot({ path: `${OUT}/ai-${name}-4share.png`, fullPage: true });
  await p.click('.app [data-open]');
  await p.frameLocator('#overFrame iframe').locator('h1').waitFor();
  await p.click('[data-cheer="idea"]'); await p.waitForFunction(() => document.querySelector('[data-cheer="idea"]').getAttribute('aria-pressed') === 'true');
  await p.screenshot({ path: `${OUT}/ai-${name}-5friend.png` });
  await p.click('#overClose');
  // 다른 노트북: 새 창으로 들어가도 기획서가 이어져요
  const p2 = await (await b.newContext({ viewport: vp })).newPage();
  await p2.route(/^https:\/\/script\.google\.com\//, async (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(api(JSON.parse(r.request().postData() || '{}'))) }));
  await p2.goto(BASE + '?hub=https://script.google.com/macros/s/TEST/exec&class=testcls1');
  await p2.waitForSelector('#bbId'); await p2.fill('#bbId', name === 'pc' ? '07' : '12'); await p2.fill('#bbPin', '1234'); await p2.click('#bbGo');
  await p2.waitForSelector('#p-plan:not([hidden]), #p-prompt:not([hidden]), #p-build:not([hidden]), #p-share:not([hidden])');
  await p2.waitForFunction(() => /불러왔어요/.test(document.getElementById('toast').textContent), null, { timeout: 8000 }).catch(() => errs.push(name + ': 다른 노트북에서 기획서가 안 이어져요'));
  await ctx.close();
}
// 선생님 해 보기 화면
{
  const p = await b.newPage(); p.on('pageerror', (e) => errs.push('play: ' + e.message));
  await p.route(/^https:\/\/script\.google\.com\//, async (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(api(JSON.parse(r.request().postData() || '{}'))) }));
  await p.goto(BASE + 'play.html?l=ai-maggok56&f=file99999999&hub=https://script.google.com/macros/s/TEST/exec&class=testcls1');
  await p.frameLocator('#stage iframe').locator('h1').waitFor();
}
await b.close();
console.log(errs.length ? errs.join('\n') : 'e2e 통과');
process.exit(errs.length ? 1 : 0);
