// 엔트리 게임 놀이마당 — 학생 화면
import { loadConfig, openStore, MAX_BOOTHS } from './store.js';
import { makeNick, cleanMe, drawAnimal, COLORS } from './animals.js';
import { W, H, SPAWN, BOOTHS, step, nearDoor, boothAt, boothCounts } from './world.js';
import { boothSprite, emptyLotSprite } from '../../../myappmaker/world/pixelart.js';
import * as player from './player.js';
import { entryLinkToEmbed } from './ent.js';
import { exampleList, exampleBytes } from './examples.js';

const $ = (s) => document.querySelector(s);
const cfg = loadConfig();
const store = openStore(cfg);

// ---------- 나: 자동 별명(이름·로그인 없음) ----------
const ME_KEY = 'entry-playground.me';
let me = null;
try { me = cleanMe(JSON.parse(localStorage.getItem(ME_KEY) || 'null')); } catch { /* 처음 */ }
if (!me) { me = makeNick(); try { localStorage.setItem(ME_KEY, JSON.stringify(me)); } catch { /* 괜찮아요 */ } }
const SID = (() => { try { let v = sessionStorage.getItem('entry-playground.sid'); if (!v) { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); sessionStorage.setItem('entry-playground.sid', v); } return v; } catch { return Math.random().toString(36).slice(2, 14); } })();
$('#meNick').textContent = me.nick;
{ const c = $('#meFace').getContext('2d'); c.imageSmoothingEnabled = false; drawAnimal(c, me.animal, me.color, 24, 46, 3.5); }

// ---------- 상태 ----------
const state = { works: [], top: [], byNo: new Map(), others: new Map(), myBooth: 0, room: null };
let pos = { ...SPAWN }, target = null, pendingBooth = 0, walkT = 0;
const keys = new Set();
const LIKED_KEY = 'entry-playground.liked';
const liked = new Set((() => { try { return JSON.parse(localStorage.getItem(LIKED_KEY) || '[]'); } catch { return []; } })());

function notice(text) { const n = $('#notice'); n.textContent = text || ''; n.hidden = !text; }
if (store.mode === 'local') notice('이 기기 미리 보기예요. 선생님 화면에서 이 기기에 올린 작품만 보이고, 친구 표시는 우리 반 저장소를 연결하면 켜져요.');

// ---------- 그림 ----------
const map = $('#map');
const ctx = map.getContext('2d');
ctx.imageSmoothingEnabled = false;
const ground = (() => {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#DDF3C6'; g.fillRect(0, 0, W, H);
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? '#CBEAB0' : '#E9F9DA'; g.fillRect(Math.floor(rnd() * W / 4) * 4, Math.floor(rnd() * H / 4) * 4, 4, 4); }
  g.fillStyle = '#F6E7C8';
  for (const b of BOOTHS.filter((k) => k.n % 4 === 1)) g.fillRect(40, b.door.y - 16, W - 80, 32);           // 문 앞 길
  for (const x of [420, 800, 1180]) g.fillRect(x - 22, 60, 44, H - 90);                                      // 세로 길
  g.fillRect(40, 520, W - 80, 70);                                                                           // 가운데 큰길
  g.fillStyle = '#FCEFD6'; g.beginPath(); g.arc(800, 555, 78, 0, Math.PI * 2); g.fill();                     // 광장
  g.fillStyle = '#EBD3A6';
  for (let x = 40; x < W - 40; x += 24) { g.fillRect(x, 520, 12, 4); g.fillRect(x + 12, 586, 12, 4); }
  // 꽃
  for (let i = 0; i < 70; i++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H); g.fillStyle = ['#FF9CB0', '#FFD84D', '#FFFFFF', '#B59CFF'][i % 4]; g.fillRect(x, y, 6, 6); g.fillStyle = '#7CC242'; g.fillRect(x + 2, y + 6, 2, 6); }
  return c;
})();
const boothArt = new Map();
const lotArt = emptyLotSprite();
function artFor(n) { if (!boothArt.has(n)) boothArt.set(n, boothSprite(null, null, n)); return boothArt.get(n); }

function label(text, x, y, { size = 20, color = '#2E2A3B', bg = 'rgba(255,255,255,.92)', maxW = 210 } = {}) {
  ctx.font = `${size}px Jua, system-ui, sans-serif`;
  let t = String(text);
  while (ctx.measureText(t).width > maxW && t.length > 2) t = t.slice(0, -2) + '…';
  const w = ctx.measureText(t).width + 16, h = size + 10;
  ctx.fillStyle = bg; roundRect(x - w / 2, y - h / 2, w, h, 9); ctx.fill();
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y + 1);
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

