// ❄ 배움섬 겨울 시즌 2·3단계 놀이: ?play=sled | snowball | marshmallow | top | stage(축제 무대) | dance | firework | gift | quiz
// 게임 월드의 썰매 언덕·눈싸움 마당·모닥불·팽이 마당을 누르면 창 안에서 열려요. 계산은 ../../entry-playground/js/winter.js
// 눈싸움은 기획의 '한계'대로 컴퓨터 친구와 해요(지금 저장소는 3초마다 새로고침이라 여러 명이 동시에 던지기엔 느려요).
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { whoAmI, getStars, addStars } from './progress.js';
import { backToPlaza, toast } from './hud.js';
import * as W from '../../entry-playground/js/winter.js';
import { loadBank, pickRound } from './bank.js';
import { showCard } from './card.js';
import { cloudReady } from './cloud.js';

const $ = (s) => document.querySelector(s);
const who = whoAmI(location.search, CLASS_CONFIG.classCode);
await cloudReady(who);   // ☁ 계정의 별·기록을 먼저 받아요(어느 기기에서도 같게)
const NS = 'http://www.w3.org/2000/svg';
const field = $('#field'), ctrl = $('#ctrl');
const say = (t) => { $('#say').textContent = t; };
const info = (t) => { $('#info').textContent = t; $('#info').hidden = !t; };
const PLAY = new URLSearchParams(location.search).get('play') || 'sled';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#stars').textContent = getStars(who);
$('#home').onclick = backToPlaza;

