// 뮤직 플레이 팩토리: 소리 틀린 곳 찾기. 정답 노래 → 내 노래(3층 망고가 4박) → 몇 층? → 망고를 줄여 딱 맞기. 무대는 music/stage.js, APP 은 저장소와 글꼴을 이은 폴더
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/mfact2.json`)).d; } catch { return [2.6, 1.6, 2.2, 2.8, 2.0, 2.2]; } })();
const B = 60 / 110, GOOD = 6 * B, MINE = 9 * B, L = [D[0] + 0.3 + GOOD + 0.5, D[1] + 0.3 + MINE + 0.5, D[2] + 2.4, D[3] + 0.8, D[4] + 0.4 + GOOD + 0.3, D[5] + 1.8], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3)));
const [, a, b, c, d, e, end] = T, P = { s1: D[0] + 0.3, s2: a + D[1] + 0.3, op: c + 0.15, sh: d + 0.5, s3: d + D[4] + 0.4 }, H = !!process.env.WIDE, x = H ? -3.3 : 0, small = process.env.DRAFT ? 0.5 : 1;
const cam = H ? [
  [0, [-5.0, 2.2, 9.2], [-4.6, 1.4, 1], 42], [1.4, [-4.0, 3.4, 12.5], [-3.6, 2.8, 0], 44, 'lin'], [P.s1, [x, 5.0, 16.4], [x, 3.3, 0], 42, ''], [a - 0.05, [x + 0.8, 4.6, 15.4], [x, 3.3, 0], 42, 'lin'],
  [a, [x - 1.5, 4.4, 15.4], [x, 3.4, 0], 42, 'cut'], [b - 0.05, [x + 1, 5.0, 15.0], [x, 3.4, 0], 42, 'lin'], [b, [x * 0.7, 4.4, 11.5], [x * 0.7, 3.9, 0], 42, 'cut'], [c - 0.05, [x * 0.7, 4.3, 10.8], [x * 0.7, 3.9, 0], 42, 'lin'],
  [c, [x * 0.45 + 0.6, 4.8, 8.2], [x * 0.45, 4.35, 0], 42, 'cut'], [d - 0.05, [x * 0.45 + 0.2, 4.7, 7.4], [x * 0.45, 4.35, 0], 42, 'lin'], [d, [x * 0.5, 4.8, 9.6], [x * 0.5, 4.2, 0], 42, 'cut'], [P.s3, [x, 5.0, 16.0], [x, 3.3, 0], 42, ''], [e - 0.05, [x + 0.6, 4.8, 15.2], [x, 3.3, 0], 42, 'lin'],
  [e, [x + 1, 3.0, 13.2], [x, 3.0, 0], 44, 'cut'], [end + 3, [x, 5.6, 17.4], [x, 3.4, 0], 42, 'out'],
] : [
  [0, [-1.9, 2.0, 9.4], [-1.7, 1.9, 1], 46], [1.4, [-1.0, 3.2, 12.4], [-0.8, 3.0, 0], 50, 'lin'], [P.s1, [0, 5.4, 15.2], [0, 3.7, 0], 54, ''], [a - 0.05, [0.9, 5.0, 14.4], [0, 3.7, 0], 54, 'lin'],
  [a, [-1.5, 4.8, 14.4], [0, 3.8, 0], 54, 'cut'], [b - 0.05, [1.2, 5.4, 14.2], [0, 3.8, 0], 54, 'lin'], [b, [0, 4.8, 12.0], [0, 4.1, 0], 54, 'cut'], [c - 0.05, [0, 4.6, 11.2], [0, 4.1, 0], 54, 'lin'],
  [c, [0.9, 5.0, 8.0], [0, 4.5, 0], 54, 'cut'], [d - 0.05, [0.3, 4.9, 7.0], [0, 4.5, 0], 54, 'lin'], [d, [0, 5.0, 8.8], [0, 4.4, 0], 54, 'cut'], [P.s3, [0, 5.2, 15.0], [0, 3.7, 0], 54, ''], [e - 0.05, [0.6, 5.0, 14.2], [0, 3.7, 0], 54, 'lin'],
  [e, [1.0, 3.2, 12.4], [0, 3.5, 0], 54, 'cut'], [end + 3, [0, 6.0, 16.6], [0, 3.8, 0], 54, 'out'],
];
module.exports = { T, P, key: { T, ...P, B }, name: H ? 'mfact2h' : 'mfact2', url: 'repo/promo/edit/board/cine/music/', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#c', view: '__mf', hide: '.none', ready: () => !!window.__mf?.ready && document.fonts.status === 'loaded',
  async run(A) {
    await A.warm(0.5); await A.to(P.s1); await A.ev(() => __mf.play('good')); await A.to(a); await A.ev(() => __mf.set(2, 4)); await A.to(P.s2); await A.ev(() => __mf.play('mine')); await A.to(P.op); await A.ev(() => __mf.open(2)); await A.to(d); await A.ev(() => { [0, 1, 3].forEach((i, k) => __mf.open(i, 0.1 + k * 0.1)); }); await A.to(P.sh); await A.ev(() => __mf.size(2, 2)); await A.to(P.s3); await A.ev(() => __mf.play('good')); await A.to(e); await A.ev(() => __mf.party()); await A.to(end + 1);
  } };
