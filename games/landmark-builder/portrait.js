// 안내 인물을 크게 보여 줘요. 첫 화면·이야기에서는 말하며 움직이고, 코드 화면에는 얼굴 사진만 써요
import { THREE, calm } from './stage.js';
import { makeHero, WHO } from './heroes.js';
let R = null, S, cam, man = null, now = '', talk = 0, last = 0; const faces = {};
const light = (s) => { s.add(new THREE.HemisphereLight('#FFF6E6', '#B99A74', 2.1)); const d = new THREE.DirectionalLight('#FFF1D8', 2.6); d.position.set(-3, 5, 6); s.add(d); const e = new THREE.DirectionalLight('#FFD9A0', 1.1); e.position.set(5, 3, -4); s.add(e); };
function boot(box) {
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.toneMapping = THREE.ACESFilmicToneMapping; R.domElement.setAttribute('aria-hidden', 'true'); box.prepend(R.domElement);
  S = new THREE.Scene(); light(S); cam = new THREE.PerspectiveCamera(24, 1, 0.1, 40);
  const loop = (t) => { requestAnimationFrame(loop); if (!man || !box.offsetHeight || (calm && !fresh) || t - last < 30) return; last = t; draw(box, t / 1000); }; requestAnimationFrame(loop); new ResizeObserver(() => { fresh = true; }).observe(box);
}
let fresh = true;
function draw(box, T) {
  const w = box.clientWidth, h = box.clientHeight, p = Math.min(devicePixelRatio || 1, 2); if (R.domElement.width !== Math.round(w * p) || R.domElement.height !== Math.round(h * p)) { R.setPixelRatio(p); R.setSize(w, h); cam.aspect = w / h; }
  cam.position.set(0, 1.75, 8.2); cam.lookAt(0, 1.47, 0); cam.updateProjectionMatrix(); man.userData.move(calm ? 0.6 : T, false, !calm && T < talk); R.render(S, cam); fresh = false;
}
function toss(g) { g.traverse((x) => { if (x.isMesh) { x.geometry.dispose(); if (x.material.vertexColors) x.material.dispose(); } }); }
export const hero = {
  // 인물 바꾸기
  use(box, id) { if (!WHO[id] || now === id) return; if (!R) boot(box); if (man) { S.remove(man); toss(man); } now = id; man = makeHero(id); man.rotation.y = -0.3; S.add(man); box.querySelector('p').innerHTML = `<b>${WHO[id][0]}</b><small>${WHO[id][1]}</small>`; fresh = true; },
  // 글 길이만큼 입을 움직여요
  say(text) { talk = performance.now() / 1000 + Math.min(7, 0.9 + text.length * 0.07); fresh = true; },
  face(id) {
    if (!R || !WHO[id]) return ''; if (faces[id]) return faces[id]; const r = man.rotation.y, c = new THREE.PerspectiveCamera(20, 1, 0.1, 20); c.position.set(0, 2.3, 4.1); c.lookAt(0, 2.13, 0); man.rotation.y = 0.16; man.userData.move(0.6);
    R.setPixelRatio(1); R.setSize(220, 220, false); R.render(S, c); faces[id] = R.domElement.toDataURL('image/png'); man.rotation.y = r; fresh = true; R.setSize(1, 1, false); return faces[id];
  },
  name: (id) => WHO[id]?.[0] || '',
};
