// 브라우저 시험(생각 퍼즐 세계 여행): games 폴더에서 python3 -m http.server 8765 후
// node games/learning-island/tests/trip-e2e.mjs  (BASE=주소, SHOT=사진 폴더)
// 여권 만들기 → 지도 → 한국 퍼즐 4개를 진짜로 끌고 눌러서 풀기 → 도장 → 반 진도 2주 → 일본으로 출항
import { createRequire } from 'node:module';
import { LANDS } from '../js/trip-data.js';
import * as T from '../js/trip-logic.js';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/learning-island/';
const SHOT = process.env.SHOT || '/tmp';
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✔', m); };
const b = await chromium.launch();
const errors = [];

async function open(vp, dsf = 1) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, hasTouch: vp.width < 600 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|net::ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  await p.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  return p;
}
// 퍼즐 판(svg) 좌표 → 화면 좌표
const toScreen = (p, x, y) => p.evaluate(([x, y]) => { const s = document.querySelector('#stage svg'), m = s.getScreenCTM(); const pt = s.createSVGPoint(); pt.x = x; pt.y = y; const r = pt.matrixTransform(m); return [r.x, r.y]; }, [x, y]);
const posOf = (p, i) => p.evaluate((i) => { const t = document.querySelector(`#stage g[data-i="${i}"]`).getAttribute('transform'); const m = /translate\(([-\d.]+)[ ,]([-\d.]+)\)/.exec(t); return [+m[1], +m[2]]; }, i);
// 조각 안쪽 한 점(화면): 첫 번째 도형의 가운데
const grabPoint = (p, i) => p.evaluate((i) => { const el = document.querySelector(`#stage g[data-i="${i}"]`).firstElementChild; const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i);
async function drag(p, from, to) { await p.mouse.move(...from); await p.mouse.down(); await p.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 4 }); await p.mouse.move(...to, { steps: 4 }); await p.mouse.up(); }
async function tap(p, at) { await p.mouse.move(...at); await p.mouse.down(); await p.mouse.up(); }

