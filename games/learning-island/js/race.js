// 🏁 지식 레이스: 트랙을 달리며 문제 풀기. 맞히면 부스트, 틀리면 미끄러짐. 10문제를 다 풀면 결승!
// 1차: 나 + 로봇 페이스메이커 4명(반 전체 동시 출발은 파이어베이스 rooms/{반코드} 연결 때)
import * as THREE from '../../entry-playground/vendor/three/three.module.min.js';
import { makeExplorer, pose } from './explorer.js';
import { loadLook } from '../../entry-playground/js/look.js';
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { loadBank, pickRound, hasSubject, subjectOf, NO_QUESTIONS } from './bank.js';
import { showCard } from './card.js';
import { whoAmI, addStars, getStars, starsFor, savePodium, dailyCookie } from './progress.js';
import { hud, toast } from './hud.js';
import { showResult, shirtOf } from './result.js';
import { raceStep, LEN, BOOST, SLIP_S } from './race-logic.js';
import { cloudReady } from './cloud.js';

const $ = (s) => document.querySelector(s);
const who = whoAmI(location.search, CLASS_CONFIG.classCode);
await cloudReady(who);   // ☁ 계정의 별·기록을 먼저 받아요(어느 기기에서도 같게)
const look = loadLook(who.id);
const N = 10;
const H = hud({ gate: '지식 레이스', icon: '🏁', color: '#FF7A6B' });
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
function M(geo, m, p = {}) { const x = new THREE.Mesh(geo, m); x.position.set(p.x || 0, p.y || 0, p.z || 0); x.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); x.castShadow = p.cast !== false; x.receiveShadow = !!p.recv; return x; }

// ---------- 장면 ----------
const canvas = $('#c');
const R = new THREE.WebGLRenderer({ canvas, antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping;
const S = new THREE.Scene(); S.background = new THREE.Color(0x7EC8F2); S.fog = new THREE.Fog(0x7EC8F2, 45, 120);
const cam = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 220);
S.add(new THREE.HemisphereLight(0xffffff, 0xbfe3c0, 1.5));
const sun = new THREE.DirectionalLight(0xfff3dd, 2.0); sun.position.set(10, 20, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16 }); S.add(sun); S.add(sun.target);
const Z = (d) => -d;   // 거리 → z
S.add(M(new THREE.BoxGeometry(90, 1, LEN + 80), mat(0x8ED081), { y: -0.5, z: -LEN / 2, recv: true }));
S.add(M(new THREE.BoxGeometry(14, 0.1, LEN + 40), mat(0xF4A08F), { y: 0.05, z: -LEN / 2, recv: true }));
for (let i = -2; i <= 3; i++) S.add(M(new THREE.BoxGeometry(0.12, 0.11, LEN + 40), mat(0xffffff), { x: (i - 0.5) * 2.6, y: 0.06, z: -LEN / 2, cast: false }));
// 출발선·결승 아치
S.add(M(new THREE.BoxGeometry(14, 0.12, 0.5), mat(0xffffff), { y: 0.07, z: 0, cast: false }));
for (let i = 0; i < 14; i++) S.add(M(new THREE.BoxGeometry(1, 0.13, 0.5), mat(i % 2 ? 0x262338 : 0xffffff), { x: -6.5 + i, y: 0.08, z: Z(LEN), cast: false }));
S.add(M(new THREE.TorusGeometry(7.5, 0.6, 14, 40, Math.PI), mat(0xFF7A6B), { z: Z(LEN) }));
S.add(M(new THREE.TorusGeometry(7.5, 0.22, 10, 40, Math.PI), mat(0xffffff), { z: Z(LEN) + 0.6 }));
// 별 부스트 판(장식)
for (let d = 12; d < LEN; d += 9) S.add(M(new THREE.BoxGeometry(2, 0.12, 2.6), mat(0xFFD34E, { emissive: 0xffb800, emissiveIntensity: 0.35 }), { x: (((d * 7) % 5) - 2) * 2.6, y: 0.08, z: Z(d), cast: false }));
// 나무·구름
let sd = 3; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
for (let i = 0; i < 70; i++) {
  const g = new THREE.Group(); g.position.set((rr() < 0.5 ? -1 : 1) * (10 + rr() * 22), 0, 20 - rr() * (LEN + 50));
  g.add(M(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 8), mat(0xA0764A), { y: 0.7 }));
  g.add(M(new THREE.IcosahedronGeometry(1.2, 0), mat([0x63B96A, 0x7ACB6E, 0x55A85C][i % 3], { flatShading: true }), { y: 2.2 }));
  S.add(g);
}
for (const [x, y, z, s] of [[-18, 14, -40, 3], [20, 16, -80, 3.5], [0, 20, -120, 4]]) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); for (const [a, b, r] of [[0, 0, 1.4], [1.3, -0.2, 1], [-1.3, -0.2, 1.1]]) g.add(M(new THREE.SphereGeometry(r, 16, 12), mat(0xffffff), { x: a, y: b, cast: false })); S.add(g); }

