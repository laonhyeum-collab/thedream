// 화면 시험: 공개용 홈페이지를 처음부터 끝까지 눌러 봐요. 준비: node build.mjs (SKIP_PIXEL=1 도 돼요) → node tests/e2e.mjs (SHOT=폴더 로 화면 사진)
// PART=apps HALF=0|1 이면 옮긴 앱을 하나씩 열어 「← 홈」 단추를 봐요. 서버(가짜 저장소 · 홈페이지)는 이 파일이 켜요
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadHub } from '../../hub/tests/fake-gas.mjs';
import { APPS } from '../list.js';
import { HOME, merge, pack } from '../../games/eduland/js/catalog.js';
import { onRequestPost as ask } from '../functions/api/ask.js';
const { chromium } = createRequire(import.meta.url)('playwright'), DIST = fileURLToPath(new URL('../dist', import.meta.url)), SHOT = process.env.SHOT || '';
const hub = loadHub('t1'), bad = [], ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); }, listen = (s) => new Promise((r) => s.listen(0, () => r(s.address().port)));
const gas = createServer((q, r) => { let b = ''; q.on('data', (d) => (b += d)).on('end', () => r.end(JSON.stringify(hub.call(JSON.parse(b || '{}'))))); }), env = { HUB_URL: 'http://127.0.0.1:' + await listen(gas) };
const TYPE = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let home = null, edu = null;
const web = createServer((q, r) => {
  const u = decodeURI(q.url.split('?')[0]); if (u === '/api/home') { r.setHeader('content-type', 'application/json'); return r.end(JSON.stringify({ ok: true, home, edu })); }
  if (u === '/api/ask') { let b = ''; q.on('data', (d) => (b += d)).on('end', async () => { const x = await ask({ env, request: new Request(H + 'api/ask', { method: 'POST', headers: { origin: q.headers.origin || '' }, body: b }) }); r.statusCode = x.status; r.setHeader('content-type', 'application/json'); r.end(await x.text()); }); return; }
  const f = join(DIST, u.endsWith('/') ? u + 'index.html' : u); if (!existsSync(f) || statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TYPE[extname(f)] || 'application/octet-stream'); createReadStream(f).pipe(r);
}), H = `http://127.0.0.1:${await listen(web)}/`;
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const watch = (p, n) => { p.setDefaultTimeout(10000); p.on('pageerror', (e) => bad.push(`${n}: ${e.message}`)); p.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(H)) bad.push(`${n}: ${r.status()} ${r.url()}`); }); }, shot = (p, n) => (SHOT ? p.screenshot({ path: `${SHOT}/${n}.png` }) : null);
try {
  if (process.env.PART === 'apps') {
    for (const a of APPS.filter((_, i) => i % 2 === Number(process.env.HALF || 0))) {
      if (process.env.SKIP_PIXEL && a.id === 'pixel-magic-lab') continue; const p = await br.newPage({ viewport: { width: 1024, height: 768 } }); watch(p, a.id); await p.goto(H + a.open); await p.waitForTimeout(1500); ok(await p.evaluate(() => document.body.innerText.trim().length) > 10, `${a.name} 열려요`);
      if (!a.video) for (const [w, h] of [[1024, 768], [390, 780]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(1200); const t = await p.evaluate(() => [...document.querySelectorAll('#bb-home a, #home .back')].filter((e) => e.offsetWidth).map((e) => e.textContent).join()); ok(t === '← 홈', `${a.name} ${w}: ${t}`); }
      await p.close();
    }
  } else {
    for (const [k, w, h] of [['d', 1280, 800], ['l', 1366, 650], ['m', 390, 844], ['t', 820, 1180], ['tv', 1920, 1080]]) {
      const c = await br.newContext({ viewport: { width: w, height: h }, hasTouch: k === 'm' }), p = await c.newPage(); watch(p, k); home = null; edu = null;
      await p.goto(H); await p.waitForTimeout(800); const one = await p.evaluate(() => [document.documentElement.scrollHeight, [...document.querySelectorAll('.spot')].every((e) => { const i = e.querySelector('i'), r = e.getBoundingClientRect(), P = i.style.clipPath.match(/[\d.]+/g).map(Number), X = P.filter((_, n) => !(n % 2)), Y = P.filter((_, n) => n % 2), mx = r.left + r.width * (Math.min(...X) + Math.max(...X)) / 200, my = r.top + r.height * (Math.min(...Y) + Math.max(...Y)) / 200, half = r.width * (Math.max(...X) - Math.min(...X)) / 200 * 0.55; return mx - half >= 0 && mx + half <= innerWidth && my > 60 && my < innerHeight - 40 && document.elementFromPoint(mx, my).closest('.spot') === e; })]);
      ok(one[0] <= h + 1 && one[1], `${w}×${h} 첫 화면: 간판 네 개가 다 보이고, 누르면 그 가게예요`); ok(await p.isVisible('#soon') && !(await p.getAttribute('#toEdu', 'href')), '에듀랜드를 열기 전에는 꾸미는 중이라고 나와요'); await shot(p, `h_${k}_home`);
      for (const g of ['math', 'code', 'think', 'ask']) {
        if (g === 'ask') await p.click('#on [href="#ask"]'); else { await p.click(`.spot[href="#${g}"]`); } await p.waitForSelector('#pg-' + g); await p.waitForTimeout(200); await shot(p, `h_${k}_${g}`);
        ok(await p.isHidden('#pg-home') && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && await p.locator('#on .on').count() === 1, `${g}: 옆으로 안 넘쳐요`); await p.goBack(); await p.waitForSelector('#pg-home'); }
      await p.click('#calm'); ok(await p.getAttribute('#calm', 'aria-pressed') === 'true', '「편안한 화면」을 누르면 멈춰요');
      if (k === 'd') {
        await p.goto(H + '#video'); ok(await p.isVisible('#pg-math'), '예전 「수학 영상」 주소는 수학으로 이어져요');
        await p.click('#grades button:has-text("초3")'); await p.locator('#units li', { hasText: '덧셈과 뺄셈' }).locator('.g').click(); await p.waitForSelector('#c5'); await p.waitForTimeout(1200); await shot(p, 'h_concept_game');
        ok((await p.$$eval('.concept h3', (e) => e.map((x) => x.textContent.replace(/[\d\s]/g, '')).slice(0, 3).join())) === '개념설명,개념영상,놀이', '한 화면에서 개념 → 영상 → 놀이로 이어져요'); ok(await p.evaluate(() => { const r = document.getElementById('c5').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }), '「놀이」를 누르면 놀이 자리로 바로 가요');
        await p.click('.tabs a'); await p.waitForURL(/#math$/); await p.waitForSelector('#units li'); ok((await p.textContent('#grades .on')) === '초3', '돌아오면 보던 학년이 그대로예요');
        home = { vids: { e11_num1: { yt: '6lHnxYyavA4' } } }; await p.reload(); await p.click('#grades button >> nth=0'); await p.locator('.steps .v').first().click(); await p.waitForSelector('.vwrap iframe'); await p.waitForTimeout(700); ok(await p.evaluate(() => { const r = document.getElementById('c3').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }) && /youtube-nocookie/.test(await p.getAttribute('.vwrap iframe', 'src')), '「영상」을 누르면 영상 자리로 바로 가요'); await shot(p, 'h_concept_video');
        await p.goto(H + 'math-drill/concept.html#u=e21_mul'); await p.reload(); await p.click('#makeSheet'); await p.waitForSelector('.sheet.problems .prob'); ok(await p.locator('.sheet.problems .prob').count() === 20, '같은 단원 문제지가 나와요');
        // 선생님이 고른 뒤
        const L = merge(null); L.find((a) => a.id === 'star-sum').on = true; edu = pack(L, true, { code: ['robot-maze'], think: ['snow-match', 'lunch-fit'] }); await p.goto(H + '#code'); await p.reload(); await p.waitForFunction(() => document.querySelectorAll('.games[data-c=code] .game').length === 1); ok(await p.locator('.games[data-c=think] .game').count() === 2, '관리자 앱에서 고른 놀이만 나와요');
        await p.click('.games[data-c=code] .game'); await p.waitForSelector('#bb-home a'); ok(/#code$/.test(await p.getAttribute('#bb-home a', 'href')), '놀이에서 「← 홈」을 누르면 코딩으로 돌아가요'); await p.click('#bb-home a'); await p.waitForSelector('#pg-code');
        await p.goto(H + 'games/star-sum/'); await p.waitForSelector('#bb-home a'); ok(!(await p.locator('text=지금 쉬고 있어요').count()), '에듀랜드에 고른 놀이는 열려요'); await p.goto(H + 'games/five-bell/'); await p.waitForSelector('text=이 놀이는 지금 쉬고 있어요'); ok(true, '고르지 않은 놀이는 주소로 들어와도 쉬는 중이에요');
        await p.goto(H); await p.waitForSelector('#toEdu[href]'); await p.click('#toEdu'); await p.waitForURL(/games\/eduland\/$/); ok(true, '열면 에듀랜드로 들어가요');
        await p.goto(H + '#ask'); await p.click('#qb'); ok(/내용/.test(await p.textContent('#qs')), '빈 문의는 못 보내요'); await p.fill('#qt', '[예시] <b>태블릿</b>에서 되나요?'); await p.fill('#qm', 'teacher@example.com'); await p.check('#qc'); await p.click('#qb'); await p.waitForSelector('#qs.ok'); ok(hub.T({ action: 'askList' }).list[0].text === '[예시] <b>태블릿</b>에서 되나요?', '문의가 문의함에 글 그대로 와요');
        for (const u of ['hub/teacher/', 'lessons/', 'eduland-admin/', 'hub/backend/Code.gs', 'hub/config.js']) ok((await p.request.get(H + u)).status() === 404, `/${u} 는 열리지 않아요`);
      }
      await c.close();
    }
  }
  ok(!bad.length, '오류 없음 ' + bad.slice(0, 8).join(' | '));
} finally { await br.close(); web.close(); gas.close(); }