async function solveTangram(p, P) {
  for (let i = 0; i < P.pieces.length; i++) {
    const taps = ((360 - P.start[i]) % 360) / 45;
    for (let k = 0; k < taps; k++) { const g = await p.evaluate((i) => { const el = document.querySelector(`#stage g[data-i="${i}"] polygon`); const pts = el.getAttribute('points').split(' ').map((s) => s.split(',').map(Number)); const cx = pts.reduce((a, v) => a + v[0], 0) / pts.length, cy = pts.reduce((a, v) => a + v[1], 0) / pts.length; const t = el.parentNode.getAttribute('transform'); const m = /translate\(([-\d.]+)[ ,]([-\d.]+)\)/.exec(t); return [+m[1] + cx * 0.5, +m[2] + cy * 0.5]; }, i); await tap(p, await toScreen(p, ...g)); }
    // 빈자리 가운데로(같은 모양 자리)
    const W = Math.max(...P.pieces.flatMap((q) => q.p.map((v) => v[0]))), ox = (12 - W) / 2, oy = 0.6;
    const [sx, sy] = T.centroid(P.pieces[i].p.map(([x, y]) => [x + ox, y + oy]));
    const [cx, cy] = await posOf(p, i);
    await drag(p, await toScreen(p, cx, cy), await toScreen(p, sx, sy));
  }
}
async function solveBoard(p, P) {
  const plan = T.boardSolution(P.w, P.h, P.pieces);
  const VW = Math.max(3 * 4.2, P.w + 2), bx = (VW - P.w) / 2, by = 0.5;
  for (const { pi, f, ox, oy } of plan) {
    let c = T.normCells(P.pieces[pi]), taps = 0;
    while (JSON.stringify(c) !== JSON.stringify(f)) { c = T.turnCells(c); taps++; }
    for (let k = 0; k < taps; k++) await tap(p, await grabPoint(p, pi));
    const [x, y] = await posOf(p, pi);
    const from = await toScreen(p, x + f[0][0] + 0.5, y + f[0][1] + 0.5), to = await toScreen(p, bx + ox + f[0][0] + 0.5, by + oy + f[0][1] + 0.5);
    await drag(p, from, to);
  }
}
function slidePath(start) {
  const keyOf = (bs) => bs.map((x) => x[0] + '' + x[1]).join('|');
  const prev = new Map([[keyOf(start), null]]); let q = [start];
  while (q.length) {
    const nq = [];
    for (const bs of q) {
      if (T.slideWin(bs)) { const path = []; let k = keyOf(bs); while (prev.get(k)) { const { from, mv } = prev.get(k); path.unshift(mv); k = from; } return path; }
      bs.forEach((bb, i) => { const [lo, hi] = T.slideRange(bs, i), cur = bb[3] === 'v' ? bb[0] : bb[1]; for (let v = lo; v <= hi; v++) { if (v === cur) continue; const nb = bs.map((x) => x.slice()); if (bb[3] === 'v') nb[i][0] = v; else nb[i][1] = v; const k = keyOf(nb); if (!prev.has(k)) { prev.set(k, { from: keyOf(bs), mv: { i, from: cur, to: v } }); nq.push(nb); } } });
    }
    q = nq;
  }
  return null;
}
async function solveSlide(p, P) {
  const path = slidePath(P.boats.map((x) => x.slice())), bs = P.boats.map((x) => x.slice());
  for (const { i, from, to } of path) {
    const [r, c, , d] = bs[i];
    const a = d === 'v' ? [c + 0.5, from + 0.5] : [from + 0.5, r + 0.5], z = d === 'v' ? [c + 0.5, to + 0.5] : [to + 0.5, r + 0.5];
    await drag(p, await toScreen(p, ...a), await toScreen(p, ...z));
    if (d === 'v') bs[i][0] = to; else bs[i][1] = to;
  }
  return path.length;
}
async function solveNumber(p, P) {
  for (let r = 0; r < P.rounds; r++) {
    await p.waitForSelector('.item:not(.no)');
    for (let n = 1; n <= P.max; n++) {
      const el = p.locator(`.item[data-n="${n}"]`);
      if (await el.evaluate((e) => e.classList.contains('no'))) continue;
      await el.click();
      if (await el.evaluate((e) => e.classList.contains('yes'))) break;
      ok(/힌트에 안 맞아요/.test(await p.textContent('#msg')) || r > 0 || n > 1, '틀리면 어느 힌트가 안 맞는지 알려 줘요');
    }
    await p.waitForTimeout(1150);
  }
}
async function playLand(p, id, shots) {
  const L = LANDS[id];
  for (const k of ['tangram', 'board', 'slide', 'number']) {
    await p.click(`.pz[data-k="${k}"]`);
    await p.waitForSelector('#puz:not([hidden])');
    if (shots) await p.screenshot({ path: `${SHOT}/trip-${id}-${k}.png` });
    if (k === 'tangram') await solveTangram(p, L.puzzles.tangram);
    if (k === 'board') await solveBoard(p, L.puzzles.board);
    if (k === 'slide') await solveSlide(p, L.puzzles.slide);
    if (k === 'number') await solveNumber(p, L.puzzles.number);
    await p.waitForSelector('#pop:not([hidden])', { timeout: 5000 });
    ok(/해냈어요/.test(await p.textContent('#popCard')), `${id} ${k} 풀었어요`);
    await p.click('#popCard button');
    if (k !== 'number') { await p.waitForSelector('#land:not([hidden])'); ok(await p.locator(`.pz[data-k="${k}"].done`).count() === 1, `${k} ✅ 표시`); }
  }
}

