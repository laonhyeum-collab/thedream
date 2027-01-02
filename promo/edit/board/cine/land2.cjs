// 에듀랜드: 말랑이 여덟, 모두 데려올 수 있을까? 앱의 섬을 그대로 걸어요(누르면 따라오는 것도 앱의 규칙). APP 은 펼쳐 둔 앱 폴더($S/app)
//   카메라: rel 인 장면은 아이를 따라가요(좌표가 아이 기준). cam 은 그 아이 기준 좌표예요
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/land2.json`)).d; } catch { return [2.9, 2.3, 2.4, 3.4, 2.0, 3.0]; } })();
const L = [D[0] + 0.5, Math.max(3.0, D[1] + 0.6), Math.max(3.4, D[2] + 0.6), D[3] + 2.2, Math.max(3.2, D[4] + 0.9), D[5] + 1.4], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3)));
const [, a, b, c, d, e, end] = T, H = !!process.env.WIDE, small = process.env.DRAFT ? 0.5 : 1;
const ring = (g, r = 17) => [Math.sin(g) * r, Math.cos(g) * r], LAST = [-15.5, -33];
const cam = H ? [
  [0, [-2.5, 3.0, 9.5], [-2.5, 2.6, -8], 46], [a - 0.05, [-2.5, 2.6, 6.5], [-2.5, 2.5, -8], 46, 'lin'],
  [a, [2.4, 1.8, 7.0], [-1.6, 1.9, -1], 46, 'cut'], [b - 0.05, [0.5, 2.2, 8.0], [-2.0, 1.9, -2], 46, 'lin'], [b, [5.5, 3.2, 7.6], [-2, 1.7, -3], 46, 'cut'], [c - 0.05, [2.0, 5.2, 9.6], [-2.2, 1.6, -4], 46, 'lin'],
  [c, [LAST[0] + 0.5, 1.7, LAST[1] + 7.2], [LAST[0] - 1.6, 3.2, LAST[1]], 50, 'cut'], [d - 0.05, [LAST[0] + 0.2, 1.5, LAST[1] + 5.2], [LAST[0] - 1.4, 2.7, LAST[1]], 50, 'lin'],
  [d, [1.5, 2.6, 9.5], [-3.0, 2.2, -2], 52, 'cut'], [e - 0.05, [-1.5, 3.2, 8.8], [-3.0, 2.0, -2], 52, 'lin'], [e, [2, 7, 46], [-3, 2, 24], 48, 'cut'], [end, [0, 50, 84], [-14, -2, 2], 46, 'out'], [end + 3, [0, 54, 88], [-14, -2, 2], 46, 'lin'],
] : [
  [0, [0, 3.6, 10.5], [0, 3.4, -8], 62], [a - 0.05, [0, 3.0, 7.5], [0, 3.2, -8], 62, 'lin'],
  [a, [2.2, 2.0, 7.5], [-0.2, 2.5, -1], 58, 'cut'], [b - 0.05, [0.4, 2.6, 8.6], [-0.2, 2.5, -2], 58, 'lin'], [b, [3.4, 3.4, 8.6], [0, 2.2, -3], 58, 'cut'], [c - 0.05, [-1.5, 6.0, 9.4], [0, 1.9, -4], 58, 'lin'],
  [c, [LAST[0] + 2.6, 1.9, LAST[1] + 9], [LAST[0] - 1.6, 4.6, LAST[1]], 60, 'cut'], [d - 0.05, [LAST[0] + 1.6, 1.7, LAST[1] + 6.4], [LAST[0] - 0.9, 3.6, LAST[1]], 60, 'lin'],
  [d, [1.4, 3.4, 13], [0, 3.0, -2], 62, 'cut'], [e - 0.05, [-0.8, 4.2, 12], [0, 2.6, -2], 62, 'lin'], [e, [2, 7, 47], [0, 3, 24], 58, 'cut'], [end, [0, 76, 100], [0, 2, 2], 52, 'out'], [end + 3, [0, 80, 104], [0, 2, 2], 52, 'lin'],
];
module.exports = { T, key: { T }, name: H ? 'land2h' : 'land2', url: 'games/eduland/', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#cv', view: '__ed', hide: '#tags,#guide,#door,#load,header',
  ready: () => {
    const E = window.__edu; if (!E) return false; if (!document.querySelector('#door').hidden) { document.querySelector('#enter').click(); window.__edu = null; return false; }
    const W = E.W; if (!window.__ed) { const d = W.R.render.bind(W.R), st = { R: W.R, cam: null, cameraTo() {} }; window.__ed = { st, rel: 0, hook: null, c: [0, 0], p: [0, 0], a: 0 }; const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => raf((t) => { try { f(t); } catch { /* 내가 더한 자리에 닿으면 앱이 이름을 못 찾아요. 넘어가요 */ } }); W.R.render = (s, c) => { st.cam = c; const o = window.__ed; st.cameraTo(); if (o.rel === 2) { const C = Math.cos(o.a), N = Math.sin(o.a), p = c.position; p.set(p.x * C + p.z * N, p.y, -p.x * N + p.z * C); c.rotateOnWorldAxis(p.clone().set(0, 1, 0), o.a); } if (o.rel) { c.position.x += o.c[0]; c.position.z += o.c[1]; } d(s, c); }; const go = () => { requestAnimationFrame(go); const o = window.__ed, k = o.soft ? 0.25 : 1; o.hook?.(); const mx = W.pos[0] - o.p[0], mz = W.pos[1] - o.p[1]; o.p = [...W.pos]; if (o.soft && Math.hypot(mx, mz) > 0.03) { const t = Math.atan2(mx, mz) - o.a; o.a += Math.atan2(Math.sin(t), Math.cos(t)) * 0.12; } o.c[0] += (W.pos[0] - o.c[0]) * k; o.c[1] += (W.pos[1] - o.c[1]) * k; o.soft = 1; }; requestAnimationFrame(go); }
    return W.pals.length === 8 && !!window.__ed.st.cam && document.fonts.status === 'loaded';
  },
  async run(A) {
    // 말랑이를 세워 두고(hold), 아이가 점들을 따라 달려요(walk). 아이가 다가가면 눌러서 부른 것과 똑같이 따라와요
    await A.ev(() => { const o = __ed, W = __edu.W, S = __edu.place.stops, P = W.pals, by = Object.fromEntries(P.map((q) => [q.id, q])); let way = [], n = 0, hold = {}; W.S.traverse((q) => { const g = q.geometry?.parameters; if (g?.tube === 0.1 && g.radius === 0.8) q.visible = false; });
      o.log = []; const follow = (q) => { o.log.push(+((performance.now() - o.t0) / 1000).toFixed(2)); q.love = 25; q.hop = 0; q.jump = 1.3; delete hold[q.id]; }; o.stop = () => { W.map(false); for (const k in S) if (S[k].hush) delete S[k]; }; o.cut = (kid, rel, a = 0) => { o.stop(); o.goal = null; o.a = a; W.pos[0] = kid[0]; W.pos[1] = kid[1]; o.rel = rel; o.soft = 0; o.t0 = performance.now(); o.p = [...kid]; way = []; };
      o.hold = (L) => { for (const [id, x, z, r] of L) { const q = by[id]; q.p = [x, z]; q.love = 0; q.way = []; hold[id] = [x, z, r]; } }; o.with = (L) => { for (const [id, x, z] of L) { const q = by[id]; q.p = [x, z]; q.way = []; q.g.rotation.y = 0; q.love = 25; delete hold[id]; } };
      o.walk = (L) => { way = L.map((p) => p); next(); }; const next = () => { const p = way.shift(); if (!p) return; S['w' + ++n] = { stand: p, at: p, hush: 1 }; o.goal = p; W.walkTo('w' + n); }; o.follow = (id) => follow(by[id]);
      o.hook = () => { const left = o.goal ? Math.hypot(o.goal[0] - W.pos[0], o.goal[1] - W.pos[1]) : 99; if (way.length && left < 3) next(); else if (left < 1.5) { o.stop(); o.goal = null; } for (const q of P) { const h = hold[q.id]; if (h) { if (o.grab && Math.hypot(h[0] - W.pos[0], h[1] - W.pos[1]) < 5) { follow(q); continue; } q.p = [h[0], h[1]]; q.wait = 9; q.way = []; q.rest = 9; q.g.position.x = h[0]; q.g.position.z = h[1]; if (h[2] !== undefined) q.g.rotation.y = h[2]; } }
        for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) { const u = P[i], v = P[j]; if (hold[u.id] || hold[v.id]) continue; const x = u.p[0] - v.p[0], z = u.p[1] - v.p[1], l = Math.hypot(x, z) || 0.01, k = (2.15 - l) / 2 * 0.5; if (k > 0) { u.p = [u.p[0] + x / l * k, u.p[1] + z / l * k]; v.p = [v.p[0] - x / l * k, v.p[1] - z / l * k]; } } };
    });
    await A.ev(() => { __ed.cut([0, 26], 1); __ed.hold([['gom', -2.3, 18, 0.1], ['peng', 2.4, 17.6, -0.1], ['girin', -5.4, 14.4, 0.3], ['so', 5.6, 14.6, -0.3], ['jwi', -4.6, 20.2, 0.3], ['wonsung', 4.7, 20.4, -0.3], ['gae', -8.6, 17.5, 0.4], ['byeong', 8.4, 17.8, -0.4]]); });
    await A.warm(0.8); await A.to(a);
    await A.ev((R) => { __ed.cut(R[0], 2, 2.6); __ed.hold([['jwi', ...R[1]], ['gom', ...R[2]], ['peng', ...R[3]], ['so', ...R[4]], ['wonsung', ...R[5]], ['gae', ...R[6]], ['girin', ...R[7]], ['byeong', -15.5, -33, 0.2]]); __ed.grab = 1; __ed.walk(R.slice(8)); }, [[0, 25], ring(0.16, 21), ring(0.5, 21), ring(0.9, 14.2), ring(1.35, 21), ring(1.85, 14.2), ring(2.3, 21), ring(2.8, 21), ...[0.2, 0.5, 0.8, 1.1, 1.4, 1.7, 2.0, 2.3, 2.6, 2.9, 3.2, 3.5, 3.8, 4.1, 4.4, 4.7, 5, 5.3].map((g) => ring(g))]);
    await A.to(c); console.log('따라온 때', JSON.stringify(await A.ev(() => __ed.log))); await A.ev(() => { __ed.cut([6, -14], 0); __ed.grab = 0; }); await A.to(d);
    await A.ev(() => { __ed.cut([0, 12], 1); __ed.with([['jwi', -1.4, 9], ['gom', 1.6, 8.6], ['peng', -3.4, 9.6], ['byeong', 3.6, 9.8], ['so', -5.2, 11], ['wonsung', 5.4, 11], ['gae', -6.8, 12.6], ['girin', 7, 12.6]]); __ed.walk([[0, 18], [0, 24], [0, 30], [0, 32.5]]); });
    await A.to(e); await A.ev(() => { __edu.W.map(true); __ed.cut([0, 30], 0); __ed.with([['jwi', -2.2, 31], ['gom', 2.2, 31], ['peng', -4, 29], ['byeong', 4, 29], ['so', -2.6, 27.4], ['wonsung', 2.6, 27.4], ['gae', -5.8, 31.5], ['girin', 5.8, 31.5]]); __edu.W.cheer(); }); await A.to(end + 1);
  } };
