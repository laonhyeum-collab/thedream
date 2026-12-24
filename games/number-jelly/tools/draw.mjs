// 입체 젤리 사진 뽑기: node games/number-jelly/tools/draw.mjs  (Playwright와 ffmpeg가 있는 컴퓨터에서)
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process'; import { writeFileSync, rmSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = fileURLToPath(new URL('../../../', import.meta.url)), OUT = fileURLToPath(new URL('../img/', import.meta.url));
const sv = spawn('python3', ['-m', 'http.server', '8977'], { cwd: ROOT, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log(e.message));
await p.goto('http://localhost:8977/games/number-jelly/tools/draw.html'); await p.waitForFunction(() => window.ready);
const put = async (name, js, ...o) => { const u = await p.evaluate(js); writeFileSync(OUT + 't.png', Buffer.from(u.split(',')[1], 'base64')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', OUT + 't.png', ...o, OUT + name]); rmSync(OUT + 't.png'); };
for (let f = 0; f < 5; f++) { for (const m of ['', 'joy', 'sad']) await put(`j${f}${m}.webp`, `jelly(${f}, '${m}')`, '-c:v', 'libwebp', '-quality', '88'); await put(`b${f}.webp`, `basket(${f})`, '-c:v', 'libwebp', '-quality', '86'); }
await put('shop.jpg', 'shop()', '-vf', 'gblur=sigma=2.2', '-q:v', '4');
await b.close(); sv.kill();
