// 화면: 가게 고르기 → 한 판(호떡: 계이름 / 군고구마: 리듬 / 어묵 꼬치: 높낮이 / 핫초코: 음표 길이) → 하루 정산
import { SHOPS, LEVELS, noteById, HotteokRound, GRIDDLE_SLOTS,
  GOGUMA_LEVELS, GogumaRound, isCount, countOf, parseRhythm, questionTimes } from './logic.js';
import { EOMUK_LEVELS, EomukRound, SHAPES, parsePitch, pitchAnswer, CHOCO_LEVELS, ChocoRound, LENGTHS, parseLength, judgePour, beatText } from './shops2.js';
import { drawStaff, noteIcon } from './staff.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { Arena } from '../../../hub/3d/arena.js';
import { StreetView } from './view3d.js';
import { SKIN } from './skin.js';
import { playNote, sfx, setMuted, isMuted, drum, longNote, holdNote, tick } from './audio.js';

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
const show = (id) => { screens.forEach((s) => { $(s).hidden = s !== id; }); if (view) { if (id === 'play') view.start(); else view.stop(); } };

// 이번에 화면을 연 동안만 기억해요(저장 안 함)
const session = { best: {}, weak: { hotteok: {}, goguma: {}, eomuk: {}, choco: {} }, unlockAll: !!SKIN.open };
let shop = 'hotteok';
const SHOP_UI = {
  hotteok: { title: '🥞 호떡 가게', icon: '🥞', item: '호떡', color: '#FF9D3D', levels: LEVELS, Round: HotteokRound, tags: ['굽는 중', '다 됐어요!', '탔어요'],
    start: '손님 주문서의 음표를 읽고 계이름을 눌러요!', early: '아직 덜 익었어요. 노릇노릇 반짝일 때!', correct: '맞힌 음표', what: '음', spoiled: '탄 호떡', late: '앗, 탔어요! 탭해서 버리고 다시 구워요', discard: '탄 호떡은 버리고 다시 구워요',
    full: '철판이 꽉 찼어요! 노릇한 호떡부터 뒤집어요', done: '주문을 다 받았어요! 노릇하면 뒤집어서 드려요', hint: '🔊 소리 힌트', ask: () => '이 음은 무엇일까요?', help: '1단계는 도·레·미만 나와요' },
  goguma: { title: '🍠 군고구마 가게', icon: '🍠', item: '군고구마', color: '#FF9D3D', levels: GOGUMA_LEVELS, Round: GogumaRound, tags: ['굽는 중', '다 익었어요!', '탔어요'],
    start: '북소리를 잘 듣고 주문을 받아요!', early: '아직 덜 익었어요. 반짝일 때 꺼내요!', correct: '맞힌 리듬', what: '리듬', spoiled: '탄 군고구마', late: '앗, 탔어요! 탭해서 버리고 다시 구워요', discard: '탄 군고구마는 버리고 다시 구워요', ok: () => '맞았어요! 고구마를 드럼통에 쏙 🍠',
    full: '드럼통이 꽉 찼어요! 다 익은 고구마부터 꺼내요', done: '주문을 다 받았어요! 다 익으면 꺼내서 드려요', hint: '🔊 다시 듣기', ask: (q) => (isCount(q) ? '북소리가 몇 번 울렸나요?' : '리듬을 듣고 똑같이 쳐요'), help: '1~4단계는 북소리 세기, 5단계부터 리듬 따라 치기' },
  eomuk: { title: '🍢 어묵 꼬치 가게', icon: '🍢', item: '어묵 꼬치', color: '#FFC24A', levels: EOMUK_LEVELS, Round: EomukRound, tags: ['끓는 중', '다 익었어요!', '불었어요'],
    start: '소리를 잘 듣고 높고 낮은 소리를 찾아요!', early: '아직 덜 익었어요. 반짝일 때 꺼내요!', correct: '맞힌 소리', what: '소리', spoiled: '불어 버린 어묵', late: '앗, 어묵이 불었어요! 탭해서 치우고 다시 끓여요', discard: '불어 버린 어묵은 치우고 다시 끓여요', ok: pitchPraise,
    full: '냄비가 꽉 찼어요! 다 익은 꼬치부터 꺼내요', done: '주문을 다 받았어요! 다 익으면 꺼내서 드려요', hint: '🔊 다시 듣기', ask: (q) => ({ h: '가장 높은 소리는 몇 번째?', l: '가장 낮은 소리는 몇 번째?', s: '소리가 어떻게 움직였나요?' })[parsePitch(q).kind].replace(parsePitch(q).notes.length === 2 ? '가장 ' : '-', ''), help: '1~7단계는 높은·낮은 소리 찾기, 8단계부터 소리가 움직인 모양 찾기' },
  choco: { title: '☕ 핫초코 카페', icon: '☕', item: '핫초코', color: '#FF9FB0', levels: CHOCO_LEVELS, Round: ChocoRound, tags: ['데우는 중', '따끈해요!', '식었어요'],
    start: '음표 길이만큼 핫초코를 담아요!', early: '아직 덜 데워졌어요. 반짝일 때 드려요!', correct: '맞힌 음표', what: '음표', spoiled: '식은 핫초코', late: '앗, 식어 버렸어요! 탭해서 치우고 다시 만들어요', discard: '식은 핫초코는 치우고 다시 만들어요', ok: (q) => `맞았어요! ${parseLength(q).notes.length > 1 ? '모두 더해서' : `${LENGTHS[parseLength(q).notes[0]].name}는`} ${beatText(parseLength(q).beats)}`,
    full: '자리가 꽉 찼어요! 따끈한 핫초코부터 드려요', done: '주문을 다 받았어요! 따끈해지면 드려요', hint: '🔊 길이 듣기', ask: (q) => (parseLength(q).kind === 'c' ? (parseLength(q).notes.length > 1 ? '모두 더하면 어떤 컵일까요?' : '어떤 컵에 담을까요?') : '음표 길이만큼 꾹 눌러 따라요'), help: '컵 크기가 음표 길이예요 · 4단계부터 꾹 눌러 따르기' },
};
for (const id in SKIN.ui || {}) Object.assign(SHOP_UI[id], SKIN.ui[id]);
function pitchPraise(q) {
  const { kind, notes } = parsePitch(q);
  if (kind === 's') return `맞았어요! ${notes.map((n) => noteById(n).name).join(' → ')}`;
  return `맞았어요! ${noteById(notes[pitchAnswer(q) - 1]).name} 소리가 ${notes.length > 2 ? '가장 ' : '더 '}${kind === 'h' ? '높아요' : '낮아요'}`;
}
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
  for (const s of SKIN.shops || SHOPS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'shop open';
    b.dataset.shop = s.id;
    b.innerHTML = `<img src="${SKIN.pic(s.id)}" alt="" width="500" height="300"><b>${s.name}</b><small>${s.skill}</small>`;
    b.addEventListener('click', () => { sfx.unlock(); shop = s.id; openLevels(); });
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
  $('levelHelp').textContent = SKIN.open ? ui().help : `별을 1개 이상 받으면 다음 단계가 열려요 · ${ui().help}`; $('unlockAll').hidden = !!SKIN.open;
}

