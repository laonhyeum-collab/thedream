# 🕹️ 우리 반 오락실 (배움섬)

아이들이 주문서의 카드를 고르면 **바로** 자기 게임이 나와요(AI 없음). 마음에 들면 바로 오락실에 걸고(이기지 않아도 돼요), 친구 게임도 해요.
배움섬(`games/entry-playground`)의 우리 반 오락실을 누르면 열려요.

- **조립 게임**: 움직임 6 × 이기는 법 6 × 방해꾼 6 가운데 어울리는 짝 192가지 + 깜짝 카드 5장(두 장까지) + 판 모양 6
- **특별 게임 6가지**: 잡아라! · 탁구 · 벽돌 깨기 · 꼬리 길게 · 레이싱 · 둘이서 술래잡기(`games/game-workshop/engine.js` 를 다시 써요)
- 한 명에 3개까지, 아이디 앞글자가 같은 친구 것만 보여요(`entry-playground/js/group.js`). 댓글 없음. 만들던 게임은 아이 계정에 저장돼요.
- 선생님 화면(`teacher.html`) 「우리 반 오락실」에서 보고 내릴 수 있어요.

## 파일
| 파일 | 하는 일 |
|---|---|
| `js/parts.js` | 카드와 어울리는 짝, 받은 게임 정리(`cleanGame`) |
| `js/sim.js` | 게임 계산(화면 없음, 같은 입력이면 같은 결과) |
| `js/draw.js` · `js/art.js` | 그리기 · 주인공과 방해꾼 그림(SVG) |
| `js/player.js` · `special.html` | 게임 한 판 · 특별 게임 |
| `js/app.js` · `js/store.js` | 화면 · 배움섬 저장소(`mkList mkPut mkDel mkLike`) |

## 시험
- `npm test` — 192가지 짝을 봇이 모두 이겨 봐요
- `node tests/sweep.mjs [easy|normal|hard]` — 판 모양까지 모두(수동)
- `node tests/e2e.mjs` — 브라우저로 만들기부터 선생님 내리기까지(루트에서 `python3 -m http.server 8790`)
