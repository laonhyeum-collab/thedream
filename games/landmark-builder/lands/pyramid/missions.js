import { define } from '../../rules.js';
const R = 'repeat';
export default define({
  id: 'pyramid', art: '<path d="M5 54H59M9 54V44H55V54M16 44V34H48V44M22 34V24H42V34M28 24V14H36V24M24 54V44M40 54V44M32 44V34"/>',
  name: '기자 피라미드', where: '이집트 기자', star: 2, learn: '변수', lead: '한 층씩 줄어들게 돌을 쌓아요.', finish: '피라미드를 완성했어요!', tap: '피라미드', init: { w: 0, i: 0 }, gauge: ['너비', 'w', '칸'],
  types: {
    set: { label: '너비를 □칸으로 정하기', kind: 'var', icon: 'set', opts: [8, 12, 16, 20], def: 20, act: (c, v) => { c.w = v; } },
    dec: { label: '너비를 □칸 줄이기', kind: 'var', icon: 'var', opts: [1, 2, 3, 4], def: 2, act: (c, v) => { c.w = Math.max(0, c.w - v); } },
    floor: { label: '돌 한 층 쌓기', kind: 'build', icon: 'stone', act: (c) => ({ w: c.w, i: c.i++ }) },
  },
  stages: [
    { id: 's1', name: '첫 세 층', learn: '변수', title: '돌을 3층 쌓아요', say: '「너비」에는 숫자가 들어 있어요. 20칸에서 시작해 한 층 올라갈 때마다 4칸씩 줄여 주세요.', tip: '왼쪽 위 「너비」 숫자가 바뀌는 것을 봐요.', think: '두 층까지 쌓았어요. 너비를 줄이고 한 층 더 쌓으려면?', what: '돌', unit: '층', order: true, bad: '너비가 설계도와 달라요. 20칸, 16칸, 12칸으로 줄어들어요.', over: '3층이면 돼요. 한 층을 빼 봐요.',
      palette: ['set', 'dec', 'floor'], start: [['set', 20], ['floor'], ['dec', 4], ['floor']], answer: [['set', 20], ['floor'], ['dec', 4], ['floor'], ['dec', 4], ['floor']], done: '돌이 반듯하게 쌓였어요!', fact: '변수는 숫자를 담아 두는 상자예요. 상자 속 숫자를 바꾸면 돌의 너비도 바뀌어요.' },
    { id: 's2', name: '꼭대기까지', learn: '변수와 반복', title: '10층 피라미드를 지어요', say: '한 층 쌓고 2칸 줄이기! 몇 번 되풀이하면 꼭대기까지 갈까요?', tip: '너비 20칸이 2칸씩 줄어들어요.', think: '20칸에서 2칸씩 줄면 20, 18, 16… 2까지 모두 몇 층일까요?', what: '돌', unit: '층', order: true, bad: '너비가 설계도와 달라요. 한 층마다 2칸씩 줄여요.', over: '꼭대기를 지나쳤어요. 10층이면 돼요.',
      palette: ['set', 'dec', 'floor', R], start: [['set', 20], [R, 3, [['floor'], ['dec', 2]]]], answer: [['set', 20], [R, 10, [['floor'], ['dec', 2]]]], done: '꼭대기까지 올라갔어요!', fact: '가장 큰 쿠푸왕의 피라미드는 처음에 높이가 147m쯤이었어요. 돌이 약 230만 개 들어갔어요.' },
    { id: 's3', name: '작은 피라미드', learn: '오류 고치기', title: '옆에 작은 피라미드를 지어요', say: '큰 피라미드 옆에 6층짜리를 지어요. 그런데 이대로 지으면 설계도보다 커요. 어디를 고칠까요?', tip: '먼저 지어 보고, 빨간 층이 어디서 생기는지 봐요.', think: '맨 아래층은 12칸이에요. 6층을 쌓으려면 한 층에 몇 칸씩 줄일까요?', what: '돌', unit: '층', order: true, bad: '너비가 설계도와 달라요. 12칸에서 시작해 꼭대기가 2칸이 돼야 해요.', over: '6층이면 돼요.',
      palette: ['set', 'dec', 'floor', R], start: [['set', 20], [R, 6, [['floor'], ['dec', 4]]]], answer: [['set', 12], [R, 6, [['floor'], ['dec', 2]]]], done: '피라미드 가족이 됐어요!', fact: '기자에는 큰 피라미드가 셋 있어요. 쿠푸왕, 카프레왕, 멘카우레왕의 무덤이에요.' },
  ],
  tint: ['돌', '꼭대기'], num: { label: '피라미드는 □층', icon: 'stone', opts: [6, 8, 10, 12], story: (n) => `${n}층` },
  mine: { name: '나만의 피라미드', title: '나만의 피라미드로 바꿔요', say: '장소와 돌 색을 골라요. 몇 층으로 지을지도 정해요. 친구와 다른 피라미드를 만들어요!', fact: '피라미드는 옛날에 하얀 돌로 덮여 있어서 햇빛을 받으면 반짝였어요.' },
  fact: '기자 피라미드는 1979년에 유네스코 세계유산이 된 「멤피스와 네크로폴리스」 안에 있어요.',
});
