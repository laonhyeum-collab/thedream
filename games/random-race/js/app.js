// 랜덤뽑기 경주장 — 화면
import { FIELD, MAX_RUNNERS, parseNames, parsePicks, goalText, makeEntrants, createRace, stepRace, standings, winners, commentary, barEnds } from './race.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { createDrop, MAPS } from './drop.js';
import { PARTY, createParty, stepParty, partyStandings } from './party.js';
import { capsuleUrl } from './chars.js';
import { DropShow } from './drop-ui.js';
import { TRACK, LAP, ITEM_BOXES, PUDDLES, trackPoint, createKart, stepKart, kartStandings, lapOf } from './kart.js';

const ENGINES = {
  field: { create: createRace, step: stepRace, standings, name: '🏃 운동장' },
  kart: { create: createKart, step: stepKart, standings: kartStandings, name: '🏎️ 카트 레이스' },
};
let mapKind = 'neon';
const $ = (s) => document.querySelector(s);
// 게임을 누르면 그 게임의 설정 화면으로
document.querySelectorAll('.map').forEach((b) => b.addEventListener('click', () => {
  mapKind = b.dataset.map; $('#mapPic').src = b.querySelector('img').src; $('#mapName').textContent = b.textContent.trim(); $('#mapGroup').textContent = b.dataset.group; $('#mapNote').textContent = b.dataset.note;
  for (const s of ['#lenBox', '#skillBox']) $(s).hidden = !MAPS[mapKind];   // 코스 길이·스킬은 데굴데굴 레이스에서만
  $('#prizeBox').hidden = mapKind !== 'ladder'; $('.steps [data-to=how]').textContent = mapKind === 'ladder' ? '아래 칸' : '뽑는 방법'; setPrize(byPrize); paintPrizes();
  step('who'); show('#setup'); scrollTo(0, 0); $('#mapName').focus({ preventScroll: true });
}));
// 작은 화면에서는 설정을 세 쪽으로 나눠 보여 줘요(내리지 않아도 되게)
const step = (to) => { $('#setup').dataset.step = to; document.querySelectorAll('.steps button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.to === to))); };
document.querySelectorAll('.steps button').forEach((b) => { b.onclick = () => step(b.dataset.to); });
const toPick = () => { show('#pick'); $(`.map[data-map=${mapKind}]`).focus(); };
const COLORS = ['#E0573F', '#F2B33D', '#3E9B5F', '#F08AA0', '#1F9C94', '#A5683A', '#A8C93A', '#F0813A', '#8E2F3C', '#5F7F2E', '#E8CF9A', '#D9487D'];
export const colorOf = (id) => COLORS[(id - 1) % COLORS.length];

// ---------- 준비 화면 ----------
let useNames = false;
function setTab(names) {
  useNames = names;
  $('#tabNum').classList.toggle('on', !names); $('#tabName').classList.toggle('on', names);
  $('#tabNum').setAttribute('aria-selected', String(!names)); $('#tabName').setAttribute('aria-selected', String(names));
  $('#numBox').hidden = names; $('#nameBox').hidden = !names; paintPrizes();
}
$('#tabNum').onclick = () => setTab(false);
$('#tabName').onclick = () => { setTab(true); $('#tabOnline')?.classList.remove('on'); $('#onlineNote').hidden = true; };
// 👥 배움섬 안에서 열면: 지금 섬에 들어와 있는 우리 반 친구 별명을 불러와 별명 칸에 넣어요(빼고 싶은 줄은 지우면 돼요)
const inIsland = !!$('#tabOnline') && window.parent && window.parent !== window;
if (inIsland) {
  $('#tabOnline').hidden = false;
  $('#tabOnline').onclick = () => { window.parent.postMessage({ type: 'island-online' }, location.origin); };
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'island-online-list') return;
    const names = [...new Set((e.data.names || []).map((n) => String(n).trim()).filter(Boolean))].slice(0, MAX_RUNNERS);
    setTab(true); $('#tabOnline').classList.add('on'); $('#tabName').classList.remove('on');
    $('#names').value = names.join('\n'); $('#names').oninput();
    const note = $('#onlineNote'); note.hidden = false;
    note.textContent = names.length >= 2 ? `지금 섬에 들어와 있는 친구 ${names.length}명을 넣었어요. 빼고 싶은 친구는 그 줄을 지워요.` : '지금 섬에 들어와 있는 친구가 2명보다 적어요. 친구들이 들어온 뒤 다시 눌러요.';
  });
}
// ---------- 사다리 아래 칸 ----------
let byPrize = true; const prizes = Array(MAX_RUNNERS).fill('');
function setPrize(on) {
  byPrize = on; const here = mapKind === 'ladder'; $('#tabPrize').classList.toggle('on', on); $('#tabPlace').classList.toggle('on', !on); $('#tabPrize').setAttribute('aria-selected', String(on)); $('#tabPlace').setAttribute('aria-selected', String(!on)); $('#prizeEdit').hidden = !on; $('#modeBox').hidden = here && on;
}
$('#tabPrize').onclick = () => setPrize(true); $('#tabPlace').onclick = () => setPrize(false);
$('#prizeClear').onclick = () => { prizes.fill(''); paintPrizes(true); $('#prizeList input')?.focus(); };
function paintPrizes(all) {
  if (mapKind !== 'ladder') return; const n = useNames ? Math.max(2, parseNames($('#names').value).length) : clampCount($('#count').value), box = $('#prizeList'); if (!all && box.children.length === n) return;
  box.replaceChildren(...Array.from({ length: n }, (_, i) => { const l = document.createElement('label'), b = document.createElement('b'), f = document.createElement('input'); b.textContent = i + 1; f.type = 'text'; f.maxLength = 12; f.value = prizes[i]; f.placeholder = '꽝'; f.autocomplete = 'off'; f.setAttribute('aria-label', `${i + 1}번째 칸 내용`); f.oninput = () => { prizes[i] = f.value; }; f.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); (box.querySelectorAll('input')[i + 1] || $('#go')).focus(); } }; l.append(b, f); return l; }));
}
const clampCount = (v) => Math.max(2, Math.min(MAX_RUNNERS, Math.floor(Number(v) || 25)));
$('#minus').onclick = () => { $('#count').value = clampCount(Number($('#count').value) - 1); paintPrizes(); };
$('#plus').onclick = () => { $('#count').value = clampCount(Number($('#count').value) + 1); paintPrizes(); };
$('#count').onchange = () => { $('#count').value = clampCount($('#count').value); paintPrizes(); };
$('#names').oninput = () => { const n = parseNames($('#names').value).length; $('#nameCount').textContent = `${n}명${n > 0 && n < 2 ? ' · 2명 이상 넣어 주세요' : ''}`; paintPrizes(); };