{
  const p = await open({ width: 1280, height: 800 });
  await p.goto(BASE + 'trip.html');
  await p.waitForSelector('#login:not([hidden])');
  await p.click('#makePass');
  ok(await p.locator('#login:not([hidden])').count() === 1, '별명이 없으면 출발 안 해요');
  await p.fill('#nick', '<b>별빛</b>!!');
  await p.click('.dot[data-k="shirt"][data-i="1"]');
  await p.click('#makePass');
  await p.waitForSelector('#pass:not([hidden])');
  const info = await p.textContent('#book');
  ok(/b별빛b/.test(info) && !/<b>/.test(await p.innerHTML('#book .fl b')), '별명은 글자만 남겨요');
  ok(/TP[A-Z0-9]{7}/.test(info) && /P<WLD<</.test(info), '여권 번호·아래 줄');
  await p.screenshot({ path: `${SHOT}/trip-pass-info.png` });
  await p.click('#pPrev'); await p.screenshot({ path: `${SHOT}/trip-pass-cover.png` });
  await p.click('#pClose');
  await p.waitForSelector('#map:not([hidden])');
  ok(/지금 출발 위치/.test(await p.textContent('#here')) && /부산/.test(await p.textContent('#here')), '지도에 출발 위치: 부산');
  await p.screenshot({ path: `${SHOT}/trip-map.png` });
  await p.click('#goLand');
  await p.waitForSelector('#land:not([hidden])');
  await p.screenshot({ path: `${SHOT}/trip-kr.png` });
  await playLand(p, 'kr', true);
  // 도장
  await p.waitForSelector('#pass:not([hidden]) .stamp.slam');
  await p.waitForTimeout(700);
  await p.screenshot({ path: `${SHOT}/trip-stamp.png` });
  ok(/한국/.test(await p.textContent('.stamp')), '여권에 태극기 도장');
  await p.click('#pClose');
  await p.waitForSelector('#pop:not([hidden])');
  ok(/다음 수업이 끝나면/.test(await p.textContent('#popCard')), '1주 진도면 항구에서 기다려요');
  await p.click('#popCard button');
  ok(/도장 받았어요/.test(await p.textContent('#here')), '지도: 도장 받고 기다리는 중');
  await p.click('#wkPlus');
  await p.waitForTimeout(4600);
  ok(/일본/.test(await p.textContent('#here')), '반 진도 2주 → 배가 일본으로');
  await p.screenshot({ path: `${SHOT}/trip-map2.png` });
  await p.reload();
  await p.waitForSelector('#map:not([hidden])');
  ok(/일본/.test(await p.textContent('#here')), '새로 열어도 기록이 남아요');
  await p.click('#goLand');
  await p.waitForSelector('#land:not([hidden])');
  await p.screenshot({ path: `${SHOT}/trip-jp.png` });
  await playLand(p, 'jp', true);
  await p.waitForSelector('#pass:not([hidden]) .stamp.slam'); await p.waitForTimeout(700);
  ok(await p.locator('#book .stamp').count() === 2, '도장 2개');
  await p.screenshot({ path: `${SHOT}/trip-stamp2.png` });
  await p.close();
}
{
  // 휴대폰
  const p = await open({ width: 390, height: 844 });
  await p.goto(BASE + 'trip.html');
  await p.fill('#nick', '바다');
  await p.click('#makePass'); await p.click('#pClose');
  await p.waitForSelector('#map:not([hidden])');
  const over = await p.evaluate(() => document.documentElement.scrollWidth);
  ok(over <= 390, '휴대폰: 옆으로 넘치지 않아요(지도만 안에서 밀어요) ' + over);
  await p.screenshot({ path: `${SHOT}/trip-phone-map.png` });
  await p.click('#goLand'); await p.waitForSelector('#land:not([hidden])');
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, '휴대폰: 나라 화면');
  await p.screenshot({ path: `${SHOT}/trip-phone-kr.png`, fullPage: true });
  for (const k of ['tangram', 'board', 'slide', 'number']) {
    await p.click(`.pz[data-k="${k}"]`); await p.waitForSelector('#puz:not([hidden])');
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, '휴대폰: ' + k);
    await p.screenshot({ path: `${SHOT}/trip-phone-${k}.png` });
    await p.click('.btn.hint');
    ok(/💡/.test(await p.textContent('#msg')) && await p.locator('.btn.hint').isDisabled(), '💡 힌트 1번 쓰고 꺼져요: ' + k);
    if (k === 'slide') { await solveSlide(p, LANDS.kr.puzzles.slide); await p.waitForSelector('#pop:not([hidden])'); ok(true, '휴대폰에서 배 빼내기 풀기'); await p.click('#popCard button'); continue; }
    await p.click('#backLand');
  }
  await p.click('#openPass2'); await p.click('#pNext'); await p.click('#pNext');
  await p.screenshot({ path: `${SHOT}/trip-phone-stamps.png` });
  await p.close();
}
await b.close();
ok(errors.length === 0, '콘솔 오류 없음 ' + errors.join(' | '));
