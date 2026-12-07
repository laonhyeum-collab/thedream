// ❄ 배움섬 겨울 시즌 2단계 놀이: ?play=sled | snowball | marshmallow | top
// 게임 월드의 썰매 언덕·눈싸움 마당·모닥불·팽이 마당을 누르면 창 안에서 열려요. 계산은 ../../entry-playground/js/winter.js
// 눈싸움은 기획의 '한계'대로 컴퓨터 친구와 해요(지금 저장소는 3초마다 새로고침이라 여러 명이 동시에 던지기엔 느려요).
import { CLASS_CONFIG } from '../../entry-playground/js/config.js';
import { whoAmI, getStars, addStars } from './progress.js';
import { backToPlaza, toast } from './hud.js';
import * as W from '../../entry-playground/js/winter.js';

const $ = (s) => document.querySelector(s);
const who = whoAmI(location.search, CLASS_CONFIG.classCode);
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

const GAMES = { sled, snowball, marshmallow, top };
const P = W.PLAYS.find((x) => x.id === PLAY);
if (!GAMES[PLAY] || !P) { say('이 놀이는 아직 없어요'); }
else {
  document.title = `${P.name} · 배움섬`;
  $('#title').textContent = `${P.icon} ${P.name}`;
  GAMES[PLAY].start();
}
window.__wp = { PLAY, finish };
