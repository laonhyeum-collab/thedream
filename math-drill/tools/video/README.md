# 개념 영상 만들기

`scenes.js` 에 장면(말 · 그림)을 쓰면 `build.mjs` 가 목소리 · 그림 · 자막을 합쳐 `math-drill/video/<단원 id>.mp4` 와 표지 그림을 만들어요.
영상은 모두 우리가 쓴 글과 그림이에요. 목소리는 컴퓨터 목소리(edge-tts)예요.

- 필요한 것: node, playwright, ffmpeg, python3 + `pip install edge-tts`, 글꼴 `npm i --prefix <폴더> @fontsource/jua pretendard`
- 만들기: `FONTS=<폴더>/node_modules node build.mjs m21_func` (단원을 안 쓰면 전부)
- 장면 = `{ say: [자막 또는 [자막, 읽는 말]], draw(t, b) }` — `t` 는 장면이 시작된 뒤 초, `b[i]` 는 i번째 말이 시작되는 초
