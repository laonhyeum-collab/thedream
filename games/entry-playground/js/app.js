// 우리 반 게임 월드 — 학생 화면 (3D)
import { loadConfig, openStore, withExamples, MAX_BOOTHS } from './store.js';
import { makeNick, cleanMe, COLORS } from './animals.js';
import { SPAWN, PLACES, HALLS, EMOTES, EMOTE_MS, step, nearDoor, placeById, hallById, assignHalls, heading, toNet, fromNet, boothCounts, hallCounts } from './world.js';
import * as player from './player.js';
import { entryLinkToEmbed } from './ent.js';

const $ = (s) => document.querySelector(s);
const cfg = loadConfig();
const store = withExamples(openStore(cfg));
const shirtOf = (c) => (COLORS[c] || COLORS.orange).hex;

// ---------- 나: 자동 별명(이름·로그인 없음) ----------
const ME_KEY = 'entry-playground.me';
let me = null;
try { me = cleanMe(JSON.parse(localStorage.getItem(ME_KEY) || 'null')); } catch { /* 처음 */ }
if (!me) { me = makeNick(); try { localStorage.setItem(ME_KEY, JSON.stringify(me)); } catch { /* 괜찮아요 */ } }
const SID = (() => { try { let v = sessionStorage.getItem('entry-playground.sid'); if (!v) { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); sessionStorage.setItem('entry-playground.sid', v); } return v; } catch { return Math.random().toString(36).slice(2, 14); } })();
$('#meNick').textContent = me.nick; $('#lobbyNick').textContent = me.nick;
$('#meDot').style.background = shirtOf(me.color);

// ---------- 상태 ----------
const state = { works: [], top: [], byNo: new Map(), hallBy: new Map(), others: new Map(), myBooth: 0, room: null, place: null };
const hallOfNo = (n) => hallById(state.hallBy.get(n));
let pos = { ...SPAWN }, target = null, pendingPlace = null, myHeading = Math.PI, myEmo = null;
const keys = new Set();
const LIKED_KEY = 'entry-playground.liked';
const liked = new Set((() => { try { return JSON.parse(localStorage.getItem(LIKED_KEY) || '[]'); } catch { return []; } })());

function notice(text) { const n = $('#notice'); n.textContent = text || ''; n.hidden = !text; }
function hint(text) { $('#hint').textContent = text; }
const DEFAULT_HINT = '길이나 건물을 누르면 걸어가요 · 화살표 키로도 걸어요 · 화면을 옆으로 끌면 둘러봐요';
if (store.mode === 'local') notice('이 기기 미리 보기예요. 선생님 화면에서 이 기기에 올린 작품만 보이고, 친구 표시는 우리 반 저장소를 연결하면 켜져요.');

// ---------- 3D 월드 ----------
const map = $('#map');
let world = null;
async function startWorld() {
  try {
    await Promise.race([document.fonts.load('40px Jua'), new Promise((r) => setTimeout(r, 2500))]);
    const { createWorld } = await import('./scene3d.js');
    world = createWorld(map, { onPick });
    window.addEventListener('resize', () => world.resize());
  } catch (e) {
    console.warn(e);
    $('#nogl').hidden = false; map.hidden = true;
  }
}
function onPick(r) {
  if (state.room || state.place) return;
  map.focus();
  if (r.placeId === 'robot') { hint('🤖 안녕! 게임관 건물을 누르면 그 앞까지 데려다줄게. 모험·퀴즈·코딩·창작 게임관, 작품 전시관, 인기 작품관이 있어!'); return; }
  if (r.placeId) { const p = placeById(r.placeId); if (p) { target = { ...p.door }; pendingPlace = p.id; } return; }
  if (r.ground) { target = r.ground; pendingPlace = null; }
}
function walkTo(p) { target = { x: p.x, z: p.z }; pendingPlace = null; }

