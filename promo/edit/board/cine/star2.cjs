// 셈셈 별 따기: 「60, 만들 수 있어요?」 로봇 둘이 먼저 따 가고, 꼭대기 금별 하나로 뒤집어요. 때(초)는 목소리 길이에서 나와요
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/star2.json`)).d; } catch { return [2.6, 3.0, 2.4, 2.6, 3.6, 2.2]; } })();
const L = [D[0] + 3.6, D[1] + 0.5, D[2] + 2.3, D[3] + 0.4, D[4] + 0.5, D[5] + 1.0], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3))); const [, a, b, c, d, e, end] = T;
// 때: 주사위가 굴러요 0.25 → 멈춤 약 1.9 · 로봇1 a+0.45 · 로봇2 a+1.7 · 내가 찜 c+0.5 · 별이 날아와요 fly
const P = { bot1: a + 0.45, bot2: a + 1.75, mark: c + 0.45, take: e + 0.15, fly: e + 1.15 }; Object.assign(exports, { T, P, key: { T, ...P } });
const H = !!process.env.WIDE, top = [0, 8.5, -3.2], tv = [
  [0, [0.5, 8.9, 2.6], top, 50], [0.9, [0.3, 7.6, 5.2], [0, 7.6, -3], 50, 'lin'], [1.75, [0, 0.4, 20.2], [0, 2.3, 3], 56, ''], [a - 0.05, [0, 0.8, 21.4], [0, 2.7, 2], 56, 'lin'],
  [a, [-3.6, 2.6, 11.0], [-2.7, 5.5, -1.4], 54, 'cut'], [a + 1.3, [-3.4, 2.7, 10.3], [-2.7, 5.4, -1.4], 54, 'lin'], [a + 1.7, [3.4, 2.6, 12.2], [1.5, 5.6, -1.4], 56, ''], [b - 0.05, [3.2, 2.7, 11.6], [1.5, 5.5, -1.4], 56, 'lin'],
  [b, [0, 2.6, 11.5], [0, 5.4, 0], 56, 'cut'], [b + 1.3, [0, 7.0, 6.4], top, 50, ''], [c - 0.05, [0.4, 7.5, 4.6], top, 46, 'lin'],
  [c, [-1.0, 7.9, 3.0], top, 50, 'cut'], [d - 0.05, [-0.7, 8.1, 4.0], top, 50, 'lin'],
  [d, [0, 0.2, 21.0], [0, 2.5, 3], 54, 'cut'], [e - 0.05, [0, 0.2, 19.8], [0, 2.4, 3], 54, 'lin'],
  [e, [0, 7.2, 5.6], top, 50, 'cut'], [e + 0.3, [0, 7.0, 6.0], top, 50, 'lin'], [e + 1.2, [0, 3.6, 16.0], [0, 4.4, -2], 54, ''], [end + 3, [0, 3.2, 20], [0, 3.6, 0], 56, 'lin'],
];
// 가로: 주사위가 탑 오른쪽에 있어요. 왼쪽 3분의 1은 제목 자리로 비워요
const all = [[-1.3, 5.0, 22.8], [-1.3, 5.2, 0]], tl = [-2.6, 8.4, -3.2], wd = [
  [0, [-2.4, 8.8, 5.6], tl, 42], [0.9, [-2.4, 7.8, 8.2], [-2.4, 7.4, -3], 42, 'lin'], [1.75, ...all, 44, ''], [a - 0.05, [-1.3, 5.2, 23.6], [-1.3, 5.2, 0], 44, 'lin'],
  [a, [-5.6, 4.6, 11.6], [-4.4, 4.9, -1.4], 46, 'cut'], [a + 1.3, [-5.4, 4.6, 10.9], [-4.4, 4.9, -1.4], 46, 'lin'], [a + 1.7, [-0.6, 4.6, 14.6], [-0.2, 5.0, -1.4], 46, ''], [b - 0.05, [-0.6, 4.6, 14.0], [-0.2, 5.0, -1.4], 46, 'lin'],
  [b, [-1.6, 4.0, 15.5], [-1.6, 5.4, 0], 46, 'cut'], [b + 1.3, [-2.4, 7.4, 8.6], [-2.4, 8.0, -3.2], 42, ''], [c - 0.05, [-2.4, 7.7, 6.6], tl, 42, 'lin'],
  [c, [-3.0, 8.0, 5.4], tl, 42, 'cut'], [d - 0.05, [-2.9, 8.2, 6.2], tl, 42, 'lin'], [d, ...all, 44, 'cut'], [e - 0.05, [-1.3, 5.0, 21.9], [-1.3, 5.2, 0], 44, 'lin'],
  [e, [-2.2, 7.4, 7.4], [-2.2, 8.0, -3.2], 42, 'cut'], [e + 0.3, [-2.2, 7.3, 7.8], [-2.2, 8.0, -3.2], 42, 'lin'], [e + 1.2, [-1.8, 4.2, 20], [-1.8, 4.8, -2], 44, ''], [end + 3, [-1.6, 4.4, 24], [-1.6, 4.8, 0], 44, 'lin'],
], cam = H ? wd : tv, small = process.env.DRAFT ? 0.5 : 1;
Object.assign(exports, { name: H ? 'star2h' : 'star2', url: 'games/star-sum/?test', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#stage', view: '__g.view', hide: '#bar,#tags,#seats,#say,#dice,#skip,#proof,#start,#end,dialog', ready: () => !!window.__g?.view && document.fonts.status === 'loaded',
  run: async (A) => {
    await A.ev(() => { for (const [k, v] of [['mode', 'robot'], ['num', '3'], ['ops', 'all'], ['level', 'easy'], ['time', '30']]) document.querySelector(`#${k} [data-v="${v}"]`).click(); document.getElementById('go').click(); const { g, view } = __g; view.clear(); g.sky = [[7, 12, 3, 16], [18, 20, 24], [36, 42], [60]]; view.sync(g.sky);
      const put = (i, L) => L.forEach((pt) => g.got[i].push({ n: 1, pt, ok: true })); put(0, [1, 2]); put(1, [2, 1, 1]); put(2, [1, 2, 1]); }); await A.warm(2.2);   // 여기까지: 나 3점, 로봇은 4점씩
    await A.to(0.25); await A.ev(() => { __v.q = [1.5 / 8, 7.5 / 10, 9.5 / 12]; document.getElementById('dice').click(); __v.q = null; __v.loopq = [0, 0.1]; });   // 2, 8, 10 · 로봇이 찾는 때 38초, 41.7초
    const pickAt = (n) => A.ev((n) => { const c = __g.claims, l = __g.can.filter((x) => !c.some((y) => y.r === x.r && y.c === x.c)).sort((p, q) => q.r - p.r), i = l.findIndex((x) => x.n === n); __v.loopq = [0.5, (i + 0.5) / l.length]; return l.map((x) => x.n).join(); }, n);
    await A.to(P.bot1); console.log(await pickAt(20)); await A.ev(() => { __g.spent = 38001; }); await A.to(P.bot2); await pickAt(18); await A.ev(() => { __g.spent = 41701; });
    await A.to(P.mark); await A.ev(() => document.querySelector('.star[data-at="3,0"]').click());
    await A.to(P.take); await A.ev(() => __g.view.take(3, 0, 0, true)); await A.to(P.fly + 9); console.log(JSON.stringify(await A.ev(() => ({ c: __g.claims.map((x) => [x.who, x.n]), ph: __g.phase }))));
  } });
