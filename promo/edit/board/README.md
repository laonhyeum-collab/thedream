# 보드게임 영상 합치기

1. `games/board-room/tools/promo`로 게임 화면을 찍어요(`raw/<이름>.mp4`, `.json`).
2. `style.json`에 `[화면 틀, 색 묶음, 글꼴, 친구, 짝꿍, 한마디]`를 적어요. 이웃한 번호와 틀·색·친구가 겹치지 않게 해요.
3. `python prep.py <작업폴더> <촬영 폴더> <이름>`: 프레임, 소리, 대본 자료, QR을 만들어요.
4. `S=<작업폴더> node ../render.mjs bg_<이름>_v bg_<이름>_h` · 표지는 `bg_<이름>_h --cover`

틀: show(무대 조명) note(공책) comic(만화) road(놀이판 길) wave(꽉 찬 화면) stage(천막 무대) field(풀밭) card(카드 더미) split(비스듬한 두 색)