function currentEntrants() {
  if (useNames) { const names = parseNames($('#names').value); if (names.length < 2) return null; return makeEntrants({ names }); }
  return makeEntrants({ count: clampCount($('#count').value) });
}
const modeNow = () => document.querySelector('input[name=mode]:checked').value;
const kNow = (n) => Math.max(1, Math.min(n - 1, Math.floor(Number($('#k').value) || 3)));

// 등수를 누르거나 숫자를 고치면 그 방식이 저절로 골라져요
for (const [box, mode] of [['#k', 'top'], ['#picks', 'pick']]) $(box).addEventListener('focus', () => { document.querySelector(`input[name=mode][value=${mode}]`).checked = true; });
function modeProblem(n) {
  if (modeNow() !== 'pick') return '';
  const all = parsePicks($('#picks').value, Infinity);
  if (!all.length) return '당첨 등수를 숫자로 적어 주세요. 예: 3, 7, 15';
  return all.at(-1) > n ? `${n}명이 달리니까 1등부터 ${n}등까지만 고를 수 있어요.` : '';
}
function warnMode(msg) { $('#modeWarn').textContent = msg; $('#modeWarn').hidden = !msg; if (msg) $('#picks').focus(); }
$('#modes').addEventListener('input', () => warnMode(''));

let entrants = null;
$('#go').onclick = () => {
  const e = currentEntrants();
  if (!e) { step('who'); $('#nameCount').textContent = '별명을 2명 이상 넣어 주세요'; $('#names').focus(); return; }
  const bad = mapKind === 'ladder' && byPrize ? '' : modeProblem(e.length); if (bad) step('how'); warnMode(bad); if (bad) return;
  entrants = e; startRace();
};

