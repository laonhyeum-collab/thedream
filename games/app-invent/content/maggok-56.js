// 내용 파일: 마곡초 겨울방학 특강 5~6학년 「세상에 없던 앱 발명」
// 앱 코드는 그대로 두고 이 파일만 바꾸거나 새로 만들면 다른 수업에 쓸 수 있어요.
//   새 수업: 이 파일을 복사해 이름을 바꾸고(예: content/my-class.js) 내용을 고친 뒤 → 주소 뒤에 ?set=my-class
//   lesson 은 선생님 제출함의 수업 이름이에요(영문 소문자·숫자·- 20자까지). 수업마다 다르게 해요.
// 카드와 주문 틀은 기획안 6차(5~6학년 앱 발명)에서 가져왔어요.
export default {
  lesson: 'ai-maggok56',
  title: '💡 세상에 없던 앱 발명',
  gemUrl: '',            // 수업용 Gem 공유 링크(비우면 config.js 나 주소 ?gem= 을 써요)
  genres: [
  { id: 'game', icon: '🎮', name: '게임', mean: '점수·목표가 있는 놀이', look: '시작 버튼, 점수, 시간 제한, 게임 끝 화면' },
  { id: 'quiz', icon: '❓', name: '퀴즈', mean: '문제를 내고 맞히는 앱', look: '문제 카드, 보기 버튼, 정답·오답 반응' },
  { id: 'mystery', icon: '🔍', name: '추리', mean: '단서를 모아 비밀을 푸는 앱', look: '장면 속 물건 누르기, 단서 목록, 범인·정답 고르기' },
  { id: 'create', icon: '🎨', name: '창작', mean: '사용자가 무언가를 만드는 앱', look: '부품 고르기, 색 바꾸기, 완성작 보기' },
  { id: 'shop', icon: '🏪', name: '경영', mean: '가게·공간을 운영하는 앱', look: '돈·손님 수, 메뉴·시설 고르기, 만족도' },
  { id: 'learn', icon: '📚', name: '학습', mean: '무언가를 배우게 돕는 앱', look: '설명 카드, 연습 문제, 진도 표시' },
  { id: 'music', icon: '🎵', name: '음악', mean: '소리·리듬을 다루는 앱', look: '소리 버튼, 박자 칸, 재생·멈춤' },
  { id: 'life', icon: '🏠', name: '생활', mean: '매일 쓰는 도움 앱', look: '할 일 목록, 체크, 기록 보기' },
],
  systems: [
  { id: 'grow', icon: '📈', name: '성장', how: '하면 할수록 점수·레벨이 오르고 모습이 바뀜', look: '경험치 막대, 레벨업 축하, 캐릭터 모습 3단계', ex: '정답 3개마다 레벨이 1 오르고 캐릭터가 커지게 해 줘' },
  { id: 'collect', icon: '📒', name: '수집', how: '활동하면 아이템·카드를 모음', look: '도감 칸(처음엔 ?), 모은 개수 n/10', ex: '요리를 완성할 때마다 도감 칸이 하나씩 열리게 해 줘' },
  { id: 'choice', icon: '🔀', name: '선택', how: '고르는 것에 따라 결과가 달라짐', look: '선택 버튼 2~3개, 여러 결말', ex: '왼쪽 문과 오른쪽 문을 고르면 다른 장면이 나오고 결말이 3개 있게 해 줘' },
  { id: 'random', icon: '🎲', name: '랜덤', how: '할 때마다 다른 결과', look: '뽑기·주사위 버튼, 매번 다른 문제·재료', ex: '버튼을 누르면 재료 8개 중 3개가 무작위로 나오게 해 줘' },
  { id: 'explore', icon: '🗺️', name: '탐험', how: '조건을 채우면 새 장소·단계가 열림', look: '지도, 잠긴 곳(🔒), 다음 단계 열림', ex: '1단계를 깨면 지도에서 2번 행성이 열리게 해 줘' },
],
  topics: [
  { id: 'dino', icon: '🦖', name: '공룡' }, { id: 'space', icon: '🚀', name: '우주' }, { id: 'monster', icon: '👾', name: '몬스터' },
  { id: 'cook', icon: '🍳', name: '요리' }, { id: 'world', icon: '🌏', name: '세계' }, { id: 'bingsu', icon: '🍧', name: '빙수' },
  { id: 'magic', icon: '🪄', name: '마법' }, { id: 'animal', icon: '🐾', name: '동물' },
],
  examples: [
  { g: 'quiz', s: 'grow', t: 'dino', name: '공룡 박사 RPG', one: '퀴즈를 맞혀 탐험가가 공룡 박사로 자라요' },
  { g: 'shop', s: 'random', t: 'cook', name: '랜덤 레스토랑', one: '무작위 재료와 손님 주문으로 가게를 운영해요' },
  { g: 'create', s: 'collect', t: 'monster', name: '몬스터 도감 공작소', one: '머리·몸·다리를 조합해 몬스터를 만들고 도감에 모아요' },
  { g: 'life', s: 'collect', t: 'animal', name: '동물 습관 도감', one: '물 마시기·정리하기를 하면 동물 친구가 모여요' },
],
  help: ['코드를 끝까지 붙였나요? (맨 끝 </html> 까지)', '▶ 실행을 다시 눌러 봐요', '바로 전 저장본으로 되돌려 봐요', '고치기 주문 틀을 써서 Gem에게 물어봐요'],
  planFields: [
  { k: 'name', label: '📛 앱 이름', max: 20, ph: '예: 공룡 박사 RPG' },
  { k: 'who', label: '🙋 누가 쓰나요?', max: 30, ph: '예: 공룡을 좋아하는 2학년 동생' },
  { k: 'does', label: '👆 사용자가 하는 일', max: 60, ph: '예: 공룡 퀴즈를 풀고 레벨을 올려요' },
  { k: 'one', label: '💬 한 문장 소개', max: 60, ph: '예: 퀴즈를 맞혀 탐험가가 공룡 박사로 자라요' },
  { k: 's1', label: '🖥️ 화면 순서: 시작 다음', max: 20, ph: '예: 퀴즈 화면' },
  { k: 's2', label: '🖥️ 그다음', max: 20, ph: '예: 레벨업 화면' },
  { k: 'look', label: '🎨 색과 분위기', max: 30, ph: '예: 초록과 주황, 귀여운 분위기' },
],
  planNeed: ['name', 'does', 'one'],   // 꼭 써야 하는 기획서 칸
  promptAsk: '위 기획서로 초등학생이 쓰는 앱을 만드는 프롬프트를 써 줘. 첫 화면, 핵심 기능 2~3개, 특별 시스템이 언제 · 무엇이 · 어떻게 바뀌는지 꼭 넣어 줘. HTML 한 파일로 만들 수 있게.',
  searchAsk: '「{what}」 같은 앱을 만들 때 쓸 프롬프트 예시를 3개 찾아 줘',
  fixTail: '다른 기능은 그대로 두고 이 부분만 고쳐 줘. 고친 코드 전체를 HTML 한 파일로 다시 줘.',
  cheers: [
  { id: 'idea', icon: '💡', name: '기발해요' }, { id: 'fun', icon: '🎮', name: '재미있어요' },
  { id: 'pretty', icon: '🎨', name: '예뻐요' }, { id: 'fix', icon: '🛠️', name: '끝까지 고쳤어요' },
],
};
