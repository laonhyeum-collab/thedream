// 배움섬(눈사람 만들기): 언제 손을 뗄까? 한 번은 딱, 한 번은 너무 커서 깎이고, 마지막은 보는 사람이 맞혀요. 무대는 snowman/stage.js
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/snow2.json`)).d; } catch { return [3.0, 1.8, 3.2, 3.6, 2.4, 2.8]; } })();
const L = [Math.max(3.4, D[0] + 0.5), Math.max(1.9, D[1] + 0.4), Math.max(3.9, D[2] + 0.6), D[3] + 2.3, Math.max(3.6, D[4] + 0.8), D[5] + 1.2], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3)));
const [, a, b, c, d, e, end] = T, P = { cut: b + 1.7, got: d, stack: d + 0.9 }, H = !!process.env.WIDE, x = H ? -2.7 : 0, small = process.env.DRAFT ? 0.5 : 1;
const cam = H ? [
  [0, [x - 0.6, 2.4, 9.4], [x, 1.9, 0], 42], [a - 0.05, [x + 0.3, 2.2, 8.2], [x + 0.2, 1.8, 0], 42, 'lin'], [a, [x + 0.5, 1.6, 7.4], [x + 0.2, 1.9, 0], 44, 'cut'], [b - 0.05, [x + 0.2, 1.5, 6.8], [x + 0.2, 1.9, 0], 44, 'out'],
  [b, [x - 1, 2.6, 9.6], [x, 1.7, 0], 42, 'cut'], [c - 0.05, [x + 0.3, 2.2, 7.8], [x + 0.2, 1.6, 0], 42, 'lin'], [c, [x - 0.5, 2.0, 7.8], [x + 0.1, 1.4, 0], 42, 'cut'], [d, [x + 0.5, 1.5, 5.6], [x + 0.6, 1.15, 0], 42, 'lin'], [P.stack, [x + 0.6, 1.5, 5.9], [x + 0.6, 1.3, 0], 42, 'out'],
  [P.stack, [x - 0.4, 2.0, 12.6], [x, 3.3, 0], 46, 'cut'], [e - 0.05, [x + 0.4, 2.8, 11.6], [x, 3.4, 0], 46, 'lin'], [e, [x, 3.2, 12.6], [x, 3.1, 0], 46, 'cut'], [end + 3, [x, 5.6, 17.5], [x, 2.8, -1], 46, 'out'],
] : [
  [0, [-0.6, 2.8, 11.2], [0, 2.7, 0], 56], [a - 0.05, [0.3, 2.5, 9.8], [0, 2.6, 0], 56, 'lin'], [a, [0.4, 1.8, 8.8], [0, 2.6, 0], 56, 'cut'], [b - 0.05, [0, 1.7, 8.2], [0, 2.6, 0], 56, 'out'],
  [b, [-0.8, 2.9, 11.4], [0, 2.5, 0], 56, 'cut'], [c - 0.05, [0.3, 2.4, 9.4], [0, 2.3, 0], 56, 'lin'], [c, [-0.5, 2.4, 9.4], [-0.3, 2.2, 0], 54, 'cut'], [d, [0.2, 1.8, 7.4], [-0.1, 1.7, 0], 54, 'lin'], [P.stack, [0.1, 1.8, 7.8], [-0.1, 1.8, 0], 54, 'out'],
  [P.stack, [-0.5, 2.0, 12.8], [0, 3.5, 0], 56, 'cut'], [e - 0.05, [0.4, 2.8, 11.6], [0, 3.5, 0], 56, 'lin'], [e, [0, 3.4, 13.4], [0, 3.3, 0], 56, 'cut'], [end + 3, [0, 6.4, 20], [0, 3.0, -1], 56, 'out'],
];
module.exports = { T, P, key: { T, ...P }, name: H ? 'snow2h' : 'snow2', url: 'repo/promo/edit/board/cine/snowman/', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#c', view: '__sn', hide: '.none', ready: () => !!window.__sn?.ready,
  async run(A) { await A.warm(0.3); await A.ev((s) => __sn.roll(0, s, 1.0), a); await A.to(a); await A.ev(() => __sn.let()); await A.to(b); await A.ev((s) => { __sn.mood('smile'); __sn.roll(1, s, 1.5); }, P.cut - b); await A.to(P.cut); await A.ev(() => __sn.let()); await A.to(c); await A.ev((s) => { __sn.mood('smile'); __sn.roll(2, s, 1.0, 2); }, d - c); await A.to(d); await A.ev(() => __sn.let()); await A.to(P.stack); await A.ev(() => { __sn.mood('cheer'); __sn.stack(); }); await A.to(e); await A.ev(() => { __sn.show(); __sn.party(); }); await A.to(end + 1); console.log(JSON.stringify(await A.ev(() => __sn.log))); } };