// ---------- 달리는 아이들 ----------
const LANES = [-5.2, -2.6, 0, 2.6, 5.2];
const BOT = [{ name: '로봇 1', c: 0x5DBB63, v: 0.95 }, { name: '로봇 2', c: 0x4D8CFF, v: 1.05 }, { name: '로봇 3', c: 0xFFD34E, v: 1.15 }, { name: '로봇 4', c: 0x9B7BEA, v: 1.25 }];
const runners = [
  { id: who.id, me: true, lane: LANES[2], d: 0, boost: 0, slip: 0, v: 0.62, done: 0 },
  ...BOT.map((b, i) => ({ id: b.name, lane: LANES[[0, 1, 3, 4][i]], d: 0, boost: 0, slip: 0, v: b.v, c: b.c, done: 0 })),
];
for (const [i, r] of runners.entries()) {
  r.kid = r.me ? makeExplorer(shirtOf(look), 1, look) : makeExplorer(r.c, i + 5);
  r.kid.rotation.y = Math.PI; r.kid.position.set(r.lane, 0, 0); S.add(r.kid);
  if (r.me) { const ring = M(new THREE.RingGeometry(0.62, 0.8, 32), new THREE.MeshBasicMaterial({ color: 0xFF7A6B, transparent: true, opacity: 0.85, depthWrite: false }), { rx: -Math.PI / 2, y: 0.04, cast: false }); r.kid.add(ring); }
}
const me = runners[0];
const rankBox = $('#rank');
function paintRank() {
  const list = [...runners].sort((a, b) => (a.done ? 0 : 1) - (b.done ? 0 : 1) || (a.done && b.done ? a.done - b.done : b.d - a.d));
  rankBox.replaceChildren(...list.map((r, i) => { const d = document.createElement('div'); d.textContent = `${i + 1} ${r.me ? `나 (${who.nick || r.id})` : r.id}`; if (r.me) d.className = 'me'; return d; }));
  return list.indexOf(me) + 1;
}

// ---------- 흐름 ----------
let qs = [], qi = 0, right = 0, wrong = [], t0 = 0, last = 0, running = false, over = false, now = 0;
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 64 : 48; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
function frame(t) {
  const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
  if (running) { now = performance.now() - t0; H.time(now); }
  for (const r of runners) {
    if (running || (over && !r.done)) raceStep(r, dt, running || over, now);
    const k = r.kid; k.position.z = Z(r.d);
    const moving = r.d < LEN && (running || over) && r.slip <= 0;
    const u = k.userData; u.t = (u.t || 0) + dt * (r.boost > 0 ? 16 : 10);
    const s = moving ? Math.sin(u.t) * 0.7 : 0;
    u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8;
    k.rotation.z = r.slip > 0 ? Math.sin(t / 60) * 0.25 : 0;
  }
  const cz = Z(me.d);
  cam.position.set(0, 7.5, cz + 12); cam.lookAt(0, 1, cz - 8);
  // 문제 카드가 아래를 가리면 화면을 위로 올려 달리는 아이들이 카드 위에 보이게 해요
  const box = $('#cardBox'), vw = canvas.clientWidth, vh = canvas.clientHeight;
  const lift = box.hidden ? 0 : Math.min(vh * 0.62, box.offsetHeight + 18) * 0.5 + vh * 0.12;
  if (Math.abs(lift - (cam.userData.lift ?? -1)) > 1 || cam.userData.vw !== vw || cam.userData.vh !== vh) {
    cam.userData = { lift, vw, vh };
    if (lift) cam.setViewOffset(vw, vh, 0, lift, vw, vh); else cam.clearViewOffset();
  }
  sun.position.set(10, 20, cz + 10); sun.target.position.set(0, 0, cz);
  if (running || over) paintRank();
  R.render(S, cam); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function ask() {
  H.progress(qi, qs.length);
  if (qi >= qs.length) return finish();
  const q = { ...qs[qi], no: qi + 1 };
  showCard($('#cardBox'), q, {
    no: qi + 1, total: qs.length,
    onAnswer: ({ right: ok }) => {
      if (ok) { right++; me.boost = BOOST; toast('⚡ 정답! 부스트!'); } else { me.slip = SLIP_S; wrong.push(q); toast('💦 미끄러졌어요!'); }
      H.stars(right); qi++; ask();
    },
  });
}
function finish() {
  running = false; over = true; $('#cardBox').hidden = true;
  me.d = Math.max(me.d, LEN); me.done = me.done || now;   // 다 풀면 결승선으로 쭉!
  const rank = paintRank();
  pose(me.kid, 'cheer');
  const gained = starsFor(right, true); addStars(who, gained);
  const podium = savePodium(who, 'race', { right, total: qs.length, ms: now, look });
  toast(`🏁 결승! ${rank}등`, 1600);
  setTimeout(() => {
    const myRank = podium.findIndex((r) => r.id === who.id) + 1;
    showResult($('#result'), { gate: '지식 레이스', who, right, total: qs.length, ms: now, rank: myRank, wrong, podium, gained }, bank);
  }, 1700);
}
let bank = [];
async function start() {
  bank = await loadBank();
  qs = pickRound(bank, N);
  if (!qs.length) { $('#intro p').textContent = hasSubject(subjectOf()) ? '문제를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.' : `📭 ${NO_QUESTIONS}`; return; }
  dailyCookie(who);
  H.progress(0, qs.length); H.stars(0);
  $('#introGo').disabled = false;
}
$('#introGo').onclick = () => {
  $('#intro').hidden = true;
  let n = 3; toast('3', 900);
  const iv = setInterval(() => { n--; if (n > 0) toast(String(n), 900); else { clearInterval(iv); toast('출발! 🏁', 900); t0 = performance.now(); running = true; ask(); } }, 900);
};
$('#who').textContent = `${who.id} · 모은 별 ${getStars(who)}`;
start();
window.__race = { runners, get qs() { return qs; } };   // 시험용