function levelText(L) {
  if (L.text) return L.text;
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
  $('hintBtn').textContent = ui().hint;
  $('staff').toggleAttribute('hidden', shop !== 'hotteok'); // 그림(svg)은 .hidden 으로 안 숨겨져요
  $('rhythm').hidden = shop === 'hotteok';
  $('griddle').className = `griddle ${{ goguma: 'oven', eomuk: 'pot', choco: 'cafe' }[shop] || ''}`;
  keysFor = '';
  lastQuestionKey = '';
  buildKeys();
  buildGriddle();
  if (view) view.build(shop);
  show('play');
  combo = reached = 0;
  if (ar) {
    ar.open(); $('orderCard').classList.add('hush'); hud(); drawStaff($('staff'), null); $('orderLabel').textContent = '곧 첫 손님이 와요'; $('orderQty').textContent = ''; setKeysEnabled(false); fitStage();
    view.calm = ar.calm; view.party = false; view.sync(round, ui().icon); view.place([...$('griddle').children], $('plate'));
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

/** 무대 위 순위판·시간 */
function hud() {
  const r = round, secs = Math.ceil(r.remainingMs / 1000), need = r.cfg.stars; view.calm = ar.calm;
  ar.goal(`${ui().title.replace(/^\S+ /, '')} ${r.level}단계`); ar.time(`${secs}초`, secs <= 10); ar.rest(`${ui().item} ${r.sold}개 팔았어요`);
  ar.rows(need.map((n, i) => ['★'.repeat(i + 1), `${n}개`, r.sold >= n]));
  const got = need.filter((n) => r.sold >= n).length; if (got > reached) { reached = got; ar.shout(`별 ${got}개!`); ar.flash('#FFD23D'); }
}
/** 답을 맞혔을 때와 틀렸을 때의 무대 효과 */
function cheer(slot, color) { combo++; if (!view) return; view.hit(slot, color, combo); if (combo >= 3 && combo % 3 === 0 && round.sold < round.cfg.stars[2]) { ar.shout(`${combo}번 연속!`, '#8CFFB0'); ar.flash(color); } }
function oops() { combo = 0; }

let keysFor = '';
function buildKeys() {
  const k = $('keys');
  if (shop !== 'hotteok') { quizKeys(); return; }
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
    $('orderCard').classList.add('no');
    setTimeout(() => { btn.classList.remove('bad'); $('orderCard').classList.remove('no'); }, 400);
    toast('다시 볼까요? 줄과 칸을 세어 봐요 🙂', 'warn');
  } else if (r.reason === 'full') {
    sfx.full();
    toast(ui().full, 'warn');
  } else if (r.reason === 'no-question') {
    toast(ui().done, '');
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
    toast(ui().discard, 'warn');
  } else if (r.action === 'too-early') {
    toast(ui().early, '');
  }
  render();
}

function loop(t) {
  const dt = Math.min(200, t - lastT);
  lastT = t;
  if (!round) return;
  movePour();
  round.hold = !!pour;
  const events = round.tick(dt);
  for (const e of events) {
    if (e.type === 'golden') sfx.golden();
    if (e.type === 'burnt') { sfx.burnt(); toast(ui().late, 'warn'); }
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

  if (view) { hud(); view.sync(r, ui().icon); view.place([...$('griddle').children], $('plate')); }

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
    d.querySelector('.bubble').textContent = `${ui().icon}${c.answered}/${c.qty}`;
  });

  // 주문 카드
  const note = r.question;
  const key = `${oc?.id}:${oc?.answered}:${note}`;
  if (key !== lastQuestionKey) {
    lastQuestionKey = key;
    if (shop !== 'hotteok') newQuiz(note);
    else drawStaff($('staff'), note ? noteById(note).step : null);
    $('orderCard').classList.toggle('waiting', !note);
    if (note) $('orderCard').classList.add('pop');
    setTimeout(() => $('orderCard').classList.remove('pop'), 300);
  }
  const pos = oc ? r.customers.indexOf(oc) + 1 : 0;
  const ask = note ? ui().ask(note) : '';
  $('orderLabel').textContent = note ? (pos === 1 ? ask : `${pos}번째 손님 주문 · ${ask}`) : ui().done;
  $('orderQty').textContent = oc ? `${ui().item} ${oc.qty}개 중 ${oc.answered}개 받음 · 접시 ${r.plate}개` : `접시 ${r.plate}개`;
  $('hintBtn').disabled = !note || listening || !!pour;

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
  if (shop !== 'hotteok') quizListen(n);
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
  endPour();
}

