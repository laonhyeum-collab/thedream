// 랜덤뽑기 경주장 — 화면
import { FIELD, MODES, MAX_RUNNERS, parseNames, makeEntrants, createRace, stepRace, standings, winners, commentary, barEnds } from './race.js';

const $ = (s) => document.querySelector(s);
const COLORS = ['#E8543F', '#3B82F6', '#22A06B', '#F59E0B', '#8B5CF6', '#EC4899', '#0EA5E9', '#84CC16', '#F97316', '#14B8A6', '#6366F1', '#D946EF'];
export const colorOf = (id) => COLORS[(id - 1) % COLORS.length];

// ---------- 준비 화면 ----------
let useNames = false;
function setTab(names) {
  useNames = names;
  $('#tabNum').classList.toggle('on', !names); $('#tabName').classList.toggle('on', names);
  $('#tabNum').setAttribute('aria-selected', String(!names)); $('#tabName').setAttribute('aria-selected', String(names));
  $('#numBox').hidden = names; $('#nameBox').hidden = !names;
}
$('#tabNum').onclick = () => setTab(false);
$('#tabName').onclick = () => setTab(true);
const clampCount = (v) => Math.max(2, Math.min(MAX_RUNNERS, Math.floor(Number(v) || 25)));
$('#minus').onclick = () => { $('#count').value = clampCount(Number($('#count').value) - 1); };
$('#plus').onclick = () => { $('#count').value = clampCount(Number($('#count').value) + 1); };
$('#count').onchange = () => { $('#count').value = clampCount($('#count').value); };
$('#names').oninput = () => { const n = parseNames($('#names').value).length; $('#nameCount').textContent = `${n}명${n > 0 && n < 2 ? ' · 2명 이상 넣어 주세요' : ''}`; };

function currentEntrants() {
  if (useNames) { const names = parseNames($('#names').value); if (names.length < 2) return null; return makeEntrants({ names }); }
  return makeEntrants({ count: clampCount($('#count').value) });
}
const modeNow = () => document.querySelector('input[name=mode]:checked').value;
const kNow = (n) => Math.max(1, Math.min(n - 1, Math.floor(Number($('#k').value) || 3)));

let entrants = null;
$('#go').onclick = () => {
  const e = currentEntrants();
  if (!e) { $('#nameCount').textContent = '별명을 2명 이상 넣어 주세요'; $('#names').focus(); return; }
  entrants = e; startRace();
};

// ---------- 경주 ----------
const cv = $('#field'), ctx = cv.getContext('2d');
let race = null, raf = 0, speedUp = 1, lastT = 0, lastMsgT = -9, countdown = 0;
const show = (id) => { for (const s of ['#setup', '#raceView', '#result']) $(s).hidden = s !== id; };

function startRace() {
  const mode = modeNow();
  const seed = (crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now()) || 1;
  race = createRace(entrants, { seed, mode, k: kNow(entrants.length) });
  race.seen = 0; speedUp = 1; lastMsgT = -9;
  $('#goal').textContent = mode === 'top' ? `앞 ${race.k}명 당첨` : MODES[mode];
  $('#caster').textContent = `${entrants.length}명이 출발선에 섰어요!`;
  $('#fast').textContent = '⏩ 빨리 감기';
  show('#raceView');
  countdown = 3.2;
  $('#countdown').hidden = false;
  cancelAnimationFrame(raf); lastT = performance.now(); raf = requestAnimationFrame(loop);
}

function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (countdown > 0) {
    countdown -= dt;
    $('#countdown').textContent = countdown > 0.2 ? String(Math.ceil(countdown - 0.2)) : '출발!';
    if (countdown <= 0) setTimeout(() => { $('#countdown').hidden = true; }, 400);
  } else {
    for (let i = 0; i < speedUp; i++) stepRace(race, dt / 1);
  }
  draw(now / 1000);
  paintBoard();
  speak();
  $('#timer').textContent = `${race.t.toFixed(1)}초`;
  if (race.done) { setTimeout(showResult, 900); draw(now / 1000); return; }
  raf = requestAnimationFrame(loop);
}

function speak() {
  const evs = race.events;
  while (race.seen < evs.length) {
    const ev = evs[race.seen++];
    const p = race.runners.find((q) => q.id === ev.id);
    if (ev.kind === 'finish' || race.t - lastMsgT > 1.4) { $('#caster').textContent = commentary(ev, p.label); lastMsgT = race.t; }
  }
}

let boardKey = '';
function paintBoard() {
  const st = standings(race);
  const key = st.map((p) => p.id + (p.finished ? 'f' : '')).join(',');
  if (key === boardKey) return; boardKey = key;
  const ol = $('#board'); ol.replaceChildren();
  for (const p of st) {
    const li = document.createElement('li'); if (p.finished) li.className = 'fin';
    const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = colorOf(p.id); dot.textContent = p.short;
    const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = p.label + (p.finished ? ' 🏁' : '');
    li.append(dot, nm); ol.append(li);
  }
}