function svg(w, h) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${h}`); return s; }
function el(parent, tag, at = {}, txt) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; parent.append(e); return e; }
function btn(text, cls, onClick) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls; b.textContent = text; if (onClick) b.onclick = onClick; return b; }
// 누르고 있는 동안(마우스·손가락·스페이스)
function holdBtn(text, onDown, onUp) {
  const b = btn(text, 'wp-big');
  const down = (e) => { if (e) e.preventDefault(); if (b.classList.contains('on')) return; b.classList.add('on'); onDown(); };
  const up = () => { if (!b.classList.contains('on')) return; b.classList.remove('on'); onUp(); };
  b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); down(e); });
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
  b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
  b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
  return b;
}
let loopId = 0;
function loop(fn) {   // fn(dt) 가 false 를 돌려주면 멈춰요
  const id = ++loopId; let last = performance.now();
  const tick = (now) => { if (id !== loopId) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (fn(dt) !== false) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
const stop = () => { loopId++; };

// 끝: 처음이면 ★, 다시 하기 · 광장으로
function finish(ok, text) {
  stop();
  const p = W.PLAYS.find((x) => x.id === PLAY);
  if (ok) {
    const first = W.markDone(who, PLAY);
    if (first) { addStars(who, p.star); toast(`${p.icon} 오늘 놀이 완료! ★ +${p.star}`, 2200); } else toast(`${p.icon} 잘했어요!`, 1600);
    $('#stars').textContent = getStars(who);
  }
  say(text);
  ctrl.replaceChildren(btn('🔁 한 번 더', 'out', () => GAMES[PLAY].start()), btn('🏝 광장으로', 'go', backToPlaza));
  ctrl.firstChild.focus();
}

// ---------- 🛷 썰매 레이스 ----------
const sled = {
  start() {
    stop(); info(''); const items = W.sledCourse(W.daySeed(W.today()));
    const st = { lane: 2, y: 0, slowT: 0, got: new Set(), bump: 0, t: 0, run: false };
    const Wd = 500, H = 560, LX = (l) => 70 + l * 90, SY = 130, PX = 40;
    field.replaceChildren(); const s = svg(Wd, H); field.append(s);
    el(s, 'rect', { x: 0, y: 0, width: Wd, height: H, fill: '#F7FBFF' });
    for (let l = 1; l < W.SLED.lanes; l++) el(s, 'line', { x1: 25 + l * 90, y1: 0, x2: 25 + l * 90, y2: H, stroke: '#DDEBF8', 'stroke-width': 3, 'stroke-dasharray': '14 12' });
    const world = el(s, 'g', {});
    for (const it of items) {
      const g = el(world, 'g', { transform: `translate(${LX(it.lane)} ${SY + it.y * PX})` }); it.g = g;
      if (it.kind === 'star') el(g, 'text', { 'text-anchor': 'middle', y: 14, 'font-size': 40 }, '⭐');
      else { el(g, 'polygon', { points: '0,-30 26,18 -26,18', fill: '#3F9A5A' }); el(g, 'polygon', { points: '0,-30 14,-6 -14,-6', fill: '#FFFFFF' }); el(g, 'rect', { x: -5, y: 18, width: 10, height: 12, fill: '#6B4430' }); }
    }
    const fy = SY + W.SLED.length * PX;
    for (let i = 0; i < 10; i++) el(world, 'rect', { x: i * 50, y: fy, width: 50, height: 22, fill: i % 2 ? '#262338' : '#FFFFFF' });
    el(world, 'text', { x: Wd / 2, y: fy + 60, 'text-anchor': 'middle', 'font-size': 36, fill: '#2E5F96' }, '🏁 결승');
    const me = el(s, 'g', {});
    el(me, 'rect', { x: -26, y: -16, width: 52, height: 34, rx: 10, fill: '#E5534B' });
    el(me, 'rect', { x: -30, y: 18, width: 60, height: 6, rx: 3, fill: '#7A4A2A' });
    el(me, 'text', { 'text-anchor': 'middle', y: 6, 'font-size': 30 }, '🧒');
    const paint = () => { world.setAttribute('transform', `translate(0 ${-st.y * PX})`); me.setAttribute('transform', `translate(${LX(st.lane)} ${SY + (st.bump > 0 ? Math.sin(st.bump * 40) * 4 : 0)})`); info(`⭐ ${st.got.size} · ⏱ ${st.t.toFixed(1)}초`); };
    const move = (d) => { if (st.run) { st.lane = W.sledLane(st.lane, d); paint(); } };
    paint();
    say('맨 위에서 출발해요! ⬅ ➡ 로 줄을 바꿔 ⭐는 줍고 🌲는 피해요');
    const L = btn('⬅ 왼쪽', 'out', () => move(-1)), R = btn('오른쪽 ➡', 'out', () => move(1));
    const go = btn('🛷 출발!', 'go', () => {
      go.remove(); st.run = true; say('씽씽~! 결승까지 가요'); L.focus();
      loop((dt) => {
        const v = W.SLED.speed * (st.slowT > 0 ? W.SLED.slow : 1);
        st.slowT = Math.max(0, st.slowT - dt); st.bump = Math.max(0, st.bump - dt); st.t += dt;
        const y0 = st.y; st.y = Math.min(W.SLED.length, st.y + v * dt);
        for (const it of W.sledPass(items, st.lane, y0, st.y)) {
          if (it.kind === 'star' && !st.got.has(it)) { st.got.add(it); it.g.style.opacity = '0.15'; }
          else if (it.kind === 'tree') { st.slowT = W.SLED.slowTime; st.bump = 0.4; toast('쿵! 🌲 천천히…', 700); }
        }
        paint();
        if (st.y >= W.SLED.length) { st.run = false; finish(true, `🏁 도착! ⭐ ${st.got.size}개 줍고 ${st.t.toFixed(1)}초 걸렸어요`); return false; }
        return true;
      });
    });
    ctrl.replaceChildren(L, go, R); go.focus();
    field.onpointerdown = (e) => { const r = field.getBoundingClientRect(); move(e.clientX < r.left + r.width / 2 ? -1 : 1); };
    onkeydown = (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); move(1); } };
  },
};

// ---------- ❄ 눈싸움(컴퓨터 친구와) ----------
const FRIENDS = ['🐻', '🐰', '🦊', '🐧'];
const snowball = {
  start() {
    stop(); field.onpointerdown = null; onkeydown = null;
    const st = { hits: 0, ouch: 0, block: 0, left: W.SNOWBALL.time, up: [], next: 1.0, warn: null };
    const Wd = 800, H = 420, HX = (i) => 120 + i * 187;
    field.replaceChildren(); const s = svg(Wd, H); field.append(s);
    el(s, 'rect', { x: 0, y: H - 120, width: Wd, height: 120, fill: '#FFFFFF' });
    const pops = [], walls = el(s, 'g', {});
    for (let i = 0; i < W.SNOWBALL.holes; i++) {
      const g = el(s, 'g', { class: 'wp-pop', role: 'button', tabindex: '0', 'aria-label': `${i + 1}번 벽 친구에게 던지기` });
      el(g, 'text', { x: HX(i), y: 260, 'text-anchor': 'middle', 'font-size': 76 }, FRIENDS[i]);
      const bang = el(g, 'text', { x: HX(i) + 44, y: 190, 'font-size': 40, fill: '#E5534B' }, '❗'); bang.style.display = 'none';
      g.style.transition = reduce ? 'none' : 'transform .15s'; g.style.transform = 'translateY(120px)';
      const hit = () => throwAt(i); g.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(); }); g.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); hit(); } });
      pops.push({ g, bang, t: 0, warn: false });
      el(walls, 'path', { d: `M${HX(i) - 80} ${H - 60} q0 -78 80 -78 q80 0 80 78 z`, fill: '#FFFFFF', stroke: '#C9DDF2', 'stroke-width': 4 });
    }
    el(s, 'rect', { x: 0, y: H - 64, width: Wd, height: 64, fill: '#FFFFFF' });   // 숨은 친구는 벽 아래 눈에 가려요
    s.append(walls);
    const splat = el(s, 'text', { x: Wd / 2, y: 120, 'text-anchor': 'middle', 'font-size': 80 }, '💥'); splat.style.display = 'none';
    const hideB = btn('🛡 숨기', 'wp-hide', () => { if (st.warn != null) { st.block++; const p = pops[st.warn]; p.warn = false; p.bang.style.display = 'none'; st.warn = null; toast('🛡 막았어요!', 700); } else toast('지금은 괜찮아요', 600); });
    const show = (i, warn) => { const p = pops[i]; p.t = warn ? 1.3 : 1.25; p.warn = warn; p.bang.style.display = warn ? '' : 'none'; p.g.style.transform = 'translateY(0)'; if (warn) { st.warn = i; hideB.classList.add('warn'); } };
    const hide = (i) => { const p = pops[i]; p.t = 0; p.g.style.transform = 'translateY(120px)'; if (p.warn) { p.warn = false; p.bang.style.display = 'none'; } if (st.warn === i) st.warn = null; if (st.warn == null) hideB.classList.remove('warn'); };
    function throwAt(i) {
      const p = pops[i]; if (!st.run || p.t <= 0) return;
      st.hits++; const ball = el(s, 'circle', { cx: Wd / 2, cy: H, r: 16, fill: '#fff', stroke: '#9FC3E8', 'stroke-width': 3 });
      ball.animate?.([{ transform: 'translate(0,0)' }, { transform: `translate(${HX(i) - Wd / 2}px,${-200}px)` }], { duration: 220, easing: 'ease-out' }).finished.then(() => ball.remove(), () => ball.remove());
      if (!ball.animate) ball.remove();
      hide(i); paintInfo();
      if (W.snowballEnd(st.hits, st.ouch, st.left) === 'win') { st.run = false; finish(true, `❄ 이겼어요! ${st.hits}번 맞히고 ${st.block}번 막았어요`); }
    }
    const paintInfo = () => info(`❄ ${st.hits}/${W.SNOWBALL.goal} · 🛡 ${st.block} · ⏱ ${Math.ceil(st.left)}초`);
    paintInfo();
    say(`벽 뒤 친구가 고개를 내밀면 눌러서 눈덩이를 던져요! ❗가 뜨면 🛡 숨기(스페이스)! ${W.SNOWBALL.time}초 안에 ${W.SNOWBALL.goal}번 맞혀요`);
    const go = btn('❄ 시작!', 'go', () => {
      go.remove(); st.run = true; hideB.focus();
      loop((dt) => {
        if (!st.run) return false;
        st.left -= dt; st.next -= dt;
        pops.forEach((p, i) => { if (p.t > 0) { p.t -= dt; if (p.t <= 0) { if (p.warn) { st.ouch++; splat.style.display = ''; setTimeout(() => { splat.style.display = 'none'; }, 500); toast('앗, 차가워! 💦', 700); } hide(i); } } });
        if (st.next <= 0) {
          const free = pops.map((p, i) => i).filter((i) => pops[i].t <= 0);
          if (free.length) { const i = free[Math.floor(Math.random() * free.length)]; show(i, st.warn == null && Math.random() < 0.28); }
          st.next = 0.55 + Math.random() * 0.6;
        }
        paintInfo();
        if (W.snowballEnd(st.hits, st.ouch, st.left) === 'time') { st.run = false; finish(false, `⏱ 시간 끝! ${st.hits}번 맞혔어요. ${W.SNOWBALL.goal}번까지 다시 해 봐요`); return false; }
        return true;
      });
    });
    ctrl.replaceChildren(go, hideB); go.focus();
    onkeydown = (e) => { if (e.key === ' ' && document.activeElement !== go) { e.preventDefault(); hideB.click(); } const n = Number(e.key); if (n >= 1 && n <= W.SNOWBALL.holes) throwAt(n - 1); };
  },
};

// ---------- 🔥 모닥불 마시멜로 ----------
// 꾹 누르고 있으면 불에 대고, 손을 떼면 꺼내요(버튼 하나). 노릇할 때(초록) 떼면 성공
const GRADE = { raw: ['⚪', '아직 하얘요'], light: ['🟡', '조금 덜 익었어요'], golden: ['🟤', '노릇노릇 완벽해요!'], burnt: ['⚫', '앗, 탔어요'] };
const HINT = { raw: '아직 하얘요…', light: '조금만 더…', golden: '지금 꺼내요!', burnt: '앗, 타요!' };
const mallowColor = (lv) => { const a = [[255, 255, 255], [242, 196, 110], [176, 112, 52], [50, 40, 36]]; const f = Math.min(2.999, lv * 3), i = Math.floor(f), k = f - i; return `rgb(${a[i].map((c, j) => Math.round(c + (a[i + 1][j] - c) * k)).join(',')})`; };
const marshmallow = {
  start() {
    stop(); field.onpointerdown = null; onkeydown = null;
    const st = { lv: 0, near: false, tries: [], rot: 0, done: false };
    const Wd = 800, H = 420, MX = 200, MW = 400;
    field.replaceChildren(); const s = svg(Wd, H); field.append(s);
    el(s, 'rect', { x: 0, y: 0, width: Wd, height: H, fill: '#2B2F55' });
    // 익은 정도 막대: 맨 위 가운데, 크게
    const meter = el(s, 'g', { transform: `translate(${MX} 26)` });
    el(meter, 'rect', { x: 0, y: 0, width: MW, height: 34, rx: 17, fill: '#fff' });
    el(meter, 'rect', { x: MW * W.MALLOW.golden[0], y: 0, width: MW * (W.MALLOW.golden[1] - W.MALLOW.golden[0]), height: 34, fill: '#5FBF57' });
    el(meter, 'text', { x: MW * (W.MALLOW.golden[0] + W.MALLOW.golden[1]) / 2, y: 60, 'text-anchor': 'middle', 'font-size': 18, fill: '#8EF07F' }, '▲ 여기서 꺼내요');
    const mk = el(meter, 'rect', { x: -5, y: -8, width: 10, height: 50, rx: 5, fill: '#E5534B', stroke: '#fff', 'stroke-width': 2 });
    const hint = el(s, 'text', { x: Wd / 2, y: 108, 'text-anchor': 'middle', 'font-size': 30, fill: '#FFD34E' }, '');
    el(s, 'ellipse', { cx: 300, cy: 380, rx: 140, ry: 26, fill: '#3A3F6B' });
    for (let i = 0; i < 3; i++) el(s, 'rect', { x: 210 + i * 10, y: 350, width: 170, height: 22, rx: 10, fill: '#7A4A2A', transform: `rotate(${-14 + i * 14} 300 360)` });
    const fire = el(s, 'g', {});
    el(fire, 'path', { d: 'M300 360 C230 330 250 250 300 190 C350 250 370 330 300 360 Z', fill: '#FF9A2E' });
    el(fire, 'path', { d: 'M300 360 C265 335 275 290 300 255 C325 290 335 335 300 360 Z', fill: '#FFD34E' });
    const stick = el(s, 'g', {});
    el(stick, 'line', { x1: 780, y1: 120, x2: 300, y2: 0, stroke: '#8A5A2E', 'stroke-width': 9, 'stroke-linecap': 'round' });
    const mm = el(stick, 'rect', { x: 270, y: -26, width: 60, height: 52, rx: 16, fill: '#fff', stroke: '#E0D2C0', 'stroke-width': 3 });
    const paint = () => {
      stick.setAttribute('transform', `translate(0 ${st.near ? 200 : 140})`);
      mm.setAttribute('fill', mallowColor(st.lv)); mm.setAttribute('transform', `rotate(${st.rot} 300 0)`);
      mk.setAttribute('x', MW * st.lv - 5);
      const g = W.mallowGrade(st.lv);
      hint.textContent = st.near ? HINT[g] : (st.lv > 0.02 ? '' : '아래 「불에 대기」를 눌러요');
      hint.setAttribute('fill', g === 'golden' ? '#8EF07F' : g === 'burnt' ? '#FF8A80' : '#FFD34E');
      info(`🍡 ${Math.min(st.tries.length + 1, W.MALLOW.tries)}/${W.MALLOW.tries} · 노릇 ${st.tries.filter((x) => x === 'golden').length}/${W.MALLOW.need}`);
    };
    const take = () => {
      if (st.done) return;
      if (st.lv <= 0.05) { st.lv = 0; paint(); return; }
      const g = W.mallowGrade(st.lv); st.tries.push(g);
      toast(`${GRADE[g][0]} ${GRADE[g][1]}`, 1300);
      row.textContent = st.tries.map((x) => GRADE[x][0]).join(' ');
      const golden = st.tries.filter((x) => x === 'golden').length;
      if (golden >= W.MALLOW.need) { st.done = true; finish(true, `🍡 노릇노릇 ${golden}개! 맛있게 구웠어요`); return; }
      if (st.tries.length >= W.MALLOW.tries) { st.done = true; finish(false, `노릇한 마시멜로 ${golden}개예요. ${W.MALLOW.need}개를 노릇하게 구워 봐요`); return; }
      st.lv = 0; st.rot = 0; paint(); say(`새 마시멜로! ${g === 'golden' ? '잘했어요. ' : ''}다시 불에 대요`);
    };
    say(`단추를 누르면 불에 대요. 막대가 초록일 때 다시 누르면(꾹 누르고 있었다면 손을 떼면) 꺼내요! ${W.MALLOW.tries}개 중 ${W.MALLOW.need}개를 노릇하게`);
    // 기기마다 「꾹 누르기」가 끊길 수 있어(길게 누르면 메뉴가 뜨는 태블릿 등) 두 가지 다 돼요:
    //  짧게 누르면 → 불에 대고, 한 번 더 누르면 꺼내기 / 꾹 누르고 있으면 → 손을 떼면 꺼내기
    const hold = btn('🔥 불에 대기', 'wp-big wp-wide');
    let t0 = 0, pid = null;
    const label = () => { hold.textContent = st.near ? '🍡 꺼내기' : '🔥 불에 대기'; hold.classList.toggle('on', st.near); };
    const press = () => {
      if (st.done) return;
      if (st.near) { st.near = false; label(); take(); return; }
      st.near = true; t0 = performance.now(); label();
    };
    const release = () => { if (st.near && performance.now() - t0 > 450) { st.near = false; label(); take(); } };
    hold.addEventListener('pointerdown', (e) => { e.preventDefault(); if (pid != null) return; pid = e.pointerId; press(); });
    addEventListener('pointerup', (e) => { if (e.pointerId !== pid) return; pid = null; release(); });
    addEventListener('pointercancel', (e) => { if (e.pointerId === pid) pid = null; });   // 끊겨도 꺼내지 않아요(다시 누르면 꺼내요)
    hold.addEventListener('contextmenu', (e) => e.preventDefault());
    hold.addEventListener('click', (e) => { if (e.detail === 0) press(); });   // 키보드 Enter
    hold.addEventListener('keydown', (e) => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); press(); } });
    hold.addEventListener('keyup', (e) => { if (e.key === ' ') { e.preventDefault(); release(); } });
    const row = document.createElement('div'); row.className = 'wp-row'; row.setAttribute('aria-label', '구운 마시멜로');
    ctrl.replaceChildren(hold, row); hold.focus();
    paint();
    loop((dt) => { if (st.done) return false; st.lv = W.mallowCook(st.lv, dt, st.near); if (st.near && !reduce) st.rot = (st.rot + dt * 90) % 360; if (st.near && st.lv >= 1) { st.near = false; label(); take(); } paint(); return true; });
  },
};

// ---------- 🌀 팽이치기 ----------
const top = {
  start() {
    stop(); field.onpointerdown = null; onkeydown = null;
    const st = { power: 60, phase: 0, t: 0, ang: 0, run: false, good: 0 };
    const Wd = 800, H = 420, CX = 300, CY = 250;
    field.replaceChildren(); const s = svg(Wd, H); field.append(s);
    el(s, 'ellipse', { cx: CX, cy: CY + 110, rx: 230, ry: 50, fill: '#D9C2A0' });
    const tg = el(s, 'g', {});
    el(tg, 'path', { d: 'M-70 -20 L70 -20 L0 100 Z', fill: '#E5534B' });
    el(tg, 'ellipse', { cx: 0, cy: -20, rx: 70, ry: 22, fill: '#4FA8E8' });
    el(tg, 'path', { d: 'M-40 -20 L0 100 L40 -20', fill: 'none', stroke: '#FFD34E', 'stroke-width': 8 });
    // 둥근 표시: 초록 칸에 빨간 점이 오면 치기
    const RX = 640, RY = 190, RR = 90, arc = (a0, a1) => { const p = (a) => [RX + RR * Math.sin(a * 2 * Math.PI), RY - RR * Math.cos(a * 2 * Math.PI)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0} A${RR} ${RR} 0 0 1 ${x1} ${y1}`; };
    el(s, 'circle', { cx: RX, cy: RY, r: RR, fill: 'none', stroke: '#fff', 'stroke-width': 22 });
    el(s, 'path', { d: arc(W.TOP.zone[0], W.TOP.zone[1]), fill: 'none', stroke: '#8ED081', 'stroke-width': 22 });
    const dot = el(s, 'circle', { r: 14, fill: '#E5534B', stroke: '#fff', 'stroke-width': 3 });
    el(s, 'text', { x: RX, y: RY + 10, 'text-anchor': 'middle', 'font-size': 22, fill: '#2E5F96' }, '초록에서 치기!');
    const bar = el(s, 'g', { transform: 'translate(40 30)' });
    el(bar, 'rect', { width: 220, height: 22, rx: 11, fill: '#fff' }); const fill = el(bar, 'rect', { width: 0, height: 22, rx: 11, fill: '#FFD34E' });
    el(bar, 'text', { x: 230, y: 18, 'font-size': 20, fill: '#2E5F96' }, '팽이 힘');
    const paint = () => {
      const a = st.phase * 2 * Math.PI; dot.setAttribute('cx', RX + RR * Math.sin(a)); dot.setAttribute('cy', RY - RR * Math.cos(a));
      fill.setAttribute('width', 2.2 * st.power);
      const wob = st.power < 25 ? (25 - st.power) * 0.8 : 0;
      tg.setAttribute('transform', `translate(${CX} ${CY}) rotate(${wob * Math.sin(st.t * 6)} 0 100) scale(${0.85 + 0.15 * Math.abs(Math.cos(st.ang))} 1)`);
      info(`🌀 ${Math.floor(st.t)}/${W.TOP.goal}초 · 딱 맞게 ${st.good}번`);
    };
    const whip = () => {
      if (!st.run) return;
      const r = W.topWhip(st.power, st.phase); st.power = r.power;
      if (r.good) { st.good++; toast('찰싹! 딱 맞아요 ✨', 600); } else toast('찰싹', 400);
    };
    say(`팽이가 ${W.TOP.goal}초 동안 쓰러지지 않게 해요. 빨간 점이 초록 칸에 왔을 때 「치기」(스페이스)를 누르면 힘이 많이 생겨요`);
    const hit = btn('🪢 치기', 'wp-big', whip);
    const go = btn('🌀 돌리기 시작!', 'go', () => {
      go.remove(); st.run = true; hit.focus();
      loop((dt) => {
        st.t += dt; st.phase = (st.phase + dt * 0.8) % 1; st.power = W.topDecay(st.power, dt); st.ang += dt * (2 + st.power * 0.25);
        paint();
        if (st.power <= 0) { st.run = false; finish(false, `팽이가 ${Math.floor(st.t)}초 돌고 쓰러졌어요. 초록 칸에서 쳐 봐요!`); return false; }
        if (st.t >= W.TOP.goal) { st.run = false; finish(true, `🌀 ${W.TOP.goal}초 동안 돌렸어요! 딱 맞게 ${st.good}번 쳤어요`); return false; }
        return true;
      });
    });
    ctrl.replaceChildren(go, hit); go.focus();
    onkeydown = (e) => { if (e.key === ' ' && st.run && document.activeElement !== hit) { e.preventDefault(); whip(); } };
    paint();
  },
};

