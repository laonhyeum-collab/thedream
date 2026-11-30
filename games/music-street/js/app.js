// 화면: 가게 고르기 → 호떡 가게 한 판 → 하루 정산
import { SHOPS, LEVELS, noteById, HotteokRound, GRIDDLE_SLOTS } from './logic.js';
import { drawStaff } from './staff.js';
import { playNote, sfx, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const screens = ['shops', 'play', 'result'];
const show = (id) => screens.forEach((s) => { $(s).hidden = s !== id; });

// 이번에 화면을 연 동안만 기억해요(저장 안 함)
const session = { best: {}, weak: {}, unlockAll: false };
const unlocked = (lv) => session.unlockAll || lv === 1 || (session.best[lv - 1] || 0) >= 1;

const CUSTOMER_LOOKS = [
  { coat: '#E8543F', hat: '#FFD86B', scarf: '#3CC4B0' },
  { coat: '#4D7CFE', hat: '#FF9DB5', scarf: '#FFD86B' },
  { coat: '#3CA370', hat: '#E8543F', scarf: '#FFF6E6' },
  { coat: '#9B6BE0', hat: '#7FD4FF', scarf: '#E8543F' },
  { coat: '#F29E38', hat: '#1E2350', scarf: '#9BE07A' },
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
    b.innerHTML = `<span class="awning" aria-hidden="true"></span><span class="lamp" aria-hidden="true"></span>
      <span class="shop-icon" aria-hidden="true">${s.icon}</span><b>${s.name}</b><small>${s.skill}</small>
      ${s.open ? '<em>문 열었어요</em>' : `<em class="soon">🔒 ${s.soon}</em>`}`;
    if (s.open) b.addEventListener('click', () => { sfx.unlock(); openLevels(); });
    grid.append(b);
  }
}

