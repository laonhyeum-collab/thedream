// 학년마다 단원, 단원마다 놀이 하나와 다섯 단계. 아이는 앞 단계를 깨야 다음으로 가요
// tone: 길 둘레에 번지는 땅 색, mark: 단원을 알려 주는 커다란 물건
export const UNITS = {
  4: { title: '4학년 지워진 길', units: [
    { id: 'big', name: '큰 수', game: '숫자 자판 달리기', how: '알맞은 수가 적힌 자판만 밟고 건너요', tone: '#22665A', stages: ['만까지 읽고 밟기', '십만·백만 견주기', '뛰어 세며 밟기', '억과 조', '대왕 도전'] },
    { id: 'angle', name: '각도', game: '말랑 대포', how: '각도를 맞춰 말랑이를 과녁까지 쏘아요', tone: '#8A4B3A', stages: ['각도기 눈금 읽기', '눈금 없이 어림하기', '각도의 합', '각도의 차', '삼각형·사각형의 각'] },
    { id: 'mul', name: '곱셈과 나눗셈', game: '열기구 택배', how: '계산한 만큼 떠올라 구름역에 딱 맞춰요', tone: '#A97A2C', stages: ['몇백 × 몇십', '세 자리 × 두 자리', '두 자리로 나누기', '몫과 나머지', '대왕 도전'] },
    { id: 'move', name: '평면도형의 이동', game: '뒤집어 블록', how: '밀고 뒤집고 돌려서 빈칸에 쏙 넣어요', tone: '#2C6A74', stages: ['밀기', '뒤집기', '돌리기', '뒤집고 돌리기', '대왕 도전'] },
    { id: 'bar', name: '막대그래프', game: '막대 다리 달리기', how: '자료대로 막대를 올려 다리를 만들고 건너요', tone: '#5F7340', stages: ['한 칸이 1', '한 칸이 2', '한 칸이 5와 10', '빠진 수 찾기', '대왕 도전'] }] },
};
/** 미션 하나에 나오는 문제 수 */
export const ASKS = 5;
export const STEPS = 5, total = (g) => UNITS[g].units.length * STEPS;
/** i번째 미션의 단원과 단계 */
export const at = (g, i) => { const u = Math.min(UNITS[g].units.length - 1, (i / STEPS) | 0); return { u, s: i - u * STEPS, unit: UNITS[g].units[u] }; };
/** 깬 수만큼만 열려요: 깬 미션은 다시 할 수 있고, 바로 다음 하나만 새로 할 수 있어요 */
export const open = (cleared, i) => i <= cleared;
/** 이 학년 길을 끝까지 깼나요 */
export const cleared = (prog, g) => !!UNITS[g] && (prog[g]?.n || 0) >= total(g);
/** 내 학년과 아래 학년은 언제나 들어가요. 위 학년은 내 학년부터 차례로 다 깨야 열려요. 막고 있는 학년을 돌려주고, 들어갈 수 있으면 0이에요 */
export const blocked = (prog, mine, k) => { for (let g = mine; g < k; g++) if (!cleared(prog, g)) return g; return 0; };
