// 🧩 나라마다 퍼즐 4단계. 새 나라는 PUZZLES 에 한 칸 더해요(퍼즐 그림도 그 나라 것으로)
//   조각 맞추기: 꼭짓점(아래로 갈수록 y가 커요). L 큰 세모 · M 중간 세모 · S 작은 세모 · Q 네모 · P 평행사변형 / 판 채우기: 돌리기만 돼요
//   배 빼내기: 6×6 항구, [줄, 칸, 길이, h 가로/v 세로]. 첫 번째가 내 배(3번째 줄, 오른쪽 출구) / 숫자 추리: 1~max, rounds 판
export const KINDS = [{ id: 'tangram', name: '조각 맞추기' }, { id: 'board', name: '판 채우기' }, { id: 'slide', name: '배 빼내기' }, { id: 'number', name: '숫자 추리' }];
export const PUZZLES = {
  korea: {
    palette: ['#E25A4B', '#F2C230', '#4F9A5A', '#F08DA6', '#8A5A3B', '#F7F1E3', '#2F2A28'],
      tangram: { title: '한옥 지붕 만들기', say: '조각 5개로 기와지붕을 만들어요.', lines: true,
        pieces: [
          { k: 'L', p: [[0, 2], [4, 2], [2, 0]] }, { k: 'L', p: [[4, 2], [8, 2], [6, 0]] },
          { k: 'M', p: [[2, 0], [4, 2], [4, 0]] }, { k: 'S', p: [[4, 2], [4, 0], [5, 1]] }, { k: 'S', p: [[4, 0], [6, 0], [5, 1]] },
        ], start: [180, 90, 90, 180, 270] },
      board: { title: '색동 저고리 채우기', say: '색동 조각으로 빈칸 없이 채워요.', w: 4, h: 3,
        pieces: [[[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1]]] },
      slide: { title: '부산항 고깃배 빼내기', say: '배를 밀어서 빨간 내 배가 오른쪽 바다로 나가게 해요.',
        boats: [[2, 0, 2, 'h'], [1, 2, 2, 'v'], [2, 4, 3, 'v'], [0, 3, 3, 'h'], [5, 4, 2, 'h']] },
      number: { title: '김치 항아리 찾기', say: '힌트에 모두 맞는 항아리 하나에 김치가 있어요.', max: 9, rounds: 3, item: '항아리', icon: 'jar' },
  },
  japan: {
    palette: ['#E8738A', '#F6C1CC', '#C8453B', '#7FA35B', '#F0A33A', '#F7F1E3', '#5B4636'],
      tangram: { title: '후지산 만들기', say: '조각 7개로 커다란 산을 만들어요. 이번엔 선이 없어요!', lines: false,
        pieces: [
          { k: 'L', p: [[4, 4], [0, 4], [2, 2]] }, { k: 'L', p: [[4, 4], [2, 2], [4, 0]] }, { k: 'M', p: [[4, 4], [4, 2], [6, 4]] },
          { k: 'Q', p: [[6, 2], [5, 1], [4, 2], [5, 3]] }, { k: 'S', p: [[5, 1], [4, 0], [4, 2]], snow: true },
          { k: 'S', p: [[7, 3], [6, 2], [5, 3]] }, { k: 'P', p: [[8, 4], [7, 3], [5, 3], [6, 4]] },
        ], start: [90, 225, 180, 45, 135, 270, 180] },
      board: { title: '초밥 도시락 채우기', say: '초밥 조각을 도시락에 꼭 맞게 넣어요.', w: 5, h: 4,
        pieces: [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [1, 1], [1, 2], [0, 2]], [[1, 0], [2, 0], [0, 1], [1, 1]]] },
      slide: { title: '도쿄항 배 빼내기', say: '배가 아주 많아요. 어떤 배부터 움직일지 먼저 생각해요.',
        boats: [[2, 1, 2, 'h'], [0, 3, 3, 'v'], [1, 5, 3, 'v'], [3, 0, 3, 'h'], [4, 2, 2, 'v'], [4, 3, 2, 'h'], [0, 0, 2, 'h'], [5, 4, 2, 'h']] },
      number: { title: '초밥 접시 찾기', say: '힌트를 모두 읽고 맞는 접시 하나를 골라요.', max: 12, rounds: 3, item: '접시', icon: 'plate' },
  },
};

// 숫자 추리 그림: 항아리 / 접시
export function itemSvg(kind, n) {
  if (kind === 'plate') return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><ellipse cx="40" cy="44" rx="36" ry="26" fill="#FFF6E6" stroke="#E8738A" stroke-width="3"/><ellipse cx="40" cy="44" rx="25" ry="17" fill="none" stroke="#F6C1CC" stroke-width="2"/><text x="40" y="54" font-size="26" text-anchor="middle" fill="#5B4636" font-family="Jua, sans-serif">${n}</text></svg>`;
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><ellipse cx="40" cy="14" rx="17" ry="6" fill="#5A3A26"/><path d="M23 14 Q8 40 22 74 H58 Q72 40 57 14 Z" fill="#8A5A3B"/><circle cx="40" cy="46" r="15" fill="#F3E6CF"/><text x="40" y="55" font-size="24" text-anchor="middle" fill="#5A3A26" font-family="Jua, sans-serif">${n}</text></svg>`;
}
