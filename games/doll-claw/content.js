/* 인형뽑기 내용 파일. 뽑기 항목은 앱 첫 화면에서 선생님이 직접 적어요.
   여기서는 난이도(기계) 세 대만 바꿔요. 세 대 모두 처음부터 열려 있어요.
     level  난이도 이름     note  짧은 설명
     grip   집게가 잡아 주는 폭 (0.3 까다로움 ~ 0.9 넉넉함). 이 안에 맞추면 꼭 잡혀요
     speed  집게 빠르기     sway  집게 흔들림 (0 ~ 1)
     guide  2 = 내려갈 자리 + 잘 맞으면 초록 · 1 = 내려갈 자리만 · 0 = 도움 없음
     grow   연달아 몇 번 놓치면 집게가 커지는지 (0 = 안 커짐)
     toys   들어가는 인형 모양 (js/dolls.js). 말랑 친구들은 friends/friends.js 의 이름표
     count  기계 안 인형 수 (세로로 긴 화면은 [둘째 수])   size 인형 크기. 수를 늘리면 크기를 줄여야 넘치지 않아요 */
window.CONTENT = {
  machines: [
    { id: "animal", level: "쉬움", name: "말랑 친구들", note: "잘 맞추면 초록 불이 켜져요", grip: 0.82, speed: 210, sway: 0.1, guide: 2, grow: 2, size: 58, count: [9, 12],
      cabinet: "#e2442f", wall: "#a9dcc6", trim: "#ffd257", toys: ["tokki", "gom", "goyang", "peng", "byeong", "dwaeji", "gae", "daram", "jwi", "so", "horang", "yong", "baem", "mal", "yang", "wonsung", "dak", "girin"] },
    { id: "snack", level: "보통", name: "분식 친구들", note: "인형이 많고 집게가 빨라요", grip: 0.56, speed: 280, sway: 0.5, guide: 1, grow: 3, size: 49, count: [14, 18],
      cabinet: "#f2a922", wall: "#ffe3b8", trim: "#e2442f", toys: ["tteok", "gimbap", "eomuk", "mandu", "egg", "shrimp", "ramen", "bungeo"] },
    { id: "sea", level: "어려움", name: "바다 친구들", note: "인형이 가득! 내려갈 자리를 안 알려 줘요", grip: 0.4, speed: 340, sway: 1, guide: 0, grow: 0, size: 43, count: [19, 25],
      cabinet: "#2fa58a", wall: "#ffc9b3", trim: "#ffd257", toys: ["octopus", "whale", "crab", "turtle", "puffer", "jelly", "seal", "star"] }
  ]
};
