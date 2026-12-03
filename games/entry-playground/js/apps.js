// 게임관에 연결하는 우리 앱(앱 모음 사이트에 배포된 것). 새 앱이 생기면 여기에 한 줄 더해요.
// hall: adventure(몸·순발력) · quiz(퀴즈·수학) · coding(코딩) · create(만들기)
export const APPS = [
  { id: 'mugunghwa', hall: 'adventure', icon: '🌺', name: '무궁화 꽃이 피었습니다', desc: '카메라가 술래가 되는 몸놀이', path: 'mugunghwa/' },
  { id: 'signal-tap', hall: 'adventure', icon: '🚦', name: '순발력 신호등', desc: '초록엔 탭, 빨강엔 멈춤! 60초 순발력', path: 'games/signal-tap/' },
  { id: 'brain-board', hall: 'quiz', icon: '🎲', name: '두뇌 보드게임 대결', desc: '2~4팀 주사위 + 교과 퀴즈', path: 'games/brain-board/' },
  { id: 'snow-match', hall: 'quiz', icon: '❄️', name: '눈송이 짝 맞추기', desc: '겨울 낱말·코딩 개념 카드 짝 찾기', path: 'games/snow-match/' },
  { id: 'math-drill', hall: 'quiz', icon: '🔢', name: '연산 문제은행 · 수학 개념', desc: '초1~중3 개념 보기와 문제지', path: 'math-drill/' },
  { id: 'pixel-magic-lab', hall: 'coding', icon: '🧙', name: '픽셀 마법사 연구소', desc: '명령 블록으로 픽셀 그림·애니메이션', path: 'pixel-magic-lab/' },
  { id: 'robot-maze', hall: 'coding', icon: '🤖', name: '블록 로봇 교실 미로', desc: '화살표 블록으로 로봇 길 찾기', path: 'games/robot-maze/' },
  { id: 'music-factory', hall: 'create', icon: '🎵', name: '뮤직 플레이 팩토리', desc: '재료를 쌓으면 음악이 돼요', path: 'music-factory/' },
  { id: 'myappmaker', hall: 'create', icon: '📱', name: 'MY APP MAKER', desc: '내가 기획한 게임 앱을 AI와 만들기', path: 'myappmaker/' },
];
// 앱 주소: 앱 모음 사이트 맨 위(/thedream/) 기준
export const appUrl = (a, base = new URL('../../../', import.meta.url)) => new URL(a.path, base).toString();
export const appThumb = (a, base = new URL('../../../', import.meta.url)) => new URL(`thumbs/${a.id}.jpg`, base).toString();
