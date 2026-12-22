// 레고 스파이크 에센셜 3회차 (1/15) — 빙글빙글 회전목마
//   원본: 레고 공식 수업(코드·모델) + 학교 지도 계획서(순서·제목) + 놀이공원 짓기 지도안(활동)
//   글과 코드 블록을 고칠 때는 이 파일만 바꿔요(화면 코드는 그대로).
export default {
 "kit": "essential",
 "kitName": "에센셜",
 "grade": "1~2학년",
 "n": 3,
 "day": 2,
 "part": 1,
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
  "조립[모터 위에 회전목마 조립]",
  "코딩[여러방향으로 돌리기]"
 ],
 "scenes": [
  {
   "kind": "cover",
   "goals": [
    "모터가 도는 방향을 바꿀 수 있어요.",
    "빠르기를 바꿔 느리게·빠르게 돌릴 수 있어요.",
    "회전목마를 더 재미있게 고칠 수 있어요."
   ]
  },
  {
   "kind": "talk",
   "title": "이야기 열기",
   "lines": [
    "손님들이 회전목마를 타고 싶대요!"
   ],
   "ask": [
    [
     "회전목마는 어느 쪽으로 돌까요?",
     "시계 방향이요!"
    ],
    [
     "반대로 돌면 어떨까요?",
     "거꾸로도 돌 수 있어요. 방향을 바꾸면 돼요!"
    ]
   ],
   "memo": [
    "아이들 예상 대답: 시계 방향이요! / 거꾸로 돌면 어지러워요! / 빨리 돌면 무서워요!"
   ]
  },
  {
   "kind": "build",
   "title": "만들기",
   "name": "회전목마",
   "parts": [
    [
     "모터",
     "맨 아래에서 빙글 돌아요."
    ],
    [
     "회전판",
     "모터 위에 얹어요. 양쪽 무게를 맞춰요."
    ],
    [
     "의자",
     "손님이 앉는 자리예요."
    ]
   ],
   "memo": [
    "조립 설명: SPIKE 앱의 공식 수업에서 열어요.",
    "역할: 조립 담당 · 부품 찾기 담당 · 점검 담당(2명 모둠은 점검을 함께) — 매일 바꿔요."
   ]
  },
  {
   "kind": "check",
   "title": "다 만들었나요?",
   "checks": [
    "회전판이 모터에 꽉 끼었나요?",
    "양쪽 손님 자리가 균형이 맞나요?",
    "돌 때 부딪치는 곳이 없나요?"
   ]
  },
  {
   "kind": "code",
   "title": "오늘의 코드",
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
   "kind": "try",
   "title": "바꿔 봐요",
   "icons": true,
   "items": [
    {
     "t": "거꾸로도 돌려요",
     "d": "시계 방향 2바퀴, 반대로 2바퀴!",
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
      },
      {
       "b": "motor",
       "i": "ccw",
       "v": 2,
       "a": [
        "motor",
        -2
       ]
      }
     ],
     "tag": "오늘의 블록 · 여러 방향"
    },
    {
     "t": "빠르게 돌려요",
     "d": "빠르기 블록을 바꿔요.",
     "blocks": [
      {
       "b": "start"
      },
      {
       "b": "speed",
       "i": "fast",
       "a": [
        "speed",
        2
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
     ],
     "tag": "빠르기"
    },
    {
     "t": "소리를 더하면?",
     "d": "2바퀴를 다 돌면 “딴따라~” 소리가 나요.",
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
      },
      {
       "b": "sound",
       "a": [
        "sound",
        "tada",
        "딴따라~"
       ],
       "idea": true
      }
     ],
     "tag": "공식 아이디어"
    }
   ]
  },
  {
   "kind": "end",
   "title": "잘했어요!",
   "next": "다음 시간 · 손님 맞춤 운행하기"
  }
 ]
};