// ---------- 걷기 ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  let moving = false;
  if (!state.room && !state.place && lobbyGone) {
    const kx = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
    const kf = (keys.has('ArrowUp') || keys.has('w') ? 1 : 0) - (keys.has('ArrowDown') || keys.has('s') ? 1 : 0);
    let dir = null;
    if (kx || kf) {
      const yaw = world ? world.yaw : 0;
      dir = { x: Math.cos(yaw) * kx - Math.sin(yaw) * kf, z: -Math.sin(yaw) * kx - Math.cos(yaw) * kf };
      target = null; pendingPlace = null;
    }
    const r = step(pos, { target, dir }, dt);
    if (r.moved) { myHeading = heading(r.x - pos.x, r.z - pos.z, myHeading); moving = true; }
    pos = { x: r.x, z: r.z };
    if (r.arrived || r.stuck) {
      target = null;
      if (pendingPlace) { const id = pendingPlace; pendingPlace = null; const d = nearDoor(pos); if (d && d.id === id) openPlace(id); }
    }
  }
  for (const o of state.others.values()) {
    const dx = o.tx - o.x, dz = o.tz - o.z;
    o.moving = Math.hypot(dx, dz) > 0.05; if (o.moving) o.heading = heading(dx, dz, o.heading);
    o.x += dx * Math.min(1, dt * 6); o.z += dz * Math.min(1, dt * 6);
  }
  const near = !state.place && !state.room ? nearDoor(pos) : null;
  const counts = boothCounts([...state.others.values()], state.myBooth);
  const hc = hallCounts(counts, state.hallBy);
  if (world) {
    world.render(now / 1000, {
      me: { x: pos.x, z: pos.z, heading: myHeading, moving, shirt: shirtOf(me.color), nick: me.nick, emo: myEmo && myEmo.until > Date.now() ? myEmo.k : '' },
      others: [...state.others.values()].map((o) => ({ ...o, shirt: shirtOf(o.color), emo: o.emo && o.emo.until > Date.now() ? o.emo.k : '' })),
      counts: hc, highlight: near ? near.id : null,
    });
  }
  // 문 앞 큰 단추
  const enter = $('#enter');
  if (near) {
    const n = hc[near.id] || 0;
    const txt = `🚪 ${near.name} 들어가기${n ? ` · ${n}명 노는 중` : ''}`;
    if (enter.textContent !== txt) enter.textContent = txt;
    enter.dataset.id = near.id; enter.hidden = false;
    if (hintText !== near.id) { hintText = near.id; hint(`${near.name} 앞이에요 — 아래 단추나 Enter·스페이스로 들어가요`); }
  } else {
    if (!enter.hidden) enter.hidden = true;
    if (hintText && hintText !== 'default' && !state.place && !state.room) { hintText = 'default'; hint(DEFAULT_HINT); }
  }
  requestAnimationFrame(frame);
}
let hintText = 'default';
$('#enter').addEventListener('click', () => { const id = $('#enter').dataset.id; if (id) openPlace(id); });
document.querySelectorAll('#emotes button').forEach((btn) => btn.addEventListener('click', () => {
  const k = btn.dataset.k; if (!EMOTES[k]) return;
  myEmo = { k, since: Date.now(), until: Date.now() + EMOTE_MS };
  syncPresence(true); map.focus();
}));
const MOVE_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd']);
window.addEventListener('keydown', (ev) => {
  if (state.room) { if (ev.key === 'Escape') closeRoom(); return; }
  if (state.place) { if (ev.key === 'Escape') closePlace(); return; }
  if (!lobbyGone) return;
  if (ev.target && /INPUT|TEXTAREA|BUTTON|^A$/.test(ev.target.tagName)) return;
  const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
  if (MOVE_KEYS.has(k)) { keys.add(k); ev.preventDefault(); }
  if (ev.key === 'Enter' || ev.key === ' ') { const d = nearDoor(pos); if (d) { ev.preventDefault(); openPlace(d.id); } }
});
window.addEventListener('keyup', (ev) => { keys.delete(ev.key.length === 1 ? ev.key.toLowerCase() : ev.key); });
window.addEventListener('blur', () => keys.clear());

// ---------- 첫 화면 ----------
let lobbyGone = false;
function enterWorld() {
  lobbyGone = true; $('#lobby').hidden = true;
  if (world) world.resize();
  map.focus(); syncPresence(true);
}
$('#btnEnterWorld').addEventListener('click', enterWorld);

