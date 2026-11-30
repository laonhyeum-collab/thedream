# 엔트리 게임 놀이마당

아이들이 엔트리로 만든 게임을 「우리 반 놀이마당」에 걸어, 로그인 없이 주소(QR)만으로 들어와 돌아다니며 친구 게임을 해 보는 웹 공간이에요.

- `index.html` 학생: 자동 별명(예: 주황 여우 7)+픽셀 동물 → 마당 16칸 지도 → 마당에 들어가면 엔트리 게임 실행(플레이 전용)
  - 위 「🟢 지금 N명 함께」, 오른쪽 친구 목록·있는 곳, 마당마다 「N명 노는 중」 (3초마다)
  - 👍 재미있어요(작품마다 한 번) · 오늘 인기 마당 3개 · 글 댓글 없음
- `teacher.html` 선생님: .ent 파일 여러 개 끌어다 놓기(파일 이름 앞 번호 → 마당 번호), 제목·번호 고치기, 안 열리는 작품은 엔트리 공유 링크로 걸기, 학생 주소·QR
- `backend/` 우리 반 저장소(Apps Script) — 설치는 [backend/README.md](backend/README.md)
- `vendor/` 엔트리 공개 엔진 entryjs(@entrylabs/entry 4.0.26, Apache-2.0)와 필요한 라이브러리(jQuery·jQuery UI·lodash·CreateJS·Velocity·@entrylabs/tool, MIT). 처음 마당에 들어갈 때 한 번만 불러와요.
- `samples/sample.ent` 시험용 견본 작품
- `samples/examples/` 예시 작품(엔트리 완료 작품 2개: 바다청소·미션 수행) — 걸린 작품이 하나도 없으면 학생 화면 1·2번 마당에 자동으로 걸려 바로 해 볼 수 있어요(선생님이 작품을 올리면 사라져요). 선생님 화면 「예시 작품 불러오기」로 실제 저장소에 걸 수도 있어요

시험: `npm test` (단위·저장소), 브라우저 시험은 저장소 루트에서 `python3 -m http.server 8790` 후 `node games/entry-playground/tests/e2e.mjs`
