// 우리 반 두뇌 보드게임 대결: 「상대는 한 칸, 나는 일곱 칸」 6이 나오고 퀴즈까지 맞혀야(한 칸 더) 역전. 앱 규칙 그대로예요
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/brain2.json`)).d; } catch { return [3.6, 1.8, 2.0, 3.0, 2.2, 2.2]; } })();
// 앱 시간: 굴리기 2.1초, 한 칸 0.42초
const L = [D[0] + 0.7, D[1] + 1.5, 6 * 0.42 + 0.9, D[3] + 2.6, D[4] + 0.5, D[5] + 1.6], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3))); const [, a, b, c, d, e, end] = T, P = { roll: b - 2.25, ok: d + 0.1 };
const H = !!process.env.WIDE, sh = H ? -2.6 : 0, at = (i) => { const row = Math.floor(i / 6), k = i % 6, col = row % 2 ? 5 - k : k; return [(col - 2.5) * 3.3, (row - 1.5) * 3.1]; };
const [gx, gz] = at(23), [sx, sz] = at(16), [qx, qz] = at(22), walk = [...Array(7)].map((_, i) => { const [x, z] = at(16 + i); return [b + 0.42 * i + 0.2, [x * 0.75 + sh, 6.4, z + (H ? 9 : 9.8)], [x + sh, 1.0, z - 0.4], H ? 42 : 46, i ? 'lin' : 'cut']; });
const all = H ? [[-5.0, 15, 17], [-5.0, 0, 1.6], 42] : [[-16.5, 11, 13.5], [-1.2, -0.6, 2.2], 50], cam = [
  [0, [sx + 2.6 + sh, 3.6, sz + 5.6], [sx - 0.4 + sh, 1.7, sz - 0.5], 46], [1.1, [sx + 0.6 + sh, 4.6, sz + 7.0], [sx - 0.9 + sh, 1.4, sz], 46, 'lin'], [2.1, ...all, ''], [a - 0.05, [all[0][0], all[0][1] * 0.94, all[0][2] * 0.94], all[1], all[2], 'lin'],
  [a, [1.5 + sh, 6.4, 17.6], [0.4 + sh, 1.3, 7.4], 46, 'cut'], [P.roll + 1.15, [1.0 + sh, 6.0, 16.4], [0.4 + sh, 1.3, 7.8], 46, 'lin'], [P.roll + 1.7, [0.3 + sh * 0.6, 6.4, 12.8], [0.1 + sh * 0.6, 0.9, 8.3], 44, ''], [b - 0.05, [0.2 + sh * 0.6, 6.2, 12.2], [0.1 + sh * 0.6, 0.9, 8.3], 44, 'lin'],
  ...walk, [c - 0.05, [qx * 0.8 + sh, 5.6, qz + 8.6], [qx + sh, 1.1, qz - 0.3], H ? 42 : 46, 'lin'],
  [c, [qx + 1.4 + sh * 0.7, 3.8, qz + 7.0], [qx + 0.1 + sh * 0.7, H ? 1.1 : 1.0, qz], 48, 'cut'], [d - 0.05, [qx + 0.7 + sh * 0.7, 3.6, qz + 6.2], [qx + 0.1 + sh * 0.7, H ? 1.1 : 1.1, qz], 48, 'lin'],
  [d, [qx * 0.85 + sh, 4.8, qz + 8.0], [(qx + gx) / 2 - 0.2 + sh, 1.3, qz], 48, 'cut'], [d + 0.9, [gx * 0.85 + sh, H ? 6.6 : 4.4, gz + 7.0], [gx + 0.7 + sh, 1.5, gz], 47, ''], [e - 0.05, [gx * 0.85 + sh, H ? 6.4 : 4.2, gz + 6.4], [gx + 0.6 + sh, 1.5, gz], 46, 'lin'],
  [e, [gx + 1.6 + sh * 0.6, H ? 5.2 : 3.2, gz + 5.0], [gx + 0.2 + sh * 0.6, 1.7, gz], 46, 'cut'], [end + 3, [gx + 0.2 + sh * 0.6, H ? 6.8 : 4.2, gz + 8.4], [gx + 0.4 + sh * 0.6, 2.2, gz], 48, 'out'],
], small = process.env.DRAFT ? 0.5 : 1;
module.exports = { T, P, key: { T, ...P }, name: H ? 'brain2h' : 'brain2', url: 'games/brain-board/', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#play canvas', view: '__game.view', hide: 'body > *:not(:has(#play canvas)), #play *:not(canvas):not(:has(canvas)), .arena *:not(canvas):not(:has(canvas))', ready: () => !!window.__game?.view && document.querySelectorAll('#subjects button').length > 0 && document.fonts.status === 'loaded',
  run: async (A) => {
    await A.ev(() => { document.querySelector('#team-count [data-n="2"]').click(); document.getElementById('go').click(); }); for (let i = 0; i < 20; i++) { await A.warm(0.05); await new Promise((r) => setTimeout(r, 20)); }
    await A.ev(() => { const g = __game.game; g.teams[0].pos = 22; g.teams[1].pos = 16; g.turn = 1; g.roll = () => 6; __game.view.sync(g.teams, 1); }); await A.warm(2); console.log(await A.ev(() => JSON.stringify([__game.game.current.name, __game.game.teams.map((t) => t.pos)])));
    await A.to(P.roll); await A.ev(() => document.getElementById('dice').click()); await A.to(c + 0.6); console.log(await A.ev(() => `${__game.game.teams.map((t) => t.pos)} ${document.getElementById('ch-tag').textContent}`));
    await A.to(P.ok); await A.ev(() => { const r = __game.game.resolve(true); window.__r = JSON.stringify(r); __game.view.sync(__game.game.teams, 1); __game.view.cheer(1, true); }); console.log(await A.ev(() => __r)); await A.to(e + 0.1); await A.ev(() => __game.view.win(1)); await A.to(end + 5);
  } };
