// 입체 개념 영상 만들기: WORK=… FONTS=… node build3d.mjs m21_repeating  (목소리는 WORK/voice — 없으면 ../tts.py 로 만들어요)
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process';
import U, { say as unitSay } from './units/index.js'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../../..'), out = path.join(here, '../../../video'), id = process.argv[2], FPS = 20, unit = U[id], LOW = !!unit?.low, GAP = LOW ? 0.4 : 0.15, TAIL = LOW ? 0.9 : 0.6, N = Number(process.env.JOBS || 3);
const work = process.env.WORK || path.join(os.tmpdir(), 'math-video'), voice = path.join(work, 'voice2'), dir = path.join(work, id + '_3d'); fs.mkdirSync(voice, { recursive: true }); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const run = (c, a) => execFileSync(c, a, { stdio: ['ignore', 'pipe', 'pipe'] }).toString(), SAY = createRequire(import.meta.url)('../say.js');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = u.startsWith('/__f/') ? path.join(process.env.FONTS || '/', u.slice(5)) : path.join(root, u); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0); await new Promise((r) => srv.once('listening', r)); const base = 'http://localhost:' + srv.address().port;
// 시간표
const jobs = [], say = (unit ? unitSay(id) : SAY[id]).map((s, si) => { const texts = s.map((z) => z[1]), key = id + '_' + si + '_' + crypto.createHash('sha1').update(texts.join(' ')).digest('hex').slice(0, 8); jobs.push({ key, texts }); return s.map((z, k) => ({ cap: z[0], f: path.join(voice, key + '_' + k + '.wav') })); });
if (say.flat().some((x) => !fs.existsSync(x.f))) { const jf = path.join(work, id + '.json'); fs.writeFileSync(jf, JSON.stringify(jobs)); run(process.env.PYTHON || 'python3', [path.join(here, '../tts.py'), jf, voice]); }
if (process.argv[3] === '--voice') process.exit(); // 목소리만
run(process.env.PYTHON || 'python3', ['-W', 'ignore', path.join(here, '../ending.py'), voice, ...say.flat().map((x) => path.basename(x.f, '.wav'))]); for (const x of say.flat()) x.f = x.f.replace('.wav', '_s.wav'); // 말투 다듬기 (밝기·빠르기·말끝)
if (LOW) for (const x of say.flat()) { const q = x.f.replace('.wav', '_slow.wav'); if (!fs.existsSync(q)) run('ffmpeg', ['-y', '-v', 'error', '-i', x.f, '-af', 'atempo=0.92', q]); x.f = q; }
const dur = (f) => Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
let T0 = 0; const scenes = say.map((s, si) => { let t = 0.35; const b = []; for (const x of s) { b.push(t); t += dur(x.f) + GAP; } const D = t - GAP + TAIL, z = { si, s, b, D, T: T0 }; T0 += Math.round(D * FPS) / FPS; return z; }), total = T0;
const frames = scenes.flatMap((z) => [...Array(Math.round(z.D * FPS)).keys()].map((i) => { const t = i / FPS; let k = 0; while (k + 1 < z.b.length && t >= z.b[k + 1] - 0.1) k++; return [z.si, t, z.b, z.D, z.s[k].cap, (z.T + t) / total]; }));
const open = async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => { console.error(e.message); process.exit(1); }); await p.goto(base + '/math-drill/tools/video/3d/page3d.html'); if (process.env.FONTS) await p.addStyleTag({ url: base + '/__f/@fontsource/jua/index.css' }); await p.waitForFunction('window.ready3d'); await p.evaluate((i) => load3d(i), id); return [b, p]; };
// 프레임을 N개로 나눠 동시에 그리기
const part = Math.ceil(frames.length / N), t0 = Date.now(); let done = 0;
await Promise.all([...Array(N).keys()].map(async (n) => {
  const [b, p] = await open(), ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', path.join(dir, n + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (const a of frames.slice(n * part, (n + 1) * part)) { await p.evaluate((q) => render3d(...q), [id, ...a]); if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 93 }))) await new Promise((r) => ff.stdin.once('drain', r)); if (++done % 200 === 0) console.log(done + '/' + frames.length, Math.round((Date.now() - t0) / 1000) + '초'); }
  ff.stdin.end(); await new Promise((r) => ff.once('close', r)); if (n === 0) { const z = scenes[0]; await p.evaluate((q) => render3d(...q), [id, 0, z.D - 0.4, z.b, z.D, '', 0]); await p.screenshot({ path: path.join(out, id + '.jpg'), type: 'jpeg', quality: 82 }); } await b.close();
}));
fs.writeFileSync(path.join(dir, 'l.txt'), [...Array(N).keys()].map((n) => `file '${n}.mp4'`).join('\n'));
const beats = scenes.flatMap((z) => z.s.map((x, i) => [x.f, z.T + z.b[i]])), args = beats.flatMap(([f]) => ['-i', f]);
run('ffmpeg', ['-y', '-v', 'error', ...args, '-filter_complex', beats.map(([, t], i) => `[${i}]adelay=${Math.round(t * 1000)}:all=1[a${i}]`).join(';') + ';' + beats.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${beats.length}:normalize=0,apad,atrim=0:${total.toFixed(3)},loudnorm=I=-16:TP=-1.5[o]`, '-map', '[o]', '-ar', '44100', '-ac', '1', path.join(dir, 'a.wav')]);
run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'l.txt'), '-i', path.join(dir, 'a.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '64k', '-t', total.toFixed(3), '-movflags', '+faststart', path.join(dir, 'out.mp4')]); fs.copyFileSync(path.join(dir, 'out.mp4'), path.join(out, id + '.tmp')); fs.renameSync(path.join(out, id + '.tmp'), path.join(out, id + '.mp4')); // 다 만든 다음 한 번에 바꿔 넣기
fs.writeFileSync(path.join(work, id + '.times.json'), JSON.stringify({ total, at: scenes.map((z) => z.T) })); // 유튜브 「바로 가기」 시각
console.log(id, total.toFixed(1) + '초', (fs.statSync(path.join(out, id + '.mp4')).size / 1e6).toFixed(1) + 'MB'); srv.close();
