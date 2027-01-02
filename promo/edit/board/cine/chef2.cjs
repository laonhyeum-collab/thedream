// 냉장고 셰프: 식빵 없이 햄치즈 토스트? 빈자리 → 냉장고 열기 → 무엇을 대신 쓸까 → 모닝빵! → 차례대로 쌓기. 무대는 chef/stage.js, APP 은 저장소와 글꼴을 이은 폴더
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/chef2.json`)).d; } catch { return [2.6, 2.4, 2.2, 2.8, 2.4, 2.2]; } })();
const L = [D[0] + 0.3, Math.max(3.4, D[1] + 0.5), D[2] + 2.4, D[3] + 0.9, Math.max(4.2, D[4] + 0.6), D[5] + 1.8], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3)));
const [, a, b, c, d, e, end] = T, lay = [0.1, 0.65, 1.2, 1.75, 2.3, 3.0], P = { o: a + 0.1, fly: a + 0.95, hop: c + 0.15, flip: c + 1.15, lay }, H = !!process.env.WIDE, x = H ? -2.7 : 0, small = process.env.DRAFT ? 0.5 : 1;
const cam = H ? [
  [0, [-1.9, 2.8, 10.4], [-2.5, 2.1, 1.6], 44], [a - 0.05, [-3.4, 3.2, 11.2], [-2.7, 2.2, 1.4], 44, 'lin'], [a, [x, 4.2, 9.6], [x, 2.9, -2], 44, 'cut'], [a + 1.1, [x, 4.0, 8.2], [x, 2.9, -2], 44, ''], [b - 0.05, [x, 6.2, 12.6], [x, 1.5, 1.6], 44, ''],
  [b, [-1.3, 5.6, 13.4], [-0.9, 2.7, 1], 46, 'cut'], [c - 0.05, [-0.7, 5.3, 12.6], [-0.8, 2.7, 1], 46, 'lin'], [c, [-1.4, 4.6, 11.4], [-0.9, 2.6, 1.4], 46, 'cut'], [d - 0.05, [-0.7, 4.8, 12.0], [-0.8, 2.7, 1.2], 46, 'out'],
  [d, [-2.4, 3.6, 7.6], [-1.3, 1.3, 2.75], 42, 'cut'], [e - 0.05, [0.2, 2.9, 7.4], [-1.3, 1.3, 2.75], 42, 'lin'], [e, [x * 0.55, 2.4, 9.4], [x * 0.55, 1.7, 1.5], 44, 'cut'], [end + 3, [x * 0.8, 4.4, 12.6], [x * 0.8, 2.3, 0.5], 44, 'out'],
] : [
  [0, [0.8, 2.8, 11.0], [0, 2.2, 2], 54], [a - 0.05, [-0.9, 3.4, 12.0], [0, 2.5, 1.6], 54, 'lin'], [a, [0.3, 4.2, 9.6], [0, 3.5, -2], 56, 'cut'], [a + 1.1, [0, 4.0, 7.6], [0, 3.5, -2], 56, ''], [b - 0.05, [0, 7.2, 13.2], [0, 2.3, 1.2], 54, ''],
  [b, [-0.7, 6.0, 13.4], [0, 3.4, 0.6], 54, 'cut'], [c - 0.05, [0.5, 5.6, 12.6], [0, 3.3, 0.6], 54, 'lin'], [c, [-0.6, 5.2, 12.6], [0, 3.2, 1.2], 54, 'cut'], [d - 0.05, [0, 5.0, 12.2], [0, 3.6, 0.6], 54, 'out'],
  [d, [-1.3, 3.9, 8.6], [0, 1.9, 2.75], 50, 'cut'], [e - 0.05, [1.3, 3.0, 8.2], [0, 1.8, 2.75], 50, 'lin'], [e, [0, 2.2, 9.6], [0, 2.1, 1.5], 54, 'cut'], [end + 3, [0, 4.8, 13.6], [0, 2.9, 0.5], 54, 'out'],
];
module.exports = { T, P, key: { T, ...P }, name: H ? 'chef2h' : 'chef2', url: 'repo/promo/edit/board/cine/chef/', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#c', view: '__ch', hide: '.none', ready: () => !!window.__ch?.ready && document.fonts.status === 'loaded',
  async run(A) { await A.warm(0.5); await A.to(a); await A.ev(() => __ch.ghost(false)); await A.to(P.o); await A.ev(() => __ch.open()); await A.to(P.fly); await A.ev(() => __ch.out(0.28)); await A.to(b); await A.ev(() => { __ch.ghost(true); __ch.card(); }); await A.to(P.hop); await A.ev(() => __ch.pick()); await A.to(P.flip); await A.ev(() => { __ch.flip(); __ch.mood('cheer'); }); await A.to(d); await A.ev((l) => { __ch.mood('smile'); __ch.cardOff(); __ch.build(l); }, lay); await A.to(e); await A.ev(() => __ch.party()); await A.to(end + 1); } };
