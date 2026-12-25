// 우리 반 게임 월드 — 학생 화면 (3D)
import { loadConfig, openStore, withExamples, loadAuth, saveAuth, MAX_BOOTHS } from './store.js';
import { makeNick, cleanMe, COLORS } from './animals.js';
import { SPAWN, PLACES, HALLS, EMOTES, EMOTE_MS, step, nearDoor, placeById, heading, toNet, fromNet, boothCounts, placeCounts } from './world.js';
import { APPS, PLACE_APPS, appUrl, appThumb } from './apps.js';
import { LOOK_OPTS, loadLook, saveLook, encodeLook, decodeLook } from './look.js';
import * as player from './player.js';
import { entryLinkToEmbed, docKind, DOC_TYPE } from './ent.js';
import { howToPlay } from './howto.js';
import * as W from './winter.js';
import { toVNet, fromVNet, isVNet, encodeChat, decodeChat, PHRASES, PLAZA_PHR } from './village.js';
import { initVillage } from './village-ui.js';
import { getStars, addStars } from '../../learning-island/js/progress.js';
import { cloudReady, cloudReset } from '../../learning-island/js/cloud.js';

const $ = (s) => document.querySelector(s);
const cfg = loadConfig();
if (W.XMAS) document.body.classList.add('xmas');   // 🎄 12월 1~25일: 빨강·초록 화면
const store = withExamples(openStore(cfg));
const shirtOf = (c) => (COLORS[c] || COLORS.orange).hex;

// ---------- 나: 자동 별명(이름·로그인 없음) ----------
const ME_KEY = 'entry-playground.me';
let me = null;
try { me = cleanMe(JSON.parse(localStorage.getItem(ME_KEY) || 'null')); } catch { /* 처음 */ }
if (!me) { me = makeNick(); try { localStorage.setItem(ME_KEY, JSON.stringify(me)); } catch { /* 괜찮아요 */ } }
// 기기(창) 구분 값: 창을 열 때마다 새로 — 탭 복제나 같은 브라우저 두 창도 서로 다른 친구로 보여요
// 새로고침해도 같은 탭이면 같은 값(친구 목록에 내가 두 번 뜨지 않게)
const SID = (() => {
  const make = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : Math.random().toString(36).slice(2, 12) + Date.now().toString(36));
  try { const k = 'entry-playground.sid', v = sessionStorage.getItem(k); if (v && /^[A-Za-z0-9]{8,40}$/.test(v)) return v; const n = make(); sessionStorage.setItem(k, n); return n; } catch { return make(); }
})();
// ❄ 겨울 시즌 기록 주인(반 코드 + 아이디) — 배움섬 별과 같은 키
const winWho = () => ({ cls: cfg.classCode || 'local', id: me.id || '나' });
// 별명: 계정(저장소)이 기준. 저장소가 잠깐 늦어 못 받아 오면(undefined) 이 기기에 남은 마지막 별명을 써요
const NICK_KEY = (id) => 'entry-playground.nick.' + id;
function keepNick(id, nick) { try { if (nick) localStorage.setItem(NICK_KEY(id), nick); else localStorage.removeItem(NICK_KEY(id)); } catch { /* 괜찮아요 */ } }
function lastNick(id) { try { return localStorage.getItem(NICK_KEY(id)) || ''; } catch { return ''; } }
// 저장소가 바쁠 때(반 전체가 한꺼번에 들어올 때) 내 정보를 3번까지 다시 물어요
async function meRetry() { for (let i = 0; i < 3; i++) { try { return await store.me(); } catch (e) { if (/다시 로그인/.test(e.message) || i === 2) throw e; await new Promise((ok) => setTimeout(ok, 1500 * (i + 1))); } } return null; }
function setMe(loginId, nick) { if (nick === undefined) nick = lastNick(loginId); else keepNick(loginId, nick); me.id = loginId; me.nick = nick || loginId; me.look = loadLook(loginId); if (W.WINTER) me.look.w = W.loadWear(winWho()); me.color = me.look.color; $('#meNick').textContent = me.nick; $('#lobbyNick').textContent = me.nick; $('#meDot').style.background = shirtOf(me.color); }
setMe('');
// 🎨 캐릭터는 아이 계정(반 저장소)에 저장돼요 — 기기가 바뀌어도 같은 모습. 이 기기 저장은 빨리 보이게 하는 복사본
function useServerLook(id, r) {
  const m = /^([a-z]+):(l[a-j]{4})$/.exec(String((r && r.look) || ''));
  if (m) saveLook(id, decodeLook(m[2], m[1], id));
}

// ---------- 상태 ----------
const state = { works: [], top: [], byNo: new Map(), others: new Map(), myBooth: 0, room: null, place: null };
const ENTRY = placeById('entry');
// 🎄 크리스마스 엔트리 마을(엔트리 놀이관에 들어가면 열려요)
const village = initVillage({
  state, me: () => me, shirtOf, openRoom: (n) => openRoom(n), sync: () => syncPresence(true),
  emote: (k) => { myEmo = { k, since: Date.now(), until: Date.now() + EMOTE_MS }; syncPresence(true); },
  myEmo: () => (myEmo && myEmo.until > Date.now() ? myEmo.k : ''),
  showList: () => openPlace('entry', { list: true }),
  leave: () => leaveVillage(),
});
function leaveVillage() { village.close(); map.focus(); syncPresence(true); }
let tgtWatch = null;
let pos = { ...SPAWN }, target = null, pendingPlace = null, myHeading = Math.PI, myEmo = null;
// 💬 어디서든 고르는 말(글자 입력 없음): 광장에서는 머리 위 말풍선, 어디서나 오른쪽 아래 말 목록
const SAY_MS = 7000;
let myChat = null, chatSeq = 0, lastSay = 0;
const plazaChat = () => (myChat && myChat.until > Date.now() ? myChat : null);
function setTalk(on) { $('#pPanel').hidden = !on; $('#pTalk').setAttribute('aria-expanded', String(on)); }
// 이모션도 말 목록(오른쪽 아래)에 보여요: 캐릭터를 못 봐도 누가 뭐라 했는지 알게
const EMO_KO = { wave: '안녕', laugh: '하하', good: '최고', dance: '신나', here: '여기 모여' };
const emoText = (k) => `${EMOTES[k]} ${EMO_KO[k] || ''}`.trim();
function chatLog(nick, text, mine = false) {
  const li = document.createElement('li'); if (mine) li.className = 'me';
  const b = document.createElement('b'); b.textContent = nick; li.append(b, text);
  const log = $('#gLog'); log.append(li);
  while (log.children.length > 3) log.firstChild.remove();
  setTimeout(() => li.remove(), SAY_MS);
}
PLAZA_PHR.forEach((i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = PHRASES[i];
  b.onclick = () => {
    const now = Date.now(); if (now - lastSay < 1500) return;
    lastSay = now; chatSeq = (chatSeq + 1) % 26; myChat = { i, s: chatSeq, until: now + SAY_MS };
    chatLog('나', PHRASES[i], true); setTalk(false); syncPresence(true);
    if (!state.place && !state.room) map.focus();
  };
  $('#pPhr').append(b);
});
$('#pTalk').onclick = () => setTalk($('#pPanel').hidden);
function paintChat() {
  const show = lobbyGone && (!state.village || !!state.room);
  if ($('#gChat').hidden === show) { $('#gChat').hidden = !show; if (!show) setTalk(false); }
}
const keys = new Set();
const LIKED_KEY = 'entry-playground.liked';
const liked = new Set((() => { try { return JSON.parse(localStorage.getItem(LIKED_KEY) || '[]'); } catch { return []; } })());

function notice(text) { const n = $('#notice'); n.textContent = text || ''; n.hidden = !text; }
function hint(text) { $('#hint').textContent = text; }
const DEFAULT_HINT = '길이나 건물을 누르면 걸어가요 · 화살표 키로도 걸어요 · 화면을 옆으로 끌면 둘러봐요';

