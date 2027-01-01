import { open } from './srv.mjs'; import fs from 'node:fs';
const { p, base, end } = await open(1600, 900); await p.goto(base + '/look.html'); await p.waitForFunction('window.ok', { timeout: 60000 });
for (const n of ['full', 'face']) fs.writeFileSync('look_' + n + '.png', Buffer.from((await p.evaluate((n) => window[n](), n)).split(',')[1], 'base64')); await end();
