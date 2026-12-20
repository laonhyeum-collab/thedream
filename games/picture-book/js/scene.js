// 꼬마 그림책 작가 — 장면 그림과 ▶ 움직이기(앱·책 보기·우리 반 책장이 함께 써요)
import { LOOK, COVERS, compile, X_START, SCENE_NAMES } from './book-logic.js';

const NS = 'http://www.w3.org/2000/svg';
export const W = 320, H = 200, GROUND = 172;
export const heroX = (x) => 34 + x * 42;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ── 배경 4가지(겨울 느낌) ──
const BG = {
  village: `<rect width="320" height="200" fill="#D6ECF8"/><circle cx="270" cy="38" r="18" fill="#FFE7A3"/>
    <g><rect x="22" y="110" width="58" height="50" fill="#F3D9B8"/><path d="M14 112 L51 80 L88 112 Z" fill="#C8553D"/><path d="M14 112 L51 80 L88 112 L80 112 L51 88 L22 112 Z" fill="#fff"/><rect x="44" y="132" width="14" height="28" fill="#8A5A3B"/><rect x="28" y="120" width="12" height="10" fill="#FFE7A3"/></g>
    <g><rect x="210" y="104" width="70" height="56" fill="#FBE3C8"/><path d="M200 106 L245 70 L290 106 Z" fill="#8A5A3B"/><path d="M200 106 L245 70 L290 106 L281 106 L245 78 L209 106 Z" fill="#fff"/><rect x="232" y="128" width="16" height="32" fill="#C8553D"/><rect x="258" y="116" width="14" height="12" fill="#FFE7A3"/></g>
    <g><path d="M130 160 L150 112 L170 160 Z" fill="#5E9B5A"/><path d="M138 140 L150 112 L162 140 Z" fill="#fff" opacity=".8"/></g>
    <rect y="160" width="320" height="40" fill="#FFFFFF"/><path d="M0 160 Q80 152 160 160 T320 160 V164 H0 Z" fill="#EEF5F8"/>`,
  forest: `<rect width="320" height="200" fill="#DDEFF7"/>
    ${[[30, 1], [80, 0.8], [250, 1.1], [300, 0.85], [180, 0.7]].map(([x, s]) => `<g transform="translate(${x} 160) scale(${s})"><rect x="-5" y="-14" width="10" height="14" fill="#8A5A3B"/><path d="M-30 -14 L0 -70 L30 -14 Z" fill="#4F8A4E"/><path d="M-24 -40 L0 -90 L24 -40 Z" fill="#5E9B5A"/><path d="M-12 -66 L0 -90 L12 -66 Z" fill="#fff"/></g>`).join('')}
    <rect y="160" width="320" height="40" fill="#FFFFFF"/><path d="M0 160 Q60 154 120 160 T240 160 T320 158 V164 H0 Z" fill="#EEF5F8"/>`,
  home: `<rect width="320" height="200" fill="#FCE9D2"/><rect y="160" width="320" height="40" fill="#D9A774"/><g stroke="#C4915F" stroke-width="2"><path d="M0 172 H320 M0 186 H320"/></g>
    <rect x="34" y="40" width="70" height="56" rx="4" fill="#D6ECF8" stroke="#8A5A3B" stroke-width="5"/><path d="M69 40 V96 M34 68 H104" stroke="#8A5A3B" stroke-width="3"/><circle cx="50" cy="54" r="2" fill="#fff"/><circle cx="88" cy="80" r="2" fill="#fff"/><circle cx="60" cy="86" r="2" fill="#fff"/>
    <rect x="200" y="84" width="90" height="76" fill="#C8553D"/><rect x="216" y="108" width="58" height="52" fill="#5A3A26"/><path d="M230 160 Q238 130 245 150 Q252 124 260 160 Z" fill="#F2B33D"/><rect x="194" y="78" width="102" height="10" fill="#8A5A3B"/>
    <rect x="130" y="126" width="50" height="34" rx="8" fill="#F08DA6"/>`,
  park: `<rect width="320" height="200" fill="#D6ECF8"/>
    <g stroke="#C8553D" stroke-width="5" fill="none"><path d="M30 160 L55 80 L80 160 M120 160 L95 80 L120 160"/><path d="M50 82 H100"/></g><g stroke="#8A5A3B" stroke-width="2"><path d="M65 82 V130 M85 82 V130"/></g><rect x="60" y="128" width="30" height="6" fill="#F2B33D"/>
    <path d="M210 160 L210 96 L228 96 L290 160 Z" fill="#F2B33D"/><rect x="200" y="96" width="10" height="64" fill="#6BAF5B"/>
    <g transform="translate(160 160)"><circle cy="-14" r="16" fill="#fff" stroke="#E3EEF3"/><circle cy="-40" r="11" fill="#fff" stroke="#E3EEF3"/><circle cx="-4" cy="-42" r="1.6" fill="#333"/><circle cx="4" cy="-42" r="1.6" fill="#333"/><path d="M0 -39 L8 -37 L0 -36 Z" fill="#F08A3A"/></g>
    <rect y="160" width="320" height="40" fill="#FFFFFF"/>`,
};

