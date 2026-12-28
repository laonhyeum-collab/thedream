# 블록앤비트 공개용 홈페이지

첫 화면(섬)에서 놀이 · 수학 영상 · 문의로 들어가요. 로그인이 없고, 놀이 기록은 쓰는 기기에만 남아요.

- `list.js` 넣을 수 있는 앱 목록(새 앱은 여기에 한 줄). 보일지, 묶음, 순서는 선생님이 교실 관리 「앱 관리」에서 정해요.
- `build.mjs` 목록에 있는 앱의 화면 파일만 골라 `dist/` 로 옮겨요. `npm test` 가 다른 파일이 섞이지 않았는지 확인해요.
- `box/` 놀이상자(수업용 · 혼자 둘이): 한 묶음의 놀이를 모아 보여요. 앱 안의 「← 홈」「← 놀이상자」는 `pub.js` 가 붙여요.
- `functions/` Cloudflare 에서 도는 서버 쪽: `/api/home`(앱 목록), `/api/ask`(문의 받기).
- 수학 영상은 유튜브에 올라간 것(`list.js` 의 `YT`, 또는 교실 관리에 적은 주소)만 나와요. 영상 파일은 `dist` 에 넣지 않고, 없는 단원에는 「영상 곧 열려요」가 떠요.
- 문의와 앱 목록은 `hub/backend/Code.gs` 가 저장해요. 새 문의는 `ASK_MAIL` 메일로도 알려요. 문의함의 문의는 90일이 지나면 지워져요.

## Cloudflare Pages 설정
Root directory `home` · Build command `node build.mjs` · Build output directory `dist` · 프로젝트 이름 `blockandbit`

## 화면 시험
`tests/e2e.mjs` 맨 위에 준비하는 방법이 있어요.
