// 꼬마 그림책 작가: 생쥐가 호랑이를 만나면? 숨기 → 블록 하나만 커지기로 → 결말이 뒤집혀요. 무대는 book/stage.js, APP 은 저장소와 글꼴을 이은 폴더
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/book2.json`)).d; } catch { return [2.6, 1.8, 2.8, 3.0, 2.8, 2.8]; } })();
const L = [D[0] + 0.5, Math.max(2.9, D[1] + 0.7), Math.max(3.0, D[2] + 0.6), D[3] + 2.3, Math.max(3.6, D[4] + 0.6), D[5] + 1.3], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3)));
const [, a, b, c, d, e, end] = T, P = { go: a - 1.3, swap: b + D[2] * 0.45, go2: d - 1.3 }, H = !!process.env.WIDE, x = H ? -2.6 : 0, small = process.env.DRAFT ? 0.5 : 1;   // 호랑이는 세 걸음(1.2초) 뒤에 생쥐를 만나요
const cam = H ? [
  [0, [-4.2, 1.9, 6.4], [-0.9, 1.5, 0], 44], [a - 0.05, [-3.4, 2.5, 7.8], [-1.0, 1.8, 0], 44, 'lin'], [a, [x, 3.0, 10.4], [x, 2.0, 0], 44, 'cut'], [b - 0.05, [x + 0.6, 2.8, 9.6], [x, 2.0, 0], 44, 'lin'],
  [b, [-1.2, 3.0, 11.4], [-0.9, 0.9, 4], 44, 'cut'], [c - 0.05, [-0.4, 2.6, 10.8], [-0.8, 0.9, 4], 44, 'lin'], [c, [x - 1, 4.4, 13.4], [x, 1.7, 0.6], 44, 'cut'], [d - 0.05, [x + 0.5, 3.9, 12.6], [x, 1.7, 0.6], 44, 'lin'],
  [d, [x + 0.4, 1.7, 9.4], [x, 2.2, 0], 48, 'cut'], [e - 0.05, [x, 1.3, 10.6], [x, 2.4, 0], 48, 'out'], [e, [x, 3.4, 11.4], [x, 2.2, 0], 44, 'cut'], [end + 3, [x, 5.2, 15.0], [x, 2.2, 0], 44, 'out'],
] : [
  [0, [-2.4, 2.2, 9.6], [0.7, 2.2, 0], 56], [a - 0.05, [-1.6, 2.6, 9.0], [0.3, 2.2, 0], 56, 'lin'], [a, [0, 3.2, 12.6], [0.2, 2.7, 0], 52, 'cut'], [b - 0.05, [0.6, 3.0, 11.6], [0.3, 2.7, 0], 52, 'lin'],
  [b, [0.6, 3.6, 14.8], [0.1, 1.8, 4], 50, 'cut'], [c - 0.05, [0, 3.2, 14.2], [0.1, 1.7, 4], 50, 'lin'], [c, [-0.6, 5.0, 16.0], [0.1, 2.2, 0.6], 54, 'cut'], [d - 0.05, [0.4, 4.6, 15.2], [0.1, 2.2, 0.6], 54, 'lin'],
  [d, [0.4, 1.8, 10.2], [0, 2.6, 0], 56, 'cut'], [e - 0.05, [0, 1.4, 12.0], [0, 2.9, 0], 56, 'out'], [e, [0, 3.6, 13.0], [0.3, 2.8, 0], 54, 'cut'], [end + 3, [0, 5.6, 17.0], [0.2, 2.8, 0], 54, 'out'],
];
module.exports = { T, P, key: { T, ...P }, name: H ? 'book2h' : 'book2', url: 'repo/promo/edit/board/cine/book/', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#c', view: '__bk', hide: '.none', ready: () => !!window.__bk?.ready && document.fonts.status === 'loaded',
  async run(A) { await A.warm(0.5); await A.to(P.go); await A.ev(() => __bk.play()); await A.to(b); await A.ev(() => { __bk.set('hide'); __bk.row(true); }); await A.to(P.swap); await A.ev(() => __bk.swap()); await A.to(c); await A.ev(() => __bk.set('big')); await A.to(P.go2); await A.ev(() => __bk.play()); await A.to(d); await A.ev(() => __bk.row(false)); await A.to(e); await A.ev(() => __bk.party()); await A.to(end + 1); } };