// ── 주인공(사람). 발 끝이 (0,0) ──
export function heroSvg(h = {}) {
  const sk = LOOK.skin[h.skin | 0], hr = LOOK.hair[h.hair | 0], sh = LOOK.shirt[h.shirt | 0];
  const hairBack = [
    '',
    `<circle cx="-15" cy="-52" r="6" fill="${hr}"/><circle cx="15" cy="-52" r="6" fill="${hr}"/>`,
    `<path d="M-14 -66 Q-16 -46 -10 -42 H10 Q16 -46 14 -66 Z" fill="${hr}"/>`,
  ][h.style | 0];
  const hat = [
    '',
    `<path d="M-14 -70 Q0 -88 14 -70 Z" fill="#E8604F"/><rect x="-15" y="-72" width="30" height="5" rx="2" fill="#fff"/><circle cy="-87" r="4" fill="#fff"/>`,
    `<path d="M4 -76 L14 -82 L14 -70 Z M4 -76 L-6 -82 L-6 -70 Z" fill="#F08DA6"/><circle cx="4" cy="-76" r="2.5" fill="#E8604F"/>`,
    `<path d="M-10 -72 L-10 -82 L-5 -77 L0 -84 L5 -77 L10 -82 L10 -72 Z" fill="#F2C230" stroke="#C99A1E" stroke-width="1"/>`,
  ][h.hat | 0];
  return `<g class="legs"><rect x="-8" y="-18" width="6" height="16" rx="3" fill="#5A4A42"/><rect x="2" y="-18" width="6" height="16" rx="3" fill="#5A4A42"/><ellipse cx="-5" cy="-2" rx="5" ry="3" fill="#3B2A22"/><ellipse cx="5" cy="-2" rx="5" ry="3" fill="#3B2A22"/></g>
  <path d="M-12 -18 Q-13 -40 0 -40 Q13 -40 12 -18 Z" fill="${sh}"/>
  <g class="armL"><rect x="-17" y="-38" width="6" height="18" rx="3" fill="${sh}"/><circle cx="-14" cy="-20" r="3.5" fill="${sk}"/></g>
  <g class="armR" style="transform-origin:13px -36px"><rect x="11" y="-38" width="6" height="18" rx="3" fill="${sh}"/><circle cx="14" cy="-20" r="3.5" fill="${sk}"/></g>
  ${hairBack}<circle cy="-56" r="15" fill="${sk}"/>
  <path d="M-15 -56 Q-15 -72 0 -72 Q15 -72 15 -56 Q8 -64 0 -63 Q-8 -64 -15 -56 Z" fill="${hr}"/>
  <circle cx="-5" cy="-55" r="2" fill="#2F2A28"/><circle cx="5" cy="-55" r="2" fill="#2F2A28"/><path d="M-4 -49 Q0 -46 4 -49" stroke="#8A3B2E" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <circle cx="-9" cy="-50" r="2.5" fill="#F08DA6" opacity=".5"/><circle cx="9" cy="-50" r="2.5" fill="#F08DA6" opacity=".5"/>${hat}`;
}
export function heroBadge(h, size = 64) {
  return `<svg viewBox="-24 -94 48 98" width="${size}" height="${size * 2}" xmlns="${NS}">${heroSvg(h)}</svg>`;
}

// 장면 그림 그리기(주인공은 처음 자리). 돌려주는 값: svg
export function drawScene(box, scene, hero, label = '') {
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="${NS}" class="scene">${BG[scene.bg] || BG.village}
    <g class="snowL"></g><g class="hero" transform="translate(${heroX(X_START)} ${GROUND})"><g class="body">${heroSvg(hero)}</g></g><g class="fx"></g>
    ${label ? `<text x="10" y="20" font-size="12" fill="#5A4A42">${esc(label)}</text>` : ''}</svg>`;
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
  fx.innerHTML = `<g class="bub"><rect x="${bx}" y="${GROUND - 128}" width="${w}" height="30" rx="12" fill="#fff" stroke="#5A4A42" stroke-width="1.5"/><path d="M${x - 6} ${GROUND - 99} L${x} ${GROUND - 88} L${x + 6} ${GROUND - 99} Z" fill="#fff" stroke="#5A4A42" stroke-width="1.5"/><rect x="${x - 7}" y="${GROUND - 101}" width="14" height="3" fill="#fff"/><text x="${bx + w / 2}" y="${GROUND - 108}" font-size="14" text-anchor="middle" fill="#3B2A22">${esc(t)}</text></g>`;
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
      await tween(700, (k) => arm.setAttribute('transform', `rotate(${-Math.sin(k * Math.PI * 4) * 50 - 120 * Math.sin(k * Math.PI)} 14 -36)`));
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
  return `<div class="cover" style="--cv:${COVERS[book.cover | 0]}"><div class="ctitle">${esc(book.title || '제목을 써요')}</div>
    <div class="chero">${heroBadge(book.hero, 70)}</div><div class="cnick">지은이 ${esc(book.nick || '작가 별명')}</div></div>`;
}
export { SCENE_NAMES, esc };
export const bgThumb = (id) => `<svg viewBox="0 0 ${W} ${H}" xmlns="${NS}">${BG[id] || BG.village}</svg>`;