// ---------- 📨 선생님 쪽지 ----------
// 함께 보기(presence) 응답에 내게 온 쪽지가 같이 와요. 처음 보는 쪽지는 알림 카드로, 받은 쪽지함은 위 「📨 쪽지」
// 본 쪽지·연 쪽지 표시는 아이 계정별로 이 기기에(열면 선생님 화면에 ✓ 읽음)
let notes = [], notePopId = '';
const noteKey = (k) => `island.notes.${k}.${me.id}`;
const noteSet = (k) => { try { return new Set(JSON.parse(localStorage.getItem(noteKey(k)) || '[]')); } catch { return new Set(); } };
const noteAdd = (k, id) => { const s = noteSet(k); s.add(id); try { localStorage.setItem(noteKey(k), JSON.stringify([...s].slice(-60))); } catch { /* 저장 못 해도 계속 */ } };
const noteHost = (u) => { try { return new URL(u).host; } catch { return ''; } };
function gotNotes(list) {
  notes = list.filter((n) => n && n.id && /^https?:\/\//i.test(n.url || ''));
  const opened = noteSet('open'), seen = noteSet('seen');
  const fresh = notes.filter((n) => !opened.has(n.id)).length;
  $('#noteBtn').hidden = !notes.length;
  $('#noteBadge').hidden = !fresh; $('#noteBadge').textContent = String(fresh);
  if (!$('#nDlg').hidden) paintNotes();
  if (notePopId && !notes.some((n) => n.id === notePopId)) { $('#notePop').hidden = true; notePopId = ''; }
  const next = notes.find((n) => !seen.has(n.id) && !opened.has(n.id));
  if (next && !notePopId) {
    notePopId = next.id;
    $('#notePopTitle').textContent = next.title || '선생님 쪽지'; $('#notePopHost').textContent = noteHost(next.url);
    $('#notePop').hidden = false;
  }
}
function openNote(id) {
  const n = notes.find((x) => x.id === id); if (!n) return;
  window.open(n.url, '_blank', 'noopener');
  noteAdd('seen', id); noteAdd('open', id);
  store.noteRead(id).catch(() => {});
  gotNotes(notes);
}
function closePop() { if (notePopId) noteAdd('seen', notePopId); notePopId = ''; $('#notePop').hidden = true; gotNotes(notes); }
$('#notePopOpen').onclick = () => { const id = notePopId; closePop(); openNote(id); };
$('#notePopLater').onclick = closePop;
function paintNotes() {
  const ul = $('#nList'), opened = noteSet('open'); ul.replaceChildren();
  if (!notes.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = '받은 쪽지가 없어요'; ul.append(li); return; }
  for (const n of notes) {
    const li = document.createElement('li'); if (!opened.has(n.id)) li.className = 'new';
    const t = document.createElement('div'); t.className = 'nt';
    const b = document.createElement('b'); b.textContent = (opened.has(n.id) ? '' : '🆕 ') + (n.title || '선생님 쪽지');
    const h = document.createElement('p'); h.className = 'note-host'; h.textContent = noteHost(n.url);
    t.append(b, h);
    const go = document.createElement('button'); go.type = 'button'; go.className = 'btn go'; go.textContent = '열기'; go.onclick = () => openNote(n.id);
    li.append(t, go); ul.append(li);
  }
}
$('#noteBtn').onclick = () => { keys.clear(); target = null; paintNotes(); $('#nDlg').hidden = false; $('#nClose').focus(); };
$('#nClose').onclick = () => { $('#nDlg').hidden = true; map.focus(); };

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
    showNoGl(e);
  }
}
// 3D가 안 될 때: 왜 안 되는지와 고치는 방법을 보여 주고, 🗺 지도로는 계속 다닐 수 있어요
function glSupport() {
  const c = document.createElement('canvas');
  const has = (t) => { try { return !!c.getContext(t); } catch { return false; } };
  return { gl2: has('webgl2'), gl1: has('webgl') || has('experimental-webgl') };
}
function showNoGl(e) {
  const g = glSupport();
  const why = !g.gl1 && !g.gl2
    ? '이 크롬에서 3D 그래픽(WebGL)이 꺼져 있어요.'
    : !g.gl2 ? '이 컴퓨터의 그래픽이 배움섬 3D(WebGL 2)를 지원하지 않아요.' : '3D 그래픽을 준비하다 멈췄어요.';
  const box = $('#nogl');
  box.innerHTML = `<b>이 기기에서는 3D 섬을 그릴 수 없어요.</b> ${why}<br>
    <span class="nogl-fix">고치는 방법: 크롬 오른쪽 위 ⋮ → 설정 → 시스템 → 「가능한 경우 그래픽 가속 사용」 켜기 → 크롬을 모두 닫았다가 다시 열기</span><br>
    그동안은 위 「🗺 지도」에서 가고 싶은 곳을 눌러 들어가요.
    <button type="button" class="btn nogl-retry" id="noglRetry">🔄 다시 해 보기</button>
    <small class="nogl-code">${String(e && e.message || e || '').replace(/[<>&]/g, '').slice(0, 120)}</small>`;
  box.hidden = false; map.hidden = true;
  $('#noglRetry').onclick = () => location.reload();
}
function onPick(r) {
  if (state.room || state.place) return;
  map.focus();
  if (r.placeId === 'robot') { hint('🤖 안녕! 게이트나 건물을 누르면 그 앞까지 데려다줄게. 지식 레이스·보물 탐험 게이트(미션 배틀·탈출 게임은 곧 열려요), 🎮 엔트리 놀이관, 🕹️ 우리 반 오락실, 인기 작품관이 있어!'); return; }
  if (r.placeId) { const p = placeById(r.placeId); if (p) { target = { ...p.door }; pendingPlace = p.id; } return; }
  if (r.ground) { target = r.ground; pendingPlace = null; }
}
function walkTo(p) { target = { x: p.x, z: p.z }; pendingPlace = null; }

