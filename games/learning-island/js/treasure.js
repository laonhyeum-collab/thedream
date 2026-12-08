// 🗺 보물 탐험: 섬을 돌아다니며 상자 6개를 열어요(상자 = 문제). 다 열면 가운데 큰 보물!
// 각자 자기 속도. 틀리면 그 상자는 다른 문제로 다시 도전.
import * as THREE from '../../entry-playground/vendor/three/three.module.min.js';
import { makeExplorer, pose } from './explorer.js';
import { loadLook } from '../../entry-playground/js/look.js';
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { loadBank, pickRound, shuffle, hasSubject, subjectOf, NO_QUESTIONS } from './bank.js';
import { showCard } from './card.js';
import { whoAmI, addStars, getStars, starsFor, savePodium, dailyCookie } from './progress.js';
import { hud, toast } from './hud.js';
import { showResult, shirtOf } from './result.js';
import { chestSpots, walk, CHESTS, ISLAND_R, inIsland } from './treasure-logic.js';
import { cloudReady } from './cloud.js';

const $ = (s) => document.querySelector(s);
const who = whoAmI(location.search, CLASS_CONFIG.classCode);
await cloudReady(who);   // ☁ 계정의 별·기록을 먼저 받아요(어느 기기에서도 같게)
const look = loadLook(who.id);
const H = hud({ gate: '보물 탐험', icon: '🗺', color: '#5DBB63' });
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
function M(geo, m, p = {}) { const x = new THREE.Mesh(geo, m); x.position.set(p.x || 0, p.y || 0, p.z || 0); x.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); x.castShadow = p.cast !== false; x.receiveShadow = !!p.recv; return x; }

const canvas = $('#c');
const R = new THREE.WebGLRenderer({ canvas, antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping;
const S = new THREE.Scene(); S.background = new THREE.Color(0x7EC8F2);
const cam = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 200);
S.add(new THREE.HemisphereLight(0xffffff, 0xbfe3c0, 1.5));
const sun = new THREE.DirectionalLight(0xfff3dd, 2.0); sun.position.set(10, 22, 12); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 }); S.add(sun);
// 떠 있는 섬
const isl = new THREE.Group(); isl.scale.set(1, 1, 0.8); S.add(isl);
const ground = M(new THREE.CylinderGeometry(ISLAND_R, ISLAND_R - 1, 1.2, 48), mat(0x8ED081), { y: -0.6, recv: true }); isl.add(ground);
isl.add(M(new THREE.ConeGeometry(ISLAND_R - 1, 7, 48), mat(0xB98A5E), { y: -4.7, rx: Math.PI, cast: false }));
isl.add(M(new THREE.CylinderGeometry(3.4, 3.4, 0.08, 32), mat(0xF3E2B8), { y: 0.02, recv: true, cast: false }));
// 오솔길(가운데 → 상자)
const spots = chestSpots();
for (const s of spots) { const len = Math.hypot(s.x, s.z / 0.8); const a = Math.atan2(s.x, s.z / 0.8); isl.add(M(new THREE.BoxGeometry(1.4, 0.06, len), mat(0xF3E2B8), { x: s.x / 2, y: 0.03, z: s.z / 0.8 / 2, ry: a, recv: true, cast: false })); }
let sd = 11; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
for (let i = 0; i < 26; i++) {
  const a = rr() * Math.PI * 2, r = 11.8 + rr() * 2.4; if (Math.cos(a) > 0.55) continue;   // 앞쪽은 비워 상자가 잘 보이게
  const g = new THREE.Group(); g.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
  if (i % 4 === 0) { g.add(M(new THREE.CylinderGeometry(0.12, 0.16, 2.6, 6), mat(0xA0764A), { y: 1.3, rz: 0.1 })); for (let k = 0; k < 5; k++) g.add(M(new THREE.ConeGeometry(0.35, 1.8, 4), mat(0x55A85C, { flatShading: true }), { x: Math.sin(k * 1.3) * 0.7, y: 2.6, z: Math.cos(k * 1.3) * 0.7, rz: Math.sin(k * 1.3) * 1.2, rx: Math.cos(k * 1.3) * 1.2 })); }
  else { g.add(M(new THREE.CylinderGeometry(0.2, 0.28, 1.2, 8), mat(0xA0764A), { y: 0.6 })); g.add(M(new THREE.IcosahedronGeometry(1 + rr() * 0.4, 0), mat([0x63B96A, 0x7ACB6E, 0x55A85C][i % 3], { flatShading: true }), { y: 1.9 })); }
  isl.add(g);
}
for (let i = 0; i < 8; i++) { const a = rr() * Math.PI * 2, r = 4 + rr() * 6; isl.add(M(new THREE.DodecahedronGeometry(0.3 + rr() * 0.3, 0), mat(0xC9C2B8, { flatShading: true }), { x: Math.sin(a) * r, y: 0.15, z: Math.cos(a) * r })); }
for (const [x, y, z, s] of [[-22, 6, -18, 2.4], [24, 9, -22, 3], [-8, 12, -30, 3]]) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); for (const [a, b, r] of [[0, 0, 1.4], [1.3, -0.2, 1], [-1.3, -0.2, 1.1]]) g.add(M(new THREE.SphereGeometry(r, 16, 12), mat(0xffffff), { x: a, y: b, cast: false })); S.add(g); }