function draw() {
  ctx.drawImage(ground, 0, 0);
  ctx.font = '30px Jua, system-ui, sans-serif'; ctx.fillStyle = '#F08A24'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('놀이마당', 800, 555);
  const counts = boothCounts([...state.others.values()], state.myBooth);
  const near = nearDoor(pos);
  for (const b of BOOTHS) {
    const w = state.byNo.get(b.n);
    if (w) {
      const art = artFor(b.n);
      const ax = b.x - (art.width * 3) / 2, ay = b.bottom - art.height * 3 + 6;
      ctx.drawImage(art, ax, ay, art.width * 3, art.height * 3);
      if (art.emblem) { ctx.font = '22px Jua, system-ui, sans-serif'; ctx.fillStyle = '#2E2A3B'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(b.n), ax + art.emblem.x * 3, ay + art.emblem.y * 3 + 1); }
      label(`${b.n}  ${w.title}`, b.x, b.door.y + 26, { size: 19, bg: near && near.n === b.n ? '#FFE3BF' : 'rgba(255,255,255,.94)' });
    } else {
      ctx.drawImage(lotArt, b.x - (lotArt.width * 3) / 2, b.bottom - lotArt.height * 3, lotArt.width * 3, lotArt.height * 3);
      label(`${b.n}  곧 열려요`, b.x, b.door.y + 26, { size: 16, color: '#8A8496', bg: 'rgba(255,255,255,.7)' });
    }
    if (counts[b.n]) label(`🟢 ${counts[b.n]}명 노는 중`, b.x, b.bottom - 128, { size: 16, color: '#1E7A4C', bg: '#E8F8EE' });
  }
  // 사람(동물)들: 아래쪽에 있는 친구가 앞에
  const people = [...state.others.values()].filter((o) => !o.booth).map((o) => ({ ...o, mine: false }));
  if (!state.myBooth) people.push({ x: pos.x, y: pos.y, animal: me.animal, color: me.color, nick: me.nick, mine: true, moving: !!(target || keys.size) });
  people.sort((a, b) => a.y - b.y);
  for (const p of people) {
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    drawAnimal(ctx, p.animal, p.color, p.x, p.y, 4, p.moving ? (Math.floor(walkT / 0.15) % 2) * 3 : 0);
    label(p.mine ? `나 · ${p.nick}` : p.nick, p.x, p.y - 60, { size: 15, color: p.mine ? '#B8560A' : '#2E2A3B', maxW: 160 });
  }
  const hint = near && state.byNo.get(near.n) ? `${near.n}번 마당 「${state.byNo.get(near.n).title}」 앞이에요 — 누르거나 Enter·스페이스로 들어가요` : DEFAULT_HINT;
  if (hintText !== hint && !state.room) { hintText = hint; $('#hint').textContent = hint; }
}
const DEFAULT_HINT = '마당을 누르면 걸어가서 들어가요 · 화살표 키로도 걸어요';
let hintText = DEFAULT_HINT;

// ---------- 걷기 ----------
let last = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t; walkT += dt;
  if (!state.room) {
    const dir = { x: (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0), y: (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0) };
    if (dir.x || dir.y) { target = null; pendingBooth = 0; }
    const r = step(pos, { target, dir }, dt);
    pos = { x: r.x, y: r.y };
    if (r.arrived || r.stuck) {
      target = null;
      if (pendingBooth) { const n = pendingBooth; pendingBooth = 0; const d = nearDoor(pos); if (d && d.n === n) openRoom(n); }
    }
  }
  for (const o of state.others.values()) { o.x += (o.tx - o.x) * Math.min(1, dt * 6); o.y += (o.ty - o.y) * Math.min(1, dt * 6); }
  draw();
  requestAnimationFrame(frame);
}
function toWorld(ev) { const r = map.getBoundingClientRect(); return { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * H }; }
map.addEventListener('pointerdown', (ev) => {
  if (state.room) return;
  map.focus();
  const p = toWorld(ev);
  const n = boothAt(p.x, p.y) || (nearDoor(p) ? nearDoor(p).n : 0);
  if (n) {
    if (!state.byNo.get(n)) { $('#hint').textContent = `${n}번 마당은 아직 비어 있어요`; return; }
    const b = BOOTHS[n - 1];
    target = { ...b.door }; pendingBooth = n;
  } else { target = p; pendingBooth = 0; }
});
const MOVE_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd']);
window.addEventListener('keydown', (ev) => {
  if (state.room) { if (ev.key === 'Escape') closeRoom(); return; }
  if (ev.target && /INPUT|TEXTAREA|BUTTON|A/.test(ev.target.tagName)) return;
  const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
  if (MOVE_KEYS.has(k)) { keys.add(k); ev.preventDefault(); }
  if (ev.key === 'Enter' || ev.key === ' ') { const d = nearDoor(pos); if (d && state.byNo.get(d.n)) { ev.preventDefault(); openRoom(d.n); } }
});
window.addEventListener('keyup', (ev) => { keys.delete(ev.key.length === 1 ? ev.key.toLowerCase() : ev.key); });
window.addEventListener('blur', () => keys.clear());

