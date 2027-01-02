// 놀이마다 다른 배경색(선생님이 고른 「3번」). 배경 한 색 + 무대 한 색. 놀이하는 것이 가장 또렷해야 해요
// back 위쪽, wall 아래쪽과 바닥, stage 둥근 무대. 누런 빛·갈색 마루·어두운 테두리는 쓰지 않아요
export const SKIN = {
  sun: { back: '#FBDC8C', wall: '#F6C95F', stage: '#35A091' },
  mint: { back: '#2C8982', wall: '#3BA298', stage: '#F6BD45' },
  peach: { back: '#FBCBBB', wall: '#F4AC98', stage: '#2F9E8F' },
  leaf: { back: '#D2EDC6', wall: '#AFDCA4', stage: '#F4836A' },
  coral: { back: '#F9AE98', wall: '#F2937B', stage: '#FFE9C4' },
  pine: { back: '#1C5F58', wall: '#26756B', stage: '#8CC063' },
  cream: { back: '#FFF0D0', wall: '#F9DDA6', stage: '#EE7B5E' },
  sky: { back: '#8ED3F0', wall: '#D3EFEA', stage: '#8CC063' },
};
const ORDER = ['mint', 'peach', 'sun', 'pine', 'leaf', 'coral', 'cream'];
/** 단원 차례대로 색이 바뀌어요. 단원에 skin 을 적으면 그 색을 써요 */
export const skinOf = (unit, i = 0) => SKIN[unit.skin] || SKIN[ORDER[i % ORDER.length]];
/** 커다란 책상: 밝은 자작나무 */
export const DESK = ['#F0CFA0', '#EBC693', '#F4D8AE'];
