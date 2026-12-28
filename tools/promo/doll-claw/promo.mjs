// 🎬 「문방구 앞 인형뽑기」 홍보 영상. 진짜 게임 화면을 한 장씩 넘기며 찍어요.
// 저장소 맨 위에서 python3 -m http.server 8123 을 켜고
//   node promo.mjs <tall|wide> <나올 폴더> [초,초,…]   ← 초를 적으면 그 장면만 확인용으로 찍어요
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
const { chromium } = createRequire('/opt/')('playwright'), [, , shape = 'tall', out = 'out', only] = process.argv, tall = shape === 'tall', FPS = 30, LEN = 22;
mkdirSync(out, { recursive: true }); const pick = only ? only.split(',').map((s) => Math.round(+s * FPS)) : null, [from, to] = (process.env.PART || `0-${LEN * FPS}`).split('-').map(Number);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: tall ? { width: 540, height: 960 } : { width: 960, height: 540 }, deviceScaleFactor: only ? 1 : 2 }), err = []; p.on('pageerror', (e) => err.push(e.message));
await p.addInitScript(() => {
  let s = 11; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let q = []; window.requestAnimationFrame = (f) => q.push(f); window.__step = (t) => { const a = q; q = []; a.forEach((f) => f(t)); };
  localStorage.setItem('claw-list-1', JSON.stringify({ items: [{ id: 1, name: '간식 쿠폰', left: 9, out: 0 }], friends: ['peng', 'byeong', 'goyang', 'daram'], taught: true, calm: false }));
});
await p.goto('http://localhost:8123/games/doll-claw/'); await p.waitForSelector('[data-ready]'); await p.waitForTimeout(1500); await p.evaluate(() => document.fonts.ready); await p.click('#m-animal');
await p.addStyleTag({ content: `#play>*:not(canvas),#win,body>#hand{display:none!important}
#pr{position:fixed;inset:0;z-index:99;font-family:Jua,sans-serif;color:#4A2418;overflow:hidden;--u:${tall ? 5.4 : 5.4}px}#pr>*{position:absolute}#pr img{display:block}
.cap{left:50%;padding:calc(var(--u)*2) calc(var(--u)*5);border:calc(var(--u)*.8) solid #4A2418;border-radius:calc(var(--u)*5);background:#FFFDF5;font-size:calc(var(--u)*${tall ? 9 : 7.4});line-height:1.18;white-space:nowrap;text-align:center;box-shadow:0 calc(var(--u)*1.3) 0 #4A2418}
.big{left:50%;font-size:calc(var(--u)*15);color:#FFD23D;-webkit-text-stroke:calc(var(--u)*3) #4A2418;paint-order:stroke fill;white-space:nowrap;text-align:center;line-height:1.1}
.veil{inset:0;background:radial-gradient(circle at 50% 40%,#FFF7DC 0 26%,#FFD968 75%)}
.case{left:50%;border:calc(var(--u)*.8) solid #4A2418;border-radius:calc(var(--u)*5);background:#2F8F78;padding:calc(var(--u)*2.4)}.case div{display:grid;grid-template-columns:repeat(${tall ? 3 : 6},calc(var(--u)*${tall ? 21.5 : 22}));background:#FFE9C2;border-radius:calc(var(--u)*3)}.case span{border-bottom:calc(var(--u)*1.2) solid #C98650;overflow:visible}.case img{width:100%;margin-bottom:-6%}` });
await p.evaluate(async ({ tall }) => {
  const box = document.createElement('div'); box.id = 'pr'; document.body.append(box); const U = 5.4, c = GAME.claw, img = (id, m) => `../../friends/img/${id}-${m}.webp`;
  const clamp = (v) => Math.max(0, Math.min(1, v)), pop = (x) => { x = clamp(x); return x === 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; }, out = (x) => 1 - (1 - clamp(x)) ** 3;
  const el = (cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; box.append(e); return e; };
  const pic = (id, w) => { const e = el('', `<img width="${w}" height="${w}">`), im = e.firstChild; e.set = (m) => { const s = img(id, m); if (im.dataset.s !== s) { im.dataset.s = s; im.src = s; } }; e.set('smile'); e.w = w; return e; };
  const at = (e, x, y, s = 1, r = 0, sy = s) => { e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.transform = `translate(-50%,-100%) rotate(${r}deg) scale(${s},${sy})`; e.style.transformOrigin = '50% 92%'; e.style.opacity = s > 0.01 ? 1 : 0; };
  const W = innerWidth, H = innerHeight, hop = (t, sp = 1) => { const a = (t * 1.7 * sp) % 1; return { y: Math.sin(a * Math.PI) * 26, q: a < 0.12 || a > 0.92 ? 0.94 : 1.02 }; };
  const veil = el('veil', ''), hero = pic('tokki', tall ? 430 : 330), t1 = el('big', '오늘은<br>이 게임!'), t2 = el('cap', '문방구 앞 인형뽑기'), cap = el('cap', ''), who = pic('tokki', tall ? 420 : 250), won = el('big', '간식 쿠폰!');
  const order = ['peng', 'byeong', 'goyang', 'daram', 'tokki', 'gom', 'dwaeji', 'gae', 'jwi', 'so', 'horang', 'yong', 'mal', 'yang', 'wonsung', 'dak', 'girin', 'baem'].slice(0, tall ? 18 : 18), cs = el('case', `<div>${order.map((d) => `<span><img src="${img(d, 'cheer')}"></span>`).join('')}</div>`), cells = [...cs.querySelectorAll('img')];
  const fans = [pic('gom', tall ? 170 : 150), pic('peng', tall ? 170 : 150)], crowd = ['gom', 'byeong', 'tokki', 'peng', 'goyang', 'dwaeji', 'gae'].slice(0, tall ? 5 : 7).map((d) => pic(d, tall ? 215 : 190)), url = el('cap', 'blockandbit.pages.dev'), t3 = el('big', tall ? '우리 같이<br>뽑으러 가요!' : '우리 같이 뽑으러 가요!');
  // 미리 받아 두기
  for (const d of order) for (const m of ['smile', 'open', 'wow', 'cheer', 'cry']) { const i = new Image(); i.src = img(d, m); await i.decode(); }
  // 게임 조종: 2.2초부터 한 번 놓치고, 한 번 뽑아요
  let plan = 0, goal = 0, T0 = 0; const find = (f, near) => { let best = null; for (let x = 230; x < 550; x += 2) { const q = c.probe(x); if (!q || !f(q, Math.abs(q.dx) / c.grip(q.o))) continue; if (best === null || Math.abs(x - near) < Math.abs(best - near)) best = x; } return best; };
  const say = (s, col = '#FFFDF5') => { if (cap.dataset.s !== s) { cap.dataset.s = s; cap.t = now; cap.innerHTML = s; cap.style.background = col; } }; let now = 0, wonAt = 1e9; window.LOG = []; let st0 = '';
  const log = (s) => LOG.push(now.toFixed(2) + ' ' + s);
  window.__show = (t) => {
    now = t; GAME.view.pad = tall ? { l: 4, r: 4, t: 26, b: 330 } : { l: 0, r: 0, t: 12, b: 70 };
    if (plan === 0 && t > 2.1) { goal = find((q, g) => g > 1.12 && g < 1.4, 330); plan = 1; }
    if (plan === 1 || plan === 3) { const d = goal - c.x; c.key = Math.abs(d) < 14 ? 0 : Math.sign(d); if (Math.abs(d) < 14) { c.x += d * 0.3; c.v *= 0.6; if (Math.abs(d) < 2 && Math.abs(c.a) < 0.03) { c.x = goal; c.v = 0; c.drop(); plan++; log('drop'); } } }
    if (plan === 2 && c.state === 'idle') { goal = find((q, g) => g < 0.2 && q.o.q.doll !== 'girin', c.x + 90); plan = 3; log('again'); }
    if (plan === 4 && c.state === 'won' && wonAt > 1e8) { wonAt = t; window.PRIZE = c.last; log('won'); }
    __step(t * 1000 + 1); if (c.state !== st0) { st0 = c.state; log(st0); } if (c.res === 'slipped' && !window.SL) { window.SL = 1; log('slip'); } if (c.held) c.last = c.held.q.doll;
    const A = t < 2.3, w = t - wonAt, B = w > 0.5 && w < 3.1, C = w >= 3.1 && w < 6.2, D = w >= 6.2;
    veil.style.display = B || C || D ? '' : 'none'; veil.style.opacity = B ? clamp((w - 0.5) * 6) : 1;
    // ① 톡 튀어나오기
    { const g = A ? 1 - out((t - 1.95) * 4) : 0, y = H * (tall ? 0.93 : 1.02) + (1 - pop(t * 2.6)) * 500 + (1 - g) * 700, h = hop(t); hero.set(t < 0.45 ? 'wow' : 'cheer'); at(hero, tall ? W / 2 : W * 0.24, y - (t > 0.6 ? h.y : 0), A ? 1 : 0, Math.sin(t * 7) * 4, A ? h.q : 0); at(t1, tall ? W / 2 : W * 0.67, H * (tall ? 0.33 : 0.52), A ? pop((t - 0.25) * 3.4) * g : 0, -4); at(t2, tall ? W / 2 : W * 0.67, H * (tall ? 0.42 : 0.72), A ? pop((t - 0.7) * 3.4) * g : 0); }
    // ② 게임 자막
    const s = c.state; if (!A && w < 0 | wonAt > 1e8) { if (plan <= 1) say('살금살금…'); else if (plan === 2) { if (c.res === 'slipped') say('앗! 떨어졌다!', '#FFD9CF'); else if (s === 'down') say('내려간다!'); else if (s === 'up' || s === 'close') say('잡았다?!', '#FFE9A6'); } else if (plan === 3) say('이번엔 딱 맞춰서…'); else if (plan === 4) { if (s === 'down') say('제발, 제발!'); else if (s === 'up' || s === 'close') say('잡았다!', '#FFE45C'); else if (s === 'carry') say('떨어지지 마!', '#FFE45C'); else if (s === 'settle' || s === 'give') say('뽑았다!', '#FFE45C'); } }
    at(cap, W / 2, H * (tall ? 0.8 : 0.955), !A && !B && !C && !D && cap.dataset.s ? pop((t - cap.t) * 5 + 0.25) : 0);
    // 옆에서 응원하는 친구 둘: 놓치면 울고 잡으면 만세
    fans.forEach((e, i) => { const sad = plan === 2 && c.res === 'slipped', yay = s === 'carry' || s === 'settle' || s === 'give' || s === 'won', go = s === 'down' || s === 'close' || s === 'up', h = hop(t + i * 0.3, yay ? 1.3 : 0.8), k = !A && !B && !C && !D ? pop((t - 2.4 - i * 0.15) * 3) : 0; e.set(sad ? 'cry' : yay ? 'cheer' : go ? 'wow' : 'smile'); at(e, tall ? W * (i ? 0.83 : 0.17) : W * (i ? 0.9 : 0.1), H * (tall ? 0.985 : 1.02) - (sad ? 0 : h.y * (yay ? 1.5 : 0.5)), k, sad ? (i ? -5 : 5) : 0, k * (sad ? 0.95 : h.q)); });
    // ③ 무엇이 나왔을까
    { const id = window.PRIZE || 'tokki', h = hop(w); if (B) who.firstChild.src.includes(id + '-cheer') || (who.firstChild.src = img(id, 'cheer')); at(who, tall ? W / 2 : W * 0.27, H * (tall ? 0.63 : 0.86) - h.y, B ? pop((w - 0.55) * 3) : 0, Math.sin(w * 6) * 5, B ? pop((w - 0.55) * 3) * h.q : 0); at(won, tall ? W / 2 : W * 0.66, H * (tall ? 0.75 : 0.56), B ? pop((w - 1.0) * 3.2) : 0, -3); if (B) { say(tall ? '뭐가 나올지<br>아무도 몰라요' : '뭐가 나올지 아무도 몰라요'); at(cap, tall ? W / 2 : W * 0.66, H * (tall ? 0.22 : 0.78), pop((w - 1.5) * 3.4)); } }
    // ④ 진열장
    { at(cs, W / 2, H * (tall ? 0.965 : 0.95), C ? 1 : 0); cells.forEach((e, i) => { const k = pop((w - 3.25 - i * 0.075) * 3.6); e.style.transform = `scale(${C ? k : 0}) translateY(${-Math.abs(Math.sin(w * 6 + i)) * 5}%)`; }); if (C) { say(tall ? '말랑 친구 18마리를<br>모두 모아 봐요' : '말랑 친구 18마리를 모두 모아 봐요'); at(cap, W / 2, H * (tall ? 0.17 : 0.17), pop((w - 3.2) * 3.4)); } }
    // ⑤ 만세
    crowd.forEach((e, i) => { const n = crowd.length, k = i - (n - 1) / 2, h = hop(t + i * 0.17); e.set('cheer'); const s2 = D ? pop((w - 6.25 - i * 0.08) * 3) : 0, row = tall ? (i % 2) : 0; at(e, W / 2 + k * (tall ? 88 : 126), H * (tall ? 0.72 : 0.98) - h.y * 0.9 - row * 90, s2, k * 3, s2 * h.q); e.style.zIndex = 5 - row; }); at(t3, W / 2, H * (tall ? 0.36 : 0.32), D ? pop((w - 6.5) * 3) : 0, -2); at(url, W / 2, H * (tall ? 0.86 : 0.53), D ? pop((w - 7) * 3) : 0); url.style.fontSize = tall ? '41px' : '40px';
  };
}, { tall });
for (let i = 0; i < to; i++) {
  await p.evaluate(({ t, on }) => { const R = GAME.view.st.R, r = R.render; if (!on) R.render = () => {}; __show(t); R.render = r; }, { t: i / FPS, on: pick ? pick.some((k) => k - i >= 0 && k - i < 2) : i >= from - 1 });   // 찍지 않을 장은 그리지 않아서 빨라요 if (i === 0) { await p.waitForTimeout(1200); await p.evaluate(() => __show(0)); }
  if (pick ? pick.includes(i) : i >= from) await p.screenshot({ path: `${out}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: only ? 80 : 95 });
  if (pick && i >= Math.max(...pick)) break;
}
console.log(shape, err, await p.evaluate(() => LOG.join(' | ') + ' ' + window.PRIZE)); await b.close();
