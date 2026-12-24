import { open } from './cap.mjs';
import { C, V, H, H3, until, pick } from './clips.mjs';
import fs from 'node:fs';
const nm = (n, v) => `${n}_${v ? 'v' : 'h'}`;
/* 순발력 신호등: 신호가 켜지고 조금 뒤에 눌러서 보는 사람도 같이 해 볼 수 있게 */
C.signal = async (v) => {
  const r = await open({ name: nm('signal', v), ...(v ? V : H3), seed: 31 }); const P = r.page;
  await r.goto('games/signal-tap/', 2200); const words = JSON.parse(fs.readFileSync(new URL('../games/signal-tap/data/words.json', import.meta.url))).sets[0];
  await r.skip(0.5); if (!v) { r.mark('home'); await r.run(1); }
  await r.tap('#go', 0.05); r.unhand(); r.mark('start'); let on = false, k = 0, wrong = false, tEnd = v ? 14 : 13;
  const step = async () => {
    const s = await P.evaluate(() => { const e = document.querySelector('#signal'); return { c: e.className, w: document.querySelector('#word').textContent }; });
    const lit = /green|red/.test(s.c) || (s.w && !/off/.test(s.c)); if (!lit) { on = false; return; } if (on) return; on = true; k++;
    const go = s.w === '탭!' || words.yes.includes(s.w); r.marks[`s${k}_${go ? 'go' : 'no'}_${s.w}`] = r.n;
    if (go) { await r.run(0.32); await r.tap('#signal', 0.16); r.unhand(); } else if (!wrong && k > 5) { wrong = true; await r.run(0.3); await r.tap('#signal', 0.16); r.mark('wrong'); r.unhand(); }
  };
  const go = async (sec) => { const e = r.t + sec; while (r.t < e) { await r.frame(); await step(); } };
  await go(tEnd); await r.skip(21 - tEnd > 0 ? 21 - tEnd : 0.1); r.mark('word'); on = false; await go(12); await r.skip(9); r.mark('fast'); on = false; await go(7);
  await until(r, () => !document.querySelector('#end').hidden, 40, false); r.mark('end'); await r.run(2); await r.done();
};
/* 눈송이 짝 맞추기 */
C.snow = async (v) => {
  const r = await open({ name: nm('snow', v), ...(v ? V : H3), seed: 14 }); const P = r.page;
  await r.goto('games/snow-match/', 2200); await r.skip(0.4); await r.tap('.level[data-level="easy"]', 0.05); await r.skip(1.2); r.mark('start'); await r.run(0.8);
  const set = JSON.parse(fs.readFileSync(new URL('../games/snow-match/data/cards.json', import.meta.url))).pairs;
  const cards = await P.$$eval('.card .face', (l) => l.map((e) => e.textContent)), id = cards.map((t) => set.findIndex((p) => p.a === t || p.b === t));
  fs.writeFileSync(`${process.env.WORK}/snow_${v ? 'v' : 'h'}.json`, JSON.stringify(cards));
  const pairs = [...new Set(id)].map((q) => id.map((x, i) => (x === q ? i : -1)).filter((i) => i >= 0)), tap = async (i, s = 0.32) => { await r.tap(P.locator('.card').nth(i), s); };
  // 먼저 네 장을 틀리게 뒤집어 보여 주고(기억하기) → 하나씩 맞혀요
  for (const [k, [a, b]] of [[pairs[0][0], pairs[1][0]], [pairs[2][0], pairs[0][1]], [pairs[1][1], pairs[3][0]]].entries()) { r.mark('look' + k); await tap(a); await r.run(0.45); await tap(b); await r.run(1.15); }
  for (const [k, [a, b]] of pairs.entries()) { r.mark('ask' + k); await tap(a, 0.35); await r.run(k < 3 ? 1.6 : 0.15); await tap(b, 0.3); r.mark('hit' + k); await r.run(k < 3 ? 0.9 : 0.35); }
  r.unhand(); r.mark('end'); await r.run(2.6); await r.done();
};
/* 블록 로봇 교실 미로: 틀리는 장면 → 맞는 장면 */
C.robot = async (v) => {
  const r = await open({ name: nm('robot', v), ...(v ? V : H3), seed: 4 }); const P = r.page, K = { u: 0, d: 1, l: 2, r: 3 };
  await P.context().addInitScript(() => { try { localStorage.clear(); } catch { /* */ } });
  await r.goto('games/robot-maze/', 2200); await r.skip(0.4);
  const enter = async (n) => { await P.evaluate((n) => { const s = document.querySelector('#to-start'); if (!document.querySelector('#play').hidden) s.click(); document.querySelectorAll('#levels button')[n - 1].click(); scrollTo(0, 0); }, n); await r.skip(0.8); };
  const prog = async (s, sp = 0.2) => { for (const c of s) { await r.tap(P.locator('.cmd').nth(K[c]), sp); await r.run(0.05); } };
  const run = async (k) => { await r.tap('#run', 0.3); r.mark('run' + k); r.unhand(); await r.run(0.4); await until(r, () => !document.querySelector('#run').disabled, 16); r.mark('res' + k); };
  await enter(3); r.mark('a'); await r.run(0.5);
  await prog('rrr'); await run(1); await r.run(1.3); await r.tap('#clear', 0.25); await r.run(0.2);
  r.mark('b'); await prog('drdr'); await run(2); await r.run(1.3); await r.tap('#clear', 0.25); await r.run(0.2);
  r.mark('c'); await prog('rddrruu'.replace('rddrruu', v ? 'drdrruru' : 'drdrruru')); await run(3); await r.run(1.4);
  await P.evaluate(() => { document.querySelector('#cleared').hidden = true; }); await enter(8); r.mark('d'); await r.run(1.2); await P.evaluate(() => 0); r.mark('d1');
  await r.done({ levels: true });
};
/* 우리 반 두뇌 보드게임 대결 */
C.brain = async (v) => {
  const r = await open({ name: nm('brain', v), ...(v ? V : H3), seed: 8 }); const P = r.page;
  await r.goto('games/brain-board/', 2200); await r.skip(0.4); await P.evaluate(() => [...document.querySelectorAll('button')].find((b) => /게임 시작/.test(b.textContent)).click()); await r.skip(1); r.mark('start'); await r.run(0.8);
  const ans = async (ok) => { const n = await P.evaluate(() => document.querySelectorAll('.choice').length); return n; };
  const Q = JSON.parse(fs.readFileSync(new URL('../games/brain-board/data/' + fs.readdirSync(new URL('../games/brain-board/data/', import.meta.url)).find((f) => /json/.test(f)), import.meta.url))).questions;
  for (let k = 0; k < 5 && r.t < 48; k++) {
    await r.tap('#dice', k ? 0.3 : 0.5); r.mark('dice' + k); r.unhand();
    for (let i = 0; i < 300; i++) { await r.frame(); const s = await P.evaluate(() => ({ o: !document.querySelector('#overlay').hidden, d: document.querySelector('#dice').disabled })); if (s.o || !s.d) break; }
    if (await P.evaluate(() => document.querySelector('#overlay').hidden)) continue;
    const tag = await P.evaluate(() => document.querySelector('#overlay').innerText.split('\n').slice(0, 2).join(' | ')); r.marks[`q${k}_${tag}`] = r.n; await r.run(1.1);
    const title = await P.evaluate(() => [...document.querySelectorAll('#overlay h2,#overlay h3,#overlay p')].map((e) => e.textContent).join('\n')), q = Q.find((x) => title.includes(x.q));
    if (q) { await r.tap(P.locator('.choice').nth(k === 2 ? (q.answer + 1) % q.choices.length : q.answer), 0.4); }
    else if (await P.locator('.signal').count()) { const over = () => P.evaluate(() => [...document.querySelectorAll('#overlay button')].some((b) => /다음 팀|결과/.test(b.textContent) && !b.hidden)); await r.tap('.signal', 0.4); r.mark('rx' + k); let n = 0; for (let i = 0; i < 30 * 16; i++) { await r.frame(); if (i % 3) continue; if (await P.locator('.signal.green').count()) { if (n++ === 2) { await P.dispatchEvent('.signal', 'pointerdown'); n = -20; } } else n = 0; if (await over()) break; } }
    else { for (let i = 0; i < 30 * 14; i++) { const s = await P.evaluate(() => ({ c: document.querySelectorAll('.choice').length, n: ![...document.querySelectorAll('#overlay button')].some((b) => /다음 팀|결과/.test(b.textContent) && !b.hidden) === false })); if (s.c || s.n) break; await r.frame(); } if (await P.locator('.choice').count()) { await r.run(0.8); await r.tap(P.locator('.choice').first(), 0.4); } }
    r.mark('a' + k); r.unhand(); await r.run(1.2); await until(r, () => [...document.querySelectorAll('#overlay button')].some((b) => /다음 팀|결과/.test(b.textContent) && !b.hidden), 25, false);
    if (!await P.evaluate(() => { const b = [...document.querySelectorAll('#overlay button')].find((b) => /다음 팀|결과/.test(b.textContent) && !b.hidden); b?.click(); return !!b; })) break; await r.run(0.6);
  }
  // 마지막 칸 앞에서 역전 장면
  await r.done();
};
/* 에듀랜드: 학년별 버블팡 → 거북이 → 냠냠 주문 키친 */
const ING = { bunB: '아래 빵', bunT: '위 빵', patty: '패티', bacon: '베이컨', egg: '달걀', cheese: '치즈', lettuce: '양상추', tomato: '토마토', onion: '양파', pickle: '피클', ketchup: '케첩', hot: '핫소스' };
C.yard = async (v) => {
  const r = await open({ name: nm('yard', v), ...(v ? V : H3), seed: 3 }); const P = r.page;
  await r.goto('games/play-yard/', 2200); await r.skip(0.4); r.mark('home'); await r.run(1);
  for (const band of [1, 2, 3]) {
    await P.evaluate((b) => { __yard.goHome(); document.querySelectorAll('#bands button')[b - 1].click(); __yard.startBubble(); scrollTo(0, 0); }, band); await r.skip(1.2); r.mark('band' + band);
    for (let q = 0; q < 3; q++) { await r.run(q ? 0.5 : 1); const a = await P.evaluate(() => String(__yard.ans)); const b = P.locator('#sea button', { hasText: a }); const n = await b.count(); let done = false; for (let i = 0; i < n; i++) { const el = b.nth(i); if (((await el.textContent()) || '').trim() === a.trim() || n === 1) { await r.tap(el, 0.3); done = true; break; } } if (!done) { const x = await P.evaluate((a) => [...document.querySelectorAll('#sea button')].findIndex((e) => (e.getAttribute('aria-label') || e.textContent).includes(a)), a); if (x >= 0) await r.tap(P.locator('#sea button').nth(x), 0.3); else console.log('답 못 찾음', a); } r.mark(`pop${band}_${q}`); await r.run(0.75); }
  }
  r.unhand(); await P.evaluate(() => { __yard.st.kitchen = { ...(__yard.st.kitchen || {}), tut: true }; __yard.openKitchen(); scrollTo(0, 0); }); await r.skip(0.8); r.mark('kitchen'); await r.run(1.2);
  await P.locator('.stage-grid .stage').first().click(); await r.skip(1.2); r.mark('cook'); await until(r, () => !!document.querySelector('.kticket'), 6); await r.run(0.6);
  for (let k = 0; k < 2; k++) {
    await until(r, () => !!document.querySelector('.kticket') && window.__kitchen.cust[window.__kitchen.sel], 8);
    const st = await P.evaluate(() => window.__kitchen.cust[window.__kitchen.sel].o.stack);
    for (const id of st) { const cook = ['patty', 'bacon', 'egg'].includes(id), t = ING[id] + (cook ? ' 🔥' : ''); await r.tap(P.locator(`.king:has(.nm:text-is("${t}"))`), 0.26); await r.run(0.08); if (cook) { r.unhand(); await r.run(0.7); await P.evaluate(() => { for (const g of window.__kitchen.grill) if (g) g.t = Math.max(g.t, 4300); }); await until(r, () => !!document.querySelector('.kslot.cooked'), 4); await r.tap('.kslot.cooked', 0.26); await r.run(0.1); } }
    await r.tap('.kserve', 0.28); r.mark('serve' + k); r.unhand(); await r.run(1.5);
  }
  await r.done();
};
/* 무궁화 꽃이 피었습니다: 카메라 앞에 우리 아이 캐릭터를 세워요 */
C.mugung = async (v) => {
  const r = await open({ name: nm('mugung', v), ...(v ? V : H3), seed: 6, init: () => {
    const cam = (window.__cam = document.createElement('canvas')); cam.width = 640; cam.height = 480; cam.getContext('2d').fillRect(0, 0, 640, 480);
    const gum = async () => cam.captureStream(0); Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: gum }, configurable: true });
    const D = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (i, ...a) { return D.call(this, i instanceof HTMLVideoElement ? cam : i, ...a); };
    Object.defineProperty(HTMLMediaElement.prototype, 'currentTime', { get: () => performance.now() / 1000, set() {} }); Object.defineProperty(HTMLMediaElement.prototype, 'readyState', { get: () => 4 }); HTMLMediaElement.prototype.play = async () => {};
  } }); const P = r.page;
  await r.goto('mugunghwa/', 1800); await r.skip(0.4);
  await P.evaluate(async () => {
    const { kid, act } = await import('/hub/3d/kid.js'), S = await import('/hub/3d/stage.js'), T = S.THREE, R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(640, 480, false); R.shadowMap.enabled = true;
    const s = new T.Scene(); s.background = new T.Color('#F6D9B8'); const c = new T.PerspectiveCamera(34, 4 / 3, 0.1, 60); c.position.set(0, 1.9, 7.4); c.lookAt(0, 1.25, 0); s.add(new T.HemisphereLight('#fff6ea', '#c99a6b', 2.1)); const l = new T.DirectionalLight('#fff2dd', 2.2); l.position.set(3, 6, 5); l.castShadow = true; s.add(l);
    s.add(S.mesh(new T.PlaneGeometry(20, 12).rotateX(-Math.PI / 2), S.mat('#D9A877'))); const rug = S.mesh(new T.CircleGeometry(2.1, 40).rotateX(-Math.PI / 2), S.mat('#E8836B'), 0, 0.01, 0.2); s.add(rug); s.add(S.mesh(S.rbox(3.4, 1.1, 1, 0.25), S.mat('#7FB08A'), -2.6, 0.55, -2.2), S.mesh(S.rbox(3.4, 1.4, 0.4, 0.2), S.mat('#6E9F7A'), -2.6, 1.2, -2.7)); s.add(S.mesh(S.rbox(1.7, 1.2, 0.08, 0.06), S.mat('#FFF8EC'), 2.3, 2.6, -2.9), S.mesh(S.rbox(1.45, 0.95, 0.1, 0.05), S.mat('#F2B33D'), 2.3, 2.6, -2.86)); const pot = S.mesh(new T.CylinderGeometry(0.35, 0.27, 0.6, 20), S.mat('#C9643F'), 3.1, 0.3, -1.8); s.add(pot, S.mesh(new T.SphereGeometry(0.6, 20, 14), S.mat('#5E9B57'), 3.1, 1.1, -1.8));
    const k = kid(1, '#E0573F'); k.scale.setScalar(1.05); s.add(k); const g = window.__cam.getContext('2d'); let hold = 0, on = 0;
    window.__pose = 'idle'; const tk = window.__tick; window.__tick = (d) => { const G = window.__mugunghwa.game, ph = G?.phase; const how = window.__force || (ph === 'chant' ? 'cheer' : ph === 'freeze' || !G ? 'hold' : 'cheer'); if (how !== 'hold') { hold += d / 1000; act(k, hold, how); on = how; } else if (!on) act(k, 0, 'idle'); if (ph === 'freeze' && how === 'hold') { const m = k.userData; if (m.now !== 'smile') { /* 표정은 그대로 */ } } R.render(s, c); g.save(); g.drawImage(R.domElement, 0, 0); g.restore(); tk(d); };
    const st = document.createElement('style'); st.textContent = '#video{visibility:hidden} .cam canvas.fake{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0} #camOverlay{z-index:1}'; document.head.append(st); window.__cam.className = 'fake'; const v = document.querySelector('#video'); const put = () => { if (v.parentNode && window.__cam.previousSibling !== v) v.after(window.__cam); }; new MutationObserver(put).observe(document.body, { childList: true, subtree: true }); put();
  });
  r.hands = true; await P.click('#startBtn'); await r.skip(0.3); await P.click('#camStartBtn'); await P.waitForTimeout(400); await P.evaluate(() => { window.__force = 'cheer'; }); r.mark('setup'); await r.run(1.6); await P.evaluate(() => { window.__force = ''; }); await P.click('#readyBtn'); await r.skip(5.2); r.mark('play');
  let n = 0, caught = 0, ph = ''; while (r.t < (v ? 34 : 34)) {
    await r.frame(); const s = await P.evaluate(() => ({ p: __mugunghwa.game?.phase, e: document.querySelector('#result').hidden })); if (s.p !== ph) { ph = s.p; r.marks[`${ph}${++n}`] = r.n; if (ph === 'freeze' && caught < 1 && n > 5) { caught++; await r.run(0.45); await P.evaluate(() => { window.__force = 'cheer'; }); await r.run(0.5); await P.evaluate(() => { window.__force = ''; }); r.mark('caught'); } } if (!s.e) break;
  }
  r.mark('end'); await r.run(1.5); await r.done();
};
