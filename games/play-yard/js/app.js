// 에듀랜드 — 숫자 버블팡(수학) · 거북이 길 찾기(코딩) · 냠냠 주문 키친(js/kitchen.js) · 보드게임(숫자 콩콩이, 따로 열려요). 기록은 이 기기에만 저장해요(나중에 배움섬 계정으로 옮겨요)
import { initKitchen, openKitchen, kitchenStars, kitchenTotal } from './kitchen.js';
import { BANDS, bubbleQ, bubbleStars, CODE_LEVELS, CODE_GROUPS, parseMap, run, shortest, robotStars } from './logic.js';
import { Arena } from '../../../hub/3d/arena.js';
import { make, can3d, BubbleView, TurtleView } from './view3d.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== '') e.textContent = text; return e; };
const bt = (text, cls = 'btn ghost', label = '') => { const b = el('button', cls, text); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; };

// ---------- 저장: 로그인한 아이는 계정에, 공개용 홈페이지에서는(계정이 없어요) 이 기기에만 ----------
const box = (await (async () => { try { if (JSON.parse(sessionStorage.getItem('bb.account') || '{}').token) return (await import('../../../hub/drafts.js')).openStore('play-yard'); } catch { /* 이 기기에 */ } return null; })()) || { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
const KEY = 'play-yard.v1';
const load = () => { try { return { band: 1, bubble: {}, code: {}, sound: true, ...JSON.parse(box.getItem(KEY) || '{}') }; } catch { return { band: 1, bubble: {}, code: {}, sound: true }; } };
const save = () => { try { box.setItem(KEY, JSON.stringify(st)); } catch { /* 저장 못 해도 놀 수 있어요 */ } };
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

// ---------- 3D (안 되는 기기는 평면 그림 그대로) ----------
document.body.classList.toggle('in3d', can3d);
const canvas = () => { const c = el('canvas', 'v3'); c.setAttribute('aria-hidden', 'true'); return c; };
const lazy = (View) => { let v; return () => { if (v === undefined) { v = make(View, canvas()); if (!v) document.body.classList.remove('in3d'); } return v; }; };
const bubble3 = lazy(BubbleView), turtle3 = lazy(TurtleView);

// 화면 가득 무대 틀(3D일 때만): 놀이마다 하나씩. 목표·점수·단추를 무대 위에 띄워요
const arenas = {};
function arena(id, v3) {
  if (!v3) return null;
  let ar = arenas[id];
  if (!ar) { ar = arenas[id] = new Arena($('#' + id), v3.canvas, { stop: () => $('#back').click(), sound: () => $('#sound').click(), muted: () => !st.sound }); const own = ar.setCalm.bind(ar); ar.setCalm = (v) => { own(v); v3.calm = v; }; }
  ar.open(); ar.paintSound(!st.sound); v3.calm = ar.calm;
  return ar;
}
/** 축하하는 동안 판을 숨기고, 조금 뒤에 끝 창을 띄워요 */
function finale(ar, v3, word, then) { ar.root.classList.add('won'); v3.win(); ar.shout(word); ar.flash('#FFD23D'); return setTimeout(() => { ar.root.classList.remove('won'); then(); }, ar.calm ? 1600 : 2800); }
const rect = (e) => e.getBoundingClientRect();

// ---------- 화면 ----------
let screen = 'home', stop = null;
function show(id, title, back = '') {
  if (stop) { stop(); stop = null; }
  document.body.append($('#done'));
  screen = id;
  for (const s of ['home', 'bubble', 'stages', 'robot', 'kpick', 'kplay']) $('#' + s).hidden = s !== id;
  $('#done').hidden = true;
  document.body.classList.toggle('kbg', id === 'kplay');   // 냠냠 주문 키친 근무 중에는 가게 배경 그림
  $('#title').textContent = title;
  $('#back').hidden = id === 'home'; $('#backText').textContent = back || '처음으로';
}
$('#back').onclick = () => { if (screen === 'robot') openStages(); else if (screen === 'kplay') openKitchen(); else goHome(); };

const GAMES = [
  { id: 'bubble', area: '수학', icon: '🫧', name: '숫자 버블팡', desc: '정답 방울을 톡! 터뜨려요', color: '#FF7A6B', open: () => startBubble() },
  { id: 'robot', area: '코딩', icon: '🐢', name: '거북이 길 찾기', desc: '명령 블록으로 거북이를 깃발까지! · 1단계부터 차례로', color: '#2F7A3F', open: () => openStages() },
  { id: 'kitchen', area: '코딩·수학', icon: '🍔', name: '냠냠 주문 키친', desc: '버거 가게 · 카페! 주문서대로 만들어 내보내요', color: '#D2553F', open: () => openKitchen() },
  // 보드게임은 모두 에듀랜드에 넣어요 (따로 열리는 앱으로 이동)
  { id: 'jelly', area: '보드게임', icon: '🍓', name: '숫자 콩콩이', desc: '교실 TV에서 모둠끼리 숨은 젤리 숫자 추리 대결', color: '#E0782A', board: '👥 2~6모둠 · 교실 TV', open: () => { location.href = '../number-jelly/'; } },
  { id: 'land', area: '보드게임', icon: '🍅', name: '네모 땅 채우기', desc: '곱셈구구로 받은 네모 땅을 텃밭에 채우는 게임', color: '#C2572B', board: '👥 혼자 · 로봇 · 둘이', open: () => { location.href = '../math-box/?from=eduland#u=e22_times'; } },
  { id: 'path', area: '보드게임', icon: '🪨', name: '수 길 막기', desc: '약수와 배수로 징검다리를 건너며 길을 막는 게임', color: '#3E8E6B', board: '👥 혼자 · 로봇 · 둘이', open: () => { location.href = '../math-box/?from=eduland#u=e51_gcdlcm'; } },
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
    if (g.board) {
      c.append(el('span', 'tag', g.area), el('span', 'icon', g.icon), el('b', '', g.name), el('span', 'desc', g.desc), el('span', 'mine', g.board));
      c.onclick = g.open; cards.append(c); continue;
    }
    const best = g.id === 'bubble' ? (st.bubble[st.band] || 0) : g.id === 'kitchen' ? kitchenStars() : CODE_LEVELS.reduce((n, _, i) => n + (st.code[i] || 0), 0);
    const total = g.id === 'bubble' ? 3 : g.id === 'kitchen' ? kitchenTotal : CODE_LEVELS.length * 3;
    c.append(el('span', 'tag', g.area), el('span', 'icon', g.icon), el('b', '', g.name), el('span', 'desc', g.desc), el('span', 'mine', `★ ${best} / ${total}`));
    c.onclick = g.open;
    cards.append(c);
  }
}