// ---------- 작품 목록 ----------
async function loadWorks() {
  try {
    const r = await store.works();
    let examples = false;
    if (!r.works.length) { try { r.works = await exampleList(); r.top = []; examples = r.works.length > 0; } catch { /* 예시 없음 */ } }
    state.works = r.works; state.top = r.top;
    state.byNo = new Map(r.works.filter((w) => w.no >= 1 && w.no <= MAX_BOOTHS).map((w) => [w.no, w]));
    paintSide();
    if (examples) notice('아직 걸린 작품이 없어서 예시 작품을 보여 줘요. 선생님이 작품을 올리면 우리 반 작품으로 바뀌어요.');
    else if (!r.works.length) notice(store.mode === 'local' ? '이 기기에 올린 작품이 없어요. 선생님 화면(teacher.html)에서 .ent 파일을 올려 주세요.' : '아직 걸린 작품이 없어요. 선생님이 작품을 올리면 마당이 열려요.');
    else if (store.mode === 'server') notice('');
  } catch (e) { notice('작품 목록을 불러오지 못했어요: ' + e.message); }
}
function face(animal, color, size = 24) {
  const c = document.createElement('canvas'); c.width = 48; c.height = 48;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; drawAnimal(g, animal, color, 24, 46, 3.5);
  c.style.width = c.style.height = size + 'px'; c.setAttribute('aria-hidden', 'true');
  return c;
}
function paintSide() {
  const others = [...state.others.values()];
  const n = others.length + 1;
  $('#online').textContent = `🟢 지금 ${n}명 함께`;
  $('#friendCount').textContent = String(n);
  const ul = $('#friends'); ul.replaceChildren();
  const rows = [{ nick: `나 · ${me.nick}`, animal: me.animal, color: me.color, booth: state.myBooth }, ...others.sort((a, b) => a.nick.localeCompare(b.nick, 'ko'))];
  for (const o of rows) {
    const li = document.createElement('li');
    const where = document.createElement('span'); where.className = 'where';
    where.textContent = o.booth ? `${o.booth}번 마당` : '길에서';
    const nm = document.createElement('span'); nm.textContent = o.nick || '친구';
    li.append(face(o.animal, o.color), nm, where);
    ul.append(li);
  }
  const top = $('#top'); top.replaceChildren();
  if (!state.top.length) { const li = document.createElement('li'); li.className = 'muted'; li.textContent = '아직 👍가 없어요'; top.append(li); }
  for (const t of state.top) {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.textContent = `${t.no}번 ${t.title}`;
    b.onclick = () => goBooth(t.no);
    li.append(b, document.createTextNode(` 👍 ${t.today}`));
    top.append(li);
  }
  const q = $('#quick'); q.replaceChildren();
  for (let i = 1; i <= MAX_BOOTHS; i++) {
    const w = state.byNo.get(i);
    const b = document.createElement('button'); b.type = 'button'; b.textContent = String(i);
    b.title = w ? w.title : '비어 있어요'; b.setAttribute('aria-label', w ? `${i}번 마당 ${w.title}` : `${i}번 마당 비어 있음`);
    b.disabled = !w; if (w) b.className = 'has';
    b.onclick = () => goBooth(i);
    q.append(b);
  }
}
function goBooth(n) { const b = BOOTHS[n - 1]; pos = { ...b.door }; target = null; pendingBooth = 0; openRoom(n); }

