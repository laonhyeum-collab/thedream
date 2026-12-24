import { open } from './cap.mjs';
import { C, V, H, H3, until, pick } from './clips.mjs';
import fs from 'node:fs';
const nm = (n, v) => `${n}_${v ? 'v' : 'h'}`, ROOT = new URL('../', import.meta.url).pathname;
// 앱 파일 끝에 한 줄을 덧붙여 화면 속 값을 읽어요(저장소 파일은 그대로)
export const hook = (path, extra) => (c) => c.route('**/' + path, async (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(ROOT + path, 'utf8') + '\n' + extra }));
export const S = { w: 640, h: 360, dpr: 3 };   // 글자가 많은 앱은 가로에서도 크게
/* 겨울 골목 음악 가게: 첫날(실수) → 익숙해짐 → 마감 */
C.street = async (v) => {
  const r = await open({ name: nm('street', v), ...(v ? V : { w: 1024, h: 576, dpr: 1.875 }), seed: 11, route: hook('games/music-street/js/app.js', 'window.__r = () => round;') }); const P = r.page;
  await r.goto('games/music-street/', 2200); await r.skip(0.5); r.mark('home'); await r.run(1.2);
  await P.locator('#shopGrid button').first().click(); await r.skip(0.3); await P.locator('#levelGrid button').first().click(); await P.waitForTimeout(500); await r.skip(0.6); r.mark('open'); await r.run(1.4);
  const key = async (id, s) => { await r.tap(`#keys [data-note="${id}"]`, s); };
  const q = () => P.evaluate(() => __r().question); const st = () => P.evaluate(() => __r().slots.map((s) => s && s.state));
  let a = await q(), w = await P.evaluate((a) => __r().cfg.pool.find((x) => x !== a), a);
  r.mark('wrong'); await key(w, 0.5); await r.run(1.5); r.mark('first'); await key(a, 0.5); await r.run(0.9); a = await q(); if (a) { await key(a, 0.4); } r.unhand();
  r.mark('wait'); await until(r, () => __r().slots.some((s) => s && s.state === 'golden'), 12); r.mark('golden'); await r.run(0.7); await r.tap('#griddle .slot >> nth=1', 0.4); r.mark('serve'); await r.run(1.2);
  r.unhand(); await until(r, () => __r().slots.some((s) => s && s.state === 'burnt'), 14); r.mark('burnt'); await r.run(1.4);
  r.mark('good'); const e = r.t + (v ? 13 : 15); while (r.t < e) { const s = await st(), i = s.findIndex((x) => x === 'golden' || x === 'burnt'); if (i >= 0) { await r.tap(`#griddle .slot >> nth=${i}`, 0.2); await r.run(0.1); continue; } a = await q(); if (a && s.includes(null)) { await key(a, 0.24); await r.run(0.12); } else await r.frame(); }
  r.unhand(); for (let k = 0; k < 400; k++) { const s = await st(), i = s.findIndex((x) => x === 'golden' || x === 'burnt'); if (await P.evaluate(() => __r().over)) break; if (i >= 0) await P.locator(`#griddle .slot >> nth=${i}`).dispatchEvent('pointerdown'); a = await q(); if (a && s.includes(null)) await P.locator(`#keys [data-note="${a}"]`).dispatchEvent('pointerdown'); await r.skip(0.3); }
  await until(r, () => !document.querySelector('#result').hidden, 6, false); r.mark('end'); await r.run(2.4); await r.done();
};
/* 뮤직 플레이 팩토리: 재료를 하나씩 쌓을 때마다 비트가 두꺼워져요 */
C.mfact = async (v) => {
  const r = await open({ name: nm('mfact', v), ...(v ? { w: 540, h: 960, dpr: 2 } : { w: 1200, h: 675, dpr: 1.6 }), seed: 2 }); const P = r.page;
  await r.goto('music-factory/', 1500); await r.skip(0.3); await P.click('#playerGuest'); await r.skip(0.4); r.mark('home'); await r.run(0.8);
  await P.locator('text=음악 만들기').first().click(); await r.skip(0.3); r.mark('themes'); await r.run(0.9); await P.click('.theme-card[data-theme="bingsu"]'); await P.waitForTimeout(800); await r.skip(0.6);
  await P.evaluate(() => { const b = document.querySelector('#bpm'); b.value = 130; b.dispatchEvent(new Event('input', { bubbles: true })); b.dispatchEvent(new Event('change', { bubbles: true })); });
  const put = async (ing, row, col, s) => { await r.drag(`#palette .ing[data-ing="${ing}"]`, `#cupRows .slot[data-row="${row}"][data-col="${col}"]`, s, 0.14); await r.run(0.06); };
  const add = (l) => P.evaluate((l) => { for (const [ing, row, col] of l) window.__mpf.state.items.push({ id: 'p' + Math.random().toString(36).slice(2), ing, row, col, size: window.__mpf.state.items[0]?.size ?? 1 }); }, l);
  const play = async (k) => { r.unhand(); await P.click('#btnPlay'); r.mark('play' + k); await until(r, () => document.querySelector('#btnPlay .cl').textContent.trim() === '재생', 14); r.mark('stop' + k); await r.run(0.15); };
  const E = [0, 1, 2, 3, 4, 5, 6, 7]; r.mark('create'); await r.run(0.6);
  await put('ice', 0, 0, 0.34); await put('ice', 1, 0, 0.3); await add(E.slice(2).map((x) => ['ice', x, 0])); await play(1);
  await put('redbean', 0, 1, 0.34); await add(E.slice(1).map((x) => ['redbean', x, 1])); await play(2);
  await put('mango', 0, 2, 0.34); await add([2, 4, 6].map((x) => ['mango', x, 2])); await play(3);
  await put('strawberry', 1, 2, 0.34); await add([[ 'strawberry', 5, 2], ['cereal', 3, 2], ['jelly', 7, 2]]); await play(4);
  await r.run(0.8); await r.done();
};
/* 픽셀 마법사 연구소: 정답 코드로 그림이 한 칸씩 살아나요 */
C.pixel = async (v) => {
  const r = await open({ name: nm('pixel', v), w: 1280, h: 720, dpr: 2, seed: 2 }); const P = r.page, VV = '.mode-grid:not([hidden])';
  await r.goto('pixel-magic-lab/dist/', 1200);
  await P.evaluate(() => { localStorage.setItem('pixel-magic-lab:players', JSON.stringify([{ name: '별빛', lastAt: 1 }])); localStorage.setItem('pixel-magic-lab:p:' + encodeURIComponent('별빛') + ':settings', JSON.stringify({ seenGuide: true, unlockAll: true })); }); await P.reload(); await P.waitForTimeout(900); await r.skip(0.3);
  await P.locator('.player-chip button', { hasText: '별빛' }).first().click(); await r.skip(0.8); r.mark('home'); await r.run(0.8);
  await P.locator('.icon-btn[aria-label="선생님 메뉴"]').click(); await r.skip(0.2); await P.locator('.switch-row').nth(1).click(); await P.keyboard.press('Escape'); await r.skip(0.3);
  const load = async (n) => { await P.locator(`${VV} .list-btn`).click(); await r.skip(0.3); await P.locator('.map-card .map-num', { hasText: new RegExp(`^${n}$`) }).click(); await r.skip(0.3); await P.locator(`${VV} .teacher-btn`).click(); await r.skip(0.3); await P.getByRole('button', { name: '작업 공간에 불러오기' }).click(); await r.skip(3); await P.evaluate((q) => { const s = document.querySelector(q + ' .stage-card'); s.scrollIntoView({ block: 'start' }); }, VV); };
  for (const n of [5, 7, 13, 14, 19, 20, 17, 18]) {
    await load(n); await r.box('stage' + n, `${VV} .pixel-canvas`); await r.box('script', `${VV} .script-card`); const sp = P.locator(`${VV} .speed button`); await sp.nth(2).click(); r.mark('m' + n); await r.run(0.25); await P.locator(`${VV} [data-testid=run]`).click();
    await until(r, () => !!document.querySelector('.success-modal'), 25); r.mark('ok' + n); await r.run(0.9); await P.locator('.success-modal').getByRole('button', { name: /내 코드 다시 보기/ }).click(); await r.skip(0.4);
  }
  await r.done();
};
/* 냉장고 셰프 */
C.chef = async (v) => {
  const r = await open({ name: nm('chef', v), ...(v ? V : { w: 960, h: 540, dpr: 2 }), seed: 2 }); const P = r.page;
  await r.goto('recipe-chef/', 1500); await r.skip(0.4); r.mark('home'); await r.run(0.8);
  const type = async (q, t) => { for (const ch of t) { await P.locator(q).pressSequentially(ch); await r.run(0.09); } };
  await r.tap('#dish', 0.3); r.mark('type'); await type('#dish', '김치볶음밥'); await r.run(0.3);
  await P.evaluate(() => document.querySelector('#quick').scrollIntoView({ block: 'center' })); await r.run(0.3); r.mark('ings');
  for (const x of ['밥', '김치', '계란', '햄', '대파']) { await r.tap(P.locator('#quick button', { hasText: new RegExp('^[^가-힣]*' + x + '$') }), 0.24); await r.run(0.1); }
  await P.evaluate(() => document.querySelector('#make').scrollIntoView({ block: 'center' })); await r.run(0.3); await r.tap('#make', 0.4); r.mark('make'); r.unhand(); await r.run(0.8); await P.waitForTimeout(300);
  const max = await P.evaluate(() => { document.querySelector('#result').scrollIntoView({ block: 'start' }); return document.documentElement.scrollHeight - innerHeight; }); await r.run(1.2); r.mark('recipe');
  const y0 = await P.evaluate(() => scrollY); for (let i = 1; i <= 260; i++) { await P.evaluate((y) => scrollTo(0, y), y0 + (max - y0) * (i / 260)); await r.frame(); } r.mark('bottom'); await r.run(0.4);
  await P.evaluate(() => document.querySelector('#rec').scrollIntoView({ block: 'start' })); await r.run(0.3); r.mark('rec'); for (const t of [1, 2, 3]) { const b = P.locator('#recTabs button').nth(t); if (await b.count()) { await r.tap(b, 0.3); await r.run(0.7); } } await r.done();
};
/* 연산 문제은행 · 수학 개념 */
C.math = async (v) => {
  const r = await open({ name: nm('math', v), ...(v ? { w: 480, h: 853, dpr: 2.25 } : { w: 1120, h: 630, dpr: 1.71429 }), seed: 2, init: () => { window.print = () => { window.__printed = 1; }; } }); const P = r.page;
  await r.goto('math-drill/', 1200); await r.skip(0.4); r.mark('home'); await r.run(0.6);
  const sel = async (q, i) => { await r.tap(q, 0.3); await P.selectOption(q, { index: i }); await r.run(0.35); };
  r.mark('pick'); await sel('#grade', 2); await sel('#unit', 1); await r.tap(P.locator('#level button, #level label').nth(1), 0.3); await r.run(0.3); await sel('#count', 1);
  await P.evaluate(() => document.querySelector('#make').scrollIntoView({ block: 'center' })); await r.run(0.15); await r.tap('#make', 0.35); r.mark('made'); r.unhand(); await r.run(0.4); await P.evaluate(() => document.querySelector('#papers').scrollIntoView({ block: 'start' })); await r.run(1);
  const s = await P.evaluate(() => [scrollY, document.documentElement.scrollHeight - innerHeight]); r.mark('paper'); for (let i = 1; i <= 170; i++) { await P.evaluate((y) => scrollTo(0, y), s[0] + (s[1] - s[0]) * (i / 170)); await r.frame(); } r.mark('answer'); await r.run(0.8);
  await P.goto(P.url().replace(/index\.html.*|math-drill\/.*/, 'math-drill/concept.html')); await P.waitForTimeout(1000); await r.skip(0.4); r.mark('concept'); await r.run(0.6); await P.selectOption('#grade', { index: 2 }); await r.run(0.3);
  const m = await P.evaluate(() => { document.querySelector('#concept').scrollIntoView({ block: 'start' }); return [scrollY, document.documentElement.scrollHeight - innerHeight]; }); for (let i = 1; i <= 240; i++) { await P.evaluate((y) => scrollTo(0, y), m[0] + Math.min(m[1] - m[0], 2200) * (i / 240)); await r.frame(); } r.mark('cend'); await r.done();
};
