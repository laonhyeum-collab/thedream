// 게임관에 연결하는 우리 앱(앱 모음 사이트에 배포된 것).
import { WINTER } from './winter.js';
// hall: adventure(지식 레이스) · quiz(보물 탐험) · coding(미션 배틀) · create(탈출 게임)
// 배움섬 게이트(1차: 레이스·탐험. 미션 배틀·탈출 게임은 2차)
export const APPS = [
  { id: 'island-race', hall: 'adventure', icon: '🏁', name: '지식 레이스', desc: '문제 10개 · 맞히면 부스트!', path: 'games/learning-island/race.html' },
  { id: 'island-treasure', hall: 'quiz', icon: '🗺', name: '보물 탐험', desc: '상자 6개를 열고 보물 찾기', path: 'games/learning-island/treasure.html' },
];
// 광장 세 곳과 축제 무대: 누르면 바로 이 앱이 창 안에서 열려요
export const PLACE_APPS = {
  // 🕹️ 우리 반 오락실: 아이들이 주문서로 게임을 만들고, 이기면 걸고, 친구 게임도 해요
  arcade: { id: 'island-maker', icon: '🕹️', name: '우리 반 오락실', path: 'games/island-maker/' },
  board: { id: 'island-board', icon: '📋', name: '오늘의 수업', path: 'games/learning-island/plaza.html?show=board' },
  together: { id: 'island-together', icon: '🎪', name: '배움광장', path: 'games/learning-island/together.html' },
  podium: { id: 'island-podium', icon: '🏆', name: '오늘의 시상대', path: 'games/learning-island/plaza.html?show=podium' },
  cookie: { id: 'island-cookie', icon: WINTER ? '❄️' : '🥠', name: WINTER ? '눈송이 쿠키 가게' : '포춘쿠키 가게', path: 'games/learning-island/plaza.html?show=cookie' },
  // ❄ 겨울 시즌: 눈사람 마당
  snowman: { id: 'island-snowman', icon: '⛄', name: '눈사람 만들기', path: 'games/learning-island/snowman.html' },
  // ❄ 겨울 시즌 2단계: 썰매 언덕 · 눈싸움 마당 · 모닥불 · 팽이 마당
  sled: { id: 'island-sled', icon: '🛷', name: '썰매 레이스', path: 'games/learning-island/winter-play.html?play=sled' },
  snowball: { id: 'island-snowball', icon: '❄️', name: '눈싸움', path: 'games/learning-island/winter-play.html?play=snowball' },
  fire: { id: 'island-marshmallow', icon: '🔥', name: '모닥불 마시멜로', path: 'games/learning-island/winter-play.html?play=marshmallow' },
  topyard: { id: 'island-top', icon: '🌀', name: '팽이치기', path: 'games/learning-island/winter-play.html?play=top' },
  // ❄ 겨울 시즌 3단계: 선물 집 · 겨울 퀴즈 (댄스 파티·불꽃놀이는 축제 무대 — app.js)
  gift: { id: 'island-gift', icon: '🎁', name: '선물 집', path: 'games/learning-island/winter-play.html?play=gift' },
  wquiz: { id: 'island-wquiz', icon: '❓', name: '겨울 퀴즈', path: 'games/learning-island/winter-play.html?play=quiz' },
  rink: { id: 'island-skate', icon: '⛸️', name: '겨울 스케이트장', path: 'games/learning-island/skate.html' },
  stage: { id: 'random-race', icon: '🎪', name: '축제 무대 · 랜덤뽑기 경주장', path: 'games/random-race/' },
};
// 앱 주소: 앱 모음 사이트 맨 위(/thedream/) 기준
export const appUrl = (a, base = new URL('../../../', import.meta.url)) => new URL(a.path, base).toString();
export const appThumb = (a, base = new URL('../../../', import.meta.url)) => new URL(`thumbs/${a.id}.jpg`, base).toString();
