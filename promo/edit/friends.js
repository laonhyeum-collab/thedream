// 말랑 친구들: 영상마다 누가, 언제, 어디서, 어떤 표정으로 나오는지. 그림은 friends/img (표정 smile·open·wow·cheer·cry)
// 장면 하나에 [장면 번호, 표정, {x, y(발끝), z(크기), t(장면 안 시작), d(길이), say(말풍선), bx, by, flip}] · 자리를 안 쓰면 앞의 것을 그대로 써요
// 같은 자리에 이어지면 표정만 바뀌고, 자리가 바뀌거나 쉬었다 나오면 다시 톡 튀어나와요
export const OPEN = ['race', 'mugung', 'signal', 'snow', 'five', 'lunch', 'star', 'word', 'pixel', 'brain', 'robot', 'math', 'park2', 'star2', 'word2', 'robot2', 'street2', 'brain2', 'claw', 'claw2', 'pixel2', 'mfact', 'mfact2'];   // 공개 홈페이지에 있는 앱
export const FR = {
  claw2: { who: 'wonsung', pal: 'daram',
    v: [[0, 'wow', { x: 930, y: 1895, z: 230, t: 0.3, d: 1.5, say: '두근두근', bx: 810, by: 1605 }], [1, 'cry'], [2, 'open'], [3, 'wow'], [4, 'wow'], [5, 'cheer']],
    h: [[0, 'wow', { x: 120, y: 1055, z: 215, t: 0.3, d: 1.5, say: '두근두근', bx: 250, by: 790 }], [1, 'cry'], [2, 'open'], [3, 'wow'], [4, 'wow'], [5, 'cheer']] },
  brain2: { who: 'so', pal: 'dak',
    v: [[0, 'wow', { x: 930, y: 1895, z: 230, t: 0.3, d: 1.5, say: '어떡해!', bx: 690, by: 1765 }], [1, 'wow'], [2, 'cheer'], [3, 'open'], [4, 'cheer'], [5, 'cheer']],
    h: [[0, 'wow', { x: 120, y: 1055, z: 215, t: 0.3, d: 1.5, say: '어떡해!', bx: 370, by: 930 }], [1, 'wow'], [2, 'cheer'], [3, 'open'], [4, 'cheer'], [5, 'cheer']] },
  street2: { who: 'gom', pal: 'goyang',
    v: [[0, 'open', { x: 935, y: 1895, z: 230, t: 0.3, d: 1.5, say: '나 알아!', bx: 820, by: 1610 }], [0, 'smile', { t: 2.7 }], [1, 'wow'], [2, 'smile'], [3, 'open'], [4, 'wow'], [5, 'cheer']],
    h: [[0, 'open', { x: 120, y: 1055, z: 215, t: 0.3, d: 1.5, say: '나 알아!', bx: 250, by: 790 }], [0, 'smile', { t: 2.7 }], [1, 'wow'], [2, 'smile'], [3, 'open'], [4, 'wow'], [5, 'cheer']] },
  robot2: { who: 'jwi', pal: 'tokki',
    v: [[0, 'open', { x: 930, y: 1895, z: 230, t: 0.3, d: 1.5, say: '성공이지!', bx: 800, by: 1600 }], [0, 'smile', { t: 2.7 }], [2, 'wow'], [3, 'cry'], [4, 'wow'], [5, 'open'], [6, 'cheer']],
    h: [[0, 'open', { x: 120, y: 1055, z: 215, t: 0.3, d: 1.5, say: '성공이지!', bx: 250, by: 770 }], [0, 'smile', { t: 2.7 }], [2, 'wow'], [3, 'cry'], [4, 'wow'], [5, 'open'], [6, 'cheer']] },
  word2: { who: 'goyang', pal: 'yang',
    v: [[0, 'open', { x: 930, y: 1890, z: 240, t: 1.2, d: 1.8, say: '보인다!', bx: 690, by: 1750 }], [0, 'smile', { t: 3 }], [1, 'cry'], [2, 'open'], [2, 'cheer', { t: 1.9 }], [3, 'wow'], [4, 'open'], [4, 'cheer', { t: 1.7 }], [5, 'cheer']],
    h: [[0, 'open', { x: 120, y: 1055, z: 215, t: 1.2, d: 1.8, say: '보인다!', bx: 260, by: 770 }], [0, 'smile', { t: 3 }], [1, 'cry'], [2, 'cheer', { t: 1.9 }], [3, 'wow'], [4, 'cheer', { t: 1.7 }], [5, 'cheer']] },
  star2: { who: 'yong', pal: 'yang',
    v: [[0, 'open', { x: 165, y: 1890, z: 250, t: 1.8, d: 1.8, say: '육십이라고?', bx: 500, by: 1755 }], [0, 'wow', { t: 3.9 }], [1, 'cry', { t: 0.6 }], [2, 'wow', { t: 1 }], [3, 'cheer'], [4, 'smile'], [5, 'cheer', { t: 1.1 }]],
    h: [[0, 'open', { x: 120, y: 1055, z: 215, t: 1.8, d: 1.8, say: '육십이라고?', bx: 300, by: 770 }], [0, 'wow', { t: 3.9 }], [1, 'cry', { t: 0.6 }], [2, 'wow', { t: 1 }], [3, 'cheer'], [4, 'smile'], [5, 'cheer', { t: 1.1 }]] },
  park2: { who: 'gae', pal: 'dwaeji',
    v: [[0, 'open', { x: 940, y: 1890, z: 250, t: 0.2, d: 2, say: '빵빵! 비켜요!', bx: 780, by: 1600 }], [0, 'wow', { t: 2.2 }], [2, 'cry', { x: 140, y: 1890, z: 240, t: 0.7 }], [3, 'smile'], [4, 'cheer'], [6, 'cheer', { x: 940, y: 1890, z: 250 }]] },
  five: { who: 'dak', pal: 'horang',
    v: [[0, 'open', { x: 128, y: 1590, z: 285, t: 0.35, d: 2.3, say: '땡은 내가 먼저!', bx: 330, by: 1215 }], [0, 'smile', { t: 2.65 }], [1, 'cheer'], [2, 'wow'], [3, 'cheer'], [4, 'wow'], [5, 'cry'], [6, 'wow'], [7, 'cheer']],
    h: [[0, 'open', { x: 270, y: 960, z: 400, t: 0.35, d: 2.3, say: '땡은 내가 먼저!', bx: 330, by: 500 }], [0, 'smile', { t: 2.65 }], [1, 'open'], [2, 'cheer'], [3, 'wow'], [4, 'cheer'], [5, 'wow'], [6, 'cry'], [7, 'wow'], [8, 'cheer']] },
  snow: { who: 'peng', pal: 'tokki', h: [[0, 'open', { x: 255, y: 1050, z: 330, t: 0.35, d: 2.3, say: '눈 크게 떠요!', bx: 265, by: 700 }], [0, 'smile', { t: 2.65 }], [1, 'wow', { z: 235, y: 1062 }], [2, 'cheer'], [3, 'wow'], [4, 'cheer'], [5, 'wow'], [6, 'cheer'], [7, 'smile', { z: 205, y: 1070 }]] },
  lunch: { who: 'daram', pal: 'gom',
    v: [[0, 'open', { x: 950, y: 1885, z: 230, t: 0.3, d: 2, say: '쉿, 들어 봐요!', bx: 780, by: 1610 }], [1, 'cheer', { t: 5.8 }], [2, 'wow', { t: 0, d: 1.4 }], [2, 'cheer', { t: 3 }]],
    h: [[0, 'open', { x: 1765, y: 1010, z: 320, t: 0.3, d: 2, say: '쉿, 들어 봐요!', bx: 1650, by: 650 }], [1, 'smile'], [1, 'cheer', { t: 5.8 }], [2, 'wow', { d: 1.6 }], [2, 'cheer', { t: 4.4 }], [3, 'smile'], [3, 'cheer', { t: 2.8 }]] },
  star: { who: 'yong', pal: 'yang',
    v: [[0, 'open', { x: 160, y: 1290, z: 290, t: 0.9, d: 2.2, say: '나도 셈할래!', bx: 280, by: 850 }], [0, 'smile', { t: 3.1 }], [1, 'cheer', { x: 180, y: 1880, z: 260 }], [2, 'wow', { x: 160, y: 1290, z: 290 }], [3, 'cheer', { x: 180, y: 1880, z: 260 }], [4, 'wow', { x: 160, y: 1290, z: 290 }]],
    h: [[0, 'open', { x: 210, y: 1050, z: 310, t: 0.9, d: 2.2, say: '나도 셈할래!', bx: 280, by: 690 }], [0, 'smile', { t: 3.1 }], [1, 'cheer'], [2, 'wow'], [3, 'cheer'], [4, 'smile', { x: 1770, y: 1060, z: 250 }], [5, 'wow', { x: 210, y: 1050, z: 310 }]] },
  word: { who: 'goyang', pal: 'yang',
    v: [[0, 'open', { x: 170, y: 1770, z: 290, t: 0.3, d: 1.85, say: '하나 찾았다!', bx: 620, by: 1690 }], [0, 'smile', { t: 2.15 }], [1, 'cheer', { x: 135, y: 1895, z: 220 }], [2, 'smile'], [3, 'wow'], [4, 'cheer'], [5, 'cheer']],
    h: [[0, 'open', { x: 195, y: 1045, z: 330, t: 1.2, d: 2.2, say: '찾았다!', bx: 190, by: 690 }], [0, 'smile', { t: 3.4 }], [1, 'cheer', { z: 300 }], [2, 'smile'], [3, 'wow'], [4, 'cheer'], [5, 'cheer']] },
  pixel: { who: 'peng', pal: 'gom',
    v: [[2, 'open', { x: 945, y: 1770, z: 250, t: 0.5, d: 2.2, say: '안녕!', bx: 940, by: 1480 }], [2, 'smile', { t: 2.7 }], [3, 'cheer'], [4, 'wow'], [5, 'smile'], [7, 'wow'], [8, 'cheer']],
    h: [[2, 'open', { x: 325, y: 1060, z: 270, t: 0.5, d: 2.4, say: '안녕!', bx: 325, by: 775 }], [2, 'smile', { t: 2.9 }], [3, 'cheer'], [4, 'wow'], [5, 'smile'], [7, 'wow'], [8, 'cheer']] },
  mfact: { who: 'dwaeji', pal: 'byeong',
    v: [[0, 'open', { x: 190, y: 1880, z: 320, t: 0.3, say: '둠칫!', bx: 180, by: 1560 }], [1, 'smile', { x: 170, y: 1885, z: 270 }], [2, 'cheer'], [3, 'wow'], [4, 'cheer'], [5, 'wow'], [6, 'cheer'], [7, 'wow'], [8, 'cheer']],
    h: [[0, 'open', { x: 330, y: 1030, z: 400, t: 0.3, say: '둠칫!', bx: 330, by: 610 }], [1, 'smile', { x: 1700, y: 1005, z: 250 }], [2, 'cheer'], [3, 'wow'], [4, 'cheer'], [5, 'wow'], [6, 'cheer'], [7, 'wow'], [8, 'cheer']] },
  street: { who: 'gae', pal: 'goyang',
    v: [[0, 'open', { x: 180, y: 1880, z: 270, t: 0.4, d: 2.3, say: '호떡 하나요!', bx: 560, by: 1740 }], [1, 'wow'], [2, 'cry', { t: 1.4 }], [3, 'cheer'], [4, 'wow', { t: 1.2 }], [5, 'cheer'], [6, 'cheer']],
    h: [[0, 'open', { x: 300, y: 1040, z: 370, t: 0.4, d: 2.3, say: '호떡 하나요!', bx: 330, by: 620 }], [5, 'cheer', { x: 300, y: 1065, z: 230 }], [6, 'cheer'], [7, 'cheer', { y: 1040, z: 330 }]] },
  yard: { who: 'wonsung', pal: 'horang',
    v: [[0, 'open', { x: 540, y: 1840, z: 340, t: 0.5, d: 2.4, say: '나는 99까지!', bx: 540, by: 1500 }], [0, 'wow', { t: 2.9 }], [1, 'open', { x: 540, y: 1720, z: 360, who: 'byeong' }], [3, 'smile', { who: 'tokki' }], [5, 'wow', { who: 'horang' }], [7, 'cheer', { who: 'wonsung' }]],
    h: [[0, 'open', { x: 1640, y: 850, z: 380, t: 0.5, d: 2.4, say: '나는 99까지!', bx: 1620, by: 440 }], [0, 'wow', { t: 2.9 }], [1, 'open', { x: 1560, y: 980, z: 420, who: 'byeong' }], [4, 'smile', { who: 'tokki' }], [7, 'wow', { who: 'horang' }], [10, 'cheer', { who: 'wonsung' }]] },
  brain: { who: 'so', pal: 'horang',
    v: [[0, 'wow', { x: 190, y: 1600, z: 300, t: 2.2, d: 2.2, say: '꿀꺽…', bx: 250, by: 1235 }], [4, 'wow', { x: 260, y: 1480, z: 360 }], [4, 'wow', { x: 820, who: 'horang', flip: true }]],
    h: [[0, 'wow', { x: 260, y: 940, z: 310, t: 2.2, d: 2.2, say: '꿀꺽…', bx: 290, by: 590 }], [5, 'wow', { x: 200, y: 940, z: 340 }], [5, 'wow', { x: 1720, who: 'horang', flip: true }]] },
  robot: { who: 'jwi', pal: 'daram',
    v: [[0, 'open', { x: 170, y: 1890, z: 270, t: 0.4, d: 2.2, say: '돌아가야 할걸?', bx: 610, by: 1760 }], [1, 'cry'], [2, 'open'], [3, 'cry'], [4, 'open'], [5, 'wow', { d: 2.4 }], [5, 'cheer', { t: 2.4 }]],
    h: [[0, 'open', { x: 1720, y: 1055, z: 290, t: 0.4, d: 2.2, say: '돌아가야 할걸?', bx: 1420, by: 860 }], [2, 'open'], [4, 'open'], [5, 'wow', { d: 2.4 }], [5, 'cheer', { t: 2.4 }]] },
  world: { who: 'tokki', pal: 'gae',
    v: [[0, 'open', { x: 540, y: 1620, z: 420, t: 0.3, d: 1.5, say: '우리 같이 놀자!', bx: 540, by: 1180 }], [1, 'smile', { x: 930, y: 1690, z: 240 }], [2, 'cheer'], [3, 'open']],
    h: [[0, 'open', { x: 1560, y: 1010, z: 420, t: 0.3, d: 1.5, say: '우리 같이 놀자!', bx: 1660, by: 570 }], [1, 'smile', { x: 1836, y: 1062, z: 215 }], [2, 'cheer'], [3, 'open'], [4, 'wow']] },
  island: { who: 'girin', pal: 'mal',
    v: [[0, 'open', { x: 190, y: 1850, z: 290, t: 0.5, d: 2.3, say: '나도 등교할래!', bx: 610, by: 1690 }], [0, 'smile', { t: 2.8 }], [2, 'cheer'], [3, 'wow'], [4, 'open'], [5, 'wow']],
    h: [[0, 'open', { x: 170, y: 1050, z: 310, t: 0.5, d: 2.3, say: '나도 등교할래!', bx: 350, by: 690 }], [0, 'smile', { t: 2.8 }], [1, 'cheer'], [2, 'cheer'], [3, 'wow'], [4, 'open'], [5, 'wow']] },
  math: { who: 'yang', pal: 'gom',
    v: [[0, 'open', { x: 925, y: 1790, z: 260, t: 0.4, d: 2.3, say: '시간 잴게요!', bx: 780, by: 1490 }], [0, 'smile', { t: 2.7 }], [1, 'wow'], [2, 'cheer'], [3, 'smile'], [4, 'open']],
    h: [[0, 'open', { x: 135, y: 1060, z: 280, t: 0.4, d: 2.3, say: '시간 잴게요!', bx: 330, by: 730 }], [0, 'smile', { t: 2.7 }], [1, 'wow'], [2, 'cheer'], [3, 'smile'], [4, 'open']] },
  chef: { who: 'gom', pal: 'dwaeji',
    v: [[0, 'cry', { x: 540, y: 1840, z: 360, t: 0.4, d: 2.2, say: '꼬르륵…', bx: 540, by: 1455 }], [0, 'smile', { t: 2.6 }], [1, 'open', { x: 935, y: 1890, z: 250 }], [2, 'wow', { d: 0.8 }], [2, 'cheer', { t: 0.8 }], [3, 'smile'], [4, 'open']],
    h: [[0, 'cry', { x: 1770, y: 1060, z: 260, t: 0.4, d: 2.2, say: '꼬르륵…', bx: 1760, by: 740 }], [0, 'smile', { t: 2.6 }], [1, 'open'], [2, 'wow', { d: 0.8 }], [2, 'cheer', { t: 0.8 }], [3, 'smile'], [4, 'open'], [5, 'cheer']] },
  guide: { who: 'byeong', pal: 'so',
    v: [[0, 'open', { x: 540, y: 1850, z: 350, t: 0.5, d: 2.6, say: '저요, 저요!', bx: 540, by: 1500 }], [0, 'cry', { t: 3.1 }], [2, 'open', { x: 925, y: 1890, z: 260 }], [3, 'wow'], [4, 'cheer'], [5, 'smile']],
    h: [[0, 'open', { x: 960, y: 1040, z: 360, t: 0.5, d: 2.6, say: '저요, 저요!', bx: 960, by: 640 }], [0, 'cry', { t: 3.1 }], [2, 'open', { x: 1775, y: 1060, z: 270 }], [3, 'wow'], [4, 'cheer'], [5, 'smile']] },
  lessons: { who: 'dak', pal: 'yang',
    v: [[0, 'open', { x: 230, y: 1850, z: 390, t: 0.4, d: 2.3, say: '꼬끼오!', bx: 660, by: 1640 }], [0, 'smile', { t: 2.7 }], [1, 'cry'], [3, 'wow'], [4, 'smile'], [5, 'cheer']],
    h: [[0, 'open', { x: 210, y: 1040, z: 330, t: 0.4, d: 2.3, say: '꼬끼오!', bx: 240, by: 670 }], [0, 'smile', { t: 2.7 }], [1, 'cry', { x: 140, z: 240 }], [3, 'wow', { x: 150, z: 270 }], [4, 'smile'], [5, 'cheer']] },
  book: { who: 'tokki', pal: 'girin',
    v: [[0, 'open', { x: 180, y: 1880, z: 280, t: 0.5, d: 2.3, say: '옛날 옛날에…', bx: 590, by: 1740 }], [0, 'smile', { t: 2.8 }], [1, 'smile'], [2, 'wow'], [3, 'open'], [4, 'cheer']],
    h: [[0, 'open', { x: 130, y: 1060, z: 270, t: 0.5, d: 2.3, say: '옛날 옛날에…', bx: 470, by: 1000 }], [0, 'smile', { t: 2.8 }], [1, 'smile'], [2, 'wow'], [3, 'open'], [4, 'smile'], [5, 'cheer']] },
  shop: { who: 'horang', pal: 'wonsung',
    v: [[0, 'open', { x: 170, y: 1880, z: 280, t: 0.4, d: 2.2, say: '뭐가 나올까?', bx: 300, by: 1590 }], [0, 'wow', { t: 2.6 }], [1, 'wow'], [2, 'smile'], [3, 'cheer']],
    h: [[0, 'open', { x: 1785, y: 1060, z: 270, t: 0.4, d: 2.2, say: '뭐가 나올까?', bx: 1450, by: 1000 }], [0, 'wow', { t: 2.6 }], [1, 'wow'], [2, 'smile'], [3, 'cheer'], [4, 'open', { x: 135, y: 1062, z: 240 }]] },
  invent: { who: 'mal', pal: 'jwi',
    v: [[0, 'open', { x: 540, y: 1895, z: 300, t: 1.3, d: 2.4, say: '특종이에요!', bx: 880, by: 1745 }], [0, 'smile', { t: 3.7 }], [1, 'wow'], [2, 'smile'], [3, 'cheer']],
    h: [[0, 'open', { x: 1730, y: 806, z: 270, t: 1.3, d: 2.4, say: '특종이에요!', bx: 1650, by: 480 }], [0, 'smile', { t: 3.7 }], [1, 'wow'], [2, 'smile'], [3, 'open'], [4, 'cheer']] },
  myapp: { who: 'goyang', pal: 'gae',
    v: [[0, 'open', { x: 540, y: 1560, z: 400, t: 0.3, d: 2, say: '쉿, 톡 왔어요!', bx: 540, by: 1130 }]],
    h: [[0, 'open', { x: 170, y: 1040, z: 310, t: 0.35, d: 2.3, say: '톡 왔어요!', bx: 240, by: 680 }], [0, 'smile', { t: 2.65, d: 6 }], [0, 'wow', { t: 8.65, d: 5 }], [0, 'smile', { t: 13.65, d: 7 }], [0, 'cheer', { t: 20.65 }], [1, 'cheer', { x: 180, y: 1060, z: 270 }]] },
  comfort: { who: 'dwaeji', pal: 'peng',
    v: [[0, 'open', { x: 540, y: 1885, z: 350, t: 0.4, d: 2.3, say: '배고파요!', bx: 540, by: 1545 }], [1, 'wow', { x: 930, y: 1890, z: 260 }], [2, 'cheer'], [3, 'wow'], [4, 'cheer'], [5, 'wow'], [6, 'cheer']],
    h: [[0, 'open', { x: 1790, y: 1050, z: 290, t: 0.4, d: 2.3, say: '배고파요!', bx: 1690, by: 720 }], [1, 'wow', { x: 1805, y: 915, z: 220 }], [2, 'cheer', { x: 1795, y: 1050, z: 250 }], [3, 'wow', { x: 1805, y: 915, z: 220 }], [4, 'cheer', { x: 1795, y: 1050, z: 250 }], [5, 'wow', { x: 1805, y: 915, z: 220 }], [6, 'cheer', { x: 1795, y: 1050, z: 250 }], [7, 'wow', { x: 1805, y: 915, z: 220 }], [8, 'cheer', { x: 1795, y: 1050, z: 250 }]] },
};
const cl = (x) => Math.max(0, Math.min(1, x)), back = (k) => { k = cl(k); return 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2; };
export async function load(E, key) { const F = FR[key]; if (!F) return; for (const w of new Set([F.who, F.pal, ...[...F.v || [], ...F.h || []].map((q) => q[2]?.who)].filter(Boolean))) for (const m of ['smile', 'open', 'wow', 'cheer', 'cry']) await E.img(`fr_${w}_${m}`, `/repo/friends/img/${w}-${m}.webp`); }
// 장면 번호로 적은 것을 영상 전체의 초로 바꾸고, 튀어나올 때 소리도 넣어요
// 보드게임 편: 대본과 촬영 기록을 보고 친구의 표정을 정해요
export function board(mod, key, v) {
  const [P, R] = mod.data(), c = mod.cues(v), at = { x: c.x, y: c.y, z: c.z }, m = R.marks, L = [], bad = /넘었|이었어요|가라앉|풍덩|달라요|틀렸/;
  const talk = v ? { bx: c.x + 420, by: c.y - 150 } : { bx: c.tcx + 130, by: c.y - 200 };
  m.forEach((q, i) => { const s0 = q[1], e = m[i + 1]?.[1] ?? R.n / 30, ev = []; if (i === 0) ev.push([0.3, 2.4, 'open']);
    if (i === m.length - 1) ev.push([Math.max(s0, 2.4), e, 'cheer']); else { if ((P.cd || []).includes(i)) ev.push([Math.max(s0, q[2] - 3), e, 'wow']); for (const [t, x] of R.shouts || []) if (t >= s0 && t < e) ev.push([t, Math.min(e, t + 1.6), bad.test(x) ? 'cry' : 'cheer']); }
    ev.sort((a, b) => a[0] - b[0]); let t = i === 0 ? 0.3 : s0; const put = (a, b, mm, o = {}) => { if (b - a > 0.12) L.push([i, mm, { ...(i || L.length ? {} : at), t: a - s0, d: b - a, ...o }]); };
    for (const [a, b, mm] of ev) { if (a < t && mm !== 'open') { if (b <= t) continue; } const a1 = Math.max(a, t); put(t, a1, 'smile'); put(a1, Math.min(b, e), mm, mm === 'open' ? { say: P.say, ...talk } : {}); t = Math.min(b, e); } put(t, e, 'smile'); });
  FR[key] = { who: P.who, pal: P.pal2, [v ? 'v' : 'h']: L, end: v ? undefined : undefined };
}
export function plan(key, V, v) {
  const F = FR[key]; if (!F) return; let pos = {}, last; const L = [];
  for (const [i, m, o = {}] of F[v ? 'v' : 'h']) { const s = V.sc[i]; if (!s) throw new Error(`친구 장면 없음 ${i}`); const { t = 0, d, say, bx, by, ...p } = o; pos = { ...pos, ...p }; const a = s.t0 + t, b = Math.min(s.t0 + s.d, d ? a + d : 1e9), join = last && Math.abs(last.b - a) < 0.05 && last.x === pos.x && last.y === pos.y; L.push(last = { ...pos, m, a, b, say, bx, by, w: pos.who || F.who, a0: join ? last.a0 : a }); if (!join) V.aud.sfx.push(['pop', a, 0.8]); }
  L.forEach((q, i) => { q.out = !(L[i + 1] && L[i + 1].a0 === q.a0); }); const e = V.sc.at(-1), z = v ? 270 : 290, ea = e.t0 + 0.75, P = F.end?.[v ? 'v' : 'h'] || (v ? [[918, 742], [165, 742]] : [[1395, 1010], [1650, 1010]]);
  [F.who, F.pal].forEach((w, i) => { if (!w || !P[i]) return; const a = ea + i * 0.18; L.push({ x: P[i][0], y: P[i][1], z: P[i][2] || z, m: 'cheer', a, b: 1e9, a0: a, w }); V.aud.sfx.push(['pop2', a, 0.7]); }); V.fr = L;
}
export function draw(g, V, T) {
  if (!V.fr || g.want) return; const c = g.c, bub = [];
  for (const q of V.fr) { if (T < q.a || T >= q.b) continue; const n = T - q.a0, mt = T - q.a, hide = q.out ? cl((q.b - T) / 0.14) : 1, s = back(n / 0.32) * hide; if (s <= 0) continue;
    const hop = q.m === 'cheer' ? Math.abs(Math.sin(mt * 6.4)) : q.m === 'open' ? Math.abs(Math.sin(mt * 5)) * 0.45 : 0, sq = q.m === 'wow' ? 0.1 * Math.max(0, 1 - mt / 0.3) : (1 - hop) * (q.m === 'cheer' ? 0.05 : 0.02), tilt = q.m === 'cry' ? Math.sin(mt * 22) * 0.02 : Math.sin(T * 2.3) * 0.05, z = q.z;
    c.save(); c.globalAlpha *= 0.2 * hide; c.fillStyle = '#2b1a10'; c.beginPath(); c.ellipse(q.x, q.y - 4, z * 0.3 * (1 - hop * 0.3), z * 0.05, 0, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(q.x, q.y - hop * z * 0.16); c.rotate(tilt); c.scale(s * (1 + sq) * (q.flip ? -1 : 1), s * (1 - sq)); g.image(`fr_${q.w}_${q.m}`, { x: -z / 2, y: -z * 0.86, w: z, h: z }); c.restore(); if (q.say) bub.push([q, mt, hide]); }
  for (const [q, t, hide] of bub) { const k = back((t - 0.12) / 0.25) * hide; if (k <= 0) continue; const sz = g.v ? 62 : 60, w = g.wid(q.say, sz, 'Jua', 400) + 84, h = sz * 1.9, x = Math.max(w / 2 + 24, Math.min(g.W - w / 2 - 24, q.bx ?? q.x)), y = q.by ?? q.y - q.z - 30;
    g.at(x, y, k, 0, () => { const tx = Math.max(-w / 2 + 60, Math.min(w / 2 - 60, q.x - x)); c.save(); c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * 0.42); c.moveTo(tx - 26, h / 2 - 4); c.lineTo(tx - 4, h / 2 + 38); c.lineTo(tx + 26, h / 2 - 4); c.fill(); c.restore(); g.text(q.say, 0, 3, sz, { f: 'Jua', wt: 400, col: '#3a2a1e' }); }); }
}
