// 연습 마당 「연못 꽃 배달」: 연못 가운데에서 몸을 돌려 연잎마다 꽃을 던져요. 각도를 배우는 날에 써요.
import { b } from '../core.js';
import { TYPES, count } from '../core.js';
import { play, simulate } from '../vm.js';
import { land } from '../kit.js';

Object.assign(TYPES, {
  p_put: { label: '꽃 던지기', kind: 'build', icon: 'flower', short: 'put', act: (c) => ({ a: c.a % 360 }) },
  p_turn: { label: '□도 돌기', kind: 'move', icon: 'turn', opts: [30, 45, 60, 90, 120, 180], def: 90, short: 'turn', act: (c, v) => { c.a += v; } },
});
const R = 'repeat', P = () => b('p_put'), T = (v) => b('p_turn', v);
const S = [
  { learn: '돌기', title: '개구리 네 마리에게 꽃을 줘요', say: '한 바퀴는 360도예요. 꽃을 던지고 90도 돌면 다음 연잎이 보여요.', tip: '「배달해 보기」를 눌러 보고, 숫자 하나를 바꿔요.', think: '개구리는 네 마리인데 몇 번 던졌나요?', start: [b(R, 3, [P(), T(90)])], answer: [b(R, 4, [P(), T(90)])], fact: '90도를 네 번 돌면 90, 180, 270, 360! 딱 한 바퀴예요.' },
  { learn: '각도 바꾸기', title: '개구리가 여덟 마리로 늘었어요', say: '연잎 사이가 좁아졌어요. 90도씩 돌면 건너뛰어요.', tip: '도는 각도를 바꿔요.', think: '90도의 절반은 몇 도일까요?', start: [b(R, 8, [P(), T(90)])], answer: [b(R, 8, [P(), T(45)])], fact: '개구리가 많아지면 도는 각도는 작아져요.' },
  { learn: '각도 나누기', title: '이번에는 혼자 배달해요', say: '개구리 여섯 마리가 똑같은 사이로 앉아 있어요. 몇 도씩 돌아야 할까요?', tip: '360을 개구리 수로 나눠요.', think: '360÷6은 얼마일까요?', start: [], answer: [b(R, 6, [P(), T(60)])], fact: '360÷개수 = 도는 각도! 이 비밀을 오늘 작품에서 또 써요.' },
];
const conf = { toy: true, real: { sunDir: [-0.55, 0.3, -0.78], cloud: 0.5, glow: '#FFB35E', lit: '#FFF3DC', dim: '#B9A08C', sunC: '#FFDDAA', sun: 4.6, env: 0.9, hemi: 0.35, near: 45, far: 170, expo: 1.08, skin: [null, null] }, sun: [-30, 32, 24], sky: ['#7FB2B4', '#FFE6BE'], paint: ['#7DB04A', '#F6B7B0'], count: 0, kid: 1.25, spot: [9, 9, 1, 0, 10], show: { az: 0.15, el: 0.55, d: 30, y: 0.5, wide: 11 }, focus: [0, 1, 2].map(() => ({ az: 0.12, el: 0.55, d: 30, y: 0.5, wide: 11 })) };
function scene(K) {
  const { add, Sp, Cy, THREE, group } = K, D = 6.6, at = (a) => { const t = a * Math.PI / 180; return [Math.sin(t) * D, Math.cos(t) * D]; };
  const frog = (sad) => { const g = group(), c = '#7DB04A'; add(g, Sp(0.6), c, 0, 0.45, 0, { s: [1.1, 0.8, 1] }); add(g, Sp(0.46), '#E9EFB5', 0, 0.34, 0.22, { s: [1, 0.7, 0.9] }); for (const s of [-1, 1]) { add(g, Sp(0.24), c, s * 0.33, 0.93, 0.16); add(g, Sp(0.17), '#FFFFFF', s * 0.33, 0.97, 0.3); add(g, Sp(0.09), '#33211A', s * 0.33, 0.98, 0.45); add(g, Sp(0.09), '#F08F80', s * 0.45, 0.58, 0.48); } add(g, K.To(0.18, 0.03, 14, Math.PI), '#5B3A22', 0, 0.6, 0.57, { r: [0.2, 0, Math.PI] }); return g; };
  const flower = () => { const g = group(); for (let i = 0; i < 6; i++) add(g, Sp(0.34, 10), '#F08FA0', Math.cos(i * 1.047) * 0.42, 0, Math.sin(i * 1.047) * 0.42, { s: [1, 0.5, 1] }); add(g, Sp(0.3, 10), '#F6D65A', 0, 0.12, 0); return g; };
  return {
    make: () => null, ghost: () => null, full: () => null, kid: (c) => [0, 0.55, 0, c.a * Math.PI / 180],
    base(g, v, m) { add(g, Cy(1.9, 2.3, 0.9, 26), K.Real.pbr('#B7A992', 'rock', { s: 2.4, wear: 0.5 }), 0, 0.05, 0); for (const it of m.goal) { const [x, z] = at(it.a); add(g, Cy(1.5, 1.5, 0.12, 24), '#6C9A48', x, 0.12, z); const f = frog(); f.position.set(x, 0.15, z); f.rotation.y = Math.atan2(-x, -z); g.add(f); } },
    act(it, c, bad) { const [x, z] = at(it.a), g = flower(); K.now.add(g); return K.anim(0.55, (k) => { g.position.set(x * k, 2.4 + Math.sin(k * Math.PI) * 2 - k * (bad ? 2.3 : 0.7), z * k); g.rotation.y = k * 5; if (k >= 1) { K.E.onHit?.(); if (bad) { g.visible = false; K.E.spark(x, 0.3, z, 26, 4, '#E4FFF0', 0.8, 9); } else K.E.spark(x, 2, z, 14, 2, '#F6B7B0', 0.8, 1); } K.dirty(); }); },
    home(g) {
      const L = K.Real, S2 = K.Toy.scatter, rad = (x, z) => Math.hypot(x, z) + Math.sin(Math.atan2(z, x) * 5) * 0.35, H = (x, z) => { const r = rad(x, z), up = Math.max(0, Math.min(1, (r - 10) / 1.3)); return -1 + up * 1.35 + Math.min(1, Math.max(0, (r - 11.5) / 10)) * (L.noise('fbm', x * 0.045, z * 0.045) - 0.35) * 2.6 + Math.max(0, (-z - 26) / 30) * 9; };
      g.add(L.ground(220, 170, 190, 150, H, (x, y, z) => { const r = rad(x, z); return [r < 10.9 ? 1 : Math.max(0, 1 - (r - 10.9) / 1.2) * 0.7, 0]; }, { cz: -28 })); const w = L.water(24, 24); w.position.y = 0.02; g.add(w);
      const ring = (n, r, d) => Array.from({ length: n }, (_, i) => { const a = i * 6.283 / n + Math.sin(i * 7) * 0.05, q = r + Math.sin(i * 3.3) * d; return [Math.sin(a) * q, Math.cos(a) * q, 0.4 + (i * 7 % 5) * 0.13]; }); L.rocks(g, ring(46, 10.7, 0.35), { hAt: () => 0.05 });
      const land = (x, z) => rad(x, z) > 12, back = (x, z) => rad(x, z) > 15 && z < 6; L.trees(g, S2(80, 120, 60, 3, back, 0, -28), { hAt: H, s: 0.95 }); L.bushes(g, S2(26, 60, 40, 2.6, (x, z) => rad(x, z) > 13.5 && z < 8, 0, -8), { hAt: H, s: 1.05 }); L.tufts(g, S2(900, 56, 46, 0.45, land, 0, -4), { hAt: H, s: 0.8 }); L.flowers(g, S2(170, 46, 40, 0.7, land, 0, -2), { hAt: H });
      const reed = ring(60, 10.1, 0.3).filter(([, z], i) => z < 5 && i % 9 < 5); K.many(g, Cy(0.04, 0.06, 2, 6), '#7E9148', reed, ([x, z], i) => { K.dm.position.set(x, 0.9 + (i % 3) * 0.15, z); K.dm.rotation.z = Math.sin(i) * 0.14; }); K.many(g, Cy(0.13, 0.13, 0.6, 8), '#8A5A34', reed, ([x, z], i) => { K.dm.position.set(x - Math.sin(i) * 0.14, 1.9 + (i % 3) * 0.15, z); K.dm.rotation.z = Math.sin(i) * 0.14; });
      L.mist(g, [[-20, 4, -28, 70, 10, 0.35], [24, 5, -34, 80, 12, 0.4]]);
    },
  };
}
export function warmPond({ go }) {
  const missions = S.map((s, i) => { const m = { ...s, id: `p${i + 1}`, view: i, name: `연습 ${i + 1}`, palette: ['p_put', 'p_turn', R], init: { a: 0 }, blank: true, slow: true, what: '꽃', unit: '송이', par: count(s.answer) + 1, done: ['꽃 배달 성공!', '모두 꽃을 받았어요!', '배달을 모두 마쳤어요!'][i], bad: '꽃이 물에 빠졌어요. 도는 각도가 개구리 자리와 맞지 않아요.', dup: '한 개구리에게 꽃을 두 번 줬어요. 던진 다음에 돌아야 해요.', gauge: ['각도', 'a', '도'] }; m.goal = simulate(m, m.answer).items; m.judge = (o) => play(m, o).res; m.steps = (o) => play(m, o).steps; return m; });
  return { ...land({ id: 'pond', name: '연못', missions, words: { hat: '출발하면', run: '배달해 보기', busy: '배달하는 중…', again: '다시 배달하기', next: '다음 배달 하기', last: go, count: '배달했어요' } }, conf, scene), after: async () => {} };
}
