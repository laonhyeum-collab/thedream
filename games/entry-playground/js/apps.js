// 게임관에 연결하는 우리 앱(앱 모음 사이트에 배포된 것).
// hall: adventure(지식 레이스) · quiz(보물 탐험) · coding(미션 배틀) · create(탈출 게임)
// 배움섬 게이트(1차: 레이스·탐험. 미션 배틀·탈출 게임은 2차)
export const APPS = [
  { id: 'island-race', hall: 'adventure', icon: '🏁', name: '지식 레이스', desc: '문제 10개 · 맞히면 부스트!', path: 'games/learning-island/race.html' },
  { id: 'island-treasure', hall: 'quiz', icon: '🗺', name: '보물 탐험', desc: '상자 6개를 열고 보물 찾기', path: 'games/learning-island/treasure.html' },
];
// 앱 주소: 앱 모음 사이트 맨 위(/thedream/) 기준
export const appUrl = (a, base = new URL('../../../', import.meta.url)) => new URL(a.path, base).toString();
export const appThumb = (a, base = new URL('../../../', import.meta.url)) => new URL(`thumbs/${a.id}.jpg`, base).toString();
