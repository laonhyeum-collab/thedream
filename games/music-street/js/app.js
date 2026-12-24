// 화면: 가게 고르기 → 한 판(호떡: 계이름 / 군고구마: 리듬) → 하루 정산
import { SHOPS, LEVELS, noteById, HotteokRound, GRIDDLE_SLOTS,
  GOGUMA_LEVELS, GogumaRound, isCount, countOf, parseRhythm, questionTimes } from './logic.js';
import { drawStaff } from './staff.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { Arena } from '../../../hub/3d/arena.js';
import { StreetView } from './view3d.js';
import { playNote, sfx, setMuted, isMuted, drum } from './audio.js';

const $ = (id) => document.getElementById(id);
const screens = ['shops', 'play', 'result'];
// 3D 골목(안 되는 기기는 평면 그림 그대로)
let view = null;
try { if (!new URLSearchParams(location.search).has('flat') && hasWebGL()) view = new StreetView($('street3d')); } catch (e) { console.warn('3D를 못 켜서 평면으로 해요', e); }
let ar = null;   // 화면 가득 무대 틀(순위판·시간·단추·큰 글자)
if (view) {
  $('street3d').hidden = false; $('stall').classList.add('in3d');
  ar = new Arena($('play'), $('street3d'), { stop: quit, sound: () => setMuted(!isMuted()), muted: isMuted });
  view.after = (st) => ar.bloom(st);
  addEventListener('resize', fitStage);
}
/** 주문서와 답 단추가 차지한 자리를 빼고 철판을 보여 줘요 */
function fitStage() {
  if (!view || $('play').hidden) return; const W = innerWidth, H = innerHeight, card = $('orderCard').getBoundingClientRect(), keys = $('keys').getBoundingClientRect();
  view.pad = W > H ? { l: card.right, r: 0, t: H < 480 ? 56 : 0, b: H - keys.top } : { l: 0, r: 0, t: card.bottom, b: H - keys.top };
}
const show = (id) => { screens.forEach((s) => { $(s).hidden = s !== id; }); document.documentElement.classList.toggle('night', id !== 'shops'); if (view) { if (id === 'play') view.start(); else view.stop(); } };

// 이번에 화면을 연 동안만 기억해요(저장 안 함)
const session = { best: {}, weak: { hotteok: {}, goguma: {} }, unlockAll: false };
let shop = 'hotteok';
const SHOP_UI = {
  hotteok: { title: '🥞 호떡 가게', item: '호떡', levels: LEVELS, Round: HotteokRound, tags: ['굽는 중', '다 됐어요!', '탔어요'],
    start: '손님 주문서의 음표를 읽고 계이름을 눌러요!', ready: '노릇한 호떡부터 뒤집어요', early: '아직 덜 익었어요. 노릇노릇 반짝일 때!', correct: '맞힌 음표' },
  goguma: { title: '🍠 군고구마 가게', item: '군고구마', levels: GOGUMA_LEVELS, Round: GogumaRound, tags: ['굽는 중', '다 익었어요!', '탔어요'],
    start: '북소리를 잘 듣고 주문을 받아요!', ready: '다 익은 고구마부터 꺼내요', early: '아직 덜 익었어요. 반짝일 때 꺼내요!', correct: '맞힌 리듬' },
};
const ui = () => SHOP_UI[shop];
const bestKey = (lv) => `${shop}:${lv}`;
const unlocked = (lv) => session.unlockAll || lv === 1 || (session.best[bestKey(lv - 1)] || 0) >= 1;

const KEY_COLOR = { do: '#FF6A5C', re: '#FF9D3D', mi: '#FFD23D', fa: '#5BD66C', sol: '#2FD8CC', la: '#D9935A', si: '#B4DB4A', hido: '#FF6FA8' };

const CUSTOMER_LOOKS = [
  { coat: '#E8543F', hat: '#FFD86B', scarf: '#FFF6E6' },
  { coat: '#F2B33D', hat: '#FF9DB5', scarf: '#FFD86B' },
  { coat: '#3CA370', hat: '#E8543F', scarf: '#FFF6E6' },
  { coat: '#D9487D', hat: '#FFD86B', scarf: '#E8543F' },
  { coat: '#F29E38', hat: '#4A3426', scarf: '#9BE07A' },
];

