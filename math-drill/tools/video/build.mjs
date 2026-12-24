// 개념 영상 만들기 — 쓰는 법은 README.md
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '../../video'), FPS = 15, GAP = 0.12, TAIL = 0.6;
const { FRIENDS, friendSvg } = await import(pathToFileURL(path.join(here, '../../../friends/friends.js')).href);
const work = process.env.WORK || path.join(os.tmpdir(), 'math-video'); const voice = path.join(work, 'voice2'); fs.mkdirSync(voice, { recursive: true }); fs.mkdirSync(out, { recursive: true });
const run = (c, a) => execFileSync(c, a, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(pathToFileURL(path.join(here, 'page.html')).href);
if (process.env.FONTS) {
  const f = (p) => pathToFileURL(path.join(process.env.FONTS, p)).href;
  for (const url of [f('@fontsource/jua/index.css'), f('pretendard/dist/web/static/pretendard.css')]) await page.addStyleTag({ url });
}
const data = await page.evaluate(() => Object.fromEntries(Object.entries(VIDEOS).map(([k, v]) => [k, { name: v.name, friend: v.friend, scenes: v.scenes.map((s) => s.say) }])));
const preview = process.argv.includes('--preview'); // 장면마다 마지막 그림만 (확인용)
const ids = process.argv.slice(2).filter((a) => !a.startsWith('--')); 
for (const id of ids.length ? ids : Object.keys(data)) {
  const v = data[id], jobs = [];
  // 한 장면을 한 번에 말하게 하고(말이 자연스럽게 이어져요) 문장마다 잘라 둬요. 대사가 바뀌면 이름(key)도 바뀌어요.
  const say = v.scenes.map((s, si) => { const x = s.map((z) => (Array.isArray(z) ? z : [z, z])), texts = x.map((z) => z[1]), key = id + '_' + si + '_' + crypto.createHash('sha1').update(texts.join(' ')).digest('hex').slice(0, 8); jobs.push({ key, texts }); return x.map((z, k) => ({ cap: z[0], text: z[1], f: path.join(voice, key + '_' + k + '.wav') })); });
  if (!preview) { const jf = path.join(work, id + '.json'); fs.writeFileSync(jf, JSON.stringify(jobs)); run(process.env.PYTHON || 'python3', [path.join(here, 'tts.py'), jf, voice]); }
  const dur = (f, text) => !fs.existsSync(f) && preview ? text.length * 0.13 : Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
  // 시간표
  let T0 = 0; const scenes = say.map((s, si) => { let t = 0.35; const b = [], e = []; s.forEach((x) => { b.push(t); t += dur(x.f, x.text); e.push(t); t += GAP; }); const D = t - GAP + TAIL, z = { si, s, b, e, D, T: T0 }; T0 += D; return z; });
  const total = T0, dir = path.join(work, id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const fr = FRIENDS[v.friend], faces = Object.fromEntries(['smile', 'open', 'cheer'].map((m) => [m, friendSvg(fr.id, { mood: m, size: 150 })]));
  await page.evaluate(() => document.fonts.ready);
  const list = []; let last = '', n = 0;
  for (const z of scenes) {
    const frames = preview ? [Math.round((z.D - 0.1) * FPS)] : [...Array(Math.round(z.D * FPS)).keys()];
    for (const i of frames) {
      const t = i / FPS; let k = 0; while (k + 1 < z.b.length && t >= z.b[k + 1] - 0.1) k++;
      const talking = t >= z.b[k] && t < z.e[k], end = z === scenes[scenes.length - 1] && k === z.b.length - 1, mood = end ? 'cheer' : talking && Math.floor(t * 4) % 2 ? 'open' : 'smile';
      await page.evaluate((a) => renderAt(...a), [id, z.si, t, z.b, z.s[k].cap, Math.round((z.T + t) / total * 640) / 640, faces[mood]]);
      const key = await page.evaluate(() => document.body.innerHTML);
      if (key !== last) { const f = path.join(dir, String(n++).padStart(5, '0') + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 92 }); list.push([f, 1]); last = key; } else list[list.length - 1][1]++;
    }
  }
  if (preview) { console.log(id, n, total.toFixed(1)); continue; }
  fs.writeFileSync(path.join(dir, 'l.txt'), list.map(([f, c]) => `file '${f}'\nduration ${(c / FPS).toFixed(5)}`).join('\n') + `\nfile '${list[list.length - 1][0]}'\n`);
  // 소리: 문장마다 제자리에 놓기
  const beats = scenes.flatMap((z) => z.s.map((x, i) => [x.f, z.T + z.b[i]]));
  const args = beats.flatMap(([f]) => ['-i', f]), fl = beats.map(([, t], i) => `[${i}]adelay=${Math.round(t * 1000)}:all=1[a${i}]`).join(';') + ';' + beats.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${beats.length}:normalize=0,apad,atrim=0:${total.toFixed(3)},loudnorm=I=-16:TP=-1.5[o]`;
  run('ffmpeg', ['-y', '-v', 'error', ...args, '-filter_complex', fl, '-map', '[o]', '-ar', '44100', '-ac', '1', path.join(dir, 'a.wav')]);
  run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'l.txt'), '-i', path.join(dir, 'a.wav'), '-vf', `fps=${FPS},format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '25', '-c:a', 'aac', '-b:a', '64k', '-t', total.toFixed(3), '-movflags', '+faststart', path.join(out, id + '.mp4')]);
  // 표지: 첫 장면이 다 그려졌을 때
  const s0 = scenes[0]; await page.evaluate((a) => renderAt(...a), [id, 0, s0.D - 0.1, s0.b, v.name, 0, faces.cheer]); await page.screenshot({ path: path.join(out, id + '.jpg'), type: 'jpeg', quality: 80 });
  console.log(id, total.toFixed(1) + '초', (fs.statSync(path.join(out, id + '.mp4')).size / 1e6).toFixed(1) + 'MB', '그림 ' + n);
}
await browser.close();
