import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'reef', art: '<path d="M12 20Q24 8 38 20L48 12V28L38 20Q24 32 12 20ZM20 18V19M16 58V44M16 50L8 42M16 46L24 38M44 58V42M44 52L36 44M44 48L54 38M4 58H60"/>',
  name: '그레이트 배리어리프', where: '호주', star: 2, learn: '복제, 조건', lead: '산호를 심고 물고기를 불러요.', finish: '산호 바다를 완성했어요!', tap: '산호', init: { x: 0 }, gauge: ['자리', 'x', '칸'],
  types: {
    coral: { label: '산호 복제하기', kind: 'build', icon: 'coral', act: (c) => ({ k: 'coral', x: c.x }) },
    fish: { label: '물고기 부르기', kind: 'deco', icon: 'fish', act: (c) => ({ k: 'fish', x: c.x }) },
    go: { label: '옆으로 □칸 가기', kind: 'move', icon: 'go', opts: [1, 2, 3, 4], def: 2, act: (c, v) => { c.x += v; } },
  },
  stages: [
    { id: 's1', name: '산호 세 그루', learn: '복제', title: '산호 3개를 심어요', say: '산호를 복제하고 옆으로 3칸 가요. 노란 동그라미마다 하나씩 심어 주세요.', tip: '복제는 똑같은 것을 하나 더 만드는 거예요.', think: '산호가 두 개 있어요. 옆으로 가서 하나 더 심으려면?', what: '산호', bad: '산호 자리가 달라요. 3칸마다 하나예요.',
      palette: ['coral', 'go'], start: [['coral'], ['go', 3], ['coral']], answer: [['coral'], ['go', 3], ['coral'], ['go', 3], ['coral']], done: '산호가 자라났어요!', fact: '산호는 식물이 아니라 동물이에요. 아주 작은 산호충이 모여 살아요.' },
    { id: 's2', name: '산호 숲', learn: '복제와 반복', title: '산호 8개를 심어요', say: '2칸마다 하나씩 8개예요. 반복하는 수를 바꿔 주세요.', tip: '「3번 반복하기」의 흰 숫자를 눌러요.', think: '한 번 반복할 때 산호가 하나 생겨요. 8개면 몇 번일까요?', what: '산호', bad: '산호 자리가 달라요. 2칸마다 하나, 모두 8개예요.',
      palette: ['coral', 'go', R], start: [[R, 3, [['coral'], ['go', 2]]]], answer: [[R, 8, [['coral'], ['go', 2]]]], done: '산호 숲이 됐어요!', fact: '그레이트 배리어리프는 길이가 2,300km쯤이에요. 우주에서도 보여요.' },
    { id: 's3', name: '물고기 부르기', learn: '조건', title: '짝수 번째 산호에 물고기를 불러요', say: '2, 4, 6, 8번째 산호에만 물고기가 살아요. 「만약」 블록의 조건이 맞는지 살펴봐요!', tip: '먼저 지어 보고, 물고기가 몇 번째에 있는지 세어 봐요.', think: '지금은 1, 3, 5, 7번째에 물고기가 와요. 2, 4, 6, 8은 무슨 수일까요?', what: '산호와 물고기', bad: '물고기 자리가 달라요. 2, 4, 6, 8번째 산호에만 있어야 해요.', few: '산호나 물고기가 모자라요. 산호 8개, 물고기 4마리예요.',
      palette: ['coral', 'fish', 'go', R, 'ifk'], start: [[R, 8, [['coral'], ['ifk', '홀수 번째', [['fish']]], ['go', 2]]]], answer: [[R, 8, [['coral'], ['ifk', '짝수 번째', [['fish']]], ['go', 2]]]], done: '물고기가 집을 찾았어요!', fact: '「만약」은 맞을 때만 안쪽 일을 해요. 이 바다에는 물고기가 1,500종이 넘게 살아요.' },
  ],
  tint: ['산호', '물고기'], num: { label: '물고기는 □마리', icon: 'fish', opts: [4, 8, 12, 20], story: (n) => `물고기 ${n}마리` },
  mine: { name: '나만의 바다', title: '나만의 산호 바다로 바꿔요', say: '장소와 색을 골라요. 물고기가 몇 마리인지도 정해요. 친구와 다른 바다를 만들어요!', fact: '바닷물이 너무 따뜻해지면 산호가 하얗게 변해요. 그래서 바다를 지켜야 해요.' },
  fact: '그레이트 배리어리프는 1981년에 유네스코 세계유산이 됐어요.',
});
