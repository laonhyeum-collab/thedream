# AI 사무실 인수인계 (2026-12-03 재설계)

새 채팅창에서: "ai-office/HANDOFF.md 읽고 AI 사무실 관리 이어서 해줘"
(이 파일은 `claude/ai-office-handoff-status-5k8qqw` 브랜치. 예전 판·긴 기록은 `ccr-8a446f2b-ewnnm3` 브랜치의 ai-office/HANDOFF.md, STATUS-1203.md)

## 일하는 방식
- 기획은 대표님이 ChatGPT로 → 사무실 **요청함**에 기획서를 붙여 넣기 → 새벽 직원이 만들기 → 대표님이 「좋아요」/「고쳐 주세요」.
- 급한 일은 대표님이 대화창에서 Claude에게 바로 말씀. 끝나면 요청함·수업 자료에 직접 올려 둬요(새벽 직원이 같은 일을 다시 하지 않게).
- 가장 중요한 일 3가지: ① 만든 앱을 수업에 쓰는 교안 ② 학습 후 활동 앱의 내용 ③ 교안.

## 화면 (ai-office/index.html, https://claude.ai/artifact/VfA5m37psAvPz4w1SzYFid)
- **요청함**: 새 요청(기획서 붙여넣기·종류·수업·첨부) + 목록 4칸 — 확인해 주세요 / 만드는 중 / 대기(위에서부터) / 끝.
- **수업 자료**: config/library projects 단위로 앱 열기 + 교안·앱 문서·영상 + 진행 중 요청.
- 없앤 것: 3D 사무실, 회의실, 대표 결재, 이미지 요청함, 일정, 긴급공지, 직원에게 묻기, 바로 깨우기(fire_trigger), 6명 역할·배정·검수, 상태 5개+깃발 2개.

## 데이터 (tasks)
- status 4개: `wait` → `doing` → `check` → `done`. (예전 approved/confirm/hold 등은 화면이 읽을 때 바꿔 보여 줘요.)
- kind: lesson(교안, 교육 새봄) · activity(활동 앱: phase content=새봄 내용표 → 좋아요 → build=앱 하늘) · app(앱 하늘) · media(미디어 하랑) · etc(총무 한결).
- 필드: title, plan(기획서), kind, phase, project, attachments, fix(고칠 것), ceoComments, note(직원 보고), ask(직원 질문), link, docId, branch, commit, okAt.
- 「좋아요」: activity content → wait+build / branch 있음 → wait + fix "병합: …" / 그 밖 → done.
- 「고쳐 주세요」·「다시 맡기기」 → wait + fix. 「그만하기」 → done.

## 새벽 직원
- 예약 작업 `trig_01F2xPSizJ7HiWEFXm3YWp9y`, `CRON_TZ=Asia/Seoul 37 4 * * *`, 하루 최대 3건, 지침은 예약 작업 프롬프트 한 곳.
- 정지: office/state.paused true (화면 위에 '쉬는 중' 표시).
- 앱 병합 뒤 그 앱의 교안 task를 직원이 스스로 만들어요.

## 12/3 옮긴 것 (열린 일 25건)
- 대기 3: 랜덤뽑기 경주장(병합), 겨울 골목 음악 가게(군고구마 가게), 게임 → 활동지(activity build).
- 확인 2: 수학 영상 목소리(대화창에서 넣어야 함), 유튜브 채널 만들기(대표님 할 일).
- 끝 20: 합쳐진 일 11, 보류 3, 유튜브 채널 뒤 영상 3, 기획 담당 없어진 기획 2, 놀이마당 Apps Script(대화창에서 새로 고쳐 병합) 1. 끝 카드의 '다시 맡기기'로 되살릴 수 있어요.