// ---------- 마당 안 ----------
const room = $('#room'), stageBox = $('#stage'), msg = $('#stageMsg');
function setMsg(t) { msg.textContent = t || ''; msg.hidden = !t; }
let openSeq = 0;
async function openRoom(n) {
  const w = state.byNo.get(n);
  if (!w) return;
  const seq = ++openSeq;
  state.room = w; state.myBooth = n; keys.clear(); target = null;
  $('#roomNo').textContent = String(n); $('#roomTitle').textContent = w.title;
  paintRoomCount();
  const likeBtn = $('#btnLike'); likeBtn.classList.toggle('done', liked.has(w.id)); likeBtn.textContent = liked.has(w.id) ? '👍 눌렀어요' : '👍 재미있어요';
  $('#btnOpen').hidden = true; $('#btnStart').disabled = true; $('#btnStop').disabled = true;
  stageBox.querySelectorAll('iframe').forEach((f) => f.remove());
  room.hidden = false;
  setMsg('작품을 불러오는 중…');
  syncPresence();
  $('#btnExit').focus();
  try {
    const got = w.example ? { kind: 'file', bytes: await exampleBytes(w.file) } : await store.work(w.id);
    if (seq !== openSeq) return;
    if (got.kind === 'link') {
      const l = entryLinkToEmbed(got.link);
      if (l && l.open) { const a = $('#btnOpen'); a.href = l.open; a.hidden = false; }
      if (l && l.embed) {
        const f = document.createElement('iframe'); f.src = l.embed; f.title = w.title; f.allow = 'autoplay; fullscreen'; f.setAttribute('allowfullscreen', '');
        stageBox.append(f); setMsg('');
      } else setMsg('이 작품은 엔트리 사이트에서 열려요.\n「새 탭으로 열기」를 눌러 주세요.');
      return;
    }
    setMsg('엔트리 엔진을 준비하는 중…\n(처음 한 번만 조금 걸려요)');
    const info = await player.play(stageBox, got.bytes, (i, n2) => { if (seq === openSeq) setMsg(`엔트리 엔진을 준비하는 중… ${Math.round((i / n2) * 100)}%\n(처음 한 번만 조금 걸려요)`); });
    if (seq !== openSeq) { player.stop(); return; }
    setMsg('');
    $('#btnStart').disabled = false; $('#btnStop').disabled = false;
    if (info.missing) notice(`이 작품의 그림·소리 ${info.missing}개를 찾지 못했어요. 선생님께 알려 주세요.`);
    if (info.risky.length) notice(`이 작품에는 ${info.risky.join('·')}이 있어 일부가 안 움직일 수 있어요.`);
    $('#btnStart').focus();
  } catch (e) {
    if (seq === openSeq) setMsg('작품을 열지 못했어요.\n' + e.message);
  }
}
function paintRoomCount() {
  if (!state.room) return;
  const c = boothCounts([...state.others.values()], state.myBooth)[state.myBooth] || 1;
  $('#roomCount').textContent = `🟢 ${c}명 노는 중`;
}
function closeRoom() {
  openSeq++;
  player.stop();
  stageBox.querySelectorAll('iframe').forEach((f) => f.remove());
  room.hidden = true; state.room = null; state.myBooth = 0;
  const d = nearDoor(pos); if (d) pos = { x: d.door.x, y: d.door.y + 26 };
  syncPresence(); paintSide(); map.focus();
}
$('#btnExit').onclick = closeRoom;
$('#btnStart').onclick = () => { player.start(); const c = stageBox.querySelector('canvas'); if (c) { c.tabIndex = 0; c.focus(); } };
$('#btnStop').onclick = () => player.stop();
$('#btnLike').onclick = async () => {
  const w = state.room; if (!w) return;
  if (liked.has(w.id)) return;
  liked.add(w.id); try { localStorage.setItem(LIKED_KEY, JSON.stringify([...liked])); } catch { /* 괜찮아요 */ }
  $('#btnLike').classList.add('done'); $('#btnLike').textContent = '👍 눌렀어요';
  if (w.example) return;
  try { const r = await store.like(w.id, SID); if (r.top) { state.top = r.top; } else await loadWorks(); paintSide(); } catch (e) { notice('👍를 보내지 못했어요: ' + e.message); }
};

// ---------- 함께 보기 ----------
let busy = false, fails = 0;
async function syncPresence() {
  if (busy || document.hidden || store.mode !== 'server') { paintSide(); return; }
  busy = true;
  try {
    const r = await store.presence({ sid: SID, nick: me.nick, animal: me.animal, color: me.color, x: Math.round(pos.x), y: Math.round(pos.y), booth: state.myBooth });
    fails = 0;
    const seen = new Set();
    for (const o of r.others || []) {
      seen.add(o.sid);
      const cur = state.others.get(o.sid);
      const animal = o.animal, color = COLORS[o.color] ? o.color : 'orange';
      if (cur) Object.assign(cur, { nick: o.nick, animal, color, tx: o.x, ty: o.y, booth: o.booth || 0 });
      else state.others.set(o.sid, { sid: o.sid, nick: o.nick, animal, color, x: o.x, y: o.y, tx: o.x, ty: o.y, booth: o.booth || 0 });
    }
    for (const k of [...state.others.keys()]) if (!seen.has(k)) state.others.delete(k);
  } catch (e) {
    fails++;
    if (fails === 3) notice('친구 표시가 잠시 안 돼요: ' + e.message);
  } finally { busy = false; paintSide(); paintRoomCount(); }
}
setInterval(syncPresence, 3000);
setInterval(() => { if (!document.hidden) loadWorks(); }, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncPresence(); });
window.addEventListener('pagehide', () => store.leave(SID));

// 시험용 손잡이
window.__pg = { state, me, get pos() { return pos; }, openRoom, closeRoom, player };

await loadWorks();
syncPresence();
requestAnimationFrame(frame);
