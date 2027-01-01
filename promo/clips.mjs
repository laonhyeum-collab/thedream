// 앱마다 어떤 화면을 찍을지. 쓰는 법: WORK=폴더 node promo/run.mjs five_v five_h …   (_v 세로, _h 가로)
import { open } from './cap.mjs';
import fs from 'node:fs';
export const C = {};
const V = { w: 432, h: 768, dpr: 2.5 }, H = { w: 1280, h: 720, dpr: 1.5 }, H3 = { w: 1280, h: 720, dpr: 1.25 };
const until = async (r, f, max = 20, rec = true) => { for (let t = 0; t < max; t += 1 / 30) { if (await r.page.evaluate(f)) return true; rec ? await r.frame() : await r.skip(0.033); } console.log('기다리다 끝남', String(f).slice(0, 60)); return false; };
const pick = async (r, id, v) => r.page.evaluate(([i, x]) => { const d = document.getElementById(i)?.closest('details'); if (d) d.open = true; document.querySelector(`#${i} button[data-v="${x}"]`).click(); if (d) d.open = false; }, [id, v]);

/* 다섯이면 땡! */
C.five = async (v) => {
  const r = await open({ name: v ? 'five_v' : 'five_h', ...(v ? V : H3) });
  await r.goto('games/five-bell/?test', 2500); await pick(r, 'num', '3'); await pick(r, 'speed', 'fast'); await pick(r, 'level', 'easy'); await r.skip(0.6);
  if (!v) { r.mark('home'); await r.run(1.2); }
  await r.tap('#go', v ? 0.05 : 0.5); r.unhand(); await r.skip(2.2);
  await r.page.evaluate(() => {   // 카드 차례를 정해 둬요: 2+3 → 4+1 → 함정(4개) → 2+2+1
    const S = 'fish2 donut1 fish3 pudding1 donut4 songpyeon2 donut1 fish3 fish1 donut1 donut1 songpyeon2 songpyeon2 songpyeon1 donut3 fish2'.split(' ').map((x) => ({ kind: x.slice(0, -1), n: +x.slice(-1) })); let k = 0;
    window.__wrap = () => __five.g.decks.forEach((d) => { if (!Object.hasOwn(d, 'pop')) Object.defineProperty(d, 'pop', { configurable: true, value() { Array.prototype.pop.call(d); return S[k++ % S.length]; } }); }); __five.g.turn = 1; window.__sum = () => { const t = {}; for (const p of __five.g.piles) if (p.length) { const c = p.at(-1); t[c.kind] = (t[c.kind] || 0) + c.n; } return Object.values(t); };
    const tk = window.__tick; window.__tick = (d) => { try { __wrap(); } catch {} tk(d); };
  });
  r.mark('start'); let hits = 0, trap = false;
  while (hits < 4 && r.t < 42) {
    await r.frame(); const s = await r.page.evaluate(() => ({ s: __sum(), busy: __five.busy }));
    if (s.busy) continue;
    if (s.s.includes(5)) { hits++; r.mark('five' + hits); await r.run(0.75); await r.tap('#bell', 0.35); r.mark('ding' + hits); r.unhand(); await r.run(2.4); }
    else if (hits === 2 && !trap && s.s.includes(4)) { trap = true; r.mark('trap'); await r.run(0.35); await r.tap('#bell', 0.3); r.mark('oops'); r.unhand(); await r.run(1.7); }
  }
  await r.run(0.4); await r.done();
};
/* 꼭 맞는 도시락 */
C.lunch = async (v) => {
  const r = await open({ name: v ? 'lunch_v' : 'lunch_h', ...(v ? V : H3), seed: 21 });
  await r.goto('games/lunch-fit/?test', 2500); await pick(r, 'num', '3'); await pick(r, 'time', '150'); await pick(r, 'pieces', '4'); await r.skip(0.6);
  await r.tap('#go', 0.05); await r.skip(1.2); const P = r.page;
  for (let k = 1; k <= 3; k++) {
    r.mark('open' + k); await r.run(0.5); await r.tap('#dice', 0.3); r.mark('roll' + k); r.unhand(); await until(r, () => __g.phase === 'play', 5); await r.run(0.5); r.mark('play' + k);
    const n = await P.evaluate(() => __g.boards[0].pieces.length);
    for (let i = 0; i < n; i++) {
      const info = () => P.evaluate((i) => { const z = __g.view.zones[0], [x, y] = __g.view.cellOf(0, i), p = z.b.pieces[i], a = z.b.answer[i]; return { at: __g.view.anchor(0, x, y, 0.5), r: p.r, f: p.f, need: a.slice(1), sel: z.sel }; }, i);
      const q = await info();
      if (q.need[1] !== q.f || (q.need[0] - q.r) % 4) {
        await r.tap(q.at.slice(0, 2), 0.28); await r.run(0.1);
        if (q.need[1] !== q.f) { await r.tap(P.locator('.act').nth(1), 0.25); await r.run(0.2); }
        for (let g = 0; g < 4; g++) { const c = await info(); if (((c.need[0] - c.r) % 4 + 4) % 4 === 0) break; await r.tap(P.locator('.act').nth(0), g ? 0.06 : 0.25); await r.run(0.14); }
        await r.run(0.15);
      }
      const go = await P.evaluate((i) => { const V = __g.view, z = V.zones[0], a = z.b.answer[i], c = z.b.pieces[i]; const s = window.__turn(c.id, a[1], a[2])[0]; return [V.anchor(0, ...V.cellOf(0, i), 0.5), V.anchor(0, z.ox + a[3] + s[0] + 0.5, z.oz + a[4] + s[1] + 0.5, 0.5)].map((p) => p.slice(0, 2)); }, i).catch(async () => { await P.evaluate(async () => { window.__turn = (await import('./js/game.js')).turn; }); return null; });
      if (!go) { i--; continue; }
      await r.drag(go[0], go[1], 0.5, 0.25); r.mark(`put${k}_${i}`); await r.run(0.16);
    }
    r.mark('done' + k); r.unhand(); await r.run(1.5); await until(r, () => document.querySelector('#dlg').open, 4, false);
    if (k < 3) { await r.page.evaluate(() => document.querySelector('#dlg-r .go').click()); await r.skip(0.5); }
  }
  await r.run(0.8); await r.done();
};
/* 셈셈 별 따기 */
C.star = async (v) => {
  const r = await open({ name: v ? 'star_v' : 'star_h', ...(v ? V : H3), seed: 5, route: async (c) => {   // 주사위와 별 숫자를 정해 두고, 로봇은 조금 늦게 찾아요
    const F = (f) => fs.readFileSync(new URL('../games/star-sum/js/' + f, import.meta.url), 'utf8'), js = (body) => (q) => q.fulfill({ status: 200, contentType: 'text/javascript', body });
    await c.route('**/star-sum/js/game.js', js(F('game.js').replace('export function newMatch(', 'function newMatch0(').replace('export function roll(', 'function roll0(') + `\nexport function newMatch(...a) { const g = newMatch0(...a); [[7, 12, 3, 16], [20, 24, 18], [36, 42], [60]].forEach((r, i) => r.forEach((n, k) => { g.sky[i][k] = n; })); return g; }\nconst __D = [[8, 2, 10], [7, 3, 6], [2, 9, 6]]; export function roll(g, ...a) { const o = roll0(g, ...a), d = __D[g.round - 1]; return d ? { ...o, dice: d, can: open(g, d) } : o; }`));
    await c.route('**/star-sum/js/app.js', js(F('app.js').replace('(a + Math.random() * (b - a)) * 1000', '(a + Math.random() * (b - a)) * 1000 + 5600')));
  } });
  await r.goto('games/star-sum/?test', 2500); await pick(r, 'num', '3'); await pick(r, 'time', '90'); await r.skip(0.6);
  await r.tap('#go', 0.05); await r.skip(1); const P = r.page;
  const Q = [[[8, 2, 10], 60, ['8', '−', '2'], ['6', '×', '10'], [3, 0]], [[7, 3, 6], 24, ['7', '−', '3'], ['4', '×', '6'], [1, 1]], [[2, 9, 6], 36, ['6', '−', '2'], ['4', '×', '9'], [2, 0]]];
  for (const [k, [d, n, a, b, at]] of Q.entries()) {
    await until(r, () => __g.phase === 'ready', 8, false); r.mark('open' + k); await r.run(0.4);
    await r.tap('#dice', 0.3); r.mark('roll' + k); r.unhand(); await until(r, () => __g.phase === 'find', 5); r.mark('find' + k); await r.run(v ? 4.2 : 4.2);
    await r.tap(`.star[data-at="${at}"]`, 0.4); r.mark('claim' + k); await r.run(0.9); r.unhand();
    await P.evaluate(() => { __g.left = 0.05; }).catch(() => {}); await until(r, () => __g.phase === 'proof' || !document.querySelector('#proof').hidden, 25, false); r.mark('proof' + k); await r.run(0.4);
    for (const [x, op, y] of [a, b]) { await r.tap(P.locator('#nums .num', { hasText: new RegExp(`^${x}$`) }), 0.26); await r.run(0.1); await r.tap(P.locator('#opkeys .op', { hasText: op }), 0.22); await r.run(0.1); await r.tap(P.locator('#nums .num', { hasText: new RegExp(`^${y}$`) }), 0.24); await r.run(0.22); }
    r.mark('made' + k); r.unhand(); await r.run(3);
    r.mark('end' + k); if (k === 2) break; await until(r, () => __g.phase === 'ready', 14, false);
  }
  await r.done();
};
/* 낱말 짓는 집 */
C.word = async (v) => {
  const r = await open({ name: v ? 'word_v' : 'word_h', ...(v ? V : H3), seed: 12 });
  await r.goto('games/word-house/?test', 2500); await pick(r, 'num', '2'); await r.skip(0.6);
  await r.tap('#go', 0.05); await r.page.waitForTimeout(1500); await until(r, () => __g.phase === 'play', 8, false); await r.skip(1.2); const P = r.page;
  const list = await P.evaluate(() => __g.boards[0].pics); fs.writeFileSync(`${process.env.WORK}/word_list_${v ? 'v' : 'h'}.json`, JSON.stringify({ list, tiles: await P.evaluate(() => __g.boards[0].tiles) })); r.mark('start'); await r.run(2.6);
  for (const [k, w] of list.entries()) {
    r.mark('w' + k); for (const ch of w) { const t = await P.evaluate((c) => { const b = __g.boards[0], used = new Set(b.cells.flat()); return b.tiles.findIndex((x, i) => x === c && !used.has(i)); }, ch); await r.tap(`.bit[data-i="0"][data-t="${t}"]`, 0.32); await r.run(0.16); }
    r.mark('ok' + k); await r.run(v ? 0.9 : 1.1);
  }
  r.unhand(); await r.run(2.4); r.mark('result'); await r.run(1.6); await r.done();
};
/* 랜덤뽑기 경주장 */
const raceGo = async (r, map, n, extra) => { await r.goto('games/random-race/', 1800); await r.page.evaluate(([m, n]) => { const c = document.querySelector('#count'); c.value = n; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector(`[data-map="${m}"]`).click(); const l = document.querySelector('input[name=len][value="1"]'); l.click(); }, [map, n]); { const s = r.page.locator('#optSound'); if (await s.count()) await r.page.evaluate(() => { const e = document.querySelector('#optSound'); if (!e.checked) e.click(); }); } if (extra) await extra(); await r.page.addStyleTag({ content: '.d-btns{display:none!important}' }); await r.skip(0.3); };
C.race = async (v) => {
  const r = await open({ name: v ? 'race_v' : 'race_h', ...(v ? V : H), seed: 9 });
  await raceGo(r, 'neon', 8); if (!v) { r.mark('setup'); await r.run(1); } await r.page.evaluate(() => { __seed(77); document.querySelector('#go').click(); }); r.mark('go');
  await r.run(48, async () => r.page.evaluate(() => !document.querySelector('#result').hidden)); r.mark('result'); await r.run(2.5); await r.done();
};
for (const [m, n, s, d] of [['lava', 20, 1, 5], ['ice', 20, 1, 5], ['space', 20, 1, 5], ['arena', 12, 3, 5], ['claw', 16, 3, 5], ['hole', 14, 4, 5], ['cannon', 10, 2, 5], ['ladder', 8, 2, 5], ['field', 10, 4, 5], ['kart', 8, 4, 5]])
  C['race' + m] = async (v) => { const r = await open({ name: `race${m}_${v ? 'v' : 'h'}`, ...(v ? V : H3), seed: 9 }); await raceGo(r, m, n); await r.page.evaluate(() => document.querySelector('#go').click()); await r.skip(3.5 + s); r.mark('go'); await r.run(d); await r.done(); };
export { V, H, H3, until, pick };
