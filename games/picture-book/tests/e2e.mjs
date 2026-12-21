// 꼬마 그림책 작가 — 브라우저로 끝까지 해 보기 (games 폴더에서 python3 -m http.server 8765)
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
import assert from 'node:assert/strict';
const BASE = process.env.BASE || 'http://localhost:8765/games/picture-book/';
const API = 'https://script.google.com/macros/s/TEST/exec';
const OUT = process.env.SHOTS || '/tmp';
const browser = await chromium.launch();
const errs = [];
let sent = null;
async function page(opts) {
  const ctx = await browser.newContext(opts);
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|fonts/.test(m.text())) errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.route('https://fonts.googleapis.com/**', (r) => r.abort());
  await p.route(API, async (r) => {
    const b = JSON.parse(r.request().postData());
    let d = { ok: true };
    if (b.action === 'classList') d = { ok: true, schools: [{ id: 'sm', name: '마곡초' }], classes: [{ code: 'testcls1', school: 'sm', name: '1~2학년', kind: 'special', term: '겨울방학', apps: ['picture-book'] }] };
    if (b.action === 'login') d = b.pin === '1234' ? { ok: true, loginId: b.loginId, token: 'tk' } : { ok: false, error: '비밀번호가 달라요' };
    if (b.action === 'subMine') d = { ok: true, sub: sent ? { state: 'wait', data: sent.data } : null };
    if (b.action === 'subSubmit') { sent = b; }
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d) });
  });
  return p;
}
const p = await page({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
await p.goto(BASE + `?hub=${encodeURIComponent(API)}&class=testcls1`);
// 주인공
await p.click('#looks [data-k="hat"][data-i="1"]');
await p.click('#looks [data-k="shirt"][data-i="2"]');
await p.screenshot({ path: OUT + '/pb-1-hero.png' });
await p.click('#heroDone');
await p.click('#pop .btn'); // 주인공 배지
// 장면 1: 오른쪽 3번 + 손 흔들기
for (const b of ['right', 'right', 'right', 'repeat', 'wave']) await p.click(`#palette [data-b="${b}"]`);
await p.click('#line .blk.rep'); // ×3
assert.match(await p.textContent('#line .blk.rep'), /×3/);
await p.click('#playBtn');
await p.waitForSelector('#pop:not([hidden])', { timeout: 15000 });
assert.match(await p.textContent('#popCard'), /명령 배지|반복 배지/);
await p.screenshot({ path: OUT + '/pb-2-scene.png' });
await p.click('#pop .btn');
// 블록을 다 지웠다가 다시 넣어도 배지는 그대로, 새 배지 창도 다시 안 떠요
await p.click('#clearBtn'); await p.click('#pop .btn.go');
assert.equal((await p.$$('#badges .bdg.on')).length, 3, '지워도 배지 그대로');
for (const b of ['right', 'right', 'right', 'repeat', 'wave']) await p.click(`#palette [data-b="${b}"]`);
await p.click('#playBtn'); await p.waitForTimeout(3800);
assert.equal(await p.isVisible('#pop'), false, '같은 배지 창이 또 뜨면 안 돼요');
// 장면 2: 숲, 눈, 말하기
await p.click('#steps [data-s="s1"]');
await p.click('#bgs [data-bg="park"]');
await p.click('#palette [data-b="snow"]');
await p.click('#palette [data-b="say"]');
await p.click('#popCard [data-p="와, 눈이다!"]'); await p.click('#popCard .btn.go');
await p.click('#palette [data-b="jump"]');
await p.click('#playBtn');
await p.waitForTimeout(4500);
await p.screenshot({ path: OUT + '/pb-3-scene2.png' });
// 장면 3
await p.click('#steps [data-s="s2"]');
for (const b of ['left', 'ding', 'say']) await p.click(`#palette [data-b="${b}"]`);
await p.click('#popCard .btn.go');
await p.click('#playBtn');
await p.waitForSelector('#pop:not([hidden])', { timeout: 15000 });
assert.match(await p.textContent('#popCard'), /이야기 배지/);
await p.click('#pop .btn');
// 표지
await p.click('#steps [data-s="cover"]');
await p.fill('#title', '눈 오는 날 산책');
await p.fill('#nick', '해님7<b>');
assert.equal(await p.inputValue('#nick'), '해님7b', '기호는 빠져요');
await p.waitForSelector('#pop:not([hidden])'); await p.click('#pop .btn'); // 목소리 배지
await p.click('#coverColors [data-c="2"]');
await p.screenshot({ path: OUT + '/pb-4-cover.png' });
// 책 보기
await p.click('#steps [data-s="read"]');
await p.click('#rNext'); await p.waitForTimeout(800);
await p.screenshot({ path: OUT + '/pb-5-read.png' });
// 출판하기
await p.click('#steps [data-s="send"]');
await p.click('#lgo'); await p.waitForSelector('#bbId');
await p.screenshot({ path: OUT + '/pb-6-login.png' });
await p.fill('#bbId', '7'); await p.fill('#bbPin', '0000'); await p.click('#bbGo');
await p.waitForSelector('#bbSay.bad');
await p.fill('#bbPin', '1234'); await p.click('#bbGo');
await p.click('#sgo');
await p.waitForSelector('#pop:not([hidden])');
assert.match(await p.textContent('#popCard'), /작가 배지/);
await p.click('#pop .btn');
await p.waitForSelector('text=선생님이 보고 있어요');
assert.equal(sent.kind, 'book'); assert.equal(sent.lesson, 'pb-maggok12');
const data = JSON.parse(sent.data);
assert.equal(data.scenes.length, 3); assert.equal(data.title, '눈 오는 날 산책');
assert.equal((await p.$$('#badges .bdg.on')).length, 6, '배지 6개');
await p.screenshot({ path: OUT + '/pb-6-send.png' });
// 새로 고침해도 남아 있어요
await p.reload();
assert.equal((await p.$$('#badges .bdg.on')).length, 6);
// 읽기 화면(선생님 제출함 링크)
const b64 = Buffer.from(sent.data, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
await p.goto(BASE + 'read.html#b=' + b64);
assert.match(await p.textContent('.cover'), /눈 오는 날 산책/);
await p.click('#n'); await p.click('#n');
await p.waitForTimeout(1500);
await p.screenshot({ path: OUT + '/pb-7-reader.png' });
// 우리 반 책장
await p.unroute(API);
await p.route(API, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, list: [{ title: data.title, kind: 'book', data: sent.data }, { title: data.title, kind: 'book', data: sent.data.replace('눈 오는 날 산책', '눈사람 친구') }] }) }));
await p.goto(BASE + `shelf.html?hub=${encodeURIComponent(API)}&class=testcls1`);
await p.waitForTimeout(800);
assert.equal((await p.$$('.shelf a')).length, 2, '책장에 2권');
await p.screenshot({ path: OUT + '/pb-8-shelf.png' });
// 휴대폰
for (const dev of ['iPhone SE', 'Galaxy S9+']) {
  const m = await page({ ...devices[dev] });
  await m.goto(BASE);
  for (const s of ['hero', 's0', 'cover', 'read', 'send']) {
    await m.evaluate((x) => document.querySelector(`#steps [data-s="${x}"]`).click(), s);
    await m.waitForTimeout(200);
    const over = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(over <= 1, `${dev} ${s} 옆으로 넘침 ${over}`);
  }
  await m.evaluate(() => document.querySelector('#steps [data-s="s0"]').click());
  for (const b of ['right', 'jump', 'repeat', 'left']) await m.click(`#palette [data-b="${b}"]`);
  await m.screenshot({ path: OUT + `/pb-phone-${dev.replace(/\W/g, '')}.png`, fullPage: true });
}
await browser.close();
assert.deepEqual(errs, []);
console.log('e2e 통과');