// ---------- 걷기 ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  paintChat();
  if (state.village) { village.frame(now / 1000, dt); requestAnimationFrame(frame); return; }
  let moving = false;
  if (!state.room && !state.place && lobbyGone && $('#wDlg').hidden && $('#nDlg').hidden) {
    const kx = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
    const kf = (keys.has('ArrowUp') || keys.has('w') ? 1 : 0) - (keys.has('ArrowDown') || keys.has('s') ? 1 : 0);
    let dir = null;
    if (kx || kf) {
      const yaw = world ? world.yaw : 0;
      dir = { x: Math.cos(yaw) * kx - Math.sin(yaw) * kf, z: -Math.sin(yaw) * kx - Math.cos(yaw) * kf };
      target = null; pendingPlace = null;
    }
    let r;
    if (W.WINTER && W.onRink(pos) && !(target && !W.onRink(target))) {   // ⛸ 얼음 위: 미끄러져요
      let inp = dir;
      if (!inp && target) { const tx = target.x - pos.x, tz = target.z - pos.z; if (Math.hypot(tx, tz) > 0.6) inp = { x: tx, z: tz }; else target = null; }
      // 가장자리에서 바깥쪽으로 1초 넘게 밀면 얼음판 밖으로(그냥 부딪히면 통! 튕겨요). 밖을 누르면 바로 걸어 나가요
      const sk = W.skateStep(pos, skateVel, inp, dt, edgePush > 1);
      edgePush = sk.edge ? edgePush + dt : 0;
      skateVel = { x: sk.vx, z: sk.vz };
      r = { x: sk.x, z: sk.z, moved: sk.moved > 0.002, arrived: false, stuck: false };
      if (r.moved) { onSkate(sk.moved); r.skate = true; }
    } else { skateVel = { x: 0, z: 0 }; r = step(pos, { target, dir }, dt); }
    // 막힌 곳을 눌러 제자리에서 왔다 갔다만 하면(1.2초 동안 0.3칸도 못 다가가면) 멈춰요
    if (target && !dir) {
      const d = Math.hypot(target.x - r.x, target.z - r.z);
      if (!tgtWatch || tgtWatch.t !== target) tgtWatch = { t: target, best: d, since: now };
      else if (d < tgtWatch.best - 0.3) { tgtWatch.best = d; tgtWatch.since = now; }
      else if (now - tgtWatch.since > 1200) { tgtWatch = null; r = { ...pos, moved: false, stuck: true }; }
    } else tgtWatch = null;
    if (r.moved) { myHeading = heading(r.x - pos.x, r.z - pos.z, myHeading); moving = !r.skate || !!dir || !!target; }
    pos = { x: r.x, z: r.z };
    if (W.WINTER) checkStar();
    if (r.arrived || r.stuck) {
      target = null;
      if (pendingPlace) { const id = pendingPlace; pendingPlace = null; const d = nearDoor(pos); if (d && d.id === id) openPlace(id); }
    }
  }
  for (const o of state.others.values()) {
    if (o.inV) continue;
    const dx = o.tx - o.x, dz = o.tz - o.z;
    o.moving = Math.hypot(dx, dz) > 0.05; if (o.moving) o.heading = heading(dx, dz, o.heading);
    o.x += dx * Math.min(1, dt * 6); o.z += dz * Math.min(1, dt * 6);
  }
  const near = !state.place && !state.room ? nearDoor(pos) : null;
  const hc = placeCounts([...state.others.values()], { booth: state.myBooth });
  if (world) {
    world.render(now / 1000, {
      me: { x: pos.x, z: pos.z, heading: myHeading, moving: moving && !(W.WINTER && W.onRink(pos)), shirt: shirtOf(me.color), look: me.look, nick: me.nick, emo: myEmo && myEmo.until > Date.now() ? myEmo.k : '', say: plazaChat() ? PHRASES[myChat.i] : '' },
      others: [...state.others.values()].filter((o) => !o.inV).map((o) => ({ ...o, shirt: shirtOf(o.color), emo: o.emo && o.emo.until > Date.now() ? o.emo.k : '', say: o.say && o.say.until > Date.now() ? o.say.text : '' })),
      counts: hc, highlight: near ? near.id : null, festival: state.festival !== false,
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
document.querySelectorAll('#emotes button[data-k]').forEach((btn) => btn.addEventListener('click', () => {
  const k = btn.dataset.k; if (!EMOTES[k]) return;
  myEmo = { k, since: Date.now(), until: Date.now() + EMOTE_MS };
  chatLog('나', emoText(k), true);
  syncPresence(true); map.focus();
}));
// 키는 글자(ev.key)가 아니라 자판 자리(ev.code)로 기억해요: 한/영이 바뀌거나 Shift를 같이 눌러도 누른 키와 뗀 키가 같아야
// 「손을 뗐는데 혼자 계속 걷는」 일이 없어요(한글 자판일 때 WASD도 돼요)
const CODE_KEY = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd' };
const KEY_KEY = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', w: 'w', a: 'a', s: 's', d: 'd' };
const moveKey = (ev) => CODE_KEY[ev.code] || (!ev.code ? KEY_KEY[String(ev.key).toLowerCase()] || KEY_KEY[ev.key] : null) || null;
window.addEventListener('keydown', (ev) => {
  if (!$('#lookDlg').hidden) { if (ev.key === 'Escape') closeLook(false); return; }
  if (!$('#wDlg').hidden) { if (ev.key === 'Escape') closeWin(); return; }
  if (!$('#nDlg').hidden) { if (ev.key === 'Escape') { $('#nDlg').hidden = true; map.focus(); } return; }
  if (!$('#pPanel').hidden && ev.key === 'Escape') { setTalk(false); return; }
  if (state.room) { if (ev.key === 'Escape') closeRoom(); return; }
  if (state.place) { if (ev.key === 'Escape') closePlace(); return; }
  if (state.village) { village.key(ev, true); return; }
  if (!lobbyGone) return;
  if (ev.target && /INPUT|TEXTAREA|BUTTON|^A$/.test(ev.target.tagName)) return;
  const k = moveKey(ev);
  if (k) { keys.add(k); ev.preventDefault(); }
  if (ev.key === 'Enter' || ev.key === ' ') { const d = nearDoor(pos); if (d) { ev.preventDefault(); openPlace(d.id); } }
});
window.addEventListener('keyup', (ev) => { const k = moveKey(ev); if (k) keys.delete(k); village.key(ev, false); });
// 손을 뗀 걸 놓치면 캐릭터가 혼자 계속 걸어요: 창을 벗어나거나 메뉴가 뜨면 누른 키를 모두 놓아요
window.addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) keys.clear(); });
window.addEventListener('contextmenu', () => keys.clear());

// ---------- 첫 화면 ----------
// 선생님이 만든 아이디·비밀번호로만 들어와요. 한 번 들어오면 이 기기가 기억해요.
let lobbyGone = false, auth = loadAuth(cfg.classCode);
function lobbyMsg(t, bad = false) { const el = $('#lobbySub'); el.textContent = t; el.classList.toggle('bad', bad); }
function showLogin(msg = '선생님이 준 아이디와 비밀번호로 들어와요', bad = false) {
  $('#welcome').hidden = true; $('#loginForm').hidden = false; lobbyMsg(msg, bad);
  $('#loginId').focus();
}
// 🏫 우리 반 이름(선생님이 정한 것, 서버에 저장)
let className = '', subject = '';   // 📚 반 수업 과목: 배움섬 게이트에 넘겨 그 과목 문제만
function showClassName(n) {
  className = String(n || '');
  $('#lobbyClass').textContent = className; $('#lobbyClass').hidden = !className;
  $('#topClass').textContent = className ? `· ${className}` : '';
  if (className) document.title = `배움섬 · ${className}`;
}
async function initLobby() {
  if (store.mode === 'server') store.info().then((r) => { subject = String(r.subject || ''); showClassName(r.className); }).catch(() => {});
  if (store.mode !== 'server') { $('#loginForm').hidden = true; lobbyMsg('우리 반 연결 정보가 없어요. 선생님이 준 주소(QR)로 들어와요', true); return; }
  // 같은 기기를 여러 친구가 써요: 새로 연 창(탭)에서는 지난 친구 로그인을 지우고 늘 아이디·비밀번호로 들어와요.
  // 단, 이 탭에서 로그인한 뒤 배움섬 놀이(눈사람 등)에서 「광장으로」 돌아온 거면 로그인을 그대로 이어요(탭을 닫으면 사라지는 표시)
  if (auth && tabLogin() === auth.loginId) {
    store.setAuth(auth);
    try {
      let nick; try { const m = await meRetry(); useServerLook(auth.loginId, m); nick = (m && m.nick) || ''; } catch (e) { if (/다시 로그인/.test(e.message)) throw e; }
      setMe(auth.loginId, nick); await cloudReady(winWho()); setMe(auth.loginId, nick);
      enterWorld(); return;
    } catch { /* 아래에서 다시 로그인 */ }
  }
  if (auth) { auth = null; saveAuth(null); cloudReset(); if (store.setAuth) store.setAuth(null); }
  tabLogin(null);
  showLogin();
}
function tabLogin(v) {   // 이 탭에서 로그인한 아이디(sessionStorage: 탭을 닫으면 사라져요)
  try { if (v === undefined) return sessionStorage.getItem('island-tab-login') || ''; if (v) sessionStorage.setItem('island-tab-login', v); else sessionStorage.removeItem('island-tab-login'); } catch { /* 저장 못 하면 늘 로그인 */ }
  return '';
}
function logout(msg) {
  tabLogin(null);
  notes = []; notePopId = ''; $('#notePop').hidden = true; $('#nDlg').hidden = true; $('#noteBtn').hidden = true;
  auth = null; saveAuth(null); cloudReset(); if (store.setAuth) store.setAuth(null);
  lobbyGone = false; $('#lobby').hidden = false; closeRoom(); closePlace(); if (state.village) village.close();
  showLogin(msg);
}
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = $('#loginId').value.trim(), pin = $('#loginPin').value.trim();
  if (!id || !pin) return;
  $('#btnLogin').disabled = true; lobbyMsg('확인하는 중…');
  try {
    const r = await store.login(id, pin);
    auth = { loginId: r.loginId, token: r.token }; saveAuth(auth, cfg.classCode); store.setAuth(auth); tabLogin(r.loginId);
    let nick;   // 못 받아 오면 undefined → 이 기기에 남은 마지막 별명
    try { const m = await meRetry(); useServerLook(r.loginId, m); nick = (m && m.nick) || ''; } catch { /* 이 기기 값으로 */ }
    setMe(r.loginId, nick); await cloudReady(winWho()); setMe(r.loginId, nick);   // ☁ 별·겨울 기록은 계정에서
    $('#loginPin').value = '';
    enterWorld();
  } catch (err) { lobbyMsg(err.message, true); }
  $('#btnLogin').disabled = false;
});
async function enterWorld() {
  if (!auth) return;
  lobbyGone = true; $('#lobby').hidden = true;
  if (world) world.resize();
  map.focus(); $('#wbar').hidden = false; if (W.WINTER) paintWinter(); await loadWorks(); syncPresence(true);
}
$('#btnEnterWorld').addEventListener('click', enterWorld);
$('#btnLogout').addEventListener('click', () => logout());