// ========== 3단계 ==========
const goPlay = (id) => { const q = new URLSearchParams(location.search); q.set('play', id); location.search = q.toString(); };
const josa = (w) => ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '이' : '가');
const hdiv = (cls, txt) => { const d = document.createElement('div'); if (cls) d.className = cls; if (txt != null) d.textContent = txt; return d; };

// ---------- 🎪 축제 무대(선생님이 열면 들어와요): 댄스 파티 · 불꽃놀이 · 랜덤뽑기 경주장 ----------
const stage = {
  start() {
    stop(); info('');
    say('선생님이 축제 무대를 열었어요! 무엇을 할까요?');
    const box = hdiv('wp-menu');
    const done = W.donePlays(who);
    for (const [id, text] of [['dance', '💃 반 전체 댄스 파티'], ['firework', '🎆 불꽃놀이']]) box.append(btn(text + (done.includes(id) ? ' ✓' : ''), 'go', () => goPlay(id)));
    box.append(btn('🎲 랜덤뽑기 경주장', 'out', () => { const u = new URL('../random-race/', location.href); location.href = u.toString(); }));
    field.replaceChildren(box); ctrl.replaceChildren(); box.firstChild.focus();
  },
};

// ---------- 💃 반 전체 댄스 파티: 모두 같은 시계 → 같은 반은 같은 때 같은 화살표 ----------
const dance = {
  start() {
    stop(); field.onpointerdown = null; onkeydown = null;
    const Wd = 800, H = 440, LX = (a) => 190 + a * 140, TY = 80, SPD = 0.32;   // 화살표가 아래에서 올라와요(1ms = 0.32px)
    field.replaceChildren(); const s = svg(Wd, H); field.append(s);
    el(s, 'rect', { x: 0, y: 0, width: Wd, height: H, fill: '#262338' });
    for (let i = 0; i < 14; i++) el(s, 'circle', { cx: 40 + i * 57, cy: H - 14, r: 7, fill: ['#FFD34E', '#FF7A6B', '#7FD4FF', '#9BE36D'][i % 4], class: 'wp-bulb' });
    const targets = W.ARROWS.map((t, a) => { const g = el(s, 'g', { transform: `translate(${LX(a)} ${TY})` }); el(g, 'circle', { r: 40, fill: 'none', stroke: '#fff', 'stroke-width': 4, opacity: 0.6 }); el(g, 'text', { 'text-anchor': 'middle', y: 16, 'font-size': 44, fill: '#fff', opacity: 0.6 }, t); return g; });
    const kid = el(s, 'text', { x: 80, y: 260, 'text-anchor': 'middle', 'font-size': 70 }, '🧒');
    const big = el(s, 'text', { x: Wd / 2, y: 260, 'text-anchor': 'middle', 'font-size': 60, fill: '#FFD34E' }, '');
    const notes = el(s, 'g', {});
    let r = W.danceRound(Date.now());
    if (Date.now() > r.play - 1500) r = W.danceRound(r.end);   // 늦게 왔으면 다음 판
    const steps = W.danceSteps(r.no);
    const st = { hits: 0, perfect: 0, used: new Set(), missed: new Set(), run: false };
    const ng = steps.map((x) => { const g = el(notes, 'g', {}); el(g, 'circle', { r: 36, fill: ['#FF7A6B', '#7FD4FF', '#9BE36D', '#FFD34E'][x.a] }); el(g, 'text', { 'text-anchor': 'middle', y: 15, 'font-size': 40, fill: '#262338' }, W.ARROWS[x.a]); g.style.display = 'none'; return g; });
    const press = (a) => {
      if (!st.run) return;
      const ms = Date.now() - r.play, h = W.danceHit(steps, a, ms, st.used);
      targets[a].firstChild.setAttribute('stroke', h ? '#9BE36D' : '#FF7A6B');
      setTimeout(() => targets[a].firstChild.setAttribute('stroke', '#fff'), 150);
      if (!h) return;
      st.used.add(h.step.i); st.hits++; if (h.grade === 'perfect') st.perfect++;
      ng[h.step.i].style.display = 'none'; big.textContent = h.grade === 'perfect' ? '딱 맞아요! ✨' : '좋아요!';
      kid.setAttribute('transform', `rotate(${a % 2 ? 12 : -12} 80 230)`);
    };
    const btns = W.ARROWS.map((t, a) => { const b = btn(t, 'wp-arrow'); b.setAttribute('aria-label', ['왼쪽', '위', '아래', '오른쪽'][a]); b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(a); }); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(a); } }); return b; });
    ctrl.replaceChildren(...btns);
    onkeydown = (e) => { const a = W.ARROW_KEYS.indexOf(e.key); if (a >= 0) { e.preventDefault(); if (!e.repeat) press(a); } };
    say('화살표가 위 동그라미에 닿을 때 같은 화살표를 눌러요(키보드 ⬅⬆⬇➡도 돼요). 우리 반 친구들도 지금 같은 춤을 춰요!');
    const need = Math.ceil(W.DANCE.steps * W.DANCE.pass);
    loop(() => {
      const now = Date.now(), ms = now - r.play;
      if (ms < 0) { big.textContent = `🪩 ${Math.ceil(-ms / 1000)}초 뒤에 다 같이 시작!`; info(`${need}개 맞히면 성공`); return true; }
      if (!st.run) { st.run = true; big.textContent = ''; btns[0].focus(); }
      for (const x of steps) {
        const y = TY + (x.t - ms) * SPD, g = ng[x.i];
        if (st.used.has(x.i)) continue;
        if (y < TY - 60) { if (!st.missed.has(x.i)) { st.missed.add(x.i); g.style.display = 'none'; } continue; }
        g.style.display = y > H + 40 ? 'none' : ''; g.setAttribute('transform', `translate(${LX(x.a)} ${y})`);
      }
      kid.setAttribute('y', 260 - Math.abs(Math.sin((ms / W.DANCE.beat) * Math.PI)) * (reduce ? 0 : 18));
      info(`💃 ${st.hits}/${W.DANCE.steps} · 목표 ${need}`);
      if (now >= r.end) {
        st.run = false;
        if (W.dancePass(st.hits)) finish(true, `💃 신나는 춤! ${st.hits}개 맞혔어요(딱 맞게 ${st.perfect}개)`);
        else finish(false, `${st.hits}개 맞혔어요. ${need}개면 성공! 다음 판에 다시 춰요`);
        return false;
      }
      return true;
    });
  },
};

