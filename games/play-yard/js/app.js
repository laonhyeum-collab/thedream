// 에듀랜드 — 숫자 버블팡(수학) · 로봇 길 찾기(코딩). 기록은 이 기기에만 저장해요(나중에 배움섬 계정으로 옮겨요)
import { BANDS, bubbleQ, bubbleStars, ROBOT_STAGES, parseMap, run, shortest, robotStars } from './logic.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== '') e.textContent = text; return e; };
const bt = (text, cls = 'btn ghost', label = '') => { const b = el('button', cls, text); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; };

// ---------- 기기 저장 ----------
const KEY = 'play-yard.v1';
const load = () => { try { return { band: 1, bubble: {}, robot: {}, sound: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { band: 1, bubble: {}, robot: {}, sound: true }; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* 저장 못 해도 놀 수 있어요 */ } };
const st = load();
const bandName = () => BANDS.find((b) => b.id === st.band).name;

// ---------- 소리 ----------
let ac = null;
function tone(hz, ms = 180, vol = 0.2, type = 'triangle', delay = 0) {
  if (!st.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = hz; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.start(t); o.stop(t + ms / 1000 + 0.05);
  } catch { /* 소리 없이 */ }
}
const sfx = {
  pop: () => { tone(660, 90, 0.22, 'sine'); tone(990, 120, 0.18, 'sine', 0.06); },
  miss: () => tone(170, 220, 0.16, 'sine'),
  step: () => tone(520, 70, 0.1),
  bump: () => tone(110, 260, 0.25, 'square'),
  key: () => { tone(880, 100); tone(1320, 140, 0.2, 'triangle', 0.08); },
  win: () => [523, 659, 784, 1047].forEach((h, i) => tone(h, 220, 0.2, 'triangle', i * 0.12)),
};
$('#sound').onclick = () => { st.sound = !st.sound; save(); paintSound(); };
const paintSound = () => { $('#sound').textContent = st.sound ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', String(st.sound)); $('#sound').setAttribute('aria-label', st.sound ? '소리 끄기' : '소리 켜기'); };

// ---------- 화면 ----------
let screen = 'home', stop = null;
function show(id, title, back = '') {
  if (stop) { stop(); stop = null; }
  screen = id;
  for (const s of ['home', 'bubble', 'stages', 'robot']) $('#' + s).hidden = s !== id;
  $('#done').hidden = true;
  $('#title').textContent = title; $('#brandSub').hidden = id !== 'home';
  $('#back').hidden = id === 'home'; $('#backText').textContent = back || '처음으로';
}
$('#back').onclick = () => { if (screen === 'robot') openStages(); else goHome(); };

const GAMES = [
  { id: 'bubble', area: '수학', icon: '🫧', name: '숫자 버블팡', desc: '정답 방울을 톡! 터뜨려요', color: '#FF7A6B', open: () => startBubble() },
  { id: 'robot', area: '코딩', icon: '🤖', name: '로봇 길 찾기', desc: '명령 블록으로 로봇을 깃발까지!', color: '#4F7BE8', open: () => openStages() },
];
function goHome() {
  show('home', '에듀랜드');
  const bands = $('#bands'); bands.replaceChildren();
  for (const b of BANDS) {
    const x = bt(b.name, 'band' + (st.band === b.id ? ' on' : '')); x.setAttribute('role', 'radio'); x.setAttribute('aria-checked', String(st.band === b.id));
    x.onclick = () => { st.band = b.id; save(); goHome(); };
    bands.append(x);
  }
  const cards = $('#cards'); cards.replaceChildren();
  for (const g of GAMES) {
    const c = bt('', 'card', `${g.area} ${g.name}`); c.style.setProperty('--g', g.color);
    const best = g.id === 'bubble' ? (st.bubble[st.band] || 0) : ROBOT_STAGES[st.band].reduce((n, _, i) => n + (st.robot[`${st.band}-${i}`] || 0), 0);
    const total = g.id === 'bubble' ? 3 : ROBOT_STAGES[st.band].length * 3;
    c.append(el('span', 'tag', g.area), el('span', 'icon', g.icon), el('b', '', g.name), el('span', 'desc', g.desc), el('span', 'mine', `★ ${best} / ${total}`));
    c.onclick = g.open;
    cards.append(c);
  }
}

// ---------- 끝 창 ----------
function done({ title, stars, text, next, onNext, onAgain }) {
  $('#dTitle').textContent = title;
  $('#dStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('#dStars').setAttribute('aria-label', `별 ${stars}개`);
  $('#dText').textContent = text;
  $('#dNext').textContent = next; $('#dNext').onclick = onNext;
  $('#dAgain').onclick = onAgain;
  $('#done').hidden = false; sfx.win(); $('#dNext').focus();
}

// ---------- 🫧 숫자 버블팡 ----------
let curAns = '';
const ROUND = 10, COLORS = ['#FF8A80', '#80B8FF', '#FFD166', '#7ED9A8', '#C9A7FF'];
function startBubble() {
  show('bubble', '🫧 숫자 버블팡');
  $('#bBand').textContent = bandName();
  const sea = $('#sea');
  let qi = 0, miss = 0, q = null, bubbles = [], raf = 0, last = 0, locked = false;
  const speed = [0, 46, 40, 34][st.band] * (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.5 : 1);   // 위로 떠오르는 빠르기(px/초) — 계산이 어려울수록 천천히
  const paintBar = () => { $('#bNo').textContent = `${Math.min(qi + 1, ROUND)} / ${ROUND}`; $('#bMiss').textContent = `❌ ${miss}`; };
  const spawn = (b, first) => {
    const H = sea.clientHeight, W = sea.clientWidth;
    b.size = Math.min(150, Math.max(72, W / 4.4));
    b.x = (b.lane + 0.5) * (W / 4) - b.size / 2 + (Math.random() - 0.5) * 16;
    b.y = first ? H - b.size - 10 - Math.random() * H * 0.45 : H + 20 + Math.random() * 60;
    b.el.style.width = b.el.style.height = `${b.size}px`;
  };
  const next = () => {
    if (qi >= ROUND) {
      const stars = bubbleStars(miss);
      st.bubble[st.band] = Math.max(st.bubble[st.band] || 0, stars); save();
      done({ title: '🫧 방울을 다 터뜨렸어요!', stars, text: `${ROUND}문제 · 틀린 방울 ${miss}개`, next: '🎡 처음으로', onNext: goHome, onAgain: startBubble });
      return;
    }
    q = bubbleQ(st.band); curAns = q.ans; locked = false; paintBar();
    $('#bQ').textContent = q.text.includes('□') ? q.text : `${q.text} = ?`;
    sea.replaceChildren(); bubbles = [];
    q.opts.forEach((v, i) => {
      const b = { v, lane: i, el: bt(v, 'bub', `${v}`) };
      b.el.style.setProperty('--c', COLORS[(qi + i) % COLORS.length]);
      if (v.includes('/')) { const [n, d] = v.split('/'); b.el.replaceChildren(fracEl(n, d)); }
      b.el.dataset.v = v; b.el.onclick = () => tap(b);
      sea.append(b.el); bubbles.push(b); spawn(b, true);
    });
    place();
  };
  const tap = (b) => {
    if (locked || b.el.disabled) return;
    if (b.v === q.ans) {
      locked = true; b.el.classList.add('pop'); sfx.pop();
      bubbles.forEach((o) => { if (o !== b) o.el.classList.add('fade'); });
      qi++; setTimeout(next, 650);
    } else { miss++; paintBar(); sfx.miss(); b.el.classList.add('bad'); b.el.disabled = true; }
  };
  const place = () => { for (const b of bubbles) b.el.style.transform = `translate(${b.x}px, ${b.y}px)`; };
  const tick = (t) => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (!locked) for (const b of bubbles) {
      b.y -= speed * dt; b.x += Math.sin(t / 700 + b.lane * 1.7) * 0.25;
      if (b.y < -b.size) spawn(b, false);   // 놓친 방울은 아래에서 다시 떠올라요
    }
    place(); raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  stop = () => cancelAnimationFrame(raf);
  next();
}
function fracEl(n, d) { const f = el('span', 'frac'); f.append(el('span', '', n), el('span', 'line'), el('span', '', d)); f.setAttribute('aria-label', `${d}분의 ${n}`); return f; }

// ---------- 🤖 로봇 길 찾기 ----------
const CMD = {
  1: [['up', '⬆️', '위로'], ['down', '⬇️', '아래로'], ['left', '⬅️', '왼쪽으로'], ['right', '➡️', '오른쪽으로']],
  2: [['fwd', '⬆️', '앞으로'], ['turnL', '↶', '왼쪽 돌기'], ['turnR', '↷', '오른쪽 돌기']],
};
CMD[3] = CMD[2];
const CMD_INFO = Object.fromEntries([...CMD[1], ...CMD[2]].map(([id, icon, name]) => [id, { icon, name }]));
const MAX_CMDS = 30;
const stageKey = (i) => `${st.band}-${i}`;
const unlocked = (i) => i === 0 || (st.robot[stageKey(i - 1)] || 0) > 0;

function openStages() {
  show('stages', '🤖 로봇 길 찾기');
  $('#stTitle').textContent = `${bandName()} · 판을 골라요`;
  $('#stHint').textContent = st.band === 1 ? '화살표 블록으로 로봇을 한 칸씩 움직여요' : st.band === 2 ? '「앞으로」와 「돌기」 블록으로 로봇을 움직여요. 로봇은 처음에 오른쪽을 봐요' : '🔑 열쇠를 먼저 주워야 🚪 문을 지나갈 수 있어요';
  const g = $('#stageGrid'); g.replaceChildren();
  ROBOT_STAGES[st.band].forEach((_, i) => {
    const s = st.robot[stageKey(i)] || 0, open = unlocked(i);
    const b = bt('', 'stage' + (open ? '' : ' lock'), open ? `${i + 1}판` : `${i + 1}판 잠김`);
    b.append(el('b', '', `${i + 1}`), el('span', 'st', open ? '★'.repeat(s) + '☆'.repeat(3 - s) : '🔒'));
    b.disabled = !open; b.onclick = () => startRobot(i);
    g.append(b);
  });
}

function robotSvg() {
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><line x1="32" y1="4" x2="32" y2="13" stroke="#5A6B8C" stroke-width="3"/><circle cx="32" cy="5" r="4" fill="#FF7A6B"/>
<rect x="12" y="12" width="40" height="30" rx="12" fill="#8FD3F4" stroke="#3F6EA8" stroke-width="3"/><rect x="18" y="19" width="28" height="15" rx="7" fill="#2E3A59"/>
<circle cx="26" cy="26.5" r="3.6" fill="#7CF5E0"/><circle cx="38" cy="26.5" r="3.6" fill="#7CF5E0"/><path d="M27 37 q5 3 10 0" stroke="#3F6EA8" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<rect x="18" y="43" width="28" height="15" rx="6" fill="#FFD34E" stroke="#C99A00" stroke-width="3"/><circle cx="32" cy="50.5" r="3" fill="#FF7A6B"/>
<rect x="6" y="22" width="6" height="12" rx="3" fill="#8FD3F4" stroke="#3F6EA8" stroke-width="2.5"/><rect x="52" y="22" width="6" height="12" rx="3" fill="#8FD3F4" stroke="#3F6EA8" stroke-width="2.5"/></svg>`;
}

function startRobot(i) {
  const rows = ROBOT_STAGES[st.band][i], map = parseMap(rows), best = shortest(map, st.band);
  show('robot', '🤖 로봇 길 찾기', '판 고르기');
  $('#rStage').textContent = `${bandName()} · ${i + 1}판`;
  $('#rBest').textContent = `🎯 ${best}개 안에 도착하면 ★★★`;
  const board = $('#board'), prog = $('#program'), say = $('#say');
  let cmds = [], running = false, timers = [];
  board.style.setProperty('--w', map.w); board.style.setProperty('--h', map.h);
  board.replaceChildren();
  const cells = [];
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const c = map.at(x, y), d = el('div', 'cell' + (c === '#' ? ' tree' : ''));
    d.textContent = c === '#' ? '🌳' : c === 'G' ? '🚩' : c === 'K' ? '🔑' : c === 'D' ? '🚪' : '';
    board.append(d); cells.push(d);
  }
  const bot = el('div', 'bot'); bot.innerHTML = robotSvg();
  const arrow = el('span', 'face'); arrow.textContent = '➤'; if (st.band > 1) bot.append(arrow);
  board.append(bot);
  const cellAt = (x, y) => cells[y * map.w + x];
  const put = (s, bump = false) => {
    bot.style.setProperty('--x', s.x); bot.style.setProperty('--y', s.y);
    arrow.style.transform = `rotate(${s.dir * 90}deg)`;
    bot.classList.toggle('flip', st.band === 1 && s.dir === 2);
    if (bump) { bot.classList.remove('bump'); void bot.offsetWidth; bot.classList.add('bump'); }
  };
  const reset = () => {
    timers.forEach(clearTimeout); timers = []; running = false;
    for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
      const c = map.at(x, y), d = cellAt(x, y); d.classList.remove('path', 'open');
      if (c === 'K') d.textContent = '🔑'; if (c === 'D') d.textContent = '🚪';
    }
    bot.classList.remove('win', 'bump'); put({ ...map.start, dir: 0 });
    prog.querySelectorAll('li').forEach((li) => li.classList.remove('now', 'err'));
    $('#runBtn').disabled = false;
  };
  const paintProg = () => {
    prog.replaceChildren(...cmds.map((c, k) => {
      const li = el('li'); const b = bt(CMD_INFO[c].icon, 'blk', `${k + 1}번째: ${CMD_INFO[c].name} (눌러서 빼기)`);
      b.onclick = () => { if (running) return; cmds.splice(k, 1); reset(); paintProg(); };
      li.append(b); return li;
    }));
    if (!cmds.length) prog.append(el('li', 'empty', '위의 블록을 눌러 명령을 넣어요'));
    $('#cmdCount').textContent = `${cmds.length}개`;
    prog.scrollTop = prog.scrollHeight;
  };
  const pal = $('#palette'); pal.replaceChildren();
  for (const [id, icon, name] of CMD[st.band]) {
    const b = bt('', 'blk big', name); b.append(el('span', 'ic', icon), el('span', 'nm', name));
    b.onclick = () => { if (running) return; if (cmds.length >= MAX_CMDS) { say.textContent = `명령은 ${MAX_CMDS}개까지 넣을 수 있어요`; return; } cmds.push(id); sfx.step(); reset(); paintProg(); say.textContent = ''; };
    pal.append(b);
  }
  $('#undo').onclick = () => { if (running || !cmds.length) return; cmds.pop(); reset(); paintProg(); };
  $('#clear').onclick = () => { if (running || !cmds.length || !confirm('내 명령을 모두 지울까요?')) return; cmds = []; reset(); paintProg(); say.textContent = ''; };
  $('#runBtn').onclick = () => {
    if (running) return;
    if (!cmds.length) { say.textContent = '먼저 명령 블록을 넣어요'; return; }
    reset(); running = true; $('#runBtn').disabled = true; say.textContent = '로봇이 움직여요…';
    const res = run(map, cmds), lis = prog.querySelectorAll('li');
    res.trail.slice(1).forEach((s, k) => {
      timers.push(setTimeout(() => {
        lis.forEach((li) => li.classList.remove('now')); lis[k]?.classList.add('now');
        const end = k === res.trail.length - 2;
        if (s.ev === 'wall' || s.ev === 'locked') {
          put(s, true); sfx.bump(); lis[k]?.classList.add('err');
          say.textContent = s.ev === 'wall' ? `쿵! ${k + 1}번째 명령에서 나무에 부딪혔어요. 그 블록을 바꿔 봐요` : `잠겨 있어요! 🔑 열쇠를 먼저 주워요`;
          running = false; $('#runBtn').disabled = false; return;
        }
        cellAt(s.x, s.y).classList.add('path'); put(s); sfx.step();
        if (s.ev === 'key') { cellAt(s.x, s.y).textContent = ''; sfx.key(); say.textContent = '🔑 열쇠를 주웠어요!'; }
        if (map.at(s.x, s.y) === 'D') { cellAt(s.x, s.y).classList.add('open'); cellAt(s.x, s.y).textContent = ''; }
        if (s.ev === 'goal') {
          bot.classList.add('win'); running = false;
          const stars = robotStars(cmds.length, best), k2 = stageKey(i);
          st.robot[k2] = Math.max(st.robot[k2] || 0, stars); save();
          const last = i + 1 >= ROBOT_STAGES[st.band].length;
          timers.push(setTimeout(() => done({
            title: '🚩 도착했어요!', stars,
            text: stars === 3 ? `명령 ${cmds.length}개 — 가장 짧은 길이에요!` : `명령 ${cmds.length}개로 도착 · ${best}개로도 갈 수 있어요`,
            next: last ? '🎡 판 고르기' : '다음 판 ▶', onNext: last ? openStages : () => startRobot(i + 1), onAgain: () => startRobot(i),
          }), 500));
          return;
        }
        if (end) { say.textContent = '명령이 끝났는데 아직 🚩에 못 갔어요. 블록을 더 넣어요'; running = false; $('#runBtn').disabled = false; }
      }, 420 * (k + 1)));
    });
  };
  stop = () => { timers.forEach(clearTimeout); timers = []; };
  reset(); paintProg(); say.textContent = '';
}

paintSound(); goHome();
window.__yard = { get ans() { return curAns; }, st, startBubble, startRobot, openStages, goHome };   // 시험용