// ---------- 작품 목록 ----------
async function loadWorks() {
  try {
    const r = await store.works();
    state.works = r.works; state.top = r.top; state.festival = r.festival !== false;
    state.byNo = new Map(r.works.filter((w) => w.no >= 1 && w.no <= MAX_BOOTHS).map((w) => [w.no, w]));
    paintSide();
    if (state.place) paintPlace();
    if (!r.works.length) notice(store.mode === 'local' ? '예시 작품을 불러오지 못했어요.' : '아직 걸린 작품이 없어요. 선생님이 작품을 올리면 엔트리 놀이관에 걸려요.');
    else if (store.showingExamples) notice(`예시 작품 ${r.works.length}개가 엔트리 놀이관에 걸려 있어요(${r.works.map((w) => `「${w.title}」`).join(' · ')}). 들어가서 바로 해 보세요 — 선생님이 작품을 올리면 그 작품으로 바뀌어요.`);
    else if (store.mode === 'server') notice('');
  } catch (e) { if (/다시 로그인/.test(e.message)) logout('다시 로그인해 주세요(비밀번호가 바뀌었을 수 있어요)'); else notice('작품 목록을 불러오지 못했어요: ' + e.message); }
}
// 🕹️ 오락실 게임: 인기 작품관에 엔트리 작품과 함께 보여요(저장소가 예전 판이면 조용히 건너뛰어요)
async function loadMaker() {
  if (!store.makerList) return;
  try { state.maker = await store.makerList(); if (state.place && state.place.kind === 'popular') paintPlace(); } catch { /* 엔트리 작품만 보여요 */ }
}
const openMaker = (w) => openApp({ ...PLACE_APPS.arcade, name: w.title, path: `${PLACE_APPS.arcade.path}#play=${encodeURIComponent(w.id)}` });
const whereOf = (o) => (o.booth ? `엔트리 놀이관 ${o.booth}번` : o.inV ? '🎄 엔트리 마을' : '광장에서');
function dot(color) { const s = document.createElement('span'); s.className = 'dot'; s.style.background = shirtOf(color); s.setAttribute('aria-hidden', 'true'); return s; }
function paintSide() {
  const others = [...state.others.values()];
  const n = others.length + 1;
  $('#online').textContent = `🟢 지금 ${n}명 함께`;
  $('#friendCount').textContent = String(n);
  const ul = $('#friends'); ul.replaceChildren();
  const rows = [{ nick: `나 · ${me.nick}`, color: me.color, booth: state.myBooth, inV: !!state.village }, ...others.sort((a, b) => a.nick.localeCompare(b.nick, 'ko'))];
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
}

// ---------- 게임관 안 ----------
const hallEl = $('#hall');
const WINTER_STAGE_APP = { id: 'island-festival', icon: '🎪', name: '축제 무대', path: 'games/learning-island/winter-play.html?play=stage' };
async function openPlace(id, { list = false } = {}) {
  const p = placeById(id); if (!p) return;
  if (p.kind === 'entry' && !list && world && !state.village) { keys.clear(); target = null; if (await village.open()) return; }
  if (W.WINTER && p.id === 'cocoa') { drinkCocoa(); return; }
  if (p.id === 'stage' && state.festival === false) { notice('🎪 축제 무대는 선생님이 열면 불이 켜지고 들어갈 수 있어요'); return; }
  // ❄ 겨울 3단계: 축제 무대(선생님이 열면) = 댄스 파티 · 불꽃놀이 · 랜덤뽑기 경주장 고르기
  if (W.WINTER && p.id === 'stage') { keys.clear(); target = null; openApp(WINTER_STAGE_APP); return; }
  if (PLACE_APPS[p.id]) { keys.clear(); target = null; openApp(PLACE_APPS[p.id]); return; }
  if (p.kind === 'admin') {
    if (confirm('선생님 공간은 작품을 올리고 고치는 곳이에요(선생님 열쇠가 필요해요). 선생님 화면으로 갈까요?')) location.href = './teacher.html';
    return;
  }
  state.place = p; keys.clear(); target = null;
  hallEl.style.setProperty('--c', p.css);
  $('#hallIcon').textContent = p.icon; $('#hallTitle').textContent = p.kind === 'entry' ? '우리 반 게임 월드' : p.name;
  $('#hallBanner').hidden = p.kind !== 'entry';
  paintPlace(); if (p.kind === 'popular') loadMaker();
  hallEl.classList.toggle('over', !!state.village);
  hallEl.hidden = false; $('#hallExit').focus();
}
function placeWorks(p) {
  if (p.kind === 'popular') {
    const ws = [...state.works, ...(state.maker || []).map((w) => ({ ...w, no: 0, maker: true }))].filter((w) => (w.likes || 0) > 0).sort((a, b) => (b.today || 0) - (a.today || 0) || (b.likes || 0) - (a.likes || 0) || a.no - b.no).slice(0, 8);
    return ws.map((w) => ({ n: w.no, w }));
  }
  if (p.kind !== 'entry') return [];
  return [...state.byNo.values()].sort((a, b) => a.no - b.no).map((w) => ({ n: w.no, w }));
}
function card({ color, art, img, title, meta, label, onClick, medal }) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'frame';
  b.style.setProperty('--fc', color);
  const a = document.createElement('span'); a.className = 'art'; a.textContent = art;
  if (img) { const im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.src = img; im.onerror = () => im.remove(); a.append(im); }
  if (medal) { const m = document.createElement('span'); m.className = 'medal'; m.textContent = medal; a.append(m); }
  const t = document.createElement('span'); t.className = 'ft'; t.textContent = title;
  const m = document.createElement('span'); m.className = 'fm'; m.textContent = meta;
  b.append(a, t, m); b.onclick = onClick; b.setAttribute('aria-label', label);
  return b;
}
function paintPlace() {
  const p = state.place; if (!p) return;
  const box = $('#frames'); box.replaceChildren();
  if (p.kind === 'hall') {   // 게임관: 우리 앱
    const apps = APPS.filter((a) => a.hall === p.id);
    $('#hallSub').textContent = apps.length ? `카드를 누르면 게임이 열려요` : '곧 열려요(배움섬 2차). 지금은 지식 레이스·보물 탐험에 가 봐요!';
    for (const a of apps) box.append(card({ color: p.css, art: a.icon, img: appThumb(a), title: a.name, meta: a.desc, label: `${a.name} 열기`, onClick: () => openApp(a) }));
    return;
  }
  const list = placeWorks(p);
  const counts = boothCounts([...state.others.values()], state.myBooth);
  $('#hallSub').textContent = p.kind === 'popular' ? (list.length ? '친구들이 👍를 많이 누른 작품이에요' : '아직 👍를 받은 작품이 없어요. 엔트리 놀이관과 우리 반 오락실에서 재미있는 게임에 👍를 눌러 주세요!')
    : p.kind === 'gallery' ? '곧 열려요. 엔트리 작품은 🎮 엔트리 놀이관, 우리가 만든 게임은 🕹️ 우리 반 오락실에서 해요!'
    : (list.length ? `우리 반 엔트리 작품 ${list.length}개 · 액자를 누르면 게임이 열려요` : '아직 걸린 작품이 없어요. 선생님이 작품을 올리면 여기에 걸려요');
  list.forEach(({ n, w }, i) => box.append(card({
    color: ENTRY.css, art: '🎮', img: w.thumb || '', title: w.title, medal: p.kind === 'popular' && i < 3 ? ['🥇', '🥈', '🥉'][i] : '',
    ...(w.maker ? { color: placeById('arcade').css, art: '🕹️', meta: `${w.by} · 👍 ${w.likes}`, label: `${w.title} 하기`, onClick: () => openMaker(w) }
      : { meta: `${n}번 · 👍 ${w.likes || 0}${counts[n] ? ` · 🟢 ${counts[n]}명` : ''}`, label: `${n}번 ${w.title} 하기`, onClick: () => openRoom(n) }),
  })));
}
function closePlace() { state.place = null; hallEl.hidden = true; if (state.village) village.focus(); else map.focus(); syncPresence(); }
$('#hallExit').onclick = closePlace;

