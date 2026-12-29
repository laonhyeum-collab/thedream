# 에듀랜드

로그인 없이 걸어 다니며 놀이를 고르는 공개용 놀이공원이에요. 공개용 홈페이지(`home/build.mjs`)에만 들어가요.

- `js/catalog.js` 구역 일곱 곳과 넣을 수 있는 놀이. 새 놀이는 한 줄 더하고 `site/thumbs/`에 그림을 넣어요
- `js/places.js` 섬과 테마 구역의 땅·건물·꾸밈 · `js/world.js` 걷기·카메라·이름표·말랑이 · `js/app.js` 화면 흐름
- 함께 쓰는 부품: `hub/3d/toy.js`(나무·풍선·상자), `hub/3d/heroes.js`(테마 건물)
- 무엇을 보일지는 `eduland-admin/`에서 정해요. 처음에는 닫혀 있고 모두 숨겨 있어요
- 시험: `npm test`, 그다음 `tests/e2e.mjs`(pc · phone · all · walk · closed)
