# 함께 쓰는 아이 캐릭터

모습: [`blender/kids.webp`](blender/kids.webp)

## 3D 게임에 세우기

```js
import { kid, act } from '../../../hub/3d/kid.js';

const k = kid(0, '#E0573F');   // 0~5번은 머리·옷이 모두 다른 아이, 뒤는 옷 색
scene.add(k);
act(k, t, 'run');              // 매 화면마다: idle walk run jump cheer talk point look sad
```

- 크기는 `k.scale.setScalar(…)`, 바닥 높이는 `k.userData.y`로 맞춰요.
- 모습을 직접 고르려면 `games/learning-island/js/explorer.js`의 `makeExplorer(색, 번호, 모습, 선택)`을 써요. 고를 수 있는 값은 `games/entry-playground/js/look.js`의 `LOOK_OPTS`에 있어요.
- 목도리처럼 앱에서 더하는 소품은 목 높이 1.55쯤이에요(`games/music-street/js/view3d.js` 참고).

- 아이가 꾸민 모습(코드 8자리)은 `hub/3d/photo.js`의 `lookKid(코드, lookColors(코드))`로 세워요. 옷 10벌, 머리 10가지, 소품 9가지는 `hub/3d/kiditems.js`에 있고, 이 화면에서만 불러와요. 바지·신발·모자 색은 옷마다 `FIT`, `ACCENT`에서 정해요.

## 2D 화면에 넣기

`hub/look.js`의 `<kid-look>`을 써요. 3D 아이를 사진으로 찍어 보여 주고, 3D가 안 되는 기기에서는 그림으로 바꿔요.

## 수학 영상에 넣기

`math-drill/tools/video/3d/kid.js`가 같은 캐릭터를 불러와요.

## 배포

새 앱이 이 캐릭터를 쓰면 `hub/3d`, `games/learning-island/js`, `games/entry-playground/js`·`vendor`가 함께 올라가야 해요. `.github/workflows/pages.yml`이 이미 올리고 있어요.

## 모양 고치기

`blender/shapes.py`(모양)와 `blender/build_kid.py`(굽기)를 고친 뒤:

```
python build_kid.py <작업 폴더> [부품 이름…]
python build_kid.py <작업 폴더> --pack     # kidparts.js 를 새로 써요
python build_kid.py <작업 폴더> --items    # 꾸미기 옷·머리·소품만
python build_kid.py <작업 폴더> --pack-items   # kiditems.js 를 새로 써요
```

`kidparts.js`는 만들어진 파일이라 손으로 고치지 않아요. 피부색과 밝기는 `explorer.js`에서 정해요.
