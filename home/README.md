# 블록앤비트 공개용 홈페이지

첫 화면(노을 골목)의 간판을 눌러 수학 · 코딩 · 사고력 · 에듀랜드로 들어가요. 수학은 단원마다 개념 → 영상 → 놀이로 이어져요. 로그인이 없고, 놀이 기록은 쓰는 기기에만 남아요.

- `list.js` 넣을 수 있는 앱 목록(새 앱은 여기에 한 줄). 코딩 · 사고력 · 에듀랜드에 보일 놀이는 선생님이 관리자 앱(`eduland-admin/`)에서 정해요. 자료는 `STUFF` 에 한 줄씩 더해요.
- `build.mjs` 목록에 있는 앱의 화면 파일만 골라 `dist/` 로 옮겨요. `npm test` 가 다른 파일이 섞이지 않았는지 확인해요.
- `box/` 놀이상자(수업용 · 혼자 둘이): 한 묶음의 놀이를 모아 보여요. 앱 안의 「← 홈」「← 놀이상자」는 `pub.js` 가 붙여요.
- `img/st_*.webp` 골목 그림, `img/street.json` 간판과 전구 자리. 만드는 파일은 `tools/street/`: 저장소 맨 위에서 `python3 -m http.server 8765` 를 켜고, 작업 폴더에 네 파일과 three 의 `GLTFExporter.js`(이름 `exp.js`, three 주소는 `/games/entry-playground/vendor/three/three.module.min.js`)를 두고 `export.cjs main|phone|math|code|think` → `render.py v=… w=… h=… n=64 o=…`(Blender) → `post.py` 순서로 돌려요. 자리 값은 `render.py` 가 `*.map.json` 으로 적어요.
- `functions/` Cloudflare 에서 도는 서버 쪽: `/api/home`(앱 목록), `/api/ask`(문의 받기).
- 수학 영상은 유튜브에 올라간 것(`list.js` 의 `YT`, 또는 교실 관리에 적은 주소)만 나와요. 영상 파일은 `dist` 에 넣지 않고, 없는 단원에는 「영상 곧 열려요」가 떠요.
- 문의와 앱 목록은 `hub/backend/Code.gs` 가 저장해요. 새 문의는 `ASK_MAIL` 메일로도 알려요. 문의함의 문의는 90일이 지나면 지워져요.

## Cloudflare Pages 설정
Root directory `home` · Build command `node build.mjs` · Build output directory `dist` · 프로젝트 이름 `blockandbit`

## 화면 시험
`tests/e2e.mjs` 맨 위에 준비하는 방법이 있어요.
