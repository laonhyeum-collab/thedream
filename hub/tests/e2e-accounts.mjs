// 🧾 시스템 점검: 로그인해서 쓰는 수업 앱은 모두 계정에 저장돼요. 앱을 새로 만들면 APPS 에 한 줄 넣어요(특강·놀이 앱 목록 hub/apps.js 와 맞는지도 봐요)
//   처음 온 아이는 빈 화면 → 만들기 → 다른 태블릿에서 이어지기 → 같은 태블릿의 다음 아이는 빈 화면 → 기기에 남지 않기 → 인터넷이 끊겨도 남기
//   BASE=http://localhost:8765/ APP=picture-book OLD=1(예전 저장소) node hub/tests/e2e-accounts.mjs
import { createRequire } from 'node:module';
import { loadHub } from './fake-gas.mjs';
import { HUB_APPS, FREE_APPS } from '../apps.js';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/')('playwright'); }
const BASE = process.env.BASE || 'http://localhost:8765/', HUB = 'https://script.google.com/macros/s/TESTHUB/exec', hub = loadHub('t1'), errs = [], OLD = !!process.env.OLD;
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
const sc = hub.T({ action: 'schoolAdd', name: '[예시] 별빛초' }).schools[0].id, C = hub.T({ action: 'classAdd', school: sc, name: '1~2학년', kind: 'special', term: 'x', apps: ['picture-book'] }).classes[0].code;
hub.T({ action: 'createAccounts', classCode: C, prefix: '눈꽃', count: 40, pin: '2027' });
const text = (s) => (p) => p.evaluate((q) => document.querySelector(q)?.value ?? document.querySelector(q)?.textContent ?? '', s);
// make: 아이가 하는 일 · see: 그 일이 화면에 보이는 값(빈 화면이면 '')
const APPS = {
  'picture-book': { ready: '#things #add', make: async (p) => { await p.click('#add'); await p.click('#grid [data-g="f:tokki"]'); for (const b of ['right', 'left', 'jump']) await p.click(`[data-b=${b}]`); }, see: async (p) => { const o = p.locator('#things [data-o]'); if (!(await o.count())) return ''; await o.first().click(); return `블록 ${await p.locator('#line .b').count()}개`; } },
  'game-workshop': { make: async (p) => p.evaluate(() => { applyItem('dodge'); P.name = '별빛 피하기'; P.step = 2; save(); }), see: (p) => p.evaluate(() => P.name) },
  'app-invent': { ready: '#p-plan:not([hidden]),#p-prompt:not([hidden]),#p-build:not([hidden])', make: async (p) => { await p.fill('[data-plan="name"]', '공룡 박사'); await p.fill('[data-plan="does"]', '퀴즈'); await p.fill('[data-plan="one"]', '퀴즈로 자라요'); await p.click('#planSave'); await p.waitForFunction(() => /내 계정에 저장했어요/.test(document.getElementById('planSay').textContent)); }, see: text('[data-plan="name"]') },
  'entry-studio': { ready: '#go:not([disabled])', make: async (p) => { await p.click('#go'); await p.evaluate(() => __egs.change((W) => { W.title = '눈사람 지키기'; })); await p.waitForTimeout(700); await p.click('#home'); }, see: (p) => p.evaluate(() => (document.querySelector('#mine').hidden ? '' : document.querySelector('#mine').textContent)) },
  'music-factory': { path: 'music-factory/', ready: '#playerChange[hidden]', make: (p) => p.evaluate(async () => { const s = await import('./js/storage.js'); s.markSongDone('twinkle', 1); s.saveDraft({ theme: 'bingsu', title: '내 노래', bpm: 100, items: [] }); }), see: (p) => p.evaluate(async () => { const s = await import('./js/storage.js'); return [...s.loadSongDone()].join() + (s.loadDraft('bingsu')?.title || ''); }) },
  'lego-note-e': { path: 'hub/spike/note.html?id=e02', ready: '#nm', make: async (p) => { const b = await p.locator('canvas').boundingBox(); await p.mouse.move(b.x + 40, b.y + 40); await p.mouse.down(); await p.mouse.move(b.x + 200, b.y + 120, { steps: 5 }); await p.mouse.up(); await p.fill('#nm', '씽씽 보트'); }, see: async (p) => { const v = await p.inputValue('#nm'); if (!v) return ''; const n = await p.evaluate(() => { const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 120) k++; return k; }); return v + (n > 200 ? ' · 그림 있음' : ' · 그림 없음'); } },
  'lego-note-p': { path: 'hub/spike/note.html?id=p08', ready: '#rec', make: async (p) => { await p.fill('[data-c="0.0"]', '빨강'); await p.fill('#rec', '9점'); }, see: async (p) => [await p.inputValue('[data-c="0.0"]'), await p.inputValue('#rec')].join(' ').trim() },
  'robot-maze': { make: async (p) => { await p.locator('#levels .level').first().click(); const n = await p.evaluate(() => __game.level.goal.c - __game.level.start.c); for (let i = 0; i < n; i++) await p.click('[data-cmd=right]'); await p.click('#run'); await p.waitForSelector('#cleared:not([hidden])'); }, see: (p) => p.evaluate(() => (document.querySelectorAll('.level.done').length ? '단계 ' + document.querySelectorAll('.level.done').length : '')), done: '#levels .level' },
  'play-yard': { make: async (p) => { await p.click('.band:nth-child(1)'); await p.click('.card:nth-child(2)'); await p.locator('.stage').first().click(); for (let i = 0; i < 3; i++) await p.click('.palette .blk:nth-child(4)'); await p.click('#runBtn'); await p.waitForSelector('#done:not([hidden])'); }, see: async (p) => { await p.click('.band:nth-child(1)'); await p.click('.card:nth-child(2)'); await p.waitForSelector('.stage'); return p.evaluate(() => (/★/.test(document.querySelector('.stage').textContent) ? document.querySelector('.stage').textContent.trim() : '')); } },
};
const NOTHING = { 'signal-tap': '저장하는 것 없음', 'music-street': '저장하는 것 없음', 'snow-match': '저장하는 것 없음' };
for (const a of [...HUB_APPS, ...FREE_APPS]) ok(APPS[a.id] || NOTHING[a.id], `점검 목록에 있어요: ${a.name}${NOTHING[a.id] ? ` (${NOTHING[a.id]})` : ''}`);

