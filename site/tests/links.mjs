// 🔗 두 사이트의 길 점검: 어느 앱에서든 돌아가기 단추가 맞는 곳으로 가고, 로그인하지 않은 사람이 로그인 화면으로 가지 않고, 없는 주소로 가는 링크가 없어요
//   SITE=모은 수업용 사이트 폴더(배포 순서로 만든 _site) node site/tests/links.mjs        공개용: PUB=home/dist node site/tests/links.mjs   PART=0/3 처럼 나눠 돌려요
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { APPS as EDU, HOME, merge, pack } from '../../games/eduland/js/catalog.js';
import { APPS as PUBS } from '../../home/list.js';
const pw = createRequire(import.meta.url)('playwright'), PUB = !!process.env.PUB, DIR = resolve(process.env.PUB || process.env.SITE), BASE = PUB ? '/' : '/thedream/', [PI, PN] = (process.env.PART || '0/1').split('/').map(Number), TYPE = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const edu = pack(merge(null).map((a) => ({ ...a, on: true })), true, Object.fromEntries(HOME.map((h) => [h.id, h.base]))), file = (u) => { let f = join(DIR, decodeURI(u).slice(BASE.length)); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); return u.startsWith(BASE) && existsSync(f) ? f : ''; };
const srv = createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/api/home') { r.setHeader('content-type', 'application/json'); return r.end(JSON.stringify({ ok: true, home: null, edu })); } const f = file(u); if (!f) { r.statusCode = 404; return r.end(); } if (!extname(u) && !u.endsWith('/')) { r.statusCode = 301; r.setHeader('location', u + '/'); return r.end(); } r.setHeader('content-type', TYPE[extname(f)] || 'application/octet-stream'); createReadStream(f).pipe(r); }); await new Promise((k) => srv.listen(0, k));
const O = `http://127.0.0.1:${srv.address().port}`, H = O + BASE, bad = [], note = (c, m) => { if (!c) { bad.push(m); console.log('✗ ' + m); } return c; }, b = await pw.chromium.launch({ args: ['--disable-3d-apis', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const open = async (login) => { const c = await b.newContext({ viewport: { width: 1024, height: 768 } }); await c.route((u) => u.origin !== O, (r) => r.abort()); if (login) await c.addInitScript((a) => { try { if (!sessionStorage.getItem('bb.account')) sessionStorage.setItem('bb.account', JSON.stringify(a)); } catch { /* 안쪽 화면 */ } }, { classCode: 'abcd1234', loginId: '[예시]01', token: 't', school: '', className: '' }); const p = await c.newPage(); p.setDefaultTimeout(9000); return p; };
const BACK = '#bb-back, #bb-home a, a[data-exit]' + (PUB ? ', .tabs a' : ''), back = (p) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetWidth).map((e) => [e.textContent.trim(), e.href]), BACK), wait = (p) => p.waitForFunction((s) => [...document.querySelectorAll(s)].some((e) => e.offsetWidth), BACK, { timeout: 7000 }).catch(() => {});
const links = async (p, from) => { for (const h of await p.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href))) { const u = new URL(h); if (u.protocol === 'blob:') continue; if (u.origin === O) note(file(u.pathname), `${from}: 없는 주소로 가는 링크 ${u.pathname}`); else if (PUB) note(!/github\.io|script\.google/.test(u.host), `${from}: 공개용에서 밖으로 새는 링크 ${h}`); } };
let n = 0;
if (!PUB) for (const [, f] of readFileSync(join(DIR, 'index.html'), 'utf8').matchAll(/ file: '([^']+)'/g)) note(existsSync(join(DIR, f)), '받을 파일이 없어요: ' + f);
if (PUB) {
  const L = [...PUBS.map((a) => a.open), 'math-drill/', 'games/friend-race/', 'games/music-street/', 'music-factory/', 'games/eduland/', '', '#math', '#code', '#think', '#ask', '404.html', 'box/'].filter((x, i, a) => a.indexOf(x) === i && i % PN === PI);
  for (const path of L) { const p = await open(); await p.goto(H + path).catch(() => {}); await p.waitForTimeout(500); await links(p, '공개용 /' + path); note(!(await p.locator('#bbId').count()), `공개용 /${path}: 로그인 화면이 나와요`);
    if (path && !/^(#|404|box|games\/eduland)/.test(path)) { await wait(p); const B = await back(p); if (note(B.length, `공개용 /${path}: 돌아가는 단추가 없어요`)) { note(new URL(B[0][1]).pathname === '/', `공개용 /${path}: ${B[0]}`); await p.goto(B[0][1]); note(await p.locator('#scene, #units').count(), `공개용 /${path}: 홈이 안 열려요`); } } n++; console.log('✓ /' + path); await p.context().close(); }
} else {
  const L = [...readFileSync(join(DIR, 'index.html'), 'utf8').matchAll(/\{ id: '([a-z0-9-]+)'[^\n]*? path: '([^']+)'/g)].map((m) => [m[1], m[2]]).filter(([id], i, a) => a.findIndex((x) => x[0] === id) === i), OWN = /^(hub\/|lessons\/|eduland-admin|budget)/;   // 선생님 화면과 로그인 앱은 자기 머리글이 있어요
  for (const [id, path] of L.filter((_, i) => i % PN === PI)) {
    let p = await open(); await p.goto(H + path).catch(() => {}); await p.waitForTimeout(400); await links(p, id); if (!OWN.test(path) && !/^games\/board-room\/#/.test(path)) {
      await wait(p); const B = await back(p); if (note(B.length, `${id}: 돌아가는 단추가 없어요`)) { note(B[0][1] === H, `${id}: 로그인하지 않고 바로 열었는데 ${B[0]}`); }
      await p.context().close(); p = await open(); await p.goto(H); await p.goto(H + path, { referer: H }); await wait(p); const C = await back(p); note(C[0]?.[1] === H, `${id}: 앱 모음에서 열었는데 ${C[0]}`);
      await p.context().close(); p = await open(true); await p.goto(H + path); let D = []; for (let k = 0; k < 20 && !/voyage/.test(D[0]?.[1] || ''); k++) { await p.waitForTimeout(400); D = await back(p).catch(() => []); } note(/\/hub\/voyage\/$/.test(D[0]?.[1] || ''), `${id}: 로그인한 아이인데 ${D[0]}`);
    } n++; console.log('✓ ' + id); await p.context().close(); }
}
await b.close(); srv.close(); console.log(`${n}곳 확인, 잘못된 곳 ${bad.length}`); process.exit(bad.length ? 1 : 0);