// ---------- 경주 ----------
const cv = $('#field'), ctx = cv.getContext('2d');
// 3D 화면(안 되는 기기는 아래 평면 그림으로 그대로 달려요)
const solid = !new URLSearchParams(location.search).has('flat') && hasWebGL();
// 밤 무대에서 달린 경주인가(평면 화면만 예전 모습 그대로)
const nightRace = () => !!race && (race.kind === 'drop' || race.kind === 'party' || solid);
let race = null, eng = ENGINES.field, raf = 0, speedUp = 1, lastT = 0, lastMsgT = -9, countdown = 0;
const show = (id) => { document.body.classList.toggle('racing', id === '#raceView'); document.body.classList.toggle('night', id === '#dropView' || (id === '#result' && nightRace())); document.body.classList.toggle('picking', id === '#pick'); document.body.classList.toggle('setting', id === '#setup'); $('#top').hidden = id === '#setup'; for (const s of ['#pick', '#setup', '#raceView', '#dropView', '#result']) $(s).hidden = s !== id; };

function startRace() {
  const mode = modeNow();
  const seed = (crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now()) || 1;
  // 당첨을 빼고 다시 하면 사람이 줄어요: 없는 등수는 저절로 빠져요
  const opts = { seed, mode, k: kNow(entrants.length), picks: parsePicks($('#picks').value, entrants.length) };
  if (MAPS[mapKind]) {
    race = createDrop(entrants, { ...opts, map: mapKind, len: Number(document.querySelector('input[name=len]:checked').value), skills: $('#optSkill').checked });
    show('#dropView'); drop.start(race); return;
  }
  if (PARTY[mapKind]) { const own = mapKind === 'ladder' && byPrize; race = createParty(entrants, { ...opts, game: mapKind, ...(own ? { mode: 'order', prizes } : {}) }); show('#dropView'); drop.start(race, { step: stepParty, standings: partyStandings }); return; }
  eng = ENGINES[mapKind];
  race = eng.create(entrants, opts);
  if (solid) { show('#dropView'); try { drop.start(race, eng); return; } catch (e) { console.warn('입체 화면을 못 켜서 평면으로 달려요', e); drop.end(); } }
  $('.mapname').textContent = eng.name;
  race.seen = 0; speedUp = 1; lastMsgT = -9;
  $('#goal').textContent = goalText(race);
  $('#caster').textContent = mode === 'lucky' ? `행운의 등수는 ${race.targets[0]}등이에요!` : `${entrants.length}명이 출발선에 섰어요!`;
  $('#fast').textContent = '⏩ 빨리 감기';
  show('#raceView');
  countdown = 3.2;
  $('#countdown').hidden = false;
  cancelAnimationFrame(raf); lastT = performance.now(); raf = requestAnimationFrame(loop);
}

function loop(now) {
  const raw = (now - lastT) / 1000, dt = Math.min(0.05, raw); lastT = now;
  if (countdown > 0) {
    countdown -= dt;
    $('#countdown').textContent = countdown > 0.2 ? String(Math.ceil(countdown - 0.2)) : '출발!';
    if (countdown <= 0) setTimeout(() => { $('#countdown').hidden = true; }, 400);
  } else {
    for (let i = 0; i < speedUp && !race.done; i++) eng.step(race, dt);
  }
  draw(now / 1000);
  paintBoard();
  speak();
  $('#timer').textContent = `${race.t.toFixed(1)}초`;
  if (race.done) {
    setTimeout(showResult, 900); return;
  }
  raf = requestAnimationFrame(loop);
}

function speak() {
  const evs = race.events;
  while (race.seen < evs.length) {
    const ev = evs[race.seen++];
    const p = race.runners.find((q) => q.id === ev.id);
    if (ev.target) ev.targetLabel = race.runners.find((q) => q.id === ev.target).label;
    if (ev.kind === 'finish' || race.t - lastMsgT > 1.4) { $('#caster').textContent = commentary(ev, p.label); lastMsgT = race.t; }
  }
}

