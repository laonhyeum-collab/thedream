// MP4로 뽑기:  node render.mjs --storm 7 --time 19.5 --out reel.mp4
// 필요: ffmpeg, playwright(크로미움). 확인용 한 장: --shot 3.2,9 (초)
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { makeSound } from './sound.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const storm = +arg('storm', 7), time = +arg('time', 19.5), out = path.resolve(arg('out', 'reel.mp4')), W = +arg('width', 1080), H = Math.round(W * 16 / 9), FPS = 30, N = 24 * FPS, JOBS = +arg('jobs', 4), shot = arg('shot'), three = arg('three'); // --three: 로컬 three.module.min.js 경로(인터넷이 막힌 곳)
if (!(storm >= 0 && storm <= 10) || !(time >= 0 && time <= 24)) { console.error('storm은 0~10, time은 0~24 사이 숫자여야 합니다.'); process.exit(1); }
const dir = import.meta.dirname, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-'));
const srv = http.createServer((q, s) => { const f = path.join(dir, path.basename(new URL(q.url, 'http://x').pathname) || 'index.html'); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(s); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/index.html?render&w=${W}&storm=${storm}&time=${time}`;
async function open() {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; }); p.on('console', m => { if (m.type() === 'error') console.error(m.text().slice(0, 1500)); });
  if (three) await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: three, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await p.goto(url); await p.waitForFunction('window.READY', null, { timeout: 120000 }); return { b, p };
}
const grab = async (p, t) => Buffer.from(await p.evaluate(t => { drawAt(t); return document.getElementById('cv').toDataURL('image/jpeg', .96).split(',')[1]; }, t), 'base64');
if (shot) { const { b, p } = await open(); for (const s of shot.split(',')) fs.writeFileSync(out.replace(/\.\w+$/, '') + `-${s}.jpg`, await grab(p, +s)); await b.close(); srv.close(); }
else {
  let done = 0; const t0 = Date.now(), parts = await Promise.all(Array.from({ length: JOBS }, async (_, j) => {
    const a = Math.round(N * j / JOBS), z = Math.round(N * (j + 1) / JOBS), f = path.join(tmp, `p${j}.mkv`), { b, p } = await open();
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '8', '-pix_fmt', 'yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] }), end = new Promise((r, x) => ff.on('close', c => c ? x(Error('ffmpeg ' + c)) : r()));
    for (let i = a; i < z; i++) { if (!ff.stdin.write(await grab(p, i / FPS))) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 60 === 0) console.log(`${done}/${N} 장  ${((Date.now() - t0) / 1000).toFixed(0)}초`); }
    ff.stdin.end(); await end; await b.close(); return f;
  }));
  const [L, R] = makeSound(storm), pcm = new Float32Array(L.length * 2); L.forEach((v, i) => { pcm[i * 2] = v; pcm[i * 2 + 1] = R[i]; }); fs.writeFileSync(path.join(tmp, 'a.f32'), Buffer.from(pcm.buffer));
  fs.writeFileSync(path.join(tmp, 'l.txt'), parts.map(f => `file '${f}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'l.txt'), '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', path.join(tmp, 'a.f32'), '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', FPS, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-maxrate', '14M', '-bufsize', '28M', '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', '-t', '24', '-movflags', '+faststart', out], { stdio: 'inherit' }); srv.close(); console.log('완성:', out);
}
fs.rmSync(tmp, { recursive: true, force: true });
