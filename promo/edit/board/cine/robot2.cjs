// 블록 로봇 교실 미로: 「성공일까, 실패일까?」 깃발에 왔는데 실패(별을 두고 옴) → 블록 두 개를 더해 성공. 4단계 「사물함 골목」
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/robot2.json`)).d; } catch { return [3.4, 0.7, 2.6, 2.2, 2.8, 2.6]; } })();
const A1 = ['right', 'right', 'down', 'down', 'right', 'right'], A2 = ['right', 'right', 'down', 'down', 'left', 'right', 'right', 'right'], U = 0.45;
const L = [D[0] + 2.4, U * 6 + 0.95, D[2] + 0.5, D[3] + 0.3, D[4] + 2.3, U * 8 + 0.95, D[5] + 0.9], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3))); const [, a, b, c, d, e, f, end] = T, P = { r1: a + 0.15, r2: e + 0.15 };
const dir = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }, H = !!process.env.WIDE, star = [-1, 0.5, 0.5], sh = H ? -1.5 : 0;
// 친구 뒤를 따라가는 카메라: 한 칸 움직일 때마다 한 자리
const chase = (t0, L, o, fov) => { let [x, z] = [-2, -1.5]; const K = [[t0, [x + o[0] + sh, o[1], z + o[2]], [x + sh, 0.5, z - 0.2], fov, 'cut']]; L.forEach((m, i) => { x += dir[m][0]; z += dir[m][1]; K.push([t0 + U * (i + 1) + 0.15 + 0.36, [x + o[0] + sh, o[1], z + o[2]], [x + sh, 0.5, z - 0.2], fov, 'lin']); }); return K; };
const all = H ? [[-1.9, 6.2, 5.6], [-1.9, 0.1, 0], 46] : [[0, 9.6, 6.8], [0.1, 0.2, -0.65], 49], cam = [
  [0, [-1.5 + sh * 0.6, H ? 3.0 : 2.5, H ? 0.9 : 1.3], [-1.9 + sh * 0.6, 0.9, -1.5], 46], [1.0, [-1.4 + sh * 0.6, 3.0, 1.9], [-1.7 + sh * 0.6, 0.8, -1.4], 46, 'lin'], [2.2, ...all, ''], [a - 0.05, [all[0][0], all[0][1] * 0.95, all[0][2] * 0.95], all[1], 46, 'lin'],
  ...chase(a, A1, [0, 2.6, 4.0], H ? 42 : 50), [b - 0.05, [2 + sh, 2.1, 3.9], [2 + sh, 0.6, 0.3], H ? 42 : 48, 'lin'],
  [b, [4.6, 2.9, 3.0], H ? [1.0, 0.8, 1.2] : [1.9, 0.8, 0.4], 44, 'cut'], [c - 0.05, [4.1, 2.7, 2.7], H ? [1.0, 0.8, 1.1] : [1.9, 0.8, 0.4], 44, 'lin'],
  [c, [1.0 + sh, 2.6, 3.4], [1.0 + sh, 0.5, 0.3], 46, 'cut'], [c + 0.7, [-0.9 + sh * 0.5, 1.5, 2.9], [star[0] + sh * 0.5, 0.55, star[2]], 42, ''], [d - 0.05, [-0.8 + sh * 0.5, 1.3, 2.5], [star[0] + sh * 0.5, 0.55, star[2]], 42, 'lin'],
  [d, ...all, 'cut'], [e - 0.05, [all[0][0], all[0][1] * 0.94, all[0][2] * 0.94], all[1], 46, 'lin'],
  ...chase(e, A2, [0, 2.6, 4.0], H ? 42 : 50), [f - 0.05, [2 + sh, 2.1, 3.9], [2 + sh, 0.6, 0.3], H ? 42 : 48, 'lin'],
  [f, [2.5 + sh, 1.3, 3.5], [2 + sh, 0.8, 0.3], H ? 40 : 48, 'cut'], [end + 3, [1.0 + sh, 1.8, 4.6], [1.7 + sh, 0.9, 0], H ? 44 : 50, 'lin'],
], small = process.env.DRAFT ? 0.5 : 1;
module.exports = { T, P, key: { T, ...P, U }, name: H ? 'robot2h' : 'robot2', url: 'games/robot-maze/', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#board3d', view: '__game.view', hide: 'body > *:not(#play), #play > *:not(#board3d):not(:has(#board3d)), .coder, .arena *:not(canvas)', ready: () => !!window.__game?.view && document.fonts.status === 'loaded',
  run: async (A) => {
    await A.ev(() => { document.querySelector('.pal[aria-label*="토끼"]')?.click(); document.querySelectorAll('.level')[3].click(); }); for (let i = 0; i < 60; i++) { await A.warm(0.04); await new Promise((r) => setTimeout(r, 25)); }
    const go = (L) => A.ev((L) => { const c = document.getElementById('clear'); if (!c.disabled) c.click(); for (const m of L) document.querySelector(`.cmd[data-cmd="${m}"]`).click(); document.getElementById('run').click(); }, L), msg = () => A.ev(() => document.getElementById('message').textContent);
    await A.to(P.r1); await go(A1); await A.to(b + 0.4); console.log(await msg());
    await A.to(d - 0.02); await A.ev(() => document.getElementById('clear').click()); await A.to(P.r2); await go(A2); await A.to(f + 0.4); console.log(await msg()); await A.to(end + 5);
  } };