// ---------- 가게 고르기 ----------
function renderShops() {
  const grid = $('shopGrid');
  grid.replaceChildren();
  for (const s of SHOPS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `shop ${s.open ? 'open' : 'closed'}`;
    b.disabled = !s.open;
    b.dataset.shop = s.id;
    b.innerHTML = `${s.open ? `<img src="./img/shop-${s.id}.jpg" alt="" width="500" height="300">` : `<span class="shop-icon" aria-hidden="true">${s.icon}</span>`}<b>${s.name}</b><small>${s.skill}</small>${s.open ? '' : `<em>${s.soon}</em>`}`;
    if (s.open) b.addEventListener('click', () => { sfx.unlock(); shop = s.id; openLevels(); });
    grid.append(b);
  }
}

function openLevels() {
  $('levelPanel').hidden = false;
  for (const b of $('shopGrid').children) { b.classList.toggle('on', b.dataset.shop === shop); b.setAttribute('aria-pressed', String(b.dataset.shop === shop)); }
  const g = $('levelGrid');
  g.replaceChildren();
  $('levelTitle').textContent = `${ui().title} · 단계 고르기`;
  for (const L of ui().levels) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lv';
    const ok = unlocked(L.level);
    b.disabled = !ok;
    const best = session.best[bestKey(L.level)] || 0;
    b.innerHTML = `<b>${L.level}</b><span class="lv-stars">${ok ? '★'.repeat(best) + '☆'.repeat(3 - best) : '🔒'}</span>
      <small>${levelText(L)}</small>`;
    b.addEventListener('click', () => startRound(L.level));
    g.append(b);
  }
  $('levelHelp').textContent = shop === 'goguma'
    ? '별을 1개 이상 받으면 다음 단계가 열려요 · 1~4단계는 북소리 세기, 5단계부터 리듬 따라 치기'
    : '별을 1개 이상 받으면 다음 단계가 열려요 · 1단계는 도·레·미만 나와요';
}

function levelText(L) {
  if (shop === 'hotteok') return L.pool.map((id) => noteById(id).name.replace('높은 ', '↑')).join('·');
  const counts = L.pool.filter(isCount).map(countOf);
  const rhythm = L.pool.filter((k) => !isCount(k));
  const parts = [];
  if (counts.length) parts.push(`쿵 ${Math.min(...counts)}~${Math.max(...counts)}번`);
  if (rhythm.length) parts.push(rhythm.some((k) => k.includes('x')) ? '리듬·쉼표' : rhythm.some((k) => k.replace(/^r:/, '').split('.').includes('1')) ? '♩♪ 리듬' : '♩ 리듬');
  return parts.join('·');
}

$('unlockAll').addEventListener('click', () => { session.unlockAll = true; openLevels(); });
$('muteBtn').addEventListener('click', () => { setMuted(!isMuted()); paintMute(); });
function paintMute() {
  ar?.paintSound(isMuted());
  $('muteBtn').textContent = isMuted() ? '🔇 소리 꺼짐' : '🔊 소리 켜짐';
  $('muteBtn').setAttribute('aria-pressed', String(isMuted()));
}

// ---------- 한 판 ----------
let round = null;
let raf = 0;
let lastT = 0;
let toastTimer = 0;