// ---------- 작품 목록 ----------
async function loadWorks() {
  try {
    const r = await store.works();
    state.works = r.works; state.top = r.top;
    state.byNo = new Map(r.works.filter((w) => w.no >= 1 && w.no <= MAX_BOOTHS).map((w) => [w.no, w]));
    state.hallBy = assignHalls([...state.byNo.values()]);
    paintSide();
    if (state.place) paintPlace();
    if (!r.works.length) notice(store.mode === 'local' ? '이 기기에 올린 작품이 없어요. 선생님 화면(teacher.html)에서 .ent 파일을 올려 주세요.' : '아직 걸린 작품이 없어요. 선생님이 작품을 올리면 게임관이 열려요.');
    else if (store.showingExamples) notice(`예시 작품 ${r.works.length}개가 걸려 있어요(${r.works.map((w) => `${hallOfNo(w.no) ? hallOfNo(w.no).name : ''} 「${w.title}」`).join(' · ')}). 들어가서 바로 해 보세요 — 선생님이 작품을 올리면 그 작품으로 바뀌어요.`);
    else if (store.mode === 'server') notice('');
  } catch (e) { notice('작품 목록을 불러오지 못했어요: ' + e.message); }
}
const whereOf = (o) => { if (!o.booth) return '광장에서'; const h = hallOfNo(o.booth); return h ? `${h.short}관 ${o.booth}번` : `${o.booth}번`; };
function dot(color) { const s = document.createElement('span'); s.className = 'dot'; s.style.background = shirtOf(color); s.setAttribute('aria-hidden', 'true'); return s; }
function paintSide() {
  const others = [...state.others.values()];
  const n = others.length + 1;
  $('#online').textContent = `🟢 지금 ${n}명 함께`;
  $('#friendCount').textContent = String(n);
  const ul = $('#friends'); ul.replaceChildren();
  const rows = [{ nick: `나 · ${me.nick}`, color: me.color, booth: state.myBooth }, ...others.sort((a, b) => a.nick.localeCompare(b.nick, 'ko'))];
  for (const o of rows) {
    const li = document.createElement('li');
    const where = document.createElement('span'); where.className = 'where'; where.textContent = whereOf(o);
    const nm = document.createElement('span'); nm.textContent = o.nick || '친구';
    li.append(dot(o.color), nm, where); ul.append(li);
  }
  const top = $('#top'); top.replaceChildren();
  if (!state.top.length) { const li = document.createElement('li'); li.className = 'muted'; li.textContent = '아직 👍가 없어요'; top.append(li); }
  for (const t of state.top) {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.textContent = `${t.title}`;
    b.onclick = () => openRoom(t.no);
    li.append(b, document.createTextNode(` 👍 ${t.today}`)); top.append(li);
  }
  const q = $('#quick'); q.replaceChildren();
  for (const p of PLACES) {
    const b = document.createElement('button'); b.type = 'button';
    const cnt = p.kind === 'hall' ? [...state.hallBy.values()].filter((h) => h === p.id).length : p.kind === 'gallery' ? state.byNo.size : null;
    b.innerHTML = '';
    const ic = document.createElement('span'); ic.className = 'qi'; ic.textContent = p.icon;
    const nm = document.createElement('span'); nm.textContent = p.short;
    b.append(ic, nm);
    if (cnt != null) { const c = document.createElement('small'); c.textContent = `${cnt}개`; b.append(c); }
    b.style.setProperty('--c', p.css);
    b.setAttribute('aria-label', `${p.name}${cnt != null ? ` 작품 ${cnt}개` : ''}`);
    b.onclick = () => { pos = { ...p.door }; target = null; pendingPlace = null; openPlace(p.id); };
    q.append(b);
  }
}

