import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'savanna', art: '<path d="M4 56H60M20 56V34L10 22M20 34L30 22M4 22Q6 11 20 11Q34 11 36 22ZM40 56V44H54V56M54 44L58 36V32H53M40 44L37 49"/>',
  name: '세렝게티', where: '탄자니아', star: 2, learn: '복제, 무작위 수', lead: '동물들이 줄지어 떠나는 대이동을 만들어요.', finish: '세렝게티 대이동을 완성했어요!', tap: '초원', init: { x: 0, z: 0, r: false }, gauge: ['자리', 'x', '칸'], gaugeOff: 's3',
  types: {
    copy: { label: '누 복제하기', kind: 'build', icon: 'copy', act: (c) => { const it = { x: c.x, z: c.z, r: c.r }; c.r = false; return it; } },
    go: { label: '앞으로 □칸 가기', kind: 'move', icon: 'go', opts: [1, 2, 3, 4], def: 2, act: (c, v) => { c.x += v; } },
    rand: { label: '무작위 자리로 가기', kind: 'move', icon: 'dice', act: (c) => { c.x = Math.round(Math.random() * 180) / 10; c.z = Math.round(Math.random() * 160 - 80) / 10; c.r = true; } },
  },
  stages: [
    { id: 's1', name: '누 세 마리', learn: '복제', title: '누 3마리를 불러요', say: '「누」는 소처럼 생긴 동물이에요. 복제하고 3칸 가고! 노란 동그라미마다 한 마리씩 놓아요.', tip: '복제는 똑같은 것을 하나 더 만드는 거예요.', think: '두 마리가 있어요. 앞으로 가서 한 마리 더 복제하려면?', what: '누', unit: '마리', bad: '자리가 달라요. 3칸마다 한 마리예요.',
      palette: ['copy', 'go'], start: [['copy'], ['go', 3], ['copy']], answer: [['copy'], ['go', 3], ['copy'], ['go', 3], ['copy']], done: '누 가족이 모였어요!', fact: '누는 새끼가 태어난 지 몇 분 만에 일어서서 달려요. 그래야 무리를 따라갈 수 있어요.' },
    { id: 's2', name: '줄지어 가기', learn: '복제와 반복', title: '누 10마리가 줄지어 가요', say: '2칸마다 한 마리씩 10마리예요. 반복하는 수를 바꿔 주세요.', tip: '「3번 반복하기」의 흰 숫자를 눌러요.', think: '한 번 반복할 때 한 마리가 생겨요. 10마리면 몇 번일까요?', what: '누', unit: '마리', bad: '줄이 설계도와 달라요. 2칸마다 한 마리, 모두 10마리예요.',
      palette: ['copy', 'go', R], start: [[R, 3, [['copy'], ['go', 2]]]], answer: [[R, 10, [['copy'], ['go', 2]]]], done: '긴 줄이 됐어요!', fact: '해마다 100만 마리가 넘는 누가 풀과 물을 찾아 먼 길을 떠나요.' },
    { id: 's3', name: '흩어진 무리', learn: '무작위 수', title: '무리를 초원에 흩어 놓아요', say: '진짜 무리는 줄을 맞추지 않아요. 12마리를 무작위 자리에 놓아 주세요. 지금은 한곳에 겹쳐 있어요!', tip: '무작위는 주사위처럼 할 때마다 달라요.', think: '복제하기 전에 자리를 옮겨야 해요. 어디로 갈지 모르는 블록은 무엇일까요?', what: '누', unit: '마리', free: true,
      check(L) { if (!L.length) return { why: '아직 누가 없어요. 「누 복제하기」를 넣어 봐요.' }; if (L.some((x) => !x.r)) return { why: '누가 겹치거나 줄을 섰어요. 복제하기 바로 앞에 「무작위 자리로 가기」를 넣어 봐요.' }; return L.length < 12 ? { why: `누가 ${L.length}마리예요. ${12 - L.length}마리 더 필요해요.` } : { ok: true }; },
      palette: ['copy', 'rand', 'go', R], start: [[R, 12, [['copy']]]], answer: [[R, 12, [['rand'], ['copy']]]], done: '진짜 초원 같아요!', fact: '얼룩말도 누와 함께 떠나요. 얼룩말은 긴 풀을, 누는 짧은 풀을 먹어서 다투지 않아요.' },
  ],
  tint: ['누', '나무'], num: { label: '동물은 □마리', icon: 'copy', opts: [10, 20, 30, 40], story: (n) => `동물 ${n}마리` },
  mine: { name: '나만의 초원', title: '나만의 초원으로 바꿔요', say: '장소와 색을 골라요. 동물이 몇 마리인지도 정해요. 친구와 다른 초원을 만들어요!', fact: '「세렝게티」는 마사이 말로 「끝없는 평원」이라는 뜻이에요.' },
  fact: '세렝게티 국립공원은 1981년에 유네스코 세계유산이 됐어요.',
});
