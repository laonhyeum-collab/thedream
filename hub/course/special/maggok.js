// 🏫 마곡초 겨울방학 특강 — 세 과정. 제목은 TV 교안(lessons/game/)의 lesson.json 과 같아요
//   날짜는 받은 자료에 없어서 적지 않았어요. 정해지면 차시마다 date: '1/11' 처럼 더해요
const quiz = (load) => async () => (await load()).default.map((q) => ({ q: q.q, choices: q.opts.map((o) => o[1]), answer: q.a, why: q.why }));   // TV 교안의 퀴즈를 그대로 써요
const own = (k) => async () => (await import('./sheets.js')).default[k];
const pb = (n, title, load) => ({ title, sheet: quiz(load), tv: `lessons/game/maggok-12/0${n}/` });
const gw = (n, title, sheet) => ({ title, sheet, tv: `lessons/game/maggok-34/0${n}/` });

export default [
  { app: 'picture-book', title: '꼬마 그림책 작가', unit: '차시', lessons: [
    pb(1, '로봇 친구에게 명령해요', () => import('../../../lessons/game/maggok-12/01/quiz.js')),
    pb(2, '내 주인공이 걸어요', () => import('../../../lessons/game/maggok-12/02/quiz.js')),
    pb(3, '한 번 더! 반복', () => import('../../../lessons/game/maggok-12/03/quiz.js')),
    pb(4, '처음·가운데·끝', () => import('../../../lessons/game/maggok-12/04/quiz.js')),
    pb(5, '말하고, 소리 내고, 표지', () => import('../../../lessons/game/maggok-12/05/quiz.js')),
    pb(6, '출판 기념회', () => import('../../../lessons/game/maggok-12/06/quiz.js')),
  ] },
  { app: 'game-workshop', title: '우리 게임 회사', unit: '차시', lessons: [
    gw(1, '다 같이 첫 게임', quiz(() => import('../../../lessons/game/maggok-34/01/quiz.js'))),
    gw(2, '내가 고른 게임', quiz(() => import('../../../lessons/game/maggok-34/02/quiz.js'))),
    gw(3, '내 게임 기획하기', own('gw3')),
    gw(4, '출시 날', own('gw4')),
  ] },
  // TV 교안이 아직 없는 과정(tv 를 적지 않으면 선생님 화면에 교안 단추가 안 나와요). 차시 이름은 앱의 네 단계예요
  { app: 'app-invent', title: '세상에 없던 앱 발명', unit: '차시', lessons: [
    { title: '앱 기획', sheet: own('ai1') },
    { title: '프롬프트', sheet: own('ai2') },
    { title: '만들기·고치기', sheet: own('ai3') },
    { title: '함께 해 보기', sheet: own('ai4') },
  ] },
];