// ---------- 그림 ----------
function draw(t) {
  const { w, h } = FIELD;
  ctx.clearRect(0, 0, w, h);
  // 잔디 줄무늬
  for (let x = 0; x < w; x += 80) { ctx.fillStyle = (x / 80) % 2 ? '#9BD36B' : '#8BC85C'; ctx.fillRect(x, 0, 80, h); }
  // 트랙 테두리
  ctx.fillStyle = '#B9B4D6'; ctx.fillRect(0, 0, w, FIELD.top - 6); ctx.fillRect(0, FIELD.bottom + 6, w, h - FIELD.bottom - 6);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, FIELD.top - 6, w, 4); ctx.fillRect(0, FIELD.bottom + 2, w, 4);
  // 출발선·결승선
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(FIELD.start + 22, FIELD.top, 6, FIELD.bottom - FIELD.top);
  for (let y = FIELD.top, i = 0; y < FIELD.bottom; y += 20, i++) { ctx.fillStyle = i % 2 ? '#2E2A3B' : '#FFFFFF'; ctx.fillRect(FIELD.finish, y, 14, 20); ctx.fillStyle = i % 2 ? '#FFFFFF' : '#2E2A3B'; ctx.fillRect(FIELD.finish + 14, y, 14, 20); }
  ctx.font = '26px Jua, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#4A4466'; ctx.fillText('출발', FIELD.start, 20); ctx.fillText('결승', FIELD.finish + 14, 20);
  // 웅덩이
  for (const p of race.map.puddles) {
    ctx.fillStyle = '#6FB8E8'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9DD3F5'; ctx.beginPath(); ctx.ellipse(p.x - 14, p.y - 8, p.rx * 0.55, p.ry * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx * (0.5 + ((t * 0.6) % 0.5)), p.ry * (0.5 + ((t * 0.6) % 0.5)), 0, 0, Math.PI * 2); ctx.stroke();
  }
  // 회전 막대
  for (const b of race.map.bars) {
    const [ax, ay, bx, by] = barEnds(b);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(ax + 4, ay + 6); ctx.lineTo(bx + 4, by + 6); ctx.stroke();
    ctx.strokeStyle = '#E8543F'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 14; ctx.setLineDash([16, 16]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#4A4466'; ctx.beginPath(); ctx.arc(b.x, b.y, 12, 0, Math.PI * 2); ctx.fill();
  }
  // 공(아래 있는 공이 앞)
  const rs = [...race.runners].sort((a, b) => a.y - b.y);
  const lead = standings(race)[0];
  for (const p of rs) {
    const r = p.r;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + r * 0.8, r * 0.9, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    const bounce = p.finished ? 0 : Math.abs(Math.sin(t * 10 + p.id)) * 2;
    ctx.fillStyle = colorOf(p.id); ctx.beginPath(); ctx.arc(p.x, p.y - bounce, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(p.x - r * 0.35, p.y - bounce - r * 0.35, r * 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (p.stun > 0) { // 꽥!
      ctx.font = `${Math.round(r * 0.9)}px Jua, system-ui, sans-serif`; ctx.fillText('>_<', p.x, p.y - bounce + 1);
      ctx.font = '20px Jua, system-ui, sans-serif'; ctx.fillStyle = '#2E2A3B'; ctx.fillText('꽥!', p.x + r + 10, p.y - r - 10);
    } else {
      ctx.font = `${Math.round(r * (p.short.length > 1 ? 0.95 : 1.15))}px Jua, system-ui, sans-serif`; ctx.fillText(p.short, p.x, p.y - bounce + 1);
    }
    if (p === lead && !race.done) { ctx.font = '22px system-ui, sans-serif'; ctx.fillText('👑', p.x, p.y - r - 14); }
    if (p.finished && p.place <= 3) { ctx.font = '20px system-ui, sans-serif'; ctx.fillText(['🥇', '🥈', '🥉'][p.place - 1], p.x, p.y - r - 14); }
  }
  // 별명이면 앞 3명 이름표
  if (useNames) {
    ctx.font = '18px Jua, system-ui, sans-serif';
    for (const p of standings(race).slice(0, 3)) {
      const tw = ctx.measureText(p.label).width + 14;
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillRect(p.x - tw / 2, p.y + p.r + 4, tw, 24);
      ctx.fillStyle = '#2E2A3B'; ctx.fillText(p.label, p.x, p.y + p.r + 17);
    }
  }
}

$('#fast').onclick = () => { speedUp = speedUp === 1 ? 3 : 1; $('#fast').textContent = speedUp === 1 ? '⏩ 빨리 감기' : '▶ 보통 빠르기'; };
$('#stop').onclick = () => { cancelAnimationFrame(raf); show('#setup'); };

// ---------- 결과 ----------
let lastWinners = [];
function showResult() {
  if ($('#raceView').hidden) return;
  lastWinners = winners(race);
  const mode = race.mode;
  $('#result-h').textContent = mode === 'order' ? '🔢 순서가 정해졌어요!' : mode === 'last' ? '🐢 꼴등 당첨!' : '🎉 당첨!';
  const ul = $('#winners'); ul.replaceChildren();
  const list = mode === 'order' ? lastWinners.slice(0, 3) : lastWinners;
  list.forEach((p, i) => {
    const li = document.createElement('li'); li.style.animationDelay = `${i * 0.15}s`;
    const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = colorOf(p.id); dot.textContent = p.short;
    li.append(mode === 'order' ? `${i + 1}. ` : '', dot, p.label);
    ul.append(li);
  });
  const full = $('#full'); full.replaceChildren();
  race.order.forEach((id) => { const p = race.runners.find((q) => q.id === id); const li = document.createElement('li'); li.textContent = p.label; full.append(li); });
  $('#fullBox').hidden = race.order.length < 2;
  $('#fullBox').open = mode === 'order';
  $('#againOut').hidden = mode === 'order' || entrants.length - lastWinners.length < 2;
  show('#result');
}
$('#again').onclick = () => startRace();
$('#againOut').onclick = () => {
  const out = new Set(lastWinners.map((p) => p.id));
  entrants = entrants.filter((e) => !out.has(e.id));
  if (entrants.length >= 2) startRace();
};
$('#home').onclick = () => show('#setup');

window.__race = { get race() { return race; } };
