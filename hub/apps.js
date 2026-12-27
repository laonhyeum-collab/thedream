// 📦 새 수업 저장소에 붙은 앱 목록 — 선생님 앱의 「앱 열기」·링크·QR·제출함이 이 목록을 봐요.
//   새 앱을 붙이면 여기에 한 줄만 더해요(선생님 앱 코드는 그대로).
//   id: 반 설정에 저장되는 이름(영문 소문자·숫자·-)
//   path: 사이트 맨 위에서부터의 주소 · lesson: 제출함 수업 이름 · view: 제출함에서 여는 방법 · lessons: 제출함이 여러 칸일 때 [수업 이름, 보일 이름]
export const HUB_APPS = [
  { id: 'picture-book', name: '꼬마 그림책 작가', emoji: '📚', grades: '1~2학년', path: 'games/picture-book/', lesson: 'pb-maggok12', view: 'book' },
  { id: 'game-workshop', name: '우리 게임 회사', emoji: '🏢', grades: '3~4학년', path: 'games/game-workshop/', lesson: 'gw-maggok34', view: 'game' },
  { id: 'app-invent', name: '세상에 없던 앱 발명', emoji: '💡', grades: '5~6학년', path: 'games/app-invent/', lesson: 'ai-maggok56', view: 'app' },
  { id: 'entry-studio', name: '나만의 게임 기획 노트', emoji: '🗺️', grades: '3~6학년', path: 'games/entry-studio/', lesson: 'entry-note', view: 'app', lessons: [['entry-note', '기획 노트'], ['entry-game', '완성한 게임']] },
  ...[['essential', 'e', '에센셜', '1~2학년'], ['prime', 'p', '프라임', '3~6학년']].map(([kit, k, name, grades]) => ({
    id: 'lego-note-' + k, name: `레고 발명 노트 · ${name}`, emoji: '🧱', grades, path: `hub/spike/note.html?kit=${kit}`, view: 'note', lesson: `lego-${k}02`,
    lessons: [1, 2, 3, 4, 5].map((d) => [`lego-${k}${String(d * 2).padStart(2, '0')}`, `${d}일째`]),   // 날마다 제출함 한 칸
  })),
];
// 자유시간 광장 앱 — 수업과 따로 노는 앱. 반마다 선생님이 「진도·테마」 탭에서 켜고 꺼요(안 고르면 모두)
//   season: 그 계절 특강에만 어울리는 앱('winter' 등) · 없으면 언제나
export const FREE_APPS = [
  { id: 'play-yard', name: '에듀랜드', emoji: '🎠', path: 'games/play-yard/' },
  { id: 'music-factory', name: '뮤직 플레이 팩토리', emoji: '🎵', path: 'music-factory/' },
  { id: 'robot-maze', name: '블록 로봇 미로', emoji: '🤖', path: 'games/robot-maze/' },
  { id: 'signal-tap', name: '순발력 신호등', emoji: '🚦', path: 'games/signal-tap/' },
  { id: 'music-street', name: '골목 음악 가게', emoji: '🎹', path: 'games/music-street/' },
  { id: 'snow-match', name: '눈송이 짝 맞추기', emoji: '❄️', path: 'games/snow-match/', season: 'winter' },
];
export const appById = (id) => HUB_APPS.find((a) => a.id === id) || null;
// 사이트 맨 위 주소(hub 폴더의 한 칸 위)
export const SITE_ROOT = new URL('../', import.meta.url).href;
// 반 링크: 앱 주소 + ?class=반코드 (저장소 주소를 주소창으로 받았으면 그것도)
export function classLink(app, code, hub) {
  const u = new URL(app.path, SITE_ROOT);
  u.searchParams.set('class', code);
  if (hub) u.searchParams.set('hub', hub);
  return u.href;
}
