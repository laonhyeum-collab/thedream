// 영상 굽기: S=작업폴더 node promo/edit/render.mjs five_v … [--still 0.5,2,4] [--cover]
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright'), S = process.env.S, HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); p = p.startsWith('/work/') ? S + p : p.startsWith('/fonts/') ? S + '/fonts/node_modules' + p.slice(6) : p.startsWith('/repo/') ? ROOT + p.slice(5) : p.startsWith('/site/') ? ROOT + p : HERE + (p === '/' ? '/index.html' : p); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise((r) => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
const args = process.argv.slice(2), si = args.indexOf('--still'), stills = si >= 0 ? args.splice(si, 2)[1] : null, ci = args.indexOf('--cover'), cover = ci >= 0 && !!args.splice(ci, 1);
fs.mkdirSync(`${S}/out`, { recursive: true }); fs.mkdirSync(`${S}/still`, { recursive: true });
const b = await chromium.launch();
for (const n of args) {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log(n, e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(n, m.text())); await p.goto(url); await p.waitForFunction(() => window.start);
  try {
    const I = await p.evaluate((n) => start(n), n);
    if (cover) { fs.writeFileSync(`${S}/out/${n}_cover.jpg`, Buffer.from(await p.evaluate(() => cover()), 'base64')); console.log(n, '표지'); }
    if (stills !== null) { const L = stills === 'auto' ? I.scenes.flatMap(([t, d]) => (d > 3 ? [t + 0.25, t + d * 0.5, t + d - 0.15] : [t + d * 0.35, t + d - 0.1])) : stills.split(',').map(Number); let k = 0; for (const f of fs.readdirSync(`${S}/still`)) if (f.startsWith(n + '_')) fs.unlinkSync(`${S}/still/${f}`); for (const t of L) fs.writeFileSync(`${S}/still/${n}_${String(k++).padStart(2, '0')}_${t.toFixed(1)}.jpg`, Buffer.from(await p.evaluate((f) => shoot(f, 0.8), Math.min(I.N - 1, Math.round(t * 30))), 'base64')); console.log(n, I.total.toFixed(1) + '초', '장면', I.scenes.map((x) => x[0].toFixed(1)).join(' ')); await p.close(); continue; }
    if (cover) { await p.close(); continue; }
    const t0 = Date.now(), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', `${Math.floor(6500000 * 8 / I.total / 1000 - 200)}k`, '-bufsize', '4000k', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', `${S}/work/${n}_pic.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < I.N; f++) { const d = Buffer.from(await p.evaluate((f) => shoot(f), f), 'base64'); if (!ff.stdin.write(d)) await new Promise((r) => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    fs.writeFileSync(`${S}/work/${n}.json`, JSON.stringify({ ...I, log: await p.evaluate(() => logs()) }));
    if (I.wav) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${S}/work/${n}_pic.mp4`, '-i', `${S}/work/${I.wav}`, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', `${S}/out/${n}.mp4`], { stdio: 'inherit' }); else execFileSync(`${S}/venv/bin/python`, [`${HERE}/mix.py`, S, n], { stdio: 'inherit' });
    console.log(n, I.total.toFixed(1) + '초', '굽는 데', ((Date.now() - t0) / 1000).toFixed(0) + '초');
  } catch (e) { console.log('실패', n, e.message.slice(0, 700)); }
  await p.close();
}
await b.close(); srv.close();