const b = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
let net = true;
const tablet = async () => { const c = await b.newContext({ viewport: { width: 1024, height: 768 } }); await c.route(/^https:\/\/script\.google\.com\//, (r) => { const q = JSON.parse(r.request().postData() || '{}'); if (!net && /draftSave|kvSet/.test(q.action)) return r.abort(); const d = OLD && /^draft/.test(q.action) ? { ok: false, error: '모르는 요청이에요' } : hub.call(q); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d) }); }); return c; };
// 한 아이가 태블릿을 새로 열고 로그인해서 앱에 들어가요
const kid = async (c, id, name) => {
  const A = APPS[name], r = hub.call({ action: 'login', loginId: id, pin: '2027' }), p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => errs.push(name + ' ' + e.message)); p.on('dialog', (d) => d.accept());
  await p.goto(BASE + 'hub/config.js'); await p.evaluate((a) => sessionStorage.setItem('bb.account', JSON.stringify(a)), { classCode: C, loginId: r.loginId, token: r.token, school: '', className: '' });
  await p.goto(`${BASE}${A.path || `games/${name}/`}${A.path?.includes('?') ? '&' : '?'}hub=${encodeURIComponent(HUB)}`); await p.waitForFunction(() => !document.getElementById('bb-load')); if (A.ready) await p.waitForSelector(A.ready, { state: 'attached' }); await p.waitForTimeout(700); return p;
};
const leave = async (p) => { const done = await p.evaluate(() => window.bbFlush?.()); await p.close(); return done; };
const work = (p) => p.evaluate(() => Object.keys(localStorage).filter((k) => !/calm|sound|theme/.test(k)));
let n = 0; const list = Object.keys(APPS).filter((k) => !process.env.APP || process.env.APP.split(',').includes(k));
const out = await Promise.allSettled(list.map(async (name) => {
  const A = APPS[name], [id1, id2] = [`눈꽃${String(++n).padStart(2, '0')}`, `눈꽃${String(++n).padStart(2, '0')}`], one = await tablet(), two = await tablet(), say = (m) => `${name}: ${m}`;
  let p = await kid(one, id1, name); ok(!(await A.see(p)), say('처음 온 아이는 빈 화면')); if (A.done || name === 'play-yard') { await p.close(); p = await kid(one, id1, name); } await A.make(p); ok(await leave(p) === true, say('나올 때 계정에 저장돼요'));
  p = await kid(two, id1, name); const v = await A.see(p); ok(!!v, say(`다른 태블릿에서 로그인해도 이어져요 → ${v}`)); await p.close();
  p = await kid(one, id2, name); ok(!(await A.see(p)), say('같은 태블릿의 다음 아이는 빈 화면')); await p.evaluate(() => window.bbFlush?.()); const left = await work(p); ok(!left.length, say('기기에 남은 것이 없어요 ' + left.join())); await p.close();
  p = await kid(one, id1, name); ok(await A.see(p) === v, say('앞 아이가 다시 오면 자기 것 그대로')); await p.close();
}));
out.forEach((r, i) => { if (r.reason) console.log('✗ ' + list[i] + ': ' + r.reason.message.split('\n').slice(0, 3).join(' ')); });
if (!process.env.APP || process.env.APP.includes('picture-book')) {   // 인터넷이 끊겼을 때
  const c = await tablet(), id = '눈꽃39'; let p = await kid(c, id, 'picture-book'); net = false; await APPS['picture-book'].make(p); ok(await leave(p) === false, '인터넷이 끊기면 못 보냈다고 알아요');
  p = await kid(c, '눈꽃40', 'picture-book'); ok(!(await APPS['picture-book'].see(p)), '그 사이 다른 아이가 와도 빈 화면'); await p.close(); net = true;
  p = await kid(c, id, 'picture-book'); ok(!!(await APPS['picture-book'].see(p)), '다시 들어오면 하던 것이 있어요'); await p.waitForTimeout(1500); await leave(p); p = await kid(await tablet(), id, 'picture-book'); ok(!!(await APPS['picture-book'].see(p)), '인터넷이 되면 계정에도 저장돼요');
}
await b.close(); ok(out.every((r) => !r.reason), '모든 앱 통과'); ok(!errs.length, '화면 오류 0건 ' + errs.join('|'));