// ---------- 게임관 안 ----------
const hallEl = $('#hall');
function openPlace(id) {
  const p = placeById(id); if (!p) return;
  if (p.kind === 'admin') {
    if (confirm('선생님 공간은 작품을 올리고 고치는 곳이에요. 선생님 화면으로 갈까요?')) location.href = './teacher.html';
    return;
  }
  state.place = p; keys.clear(); target = null;
  hallEl.style.setProperty('--c', p.css);
  $('#hallIcon').textContent = p.icon; $('#hallTitle').textContent = p.name;
  paintPlace();
  hallEl.hidden = false; $('#hallExit').focus();
}
function placeWorks(p) {
  if (p.kind === 'hall') return [...state.byNo.values()].filter((w) => state.hallBy.get(w.no) === p.id).sort((a, b) => a.no - b.no).map((w) => ({ n: w.no, w }));
  if (p.kind === 'popular') {
    const ws = [...state.works].filter((w) => (w.likes || 0) > 0).sort((a, b) => (b.today || 0) - (a.today || 0) || (b.likes || 0) - (a.likes || 0) || a.no - b.no).slice(0, 8);
    return ws.map((w) => ({ n: w.no, w }));
  }
  return [...state.byNo.values()].sort((a, b) => a.no - b.no).map((w) => ({ n: w.no, w }));
}
function paintPlace() {
  const p = state.place; if (!p) return;
  const list = placeWorks(p);
  const counts = boothCounts([...state.others.values()], state.myBooth);
  const has = list.filter((x) => x.w).length;
  $('#hallSub').textContent = p.kind === 'hall' ? (has ? `작품 ${has}개 · 액자를 누르면 게임이 열려요` : '아직 이 게임관에 걸린 작품이 없어요. 다른 게임관에 가 볼까요?')
    : p.kind === 'popular' ? (list.length ? '친구들이 👍를 많이 누른 작품이에요' : '아직 👍를 받은 작품이 없어요. 재미있는 작품에 👍를 눌러 주세요!')
    : (list.length ? `우리 반 작품 ${list.length}개를 모두 모았어요` : '아직 걸린 작품이 없어요');
  const box = $('#frames'); box.replaceChildren();
  list.forEach(({ n, w }, i) => {
    const h = hallOfNo(n);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'frame' + (w ? '' : ' empty');
    b.style.setProperty('--fc', h ? h.css : p.css);
    const art = document.createElement('span'); art.className = 'art';
    art.textContent = w ? (h ? h.icon : '🎮') : '＋';
    if (p.kind === 'popular' && i < 3) { const m = document.createElement('span'); m.className = 'medal'; m.textContent = ['🥇', '🥈', '🥉'][i]; art.append(m); }
    const t = document.createElement('span'); t.className = 'ft'; t.textContent = w ? w.title : '곧 열려요';
    const meta = document.createElement('span'); meta.className = 'fm';
    meta.textContent = w ? `${h ? h.short + ' · ' : ''}${n}번 · 👍 ${w.likes || 0}${counts[n] ? ` · 🟢 ${counts[n]}명` : ''}` : `${n}번 자리`;
    b.append(art, t, meta);
    if (w) b.onclick = () => openRoom(n); else b.disabled = true;
    b.setAttribute('aria-label', w ? `${n}번 ${w.title} 하기` : `${n}번 자리 비어 있음`);
    box.append(b);
  });
}
function closePlace() { state.place = null; hallEl.hidden = true; map.focus(); syncPresence(); }
$('#hallExit').onclick = closePlace;