function openLevels() {
  $('levelPanel').hidden = false;
  const g = $('levelGrid');
  g.replaceChildren();
  for (const L of LEVELS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lv';
    const ok = unlocked(L.level);
    b.disabled = !ok;
    const best = session.best[L.level] || 0;
    b.innerHTML = `<b>${L.level}</b><span class="lv-stars">${ok ? '★'.repeat(best) + '☆'.repeat(3 - best) : '🔒'}</span>
      <small>${L.pool.map((id) => noteById(id).name.replace('높은 ', '↑')).join('·')}</small>`;
    b.addEventListener('click', () => startRound(L.level));
    g.append(b);
  }
  $('levelHelp').textContent = '별을 1개 이상 받으면 다음 단계가 열려요 · 1단계는 도·레·미만 나와요';
  $('levelPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

$('unlockAll').addEventListener('click', () => { session.unlockAll = true; openLevels(); });
$('muteBtn').addEventListener('click', () => {
  setMuted(!isMuted());
  $('muteBtn').textContent = isMuted() ? '🔇 소리 꺼짐' : '🔊 소리 켜짐';
  $('muteBtn').setAttribute('aria-pressed', String(isMuted()));
});

// ---------- 한 판 ----------
let round = null;
let raf = 0;
let lastT = 0;
let toastTimer = 0;

function toast(text, kind = '') {
  const t = $('toast');
  t.textContent = text;
  t.className = `toast show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast'; }, 1400);
}

function startRound(level) {
  sfx.unlock();
  round = new HotteokRound(level, { weak: session.weak });
  $('lvBadge').textContent = `${level}단계`;
  $('hintBtn').hidden = !round.cfg.hint;
  buildKeys();
  buildGriddle();
  show('play');
  render();
  toast('손님 주문서의 음표를 읽고 계이름을 눌러요!');
  lastT = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
}

function buildKeys() {
  const k = $('keys');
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
    btn.classList.add('good');
    setTimeout(() => btn.classList.remove('good'), 250);
    const s = $('griddle').children[r.slot];
    s.classList.add('pour');
    setTimeout(() => s.classList.remove('pour'), 450);
  } else if (r.reason === 'wrong') {
    sfx.wrong();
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
    toast('탄 호떡은 버리고 다시 구워요', 'warn');
  } else if (r.action === 'too-early') {
    toast('아직 덜 익었어요. 노릇노릇 반짝일 때!', '');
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
  if (round.over) { finish(); return; }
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
    d.querySelector('.bubble').textContent = `🥞${c.answered}/${c.qty}`;
  });

  // 주문 카드
  const note = r.question;
  const key = `${oc?.id}:${oc?.answered}:${note}`;
  if (key !== lastQuestionKey) {
    lastQuestionKey = key;
    drawStaff($('staff'), note ? noteById(note).step : null);
    $('orderCard').classList.toggle('waiting', !note);
    if (note) $('orderCard').classList.add('pop');
    setTimeout(() => $('orderCard').classList.remove('pop'), 300);
  }
  const pos = oc ? r.customers.indexOf(oc) + 1 : 0;
  $('orderLabel').textContent = note ? (pos === 1 ? '이 음은 무엇일까요?' : `${pos}번째 손님 주문 · 이 음은 무엇일까요?`) : '주문을 다 받았어요! 노릇하면 뒤집어서 드려요';
  $('orderQty').textContent = oc ? `호떡 ${oc.qty}개 중 ${oc.answered}개 받음 · 접시 ${r.plate}개` : `접시 ${r.plate}개`;
  $('hintBtn').disabled = !note;

  // 철판
  [...$('griddle').children].forEach((el, i) => {
    const s = r.slots[i];
    const st = s ? s.state : 'empty';
    if (el.dataset.state !== st) {
      el.dataset.state = st;
      el.querySelector('.tag').textContent = { empty: '', cooking: '굽는 중', golden: '다 됐어요!', burnt: '탔어요' }[st];
      el.setAttribute('aria-label', `${i + 1}번 칸 ${el.querySelector('.tag').textContent || '비어 있음'}`);
    }
    if (s && s.state === 'cooking') el.style.setProperty('--p', Math.min(1, s.t / r.cfg.cookMs).toFixed(3));
    else if (s && s.state === 'golden') el.style.setProperty('--g', Math.min(1, s.t / r.cfg.goldenMs).toFixed(3));
  });
}

$('hintBtn').addEventListener('click', () => {
  const n = round?.question;
  if (n) playNote(noteById(n).freq);
});

function finish() {
  cancelAnimationFrame(raf);
  const s = round.summary();
  session.weak = round.weak;
  session.best[s.level] = Math.max(session.best[s.level] || 0, s.stars);
  sfx.end();
  $('resStars').textContent = '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars);
  $('resStars').setAttribute('aria-label', `별 ${s.stars}개`);
  $('resSold').textContent = `${s.sold}개 (손님 ${s.served}명)`;
  $('resCorrect').textContent = `${s.correct}개${s.wrong ? ` · 다시 본 것 ${s.wrong}번` : ''}`;
  $('resBurnt').textContent = `${s.burnt}개`;
  $('resWeak').textContent = s.weak.length
    ? `자주 틀린 음: ${s.weak.map((w) => `${w.name}(${w.count}번)`).join(', ')} → 다음 판에 더 자주 나와요`
    : '틀린 음이 없어요! 멋진 사장님이에요 🎉';
  const t = LEVELS[s.level - 1].stars;
  if (s.stars < 3) $('resWeak').textContent += ` · 별 ${s.stars + 1}개까지 ${t[s.stars] - s.sold}개 더!`;
  const next = s.level + 1;
  $('nextBtn').hidden = next > LEVELS.length;
  $('nextBtn').disabled = !unlocked(next);
  $('nextBtn').textContent = unlocked(next) ? `⏭ ${next}단계` : '⏭ 별 1개 받으면 열려요';
  show('result');
}

$('againBtn').addEventListener('click', () => startRound(round.level));
$('nextBtn').addEventListener('click', () => startRound(round.level + 1));
$('toShops').addEventListener('click', () => { show('shops'); openLevels(); });
$('quitBtn').addEventListener('click', () => {
  cancelAnimationFrame(raf);
  round = null;
  show('shops');
  openLevels();
});

renderShops();
show('shops');
