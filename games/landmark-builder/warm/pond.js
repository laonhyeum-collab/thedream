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
const conf = { sky: ['#CFE0B8', '#FFF4DA'], paint: ['#7DB04A', '#F6B7B0'], count: 0, kid: 1.25, spot: [9, 9, 1, 0, 10], show: { az: 0.15, el: 0.55, d: 30, y: 0.5, wide: 11 }, focus: [0, 1, 2].map(() => ({ az: 0.12, el: 0.55, d: 30, y: 0.5, wide: 11 })) };
function scene(K) {
  const { add, Sp, Cy, THREE, group } = K, D = 6.6, at = (a) => { const t = a * Math.PI / 180; return [Math.sin(t) * D, Math.cos(t) * D]; };
  const frog = (sad) => { const g = group(), c = '#7DB04A'; add(g, Sp(0.6), c, 0, 0.45, 0, { s: [1.1, 0.8, 1] }); add(g, Sp(0.46), '#E9EFB5', 0, 0.34, 0.22, { s: [1, 0.7, 0.9] }); for (const s of [-1, 1]) { add(g, Sp(0.24), c, s * 0.33, 0.93, 0.16); add(g, Sp(0.17), '#FFFFFF', s * 0.33, 0.97, 0.3); add(g, Sp(0.09), '#33211A', s * 0.33, 0.98, 0.45); add(g, Sp(0.09), '#F08F80', s * 0.45, 0.58, 0.48); } add(g, K.To(0.18, 0.03, 14, Math.PI), '#5B3A22', 0, 0.6, 0.57, { r: [0.2, 0, Math.PI] }); return g; };
  const flower = () => { const g = group(); for (let i = 0; i < 6; i++) add(g, Sp(0.34, 10), '#F08FA0', Math.cos(i * 1.047) * 0.42, 0, Math.sin(i * 1.047) * 0.42, { s: [1, 0.5, 1] }); add(g, Sp(0.3, 10), '#F6D65A', 0, 0.12, 0); return g; };
  return {
    make: () => null, ghost: () => null, full: () => null, kid: (c) => [0, 0.55, 0, c.a * Math.PI / 180],
    base(g, v, m) { add(g, Cy(2.1, 2.4, 0.9, 10), K.m('#CDBFA6', { flatShading: true }), 0, 0.05, 0); for (const it of m.goal) { const [x, z] = at(it.a); add(g, Cy(1.5, 1.5, 0.12, 24), '#86B254', x, 0.12, z); const f = frog(); f.position.set(x, 0.15, z); f.rotation.y = Math.atan2(-x, -z); g.add(f); } },
    act(it, c, bad) { const [x, z] = at(it.a), g = flower(); K.now.add(g); return K.anim(0.55, (k) => { g.position.set(x * k, 2.4 + Math.sin(k * Math.PI) * 2 - k * (bad ? 2.3 : 0.7), z * k); g.rotation.y = k * 5; if (k >= 1) { K.E.onHit?.(); if (bad) { g.visible = false; K.E.spark(x, 0.3, z, 26, 4, '#E4FFF0', 0.8, 9); } else K.E.spark(x, 2, z, 14, 2, '#F6B7B0', 0.8, 1); } K.dirty(); }); },
    home(g) { K.disc(g, 200, '#B4C774'); add(g, new THREE.CircleGeometry(10.4, 48), K.mat('#6FC2A4', { roughness: 0.25 }), 0, 0.03, 0, { r: [-Math.PI / 2, 0, 0], cast: false }); K.many(g, K.Ic(0.7), K.mat('#CDBFA6', { flatShading: true }), Array.from({ length: 44 }, (_, i) => i), (i) => { const a = i * 0.1428; K.dm.position.set(Math.sin(a) * 10.6, 0.15, Math.cos(a) * 10.6); K.dm.scale.setScalar(0.7 + (i % 4) * 0.2); K.dm.rotation.set(i, i * 2, 0); }); K.trees(g, K.ring(50, 17, 60), ['#8FA85E', '#A6B86C', '#D59A4F']); K.hills(g, ['#C9C28C', '#B9B87E', '#D3C796']); K.sky(g); },
  };
}
export function warmPond({ go }) {
  const missions = S.map((s, i) => { const m = { ...s, id: `p${i + 1}`, view: i, name: `연습 ${i + 1}`, palette: ['p_put', 'p_turn', R], init: { a: 0 }, blank: true, slow: true, what: '꽃', unit: '송이', par: count(s.answer) + 1, done: ['꽃 배달 성공!', '모두 꽃을 받았어요!', '배달을 모두 마쳤어요!'][i], bad: '꽃이 물에 빠졌어요. 도는 각도가 개구리 자리와 맞지 않아요.', dup: '한 개구리에게 꽃을 두 번 줬어요. 던진 다음에 돌아야 해요.', gauge: ['각도', 'a', '도'] }; m.goal = simulate(m, m.answer).items; m.judge = (o) => play(m, o).res; m.steps = (o) => play(m, o).steps; return m; });
  return { ...land({ id: 'pond', name: '연못', missions, words: { hat: '출발하면', run: '배달해 보기', busy: '배달하는 중…', again: '다시 배달하기', next: '다음 배달 하기', last: go, count: '배달했어요' } }, conf, scene), after: async () => {} };
}
