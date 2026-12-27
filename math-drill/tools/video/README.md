# 개념 영상 만들기

이어서 만드는 사람은 [이어받기.md](이어받기.md)를 먼저 읽어요.

- `say.js` — 대사(자막 | 읽는 말). 한 줄이 한 문장, 빈 줄이 다음 장면이에요.
- `scenes.js` — 장면마다 그림. `draw(t, b)` 에서 `t` 는 장면이 시작된 뒤 초, `b[i]` 는 i번째 문장이 시작되는 초예요.
- `tts.py` — 목소리. 한 장면을 통째로 말하게 하고 문장마다 잘라요. 받아쓰기로 다시 들어 보고 대본과 다르면 다시 만들어요.
- `build.mjs` — 목소리 · 그림 · 자막을 합쳐 `math-drill/video/<단원 id>.mp4` 와 표지 그림을 만들어요.

- `ending.py` — 말투 다듬기. 올라간 문장 끝을 가볍게 내리고, 밝기·빠르기를 숫자로 바꿔요(다시 녹음하지 않아도 돼요).

글과 그림은 모두 우리가 만들었고, 목소리는 컴퓨터 목소리예요 (Qwen3-TTS 1.7B, Apache-2.0). 본보기 `voice/선생님.wav` 하나를 모든 영상이 같이 써요 — 친절하고 강약이 분명한 선생님 말투로 새로 만든 목소리이고 실제 사람이 아니에요.

- 필요한 것: node, playwright, ffmpeg, python3 + `pip install qwen-tts faster-whisper soundfile`, 글꼴 `npm i --prefix <폴더> @fontsource/jua pretendard`
- 만들기: `WORK=<폴더> FONTS=<폴더>/node_modules node build.mjs m21_func` (단원을 안 쓰면 전부). 목소리는 `WORK/voice2` 에 남아서 대사가 바뀐 장면만 다시 만들어요. 소리 20초에 1분쯤 걸려요.
- 그림만 확인: `node build.mjs --preview m21_func` (목소리 없이도 돼요)

## 입체 영상 (3d 폴더)

- `units/<단원>.js` — 새 단원은 여기에 대본만 써요. 한 장면 = `say`(자막 | 읽는 말) + `items`(놓을 것 · 자리 · 나타나는 때). `units/index.js` 에 한 줄 더하면 끝이에요.
- `dsl.js` — 대본에서 쓰는 짧은 말 (글자 `T`, 표지판 `S`, 분수 `F`, 물건 `O`, 마지막 정리 `end`). `kit.js` — 물건 · 무대 · 움직임, `lib3d.js` — 아이들과 배경.
- 나타나는 때 `1.4` 는 「두 번째 문장이 시작되고 조금 뒤」예요. `low: 1` 이면 저학년용(말이 느리고 쉬는 시간이 길어요).
- 그림만 보기: `FONTS=… node preview3d.mjs e11_num1 <폴더> [장면]`
- 만들기: `WORK=<폴더> FONTS=… PYTHON=… node build3d.mjs e11_num1` (목소리만: 뒤에 `--voice`). 3분 영상에 5~6분쯤 걸려요.
- 입체 글자(`T`)는 `glyphs.json` 에 있는 글자만 쓸 수 있어요. 새 글자는 `glyphs.py` 에 더하고 다시 만들어요. 한글은 표지판(`S`)에 써요.
- 화면에 붙이기: `math-drill/js/videos.js` 의 `PLAN` 에 [영상 이름, 제목]을 더하고, 파일이 다 되면 `SOON` 에서 지워요.
- `tts.py` 는 다 된 장면에 `.ok` 를 남겨요. 도중에 멈춰도 이어서 만들어요. `확인 필요` 로 나온 장면은 직접 들어 보세요.

공식집은 `tools/formula` 에서 만들어요: `FONTS=… node build.mjs e1 <폴더>` (내용은 `books/`).

## 발음 검사
`tts.py`의 받아쓰기는 맞춤법대로 고쳐 적어서 「몫이」를 [몽비]로 읽어도 지나쳐요. 그래서 만든 뒤 `phone.py`로 한 번 더 들어요.
- `python phone.py 목록.json` (목록 = `[[소리 파일, 대본], …]`): 소리 나는 대로 적어서 표준 발음과 다른 낱말만 보여 줘요. `TH=1.8`은 얼마나 다르면 보여 줄지예요.
- 자꾸 틀리는 말은 `tts.py`의 `READ`에 소리 나는 대로 적어 둬요. 자막은 그대로예요.

## 여러 편을 차례로 만들기 (run 폴더)
`export WORK=<폴더> FONTS=<폴더>/node_modules PYTHON=<파이썬>` 을 한 뒤 순서대로 해요. 한 번에 하나씩만 돌려요(메모리).
1. `bash run/voice.sh e12_a e12_b` 목소리. `확인 필요`로 나온 장면은 `WORK/v1_<id>.log`를 봐요. 받아쓰기가 「12 빼기 6」을 「12-6」으로 적은 것처럼 뜻이 같으면 `WORK/voice2/<장면>.ok` 빈 파일을 만들어 통과시켜요. 다시 읽히려면 그 장면 파일을 다른 곳으로 옮겨요.
2. `bash run/plist.sh e12_a > 목록.json` 뒤에 `TH=1.8 THREADS=2 $PYTHON phone.py 목록.json` 발음 검사. 끝소리 「요」·「다」가 빠진 것, 「의」→「에」, ㅎ이 약한 것은 잘못이 아니에요.
3. `bash run/render.sh e12_a e12_b` 영상과 표지. 한 편에 5분쯤 걸려요.
4. 영상을 8장으로 나눠 눈으로 봐요: `ffmpeg -i x.mp4 -vf "fps=8/<길이>,scale=400:-1,tile=4x2" -frames:v 1 x.jpg`
5. 유튜브 문구: `youtube/data.py`에 제목·소개·태그를 더하고 `cd youtube && python3 make.py $WORK` → `out/<학년>.html`. `WORK/<id>.times.json`이 있는 영상만 되니, 새 단원만 남기고 만들어요.
써 본 판: Python 3.13, qwen-tts 0.1.1, faster-whisper 1.2.1, torch 2.16.0, transformers 4.57.3, pyworld 0.3.5

## 유튜브 연결 확인

`node math-drill/tools/video/youtube/check.mjs` 를 돌리면 채널에 올라온 영상이 「연결됨 · 예전 판 · 새로 올라옴」으로 나와요.
새로 올라온 것은 제목과 길이로 어느 편인지 확인하고 `home/list.js` 의 `YT` 에 넣어요. 우리 영상을 고친 뒤라면 유튜브 것이 예전 판이니 `YT` 에서 빼고 다시 올려 달라고 알려요.
