// 레고 스파이크 에센셜 10회차 (1/20) — 나만의 놀이기구 만들기
//   원본: 레고 공식 수업(코드·모델) + 학교 지도 계획서(순서·제목) + 놀이공원 짓기 지도안(활동)
//   글과 코드 블록을 고칠 때는 이 파일만 바꿔요(화면 코드는 그대로).
export default {
 "kit": "essential",
 "kitName": "에센셜",
 "grade": "1~2학년",
 "n": 10,
 "day": 5,
 "part": 2,
 "date": "1/20",
 "title": "나만의 놀이기구 만들기",
 "place": "opening",
 "model": "wheel",
 "words": [
  "설계",
  "고치기",
  "발표"
 ],
 "links": [
  [
   "레고 공식 수업 「가장 놀라운 놀이공원」",
   "https://education.lego.com/ko-kr/lessons/spikeessential-amazing-amusement-park/spikeessential-the-most-amazing-amusement-park/"
  ]
 ],
 "topic": [
  "놀이 미션 : 놀이공원 개장하기"
 ],
 "scenes": [
  {
   "kind": "cover",
   "mission": "놀이공원 개장하기"
  },
  {
   "kind": "code",
   "title": "지난 시간 코드",
   "tag": "모둠이 직접",
   "icons": true,
   "palette": [
    {
     "b": "motor",
     "i": "cw",
     "v": 1,
     "a": [
      "motor",
      1
     ]
    },
    {
     "b": "motor",
     "i": "ccw",
     "v": 1,
     "a": [
      "motor",
      -1
     ]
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
     "b": "wait",
     "v": 1,
     "a": [
      "pause",
      1
     ]
    },
    {
     "b": "light",
     "i": "on",
     "a": [
      "on",
      0
     ]
    },
    {
     "b": "light",
     "i": "off",
     "a": [
      "off",
      0
     ]
    },
    {
     "b": "loop",
     "v": 5,
     "in": []
    },
    {
     "b": "move",
     "i": "up",
     "v": 1,
     "a": [
      "go",
      1
     ]
    },
    {
     "b": "sound",
     "idea": true
    }
   ],
   "say": "배운 블록 중에서 2개 이상 골라요. 블록은 8개까지!",
   "memo": [
    "5일 동안 만든 작품 사진을 함께 보며 마무리해요."
   ]
  },
  {
   "kind": "mission",
   "title": "놀이 미션",
   "name": "놀이공원 개장하기",
   "text": "개장 점검표 3칸을 모두 통과해요.",
   "cards": [
    [
     "✅",
     "움직여요"
    ],
    [
     "✋",
     "멈춰요"
    ],
    [
     "🛟",
     "안전해요"
    ]
   ]
  },
  {
   "kind": "mission",
   "title": "개장식",
   "name": "놀이공원 개장식",
   "text": "우리 반 놀이공원 지도에 놀이기구를 놓고, 차례로 운행해요.",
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
    "다른 모둠 놀이기구에 ‘좋아요’ 스티커 붙여 주기",
    "고칠 점 1가지를 듣고, 1번 고쳐 보기"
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
    "이름 · 쓴 블록 · 고친 점을 한 줄씩 발표",
    "오늘 낱말 ‘설계 · 고치기 · 발표’을 넣어 한 문장 말하기"
   ],
   "memo": [
    "부품 정리: 키트 칸에 돌려놓고 허브 끄기 (5분)"
   ]
  },
  {
   "kind": "rubric",
   "title": "오늘 나는?",
   "rows": [
    "배운 블록 2개 이상으로 놀이기구를 만들었어요",
    "안 되는 부분을 찾아 1번 이상 고쳤어요",
    "개장식에서 우리 놀이기구를 소개했어요"
   ],
   "steps": false
  },
  {
   "kind": "end",
   "title": "수고했어요!",
   "next": "5일 과정 끝! 모두 멋졌어요"
  }
 ]
};