// 상자
function makeChest(big = false) {
  const g = new THREE.Group(); const s = big ? 1.8 : 1;
  const wood = mat(big ? 0xC0703A : 0xB5773F), band = mat(0xFFD34E, { metalness: 0.4, roughness: 0.3 });
  g.add(M(new THREE.BoxGeometry(1.4 * s, 0.9 * s, 1 * s), wood, { y: 0.45 * s }));
  for (const x of [-0.45, 0.45]) g.add(M(new THREE.BoxGeometry(0.14 * s, 0.92 * s, 1.02 * s), band, { x: x * s, y: 0.45 * s }));
  const lid = new THREE.Group(); lid.position.set(0, 0.9 * s, -0.5 * s); g.add(lid);
  lid.add(M(new THREE.CylinderGeometry(0.5 * s, 0.5 * s, 1.4 * s, 16, 1, false, 0, Math.PI), wood, { z: 0.5 * s, rz: Math.PI / 2 }));
  lid.add(M(new THREE.BoxGeometry(0.3 * s, 0.34 * s, 0.1 * s), band, { y: 0.0, z: 1.02 * s }));
  const gem = M(new THREE.OctahedronGeometry(0.32 * s), mat(big ? 0xFF7A6B : 0x7EC8F2, { emissive: big ? 0xff5a4a : 0x4FA8E8, emissiveIntensity: 0.6 }), { y: 1.2 * s, cast: false }); gem.visible = false; g.add(gem);
  const q = M(new THREE.TorusGeometry(0.7 * s, 0.07, 8, 32), new THREE.MeshBasicMaterial({ color: 0xFFD34E, transparent: true, opacity: 0.9 }), { rx: -Math.PI / 2, y: 0.05, cast: false }); g.add(q);
  g.userData = { lid, gem, ring: q };
  return g;
}
const chests = spots.map((s, i) => { const c = makeChest(); c.position.set(s.x, 0, s.z); c.rotation.y = Math.atan2(-s.x, -s.z); S.add(c); return { i, s, obj: c, open: false, q: null, tries: 0 }; });
const big = makeChest(true); big.position.set(0, 0, 0); big.visible = false; S.add(big);
const me = makeExplorer(shirtOf(look), 1, look); me.position.set(0, 0, 2.2); S.add(me);
const pos = { x: 0, z: 2.2 };

