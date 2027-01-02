// 학년마다 단원, 단원마다 놀이 하나와 다섯 단계. 아이는 앞 단계를 깨야 다음으로 가요
// tone: 길 둘레에 번지는 땅 색, mark: 단원을 알려 주는 커다란 물건
export const UNITS = {
  4: { title: '4학년 지워진 길', units: [
    { id: 'big', name: '큰 수', game: '숫자 자판 달리기', how: '알맞은 수가 적힌 자판만 밟고 건너요', tone: '#22665A', stages: ['만까지 읽고 밟기', '십만·백만 견주기', '뛰어 세며 밟기', '억과 조', '대왕 도전'] },
    { id: 'angle', name: '각도', game: '말랑 대포', how: '각도를 맞춰 말랑이를 과녁까지 쏘아요', tone: '#8A4B3A', stages: ['각도기 눈금 읽기', '눈금 없이 어림하기', '각도의 합', '각도의 차', '삼각형·사각형의 각'] },
    { id: 'mul', name: '곱셈과 나눗셈', game: '열기구 택배', how: '계산한 만큼 떠올라 구름역에 딱 맞춰요', tone: '#A97A2C', stages: ['몇백 × 몇십', '세 자리 × 두 자리', '두 자리로 나누기', '몫과 나머지', '대왕 도전'] },
    { id: 'move', name: '평면도형의 이동', game: '뒤집어 블록', how: '밀고 뒤집고 돌려서 빈칸에 쏙 넣어요', tone: '#2C6A74', stages: ['밀기', '뒤집기', '돌리기', '뒤집고 돌리기', '대왕 도전'] },
    { id: 'bar', name: '막대그래프', game: '막대 다리 달리기', how: '자료대로 막대를 올려 다리를 만들고 건너요', tone: '#5F7340', stages: ['한 칸이 1', '한 칸이 2', '한 칸이 5와 10', '빠진 수 찾기', '대왕 도전'] }] },
  // board: 초록 칠판에서 지워진 길. 연필 대신 분필이 길을 그려요
  6: { title: '6학년 칠판 길', board: true, units: [
    { id: 'frac', name: '분수의 나눗셈', game: '젤리 급식소', how: '젤리를 똑같이 잘라 친구들에게 나눠 줘요', tone: '#8A3F4A', stages: ['1보다 작은 몫', '1보다 큰 몫', '분수를 똑같이', '더 잘게 잘라서', '대왕 도전'] },
    { id: 'solid', name: '각기둥과 각뿔', game: '접어서 기지', how: '알맞은 모양을 찾고 전개도를 접어 기지를 세워요', tone: '#9A6A2C', stages: ['이름 찾기', '면·모서리·꼭짓점', '각기둥 전개도', '각뿔 전개도', '대왕 도전'] },
    { id: 'dec', name: '소수의 나눗셈', game: '징검다리 폴짝', how: '한 번에 뛸 거리를 셈해 징검돌을 놓고 건너요', tone: '#22665A', stages: ['자리마다 나누기', '내려서 나누기', '1보다 작은 몫', '0이 들어가는 몫', '대왕 도전'] },
    { id: 'ratio', name: '비와 비율', game: '빛깔 물약', how: '비에 맞게 물약을 부어 같은 빛깔을 만들어요', tone: '#9A4F2E', stages: ['비 읽고 붓기', '같은 비율', '비율을 분수와 소수로', '백분율', '대왕 도전'] },
    { id: 'pie', name: '여러 가지 그래프', game: '그래프 피자', how: '그래프에 맞게 토핑을 문질러 올려 구워요', tone: '#5F7340', stages: ['띠그래프 빵', '원그래프 피자', '수를 백분율로', '빠진 것 찾기', '대왕 도전'] },
    { id: 'vol', name: '부피와 겉넓이', game: '화물 쏙쏙', how: '상자가 몇 개 들어갈지 셈해 트럭을 채워요', tone: '#8A5A3A', stages: ['상자 세어 싣기', '부피 셈하기', '정육면체와 직육면체', '겉넓이', '대왕 도전'] }] },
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