// 가게마다 다른 문제 화면 · 답 단추 · 듣기
function newQuiz(q) { ({ goguma: newRhythmQuestion, eomuk: newPitchQuestion, choco: newLengthQuestion })[shop](q); }
function quizKeys() { ({ goguma: buildGogumaKeys, eomuk: buildPitchKeys, choco: buildLengthKeys })[shop](); }
function quizListen(q, show) { ({ goguma: listen, eomuk: listenPitch, choco: listenLength })[shop](q, show); }

function newRhythmQuestion(q) {
  stopListening();
  const box = $('rhythm');
  box.replaceChildren();
  if (!q) { box.className = 'rhythm idle'; box.innerHTML = `<span class="drum" aria-hidden="true">${ui().icon}</span>`; buildGogumaKeys(); return; }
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

function handleAnswer(r, btn, wrongText, okText = ui().ok()) {
  if (r.ok) {
    sfx.drop();
    cheer(r.slot, ui().color);
    btn.classList.add('good');
    setTimeout(() => btn.classList.remove('good'), 250);
    const s = $('griddle').children[r.slot];
    s.classList.add('pour');
    setTimeout(() => s.classList.remove('pour'), 450);
    toast(okText, 'good');
  } else if (r.reason === 'wrong') {
    sfx.wrong();
    oops();
    btn.classList.add('bad');
    $('orderCard').classList.add('no');
    setTimeout(() => { btn.classList.remove('bad'); $('orderCard').classList.remove('no'); }, 400);
    toast(wrongText, 'warn');
  } else if (r.reason === 'full') {
    sfx.full();
    toast(ui().full, 'warn');
  }
  render();
}

// ---------- 답 단추 하나 만들기 ----------
function answerKey(cls, html, label, onPress) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = `key ${cls}`; b.innerHTML = html; b.setAttribute('aria-label', label);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!b.disabled) onPress(b); });
  b.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); onPress(b); } });
  $('keys').append(b);
  return b;
}
/** 단추 줄을 바꿔야 할 때만 새로 만들어요 */
function freshKeys(want, cls) {
  if (keysFor === want) return false;
  keysFor = want; $('keys').replaceChildren(); $('keys').className = `keys ${cls}`; return true;
}
/** 듣는 동안은 답 단추를 쉬게 해요 */
function beginListen() { stopListening(); listening = true; setKeysEnabled(false); $('hintBtn').disabled = true; }
function endListen(ms, after) { listenTimers.push(setTimeout(() => { listening = false; setKeysEnabled(true); $('hintBtn').disabled = false; after?.(); }, ms)); }
const later = (ms, fn) => listenTimers.push(setTimeout(fn, ms));

