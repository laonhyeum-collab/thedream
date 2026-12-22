// 레고 스파이크 에센셜 4회차 (1/15) — 빙글빙글 회전목마
//   원본: 레고 공식 수업(코드·모델) + 학교 지도 계획서(순서·제목) + 놀이공원 짓기 지도안(활동)
//   글과 코드 블록을 고칠 때는 이 파일만 바꿔요(화면 코드는 그대로).
export default {
 "kit": "essential",
 "kitName": "에센셜",
 "grade": "1~2학년",
 "n": 4,
 "day": 2,
 "part": 2,
 "date": "1/15",
 "title": "빙글빙글 회전목마",
 "place": "park",
 "model": "carousel",
 "words": [
  "방향",
  "빠르기",
  "돌다"
 ],
 "links": [
  [
   "레고 공식 수업 「클래식 회전 놀이기구」",
   "https://education.lego.com/ko-kr/lessons/spikeessential-amazing-amusement-park/spikeessential-classic-carousel/"
  ],
  [
   "유튜브 「Classic Carousel」 수업 영상",
   "https://www.youtube.com/watch?v=mOdQfHtljCA"
  ]
 ],
 "topic": [
  "놀이 미션 : 손님 맞춤 운행하기"
 ],
 "scenes": [
  {
   "kind": "cover",
   "mission": "손님 맞춤 운행하기"
  },
  {
   "kind": "code",
   "title": "지난 시간 코드",
   "tag": "레고 공식 코드",
   "icons": true,
   "stacks": [
    {
     "blocks": [
      {
       "b": "start"
      },
      {
       "b": "speed",
       "i": "mid",
       "a": [
        "speed",
        1
       ]
      },
      {
       "b": "motor",
       "i": "cw",
       "v": 2,
       "a": [
        "motor",
        2
       ]
      }
     ]
    }
   ],
   "say": "빠르기를 정하고, 시계 방향으로 2바퀴 돌려요.",
   "memo": [
    "처음부터 가장 빠르게 하면 부품이 떨어질 수 있어요. 보통 빠르기에서 시작해요.",
    "‘시계 방향’은 교실 시계를 가리키며 손으로 원을 그려 보여 줘요."
   ]
  },
  {
   "kind": "mission",
   "title": "놀이 미션",
   "name": "손님 맞춤 운행하기",
   "text": "손님 카드를 뽑고, 손님이 원하는 대로 돌려 주세요.",
   "cards": [
    [
     "🐢",
     "느리게"
    ],
    [
     "🐇",
     "빠르게"
    ],
    [
     "🔄",
     "거꾸로"
    ]
   ]
  },
  {
   "kind": "mission",
   "title": "모둠 대회",
   "name": "딱 3바퀴",
   "text": "회전목마가 정확히 3바퀴 돌고 멈추면 이겨요.",
   "win": true,
   "memo": [
    "모든 모둠이 같은 규칙, 같은 횟수로 해요.",
    "이긴 모둠보다 ‘어떻게 고쳐서 좋아졌는지’ 말한 모둠을 먼저 칭찬해요."
   ]
  },
  {
   "kind": "list",
   "title": "내 마음대로 바꾸기",
   "lead": "하나 이상 골라요",
   "items": [
    "방향을 번갈아 3번 바꾸기",
    "빠르기 3단계 만들기",
    "회전목마 지붕 꾸미기"
   ],
   "memo": [
    "키트 안 부품만 써요."
   ]
  },
  {
   "kind": "list",
   "title": "뽐내기",
   "lead": "우리 작품을 소개해요",
   "items": [
    "‘우리 회전목마는 ○○ 손님에게 좋아요’ 한 줄 소개",
    "오늘 낱말 ‘방향 · 빠르기 · 돌다’을 넣어 한 문장 말하기"
   ],
   "memo": [
    "부품 정리: 키트 칸에 돌려놓고 허브 끄기 (5분)"
   ]
  },
  {
   "kind": "rubric",
   "title": "오늘 나는?",
   "rows": [
    "방향 블록으로 도는 쪽을 바꿨어요",
    "빠르기 숫자로 느리게·빠르게를 만들었어요",
    "손님 카드에 맞는 운행을 골랐어요"
   ],
   "steps": false
  },
  {
   "kind": "end",
   "title": "수고했어요!",
   "next": "다음 시간 · 북극 썰매 여행"
  }
 ]
};
