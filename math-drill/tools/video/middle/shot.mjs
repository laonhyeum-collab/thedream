import { open } from './srv.mjs';
const { p, base, end } = await open(1280, 720, 2);
for (const c of process.argv[2] || 'ABC') for (const n of [1, 2]) { await p.goto(`${base}/c.html?c=${c}&n=${n}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); await p.screenshot({ path: `${c}${n}.png` }); }
await end();
