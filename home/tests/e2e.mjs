// 화면 시험: 교실 관리에서 고르기 → 공개용 홈페이지에 나타나기, 문의 → 문의함, 앱 14개 열기
// 준비: node build.mjs 다음 HUB=8791 로 가짜 저장소를 이 파일이 켜요. 홈페이지는 따로 켜 두어요:
//   npx wrangler pages dev dist --port 8788 --compatibility-date 2026-01-01 --binding HUB_URL=http://127.0.0.1:8791
//   교실 관리는 저장소 맨 위에서 python3 -m http.server 8790
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { loadHub } from '../../hub/tests/fake-gas.mjs';
import { APPS } from '../list.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const H = process.env.HOME_URL || 'http://127.0.0.1:8788/', T = process.env.TEACHER_URL || 'http://127.0.0.1:8790/hub/teacher/', SHOT = process.env.SHOT || '';
const hub = loadHub('t1'), ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
const srv = createServer((q, r) => { let b = ''; q.on('data', (d) => (b += d)).on('end', () => r.end(JSON.stringify(hub.call(JSON.parse(b || '{}'))))); }).listen(8791);
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const bad = [], watch = (p, n) => { p.on('pageerror', (e) => bad.push(`${n}: ${e.message}`)); p.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(H)) bad.push(`${n}: ${r.status()} ${r.url()}`); }); };
const shot = (p, n) => (SHOT ? p.screenshot({ path: `${SHOT}/${n}.png` }) : null);
try {
  if (process.env.PART !== 'apps') {
    const t = await br.newPage({ viewport: { width: 1280, height: 850 } }); watch(t, '교실 관리'); t.on('dialog', (d) => d.accept());
    const HU = 'https://script.google.com/macros/s/TESTHUB/exec';
    await t.context().route(/^https:\/\/script\.google\.com\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hub.call(JSON.parse(r.request().postData() || '{}'))) }));
    await t.goto(T + '?hub=' + encodeURIComponent(HU)); await t.fill('#tkey', 't1'); await t.click('#enter'); await t.click('[data-tab=home]'); await t.waitForSelector('#pubs .pub');
    const row = (id) => t.locator(`#pubs [data-id="${id}"]`);
    ok(await row('snow-match').count() === 1 && await t.locator('#pubs .pub').count() === APPS.filter((a) => !a.video).length, '앱 관리에 앱이 다 나와요');
    await shot(t, 't_apps');
    await row('random-race').getByRole('button', { name: '숨김' }).click();
    await row('snow-match').locator('.ks button', { hasText: '수업용' }).click();
    for (let i = 0; i < 3; i++) await row('snow-match').locator('[data-d="-1"]').click();
    await t.locator('#pubVids input').first().fill('https://youtu.be/6lHnxYyavA4');
    await t.click('#homeSave'); await t.waitForSelector('#homeSay.good'); ok(await t.locator('#homeSave').isDisabled(), '홈페이지에 적용했어요');
    await t.setViewportSize({ width: 390, height: 844 }); await t.waitForTimeout(150); ok(await t.evaluate(() => document.documentElement.scrollWidth) <= 390, '폰에서 옆으로 넘치지 않아요'); await shot(t, 't_apps_m'); await t.setViewportSize({ width: 1280, height: 850 });

    for (const [k, w, h] of [['d', 1280, 800], ['l', 1366, 650], ['m', 390, 844], ['t', 820, 1180], ['tv', 1920, 1080]]) {
      const c = await br.newContext({ viewport: { width: w, height: h }, hasTouch: k === 'm' }), p = await c.newPage(); watch(p, k);
      await p.goto(H); await p.waitForFunction(() => localStorage.getItem('bb.home')); await p.waitForTimeout(250);
      for (const g of ['home', 'play', 'video', 'ask']) {
        if (g === 'home') { ok(await p.isVisible('#pg-home') && !(await p.isVisible('#pg-play')), '첫 화면은 놀이와 따로예요'); ok(await p.evaluate(() => [...document.querySelectorAll('.sign')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })), '푯말이 잘리지 않아요'); for (const s of ['play', 'video', 'ask']) { await p.click(`.sign[href="#${s}"]`); await p.waitForSelector('#pg-' + s); ok(!(await p.isVisible('#pg-home')), `푯말로 ${s} 에 가요`); await p.click('.logo'); await p.waitForSelector('#pg-home'); } } else await p.click(`#on [href="#${g}"]`); if (g === 'video') await p.click('#grades button:last-child'); await p.waitForTimeout(300);
        const [sh, sw, top] = await p.evaluate(() => { scrollTo(0, 9999); const r = [document.documentElement.scrollHeight, document.documentElement.scrollWidth, document.querySelector('.oh').getBoundingClientRect().top]; scrollTo(0, 0); return r; });
        await shot(p, `h_${k}_${g}`); ok((g === 'play' || sh <= h + 1) && sw <= w && top === 0, `${w}×${h} ${g}: ${g === 'play' ? '놀이는 아래로 이어져요' : '한 화면'} (${sh})`);
        if (g === 'play') { await p.click('#kinds button:has-text("혼자")'); const [over, rows, see] = await p.evaluate(() => { const r = document.getElementById('row'), t = [...r.children].map((e) => e.offsetTop); return [r.scrollWidth - r.clientWidth, new Set(t).size, r.children[0].querySelector('img').getBoundingClientRect().bottom]; }); ok(over <= 0 && rows > 1 && see <= h, `놀이가 ${rows}줄로 내려가고, 첫 줄 그림은 처음 화면에 보여요`); await shot(p, `h_${k}_play2`); }
      }
      if (k === 'd') {
        await p.goBack(); ok(await p.isVisible('#pg-video'), '뒤로 가기도 돼요'); await p.click('#on [href="#play"]');
        const names = async (n) => { await p.click(`#kinds button:has-text("${n}")`); return p.$$eval('#row b', (e) => e.map((x) => x.textContent)); };
        const cls = await names('수업용'); ok(!cls.includes('랜덤뽑기 경주장') && cls.includes('눈송이 짝 맞추기'), '선생님이 고른 묶음과 숨김이 홈페이지에 나와요'); ok((await names('혼자'))[1] === '눈송이 짝 맞추기' || (await names('혼자'))[0] === '눈송이 짝 맞추기', '순서도 따라와요');
        await p.click('#kinds button:has-text("수학")'); await p.waitForSelector('#row [href*="math-box/#u="]'); ok(!/개념/.test(await p.textContent('#pg-play')) && await p.locator('#row .g').count() >= 10, '놀이의 수학에는 수학 놀이만 나와요');
        await p.locator('#row .g').first().click(); await p.waitForSelector('#r-go'); await p.click('#ready [data-home]'); await p.waitForSelector('.box'); ok(!/개념/.test(await p.evaluate(() => document.body.innerText)), '놀이상자에도 개념이 없어요'); await p.goto(H);
        await p.click('#on [href="#video"]'); await p.click('#grades button:first-child'); await p.locator('#vg a').first().click(); await p.waitForSelector('.vwrap iframe'); ok(/youtube-nocookie\.com\/embed\/6lHnxYyavA4/.test(await p.getAttribute('.vwrap iframe', 'src')), '유튜브 주소를 넣은 영상은 유튜브로 열려요'); ok((await p.$$eval('.concept h3', (e) => e.map((x) => x.textContent.trim()).join())) === '1 개념 설명,2 개념 영상,3 예제 풀이,4 문제지 만들기', '수학 영상에는 개념·영상·예제·문제지가 나와요');
        ok(await p.locator('.concept video, .vbtn').count() === 0, '유튜브에 없는 영상은 나오지 않아요'); ok((await p.request.get(H + 'math-drill/video/e11_num2.mp4')).status() === 404, '영상 파일은 주소로도 열리지 않아요'); await shot(p, 'h_player');
        await p.goto(H + 'math-drill/concept.html#u=e21_num3'); await p.reload(); await p.waitForTimeout(400); ok(/곧 열려요/.test(await p.textContent('.concept')) && !(await p.locator('.vwrap').count()) && await p.locator('#c1').count() === 1, '영상이 없는 단원은 개념과 「곧 열려요」가 나와요'); { ok(await p.locator('#makeSheet').count() === 0 && /문제지는 준비 중/.test(await p.textContent('.concept')), '문제지가 없는 단원은 준비 중이라고 나와요'); await p.selectOption('#unit', 'e21_mul'); const u = await p.inputValue('#unit'); await p.click('#makeSheet'); await p.waitForSelector('.sheet.problems .prob'); ok(await p.inputValue('#unit') === u && await p.locator('.sheet.problems .prob').count() === 20 && await p.locator('.sheet.answers .alist li').count() === 20, '같은 단원 문제지와 정답지가 나와요'); await shot(p, 'h_sheet');
          await p.click('#toConcept'); await p.waitForSelector('#c1'); ok(await p.inputValue('#unit') === u, '문제지에서 개념으로 돌아가요'); await p.click('#toDrill'); await p.waitForSelector('.prob'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '문제지 화면이 옆으로 넘치지 않아요'); }
        await p.click('.tabs a'); await p.waitForURL(/#video$/); await p.waitForSelector('#vg a'); ok(await p.isVisible('#pg-video'), '개념 화면에서 수학 영상으로 돌아가요');
        await p.click('#on [href="#ask"]'); await p.click('#qb'); ok(/내용/.test(await p.textContent('#qs')), '빈 문의는 못 보내요');
        await p.fill('#qt', '[예시] <b>태블릿</b>에서 되나요?'); await p.fill('#qm', 'teacher@example.com'); await p.check('#qc'); await p.click('#qb'); await p.waitForSelector('#qs.ok'); ok(true, '문의를 보냈어요');
        await p.goto(H + '#play'); await p.click('#kinds button:has-text("수업용")'); await p.locator('#row .g', { hasText: '눈송이' }).click(); await p.waitForSelector('#bb-home a:has-text("놀이상자")'); await shot(p, 'h_two'); await p.click('#bb-home a:has-text("놀이상자")'); await p.waitForSelector('.box'); ok((await p.textContent('h1')) === '수업용 놀이상자' && !(await p.textContent('#b')).includes('랜덤뽑기 경주장'), '놀이에서 그 묶음의 놀이상자로 돌아가요(숨긴 앱은 없어요)'); await shot(p, 'h_box'); await p.goto(H + 'box/#play'); await p.reload(); ok((await p.textContent('h1')) === '혼자 · 둘이 놀이상자', '혼자 · 둘이 놀이상자'); await p.locator('.box .main').first().click(); await p.waitForSelector('#bb-home a:has-text("홈")'); ok(/#play$/.test(await p.getAttribute('#bb-home a:last-child', 'href')), '들어온 묶음으로 돌아가요');
        await p.goto(H + 'games/random-race/'); await p.waitForSelector('text=이 놀이는 지금 쉬고 있어요'); ok(true, '숨긴 앱은 주소로 들어와도 쉬는 중이에요');
        for (const u of ['hub/teacher/', 'lessons/', 'hub/backend/Code.gs', 'site/index.html', '.git/config', 'hub/config.js', 'functions/_hub.js']) ok((await p.request.get(H + u)).status() === 404, `/${u} 는 열리지 않아요`);
      }
      await c.close();
    }
    await t.click('[data-tab=ask]'); await t.waitForSelector('#askList .msg'); ok((await t.textContent('#askList .text')) === '[예시] <b>태블릿</b>에서 되나요?', '문의함에 글 그대로 와요'); await shot(t, 't_ask');
    await t.click('[data-a=done]'); await t.waitForSelector('#askList .tag.off'); ok((await t.textContent('#askTab')) === '문의함', '답장 표시를 하면 숫자가 사라져요'); await t.click('[data-a=del]'); await t.waitForFunction(() => !document.querySelector('#askList .msg')); ok(true, '문의를 지워요');
  } else {
    hub.T({ action: 'homeSave', home: { apps: APPS.map((a) => ({ id: a.id, on: true, k: a.k })) } });
    for (const a of APPS.filter((_, i) => i % 2 === Number(process.env.HALF || 0))) { const p = await br.newPage({ viewport: { width: 1024, height: 768 } }); watch(p, a.id); await p.goto(H + a.open); await p.waitForTimeout(2500); const n = await p.evaluate(() => document.body.innerText.trim().length); ok(n > 10, `${a.name} 열려요`); if (!a.video) for (const [w, h] of [[1024, 768], [390, 780]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(1300); const t = await p.evaluate(() => [...document.querySelectorAll('#bb-home a, #home .back')].filter((e) => e.offsetWidth).map((e) => e.textContent).join()); ok(t === (a.id === 'math-box' ? '← 홈' : '← 홈,← 놀이상자'), `${a.name} ${w}: ${t}`); } await p.setViewportSize({ width: 1024, height: 768 }); 
      const go = p.locator('button:visible, a:visible').filter({ hasText: /^(게임 시작|출발!|놀이 시작!|🌱 처음부터 하기|1단계|쉬움|네온 야시장|.*눈 놀이터|.*게임하기)/ }).first(); if (await go.count()) { await go.click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(1800); ok(true, `${a.name} 시작해 봤어요`); }
      await shot(p, 'a_' + a.id); await p.close(); }
  }
  ok(!bad.length, '오류 없음 ' + bad.slice(0, 8).join(' | '));
} finally { await br.close(); srv.close(); }