// ---------- 끝 창 ----------
function done({ title, stars, text, next, onNext, onAgain }) {
  $('.arena:not([hidden])')?.append($('#done'));   // 큰 화면에서도 보이게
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
const ROUND = 10, COLORS = ['#FF8A80', '#F2B45B', '#FFD166', '#7ED9A8', '#E8A07A'];
function startBubble() {
  show('bubble', '🫧 숫자 버블팡');
  $('#bBand').textContent = bandName();
  const sea = $('#sea'), v3 = bubble3(), ar = arena('bubble', v3);
  if (v3) v3.layout = () => ({ l: 0, r: 0, t: 0, b: 0 });
  let combo = 0, endT = 0;
  let qi = 0, miss = 0, q = null, bubbles = [], raf = 0, last = 0, locked = false;
  const speed = [0, 46, 40, 34][st.band] * (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.5 : 1);   // 위로 떠오르는 빠르기(px/초) — 계산이 어려울수록 천천히
  const paintBar = () => { $('#bNo').textContent = `${Math.min(qi + 1, ROUND)} / ${ROUND}`; $('#bMiss').textContent = `❌ ${miss}`; if (ar) { ar.goal(`${Math.min(qi + 1, ROUND)} / ${ROUND}`); ar.time(bandName()); ar.rest(miss ? `틀린 방울 ${miss}` : '정답 방울을 톡!'); } };
  const spawn = (b, first) => {
    const H = sea.clientHeight, W = sea.clientWidth;
    b.size = ar ? Math.max(76, Math.min(H * 0.25, W / 4.4)) : Math.min(150, Math.max(72, W / 4.4));
    b.x = (b.lane + 0.5) * (W / 4) - b.size / 2 + (Math.random() - 0.5) * 16;
    b.y = first ? H - b.size - (ar ? 70 : 10) - Math.random() * H * 0.45 : H + 20 + Math.random() * 60;
    b.el.style.width = b.el.style.height = `${b.size}px`;
  };
  const next = () => {
    if (qi >= ROUND) {
      const stars = bubbleStars(miss);
      st.bubble[st.band] = Math.max(st.bubble[st.band] || 0, stars); save();
      const fin = () => done({ title: '🫧 방울을 다 터뜨렸어요!', stars, text: `${ROUND}문제 · 틀린 방울 ${miss}개`, next: '🎡 처음으로', onNext: goHome, onAgain: startBubble });
      if (ar) { sea.replaceChildren(v3.canvas); bubbles = []; endT = finale(ar, v3, '다 터뜨렸어요!', fin); } else fin();
      return;
    }
    q = bubbleQ(st.band); curAns = q.ans; locked = false; paintBar();
    setQ(q.text.includes('□') ? q.text : `${q.text} = ?`);
    sea.replaceChildren(...(v3 ? [v3.canvas] : [])); bubbles = [];
    q.opts.forEach((v, i) => {
      const b = { v, lane: i, el: bt(v, 'bub', `${v}`) };
      b.color = COLORS[(qi + i) % COLORS.length]; b.el.style.setProperty('--c', b.color);
      if (v.includes('/')) { const [n, d] = v.split('/'); b.el.replaceChildren(fracEl(n, d)); }
      b.el.dataset.v = v; b.el.onclick = () => tap(b);
      sea.append(b.el); bubbles.push(b); spawn(b, true);
    });
    place(); if (v3) { v3.set(bubbles); v3.start(); }
  };
  const tap = (b) => {
    if (locked || b.el.disabled) return;
    if (b.v === q.ans) {
      locked = true; b.el.classList.add('pop'); sfx.pop(); if (v3) v3.pop(b);
      bubbles.forEach((o) => { if (o !== b) o.el.classList.add('fade'); });
      qi++; combo++; if (ar) { ar.flash(b.color); if (combo > 1) ar.say(`${combo}번 연속!`, '#5BC46C', 900); } endT = setTimeout(next, 650);
    } else { miss++; combo = 0; if (ar) ar.flash('#E0A08A'); paintBar(); sfx.miss(); b.el.classList.add('bad'); b.el.disabled = true; if (v3) v3.bad(b); }
  };
  const place = () => { for (const b of bubbles) b.el.style.transform = `translate(${b.x}px, ${b.y}px)`; };
  const tick = (t) => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (!locked) for (const b of bubbles) {
      b.y -= speed * (ar ? Math.max(1, sea.clientHeight / 520) : 1) * dt; b.x += Math.sin(t / 700 + b.lane * 1.7) * 0.25;
      if (b.y < (ar ? rect($('#bQ')).top + 4 - b.size * 0.6 : -b.size)) spawn(b, false);   // 놓친 방울은 아래에서 다시 떠올라요
    }
    place(); raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  stop = () => { cancelAnimationFrame(raf); clearTimeout(endT); if (v3) v3.stop(); };
  next();
}
// 문제 글자 속 3/4 같은 분수를 세로 분수로(나누기 표시처럼 보이지 않게)
function setQ(text) {
  const box = $('#bQ'); box.replaceChildren();
  text.split(/(\d+\/\d+)/).forEach((t) => {
    if (/^\d+\/\d+$/.test(t)) { const [n, d] = t.split('/'); box.append(fracEl(n, d)); } else if (t) box.append(t);
  });
}
function fracEl(n, d) { const f = el('span', 'frac'); f.append(el('span', '', n), el('span', 'line'), el('span', '', d)); f.setAttribute('aria-label', `${d}분의 ${n}`); return f; }

// ---------- 🐢 거북이 길 찾기 (학년 상관없이 1단계부터 차례로) ----------
const CMD = {
  arrow: [['up', '↑', '위로'], ['down', '↓', '아래로'], ['left', '←', '왼쪽으로'], ['right', '→', '오른쪽으로']],
  turn: [['fwd', '↑', '앞으로'], ['turnL', '↶', '왼쪽 돌기'], ['turnR', '↷', '오른쪽 돌기']],
};
const CMD_INFO = Object.fromEntries([...CMD.arrow, ...CMD.turn].map(([id, icon, name]) => [id, { icon, name }]));
const MAX_CMDS = 30;
const codeStars = (i) => st.code[i] || 0;
const unlocked = (i) => i === 0 || codeStars(i - 1) > 0;

function openStages() {
  show('stages', '🐢 거북이 길 찾기');
  $('#stTitle').textContent = '단계를 골라요 · 1단계부터 차례로 열려요';
  $('#stHint').textContent = '코딩은 학년과 상관없이 1단계부터 해요. 도착하면 다음 단계가 열려요';
  const g = $('#stageGrid'); g.replaceChildren();
  CODE_LEVELS.forEach((lv, i) => {
    const grp = CODE_GROUPS[lv.group];
    if (i + 1 === grp.from) g.append(el('h3', 'grp', `${grp.name} (${grp.from}~${grp.to}단계)`));
    const s = codeStars(i), open = unlocked(i);
    const b = bt('', 'stage' + (open ? '' : ' lock'), open ? `${i + 1}단계` : `${i + 1}단계 잠김`);
    b.append(el('b', '', `${i + 1}`), el('span', 'st', open ? '★'.repeat(s) + '☆'.repeat(3 - s) : '🔒'));
    b.disabled = !open; b.onclick = () => startRobot(i);
    g.append(b);
  });
}

// 위에서 본 거북이(머리가 오른쪽) — 보는 방향대로 통째로 돌아요
function turtleSvg() {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">
<ellipse cx="17" cy="15" rx="7" ry="5" fill="#7FCB6A" stroke="#3F8A3A" stroke-width="2.5" transform="rotate(-30 17 15)"/>
<ellipse cx="17" cy="49" rx="7" ry="5" fill="#7FCB6A" stroke="#3F8A3A" stroke-width="2.5" transform="rotate(30 17 49)"/>
<ellipse cx="42" cy="14" rx="7" ry="5" fill="#7FCB6A" stroke="#3F8A3A" stroke-width="2.5" transform="rotate(30 42 14)"/>
<ellipse cx="42" cy="50" rx="7" ry="5" fill="#7FCB6A" stroke="#3F8A3A" stroke-width="2.5" transform="rotate(-30 42 50)"/>
<path d="M9 32 L3 29 L4 35 Z" fill="#7FCB6A" stroke="#3F8A3A" stroke-width="2" stroke-linejoin="round"/>
<circle cx="52" cy="32" r="9" fill="#8ED47A" stroke="#3F8A3A" stroke-width="2.5"/>
<circle cx="55" cy="27.5" r="2.4" fill="#4A3420"/><circle cx="55" cy="36.5" r="2.4" fill="#4A3420"/>
<circle cx="55.8" cy="26.8" r="0.8" fill="#fff"/><circle cx="55.8" cy="35.8" r="0.8" fill="#fff"/>
<ellipse cx="29" cy="32" rx="20" ry="17" fill="#F2A64B" stroke="#B8641E" stroke-width="3"/>
<path d="M29 21 l7 5 v8 l-7 5 l-7-5 v-8 z" fill="#FFC870" stroke="#B8641E" stroke-width="2" stroke-linejoin="round"/>
<path d="M22 26 L13 22 M36 26 L45 22 M22 34 L13 40 M36 34 L45 40 M29 21 V15.5 M29 39 V48.5" stroke="#B8641E" stroke-width="2" stroke-linecap="round"/>
</svg>`;
}

function startRobot(i) {
  const lv = CODE_LEVELS[i], grp = CODE_GROUPS[lv.group], map = parseMap(lv.rows), best = shortest(map, lv.mode === 'arrow' ? 1 : 2);
  show('robot', '🐢 거북이 길 찾기', '단계 고르기');
  $('#rStage').textContent = `${i + 1}단계 · ${grp.name}`;
  $('#rBest').textContent = `🎯 ${best}개 안에 도착하면 ★★★`;
  const board = $('#board'), prog = $('#program'), say = $('#say');
  let cmds = [], running = false, timers = [], angle = 0, dirNow = 0;
  board.style.setProperty('--w', map.w); board.style.setProperty('--h', map.h);
  board.replaceChildren();
  const cells = [];
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const c = map.at(x, y), d = el('div', 'cell' + (c === '#' ? ' tree' : ''));
    d.textContent = c === '#' ? '🌳' : c === 'G' ? '🚩' : c === 'K' ? '🔑' : c === 'D' ? '🚪' : '';
    board.append(d); cells.push(d);
  }
  const bot = el('div', 'bot'), spin = el('span', 'spin'); spin.innerHTML = turtleSvg(); bot.append(spin);
  board.append(bot);
  const v3 = turtle3(), ar = arena('robot', v3);
  if (v3) {
    board.append(v3.canvas); v3.build(map); v3.start();
    ar.goal(`${i + 1}단계 · ${grp.name}`); ar.rest(`🎯 ${best}개면 ★★★`); ar.shout('출발!');
    v3.layout = () => { const W = innerWidth, H = innerHeight, c = rect($('#robot .code')), b = rect(ar.btns), t = rect(ar.left).bottom, wide = W > H; return wide ? { l: 0, r: W - c.left, t, b: H - b.top } : { l: 0, r: 0, t: Math.max(t, rect(ar.right).bottom), b: H - c.top }; };
  }
  const cellAt = (x, y) => cells[y * map.w + x];
  const put = (s, bump = false, home = false) => {
    bot.style.setProperty('--x', s.x); bot.style.setProperty('--y', s.y);
    let d = s.dir - dirNow; if (d === 3) d = -1; if (d === -3) d = 1; if (d === 2 || d === -2) d = 2;   // 가까운 쪽으로 돌아요
    angle += d * 90; dirNow = s.dir; spin.style.transform = `rotate(${angle}deg)`;
    if (v3) { if (home) v3.reset(s); else v3.put(s, bump); }
    if (bump) { bot.classList.remove('bump'); void bot.offsetWidth; bot.classList.add('bump'); }
  };
  const reset = () => {
    timers.forEach(clearTimeout); timers = []; running = false;
    for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
      const c = map.at(x, y), d = cellAt(x, y); d.classList.remove('path', 'open');
      if (c === 'K') d.textContent = '🔑'; if (c === 'D') d.textContent = '🚪';
    }
    bot.classList.remove('win', 'bump'); put({ ...map.start, dir: 0 }, false, true);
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
    $('#cmdCount').textContent = `${cmds.length}개`; if (ar) ar.time(`명령 ${cmds.length}개`);
    prog.scrollTop = prog.scrollHeight;
  };
  const pal = $('#palette'); pal.replaceChildren();
  for (const [id, icon, name] of CMD[lv.mode]) {
    const b = bt('', 'blk big', name); b.append(el('span', 'ic', icon), el('span', 'nm', name));
    b.onclick = () => { if (running) return; if (cmds.length >= MAX_CMDS) { say.textContent = `명령은 ${MAX_CMDS}개까지 넣을 수 있어요`; return; } cmds.push(id); sfx.step(); reset(); paintProg(); say.textContent = ''; };
    pal.append(b);
  }
  $('#undo').onclick = () => { if (running || !cmds.length) return; cmds.pop(); reset(); paintProg(); };
  $('#clear').onclick = () => { if (running || !cmds.length || !confirm('내 명령을 모두 지울까요?')) return; cmds = []; reset(); paintProg(); say.textContent = ''; };
  $('#runBtn').onclick = () => {
    if (running) return;
    if (!cmds.length) { say.textContent = '먼저 명령 블록을 넣어요'; return; }
    reset(); running = true; $('#runBtn').disabled = true; say.textContent = '거북이가 움직여요…';
    const res = run(map, cmds), lis = prog.querySelectorAll('li');
    res.trail.slice(1).forEach((s, k) => {
      timers.push(setTimeout(() => {
        lis.forEach((li) => li.classList.remove('now')); lis[k]?.classList.add('now');
        const end = k === res.trail.length - 2;
        if (s.ev === 'wall' || s.ev === 'locked') {
          put(s, true); sfx.bump(); if (ar) { ar.flash('#E0412F'); ar.shout(s.ev === 'wall' ? '쿵!' : '잠겼어요!', '#FFB09A'); } lis[k]?.classList.add('err');
          say.textContent = s.ev === 'wall' ? `쿵! ${k + 1}번째 명령에서 나무에 부딪혔어요. 그 블록을 바꿔 봐요` : `잠겨 있어요! 🔑 열쇠를 먼저 주워요`;
          running = false; $('#runBtn').disabled = false; return;
        }
        if (s.ev !== 'turn') { cellAt(s.x, s.y).classList.add('path'); if (v3) v3.mark(s.x, s.y); }
        put(s); sfx.step();
        if (s.ev === 'key') { cellAt(s.x, s.y).textContent = ''; sfx.key(); if (v3) v3.key3(); say.textContent = '🔑 열쇠를 주웠어요!'; if (ar) { ar.flash('#FFD23D'); ar.say('🔑 열쇠를 주웠어요!'); } }
        if (map.at(s.x, s.y) === 'D') { cellAt(s.x, s.y).classList.add('open'); cellAt(s.x, s.y).textContent = ''; if (v3) v3.open(); }
        if (s.ev === 'goal') {
          bot.classList.add('win'); running = false;
          const stars = robotStars(cmds.length, best);
          st.code[i] = Math.max(codeStars(i), stars); save();
          const last = i + 1 >= CODE_LEVELS.length;
          const fin = () => done({
            title: '🚩 도착했어요!', stars,
            text: stars === 3 ? `명령 ${cmds.length}개 — 가장 짧은 길이에요!` : `명령 ${cmds.length}개로 도착 · ${best}개로도 갈 수 있어요`,
            next: last ? '🎡 단계 고르기' : '다음 단계 ▶', onNext: last ? openStages : () => startRobot(i + 1), onAgain: () => startRobot(i),
          });
          timers.push(ar ? finale(ar, v3, '도착!', fin) : setTimeout(fin, 500));
          return;
        }
        if (end) { say.textContent = '명령이 끝났는데 아직 🚩에 못 갔어요. 블록을 더 넣어요'; running = false; $('#runBtn').disabled = false; }
      }, 420 * (k + 1)));
    });
  };
  stop = () => { timers.forEach(clearTimeout); timers = []; if (v3) v3.stop(); };
  reset(); paintProg(); say.textContent = (i + 1 === grp.from) ? `💡 ${grp.hint}` : '';
}

initKitchen({ canvas, arena, finale, rect, $, el, bt, st, save, show, sfx, tone, done, goHome, setStop: (f) => { stop = f; } });
paintSound(); goHome();
window.__yard = { arenas, v3: { get bubble() { return bubble3(); }, get turtle() { return turtle3(); } }, get ans() { return curAns; }, st, startBubble, startRobot, openStages, goHome, openKitchen };   // 시험용
