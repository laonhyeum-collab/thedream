# 보드게임 홍보영상 만드는 도구

매일 새벽 2시~6시(한국 시각)에만 돌려요. 6시 전에 모두 끄고 저장해요.

## 준비 (컴퓨터가 새로 켜졌을 때)
작업 폴더 `W` 를 저장소 밖에 만들고 이 폴더를 `W/promo` 로 복사해요.
- `W/fonts/` Jua-Regular.ttf (구글 글꼴, OFL)
- `W/py3/` 파이썬 가상환경: `pip install qwen-tts faster-whisper soundfile pyworld "setuptools<81" librosa pillow numpy`
- `W/cards/<게임id>.png` 게임 96개 그림 (`card.cjs`)
- `W/promo/` 에 `math-drill/tools/video` 의 `tts.py` `ending.py` 를 복사하고, `voice/` 는 `voice_ref/` 로 복사, `raw` `out` `voice` `t` 폴더 만들기
- 앱을 보여 주는 서버는 `rec.cjs` 가 촬영할 때만 스스로 켜고 꺼요 (저장소 자리가 다르면 `APP=` 으로 알려 주기)

## 차례
1. `plan*.cjs` 에 대본과 움직임 쓰기 (`plan.cjs` 가 나머지를 합쳐요). `node rec.cjs <이름> dry` 로 그림 없이 돌려 자막과 놀이 상태가 맞는지 보기. 로봇이 둘 수와 주사위는 `plan4.cjs` 의 `BOT` · `ROLL` 로 정해요
2. 목소리 일감 `jobsN.json` 을 만들고 `jobs.json` 에도 더하기 → `TURNS=2 VOICE=voice_ref/선생님.wav THREADS=4 python tts.py jobsN.json voice > ttsN.log`
3. `python runq.py` 를 함께 켜 두면 목소리가 다 된 편부터 촬영 · 세로 · 가로 · 표지 · 확인 그림(`t/<이름>.png`)까지 해요. 05:25 부터는 새로 시작하지 않아요. 26번은 다른 편을 찍은 뒤 `python room.py`
4. 받아 적은 글(ttsN.log)과 확인 그림을 눈으로 보고, 틀린 것만 다시. 숫자를 「1/4」처럼 적어 점수만 낮은 것은 괜찮아요
5. 드라이브 「앱 홍보 영상」의 SNS(세로) · 유튜브(가로, 표지) 폴더에 「NN 앱 이름.mp4」 로 올리기 (7MB 안쪽)
6. `SKIP=번호,번호 LAST=번호 python docs.py` 로 올린 편까지만 문구 문서 두 개 만들기 → `node chk.mjs` 로 이름과 주소 확인

주의: 이 폴더의 파이썬 파일 이름을 `queue.py` 처럼 기본 모듈과 같게 짓지 않아요. 다른 프로그램이 모두 멈춰요. 글꼴에는 「…」 「×」 가 없어서 `comp.py` 가 따로 그려요.

## 지금까지 (2026-12-28 새벽, 하는 중)
- 드라이브에 올린 편(세로·가로·표지): 26~44, 46~49, 51~66
- 대본과 올릴 글이 끝난 편: 26~122번 전부(plan*.cjs, docs.py·docs2.py). 모든 대본은 dry.sh 로 끝까지 돌아가는 것을 봤어요
- 남은 일: 45, 50, 67번부터 목소리 → 촬영 → 눈으로 확인 → 올리기
- 목소리 줄 `ttsq.sh N`, 촬영 줄 `runq2.py`, 확인 그림 `view.py 이름`, 편마다 크기와 sha 는 `sums.sh 이름`
- 표지는 문구와 그림이 맞는지도 보기. 안 맞으면 대본에 `shot: 1.4`(첫 장면)

## 계정과 주소
- 인스타그램 `https://www.instagram.com/blockbit_edu/` (밑줄) · 유튜브 `https://www.youtube.com/@blockbit-edu` (하이픈)
- 홈페이지 `https://blockandbit.pages.dev/` · 게임 하나 `https://blockandbit.pages.dev/games/board-room/#<게임id>`
