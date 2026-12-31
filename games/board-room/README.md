# 보드게임 놀이방

보드게임 96개를 한 페이지에서 고르는 앱이에요. `#게임이름`을 붙이면 그 게임이 바로 열려요(예: `index.html#yut`).
앱 모음(`site/index.html`)의 「보드게임」 묶음에 게임마다 카드로 올라가 있어요. 게임을 더하면 카드 한 줄과 `site/thumbs`·`site/qr` 그림도 넣어요.

- `g/<이름>.js` — 게임 하나. 규칙(`setup`·`moves`·`play`), 로봇(`bot`·`rate`), 화면에 놓을 물건 목록(`draw`)만 적어요.
- `js/app.js` — 고르기·시작·놀이·결과 화면, 가림막, 글쓰기 칸과 그림판
- `js/table.js` — 물건 목록을 3D로 그려요 · `js/places.js` — 바닥과 소품 펼치기 · `js/looks.js` — 게임마다 다른 모습(한 줄에 하나) · `js/skins.js` 무늬·판 · `js/props.js` 소품 · `js/robots.js` 로봇 옷
- `js/live.js` — 생동감(하늘빛·구름 그늘·먼지·바퀴 자국). `SCENES`에 적은 게임만 써요 · `js/parking.js`·`js/cars.js` — 「꽉 막힌 주차장」의 그림(선생님 말씀대로 차는 실제 차 비율로) · `js/scenes.js`(게임마다 바깥·판·소품·빛) · `js/models.js`(판 위의 물건) · `js/animals.js`·`js/things.js`(동물·나무·집·보물 모형) · `js/shapes.js`(모형 만드는 부품) · `js/surf.js`(모래·풀·돌·나무 결) · `생동감_검토.md` — 다음에 고칠 게임
- `js/core.js` — 섞기·로봇 생각 · `js/lexicon.js`·`js/korean.js` — 낱말 자료(큰 사전은 `games/word-house`의 것을 함께 써요)
- `js/list.js` — `node tools/make-list.mjs`가 `g/`를 읽어 만들어요. 게임을 더하면 다시 돌려요.
- 무대·소리·효과는 `hub/3d/`의 것을 써요.

## 시험

`npm test` — 모든 게임을 쉬움·보통·어려움으로 끝까지 해 보고, 화면에서 누를 수 있는 것이 규칙과 맞는지 살펴요.
게임 몇 개만 하려면 `G=yut,chess npm test`.

## 지키는 것

- 시중 게임의 이름·그림·문구는 쓰지 않아요. 학생이 쓴 글과 그림은 저장하지 않아요.
- 여러 명이 카드를 숨겨야 하는 게임(`secret`)은 차례마다 가림막이 나와요.