// ---------- 작품 안 ----------
const room = $('#room'), stageBox = $('#stage'), msg = $('#stageMsg');
// 「🎮 이 게임 하는 법」 상자 — 작품을 열면 먼저 떠요. 시작을 누르면 닫혀요.
function showHowto(lines, goText) {
  const ul = $('#howtoList'); ul.replaceChildren();
  for (const l of lines) { const li = document.createElement('li'); const i = document.createElement('span'); i.textContent = l.icon; i.setAttribute('aria-hidden', 'true'); li.append(i, l.text); ul.append(li); }
  $('#howtoGo').textContent = goText; $('#howto').hidden = false; $('#howtoGo').focus();
}
const hideHowto = () => { $('#howto').hidden = true; };
function setMsg(t) { msg.textContent = t || ''; msg.hidden = !t; }
let openSeq = 0;
function showWorkBtns(on) { for (const id of ['#btnStart', '#btnStop', '#btnLike', '#roomCount']) $(id).hidden = !on; $('#roomNote').hidden = !on; }
// 게임관 앱: 같은 사이트의 앱을 창 안에(+새 탭)
// 「광장으로」가 있는 배움섬 앱은 같은 창에서 크게, 나머지(작품·PDF)는 새 탭에서 열어요
function openLink(same) { const o = $('#btnOpen'); o.textContent = same ? '크게 보기' : '새 탭으로 열기'; if (same) o.removeAttribute('target'); else o.target = '_blank'; }
function openApp(a) {
  openSeq++;
  state.room = { id: 'app:' + a.id, title: a.name, app: true }; state.myBooth = 0; keys.clear(); target = null;
  $('#roomNo').textContent = a.icon; $('#roomTitle').textContent = a.name; showWorkBtns(false);
  stageBox.querySelectorAll('iframe').forEach((f) => f.remove());
  hideHowto();
  let url = appUrl(a);
  if (a.id.startsWith('island')) { const u = new URL(url); if (className) u.searchParams.set('cname', className); if (subject) u.searchParams.set('subj', subject); if (me.nick && me.nick !== me.id) u.searchParams.set('nick', me.nick); url = u.toString(); }
  const f = document.createElement('iframe'); f.src = url; f.title = a.name; f.allow = 'camera; microphone; autoplay; fullscreen; clipboard-write'; f.setAttribute('allowfullscreen', '');
  stageBox.append(f); setMsg('');
  openLink(a.id.startsWith('island') && !/^island-(race|treasure)$/.test(a.id)); const o = $('#btnOpen'); o.href = url; o.hidden = false;
  room.hidden = false; $('#btnExit').focus();
}
let docUrl = '';
function clearDoc() { stageBox.querySelectorAll('iframe, .doc-view').forEach((f) => f.remove()); if (docUrl) { URL.revokeObjectURL(docUrl); docUrl = ''; } }
async function openRoom(n) {
  const w = state.byNo.get(n);
  if (!w) return;
  const seq = ++openSeq;
  state.room = w; state.myBooth = n; keys.clear(); target = null;
  $('#roomNo').textContent = `🖼️ ${n}`; $('#roomTitle').textContent = w.title; showWorkBtns(true);
  paintRoomCount();
  const likeBtn = $('#btnLike'); likeBtn.classList.toggle('done', liked.has(w.id)); likeBtn.textContent = liked.has(w.id) ? '👍 눌렀어요' : '👍 재미있어요';
  openLink(false); $('#btnOpen').hidden = true; $('#btnStart').disabled = true; $('#btnStop').disabled = true;
  clearDoc();
  hideHowto();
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
        showHowto([{ icon: '📖', text: '작품 안의 설명을 읽고 시작해요' }], '알겠어요');
      } else setMsg('이 작품은 새 탭에서 열려요.\n「새 탭으로 열기」를 눌러 주세요.');
      return;
    }
    // PDF·그림 작품(파워포인트를 PDF·그림으로 저장한 것)은 엔트리 엔진 없이 바로 보여요
    const dk = docKind(got.bytes);
    if (dk) {
      docUrl = URL.createObjectURL(new Blob([got.bytes], { type: DOC_TYPE[dk] }));
      let el;
      if (dk === 'pdf') { el = document.createElement('iframe'); el.src = docUrl + '#view=FitH'; el.title = w.title; }
      else { el = document.createElement('img'); el.src = docUrl; el.alt = w.title; el.className = 'doc-img'; }
      el.classList.add('doc-view'); stageBox.append(el); setMsg('');
      const a = $('#btnOpen'); a.href = docUrl; a.hidden = false;
      for (const id of ['#btnStart', '#btnStop', '#roomNote']) $(id).hidden = true;   // 게임이 아니라 시작·멈추기가 없어요
      return;
    }
    setMsg('엔트리 엔진을 준비하는 중…\n(처음 한 번만 조금 걸려요)');
    const info = await player.play(stageBox, got.bytes, (i, n2) => { if (seq === openSeq) setMsg(`엔트리 엔진을 준비하는 중… ${Math.round((i / n2) * 100)}%\n(처음 한 번만 조금 걸려요)`); });
    if (seq !== openSeq) { player.stop(); return; }
    setMsg('');
    $('#btnStart').disabled = false; $('#btnStop').disabled = false;
    if (info.missing) notice(`이 작품의 그림·소리 ${info.missing}개를 찾지 못했어요. 선생님께 알려 주세요.`);
    if (info.risky.length) notice(`이 작품에는 ${info.risky.join('·')}이 있어 일부가 안 움직일 수 있어요.`);
    showHowto(howToPlay(info.project), '▶ 시작');
    // 카드에 시작 화면이 없으면 지금 찍어 두기(처음 연 한 사람만)
    if (!w.thumb && store.saveThumb) setTimeout(() => {
      if (seq !== openSeq || player.engineState() === 'run') return;
      const shot = player.snapshot(); if (!shot) return;
      store.saveThumb(w.id, shot).then(() => { w.thumb = shot; if (state.place) paintPlace(); }).catch(() => {});
    }, 1200);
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
  openSeq++; hideHowto(); clearDoc();
  player.stop();
  stageBox.querySelectorAll('iframe').forEach((f) => f.remove());
  room.hidden = true; state.room = null; state.myBooth = 0;
  syncPresence(); paintSide(); paintPlace(); if (state.place && state.place.kind === 'popular') loadMaker(); if (W.WINTER) paintWinter();
  if (state.place) $('#hallExit').focus(); else if (state.village) village.focus(); else map.focus();
}
// 앱 안에 한 단계 뒤가 있으면(오락실에서 게임 하는 중) 그 앱만 뒤로, 아니면 창을 닫아요
$('#btnExit').onclick = () => { let back = false; try { back = !!(state.room?.app && stageBox.querySelector('iframe')?.contentWindow.islandBack?.()); } catch { /* 다른 사이트 작품 */ } if (!back) closeRoom(); };
// 배움섬 게이트 앱이 「광장으로」를 누르면 창을 닫아요(같은 사이트에서 온 알림만)
addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.type === 'island-close' && state.room && state.room.app) closeRoom(); });
// 🎲 랜덤뽑기 경주장(창 안)이 「지금 들어온 친구」를 물으면: 나 + 지금 섬에 있는 우리 반 친구 별명
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data || e.data.type !== 'island-online' || !e.source) return;
  const names = [me.nick || me.id, ...[...state.others.values()].map((o) => o.nick || '')].filter(Boolean);
  e.source.postMessage({ type: 'island-online-list', names }, location.origin);
});
$('#howtoGo').onclick = () => { hideHowto(); if (state.room && !state.room.app && !$('#btnStart').disabled && $('#howtoGo').textContent.includes('시작')) $('#btnStart').click(); };
$('#btnStart').onclick = () => { hideHowto(); player.start(); const c = stageBox.querySelector('canvas'); if (c) { c.tabIndex = 0; c.focus(); } };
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
    const net = state.village ? toVNet(village.pos) : toNet(pos);
    const r = await store.presence({ sid: SID, nick: me.nick, animal: encodeLook(me.look) + (W.WINTER ? W.encodeWear(me.look.w) : ''), color: encodeChat(me.color, (state.village && village.chat) || plazaChat()), x: net.x, y: net.y, booth: state.myBooth, emo: myEmo && myEmo.until > Date.now() ? myEmo.k : '' });
    fails = 0;
    plazaCall(r.plaza);
    if (Array.isArray(r.notes)) gotNotes(r.notes);
    const seen = new Set();
    // 같은 아이가 탭·기기 두 곳에 있으면(별명은 반에서 하나뿐) 가장 최근 것 하나만
    const one = new Map();
    for (const o of r.others || []) { const k = o.nick || o.sid, b = one.get(k); if (!b || (o.age || 0) < (b.age || 0)) one.set(k, o); }
    for (const o of one.values()) {
      if (o.nick && o.nick === me.nick) continue;   // 다른 탭의 나
      seen.add(o.sid);
      const cur = state.others.get(o.sid);
      const inV = isVNet(o), p = inV ? fromVNet(o) : fromNet(o);
      const dc = decodeChat(o.color, COLORS), color = COLORS[dc.color] ? dc.color : 'orange';
      const chatK = dc.chat ? `${dc.chat.i}.${dc.chat.s}` : '';
      const emo = EMOTES[o.emo] ? o.emo : '';
      const keep = cur && cur.emo && cur.emo.k === emo && cur.emo.until > Date.now();
      const em = emo ? (keep ? cur.emo : { k: emo, since: Date.now(), until: Date.now() + EMOTE_MS }) : null;
      if (emo && !keep && !(cur && cur.emo && cur.emo.k === emo && Date.now() - cur.emo.since < EMOTE_MS + 4000)) chatLog(o.nick, emoText(emo));
      const look = decodeLook(W.baseLook(o.animal), color, o.nick);
      if (W.WINTER) { const w = W.decodeWear(o.animal); if (w) look.w = w; }
      if (cur) { if (cur.inV !== inV) Object.assign(cur, { x: p.x, z: p.z }); Object.assign(cur, { nick: o.nick, color, look, tx: p.x, tz: p.z, booth: o.booth || 0, emo: em, inV, place: inV ? 'entry' : '' }); }
      else state.others.set(o.sid, { sid: o.sid, nick: o.nick, color, look, x: p.x, z: p.z, tx: p.x, tz: p.z, booth: o.booth || 0, emo: em, heading: 0, inV, place: inV ? 'entry' : '', chatK });
      const oo = state.others.get(o.sid);
      if (chatK && oo.chatK !== chatK) { if (inV) village.heard(oo, dc.chat.i); else oo.say = { text: PHRASES[dc.chat.i], until: Date.now() + SAY_MS }; chatLog(o.nick, PHRASES[dc.chat.i]); }
      oo.chatK = chatK;
    }
    for (const k of [...state.others.keys()]) if (!seen.has(k)) state.others.delete(k);
  } catch (e) {
    fails++;
    if (fails === 3) notice('친구 표시가 잠시 안 돼요: ' + e.message);
  } finally { busy = false; paintSide(); paintRoomCount(); if (state.place) paintPlace(); }
}
setInterval(syncPresence, 3000);
// 🎪 선생님이 배움광장을 열면: 어디에 있든 알림 + 「배움광장으로 가기」
function plazaCall(open) {
  const was = !!state.plaza; state.plaza = !!open;
  const box = $('#plazaCall');
  if (state.plaza && !was) box.hidden = state.room && state.room.id === 'app:island-together';
  if (!state.plaza) box.hidden = true;
}
$('#plazaGo').onclick = () => {
  $('#plazaCall').hidden = true;
  if (state.room) closeRoom();
  if (state.place) closePlace();
  if (state.village) village.close();
  openPlace('together');
};
$('#plazaLater').onclick = () => { $('#plazaCall').hidden = true; };
setInterval(() => { if (!document.hidden && lobbyGone) loadWorks(); }, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncPresence(); });
window.addEventListener('pagehide', () => store.leave(SID));

