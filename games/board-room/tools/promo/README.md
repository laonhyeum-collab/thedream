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
5. 드라이브 「블록앤비트자료폴더」의 「보드게임」 폴더에(자리는 `docs/영상_만드는_법.md`) 「NN 앱 이름.mp4」 로 올리기 (7MB 안쪽)
6. `SKIP=번호,번호 LAST=번호 python docs.py` 로 올린 편까지만 문구 문서 두 개 만들기 → `node chk.mjs` 로 이름과 주소 확인

주의: 이 폴더의 파이썬 파일 이름을 `queue.py` 처럼 기본 모듈과 같게 짓지 않아요. 다른 프로그램이 모두 멈춰요. 글꼴에는 「…」 「×」 가 없어서 `comp.py` 가 따로 그려요.

## 맡는 창이 바뀌었어요 (2026-12-28)
- 보드게임 홍보영상도 「전체 앱 홍보 영상」 창이 이어서 만들어요. 기준은 그 창의 `docs/영상_만드는_법.md`
- 목소리(80편)와 촬영 기록은 드라이브 「앱 홍보 영상」의 「보드게임 영상 이어 만들기 재료」 파일에 있어요. 안의 `읽기.txt` 부터 보기. 74·80번 목소리는 다시 만들기

## 지금까지 (2026-12-28 새벽 끝)
- 드라이브에 올린 편(세로·가로·표지, 78편): 26~73, 75~79, 81~101, 105, 106, 108, 111
- 남은 편(19편): 74, 80, 102, 103, 104, 107, 109, 110, 112~122. 목소리(jobs11 나머지, jobs12) → 촬영 → 눈으로 확인 → 올리기
- 문구 문서 「00 보드게임 편 …」 두 개는 올린 78편만 담았어요(`SKIP=74,80,102,103,104,107,109,110 LAST=111 python3 docs.py`). 남은 편을 올리면 새로 만들기
- 대본과 올릴 글은 26~122번 전부 있어요(plan*.cjs, docs.py·docs2.py)
- 목소리 줄 `ttsq.sh N …`, 촬영 줄 `runq2.py`, 확인 그림 `trio.py 이름`(세로·장면·표지 한 장), 크기와 sha 는 `sums.sh 이름`
- `look.py`(촬영 줄이 함께 돌림)만 다시 하면 `view.py` 그림은 옛것이 남아요. 다시 찍은 편은 `view.py 이름` 먼저
- 로그 숫자만 믿지 말고 마지막 장면 원본을 크게 보기. 108은 빈칸 0으로 나왔지만 화면엔 빈칸이 남아 있었어요
- 표지는 문구와 그림이 맞는지도 보기. 안 맞으면 대본에 `shot: 1.4`(첫 장면)
- 「말랑 친구들」을 넣는 합치기는 `comp2.py 이름 v|h`(결과는 `out2/`, 그림은 main 의 `friends/img` 를 `fr/` 에 복사). 108번 견본만 만들었고, 78편에 넣을지는 선생님 답을 기다려요. 옛 이름 「떡 친구들」은 쓰지 않기

## 계정과 주소
- 인스타그램 `https://www.instagram.com/blockbit_edu/` (밑줄) · 유튜브 `https://www.youtube.com/@blockbit-edu` (하이픈)
- 홈페이지 `https://blockandbit.pages.dev/` · 게임 하나 `https://blockandbit.pages.dev/games/board-room/#<게임id>`
