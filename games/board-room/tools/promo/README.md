# 보드게임 홍보영상 만드는 도구

매일 새벽 2시~6시(한국 시각)에만 돌려요. 6시 전에 모두 끄고 저장해요.

## 준비 (컴퓨터가 새로 켜졌을 때)
작업 폴더 `W` 를 저장소 밖에 만들고 이 폴더를 `W/promo` 로 복사해요.
- `W/fonts/` Jua-Regular.ttf (구글 글꼴, OFL)
- `W/py3/` 파이썬 가상환경: `pip install qwen-tts faster-whisper soundfile pyworld "setuptools<81" librosa pillow numpy`
- `W/cards/<게임id>.png` 게임 96개 그림 (`card.cjs`)
- `W/promo/` 에 `math-drill/tools/video` 의 `tts.py` `ending.py` 를 복사하고, `voice/` 는 `voice_ref/` 로 복사, `raw` `out` `voice` `t` 폴더 만들기
- 저장소 맨 위에서 `python3 -m http.server 8301`

## 차례
1. `plan.cjs` 에 대본과 움직임 쓰기. `node rec.cjs <이름> dry` 로 그림 없이 돌려 자막과 놀이 상태가 맞는지 보기 (`find.mjs` 는 이야기에 맞는 판 찾기)
2. 목소리: `VOICE=voice_ref/선생님.wav THREADS=3 python tts.py jobs.json voice` → 받아 적은 글을 보고 틀린 것만 다시 → `python prep.py`
3. `bash one.sh <이름>` 촬영, 세로, 가로, 표지. 26번은 다른 편을 찍은 뒤 `python room.py`
4. 화면을 눈으로 확인 → 드라이브 「앱 홍보 영상」의 SNS·유튜브 폴더에 「NN 앱 이름.mp4」 로 올리기 (7MB 안쪽)
5. `python docs.py` 문구 문서 두 개

## 지금까지 (2026-12-26)
- 대본 11편(26~36번)을 쓰고 10편의 움직임을 확인했어요. 끝난 영상은 아직 없어요.
- 목소리는 묶음 22개 중 12개쯤 나왔어요. `island_A` 는 자른 자리가 틀렸고 `maze_B` 의 「보물 찾았다」는 다시 만들어요. 섬 5번 줄은 `jobs2.json` 것을 써요.
- 목소리와 촬영을 함께 돌리면 느려요. 목소리를 먼저 끝내요.
- 26~36번이 끝나면 나머지 게임을 이어서 만들어요.

## 계정과 주소
- 인스타그램 `https://www.instagram.com/blockbit_edu/` (밑줄) · 유튜브 `https://www.youtube.com/@blockbit-edu` (하이픈)
- 홈페이지 `https://blockandbit.pages.dev/` · 게임 하나 `https://blockandbit.pages.dev/games/board-room/#<게임id>`
- 게임 주소는 `home/list.js` 의 「보드게임 놀이방」 줄이 병합된 뒤에 열려요.