// ---------- 흐름 ----------
let bank = [], pool = [], right = 0, wrong = [], t0 = 0, running = false, target = null, busy = false, last = 0, now = 0, firstTry = 0;
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; const far = w < h ? 1.6 : 1; cam.position.set(0, 17 * far, 19 * far); cam.lookAt(0, 0, 0.5); cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const opened = () => chests.filter((c) => c.open).length;
function frame(t) {
  const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
  if (running) { now = performance.now() - t0; H.time(now); }
  const u = me.userData; let moving = false;
  if (target && !busy) {
    const n = walk(pos, target.s, dt); pos.x = n.x; pos.z = n.z; me.rotation.y = n.ang; moving = true;
    if (n.arrived) { const c = target; target = null; openChest(c); }
  }
  u.t = (u.t || 0) + dt * 10; const s = moving ? Math.sin(u.t) * 0.6 : 0;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8;
  me.position.set(pos.x, 0, pos.z);
  for (const c of chests) {
    const d = c.obj.userData; d.ring.visible = !c.open; d.ring.material.opacity = 0.5 + Math.sin(t / 250 + c.i) * 0.4;
    d.lid.rotation.x += ((c.open ? -1.9 : 0) - d.lid.rotation.x) * Math.min(1, dt * 6);
    d.gem.visible = c.open; d.gem.position.y = 1.4 + Math.sin(t / 300 + c.i) * 0.15; d.gem.rotation.y += dt * 2;
  }
  if (big.visible) { big.userData.lid.rotation.x += (-1.9 - big.userData.lid.rotation.x) * Math.min(1, dt * 3); big.userData.gem.visible = true; big.userData.gem.position.y = 2.6 + Math.sin(t / 300) * 0.2; big.userData.gem.rotation.y += dt * 2; }
  R.render(S, cam); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// 누른 곳 → 상자면 그리로 걸어가요
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
canvas.addEventListener('pointerdown', (e) => {
  if (!running || busy) return;
  const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(v2, cam);
  const hit = ray.intersectObjects(chests.map((c) => c.obj), true)[0];
  if (hit) { const c = chests.find((x) => x.obj === hit.object.parent || x.obj === hit.object.parent?.parent); if (c && !c.open) { goTo(c); return; } }
  const g = ray.intersectObject(ground)[0];
  if (g) { const p = g.point; const near = chests.filter((c) => !c.open).sort((a, b) => Math.hypot(a.s.x - p.x, a.s.z - p.z) - Math.hypot(b.s.x - p.x, b.s.z - p.z))[0]; if (near && Math.hypot(near.s.x - p.x, near.s.z - p.z) < 3) goTo(near); }
});
function goTo(c) { target = c; $('#hint').textContent = `${c.i + 1}번 상자로 가는 중…`; }
// 키보드·버튼: 다음 상자로
$('#next').onclick = () => { const c = chests.find((x) => !x.open); if (c && running && !busy) goTo(c); };
function nextQ() { if (!pool.length) pool = shuffle(bank); return pool.shift(); }
function openChest(c) {
  busy = true; c.tries++;
  if (!c.q) c.q = nextQ();
  const no = c.i + 1, q = { ...c.q, no };
  showCard($('#cardBox'), q, {
    no, total: CHESTS,
    onAnswer: ({ right: ok }) => {
      $('#cardBox').hidden = true; busy = false;
      if (ok) {
        c.open = true; right++; if (c.tries === 1) firstTry++; toast('💎 상자가 열렸어요!');
        H.stars(right); H.progress(opened(), CHESTS);
        if (opened() === CHESTS) return finish();
      } else { wrong.push(q); c.q = nextQ(); toast('🔒 다른 문제로 다시 도전!'); }
      $('#hint').textContent = '빛나는 상자를 눌러요';
    },
  });
}
function finish() {
  running = false; big.visible = true; pose(me, 'cheer'); toast('🎉 보물을 찾았어요!', 1800);
  const gained = starsFor(firstTry, true); addStars(who, gained);
  const podium = savePodium(who, 'treasure', { right: firstTry, total: CHESTS, ms: now, look });
  setTimeout(() => {
    const myRank = podium.findIndex((r) => r.id === who.id) + 1;
    showResult($('#result'), { gate: '보물 탐험', who, right: firstTry, total: CHESTS, ms: now, rank: myRank, wrong, podium, gained }, bank);
  }, 2000);
}
async function start() {
  bank = await loadBank();
  if (!bank.length) { $('#intro p').textContent = hasSubject(subjectOf()) ? '문제를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.' : `📭 ${NO_QUESTIONS}`; return; }
  pool = shuffle(bank);
  dailyCookie(who); H.progress(0, CHESTS); H.stars(0);
  $('#introGo').disabled = false;
}
$('#introGo').onclick = () => { $('#intro').hidden = true; t0 = performance.now(); running = true; $('#hint').textContent = '빛나는 상자를 눌러요'; };
$('#who').textContent = `${who.id} · 모은 별 ${getStars(who)}`;
start();
window.__treasure = { chests, open: (i) => goTo(chests[i]) };   // 시험용
