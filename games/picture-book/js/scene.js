// 꼬마 그림책 작가 — 장면 그림과 ▶ 움직이기(앱·책 보기·우리 반 책장이 함께 써요)
import { LOOK, COVERS, compile, X_START, SCENE_NAMES } from './book-logic.js';

const NS = 'http://www.w3.org/2000/svg';
export const W = 320, H = 200, GROUND = 172;
export const heroX = (x) => 34 + x * 42;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

import { BG, heroSvg, heroSticker, heroBadge, stickerDefs, uniq, spark } from './art.js';
export { heroSvg, heroBadge };

// 장면 그림 그리기(주인공은 처음 자리). 돌려주는 값: svg
export function drawScene(box, scene, hero, label = '') {
  box.innerHTML = uniq(`<svg viewBox="0 0 ${W} ${H}" xmlns="${NS}" class="scene">${stickerDefs(2.6)}${BG[scene.bg] || BG.village}
    <g class="snowL"></g><g class="hero" transform="translate(${heroX(X_START)} ${GROUND})"><g class="body">${heroSticker(hero)}</g></g><g class="fx"></g>
    ${label ? `<g><rect x="8" y="8" width="${label.length * 11 + 16}" height="20" rx="10" fill="#FFFFFF" opacity=".9"/><text x="16" y="22" font-size="12" fill="#5B3F33">${esc(label)}</text></g>` : ''}</svg>`);
  return box.querySelector('svg');
}