// ---------- 작품 안 ----------
const room = $('#room'), stageBox = $('#stage'), msg = $('#stageMsg');
function setMsg(t) { msg.textContent = t || ''; msg.hidden = !t; }
let openSeq = 0;
async function openRoom(n) {
  const w = state.byNo.get(n);
  if (!w) return;
  const seq = ++openSeq;
  state.room = w; state.myBooth = n; keys.clear(); target = null;
  const h = hallOfNo(n);
  $('#roomNo').textContent = h ? `${h.icon} ${n}` : String(n); $('#roomTitle').textContent = w.title;
  paintRoomCount();
  const likeBtn = $('#btnLike'); likeBtn.classList.toggle('done', liked.has(w.id)); likeBtn.textContent = liked.has(w.id) ? '👍 눌렀어요' : '👍 재미있어요';
  $('#btnOpen').hidden = true; $('#btnStart').disabled = true; $('#btnStop').disabled = true;
  stageBox.querySelectorAll('iframe').forEach((f) => f.remove());
  room.hidden = false;
  setMsg('작품을 불러오는 중…');
  syncPresence();
  $('#btnExit').focus();
  try {
    const got = await store.work(w.id);
    if (seq !== openSeq) return;
    if (got.kind === 'link') {
      const l = entryLinkToEmbed(got.link);
      if (l && l.open) { const a = $('#btnOpen'); a.href = l.open; a.hidden = false; }
      if (l && l.embed) {
        const f = document.createElement('iframe'); f.src = l.embed; f.title = w.title; f.allow = 'autoplay; fullscreen'; f.setAttribute('allowfullscreen', '');
        stageBox.append(f); setMsg('');
      } else setMsg('이 작품은 새 탭에서 열려요.\n「새 탭으로 열기」를 눌러 주세요.');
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
  syncPresence(); paintSide(); paintPlace();
  if (state.place) $('#hallExit').focus(); else map.focus();
}
$('#btnExit').onclick = closeRoom;
$('#btnStart').onclick = () => { player.start(); const c = stageBox.querySelector('canvas'); if (c) { c.tabIndex = 0; c.focus(); } };
$('#btnStop').onclick = () => player.stop();
$('#btnLike').onclick = async () => {
  const w = state.room; if (!w) return;
  if (liked.has(w.id)) return;
  liked.add(w.id); try { localStorage.setItem(LIKED_KEY, JSON.stringify([...liked])); } catch { /* 괜찮아요 */ }
  $('#btnLike').classList.add('done'); $('#btnLike').textContent = '👍 눌렀어요';
  try { const r = await store.like(w.id, SID); if (r.top) { state.top = r.top; } await loadWorks(); } catch (e) { notice('👍를 보내지 못했어요: ' + e.message); }
};

// ---------- 함께 보기 ----------
let busy = false, fails = 0;
async function syncPresence(force = false) {
  if ((busy && !force) || document.hidden || store.mode !== 'server' || !lobbyGone) { paintSide(); return; }
  busy = true;
  try {
    const net = toNet(pos);
    const r = await store.presence({ sid: SID, nick: me.nick, animal: me.animal, color: me.color, x: net.x, y: net.y, booth: state.myBooth, emo: myEmo && myEmo.until > Date.now() ? myEmo.k : '' });
    fails = 0;
    const seen = new Set();
    for (const o of r.others || []) {
      seen.add(o.sid);
      const cur = state.others.get(o.sid);
      const p = fromNet(o);
      const color = COLORS[o.color] ? o.color : 'orange';
      const emo = EMOTES[o.emo] ? o.emo : '';
      const keep = cur && cur.emo && cur.emo.k === emo && cur.emo.until > Date.now();
      const em = emo ? (keep ? cur.emo : { k: emo, since: Date.now(), until: Date.now() + EMOTE_MS }) : null;
      if (cur) Object.assign(cur, { nick: o.nick, color, tx: p.x, tz: p.z, booth: o.booth || 0, emo: em });
      else state.others.set(o.sid, { sid: o.sid, nick: o.nick, color, x: p.x, z: p.z, tx: p.x, tz: p.z, booth: o.booth || 0, emo: em, heading: 0 });
    }
    for (const k of [...state.others.keys()]) if (!seen.has(k)) state.others.delete(k);
  } catch (e) {
    fails++;
    if (fails === 3) notice('친구 표시가 잠시 안 돼요: ' + e.message);
  } finally { busy = false; paintSide(); paintRoomCount(); if (state.place) paintPlace(); }
}
setInterval(syncPresence, 3000);
setInterval(() => { if (!document.hidden) loadWorks(); }, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncPresence(); });
window.addEventListener('pagehide', () => store.leave(SID));

// 시험용 손잡이
window.__pg = { state, me, get pos() { return pos; }, get world() { return world; }, openRoom, closeRoom, openPlace, closePlace, walkTo, enterWorld, HALLS };

await startWorld();
if (new URLSearchParams(location.search).has('go')) enterWorld();   // 바로 입장(첫 화면 건너뛰기)
await loadWorks();
syncPresence();
requestAnimationFrame(frame);