// ---------- 🎆 불꽃놀이: 점으로 그림 그리기 → 10초마다 3·2·1 다 같이 쏘아 올리기 ----------
const firework = {
  start() {
    stop(); field.onpointerdown = null; onkeydown = null; info('');
    const cells = new Map(); let color = 0;
    const wrap = hdiv('wp-fw'), grid = hdiv('wp-grid'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', '불꽃 그림 칸');
    grid.style.gridTemplateColumns = `repeat(${W.FW.cols}, 1fr)`;
    const mine = W.classFireworks(who.cls).find((f) => f.id === who.id);
    if (mine) for (const [i, k] of mine.cells) cells.set(i, k);
    const paintCell = (b, i) => { const k = cells.get(i); b.style.background = k == null ? '' : W.FW.colors[k]; b.setAttribute('aria-pressed', String(k != null)); };
    const cbs = [];
    let drawing = false, mode = true;
    for (let i = 0; i < W.FW.cols * W.FW.rows; i++) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'wp-cell'; b.setAttribute('aria-label', `${Math.floor(i / W.FW.cols) + 1}줄 ${(i % W.FW.cols) + 1}칸`);
      const set = () => { if (mode) cells.set(i, color); else cells.delete(i); paintCell(b, i); count(); };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); drawing = true; mode = cells.get(i) !== color; set(); b.releasePointerCapture?.(e.pointerId); });
      b.addEventListener('pointerenter', () => { if (drawing) set(); });
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mode = cells.get(i) !== color; set(); } });
      paintCell(b, i); grid.append(b); cbs.push(b);
    }
    addEventListener('pointerup', () => { drawing = false; });
    const pal = hdiv('wp-pal'); pal.setAttribute('role', 'radiogroup'); pal.setAttribute('aria-label', '불빛 색');
    const pbs = W.FW.colors.map((c, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wp-sw'; b.style.background = c; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', ['노랑', '빨강', '하늘', '초록', '분홍', '흰색'][k]); b.onclick = () => { color = k; pbs.forEach((x, j) => x.setAttribute('aria-checked', String(j === k))); }; return b; });
    pbs[0].setAttribute('aria-checked', 'true'); pal.append(...pbs);
    wrap.append(grid, pal); field.replaceChildren(wrap);
    const count = () => { info(`✨ 불빛 ${cells.size}개${cells.size < W.FW.min ? ` · ${W.FW.min}개부터 쏠 수 있어요` : ''}`); shoot.disabled = cells.size < W.FW.min; };
    const clear = btn('🧽 다 지우기', 'out', () => { if (!cells.size || !confirm('그린 불빛을 모두 지울까요?')) return; cells.clear(); cbs.forEach(paintCell); count(); });
    const shoot = btn('🚀 하늘에 올리기', 'go', () => { W.saveFirework(who, [...cells]); launch(); });
    ctrl.replaceChildren(clear, shoot); count();
    say('칸을 눌러(쓱 그어도 돼요) 불빛 점으로 그림을 그려요. 다 그리면 「하늘에 올리기」! 10초마다 다 같이 3·2·1 하고 쏘아 올려요');
  },
};
function launch() {
  const Wd = 800, H = 480, list = W.classFireworks(who.cls).slice(-5);
  const meI = list.findIndex((f) => f.id === who.id); if (meI > 0) list.push(...list.splice(meI, 1));
  field.replaceChildren(); const s = svg(Wd, H); field.append(s); ctrl.replaceChildren();
  el(s, 'rect', { x: 0, y: 0, width: Wd, height: H, fill: '#141B3A' });
  for (let i = 0; i < 40; i++) el(s, 'circle', { cx: (i * 97) % Wd, cy: (i * 53) % (H - 120), r: 1.5, fill: '#fff', opacity: 0.6 });
  el(s, 'rect', { x: 0, y: H - 50, width: Wd, height: 50, fill: '#F4F8FF' });
  const big = el(s, 'text', { x: Wd / 2, y: H / 2, 'text-anchor': 'middle', 'font-size': 120, fill: '#FFD34E' }, '');
  const n = list.length, CW = 12, slots = list.map((f, j) => ({ f, cx: n === 1 ? Wd / 2 : 120 + (j * (Wd - 240)) / Math.max(1, n - 1), cy: 150 + (j % 2) * 60, sc: f.id === who.id ? 1 : 0.7 }));
  say(`🎆 우리 반 불꽃 ${n}개가 함께 올라가요! (내 불꽃은 맨 가운데쯤 크게)`);
  const t0 = W.fireworkClock(Date.now()).next; let phase = 'wait', shotAt = 0;
  const rockets = [], dots = [];
  loop(() => {
    const now = Date.now();
    if (phase === 'wait') {
      const left = t0 - now;
      big.textContent = left > 3000 ? `🎇 ${Math.ceil(left / 1000)}초` : String(Math.max(1, Math.ceil(left / 1000)));
      info(left > 3000 ? '다 같이 3·2·1 기다려요' : '3 · 2 · 1 !');
      if (left <= 0) {
        phase = 'up'; shotAt = now; big.textContent = '';
        for (const sl of slots) rockets.push({ sl, c: el(s, 'circle', { cx: sl.cx, cy: H - 50, r: 6, fill: '#FFE9A8' }) });
      }
      return true;
    }
    const t = (now - shotAt) / 1000;
    if (phase === 'up') {
      const k = Math.min(1, t / (reduce ? 0.2 : 1.1));
      for (const r of rockets) r.c.setAttribute('cy', H - 50 - (H - 50 - r.sl.cy) * (1 - (1 - k) * (1 - k)));
      if (k >= 1) {
        phase = 'boom';
        for (const r of rockets) {
          r.c.remove();
          for (const [i, kk] of r.sl.f.cells) {
            const x = (i % W.FW.cols) - (W.FW.cols - 1) / 2, y = Math.floor(i / W.FW.cols) - (W.FW.rows - 1) / 2;
            dots.push({ c: el(s, 'circle', { cx: r.sl.cx, cy: r.sl.cy, r: 5 * r.sl.sc, fill: W.FW.colors[kk] }), x: r.sl.cx + x * CW * r.sl.sc * 1.6, y: r.sl.cy + y * CW * r.sl.sc * 1.6 });
          }
        }
        shotAt = now;
      }
      return true;
    }
    const k = Math.min(1, t / (reduce ? 0.1 : 0.6));
    for (const d of dots) { const sx = +d.c.getAttribute('data-sx') || +d.c.getAttribute('cx'), sy = +d.c.getAttribute('data-sy') || +d.c.getAttribute('cy'); if (!d.c.hasAttribute('data-sx')) { d.c.setAttribute('data-sx', sx); d.c.setAttribute('data-sy', sy); } d.c.setAttribute('cx', sx + (d.x - sx) * k); d.c.setAttribute('cy', sy + (d.y - sy) * k + (t > 1.6 ? (t - 1.6) * 30 : 0)); d.c.setAttribute('opacity', t > 2.2 ? Math.max(0.15, 1 - (t - 2.2)) : 1); }
    if (t > 3.2) { finish(true, '🎆 펑! 내 그림이 하늘에 피었어요'); ctrl.prepend(btn('✏️ 다시 그리기', 'out', () => firework.start())); return false; }
    return true;
  });
}

