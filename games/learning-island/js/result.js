// 결과 시상대(모든 게이트 같은 화면): 1~3등 + 내 기록 + ⭐ + 틀린 문제 다시 보기 + 🥠 포춘쿠키 → 광장으로
import * as THREE from '../../entry-playground/vendor/three/three.module.min.js';
import { makeExplorer, pose } from './explorer.js';
import { COLORS } from '../../entry-playground/js/animals.js';
import { answerText } from './bank.js';
import { showCard } from './card.js';
import { addStars, getStars, crackCookie, addCookie, cookieCount } from './progress.js';
import { backToPlaza, fmt } from './hud.js';
import { WINTER } from '../../entry-playground/js/winter.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
export const shirtOf = (look, fallback = 0x5DBB63) => { const c = look && COLORS[look.color]; return c ? (c.hex ?? c) : fallback; };

function podiumScene(canvas, top3) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputColorSpace = THREE.SRGBColorSpace;
  const S = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 100); cam.position.set(0, 4.6, 14); cam.lookAt(0, 1.9, 0);
  S.add(new THREE.HemisphereLight(0xffffff, 0xd8e8f0, 1.7)); const sun = new THREE.DirectionalLight(0xfff3dd, 1.8); sun.position.set(4, 8, 6); S.add(sun);
  const H = [2.0, 1.4, 1.0], X = [0, -2.5, 2.5], C = [0xF2D45C, 0xD0D6DC, 0xE6B57E];
  const kids = [];
  top3.forEach((r, i) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, H[i], 2), mat(C[i])); box.position.set(X[i], H[i] / 2, 0); S.add(box);
    const k = makeExplorer(shirtOf(r.look), i + 3, r.look || null); k.position.set(X[i], H[i], 0.2); k.scale.setScalar(0.9);
    if (i === 0) pose(k, 'cheer'); S.add(k); kids.push(k);
  });
  // 색종이
  const conf = [];
  for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.2), mat([0xFF7A6B, 0x7EC8F2, 0xFFD34E, 0x9B7BEA, 0x8ED081][i % 5])); m.position.set((Math.random() - 0.5) * 10, Math.random() * 8 + 2, (Math.random() - 0.5) * 3); S.add(m); conf.push(m); }
  let raf = 0, last = 0;
  const loop = (t) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w && h && canvas.width !== Math.round(w * R.getPixelRatio())) { R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    for (const m of conf) { m.position.y -= dt * 1.2; m.rotation.x += dt * 3; m.rotation.z += dt * 2; if (m.position.y < 0) m.position.y = 9; }
    kids.forEach((k, i) => { k.position.y = H[i] + Math.abs(Math.sin(t / 300 + i)) * (i === 0 ? 0.15 : 0.05); });
    R.render(S, cam); raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

// rec: { gate, who, right, total, ms, rank(1~), wrong: [q], podium: [{id,right,ms,look}] }, bank
export function showResult(root, rec, bank) {
  const { who } = rec;
  addCookie(who, 1);   // 한 판 끝 → 쿠키 1개
  root.replaceChildren(); root.hidden = false;
  const wrap = el('div', 'result');
  wrap.append(el('div', 'rtitle', `🏆 ${rec.gate} 결과`));
  const cv = el('canvas', 'podium'); cv.setAttribute('aria-label', '시상대: ' + rec.podium.slice(0, 3).map((r, i) => `${i + 1}등 ${r.name || r.id}`).join(', '));
  const names = el('div', 'pnames');
  [1, 0, 2].forEach((i) => { const r = rec.podium[i]; names.append(el('span', '', r ? `${i + 1}등 ${r.name || r.id}` : '')); });
  const left = el('div', 'rleft'); left.append(cv, names);
  const side = el('div', 'rside');
  const me = el('div', 'panel');
  me.append(el('h2', '', `내 기록 · ${who.id}`));
  me.append(el('p', '', `${rec.rank ? '오늘 우리 반 ' + rec.rank + '등 · ' : ''}${rec.total}문제 중 ${rec.right}개 정답 · ${fmt(rec.ms)}`));
  const pStar = el('p', ''); me.append(pStar);
  const paintStar = () => { pStar.textContent = `받은 별 ★ +${rec.gained} (모은 별 ${getStars(who)})`; };
  paintStar();
  me.append(el('p', '', rec.wrong.length ? `다시 볼 문제: ${rec.wrong.map((q) => q.no + '번').join(' · ')}` : '모두 맞혔어요! 🎉'));
  const btns = el('div', 'rbtns');
  const bWrong = el('button', 'btn out', '🔁 틀린 문제'); bWrong.type = 'button'; bWrong.disabled = !rec.wrong.length;
  const bHome = el('button', 'btn go', '🏝 광장으로'); bHome.type = 'button'; bHome.onclick = backToPlaza;
  const bAgain = el('button', 'btn out', '↻ 한 판 더'); bAgain.type = 'button'; bAgain.onclick = () => location.reload();
  btns.append(bWrong, bAgain, bHome); me.append(btns);
  const review = el('div', 'review'); review.hidden = true;
  for (const q of rec.wrong) { const d = el('div', 'rv'); d.append(el('b', '', `${q.no}번 ${q.q}`), el('span', '', `정답: ${answerText(q)}`)); if (q.why) d.append(el('small', '', q.why)); review.append(d); }
  bWrong.onclick = () => { review.hidden = !review.hidden; };
  me.append(review);

  const cookie = el('div', 'panel cookie');
  const paintCookie = () => {
    cookie.replaceChildren(el('h2', '', `${WINTER ? '❄️ 눈송이 쿠키' : '🥠 포춘쿠키'} ${cookieCount(who)}개`));
    if (!cookieCount(who)) { cookie.append(el('p', 'muted', '다음 판을 끝내면 또 받아요')); return; }
    const b = el('button', 'btn cookie-btn', '톡! 깨 보기'); b.type = 'button';
    b.onclick = () => {
      const c = crackCookie(who, bank);
      cookie.replaceChildren(el('h2', '', WINTER ? '❄️ 눈송이 쿠키가 깨졌어요!' : '🥠 포춘쿠키가 깨졌어요!'));
      const slip = el('div', 'slip');
      if (!c) slip.textContent = '쿠키가 없어요';
      else if (c.kind === 'bonus') {
        slip.append(el('p', '', '보너스 문제! 맞히면 ★ +1'));
        const box = el('div', 'mini'); slip.append(box);
        showCard(box, c.q, { no: '보너스', onAnswer: ({ right }) => { if (right) { addStars(who, 1); rec.gained += 1; paintStar(); } slip.append(el('p', 'muted', right ? '★ +1 받았어요!' : '다음에 또 도전해요!')); } });
      } else slip.textContent = c.text;
      cookie.append(slip);
      if (cookieCount(who)) { const more = el('button', 'btn out', `하나 더 (${cookieCount(who)}개)`); more.type = 'button'; more.onclick = paintCookie; cookie.append(more); }
    };
    cookie.append(b);
  };
  paintCookie();
  side.append(me, cookie);
  wrap.append(left, side);
  root.append(wrap);
  bHome.focus();
  return podiumScene(cv, rec.podium.slice(0, 3));
}