// ---------- 어묵 꼬치: 높은 소리 · 낮은 소리 · 소리의 모양 ----------
const SHAPE_PATH = { up: 'M8 40 L40 24 L72 8', down: 'M8 8 L40 24 L72 40', hill: 'M8 40 L40 8 L72 40', valley: 'M8 8 L40 40 L72 8' };
const shapeSvg = (id) => `<svg viewBox="0 0 80 48" aria-hidden="true"><path d="${SHAPE_PATH[id]}"/>${SHAPE_PATH[id].match(/\d+ \d+/g).map((p) => { const [x, y] = p.split(' '); return `<circle cx="${x}" cy="${y}" r="7"/>`; }).join('')}</svg>`;
function newPitchQuestion(q) {
  stopListening();
  const box = $('rhythm');
  box.replaceChildren();
  if (!q) { box.className = 'rhythm idle'; box.innerHTML = `<span class="drum" aria-hidden="true">${ui().icon}</span>`; buildPitchKeys(); return; }
  box.className = 'rhythm tones';
  parsePitch(q).notes.forEach((id, i) => {
    const d = document.createElement('span');
    d.className = 'tone'; d.style.setProperty('--h', noteById(id).step / 7); d.innerHTML = `<i></i><b>${i + 1}</b>`;
    box.append(d);
  });
  buildPitchKeys();
  later(450, () => listenPitch(q));
}
// show: 소리 높이를 눈으로도 보여요(1~2단계, 틀린 뒤, 소리를 껐을 때)
function listenPitch(q, show = false) {
  if (!round || round.over) return;
  beginListen();
  const box = $('rhythm'), cells = [...box.children], { notes } = parsePitch(q), gap = round.cfg.gapMs, see = show || round.cfg.show || isMuted();
  box.classList.toggle('see', see); cells.forEach((c) => c.classList.remove('on', 'heard'));
  notes.forEach((id, i) => later(i * gap, () => { playNote(noteById(id).freq); cells.forEach((c, k) => c.classList.toggle('on', k === i)); cells[i].classList.add('heard'); }));
  endListen(notes.length * gap, () => cells.forEach((c) => c.classList.remove('on')));
}
function buildPitchKeys() {
  const q = round?.question, p = q && parsePitch(q), shape = p?.kind === 's';
  if (!freshKeys(!q ? 'eo:none' : shape ? 'eo:shape' : `eo:${p.notes.length}`, `eomuk${shape ? ' shapes' : ''}`) || !q) return;
  if (shape) for (const s of SHAPES) answerKey('shape', `${shapeSvg(s.id)}<span>${s.name}</span>`, s.name, (b) => onPitch(s.id, b));
  else p.notes.forEach((_, i) => answerKey('num', i + 1, `${i + 1}번째 소리`, (b) => onPitch(i + 1, b)));
}
function onPitch(v, btn) {
  if (!round || round.over || listening) return;
  const q = round.question; if (!q) return;
  const r = round.answer(v);
  handleAnswer(r, btn, '다시 들어 볼까요? 이번엔 높이도 보여 줄게요 👀', ui().ok(q));
  if (r.reason === 'wrong') later(900, () => listenPitch(q, true));
}

