import { define } from '../../rules.js';
const R = 'repeat', rd = (n) => Math.round(n * 100) / 100 + 0;
export default define({
  id: 'causeway', art: '<path d="M32 6L42 12V23L32 29L22 23V12ZM21 25L31 31V42L21 48L11 42V31ZM43 25L53 31V42L43 48L33 42V31ZM11 42V52L21 58L31 52V42M33 42V52L43 58L53 52V42M21 48V58M43 48V58"/>',
  name: '자이언트 코즈웨이', where: '영국 북아일랜드', star: 3, learn: '각도, 함수', lead: '육각형 돌기둥으로 무늬를 만들어요.', finish: '자이언트 코즈웨이를 완성했어요!', tap: '돌기둥', init: { px: 0, py: 0, a: 0, x: 0, z: 0, hex: false }, gauge: ['각도', 'a', '도'], gaugeOn: 's1',
  types: {
    line: { label: '선 긋기', kind: 'build', icon: 'line', act: (c) => { const r = (c.a * Math.PI) / 180, p = [rd(c.px), rd(c.py)]; c.px += Math.cos(r); c.py += Math.sin(r); return { k: 'line', p, q: [rd(c.px), rd(c.py)] }; } },
    turn: { label: '□도 돌기', kind: 'move', icon: 'turn', opts: [30, 45, 60, 90, 120], def: 60, act: (c, v) => { c.a = (c.a + v) % 360; } },
    fn: { label: '약속: 돌기둥 만들기', kind: 'event', icon: 'fn', body: true, when: 'causeway' },
    call: { label: '돌기둥 만들기', kind: 'loop', icon: 'hex', send: 'causeway' },
    hex: { label: '육각형 그리기', kind: 'deco', icon: 'hex', act: (c) => { c.hex = true; } },
    up: { label: '위로 올리기', kind: 'build', icon: 'lift', act: (c) => { if (!c.hex) return undefined; c.hex = false; return { k: 'col', x: c.x, z: c.z }; } },
    go: { label: '옆으로 □칸 가기', kind: 'move', icon: 'go', opts: [1, 2, 3], def: 1, act: (c, v) => { c.x += v; } },
    row: { label: '다음 줄로 가기', kind: 'move', icon: 'down', act: (c) => { c.x = 0; c.z++; } },
  },
  stages: [
    { id: 's1', name: '육각형', learn: '각도', title: '육각형을 그려요', say: '돌기둥은 위에서 보면 육각형이에요. 선을 긋고 돌기를 되풀이해요. 지금은 사각형이 돼요!', tip: '숫자 두 곳을 바꿔야 해요.', think: '육각형은 변이 6개예요. 한 바퀴 360도를 6으로 나누면 몇 도일까요?', what: '선', bad: '육각형이 아니에요. 선 하나를 긋고 360÷6만큼 돌아요.', dup: '같은 선을 두 번 그었어요. 변은 6개예요.',
      palette: ['line', 'turn', R], start: [[R, 4, [['line'], ['turn', 90]]]], answer: [[R, 6, [['line'], ['turn', 60]]]], done: '반듯한 육각형이에요!', fact: '뜨거운 용암이 천천히 식으면서 갈라져 육각형 기둥이 됐어요.' },
    { id: 's2', name: '약속 만들기', learn: '함수', title: '약속으로 돌기둥 3개를 세워요', say: '여러 블록을 「돌기둥 만들기」라는 약속으로 묶었어요. 부르기만 하면 돌기둥이 생겨요. 빠진 것을 채워 주세요!', tip: '약속 안쪽을 먼저 봐요. 그다음 몇 번 부르는지 봐요.', think: '육각형을 그리기만 하면 납작해요. 약속 안에 무엇이 더 필요할까요?', what: '돌기둥', none: '육각형만 그리고 끝났어요. 약속 안에 「위로 올리기」를 넣어 봐요.', bad: '돌기둥 자리가 달라요. 한 칸씩 옆으로 가면서 3개예요.', dup: '돌기둥이 겹쳤어요. 하나 만든 다음에 옆으로 가요.',
      palette: ['fn', 'hex', 'up', 'call', 'go'], start: [['fn', [['hex']]], ['call'], ['go', 1], ['call']], answer: [['fn', [['hex'], ['up']]], ['call'], ['go', 1], ['call'], ['go', 1], ['call']], done: '약속 하나로 돌기둥 3개!', fact: '자주 쓰는 일을 묶어 이름을 붙인 것을 함수라고 해요. 한 번 만들면 여러 번 불러 써요.' },
    { id: 's3', name: '벌집 무늬', learn: '함수와 반복', title: '돌기둥을 벌집처럼 채워요', say: '한 줄에 5개씩 3줄이에요. 반복 안에 반복이 또 있어요! 안쪽 숫자를 맞춰 주세요.', tip: '안쪽 반복은 한 줄, 바깥 반복은 줄의 수예요.', think: '한 줄에 돌기둥이 몇 개 있어야 하나요? 줄은 모두 몇 줄인가요?', what: '돌기둥', bad: '무늬가 설계도를 벗어났어요. 한 줄에 5개, 모두 3줄이에요.', dup: '돌기둥이 겹쳤어요. 한 줄이 끝나면 다음 줄로 가요.',
      palette: ['fn', 'hex', 'up', 'call', 'go', 'row', R], start: [['fn', [['hex'], ['up']]], [R, 2, [[R, 2, [['call'], ['go', 1]]], ['row']]]], answer: [['fn', [['hex'], ['up']]], [R, 3, [[R, 5, [['call'], ['go', 1]]], ['row']]]], done: '벌집 무늬가 완성됐어요!', fact: '자이언트 코즈웨이에는 이런 돌기둥이 4만 개쯤 있어요.' },
  ],
  tint: ['돌기둥', '윗면'], num: { label: '돌기둥은 □줄', icon: 'hex', opts: [3, 5, 7, 9], story: (n) => `돌기둥 ${n}줄` },
  mine: { name: '나만의 돌길', title: '나만의 돌길로 바꿔요', say: '장소와 색을 골라요. 돌기둥이 몇 줄인지도 정해요. 친구와 다른 돌길을 만들어요!', fact: '옛이야기에서는 거인 핀 매쿨이 바다를 건너려고 놓은 길이라고 해요. 그래서 이름이 「거인의 둑길」이에요.' },
  fact: '자이언트 코즈웨이는 1986년에 유네스코 세계유산이 됐어요.',
});
