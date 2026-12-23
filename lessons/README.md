# 📺 수업 교안 (선생님 TV)

차시 하나 = 폴더 하나(`과목/수업/차시`). 폴더에는 `index.html`(같은 틀) · `pages.js`(쪽 내용) · `lesson.json`(수업 카드)만 둬요. 공통 틀은 `common/shell.js`·`shell.css`.

## 수업 카드 (lesson.json · catalog.json)
엔트리만이 아니라 게임 공방·레고·파워포인트·바이브코딩 수업도 같은 카드를 써요.

| 칸 | 뜻 | 예 |
|---|---|---|
| `id`·`code` | 폴더 주소 · 짧은 코드(자료 받기 `get.html?c=`) | `game/maggok-34/01` · `gw34-1` |
| `subject` | 과목 (`entry` · `game` · `lego` · `ppt` · `vibe` …) | `game` |
| `files` | 아이들이 받을 자료(엔트리 .ent, 그림, 서식 파일) — 없으면 `[]` | |
| `app` | 수업에서 여는 연동 앱 `{ url, label }` (차시 폴더 기준 주소) | `../../../../games/game-workshop/` |
| `submit` | 📮 제출함 `{ lesson, kind }` — kind: `game` · `book` · `link` · `text` | `{ "lesson": "gw-maggok34", "kind": "game" }` |

- `files` 와 `app` 중 하나는 꼭 있어야 해요(`npm test` 가 확인해요). `.ent` 검사는 `subject` 가 `entry` 인 수업만 해요.
- 연동 앱 QR 은 `appUrl(meta)` 로 만들어요. 선생님 화면에서 다른 반을 골라 둔 TV 면 반 코드가 붙어요.
- 제출함은 우리 반 저장소(`games/entry-playground/backend/Code.gs` 의 `subSubmit`·`subList`…)가 과목 상관없이 함께 써요.

시험: `npm test`

## 🪄 교안 만들기 (`make/`)
선생님이 과목·학년·차시·주요 내용만 적으면 AI(Gemini)가 내용을 모두 쓰고, 선생님은 살펴보고 고친 뒤 「넣기」를 눌러요. 넣은 교안은 수업 교안 목록에 바로 보여요.

| 파일 | 하는 일 |
|---|---|
| `common/auto.js`·`auto.css` | 기본 템플릿(표지 → 목표 → 활동 → 미션 → 정리). 고치면 이미 만든 교안까지 한꺼번에 바뀌어요 |
| `auto.html?id=…` | 넣은 교안을 여는 화면 |
| `../hub/backend/Code.gs` | AI 부르기 · 교안 저장(드라이브 파일) |

AI 열쇠는 코드가 아니라 저장소(Apps Script)의 **스크립트 속성 `GEMINI_API_KEY`** 에만 넣어요. 화면 시험: `node hub/tests/e2e-lesson.mjs`
