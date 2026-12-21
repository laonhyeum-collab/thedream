// 쪽지함·자료실·마이페이지 화면 시험(가짜 저장소). 저장소 맨 위에서 python3 -m http.server 8765 를 켜고 node hub/tests/e2e-mypage.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { loadHub } from './fake-gas.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://localhost:8765/';
const HUB = 'https://script.google.com/macros/s/TESTHUB/exec';
const SHOT = process.env.SHOT || '';
const hub = loadHub('t1');
const ok = (c, m) => { if (!c) throw new Error('실패: ' + m); console.log('✓ ' + m); };
const school = hub.T({ action: 'schoolAdd', name: '마곡초' }).schools[0].id;
const CODE = hub.T({ action: 'classAdd', school, name: '5~6학년', kind: 'special', term: '겨울방학', apps: ['app-invent'] }).classes[0].code;
const made = hub.T({ action: 'createAccounts', classCode: CODE, prefix: 'mg', count: 3, pin: '2027' }).made;
ok(made.length === 3, '반·계정 준비');

const b = await chromium.launch();
const errs = [];
async function open(url, vp) {
  const ctx = await b.newContext({ viewport: vp, acceptDownloads: true });
  await ctx.route(/^https:\/\/script\.google\.com\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hub.call(JSON.parse(r.request().postData() || '{}'))) }));
  await ctx.route('https://fonts.googleapis.com/**', (r) => r.abort());
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(url + ' ' + e.message));
  p.on('dialog', (d) => d.accept());
  await p.goto(url); return p;
}
const Q = `?hub=${encodeURIComponent(HUB)}&class=${CODE}`;

// 선생님: 쪽지 보내기 · 자료 올리기
const t = await open(BASE + 'hub/teacher/' + Q, { width: 1200, height: 900 });
await t.fill('#tkey', 't1'); await t.click('#enter'); await t.waitForSelector('#tabs:not([hidden])');
await t.click('[data-tab=msgs]'); await t.waitForSelector('#msgTo option[value=mg01]', { state: 'attached' });
await t.fill('#msgText', '내일은 2시에 만나요. 노트북 챙겨 와요!'); await t.click('#msgForm .btn.main');
await t.waitForSelector('.msg');
await t.selectOption('#msgTo', 'mg01'); await t.fill('#msgText', 'mg01 앱 정말 멋졌어요'); await t.click('#msgForm .btn.main');
await t.waitForFunction(() => document.querySelectorAll('.msg').length === 2);
ok(true, '쪽지: 반 전체 · 한 아이에게 보내요');
await t.click('[data-tab=files]'); await t.waitForSelector('#fileTo option[value=mg01]', { state: 'attached' });
await t.fill('#fileTitle', '1차시 시작 파일'); await t.fill('#fileNote', '엔트리에서 불러와요');
await t.setInputFiles('#filePick', { name: 'start.ent', mimeType: 'application/octet-stream', buffer: Buffer.from('ENTRY-START-FILE') });
await t.click('#fileForm .btn.main'); await t.waitForSelector('#fileTable tbody tr');
await t.check('[name=fkind][value=link]'); await t.selectOption('#fileTo', 'mg02');
await t.fill('#fileTitle', '수업 영상'); await t.fill('#fileUrl', 'https://drive.google.com/file/d/abc/view');
await t.click('#fileForm .btn.main'); await t.waitForFunction(() => document.querySelectorAll('#fileTable tbody tr').length === 2);
ok(true, '자료실: 파일 올리기 · 링크(한 아이에게만)');
if (SHOT) await t.screenshot({ path: SHOT + '/hub-files.png' });

// 아이 mg01: 마이페이지
const k = await open(BASE + 'hub/me/' + Q, { width: 390, height: 844 });
await k.waitForSelector('#bbId'); await k.fill('#bbId', 'mg01'); await k.fill('#bbPin', '2027'); await k.click('#bbGo');
await k.waitForSelector('.lk'); await k.click('#lkOk');   // 처음이면 내 캐릭터 만들기
await k.waitForSelector('#main:not([hidden]) .item');
ok((await k.textContent('#msgList')).includes('2시에') && (await k.textContent('#msgList')).includes('멋졌어요'), 'mg01: 반 쪽지 · 나에게 온 쪽지가 보여요');
ok((await k.textContent('#nMsg')) === '2', '새 쪽지 2개 표시');
if (SHOT) await k.screenshot({ path: SHOT + '/me-msgs.png' });
await k.click('#msgList .item .small'); await k.fill('#askText', '고맙습니다! 질문이 있어요'); await k.click('#ask .go');
await k.waitForFunction(() => /보냈어요/.test(document.querySelector('#askSay').textContent));
ok(true, 'mg01: 선생님께 답장해요');
await k.click('[data-t=files]');
ok((await k.$$('#fileList .item')).length === 1, 'mg01: 반 자료 1개 (mg02 링크는 안 보여요)');
const [dl] = await Promise.all([k.waitForEvent('download'), k.click('#fileList .get')]);
const path = await dl.path();
ok(dl.suggestedFilename() === 'start.ent' && readFileSync(path, 'utf8') === 'ENTRY-START-FILE', '자료를 내려받아요: ' + dl.suggestedFilename());
if (SHOT) await k.screenshot({ path: SHOT + '/me-files.png' });

// 아이 mg02: 링크 자료만 나에게
const k2 = await open(BASE + 'hub/me/' + Q, { width: 390, height: 844 });
await k2.waitForSelector('#bbId'); await k2.fill('#bbId', 'mg02'); await k2.fill('#bbPin', '2027'); await k2.click('#bbGo');
await k2.waitForSelector('.lk'); await k2.click('#lkOk');   // 처음이면 내 캐릭터 만들기
await k2.waitForSelector('#main:not([hidden])');
ok(!(await k2.textContent('#msgList')).includes('멋졌어요'), 'mg02 에게는 mg01 쪽지가 안 보여요');
await k2.click('[data-t=files]');
ok((await k2.$$('#fileList .item')).length === 2 && !!(await k2.$('#fileList a.get[href^="https://drive.google.com"]')), 'mg02: 반 자료 + 나에게 온 링크');

// 선생님: 새 쪽지
await t.click('[data-tab=files]'); await t.click('[data-tab=msgs]');
await t.waitForSelector('.msg.kid.new');
ok((await t.textContent('.msg.kid')).includes('질문이 있어요'), '선생님 쪽지함에 아이 답장이 「새」로 와요');
if (SHOT) await t.screenshot({ path: SHOT + '/hub-msgs.png' });

// 앱 머리글의 마이페이지 단추
const app = await open(BASE + 'games/app-invent/' + Q, { width: 1200, height: 800 });
const href = await app.getAttribute('a[data-me]', 'href');
ok(href.includes('/hub/me/') && href.includes('class=' + CODE), '앱 머리글 마이페이지 단추에 반이 붙어요');
await b.close();
console.log(errs.length ? '오류:\n' + errs.join('\n') : 'e2e 통과');
process.exit(errs.length ? 1 : 0);