let boardKey = '';
function paintBoard() {
  const st = eng.standings(race);
  const kart = race.kind === 'kart';
  const key = st.map((p) => p.id + (p.finished ? 'f' : kart ? 'L' + lapOf(p) : '')).join(',');
  if (key === boardKey) return; boardKey = key;
  const ol = $('#board'); ol.replaceChildren();
  for (const p of st) {
    const li = document.createElement('li'); if (p.finished) li.className = 'fin';
    const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = colorOf(p.id); dot.textContent = p.short;
    const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = p.label + (p.finished ? ' 🏁' : kart ? ` · ${lapOf(p)}/${TRACK.laps}바퀴` : '');
    li.append(dot, nm); ol.append(li);
  }
}

// ---------- 그림 ----------
function draw(t) {
  if (race.kind === 'kart') return drawKart(t);
  const { w, h } = FIELD;
  ctx.clearRect(0, 0, w, h);
  // 잔디 줄무늬
  for (let x = 0; x < w; x += 80) { ctx.fillStyle = (x / 80) % 2 ? '#9BD36B' : '#8BC85C'; ctx.fillRect(x, 0, 80, h); }
  // 트랙 테두리
  ctx.fillStyle = '#E5D2B4'; ctx.fillRect(0, 0, w, FIELD.top - 6); ctx.fillRect(0, FIELD.bottom + 6, w, h - FIELD.bottom - 6);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, FIELD.top - 6, w, 4); ctx.fillRect(0, FIELD.bottom + 2, w, 4);
  // 출발선·결승선
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(FIELD.start + 22, FIELD.top, 6, FIELD.bottom - FIELD.top);
  for (let y = FIELD.top, i = 0; y < FIELD.bottom; y += 20, i++) { ctx.fillStyle = i % 2 ? '#3A2A20' : '#FFFFFF'; ctx.fillRect(FIELD.finish, y, 14, 20); ctx.fillStyle = i % 2 ? '#FFFFFF' : '#3A2A20'; ctx.fillRect(FIELD.finish + 14, y, 14, 20); }
  ctx.font = '26px Jua, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#4A3426'; ctx.fillText('출발', FIELD.start, 20); ctx.fillText('결승', FIELD.finish + 14, 20);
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
    ctx.fillStyle = '#4A3426'; ctx.beginPath(); ctx.arc(b.x, b.y, 12, 0, Math.PI * 2); ctx.fill();
  }
  // 공(아래 있는 공이 앞)
  const rs = [...race.runners].sort((a, b) => a.y - b.y);
  const lead = eng.standings(race)[0];
  for (const p of rs) {
    const r = p.r;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + r * 0.8, r * 0.9, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    const bounce = p.finished ? 0 : Math.abs(Math.sin(t * 10 + p.id)) * 2;
    ctx.fillStyle = colorOf(p.id); ctx.beginPath(); ctx.arc(p.x, p.y - bounce, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(p.x - r * 0.35, p.y - bounce - r * 0.35, r * 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (p.stun > 0) { // 꽥!
      ctx.font = `${Math.round(r * 0.9)}px Jua, system-ui, sans-serif`; ctx.fillText('>_<', p.x, p.y - bounce + 1);
      ctx.font = '20px Jua, system-ui, sans-serif'; ctx.fillStyle = '#3A2A20'; ctx.fillText('꽥!', p.x + r + 10, p.y - r - 10);
    } else {
      ctx.font = `${Math.round(r * (p.short.length > 1 ? 0.95 : 1.15))}px Jua, system-ui, sans-serif`; ctx.fillText(p.short, p.x, p.y - bounce + 1);
    }
    if (p === lead && !race.done) { ctx.font = '22px system-ui, sans-serif'; ctx.fillText('👑', p.x, p.y - r - 14); }
    if (p.finished && p.place <= 3) { ctx.font = '20px system-ui, sans-serif'; ctx.fillText(['🥇', '🥈', '🥉'][p.place - 1], p.x, p.y - r - 14); }
  }
  // 별명이면 앞 3명 이름표
  if (useNames) {
    ctx.font = '18px Jua, system-ui, sans-serif';
    for (const p of eng.standings(race).slice(0, 3)) {
      const tw = ctx.measureText(p.label).width + 14;
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillRect(p.x - tw / 2, p.y + p.r + 4, tw, 24);
      ctx.fillStyle = '#3A2A20'; ctx.fillText(p.label, p.x, p.y + p.r + 17);
    }
  }
}

function drawKart(t) {
  const { w, h } = FIELD;
  for (let x = 0; x < w; x += 80) { ctx.fillStyle = (x / 80) % 2 ? '#9BD36B' : '#8BC85C'; ctx.fillRect(x, 0, 80, h); }
  // 트랙(둥근 길)
  const path = () => { ctx.beginPath(); for (let s = 0; s <= LAP; s += 20) { const p = trackPoint(s, 0); s ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.closePath(); };
  ctx.lineJoin = 'round';
  path(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = TRACK.width + 14; ctx.stroke();
  path(); ctx.strokeStyle = '#E8543F'; ctx.lineWidth = TRACK.width + 14; ctx.setLineDash([24, 24]); ctx.stroke(); ctx.setLineDash([]);
  path(); ctx.strokeStyle = '#8B7B70'; ctx.lineWidth = TRACK.width; ctx.stroke();
  path(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.setLineDash([30, 30]); ctx.stroke(); ctx.setLineDash([]);
  // 안쪽 섬
  ctx.fillStyle = '#7DBF52'; ctx.font = '46px Jua, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText('우리 반 카트 레이스', TRACK.cx, TRACK.cy - 10);
  ctx.font = '26px Jua, system-ui, sans-serif'; ctx.fillStyle = '#2C5A14'; ctx.fillText(`${TRACK.laps}바퀴 · ⭐부스터 별 · ❄️눈뭉치 · 💧물웅덩이`, TRACK.cx, TRACK.cy + 40);
  // 결승선
  const f = trackPoint(0, 0);
  for (let i = -5; i < 5; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#3A2A20' : '#FFFFFF'; ctx.fillRect(f.x - 14 + j * 14, f.y + i * 15, 14, 15); }
  // 드리프트 자국
  for (const k of race.skids) { const a = Math.max(0, 1 - (race.t - k.t) / 3); if (!a) continue; ctx.fillStyle = `rgba(60,45,35,${0.35 * a})`; ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.a); ctx.fillRect(-6, -10, 12, 3); ctx.fillRect(-6, 8, 12, 3); ctx.restore(); }
  // 물웅덩이·아이템 상자
  for (const q of PUDDLES) for (let s = 0; s < q.len; s += 22) { const p = trackPoint(q.s + s, q.lane); ctx.fillStyle = 'rgba(111,184,232,.85)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 20, 14, p.ang, 0, Math.PI * 2); ctx.fill(); }
  for (const b of ITEM_BOXES) for (const lane of [-45, 0, 45]) {
    const p = trackPoint(b, lane), bob = Math.sin(t * 4 + lane) * 3;
    ctx.save(); ctx.translate(p.x, p.y + bob); ctx.rotate(t * 1.5);
    ctx.fillStyle = 'rgba(255,216,107,.9)'; ctx.fillRect(-11, -11, 22, 22); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.strokeRect(-11, -11, 22, 22);
    ctx.restore(); ctx.fillStyle = '#7A4A00'; ctx.font = '16px Jua, system-ui, sans-serif'; ctx.fillText('?', p.x, p.y + bob + 1);
  }
  // 카트
  const st = eng.standings(race), lead = st[0];
  for (const p of [...race.runners].sort((a, b) => a.y - b.y)) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang + (p.drift ? 0.25 : 0) + (p.stun > 0 ? p.spin : 0)); ctx.scale(1.3, 1.3);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(-20, -11, 42, 26);
    ctx.fillStyle = '#3A2A20'; ctx.fillRect(-16, -15, 10, 6); ctx.fillRect(8, -15, 10, 6); ctx.fillRect(-16, 9, 10, 6); ctx.fillRect(8, 9, 10, 6);
    ctx.fillStyle = colorOf(p.id); ctx.beginPath(); ctx.moveTo(-20, -11); ctx.lineTo(16, -11); ctx.quadraticCurveTo(26, 0, 16, 11); ctx.lineTo(-20, 11); ctx.closePath(); ctx.fill();
    if (p.boost > 0) { ctx.fillStyle = '#FFD84D'; ctx.beginPath(); ctx.moveTo(-20, -7); ctx.lineTo(-34 - Math.random() * 8, 0); ctx.lineTo(-20, 7); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#FFFFFF'; ctx.font = `${p.short.length > 1 ? 15 : 17}px Jua, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.stun > 0 ? '@_@' : p.short, p.x, p.y + 1);
    if (p === lead && !race.done) { ctx.font = '22px system-ui, sans-serif'; ctx.fillText('👑', p.x, p.y - 26); }
    if (p.finished && p.place <= 3) { ctx.font = '20px system-ui, sans-serif'; ctx.fillText(['🥇', '🥈', '🥉'][p.place - 1], p.x, p.y - 26); }
  }
  if (useNames) {
    ctx.font = '18px Jua, system-ui, sans-serif';
    for (const p of st.slice(0, 3)) { const tw = ctx.measureText(p.label).width + 14; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillRect(p.x - tw / 2, p.y + 18, tw, 24); ctx.fillStyle = '#3A2A20'; ctx.fillText(p.label, p.x, p.y + 31); }
  }
}

$('#fast').onclick = () => { speedUp = speedUp === 1 ? 3 : 1; $('#fast').textContent = speedUp === 1 ? '⏩ 빨리 감기' : '▶ 보통 빠르기'; };
$('#stop').onclick = () => { cancelAnimationFrame(raf); show('#setup'); };

// ---------- 결과 ----------
let lastWinners = [];
function showResult() {
  if ($('#raceView').hidden && $('#dropView').hidden) return;
  lastWinners = winners(race);
  const mode = race.mode;
  $('#result-h').textContent = mode === 'order' ? '🔢 순서가 정해졌어요!' : mode === 'last' ? '🐢 꼴등 당첨!' : mode === 'pick' || mode === 'lucky' ? `🎯 ${goalText(race)}!` : '🎉 당첨!';
  const gifts = race.prizes; $('#gifts').hidden = !gifts; $('#winners').hidden = !!gifts;
  if (gifts) {
    $('#result-h').textContent = '아래 칸 결과'; $('#fullBox').hidden = $('#againOut').hidden = true;
    $('#gifts').replaceChildren(...race.runners.map((p) => { const li = document.createElement('li'), im = new Image(44, 44), nm = document.createElement('span'), b = document.createElement('b'), t = gifts[p.place - 1]; im.src = capsuleUrl(p.id); im.alt = ''; nm.textContent = p.label; b.textContent = t; li.className = t === '꽝' ? 'dud' : ''; li.append(im, nm, b); return li; })); show('#result'); return;
  }
  const ul = $('#winners'); ul.replaceChildren();
  const list = mode === 'order' ? lastWinners.slice(0, 3) : lastWinners;
  list.forEach((p, i) => {
    const li = document.createElement('li'); li.style.animationDelay = `${i * 0.15}s`;
    let dot;
    if (nightRace()) { dot = new Image(72, 72); dot.src = capsuleUrl(p.id); dot.alt = ''; }
    else { dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = colorOf(p.id); dot.textContent = p.short; }
    li.append(mode === 'order' ? `${i + 1}. ` : '', dot, p.label);
    ul.append(li);
  });
  const full = $('#full'); full.replaceChildren();
  race.order.forEach((id, i) => { const p = race.runners.find((q) => q.id === id); const li = document.createElement('li'); li.textContent = p.label; li.value = i + 1; full.append(li); });
  $('#fullBox').hidden = race.order.length < 2;
  $('#fullBox').open = mode === 'order';
  $('#againOut').hidden = mode === 'order' || entrants.length - lastWinners.length < 2;
  show('#result');
}
const drop = new DropShow({ onDone: showResult, onStop: () => show('#setup') });
$('#again').onclick = () => startRace();
$('#againOut').onclick = () => {
  const out = new Set(lastWinners.map((p) => p.id));
  entrants = entrants.filter((e) => !out.has(e.id));
  if (entrants.length >= 2) startRace();
};
$('#home').onclick = $('#back').onclick = toPick;

window.__race = { get race() { return race; } };