function toast(text, kind = '') {
  if (ar) { ar.say(text, { warn: '#FF6FA8', good: '#8CFFB0' }[kind] || '#FFD23D'); return; }
  const t = $('toast');
  t.textContent = text;
  t.className = `toast show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast'; }, 1400);
}

let combo = 0;
let reached = 0;
async function startRound(level) {
  sfx.unlock();
  stopListening();
  round = new (ui().Round)(level, { weak: session.weak[shop] });
  $('lvBadge').textContent = `${level}단계`;
  $('shopTitle').textContent = ui().title;
  $('hintBtn').hidden = !round.cfg.hint;
  $('hintBtn').textContent = shop === 'goguma' ? '🔊 다시 듣기' : '🔊 소리 힌트';
  $('staff').toggleAttribute('hidden', shop !== 'hotteok'); // 그림(svg)은 .hidden 으로 안 숨겨져요
  $('rhythm').hidden = shop !== 'goguma';
  $('griddle').classList.toggle('oven', shop === 'goguma');
  keysFor = '';
  lastQuestionKey = '';
  buildKeys();
  buildGriddle();
  if (view) view.build(shop);
  show('play');
  combo = reached = 0;
  if (ar) {
    ar.open(); $('orderCard').classList.add('hush'); hud(); drawStaff($('staff'), null); $('orderLabel').textContent = '곧 첫 손님이 와요'; $('orderQty').textContent = ''; setKeysEnabled(false); fitStage();
    view.calm = ar.calm; view.party = false; view.sync(round, icon()); view.place([...$('griddle').children], $('plate'));
    if (!(await ar.count({ beep: (last) => (last ? sfx.golden() : playNote(392)) }))) return;
    $('orderCard').classList.remove('hush'); setKeysEnabled(true);
  }
  render();
  fitStage();
  toast(ui().start);
  lastT = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
}

const icon = () => (shop === 'goguma' ? '🍠' : '🥞');
/** 무대 위 순위판·시간 */
function hud() {
  const r = round, secs = Math.ceil(r.remainingMs / 1000), need = r.cfg.stars; view.calm = ar.calm;
  ar.goal(`${ui().title.replace(/^\S+ /, '')} ${r.level}단계`); ar.time(`${secs}초`, secs <= 10); ar.rest(`${ui().item} ${r.sold}개 팔았어요`);
  ar.rows(need.map((n, i) => ['★'.repeat(i + 1), `${n}개`, r.sold >= n]));
  const got = need.filter((n) => r.sold >= n).length; if (got > reached) { reached = got; ar.shout(`별 ${got}개!`); ar.flash('#FFD23D'); }
}
/** 답을 맞혔을 때와 틀렸을 때의 무대 효과 */
function cheer(slot, color) { combo++; if (!view) return; view.hit(slot, color, combo); if (combo >= 3 && combo % 3 === 0 && round.sold < round.cfg.stars[2]) { ar.shout(`${combo}번 연속!`, '#7FE9FF'); ar.flash(color); } }
function oops() { combo = 0; view?.miss(); }

let keysFor = '';
function buildKeys() {
  const k = $('keys');
  if (shop === 'goguma') { buildGogumaKeys(); return; }
  k.className = 'keys';
  k.replaceChildren();
  for (const id of round.cfg.pool) {
    const n = noteById(id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `key k-${id}`;
    b.dataset.note = id;
    b.textContent = n.name;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); onKey(id, b); });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onKey(id, b); } });
    k.append(b);
  }
}

function buildGriddle() {
  const g = $('griddle');
  g.replaceChildren();
  for (let i = 0; i < GRIDDLE_SLOTS; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'slot';
    b.dataset.i = i;
    b.innerHTML = '<span class="cake"></span><span class="tag"></span>';
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); onSlot(i, b); });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSlot(i, b); } });
    g.append(b);
  }
}

function onKey(id, btn) {
  if (!round || round.over) return;
  playNote(noteById(id).freq);
  const r = round.answer(id);
  if (r.ok) {
    sfx.drop();
    cheer(r.slot, KEY_COLOR[id]);
    btn.classList.add('good');
    setTimeout(() => btn.classList.remove('good'), 250);
    const s = $('griddle').children[r.slot];
    s.classList.add('pour');
    setTimeout(() => s.classList.remove('pour'), 450);
  } else if (r.reason === 'wrong') {
    sfx.wrong();
    oops();
    btn.classList.add('bad');
    $('orderCard').classList.add('shake');
    setTimeout(() => { btn.classList.remove('bad'); $('orderCard').classList.remove('shake'); }, 400);
    toast('다시 볼까요? 줄과 칸을 세어 봐요 🙂', 'warn');
  } else if (r.reason === 'full') {
    sfx.full();
    toast('철판이 꽉 찼어요! 노릇한 호떡부터 뒤집어요', 'warn');
  } else if (r.reason === 'no-question') {
    toast('호떡이 다 구워지면 뒤집어서 드려요', '');
  }
  render();
}

function onSlot(i, el) {
  if (!round || round.over) return;
  const before = round.served;
  const r = round.tapSlot(i);
  if (r.action === 'flipped') {
    sfx.flip();
    el.classList.add('flip');
    setTimeout(() => el.classList.remove('flip'), 500);
    if (round.served > before) {
      setTimeout(sfx.coin, 160);
      toast('맛있게 드세요! 🪙', 'good');
    }
  } else if (r.action === 'discarded') {
    toast(`탄 ${ui().item}는 버리고 다시 구워요`, 'warn');
  } else if (r.action === 'too-early') {
    toast(ui().early, '');
  }
  render();
}

function loop(t) {
  const dt = Math.min(200, t - lastT);
  lastT = t;
  if (!round) return;
  const events = round.tick(dt);
  for (const e of events) {
    if (e.type === 'golden') sfx.golden();
    if (e.type === 'burnt') { sfx.burnt(); toast('앗, 탔어요! 탭해서 버리고 다시 구워요', 'warn'); }
  }
  render();
  if (round.over) { stopListening(); closeShop(); return; }
  raf = requestAnimationFrame(loop);
}

let lastQuestionKey = '';
function render() {
  const r = round;
  const secs = Math.ceil(r.remainingMs / 1000);
  $('timeLeft').textContent = secs;
  $('timeFill').style.width = `${(r.remainingMs / r.cfg.roundMs) * 100}%`;
  $('timeFill').classList.toggle('low', secs <= 10);
  $('soldNum').textContent = r.sold;
  $('plateNum').textContent = r.plate;

  if (view) { hud(); view.sync(r, icon()); view.place([...$('griddle').children], $('plate')); }

  // 손님 줄
  const q = $('queue');
  const ids = r.customers.map((c) => c.id).join(',');
  if (q.dataset.ids !== ids) {
    q.dataset.ids = ids;
    q.replaceChildren();
    r.customers.forEach((c, i) => {
      const look = CUSTOMER_LOOKS[c.id % CUSTOMER_LOOKS.length];
      const d = document.createElement('div');
      d.className = `customer${i === 0 ? ' front' : ''}`;
      d.dataset.id = c.id;
      d.style.setProperty('--coat', look.coat);
      d.style.setProperty('--hat', look.hat);
      d.style.setProperty('--scarf', look.scarf);
      d.innerHTML = '<span class="hat"></span><span class="head"><i></i></span><span class="scarf"></span><span class="body"></span><span class="bubble"></span>';
      q.append(d);
    });
  }
  const oc = r.orderCustomer;
  [...q.children].forEach((d, i) => {
    const c = r.customers[i];
    d.classList.toggle('ordering', !!oc && c.id === oc.id);
    d.querySelector('.bubble').textContent = `${shop === 'goguma' ? '🍠' : '🥞'}${c.answered}/${c.qty}`;
  });

  // 주문 카드
  const note = r.question;
  const key = `${oc?.id}:${oc?.answered}:${note}`;
  if (key !== lastQuestionKey) {
    lastQuestionKey = key;
    if (shop === 'goguma') newRhythmQuestion(note);
    else drawStaff($('staff'), note ? noteById(note).step : null);
    $('orderCard').classList.toggle('waiting', !note);
    if (note) $('orderCard').classList.add('pop');
    setTimeout(() => $('orderCard').classList.remove('pop'), 300);
  }
  const pos = oc ? r.customers.indexOf(oc) + 1 : 0;
  const ask = shop === 'goguma' ? (note && isCount(note) ? '북소리가 몇 번 울렸나요?' : '리듬을 듣고 똑같이 쳐요') : '이 음은 무엇일까요?';
  $('orderLabel').textContent = note ? (pos === 1 ? ask : `${pos}번째 손님 주문 · ${ask}`)
    : shop === 'goguma' ? '주문을 다 받았어요! 다 익으면 꺼내서 드려요' : '주문을 다 받았어요! 노릇하면 뒤집어서 드려요';
  $('orderQty').textContent = oc ? `${ui().item} ${oc.qty}개 중 ${oc.answered}개 받음 · 접시 ${r.plate}개` : `접시 ${r.plate}개`;
  $('hintBtn').disabled = !note || listening;

  // 철판
  [...$('griddle').children].forEach((el, i) => {
    const s = r.slots[i];
    const st = s ? s.state : 'empty';
    if (el.dataset.state !== st) {
      el.dataset.state = st;
      const T = ui().tags;
      el.querySelector('.tag').textContent = { empty: '', cooking: T[0], golden: T[1], burnt: T[2] }[st];
      el.setAttribute('aria-label', `${i + 1}번 칸 ${el.querySelector('.tag').textContent || '비어 있음'}`);
    }
    if (s && s.state === 'cooking') el.style.setProperty('--p', Math.min(1, s.t / r.cfg.cookMs).toFixed(3));
    else if (s && s.state === 'golden') el.style.setProperty('--g', Math.min(1, s.t / r.cfg.goldenMs).toFixed(3));
  });
}

$('hintBtn').addEventListener('click', () => {
  const n = round?.question;
  if (!n) return;
  if (shop === 'goguma') listen(n);
  else playNote(noteById(n).freq);
});

// ---------- 군고구마: 듣기 · 세기 · 따라 치기 ----------
let listening = false;
let listenTimers = [];
let taps = [];
let tapTimer = 0;
function stopListening() {
  listenTimers.forEach(clearTimeout);
  listenTimers = [];
  listening = false;
  clearTimeout(tapTimer);
  taps = [];
}

function newRhythmQuestion(q) {
  stopListening();
  const box = $('rhythm');
  box.replaceChildren();
  if (!q) { box.className = 'rhythm idle'; box.innerHTML = '<span class="drum" aria-hidden="true">🍠</span>'; buildGogumaKeys(); return; }
  if (isCount(q)) {
    box.className = 'rhythm count';
    box.innerHTML = '<span class="drum" aria-hidden="true">🥁</span><span class="beats" aria-label="울린 북소리"></span>';
  } else {
    box.className = 'rhythm copy';
    const { marks } = parseRhythm(q);
    box.innerHTML = `<span class="drum" aria-hidden="true">🥁</span><span class="marks">${marks.map((m) => `<i class="${m === '𝄽' || m === '𝄾' ? 'rest' : ''}">${m}</i>`).join('')}</span><span class="taps" aria-label="내가 친 횟수"></span>`;
  }
  buildGogumaKeys();
  listenTimers.push(setTimeout(() => listen(q), 450));
}

// 문제 듣기: 북을 울리며 화면도 같이 깜빡여요(소리를 끈 아이도 볼 수 있게)
function listen(q) {
  if (!round || round.over) return;
  stopListening();
  listening = true;
  setKeysEnabled(false);
  $('hintBtn').disabled = true;
  const box = $('rhythm');
  const beats = box.querySelector('.beats');
  if (beats) beats.textContent = '';
  const tp = box.querySelector('.taps');
  if (tp) tp.textContent = '';
  const marks = [...box.querySelectorAll('.marks i:not(.rest)')];
  box.querySelectorAll('.marks i').forEach((m) => m.classList.remove('on'));
  const times = questionTimes(q, round.cfg);
  times.forEach((ms, i) => {
    listenTimers.push(setTimeout(() => {
      drum(i === 0);
      box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit');
      if (beats && round.level <= 2) beats.textContent += '●';
      if (marks[i]) marks[i].classList.add('on');
    }, ms));
  });
  const end = (times.at(-1) || 0) + 500;
  listenTimers.push(setTimeout(() => {
    listening = false;
    setKeysEnabled(true);
    $('hintBtn').disabled = false;
    box.querySelectorAll('.marks i').forEach((m) => m.classList.remove('on'));
    if (!isCount(q)) toast('이제 🥁 를 똑같이 쳐요!', '');
  }, end));
}

function setKeysEnabled(on) {
  [...$('keys').children].forEach((b) => { b.disabled = !on; });
}

function buildGogumaKeys() {
  const q = round?.question;
  const kind = !q ? 'none' : isCount(q) ? 'count' : 'copy';
  const max = Math.max(0, ...round.cfg.pool.filter(isCount).map(countOf));
  const want = `${kind}:${max}`;
  if (keysFor === want) return;
  keysFor = want;
  const k = $('keys');
  k.replaceChildren();
  k.className = `keys goguma ${kind}`;
  if (kind === 'count') {
    for (let n = 1; n <= max; n++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'key num';
      b.textContent = n;
      b.setAttribute('aria-label', `${n}번`);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!b.disabled) onCount(n, b); });
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCount(n, b); } });
      k.append(b);
    }
  } else if (kind === 'copy') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'key big-drum';
    b.innerHTML = '🥁 <span>쳐요!</span>';
    b.setAttribute('aria-label', '북 치기');
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!b.disabled) onDrum(b); });
    b.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); onDrum(b); } });
    k.append(b);
  }
}

function onCount(n, btn) {
  if (!round || round.over || listening) return;
  handleAnswer(round.answer(n), btn, '다시 들어 볼까요? 🔊 쿵 소리를 손가락으로 세어 봐요');
}

function onDrum(btn) {
  if (!round || round.over || listening) return;
  const q = round.question;
  if (!q || isCount(q)) return;
  drum(taps.length === 0);
  btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
  taps.push(performance.now());
  const need = questionTimes(q, round.cfg).length;
  const tp = $('rhythm').querySelector('.taps');
  if (tp) tp.textContent = '●'.repeat(taps.length);
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => submitTaps(btn), taps.length >= need ? 120 : 1800); // 멈추면 그때까지 친 것으로
}

function submitTaps(btn) {
  if (!round || round.over) return;
  const t = taps;
  taps = [];
  const q = round.question;
  const r = round.answer({ taps: t });
  handleAnswer(r, btn, '조금 달라요. 다시 듣고 따라 쳐 봐요 🔊');
  if (!r.ok && r.reason === 'wrong') listenTimers.push(setTimeout(() => listen(q), 900));
}

function handleAnswer(r, btn, wrongText) {
  if (r.ok) {
    sfx.drop();
    cheer(r.slot, '#FF9D3D');
    btn.classList.add('good');
    setTimeout(() => btn.classList.remove('good'), 250);
    const s = $('griddle').children[r.slot];
    s.classList.add('pour');
    setTimeout(() => s.classList.remove('pour'), 450);
    toast('맞았어요! 고구마를 드럼통에 쏙 🍠', 'good');
  } else if (r.reason === 'wrong') {
    sfx.wrong();
    oops();
    btn.classList.add('bad');
    $('orderCard').classList.add('shake');
    setTimeout(() => { btn.classList.remove('bad'); $('orderCard').classList.remove('shake'); }, 400);
    toast(wrongText, 'warn');
  } else if (r.reason === 'full') {
    sfx.full();
    toast(`드럼통이 꽉 찼어요! ${ui().ready}`, 'warn');
  }
  render();
}


/** 장사 끝: 불꽃놀이를 잠깐 보고 정산으로 */
function closeShop() {
  if (!ar) { finish(); return; }
  const id = ar.run; setKeysEnabled(false); $('play').classList.add('won'); view.finale(); sfx.end(); ar.shout('장사 끝!', '#FFE45C');
  setTimeout(() => { if (id === ar.run) { ar.close(); finish(); } }, ar.calm ? 1200 : 3200);
}

function finish() {
  cancelAnimationFrame(raf);
  const s = round.summary();
  session.weak[shop] = round.weak;
  session.best[bestKey(s.level)] = Math.max(session.best[bestKey(s.level)] || 0, s.stars);
  $('resSoldLabel').textContent = `판매한 ${ui().item}`;
  $('resCorrectLabel').textContent = ui().correct;
  $('resBurntLabel').textContent = `탄 ${ui().item}`;
  if (!ar) sfx.end();
  $('resStars').textContent = '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars);
  $('resStars').setAttribute('aria-label', `별 ${s.stars}개`);
  $('resSold').textContent = `${s.sold}개 (손님 ${s.served}명)`;
  $('resCorrect').textContent = `${s.correct}개${s.wrong ? ` · 다시 본 것 ${s.wrong}번` : ''}`;
  $('resBurnt').textContent = `${s.burnt}개`;
  const what = shop === 'goguma' ? '리듬' : '음';
  $('resWeak').textContent = s.weak.length
    ? `자주 틀린 ${what}: ${s.weak.map((w) => `${w.name}(${w.count}번)`).join(', ')} → 다음 판에 더 자주 나와요`
    : `틀린 ${what}이 없어요! 멋진 사장님이에요 🎉`;
  const t = round.cfg.stars;
  if (s.stars < 3) $('resWeak').textContent += ` · 별 ${s.stars + 1}개까지 ${t[s.stars] - s.sold}개 더!`;
  const next = s.level + 1;
  $('nextBtn').hidden = next > ui().levels.length;
  $('nextBtn').disabled = !unlocked(next);
  $('nextBtn').textContent = unlocked(next) ? `⏭ ${next}단계` : '⏭ 별 1개 받으면 열려요';
  show('result');
}

$('againBtn').addEventListener('click', () => startRound(round.level));
$('nextBtn').addEventListener('click', () => startRound(round.level + 1));
$('toShops').addEventListener('click', () => { show('shops'); openLevels(); });
$('quitBtn').addEventListener('click', quit);
function quit() {
  cancelAnimationFrame(raf);
  stopListening();
  round = null;
  paintMute();
  show('shops');
  openLevels();
}

renderShops();
openLevels();
show('shops');
window.__ms = { get round() { return round; }, get view() { return view; }, get ready() { return !!round && !$('orderCard').classList.contains('hush'); } };   // 화면 시험용
