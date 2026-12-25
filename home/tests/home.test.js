import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPS, KINDS, mergeApps, shown, YT, ytId, ytOf } from '../list.js';
const HOME = fileURLToPath(new URL('../', import.meta.url)), DIST = join(HOME, 'dist');
const files = readdirSync(DIST, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(DIST.length + 1));

test('공개하기로 한 것만 들어 있어요', () => {
  const ok = [/^(index\.html|404\.html|_headers|style\.css|app\.js|list\.js|pub\.js|videos\.json)$/, /^(img|font)\//, /^hub\/(theme\.css|fonts\/|3d\/)/, /^games\/entry-playground\/vendor\/three\//, /^games\/(learning-island\/js\/explorer|entry-playground\/js\/(look|animals))\.js$/, /^math-drill\/(concept\.html|style\.css|js\/|video\/)/, ...APPS.filter((a) => a.id !== 'math-concept').map((a) => new RegExp('^' + a.from + '/'))];
  assert.deepEqual(files.filter((f) => !ok.some((r) => r.test(f))), []);
  assert.deepEqual(files.filter((f) => /(^|\/)(tests?|tools|docs|lessons|backend|teacher|course|spike|blender)\/|\.(md|docx|hwpx?|pdf|gs|zip|py|map)$/.test(f)), []);
});
test('저장소 주소, 메일, 열쇠, 학교 이름, 교안이 화면 파일에 없어요', () => {
  const bad = /script\.google|github\.io|laonhyeum|@gmail|teacherKey|TEACHER_KEY|lessonGet|AIza[\w-]{20}|마곡초|수업지도안/;
  for (const f of files.filter((f) => /\.(html|js|css|json|webmanifest|svg|txt)$/.test(f))) assert.ok(!bad.test(readFileSync(join(DIST, f), 'utf8')), f);
});
test('앱마다 여는 화면과 그림이 있고, 다른 앱으로 새는 링크가 없어요', () => {
  assert.equal(new Set(APPS.map((a) => a.id)).size, APPS.length);
  for (const a of APPS) {
    const page = join(DIST, a.open, a.open.endsWith('/') ? 'index.html' : ''), t = readFileSync(page, 'utf8');
    assert.ok(t.includes(`src="/pub.js" data-app="${a.id}"`), a.id); assert.ok(existsSync(join(DIST, 'img', a.id + '.webp')), a.id);
    assert.ok(a.k.length && a.k.every((k) => KINDS.some((x) => x[0] === k)));
  }
  assert.ok(!existsSync(join(DIST, 'math-drill/index.html'))); assert.ok(!existsSync(join(DIST, 'games/play-yard')));
});
test('화면이 부르는 파일이 빠짐없이 들어 있어요', () => {
  const miss = [];
  for (const f of files.filter((f) => /\.(js|html|css)$/.test(f) && !/^pixel-magic-lab\/|three\.module/.test(f))) {
    const t = readFileSync(join(DIST, f), 'utf8'), re = f.endsWith('.css') ? /url\(["']?(\.[^"')]+)|@import url\(["']?([^"')]+)/g : f.endsWith('.html') ? /(?:src|href)="([^"#:]+?)"/g : /(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g;
    for (const m of t.matchAll(re)) { const u = (m[1] || m[2]).split(/[?#]/)[0]; if (!u || /\$\{|__SITE__/.test(u)) continue; const p = u.startsWith('/') ? join(DIST, u) : join(DIST, f, '..', u); if (!existsSync(p)) miss.push(`${f} → ${u}`); }
  }
  assert.deepEqual(miss, []);
});
test('선생님이 정한 순서·묶음·숨김을 그대로 따라요', () => {
  assert.equal(shown(mergeApps(null)).length, APPS.length);
  const m = mergeApps({ apps: [{ id: 'math-box', on: true, k: ['play', 'math', 'x'] }, { id: 'nope', on: true, k: ['play'] }, { id: 'snow-match', on: false, k: ['play'] }, { id: 'star-sum', on: true, k: [] }] });
  assert.deepEqual(m.slice(0, 3).map((a) => a.id), ['math-box', 'snow-match', 'star-sum']); assert.deepEqual(m[0].k, ['math', 'play']);
  assert.deepEqual(shown(m).map((a) => a.id), ['math-box']); assert.equal(m.length, APPS.length);   // 저장한 뒤 생긴 앱은 숨긴 채로
});
test('영상 목록에 단원과 파일이 다 있어요', () => {
  const v = JSON.parse(readFileSync(join(DIST, 'videos.json'), 'utf8')); assert.ok(v.length >= 31);
  for (const x of v) { assert.ok(x.title && x.unit && /^[초중]\d$/.test(x.g)); for (const e of ['mp4', 'jpg']) assert.ok(existsSync(join(DIST, `math-drill/video/${x.id}.${e}`)), x.id); }
});
test('유튜브에 올린 영상은 저절로 유튜브로, 선생님이 적은 주소가 먼저', () => {
  const ids = JSON.parse(readFileSync(join(DIST, 'videos.json'), 'utf8')).map((v) => v.id); for (const [id, y] of Object.entries(YT)) { assert.ok(ids.includes(id), id); assert.match(y, /^[\w-]{11}$/); assert.equal(ytOf(id, null), y); }
  assert.equal(ytOf('e61_div1', { e61_div1: { yt: '6lHnxYyavA4' } }), '6lHnxYyavA4'); assert.equal(ytOf('e11_num1', {}), '');
});
test('유튜브 주소에서 영상 번호를 꺼내요', () => {
  for (const u of ['https://youtu.be/6lHnxYyavA4?si=x', 'https://www.youtube.com/watch?v=6lHnxYyavA4&t=3', 'https://m.youtube.com/watch?app=m&v=6lHnxYyavA4', 'https://youtube.com/shorts/6lHnxYyavA4', 'youtu.be/6lHnxYyavA4']) assert.equal(ytId(u), '6lHnxYyavA4', u);
  for (const u of ['', 'https://evil.com/watch?v=6lHnxYyavA4', 'https://youtu.be/short', '6lHnxYyavA4']) assert.equal(ytId(u), '', u);
});
test('서버: 문의는 이 사이트에서 온 것만, 저장소에는 정해 둔 일만 부탁해요', async () => {
  const got = []; const s = createServer((q, r) => { let b = ''; q.on('data', (d) => (b += d)).on('end', () => { got.push(JSON.parse(b)); r.end(JSON.stringify({ ok: true, home: null })); }); }); await new Promise((r) => s.listen(0, r));
  const env = { HUB_URL: 'http://127.0.0.1:' + s.address().port }, { onRequestPost: ask } = await import('../functions/api/ask.js'), { onRequestGet: home } = await import('../functions/api/home.js');
  const send = (body, origin = 'https://a.dev') => ask({ env, request: new Request('https://a.dev/api/ask', { method: 'POST', headers: origin ? { origin } : {}, body: JSON.stringify(body) }) });
  const q = { who: '보호자', app: '가', text: '안녕', mail: 'a@b.co', action: 'hubState', teacherKey: 'x' };
  assert.equal((await send(q, 'https://evil.dev')).status, 403); assert.equal((await send(q, '')).status, 403); assert.equal((await send({ ...q, text: 'a'.repeat(7000) })).status, 413);
  assert.equal((await (await send({ ...q, hp: 'bot' })).json()).ok, true); assert.equal(got.length, 0);
  assert.equal((await (await send(q)).json()).ok, true); assert.deepEqual(got[0], { action: 'askSend', who: '보호자', app: '가', text: '안녕', mail: 'a@b.co' });
  await Promise.all([home({ env }), home({ env }), home({ env })]); await home({ env }); assert.equal(got.length, 2); assert.deepEqual(got[1], { action: 'homeList' }); s.close();
});
test('영상을 조각으로 나눠 줘요(아이폰)', async () => {
  const { onRequestGet: v } = await import('../functions/math-drill/video/[name].js'), get = (range) => v({ request: new Request('https://a.dev/v.mp4', { headers: range ? { range } : {} }), next: async () => new Response('0123456789'), env: { ASSETS: { fetch: async () => new Response('0123456789', { headers: { 'content-type': 'video/mp4' } }) } } });
  for (const [r, b, c] of [['bytes=0-1', '01', 'bytes 0-1/10'], ['bytes=7-', '789', 'bytes 7-9/10'], ['bytes=-2', '89', 'bytes 8-9/10'], ['bytes=5-99', '56789', 'bytes 5-9/10']]) { const x = await get(r); assert.equal(x.status, 206); assert.equal(await x.text(), b); assert.equal(x.headers.get('content-range'), c); }
  assert.equal((await get('bytes=20-')).status, 416); assert.equal((await get()).status, 200);
});