// ── ▶ 움직이기 ──
let runId = 0, actx = null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function tween(ms, f) { return new Promise((res) => { const t0 = performance.now(); const go = (t) => { const k = Math.min(1, (t - t0) / ms); f(k); if (k < 1) requestAnimationFrame(go); else res(); }; requestAnimationFrame(go); }); }
function beep() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(880, actx.currentTime); o.frequency.setValueAtTime(1320, actx.currentTime + 0.12);
    g.gain.setValueAtTime(0.18, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.45);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.5);
  } catch { /* 소리가 안 나도 괜찮아요 */ }
}
function startSnow(svg, my) {
  const L = svg.querySelector('.snowL'); if (!L || L.dataset.on) return; L.dataset.on = '1';
  const flakes = Array.from({ length: 36 }, (_, i) => ({ x: (i * 53) % W, y: (i * 37) % H, v: 0.4 + (i % 5) * 0.15, r: 1.5 + (i % 3) }));
  L.innerHTML = flakes.map(() => '<circle fill="#fff" stroke="#C9DCE6" stroke-width=".4"/>').join('');
  const cs = [...L.children];
  const loop = () => {
    if (my !== runId || !svg.isConnected) return;
    flakes.forEach((f, i) => { f.y += f.v; f.x += Math.sin((f.y + i) / 14) * 0.3; if (f.y > H) f.y = -4; cs[i].setAttribute('cx', f.x.toFixed(1)); cs[i].setAttribute('cy', f.y.toFixed(1)); cs[i].setAttribute('r', f.r); });
    requestAnimationFrame(loop);
  };
  loop();
}
function bubble(svg, x, text) {
  const fx = svg.querySelector('.fx'), t = String(text), w = Math.max(40, Math.min(200, t.length * 12 + 20));
  const bx = Math.max(4, Math.min(W - w - 4, x - w / 2));
  fx.innerHTML = `<g class="bub"><rect x="${bx}" y="${GROUND - 128}" width="${w}" height="30" rx="15" fill="#fff" stroke="#5B3F33" stroke-width="1.8"/><path d="M${x - 6} ${GROUND - 99} L${x} ${GROUND - 88} L${x + 6} ${GROUND - 99} Z" fill="#fff" stroke="#5B3F33" stroke-width="1.8" stroke-linejoin="round"/><rect x="${x - 7}" y="${GROUND - 101}" width="14" height="3" fill="#fff"/><text x="${bx + w / 2}" y="${GROUND - 108}" font-size="14" text-anchor="middle" fill="#3B2A22">${esc(t)}</text></g>`;
}
// 장면을 처음부터 ▶. onStep(i): 지금 하고 있는 블록 번호(줄 블록 기준). 돌려주는 값: 끝까지 했는지
export async function play(svg, scene, { onStep } = {}) {
  const my = ++runId, hero = svg.querySelector('.hero'), body = svg.querySelector('.body'), arm = svg.querySelector('.armR');
  svg.querySelector('.fx').innerHTML = ''; const L = svg.querySelector('.snowL'); L.innerHTML = ''; delete L.dataset.on;
  let x = X_START; hero.setAttribute('transform', `translate(${heroX(x)} ${GROUND})`);
  // 줄 블록 번호를 따라가려고, 펼친 할 일마다 원래 번호를 붙여요
  const src = []; scene.blocks.forEach((b, i) => { if (b.t === 'repeat') return; const prev = scene.blocks[i - 1]; const n = prev && prev.t === 'repeat' ? prev.n : 1; for (let k = 0; k < n; k++) src.push(prev && prev.t === 'repeat' ? i - 1 : i); });
  const steps = compile(scene.blocks);
  for (let i = 0; i < steps.length; i++) {
    if (my !== runId) return false;
    onStep?.(src[i] ?? -1);
    const s = steps[i];
    if (s.t === 'right' || s.t === 'left') {
      const to = Math.max(0, Math.min(6, x + (s.t === 'right' ? 1 : -1)));
      const fromX = heroX(x), toX = heroX(to); body.setAttribute('transform', s.t === 'left' ? 'scale(-1 1)' : '');
      if (to === x) { await tween(300, (k) => hero.setAttribute('transform', `translate(${fromX + Math.sin(k * Math.PI) * (s.t === 'right' ? 5 : -5)} ${GROUND})`)); }
      else await tween(450, (k) => hero.setAttribute('transform', `translate(${fromX + (toX - fromX) * k} ${GROUND - Math.abs(Math.sin(k * Math.PI * 2)) * 4})`));
      x = to;
    } else if (s.t === 'jump') {
      await tween(520, (k) => hero.setAttribute('transform', `translate(${heroX(x)} ${GROUND - Math.sin(k * Math.PI) * 38})`));
    } else if (s.t === 'wave') {
      await tween(700, (k) => arm.setAttribute('transform', `rotate(${-Math.sin(k * Math.PI * 4) * 40 - 110 * Math.sin(k * Math.PI)} 13.5 -29)`));
      arm.removeAttribute('transform');
    } else if (s.t === 'snow') { startSnow(svg, my); await sleep(500); }
    else if (s.t === 'say') { bubble(svg, heroX(x), s.text); await sleep(1300); }
    else if (s.t === 'ding') {
      beep(); const fx = svg.querySelector('.fx'), n = document.createElementNS(NS, 'text');
      n.textContent = '♪'; n.setAttribute('font-size', '22'); n.setAttribute('fill', '#E8604F'); fx.appendChild(n);
      await tween(600, (k) => { n.setAttribute('x', heroX(x) + 14 + k * 10); n.setAttribute('y', GROUND - 80 - k * 30); n.setAttribute('opacity', 1 - k); }); n.remove();
    }
  }
  if (my === runId) onStep?.(-1);
  return my === runId;
}
export const stop = () => { runId++; };

// 표지
export function coverHtml(book) {
  return `<div class="cover" style="--cv:${COVERS[book.cover | 0]}"><svg class="cspark" viewBox="0 0 100 125" aria-hidden="true">${spark(14, 18, .9, '#FFFFFF')}${spark(86, 30, .7, '#FFFFFF')}${spark(80, 104, 1, '#FFFFFF')}${spark(18, 96, .6, '#FFFFFF')}<circle cx="30" cy="40" r="1.6" fill="#fff"/><circle cx="74" cy="64" r="1.4" fill="#fff"/></svg><div class="ctitle">${esc(book.title || '제목을 써요')}</div>
    <div class="chero">${heroBadge(book.hero, 70)}</div><div class="cnick">지은이 ${esc(book.nick || '작가 별명')}</div></div>`;
}
export { SCENE_NAMES, esc };
export const bgThumb = (id) => uniq(`<svg viewBox="0 0 ${W} ${H}" xmlns="${NS}">${stickerDefs(2.6)}${BG[id] || BG.village}</svg>`);
