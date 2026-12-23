# 개념 영상 만들기

- `say.js` — 대사(자막 | 읽는 말). 한 줄이 한 문장, 빈 줄이 다음 장면이에요.
- `scenes.js` — 장면마다 그림. `draw(t, b)` 에서 `t` 는 장면이 시작된 뒤 초, `b[i]` 는 i번째 문장이 시작되는 초예요.
- `tts.py` — 목소리. 한 장면을 통째로 말하게 하고 문장마다 잘라요. 받아쓰기로 다시 들어 보고 대본과 다르면 다시 만들어요.
- `build.mjs` — 목소리 · 그림 · 자막을 합쳐 `math-drill/video/<단원 id>.mp4` 와 표지 그림을 만들어요.

글과 그림은 모두 우리가 만들었고, 목소리는 컴퓨터 목소리예요 (Qwen3-TTS 0.6B, Apache-2.0, Sohee).

- 필요한 것: node, playwright, ffmpeg, python3 + `pip install qwen-tts faster-whisper soundfile`, 글꼴 `npm i --prefix <폴더> @fontsource/jua pretendard`
- 만들기: `WORK=<폴더> FONTS=<폴더>/node_modules node build.mjs m21_func` (단원을 안 쓰면 전부). 목소리는 `WORK/voice` 에 남아서 대사가 바뀐 장면만 다시 만들어요. 소리 20초에 1분쯤 걸려요.
- 그림만 확인: `node build.mjs --preview m21_func` (목소리 없이도 돼요)