// ---------- 🎁 선물 집: 올해 잘한 일 한 마디 → 선물 상자(겨울 꾸미기) ----------
const gift = {
  start() {
    stop(); field.onpointerdown = null; onkeydown = null; info('');
    const wrap = hdiv('wp-gift');
    const f = document.createElement('form'); f.className = 'wp-gform';
    const lab = document.createElement('label'); lab.textContent = '🎄 올해 내가 잘한 일 한 마디'; lab.htmlFor = 'giftTxt';
    const inp = document.createElement('input'); inp.id = 'giftTxt'; inp.type = 'text'; inp.maxLength = W.GIFT_TEXT.max; inp.autocomplete = 'off'; inp.spellcheck = false; inp.placeholder = '예) 줄넘기 100번 넘었어요';
    const ok = btn('🎁 선물 상자 받기', 'go'); ok.type = 'submit';
    f.append(lab, inp, ok);
    const wall = hdiv('wp-wall');
    const paintWall = () => {
      wall.replaceChildren(hdiv('wp-wh', '🧦 우리 반 선물 벽'));
      const list = W.classGiftWall(who.cls);
      if (!list.length) wall.append(hdiv('wp-wn', '아직 비어 있어요. 첫 한 마디를 걸어 봐요!'));
      for (const g of list.slice(-12).reverse()) { const d = hdiv('wp-note'); d.append(hdiv('wp-nt', g.text), hdiv('wp-nn', g.name || '친구')); wall.append(d); }
    };
    f.onsubmit = (e) => {
      e.preventDefault();
      if (!W.giftTextOk(inp.value)) { toast(`${W.GIFT_TEXT.min}글자 넘게 써 줘요`, 1400); inp.focus(); return; }
      W.saveGiftWall(who, inp.value); paintWall();
      const box = btn('🎁', 'wp-box'); box.setAttribute('aria-label', '선물 상자 열기');
      f.replaceWith(box); box.focus(); say('선물 상자를 눌러 열어 봐요!');
      box.onclick = () => {
        box.disabled = true;
        if (W.donePlays(who).includes('gift')) { box.textContent = '💌'; finish(true, '오늘 선물은 벌써 받았어요. 내 한 마디는 선물 벽에 걸었어요! 선물은 내일 또 받아요'); return; }
        const w = W.openGift(who, getStars(who));
        box.textContent = w ? w.icon : '⭐';
        if (w) finish(true, `🎁 ${w.icon} ${w.ko}${josa(w.ko)} 나왔어요! 게임 월드 🎨 꾸미기에서 입을 수 있어요`);
        else { addStars(who, 1); finish(true, '🎁 꾸미기는 벌써 다 열렸네요! 보너스 ★ +1'); }
      };
    };
    wrap.append(f, wall); field.replaceChildren(wrap); paintWall();
    ctrl.replaceChildren(); inp.focus();
    say('올해 잘한 일을 한 마디 쓰면 선물 상자를 받아요. 상자 안에는 아직 안 열린 겨울 꾸미기가 들어 있어요');
  },
};