// ---------- 내 캐릭터 꾸미기 ----------
let draft = null, wdraft = null, preview = null;
const LOOK_ROWS = [
  ['color', '옷 색', LOOK_OPTS.color.map((c) => ({ ko: COLORS[c].ko, sw: COLORS[c].hex, v: c }))],
  ['top', '윗옷', LOOK_OPTS.top.map((h, i) => ({ ko: h.ko, v: i }))],
  ['bottom', '아래옷', LOOK_OPTS.bottom.map((h, i) => ({ ko: h.ko, v: i }))],
  ['hair', '머리 색', LOOK_OPTS.hair.map((h, i) => ({ ko: h.ko, sw: '#' + h.hex.toString(16).padStart(6, '0'), v: i }))],
  ['style', '머리 모양', LOOK_OPTS.style.map((h, i) => ({ ko: h.ko, v: i }))],
  ['skin', '피부', LOOK_OPTS.skin.map((h, i) => ({ ko: h.ko, sw: '#' + h.hex.toString(16).padStart(6, '0'), v: i }))],
  ['hat', '모자·소품', LOOK_OPTS.hat.map((h, i) => ({ ko: h.ko, v: i }))],
];
function paintLook() {
  const box = $('#lookOpts'); box.replaceChildren();
  for (const [k, label, opts] of LOOK_ROWS) {
    const row = document.createElement('div'); row.className = 'look-row'; row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', label);
    const h = document.createElement('p'); h.className = 'look-h'; h.textContent = label; row.append(h);
    for (const o of opts) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (o.sw ? ' sw' : '');
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(draft[k] === o.v)); b.setAttribute('aria-label', `${label} ${o.ko}`);
      if (o.sw) { const d = document.createElement('span'); d.className = 'dot'; d.style.background = o.sw; b.append(d); }
      b.append(document.createTextNode(o.ko));
      b.onclick = () => { draft[k] = o.v; paintLook(); };
      row.append(b);
    }
    box.append(row);
  }
  if (W.WINTER && wdraft) paintWinterLook(box);
  if (preview) preview.set(shirtOf(draft.color), W.WINTER && wdraft ? { ...draft, w: wdraft } : draft);
}
async function openLook() {
  if (!auth) return;
  draft = { ...me.look }; delete draft.w; wdraft = W.WINTER ? { ...(me.look.w || W.EMPTY_WEAR) } : null; $('#lookNick').value = me.nick === me.id ? '' : me.nick; $('#lookNickMsg').hidden = true; $('#lookDlg').hidden = false; keys.clear(); target = null;
  if (!preview && world) { try { const { createPreview } = await import('./scene3d.js'); preview = createPreview($('#lookCanvas')); } catch { /* 미리 보기 없이 */ } }
  if (preview) preview.start();
  $('#lookCanvas').hidden = !preview;
  paintLook(); $('#lookSave').focus();
}
async function closeLook(save) {
  if (save && draft) {
    const nick = $('#lookNick').value.replace(/\s+/g, ' ').trim(), oldNick = me.nick === me.id ? '' : me.nick;
    if (nick !== oldNick && store.saveNick) {
      $('#lookSave').disabled = true;
      try { await store.saveNick(nick); }
      catch (e) { $('#lookNickMsg').textContent = e.message; $('#lookNickMsg').hidden = false; $('#lookNick').focus(); return; }
      finally { $('#lookSave').disabled = false; }
    }
    saveLook(me.id, draft); if (W.WINTER && wdraft) W.saveWear(winWho(), W.cleanWear(wdraft, getStars(winWho()), W.loadGifts(winWho()))); setMe(me.id, nick); syncPresence(true);
    if (store.saveLook) store.saveLook(`${me.look.color}:${encodeLook(me.look)}`).catch((e) => notice('꾸민 모습을 내 계정에 저장하지 못했어요: ' + e.message));
  }
  $('#lookDlg').hidden = true; if (preview) preview.stop(); draft = null;
}
$('#lookSave').onclick = () => closeLook(true);
$('#lookCancel').onclick = () => closeLook(false);
$('#btnLook').onclick = openLook;
$('#meBox').onclick = openLook;
$('#btnLook2').onclick = openLook;

