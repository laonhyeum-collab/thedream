// 교안(lessons/game/maggok-12) 그림 만들기: games 폴더에서 python3 -m http.server 8765 후 node tests/lesson-shots.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/picture-book/';
const API = 'https://script.google.com/macros/s/TEST/exec';
const OUT = fileURLToPath(new URL('../../../lessons/game/maggok-12/', import.meta.url));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
await p.route('https://fonts.googleapis.com/**', (r) => r.abort());
let sent = null;
await p.route(API, async (r) => {
  const b = JSON.parse(r.request().postData()); let d = { ok: true };
  if (b.action === 'login') d = { ok: true, loginId: b.loginId, token: 'tk' };
  if (b.action === 'subMine') d = { ok: true, sub: sent ? { state: 'wait', data: sent.data } : null };
  if (b.action === 'subSubmit') sent = b;
  if (b.action === 'subShelf') d = { ok: true, list: sent ? [0, 1, 2, 3].map((i) => { const x = JSON.parse(sent.data); x.title = ['눈 오는 날 산책', '눈사람 친구', '폴짝 토끼 놀이', '우리 집 파티'][i]; x.cover = i; x.nick = ['해님7', '별빛', '구름이', '딸기'][i]; x.hero = { skin: i % 3, hair: (i + 1) % 3, style: i % 3, shirt: i, hat: (i + 1) % 4 }; return { kind: 'book', data: JSON.stringify(x) }; }) : [] };
  await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d) });
});
const shot = (sel, n, f) => p.locator(sel).screenshot({ path: `${OUT}${n}/img/${f}` });
const closePop = async () => { if (await p.isVisible('#pop')) await p.click('#pop .btn'); };
const done = async () => { await p.waitForFunction(() => !document.querySelector('#line .blk.now'), null, { timeout: 15000 }); await p.waitForTimeout(150); };
const add = async (...ids) => { for (const b of ids) await p.click(`#palette [data-b="${b}"]`); };
p.setDefaultTimeout(8000);
try {
await p.goto(BASE + `?api=${encodeURIComponent(API)}&class=t1`);
await p.evaluate(() => localStorage.clear()); await p.reload();

// 1차시: 빈 장면 → 화살표 줄
await p.click('#steps [data-s="s0"]');
await shot('#p-scene', '01', 'open.png');
await add('right', 'right', 'right', 'wave');
await p.click('#playBtn'); await done(); await p.waitForTimeout(300); await closePop();
await shot('#p-scene', '01', 'line.png');
console.log('2차시');
// 2차시: 주인공 꾸미기 → 걷기
await p.click('#steps [data-s="hero"]');
await p.click('#looks [data-k="style"][data-i="1"]'); await p.click('#looks [data-k="hair"][data-i="1"]'); await p.click('#looks [data-k="shirt"][data-i="3"]'); await p.click('#looks [data-k="hat"][data-i="2"]');
await shot('#p-hero', '02', 'hero.png');
await p.click('#heroDone'); await done(); await closePop();
await p.click('#clearBtn'); await p.click('#pop .btn.go');
await add('right', 'right', 'right', 'right', 'wave');
await p.click('#playBtn'); await p.waitForTimeout(3300);
await shot('#p-scene', '02', 'walk.png');
await done(); await closePop();
console.log('3차시');
// 3차시: 반복
await p.click('#clearBtn'); await p.click('#pop .btn.go');
await add('repeat', 'jump', 'snow'); await p.click('#line .blk.rep');
await p.click('#playBtn'); await p.waitForTimeout(700);
await shot('#p-scene', '03', 'repeat.png');
await p.waitForTimeout(2600); await done(); await closePop();
await shot('#p-scene', '03', 'snow.png');
// 4차시: 3장면
await p.click('#clearBtn'); await p.click('#pop .btn.go');
await add('right', 'right', 'wave'); await p.click('#playBtn'); await p.waitForTimeout(2400); await done(); await closePop();
await shot('#p-scene .stage', '04', 'scene1.png');
await p.click('#steps [data-s="s1"]'); await p.click('#bgs [data-bg="forest"]');
await add('snow', 'repeat', 'jump'); await p.click('#playBtn'); await p.waitForTimeout(2400); await done(); await closePop();
await shot('#p-scene .stage', '04', 'scene2.png');
await p.click('#steps [data-s="s2"]');
await add('left', 'left', 'wave'); await p.click('#playBtn'); await p.waitForTimeout(2600); await done(); await closePop();
await shot('#p-scene .stage', '04', 'scene3.png');
// 5차시: 말풍선 · 소리 · 표지
await add('say');
await shot('#popCard', '05', 'say.png');
await p.click('#popCard [data-p="고마워!"]'); await p.click('#popCard .btn.go');
await add('ding'); await p.click('#playBtn'); await p.waitForTimeout(5200); await done(); await closePop();
await shot('#p-scene', '05', 'talk.png');
await p.click('#steps [data-s="cover"]');
await p.fill('#title', '눈 오는 날 산책'); await p.fill('#nick', '해님7'); await done(); await closePop();
await p.click('#coverColors [data-c="1"]');
await shot('#p-cover', '05', 'cover.png');
// 6차시: 출판하기 → 책장
await p.click('#steps [data-s="send"]'); await p.waitForSelector('#lid');
await shot('#p-send', '06', 'login.png');
await p.fill('#lid', '7'); await p.fill('#lpin', '1234'); await p.click('#lgo');
await p.waitForSelector('#sgo'); await shot('#p-send', '06', 'send.png');
await p.click('#sgo'); await p.waitForSelector('#pop:not([hidden])'); await done(); await closePop();
await p.waitForSelector('text=선생님이 보고 있어요'); await shot('#p-send', '06', 'wait.png');
await p.goto(BASE + `shelf.html?api=${encodeURIComponent(API)}&class=t1`); await p.waitForSelector('.shelf a');
await p.screenshot({ path: `${OUT}06/img/shelf.png` });
} catch (e) { console.log('ERR', e.message.split('\n')[0]); await p.screenshot({ path: process.env.FAIL || 'fail.png' }); process.exitCode = 1; }
await browser.close();
console.log('그림 저장:', OUT);
