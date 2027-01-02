// 문방구 앞 인형뽑기: 「잡힐까, 놓칠까?」 가장자리를 잡아 미끄러뜨리고(앱 규칙: 한가운데에서 벗어나면 떨어져요), 두 번째는 딱 가운데를 맞춰 뽑아요
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/claw2.json`)).d; } catch { return [2.4, 1.6, 2.6, 2.6, 2.0, 2.4]; } })();
// 집게가 내려가 닿기까지 DN초, 들어 올려 미끄러지기까지 SL초(재어 본 값)
const DN = +(process.env.DN || 1.75), L = [D[0] + 2.4, Math.max(2.9, D[1] + 1.2), D[2] + 0.5, D[3] + 1.0, 4.1, D[5] + 1.6], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3))); const [, a, b, c, d, e, end] = T, P = { d1: a - DN, d2: d - DN };
const H = !!process.env.WIDE, cam = [[0, [0, 4, 19], [0, 3, 0], 30]], small = process.env.DRAFT ? 0.5 : 1;
module.exports = { T, P, key: { T, ...P }, name: H ? 'claw2h' : 'claw2', url: 'games/doll-claw/', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#stage', view: '__g.view', hide: 'body > *:not(:has(#stage)), #play *:not(canvas):not(:has(canvas)), dialog',
  store: { 'claw-list-1': { items: [{ id: 1, name: '급식 먼저 먹기', left: 3, out: 0 }], friends: [], pin: '', sound: false, taught: true, machine: 'animal', calm: false } },
  patch: [['games/doll-claw/js/app.js', 'window.__g = { claw, get view() { return view; }, start };']], ready: () => !!window.__g?.view && document.fonts.status === 'loaded',
  run: async (A) => {
    await A.ev(() => { __v.seed = 11; __g.start(); const c = __g.claw, go = c.tick.bind(c); c.tick = (m) => { if (c.goal != null && c.state === 'idle') { const f = c.goal - c.x; c.key = Math.abs(f) < 3 ? 0 : Math.max(-1, Math.min(1, f / 40)); } go(m); }; });
    for (let i = 0; i < 90; i++) { await A.warm(0.04); await new Promise((r) => setTimeout(r, 15)); }   // 인형 그림을 다 불러올 때까지
    await A.ev(() => __g.view.st.S.traverse((o) => { if (o.renderOrder === 6 && o.material) { o.material.transparent = true; o.material.opacity = 0.4; } }));   // 유리 비침을 옅게: 인형 얼굴이 또렷하게
    const aim = await A.ev(() => { const c = __g.claw, L = c.toys.map((o) => { const x = o.b.position.x; let n = 0; for (const k of [-0.9, 0, 0.9]) if (c.probe(x + k * o.r)?.o === o) n++; return { d: o.q.doll, x, y: o.b.position.y, r: o.r, n }; }); return L; });
    const t = aim.filter((o) => o.n === 3 && o.x > 260 && o.x < 480).sort((p, q) => p.y - q.y)[0] || aim[0]; console.log(JSON.stringify(aim.map((o) => [o.d, Math.round(o.x), Math.round(o.y), o.n])), '→', t.d);
    const X = (x) => x / 100 - 2.96, tx = X(t.x), ty = -t.y / 100, sh = H ? -2.3 : 0, hi = H ? 6.4 : 7.6, off = t.r * 0.89, slip = t.x - off;
    const wide = H ? [[-2.2, hi * 0.5 + 0.4, 15.5], [-2.2, hi * 0.5 - 0.2, 0], 28] : [[0, hi * 0.5 + 0.5, 21.8], [0, hi * 0.5 - 0.5, 0], 30];
    cam.splice(0, 1, [0, [tx + 0.9 + sh * 0.5, ty + 1.7, 7.4], [tx - 0.1 + sh * 0.5, ty + 0.9, 0], 40], [1.0, [tx + 0.4 + sh * 0.7, ty + 2.0, 9], [tx * 0.7 + sh * 0.7, ty + 1.1, 0], 38, 'lin'], [2.0, ...wide, ''], [P.d1, [wide[0][0], wide[0][1], wide[0][2] * 0.97], wide[1], wide[2], 'lin'], [a - 0.15, [tx + 0.5 + sh * 0.6, ty + 1.6, 8.6], [tx + sh * 0.6, ty + 0.9, 0], 38, ''],
      [a + 0.6, [tx + 0.3 + sh * 0.6, ty + 1.6, 7.6], [tx + sh * 0.6, ty + 0.8, 0], 38, 'lin'], [a + 1.5, [tx + 0.2 + sh * 0.6, ty + 2.6, 8.4], [tx + sh * 0.6, ty + 1.9, 0], 38, ''], [a + 2.2, [tx + 0.2 + sh * 0.6, ty + 1.9, 8.4], [tx + sh * 0.6, ty + 1.0, 0], 38, ''], [b - 0.05, [tx + sh * 0.6, ty + 1.8, 8.0], [tx + sh * 0.6, ty + 0.9, 0], 38, 'lin'],
      [b, [tx - 0.5 + sh * 0.5, ty + 0.9, 6.0], [tx + sh * 0.5, ty + 0.3, 0], 38, 'cut'], [c - 0.05, [tx + 0.3 + sh * 0.5, ty + 0.8, 5.4], [tx + sh * 0.5, ty + 0.3, 0], 38, 'lin'],
      [c, [tx + 0.4 + sh * 0.7, hi * 0.5 + 1, 13], [tx * 0.8 + sh * 0.7, hi * 0.5 + 0.1, 0], 34, 'cut'], [d - 1.3, [tx + 0.3 + sh * 0.7, hi * 0.5 + 0.8, 12.4], [tx * 0.9 + sh * 0.7, hi * 0.5, 0], 34, 'lin'], [d - 0.05, [tx + 0.3 + sh * 0.6, ty + 1.4, 8.0], [tx + sh * 0.6, ty + 0.9, 0], 38, ''],
      [d + 0.5, [tx + 0.2 + sh * 0.6, ty + 1.4, 7.6], [tx + sh * 0.6, ty + 0.9, 0], 38, 'lin'], [d + 1.0, [tx * 0.9 + sh * 0.7, hi - 1.5, 9.5], [tx * 0.95 + sh * 0.7, hi - 2.2, 0], 38, ''], [d + 2.4, [-1.3 + sh * 0.6, hi - 1.6, 9.5], [-1.5 + sh * 0.6, hi - 2.3, 0], 38, 'lin'], [d + 3.0, [-1.2 + sh * 0.6, hi - 1.7, 9.2], [-1.5 + sh * 0.6, hi - 2.5, 0], 38, 'lin'],
      [e, [-0.9 + sh * 0.5, 3.0, 10.5], [-1.3 + sh * 0.5, 2.6, 0], 38, ''], [end + 3, [-0.2 + sh * 0.6, 2.6, 11.5], [-0.8 + sh * 0.6, 2.4, 0], 38, 'out']);
    const st = () => A.ev(() => [__g.claw.state, __g.claw.res, +__g.claw.t.toFixed(2), Math.round(__g.claw.hx)].join()), log = async (n) => console.log(n, await st());
    await A.ev((x) => { __g.claw.goal = x; }, slip); await A.to(P.d1); await log('1 떨어뜨리기'); await A.ev(() => document.getElementById('go').click()); await A.to(a); await log('닿았나'); await A.to(a + 1.5); await log('미끄러짐'); await A.to(b); await log('b');
    await A.to(c); const x2 = await A.ev((n) => { const c = __g.claw, o = c.toys.find((q) => q.q.doll === n); c.goal = o.b.position.x; return [o.b.position.x, c.probe(c.goal)?.o === o]; }, t.d); console.log('다시', x2.join(), '처음', t.x);
    await A.to(P.d2); await log('2 내리기'); await A.ev(() => document.getElementById('go').click()); await A.to(d); await log('닿았나'); await A.to(e - 0.3); await log('놓기 전'); await A.to(e + 0.5); await log('뽑음'); await A.to(end + 5);
  } };