// ---------- ❓ 겨울 퀴즈: 배움 게이트 문제 카드(수업 문제 그대로)를 눈 테마로 ----------
const quiz = {
  async start() {
    stop(); field.onpointerdown = null; onkeydown = null; info('');
    field.replaceChildren(hdiv('wp-wn', '❄ 문제를 불러오는 중…')); ctrl.replaceChildren();
    const all = await loadBank();
    const qs = pickRound(all, W.WQUIZ.n);
    if (!qs.length) { say('문제를 불러오지 못했어요. 잠시 뒤에 다시 해 봐요'); ctrl.replaceChildren(btn('🔁 다시', 'out', () => quiz.start())); return; }
    let i = 0, right = 0;
    const box = hdiv('wp-quiz'); field.replaceChildren(box);
    say(`수업 문제 ${qs.length}개 중 ${Math.min(W.WQUIZ.need, qs.length)}개를 맞히면 눈꽃 완성! ❄`);
    const flakes = () => info('❄'.repeat(right) + '·'.repeat(qs.length - i) + ` ${right}/${qs.length}`);
    const next = () => {
      flakes();
      if (i >= qs.length) {
        const need = Math.min(W.WQUIZ.need, qs.length);
        box.replaceChildren();
        if (right >= need) finish(true, `❄ ${qs.length}문제 중 ${right}개 맞혔어요! 눈꽃 완성`);
        else finish(false, `${right}개 맞혔어요. ${need}개면 완성! 다시 해 봐요`);
        return;
      }
      const q = qs[i++];
      showCard(box, q, { no: i, total: qs.length, onAnswer: ({ right: ok }) => { if (ok) right++; next(); } });
    };
    next();
  },
};

const GAMES = { sled, snowball, marshmallow, top, stage, dance, firework, gift, quiz };
const P = PLAY === 'stage' ? { icon: '🎪', name: '축제 무대' } : W.PLAYS.find((x) => x.id === PLAY);
if (!GAMES[PLAY] || !P) { say('이 놀이는 아직 없어요'); }
else {
  document.title = `${P.name} · 배움섬`;
  $('#title').textContent = `${P.icon} ${P.name}`;
  GAMES[PLAY].start();
}
window.__wp = { PLAY, finish };
