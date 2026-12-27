// ▶ 게임 한 판: 조립 게임은 여기서, 특별 게임은 special.html 을 창 안에 띄워요
import { setup, step, VW, VH } from './sim.js';
import { draw, loadArt } from './draw.js';
import { MOVES, SPECIALS, sentence, goalSay } from './parts.js';
import { sound, beep, SFX } from './sound.js';
export { sound };

const el = (t, cls, txt) => { const n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const KEYS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', Space: 'fire' };

// box 안에 게임을 띄워요. onEnd('win'|'lose') · 돌려주는 stop() 을 꼭 불러 주세요
export function mountPlayer(box, g, { onEnd = () => {}, winNote = '', by = '' } = {}) {
  box.replaceChildren();
  if (g.kind === 'duel') {   // 🤝 친구랑 한판: 입체 화면은 이때만 불러와요
    let off = null, gone = false; box.append(el('p', 'hint', '경기장을 준비하고 있어요…'));
    import('./duel/ui.js').then((m) => { if (!gone) { box.replaceChildren(); off = m.mountDuel(box, g, { onEnd, by }); } }).catch(() => { if (!gone) box.replaceChildren(el('p', 'hint', '경기장을 불러오지 못했어요. 인터넷을 보고 다시 열어 주세요')); });
    return () => { gone = true; off?.(); box.replaceChildren(); };
  }
  if (g.kind === 'sp') {
    const f = el('iframe', 'sp'); f.title = SPECIALS[g.sp].nm; f.src = new URL('../special.html', import.meta.url).href;
    const on = (e) => { if (e.source !== f.contentWindow || e.origin !== location.origin || !e.data) return; if (e.data.type === 'sp-ready') f.contentWindow.postMessage({ type: 'sp-game', g, sound: sound.on }, location.origin); if (e.data.type === 'sp-size') f.style.height = Math.min(1400, Math.max(300, e.data.h | 0)) + 'px'; if (e.data.type === 'sp-end') onEnd(e.data.win ? 'win' : 'lose'); };
    addEventListener('message', on); box.append(f);
    return () => { removeEventListener('message', on); box.replaceChildren(); };
  }
  const hud = el('div', 'hud'), stage = el('div', 'stage'), cv = el('canvas'), over = el('div', 'over'), pad = el('div', 'pad'), hint = el('p', 'hint');
  hud.setAttribute('aria-live', 'off'); cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', sentence(g));
  stage.append(cv, over); box.append(hud, stage, pad, hint);
  const ratio = Math.min(2, Math.max(1, devicePixelRatio || 1)); cv.width = VW * ratio; cv.height = VH * ratio;
  const c = cv.getContext('2d'); let S = setup(g), A = null, run = false, raf = 0, last = 0, acc = 0, dead = false, inp = {}, now = 0;
  hint.textContent = MOVES[g.move].key + (g.goal === 'hit' && g.move !== 'shoot' ? ' · 스페이스로 쏴요' : '');
  // 화면 단추
  const canFire = g.goal === 'hit' || g.move === 'shoot';
  const mk = (k, t, lab, cls = '') => { const b = el('button', 'key ' + cls, t); b.type = 'button'; b.setAttribute('aria-label', lab); b.onpointerdown = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* 괜찮아요 */ } inp[k] = 1; b.classList.add('on'); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { inp[k] = 0; b.classList.remove('on'); }; b.oncontextmenu = (e) => e.preventDefault(); return b; };
  const L = el('div', 'keys'), Rr = el('div', 'keys'), upName = g.move === 'fly' ? '🎈 올라가기' : '⤴ 점프';
  if (g.move === 'walk' || g.move === 'drive') { L.classList.add('cross'); L.append(mk('u', '▲', '위', 'up'), mk('l', '◀', '왼쪽', 'lt'), mk('d', '▼', '아래', 'dn'), mk('r', '▶', '오른쪽', 'rt')); } else if (g.move !== 'run') L.append(mk('l', '◀', '왼쪽'), mk('r', '▶', '오른쪽'));
  if (['jump', 'run', 'fly'].includes(g.move)) Rr.append(mk('u', upName, upName, 'wide'));
  if (canFire) Rr.append(mk('fire', '🎯 쏘기', '쏘기', 'wide'));
  pad.append(...[L, Rr].filter((x) => x.children.length)); pad.classList.toggle('one', pad.children.length < 2);
  const kd = (e) => { const k = KEYS[e.code]; if (!k || !run || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; e.preventDefault(); inp[k] = 1; if (k === 'fire' && ['jump', 'run', 'fly'].includes(g.move) && !canFire) inp.u = 1; };
  const ku = (e) => { const k = KEYS[e.code]; if (!k) return; inp[k] = 0; if (k === 'fire') inp.u = 0; };
  const clear = () => { inp = {}; pad.querySelectorAll('.on').forEach((b) => b.classList.remove('on')); };
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', clear);
  function paintHud() {
    const left = Math.max(0, S.need - S.got), t = [];
    t.push('❤️'.repeat(Math.max(0, S.lives)) + '🤍'.repeat(Math.max(0, S.maxLives - S.lives)));
    if (g.goal === 'survive') t.push(`⏰ ${Math.ceil(left)}초 남았어요`); else if (g.goal === 'reach') t.push(`🚩 ${Math.min(99, Math.floor(100 * (g.move === 'run' ? S.scroll / S.far : S.h.x / S.w)))}%`); else t.push(`${{ collect: '모은 것', hit: '맞힌 것', deliver: '배달', rescue: '구한 친구' }[g.goal]} ${S.got} / ${S.need}`);
    if (S.h.star > 0) t.push('🌟 무적!');
    const s = t.join('|'); if (hud.dataset.s !== s) { hud.dataset.s = s; hud.replaceChildren(...t.map((x) => el('span', '', x))); }
  }
  function card(title, text, label, cls) {
    over.replaceChildren(); over.hidden = false; const d = el('div', 'card ' + (cls || '')), b = el('button', 'btn go', label); b.type = 'button'; b.onclick = start; d.append(el('strong', '', title), el('p', '', text), b); over.append(d); return b;
  }
  function start() { if (S.done || S.t) S = setup(g); clear(); over.hidden = true; run = true; last = performance.now(); acc = 0; beep(1, 0.01, 'sine', 0.0001); cv.focus({ preventScroll: true }); }
  function frame(ts) {
    if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(0.1, (ts - last) / 1000 || 0); last = ts; now += dt;
    if (run && !S.done) { acc += dt; while (acc >= 1 / 60 && !S.done) { step(S, inp, 1 / 60); acc -= 1 / 60; for (const e of S.ev) SFX[e]?.(); } if (S.done) finish(); }
    if (A) { c.setTransform(ratio, 0, 0, ratio, 0, 0); draw(c, S, A, now); } paintHud();
  }
  function finish() {
    run = false; clear(); SFX[S.done](); const win = S.done === 'win';
    setTimeout(() => { if (dead) return; card(win ? '이겼어요! 🎉' : '아깝다! 다시 해 봐요', win ? winNote || `${Math.round(S.t)}초 만에 해냈어요` : '하트가 다 없어졌어요', '다시 하기', win ? 'win' : ''); onEnd(S.done); }, 450);
  }
  card(g.name || '내 게임', goalSay(g) + '!', '▶ 시작하기');
  loadArt(g).then((a) => { A = a; }); raf = requestAnimationFrame(frame);
  if (box.dataset.debug !== undefined) box.sim = () => S;
  return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', clear); box.replaceChildren(); };
}
// 오락실 카드 그림: 첫 장면을 작게 그려요(그림 파일을 저장하지 않아요)
export async function thumb(cv, g) {
  const { thingSvg, heroSvg, drawingSvg, load } = await import('./art.js');
  cv.width = 480; cv.height = 288; const c = cv.getContext('2d'); c.setTransform(0.6, 0, 0, 0.6, 0, 0);
  if (g.kind === 'duel') { const [{ DUELS }, { PLACES }] = await Promise.all([import('./duel/kinds.js'), import('./parts.js')]), i = new Image(); i.src = new URL(`../img/duel-${g.duel}.jpg`, import.meta.url).href; await i.decode(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(i, 0, 0, 480, 288); c.font = '24px Jua, sans-serif'; const t = `${DUELS[g.duel].em} 친구랑 · ${PLACES[g.place].em} ${g.place}`, w = c.measureText(t).width + 26; c.fillStyle = '#FFD23F'; c.beginPath(); c.roundRect(10, 10, w, 38, 19); c.fill(); c.fillStyle = '#4A3126'; c.textBaseline = 'middle'; c.fillText(t, 23, 30); return; }
  if (g.kind === 'mix') { const S = setup({ ...g, twist: g.twist.filter((t) => t !== 'dark') }); const h = S.h; if (S.top) h.x = 150; else if (g.move !== 'run') h.x = Math.min(S.w - 400, 400); if (g.move === 'fly') h.y = 230; if (!S.foes.length) S.foes.push({ x: h.x + 190, y: S.top ? 150 : 200 }, { x: h.x - 200, y: 110 }); const Z = 1.75, X = g.move === 'run' ? h.x : h.x - Math.max(0, Math.min(S.w - VW, h.x - VW / 2)), tx = Math.max(480 - VW * 0.6 * Z, Math.min(0, 240 - X * 0.6 * Z)), ty = Math.max(288 - VH * 0.6 * Z, Math.min(0, 160 - h.y * 0.6 * Z)), a = await loadArt(g); const o = document.createElement('canvas'); o.width = 1120; o.height = 672; const q = o.getContext('2d'); q.scale(1.4, 1.4); draw(q, S, a, 0); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(o, tx, ty, VW * 0.6 * Z, VH * 0.6 * Z); return; }
  const cols = { 마을: '#BFDD98', 숲: '#A8D084', '눈 덮인 산': '#FBEFE4', 운동장: '#EFC48A', 우주: '#6B4540', 교실: '#EBCB97' }; c.fillStyle = cols[g.place]; c.fillRect(0, 0, VW, VH);
  const r = SPECIALS[g.sp].role, im = await load(r === 'hero2' ? heroSvg(g.hero === '닌자' ? '공주' : '닌자') : thingSvg(r === 'good' || r === 'brick' ? g.good : g.foeArt)), he = await load(g.draw ? drawingSvg(g.draw) : heroSvg(g.hero));
  for (const [x, y, s] of [[560, 130, 110], [650, 290, 130], [470, 330, 90]]) c.drawImage(im, x - s / 2, y - s / 2, s * (im.naturalWidth / im.naturalHeight), s);
  const w = 300 * (he.naturalWidth / he.naturalHeight); c.drawImage(he, 230 - w / 2, 100, w, 300);
}
