// 📸 아이 캐릭터 사진관 — 고른 모습(코드)을 입체 아이로 한 번 찍어서 그림(img)으로 써요. 화면 하나로 차례차례 찍고, 같은 모습은 다시 찍지 않아요
//   lookPhoto('01234560') → 앞모습(가슴까지) · backPhoto({ color, hair, … }) → 달리는 뒷모습. 그림 주소(Promise)를 줘요. 입체를 못 쓰는 기기면 null
import * as THREE from '../../games/entry-playground/vendor/three/three.module.min.js';
import { makeExplorer, pose, addParts } from '../../games/learning-island/js/explorer.js';
import { INDEX, DATA } from './kiditems.js';   // 꾸미기 옷·머리·소품
import { COLORS } from '../../games/entry-playground/js/animals.js';

addParts(INDEX, DATA);
const W = 300, H = 354, done = new Map();
let R = null, S = null, cam = null, dead = false, line = Promise.resolve();
function studio() {
  if (R || dead) return !dead;
  try {
    R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
    S = new THREE.Scene(); S.add(new THREE.HemisphereLight(0xffffff, 0xF5DDBB, 2.0)); const s = new THREE.DirectionalLight(0xFFF1DC, 2.1); s.position.set(-3, 5, 7); S.add(s); cam = new THREE.PerspectiveCamera(20, W / H, 0.1, 50);
  } catch { dead = true; }
  return !dead;
}
function shoot(k, y, dist, up = 0, w = W) {
  R.setSize(w, H, false); cam.aspect = w / H; cam.updateProjectionMatrix();
  S.add(k); cam.position.set(0, y + up, dist); cam.lookAt(0, y, 0); R.setClearColor(0, 0); R.render(S, cam); const u = R.domElement.toDataURL('image/webp', 0.9);
  S.remove(k); const seen = new Set(); k.traverse((m) => { if (m.material && !seen.has(m.material)) { seen.add(m.material); m.material.dispose(); } }); return u;
}
const ready = new Map();   // 이미 찍은 그림(바로 꺼내 쓰기)
export const readyPhoto = (code) => ready.get('f' + code);
// want(): 아직 그 자리에 필요한가 — 빨리 바꿔 누르면 지나간 모습은 찍지 않고 건너뛰어요(undefined)
async function ask(key, take, want = () => true) {
  if (!done.has(key)) {
    line = line.then(() => new Promise((r) => setTimeout(r, 0)));
    done.set(key, line.then(() => { if (!want()) { done.delete(key); return undefined; } let u = null; try { u = studio() ? take() : null; } catch { u = null; } if (u) ready.set(key, u); return u; }));
  }
  const u = await done.get(key); return u === undefined && want() ? ask(key, take, want) : u;
}
// 배움섬 내 캐릭터 코드 8자리(hub/look.js): 피부 · 머리 모양 · 머리색 · 눈 · 입 · 옷 · 옷 색 · 소품
const STYLE = [0, 4, 2, 1, 5, 6, 7, 8, 9, 10], TOP = [2, 1, 3, 0, 4, 5, 6, 7, 8, 9], ACC = [-1, 6, 12, 13, 2, 7, 8, 9, 10, 11];
// 윗옷마다 어울리는 아래옷 [모양(0 반바지 · 1 긴바지 · 2 치마), 색, 신발]
const FIT = [[1, 0x4E617A, 0xF1EBDD], [1, 0x45423F, 0xF1EBDD], [0, 0x6B5038, 0xC9764A], [1, 0xBFA37A, 0x6B4A33], [1, 0x3E3A3C, 0xF1EBDD], [1, 0x4E617A, 0xF1EBDD], [1, 0xC9AE86, 0x6B4A33], [1, 0x54402F, 0x6B4A33], [1, 0x5D6148, 0xC99A5A], [2, 0xE4D3B8, 0xF1EBDD]];
// 고른 모습(코드 8자리) → 입체 아이. 배·항구 장면에도 내가 만든 모습 그대로 서요
const ACCENT = ['#F3E3C3', '#3D4858', '#A2714D', '#F3E3C3', '#F2CB63', '#A2714D', '#F3E3C3', '#D9604C', '#F2CB63', '#F7ECD6'];   // 옷 색마다 어울리는 모자 색
export function lookKid(code, { skin, hair, top }, opt = {}) {
  const [, h, , e, m, t, tc, a] = [...code].map(Number);
  return makeExplorer(top, 1, { hair: 0, style: STYLE[h] ?? 0, skin: 0, hat: ACC[a] ?? -1, top: TOP[t] ?? 1, bottom: (FIT[t] || FIT[0])[0] }, { pack: false, skin, hair, accent: ACCENT[tc], pants: (FIT[t] || FIT[0])[1], shoe: (FIT[t] || FIT[0])[2], bun: h === 5, eyes: [null, 'happy', 'big', 'wink'][e], mouth: ['line', null, 'talk', 'wide'][m], ...opt });
}
export function lookPhoto(code, colors, want) {
  return ask('f' + code, () => { const k = lookKid(code, colors, { shadow: false }); k.userData.mood('smile'); k.rotation.y = -0.12; return shoot(k, 1.95, 5.75); }, want);
}
// 꾸미기 창: 고르는 것이 크게 보이게 찍어요. part: head · face · top · full, turn: 몸을 돌린 각도
const VIEW = { head: [2.16, 4.7, 0], face: [2.05, 3.0, 0], top: [1.12, 4.5, 0.2], full: [1.50, 8.7, 0.35] };
export function partPhoto(code, colors, part, turn = part === 'full' ? 0.3 : -0.2, want) {
  const [y, d, up] = VIEW[part]; return ask(['p', part, turn, code].join('.'), () => { const k = lookKid(code, colors, { shadow: false }); k.userData.mood('smile'); k.rotation.y = turn; return shoot(k, y, d, up, part === 'full' ? 230 : W); }, want);
}
export function backPhoto(look) {
  const key = ['b', look.color, look.hair, look.style, look.skin, look.hat, look.top, look.bottom].join('.');
  return ask(key, () => { const k = makeExplorer((COLORS[look.color] || COLORS.orange).hex, 1, look, { shadow: false }); pose(k, 'run'); k.rotation.y = Math.PI; return shoot(k, 1.36, 9, 1.6); });
}
// 놀이에 나오는 아이의 앞모습: 옷 색(#글자)과 고른 모습으로
export const kidPhoto = (color, look) => ask(['k', color, ...Object.values(look)].join('.'), () => { const k = makeExplorer(color, 1, look, { shadow: false }); k.userData.mood('smile'); k.rotation.y = -0.12; return shoot(k, 1.95, 5.75); });