// ---------- ❄ 겨울 시즌: 할 일 막대 · 🗺 지도 · 별 조각 · 코코아 · 스케이트 ----------
let skateVel = { x: 0, z: 0 }, skateRun = 0, toastT = 0, edgePush = 0;
function wToast(t) {
  const el = $('#wtoast'); if (!el) return;
  el.textContent = t; el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2600);
}
// 놀이를 처음 끝내면 별 주기(하루 한 번)
function finishPlay(id) {
  const p = W.PLAYS.find((x) => x.id === id);
  if (!p || !W.markDone(winWho(), id)) return false;
  if (p.star) addStars(winWho(), p.star);
  paintWinter(); return true;
}
function onSkate(m) {
  skateRun += m;   // 섬의 작은 얼음판은 미끄럼 놀이만 — 「스케이트 완료」는 들어가서 하는 큰 스케이트장에서
}
function checkStar() {
  if (!lobbyGone || state.room || state.place) return;
  const found = W.foundStars(winWho());
  const s = W.starNear(pos, found); if (!s) return;
  const now = W.findStar(winWho(), s.i);
  if (world) world.setStarFound(now);
  if (now.length >= W.STAR_SPOTS.length) { if (finishPlay('starpiece')) wToast('🌟 별 조각 12개를 다 찾았어요! ★ +2'); }
  else wToast(`🌟 별 조각 ${now.length}/${W.STAR_SPOTS.length}`);
  paintWinter();
}
function drinkCocoa() {
  const who = winWho(), w = { ...(me.look.w || W.EMPTY_WEAR), mug: true };
  W.saveWear(who, w); me.look = { ...me.look, w: W.loadWear(who) };
  const first = finishPlay('cocoa');
  wToast(first ? '☕ 따뜻한 코코아를 받았어요! 손에 들고 다녀요 ★ +1' : '☕ 후~ 따뜻해요! 한 잔 더 받았어요');
  syncPresence(true);
}
function paintWinter() {
  if (!W.WINTER) return;
  const who = winWho(), done = W.donePlays(who), n = done.length;
  $('#wbar').hidden = !lobbyGone;
  $('#wCount').textContent = `${n}/${W.PLAYS.length}`;
  $('#wFill').style.width = `${(n / W.PLAYS.length) * 100}%`;
  $('#wStars').textContent = `⭐ ${getStars(who)}`;
  if (world) { world.setStarFound(W.foundStars(who)); world.setSnowmen(W.classSnowmen(who.cls)); }
  if (!$('#wDlg').hidden) paintWinDlg();
}
// 놀이 → 가는 곳
const PLAY_PLACE = { snowman: 'snowman', skate: 'rink', cocoa: 'cocoa', sled: 'sled', snowball: 'snowball', marshmallow: 'fire', top: 'topyard', gift: 'gift', dance: 'stage', firework: 'stage', quiz: 'wquiz' };
function teleport(id) {
  const p = placeById(id); if (!p) return;
  pos = { ...p.door }; target = null; pendingPlace = null; skateVel = { x: 0, z: 0 };
  closeWin();
  if (!world) { openPlace(p.id); return; }   // 3D를 못 그리는 기기: 지도에서 바로 들어가요
  wToast(`${p.icon} ${p.name} 앞이에요`);
}
let winMode = 'todo';
function openWin(mode) { winMode = mode; keys.clear(); target = null; $('#wDlg').hidden = false; paintWinDlg(); $('#wClose').focus(); }
function closeWin() { $('#wDlg').hidden = true; map.focus(); }
function paintWinDlg() {
  const who = winWho(), done = W.WINTER ? W.donePlays(who) : [], body = $('#wBody'); body.replaceChildren();
  $('#wTitle').textContent = winMode === 'map' ? '섬 지도' : `❄ 겨울 놀이 ${done.length}/${W.PLAYS.length}`;
  $('#wIcon').textContent = winMode === 'map' ? '🗺' : '❄';
  if (winMode === 'map') { const p = document.createElement('p'); p.className = 'hall-sub'; p.textContent = '가고 싶은 곳을 누르면 그 앞으로 바로 가요'; body.append(p, mapSvg()); return; }
  const ul = document.createElement('ul'); ul.className = 'wlist';
  for (const p of W.PLAYS) {
    const li = document.createElement('li'); const ok = done.includes(p.id), open = W.playOpen(p);
    li.className = ok ? 'ok' : open ? '' : 'lock';
    const ic = document.createElement('span'); ic.className = 'wi'; ic.textContent = p.icon; ic.setAttribute('aria-hidden', 'true');
    const nm = document.createElement('span'); nm.className = 'wn'; nm.textContent = p.name;
    if (p.id === 'starpiece' && !ok) nm.textContent += ` (${W.foundStars(who).length}/${W.STAR_SPOTS.length})`;
    li.append(ic, nm);
    if (ok) { const b = document.createElement('span'); b.className = 'wst'; b.textContent = '✓ 했어요'; li.append(b); }
    else if (!open) { const b = document.createElement('span'); b.className = 'wst'; b.textContent = '🔒 곧 열려요'; li.append(b); }
    else if (PLAY_PLACE[p.id]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn go small'; b.textContent = '가 보기'; b.onclick = () => teleport(PLAY_PLACE[p.id]); li.append(b); }
    else { const b = document.createElement('span'); b.className = 'wst'; b.textContent = '섬에서 반짝이는 별을 찾아요'; li.append(b); }
    ul.append(li);
  }
  body.append(ul);
}
function mapSvg() {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-44 -38 88 80'); svg.setAttribute('class', 'wmap'); svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', '섬 지도');
  const add = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; svg.append(e); return e; };
  add('rect', { x: -3.2, y: 20, width: 6.4, height: 18, rx: 1, fill: '#EEE8FB' });
  add('circle', { r: 31, fill: '#F2F7FD', stroke: '#BFD8F2', 'stroke-width': 0.8 });
  add('circle', { r: 13, fill: '#F4F0FF', stroke: '#C9B6F7', 'stroke-width': 0.5 });
  // 이름표 자리: 동그라미·다른 이름표와 겹치지 않는 자리를 후보(아래·위·바깥·옆·대각선) 중에서 골라요
  const R0 = (p) => (p.kind === 'spot' ? 2.4 : 3.2);
  const FS = 2.5, CH = FS * 0.98;                                 // 한글 한 글자 폭(대략)
  const boxes = PLACES.map((p) => ({ x0: p.x - R0(p), x1: p.x + R0(p), y0: p.z - R0(p), y1: p.z + R0(p) }));
  boxes.push({ x0: pos.x - 1.6, x1: pos.x + 1.6, y0: pos.z - 1.6, y1: pos.z + 1.6 });   // 내 자리 점
  const hit = (a) => boxes.some((q) => a.x0 < q.x1 && a.x1 > q.x0 && a.y0 < q.y1 && a.y1 > q.y0);
  function place(cx, cy, r, text, out) {
    const w = text.length * CH + 0.6, h = FS + 0.4, gap = 0.7;
    const cand = [];
    const o = out || { x: 0, y: 1 };
    // [가운데 x, 가운데 y]: 바깥 방향 → 아래 → 위 → 오른쪽 → 왼쪽 → 대각선 → 조금 더 멀리
    for (const k of [1, 1.6]) {
      cand.push([cx + o.x * (r + gap + w / 2) * k, cy + o.y * (r + gap + h / 2) * k]);
      for (const a of [0.45, -0.45, 0.9, -0.9]) { const ox = o.x * Math.cos(a) - o.y * Math.sin(a), oy = o.x * Math.sin(a) + o.y * Math.cos(a); cand.push([cx + ox * (r + gap + w / 2) * k, cy + oy * (r + gap + h / 2) * k]); }
      cand.push([cx, cy + (r + gap + h / 2) * k], [cx, cy - (r + gap + h / 2) * k]);
      cand.push([cx + (r + gap + w / 2) * k, cy], [cx - (r + gap + w / 2) * k, cy]);
      for (const sx of [1, -1]) for (const sy of [1, -1]) cand.push([cx + sx * (r * 0.7 + w / 2) * k, cy + sy * (r * 0.7 + h / 2 + gap) * k]);
    }
    let best = cand[0];
    // 이름표가 다른 동그라미에 더 가까우면 헷갈려요: 내 동그라미가 가장 가까운 자리만
    const mine = (c) => { const d = Math.hypot(c[0] - cx, c[1] - cy); return PLACES.every((q) => (q.x === cx && q.z === cy) || Math.hypot(c[0] - q.x, c[1] - q.z) > d + 0.5); };
    let firstFree = null;
    for (const c of cand) { const bx = { x0: c[0] - w / 2, x1: c[0] + w / 2, y0: c[1] - h / 2, y1: c[1] + h / 2 }; if (hit(bx)) continue; if (!firstFree) firstFree = c; if (mine(c)) { best = c; firstFree = null; break; } }
    if (firstFree) best = firstFree;
    boxes.push({ x0: best[0] - w / 2, x1: best[0] + w / 2, y0: best[1] - h / 2, y1: best[1] + h / 2 });
    return best;
  }
  for (const p of PLACES) {
    const g = add('g', { class: 'wpin', transform: `translate(${p.x.toFixed(1)} ${p.z.toFixed(1)})`, tabindex: '0', role: 'button', 'aria-label': `${p.name}(으)로 가기` });
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', R0(p)); c.setAttribute('fill', p.css); g.append(c);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('y', 1.2); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', p.kind === 'spot' ? 2.8 : 3.4); t.textContent = p.icon; g.append(t);
    const rr = Math.hypot(p.x, p.z) || 1;
    const out = rr < 14 ? { x: 0, y: 1 } : { x: p.x / rr, y: p.z / rr };
    const [lx, ly] = place(p.x, p.z, R0(p), p.short, out);
    const n = document.createElementNS(NS, 'text'); n.setAttribute('font-size', FS); n.setAttribute('class', 'wlbl'); n.textContent = p.short;
    n.setAttribute('x', (lx - p.x).toFixed(2)); n.setAttribute('y', (ly - p.z + FS * 0.35).toFixed(2)); n.setAttribute('text-anchor', 'middle');
    g.append(n);
    const go = () => teleport(p.id);
    g.addEventListener('click', go); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  }
  add('circle', { cx: pos.x.toFixed(1), cy: pos.z.toFixed(1), r: 1.4, fill: '#6C5BD6', stroke: '#fff', 'stroke-width': 0.6 });
  const [mx, my] = place(pos.x, pos.z, 1.4, '나', { x: 0, y: -1 });
  add('text', { x: mx.toFixed(1), y: (my + 0.85).toFixed(1), 'text-anchor': 'middle', 'font-size': 2.4, class: 'wme' }, '나');
  return svg;
}
// 꾸미기 창: 겨울 꾸미기(별로 열기) + 색 8가지
function paintWinterLook(box) {
  const stars = getStars(winWho()), gifts = W.loadGifts(winWho());
  const row = document.createElement('div'); row.className = 'look-row';
  const h = document.createElement('p'); h.className = 'look-h'; h.textContent = `❄ 겨울 꾸미기 (내 별 ⭐ ${stars})`; row.append(h);
  for (const w of W.WEAR) {
    const open = W.wearOpen(w, stars, gifts), on = !!wdraft[w.k];
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (open ? '' : ' locked');
    b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', open ? `${w.ko} ${on ? '벗기' : '입기'}` : `${w.ko}: 별 ${w.need}개 모으거나 선물 집에서 받으면 열려요`);
    b.textContent = open ? `${w.icon} ${w.ko}` : `🔒 ${w.ko} ⭐${w.need}`;
    b.disabled = !open; b.onclick = () => { wdraft[w.k] = !wdraft[w.k]; paintLook(); };
    row.append(b);
  }
  if (wdraft.mug) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', 'true'); b.textContent = '☕ 코코아 내려놓기'; b.onclick = () => { wdraft.mug = false; paintLook(); }; row.append(b); }
  const row2 = document.createElement('div'); row2.className = 'look-row'; row2.setAttribute('role', 'radiogroup'); row2.setAttribute('aria-label', '겨울 꾸미기 색');
  const h2 = document.createElement('p'); h2.className = 'look-h'; h2.textContent = '겨울 색'; row2.append(h2);
  W.WEAR_COLORS.forEach((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip sw'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(wdraft.color === i)); b.setAttribute('aria-label', `겨울 색 ${c.ko}`);
    const d = document.createElement('span'); d.className = 'dot'; d.style.background = '#' + c.hex.toString(16).padStart(6, '0'); b.append(d, document.createTextNode(c.ko));
    b.onclick = () => { wdraft.color = i; paintLook(); }; row2.append(b);
  });
  box.append(row, row2);
}
$('#wMapBtn').onclick = () => openWin('map');   // 🗺 섬 지도: 언제나(예전 「바로 가기」 대신)
$('#wClose').onclick = closeWin;
if (W.WINTER) {
  $('#wTodo').hidden = false; $('#wStars').hidden = false;
  $('#wTodo').onclick = () => openWin('todo');
  setInterval(() => { if (lobbyGone && !document.hidden) paintWinter(); }, 5000);
}

// 시험용 손잡이
window.__pg = { village, winter: W.WINTER ? { paint: () => paintWinter(), openTodo: () => openWin('todo'), openMap: () => openWin('map'), teleport: (id) => teleport(id), get skate() { return skateRun; } } : null, state, me, get pos() { return pos; }, get world() { return world; }, openRoom, closeRoom, openPlace, closePlace, walkTo, enterWorld, openLook, closeLook, HALLS };

await startWorld();
requestAnimationFrame(frame);
await initLobby();
if (auth && new URLSearchParams(location.search).has('go')) enterWorld();   // 로그인돼 있으면 첫 화면 건너뛰기
