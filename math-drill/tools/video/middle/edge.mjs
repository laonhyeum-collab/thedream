// 굽기 전에 글·이름표가 칠판 테두리에 닿거나 서로 겹치는 곳 찾기: WORK=… node edge.mjs <id…>   (문장마다 두 번 봐요. 나온 곳은 pick.sh 로 눈으로 봐요)
import { open } from './srv.mjs'; const { p, base, end } = await open(640, 360);
for (const id of process.argv.slice(2)) {
  await p.goto(base + '/lesson.html?id=' + id); await p.waitForFunction('window.ok', { timeout: 120000 }); await p.evaluate('F.R.setSize(64, 36, false)');
  const out = await p.evaluate(() => {
    const seen = {}, PX = 2048 / 6.2; Q.scenes.forEach((z, si) => z.b.forEach((b, i) => [0.55, 0.95].forEach((f) => {
      const t = b + z.d[i] * f; seek(z.T + t); const s = F.SC[si], B = [];
      s.G.updateMatrixWorld(true); s.G.traverse((m) => { if (!m.isSprite || !m.w || m.material.opacity < 0.3) return; for (let q = m; q; q = q.parent) if (!q.visible) return; const v = s.G.worldToLocal(m.getWorldPosition(m.position.clone())); B.push({ n: '표', x: v.x, y: v.y, w: m.scale.x / 2 * 0.94, h: m.scale.y / 2 * 0.9 }); });
      for (const q of s.ws) if (q.L && t > q.A + 0.2 && t < q.Z) { const w = q.L.w / PX / 2, x = q.x + (q.o.al === 'l' ? w : q.o.al === 'r' ? -w : 0); B.push({ n: q.s, x, y: q.y, w, h: (q.L.up + q.L.dn) / PX / 2 * 0.8 }); }
      const say = (k, a) => { const key = si + k; (seen[key] ||= `${si}:${i + f} ${k} ${a}`); }, at = (a) => `${a.n}(${a.x.toFixed(2)},${a.y.toFixed(2)})`;
      B.forEach((a, j) => { const ox = Math.abs(a.x) + a.w - 3.05, oy = Math.abs(a.y) + a.h - 1.42; if (ox > 0 || oy > 0) say('테두리 ' + at(a), Math.max(ox, oy).toFixed(2)); B.slice(j + 1).forEach((c) => { const dx = a.w + c.w - Math.abs(a.x - c.x), dy = a.h + c.h - Math.abs(a.y - c.y); if (dx > 0.04 && dy > 0.04) say('겹침 ' + at(a) + ' ' + at(c), Math.min(dx, dy).toFixed(2)); }); });
    }))); return Object.values(seen); });
  console.log('== ' + id + ' ' + out.length + '\n' + out.join('\n'));
}
await end();