// ---------- 핫초코: 컵 고르기 · 꾹 눌러 따르기 ----------
const CUP_CLASS = { 0.5: 'xs', 1: 's', 2: 'm', 3: 'l', 4: 'xl' };
const POUR_MAX = 5; // 이만큼(박) 넘게 누르면 넘쳐요
let pour = null; // 꾹 누르는 중 { t0, btn, q, stop, beat }
function newLengthQuestion(q) {
  stopListening();
  const box = $('rhythm');
  box.replaceChildren();
  if (!q) { box.className = 'rhythm idle'; box.innerHTML = `<span class="drum" aria-hidden="true">${ui().icon}</span>`; buildLengthKeys(); return; }
  const { kind, notes, beats } = parseLength(q), row = document.createElement('span'), dots = document.createElement('span');
  box.className = `rhythm length ${kind === 'p' ? 'pouring' : ''}`;
  row.className = 'lens'; row.setAttribute('role', 'img'); row.setAttribute('aria-label', notes.map((n) => LENGTHS[n].name).join(' 더하기 '));
  notes.forEach((n, i) => { if (i) { const plus = document.createElement('em'); plus.textContent = '+'; row.append(plus); } row.append(noteIcon(n)); });
  dots.className = 'beats'; box.append(row, dots);
  if (kind === 'p') { // 박 금이 그려진 컵: 5단계까지는 어디까지 따를지 보여요
    const cup = document.createElement('span');
    cup.className = 'jug'; cup.innerHTML = `<i></i>${[1, 2, 3, 4].map((n) => `<u class="b${n}${round.level <= 5 && n === beats ? ' goal' : ''}">${n}</u>`).join('')}`;
    box.append(cup);
  }
  buildLengthKeys();
  if (round.cfg.auto || isMuted()) later(450, () => listenLength(q)); else setKeysEnabled(true);
}
function listenLength(q, show = false) {
  if (!round || round.over) return;
  beginListen();
  const box = $('rhythm'), icons = [...box.querySelectorAll('.len')], dots = box.querySelector('.beats'), beat = round.cfg.beatMs, see = show || round.cfg.show || isMuted();
  dots.textContent = '';
  let at = 0;
  parseLength(q).notes.forEach((n, i) => {
    const len = LENGTHS[n].beats;
    later(at * beat, () => { longNote(noteById('sol').freq, (len * beat) / 1000); icons.forEach((e, k) => e.classList.toggle('on', k === i)); });
    for (let b = 0; b < len; b++) later((at + b) * beat, () => { tick(b === 0); if (see) dots.textContent += len === 0.5 ? '◐' : '●'; });
    at += len;
  });
  endListen(at * beat + 250, () => icons.forEach((e) => e.classList.remove('on')));
}
function buildLengthKeys() {
  const q = round?.question, kind = q ? parseLength(q).kind : 'none';
  if (!freshKeys(`ch:${kind}:${round.cfg.cups}`, `choco ${kind === 'p' ? 'hold' : ''}`) || !q) return;
  if (kind === 'c') { for (const n of round.cfg.cups) answerKey('cup', `${SKIN.size?.(n) ?? `<i class="mug ${CUP_CLASS[n]}"></i>`}<span>${beatText(n)}</span>`, `${beatText(n)} ${SKIN.size ? '크기' : '컵'}`, (b) => onCup(n, b)); return; }
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'key big-pour'; b.innerHTML = SKIN.pour?.[0] ?? '☕ <span>꾹 눌러 따라요</span>'; b.setAttribute('aria-label', SKIN.pour?.[1] ?? '꾹 눌러 핫초코 따르기');
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (b.disabled) return; try { b.setPointerCapture(e.pointerId); } catch { /* 시험용 누르기 */ } startPour(b, e.timeStamp); });
  b.addEventListener('pointerup', (e) => submitPour(e.timeStamp)); b.addEventListener('pointercancel', () => endPour()); b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) startPour(b, e.timeStamp); } });
  b.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); submitPour(e.timeStamp); } });
  b.addEventListener('blur', () => endPour());
  $('keys').append(b);
}
function onCup(n, btn) {
  if (!round || round.over || listening) return;
  const q = round.question; if (!q) return;
  const r = round.answer(n);
  handleAnswer(r, btn, '박을 세어 볼까요? 들으면서 동그라미를 세어 봐요', ui().ok(q));
  if (r.reason === 'wrong') later(900, () => listenLength(q, true));
}
// 누른 때는 손이 닿은 시각(event.timeStamp)으로 재요: 느린 태블릿에서 화면이 늦어도 채점이 틀어지지 않아요
function startPour(btn, at = performance.now()) {
  if (!round || round.over || listening || pour) return;
  const q = round.question; if (!q) return;
  pour = { t0: at, btn, q, stop: holdNote(noteById('sol').freq), beat: 0 };
  btn.classList.add('press'); tick(true);
}
/** 따르는 중: 컵이 차오르고 박마다 똑 소리가 나요 */
function movePour() {
  if (!pour) return;
  const b = (performance.now() - pour.t0) / round.cfg.beatMs, jug = $('rhythm').querySelector('.jug');
  jug?.style.setProperty('--f', Math.min(1.06, b / 4));
  if (Math.floor(b) > pour.beat) { pour.beat = Math.floor(b); tick(); }
  if (b >= POUR_MAX) submitPour();
}
function endPour(at = performance.now()) {
  if (!pour) return null;
  const p = pour, hold = at - p.t0;
  pour = null; p.stop(); p.btn.classList.remove('press');
  $('rhythm').querySelector('.jug')?.style.setProperty('--f', 0);
  return { ...p, hold };
}
function submitPour(at) {
  const p = endPour(at);
  if (!p || !round || round.over || round.question !== p.q) return;
  if (p.hold < 120) { toast('톡 말고, 꾹 누르고 있어요!', ''); return; }
  const why = judgePour(p.q, p.hold, round.cfg).reason, r = round.answer({ hold: p.hold });
  handleAnswer(r, p.btn, why === 'short' ? '조금 모자라요! 조금 더 길게 따라요' : '넘쳤어요! 조금 짧게 따라요', ui().ok(p.q));
  if (r.reason === 'wrong') later(1000, () => listenLength(p.q, true));
}


/** 장사 끝: 별과 색종이를 잠깐 보고 정산으로 */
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
  $('resBurntLabel').textContent = ui().spoiled;
  if (!ar) sfx.end();
  $('resStars').textContent = '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars);
  $('resStars').setAttribute('aria-label', `별 ${s.stars}개`);
  $('resSold').textContent = `${s.sold}개 (손님 ${s.served}명)`;
  $('resCorrect').textContent = `${s.correct}개${s.wrong ? ` · 다시 본 것 ${s.wrong}번` : ''}`;
  $('resBurnt').textContent = `${s.burnt}개`;
  const { what } = ui();
  $('resWeak').textContent = s.weak.length
    ? `자주 틀린 ${what}: ${s.weak.map((w) => `${w.name}(${w.count}번)`).join(', ')} → 다음 판에 더 자주 나와요`
    : `틀린 ${what}${/[리표]$/.test(what) ? '가' : '이'} 없어요! 멋진 사장님이에요 🎉`;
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
