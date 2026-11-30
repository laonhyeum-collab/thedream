// 엔트리 게임 놀이마당 — 학생 화면
import { loadConfig, openStore, withExamples, MAX_BOOTHS } from './store.js';
import { makeNick, cleanMe, drawAnimal, drawAvatar, COLORS } from './animals.js';
import { W, H, SPAWN, BOOTHS, FOUNTAIN, EMOTES, EMOTE_MS, step, nearDoor, boothAt, boothCounts, camera, toWorldPt, facing } from './world.js';
import { PAL, drawGround, decorations, drawDecor, drawFountain, buildingArt, lotArt, ART, drawMinimap, rr } from './scene.js';
import * as player from './player.js';
import { entryLinkToEmbed } from './ent.js';

const $ = (s) => document.querySelector(s);
const cfg = loadConfig();
const store = withExamples(openStore(cfg));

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

// ---------- 그림: 살아 있는 우리 반 마을 ----------
const map = $('#map');
const ctx = map.getContext('2d');
const MINI = { x: 0, y: 0, w: 224, h: 140 };
let VIEW_W = 1280, VIEW_H = 800, ZOOM = 1.35;
function fit() { // 휴대폰은 화면을 세로로 길게, 글자가 너무 작아지지 않게
  const small = window.innerWidth < 700;
  const vw = small ? 480 : 1280, vh = small ? 600 : 800;
  if (map.width !== vw || map.height !== vh) { map.width = vw; map.height = vh; }
  VIEW_W = vw; VIEW_H = vh; ZOOM = small ? 0.95 : 1.35;
  MINI.w = small ? 132 : 224; MINI.h = small ? 83 : 140;
}
fit();
window.addEventListener('resize', fit);
const ground = drawGround();
const decor = decorations();
let cam = camera(pos, VIEW_W, VIEW_H, ZOOM);
let myDir = 'down', myEmo = null;   // myEmo = { k, until }

function label(text, x, y, { size = 20, color = '#2E2A3B', bg = 'rgba(255,255,255,.94)', maxW = 210, border = null } = {}) {
  ctx.font = `${size}px Jua, system-ui, sans-serif`;
  let t = String(text);
  while (ctx.measureText(t).width > maxW && t.length > 2) t = t.slice(0, -2) + '…';
  const w = ctx.measureText(t).width + 18, h = size + 12;
  ctx.fillStyle = bg; rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 2.5; ctx.stroke(); }
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y + 1);
}
function bubble(emoji, x, y, age) {
  const pop = Math.min(1, age / 0.18), s = 0.6 + 0.4 * pop;
  ctx.save(); ctx.translate(x, y - Math.sin(Math.min(1, age) * Math.PI) * 4); ctx.scale(s, s);
  ctx.fillStyle = '#FFFFFF'; rr(ctx, -26, -26, 52, 46, 16); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, 19); ctx.lineTo(0, 30); ctx.lineTo(8, 19); ctx.fill();
  ctx.strokeStyle = 'rgba(20,24,50,.15)'; ctx.lineWidth = 2; rr(ctx, -26, -26, 52, 46, 16); ctx.stroke();
  ctx.font = '28px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(emoji, 0, -3);
  ctx.restore();
}

function draw(t) {
  cam = camera(pos, VIEW_W, VIEW_H, ZOOM);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = PAL.water2; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.setTransform(cam.zoom, 0, 0, cam.zoom, -cam.x * cam.zoom, -cam.y * cam.zoom);
  ctx.drawImage(ground, 0, 0);
  ctx.imageSmoothingEnabled = true;

  const counts = boothCounts([...state.others.values()], state.myBooth);
  const near = nearDoor(pos);
  const topNos = new Set(state.top.map((x) => x.no));
  const things = [], overlay = [];
  for (const d of decor) things.push({ y: d.y, fn: () => drawDecor(ctx, d, t) });
  things.push({ y: FOUNTAIN.y + 20, fn: () => drawFountain(ctx, t) });
  for (const b of BOOTHS) {
    const w = state.byNo.get(b.n);
    things.push({ y: b.bottom, fn: () => {
      const glow = near && near.n === b.n && w;
      if (w) {
        const art = buildingArt(b.n);
        const ax = b.x - ART.w / 2, ay = b.bottom - art.height + 4;
        ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(b.x, b.bottom + 2, 76, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(art, ax, ay);
        if (glow) { // 문이 빛나요
          const a = 0.35 + 0.25 * Math.sin(t * 6);
          ctx.fillStyle = `rgba(255,216,107,${a})`; ctx.beginPath(); ctx.ellipse(b.x, b.bottom - 16, 30, 30, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255,138,61,${a})`; ctx.beginPath(); ctx.ellipse(b.door.x, b.door.y, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
        }
        // 간판
        ctx.fillStyle = '#5B3A24'; ctx.fillRect(b.x - 3, b.door.y + 6, 6, 14);
        overlay.push(() => label(`${b.n}  ${w.title}`, b.x, b.door.y + 26, { size: 18, bg: glow ? '#FFE3BF' : '#FFFFFF', border: glow ? PAL.accent : 'rgba(20,24,50,.18)', maxW: 190 }));
        // 인기 마당: 깃발 + 반짝이
        if (topNos.has(b.n)) {
          const fx = b.x + 62, fy = b.bottom - 136, wave = Math.sin(t * 5) * 3;
          ctx.fillStyle = '#3A3F5C'; ctx.fillRect(fx, fy, 3, 40);
          ctx.fillStyle = '#FF3D6E'; ctx.beginPath(); ctx.moveTo(fx + 3, fy); ctx.quadraticCurveTo(fx + 18, fy + 4 + wave, fx + 30, fy + 6); ctx.lineTo(fx + 3, fy + 16); ctx.fill();
          for (let i = 0; i < 4; i++) { const p = (t * 0.7 + i / 4) % 1, sx = b.x - 60 + i * 38, sy = b.bottom - 120 - p * 30; ctx.fillStyle = `rgba(255,230,120,${1 - p})`; ctx.fillRect(sx - 1, sy - 5, 3, 11); ctx.fillRect(sx - 5, sy - 1, 11, 3); }
        }
      } else {
        const art = lotArt();
        ctx.drawImage(art, b.x - ART.w / 2, b.bottom - art.height + 4);
        overlay.push(() => label(`${b.n}  곧 열려요`, b.x, b.door.y + 26, { size: 15, color: '#6E6A7C', bg: 'rgba(255,255,255,.8)' }));
      }
      if (counts[b.n]) overlay.push(() => label(`🟢 ${counts[b.n]}명 노는 중`, b.x, b.bottom - 150, { size: 15, color: '#FFFFFF', bg: 'rgba(30,122,76,.92)' }));
    } });
  }
  // 사람(동물)들
  const nowMs = Date.now();
  const people = [...state.others.values()].filter((o) => !o.booth).map((o) => ({ ...o, mine: false }));
  if (!state.myBooth) people.push({ x: pos.x, y: pos.y, animal: me.animal, color: me.color, nick: me.nick, mine: true, moving: !!(target || keys.size), dir: myDir, emo: myEmo && myEmo.until > nowMs ? myEmo : null });
  for (const p of people) things.push({ y: p.y, fn: () => {
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
    if (p.mine) { ctx.strokeStyle = PAL.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, 26, 9, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.imageSmoothingEnabled = false;
    drawAvatar(ctx, p.animal, p.color, p.x, p.y, 5, { dir: p.dir || 'down', frame: Math.floor(walkT / 0.14) % 2, moving: !!p.moving });
    ctx.imageSmoothingEnabled = true;
    label(p.mine ? `나 · ${p.nick}` : p.nick, p.x, p.y - 84, { size: 15, color: p.mine ? '#FFFFFF' : '#2E2A3B', bg: p.mine ? PAL.accent : 'rgba(255,255,255,.94)', maxW: 160 });
    if (p.emo && EMOTES[p.emo.k]) bubble(EMOTES[p.emo.k], p.x + 30, p.y - 112, (nowMs - (p.emo.since || nowMs)) / 1000);
  } });
  things.sort((a, b) => a.y - b.y).forEach((k) => k.fn());
  overlay.forEach((fn) => fn());

  // ---- 화면에 붙은 것(HUD) ----
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = state.others.size + 1;
  const sm = VIEW_W < 700;
  ctx.font = `${sm ? 17 : 22}px Jua, system-ui, sans-serif`;
  const hot = state.top[0] ? `🔥 인기 ${state.top[0].no}번 ${state.top[0].title}` : '🔥 오늘 인기: 아직 없어요';
  const hudText = `🎪 우리 반 놀이마당   🟢 함께 ${n}명`;
  const hw = Math.max(ctx.measureText(hudText).width, ctx.measureText(hot).width) + 32;
  const hudW = Math.min(hw, sm ? VIEW_W - MINI.w - 46 : 560);
  ctx.fillStyle = PAL.hud; rr(ctx, 12, 12, hudW, sm ? 58 : 72, 16); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(12, 12, hudW - 8, 72); ctx.clip();
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(sm ? `🟢 함께 ${n}명` : hudText, 26, sm ? 30 : 36);
  ctx.font = `${sm ? 14 : 18}px Jua, system-ui, sans-serif`; ctx.fillStyle = '#FFD86B'; ctx.fillText(hot.length > 30 ? hot.slice(0, 29) + '…' : hot, 26, sm ? 54 : 64);
  ctx.restore();
  MINI.x = VIEW_W - MINI.w - 20; MINI.y = 20;
  drawMinimap(ctx, MINI.x, MINI.y, MINI.w, MINI.h, { me: pos, others: [...state.others.values()], byNo: state.byNo, top: topNos });

  // 문 앞 큰 단추
  const w = near && state.byNo.get(near.n);
  const enter = $('#enter');
  if (w && !state.room) {
    const txt = `🚪 ${near.n}번 마당 들어가기 · ${counts[near.n] || 0}명 노는 중`;
    if (enter.textContent !== txt) enter.textContent = txt;
    enter.dataset.n = String(near.n); enter.hidden = false;
  } else if (!enter.hidden) enter.hidden = true;
  const hint = w ? `${near.n}번 마당 「${w.title}」 앞이에요 — 아래 단추나 Enter·스페이스로 들어가요` : DEFAULT_HINT;
  if (hintText !== hint && !state.room) { hintText = hint; $('#hint').textContent = hint; }
}
const DEFAULT_HINT = '길이나 건물을 누르면 걸어가요 · 화살표 키로도 걸어요 · 아래 이모션으로 인사해요';
let hintText = DEFAULT_HINT;

// ---------- 걷기 ----------
let last = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t; walkT += dt;
  if (!state.room) {
    const dir = { x: (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0), y: (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0) };
    if (dir.x || dir.y) { target = null; pendingBooth = 0; }
    const r = step(pos, { target, dir }, dt);
    if (r.moved) myDir = facing(r.x - pos.x, r.y - pos.y, myDir);
    pos = { x: r.x, y: r.y };
    if (r.arrived || r.stuck) {
      target = null;
      if (pendingBooth) { const n = pendingBooth; pendingBooth = 0; const d = nearDoor(pos); if (d && d.n === n) openRoom(n); }
    }
  }
  for (const o of state.others.values()) {
    const dx = o.tx - o.x, dy = o.ty - o.y;
    o.moving = Math.hypot(dx, dy) > 2; if (o.moving) o.dir = facing(dx, dy, o.dir);
    o.x += dx * Math.min(1, dt * 6); o.y += dy * Math.min(1, dt * 6);
  }
  draw(t / 1000);
  requestAnimationFrame(frame);
}
function screenPt(ev) { const r = map.getBoundingClientRect(); return { x: ((ev.clientX - r.left) / r.width) * VIEW_W, y: ((ev.clientY - r.top) / r.height) * VIEW_H }; }
function toWorld(ev) { const s = screenPt(ev); return toWorldPt(cam, s.x, s.y); }
function walkTo(p) {
  const n = boothAt(p.x, p.y) || (nearDoor(p) ? nearDoor(p).n : 0);
  if (n) {
    if (!state.byNo.get(n)) { $('#hint').textContent = `${n}번 마당은 아직 비어 있어요`; return; }
    target = { ...BOOTHS[n - 1].door }; pendingBooth = n;
  } else { target = p; pendingBooth = 0; }
}
map.addEventListener('pointerdown', (ev) => {
  if (state.room) return;
  map.focus();
  const s = screenPt(ev);
  if (s.x > MINI.x && s.x < MINI.x + MINI.w && s.y > MINI.y && s.y < MINI.y + MINI.h) { // 미니맵을 누르면 그곳으로
    walkTo({ x: ((s.x - MINI.x) / MINI.w) * W, y: ((s.y - MINI.y) / MINI.h) * H }); return;
  }
  walkTo(toWorld(ev));
});
$('#enter').addEventListener('click', () => { const n = Number($('#enter').dataset.n); if (n && state.byNo.get(n)) openRoom(n); });
// 이모션(글 채팅 없이 정해진 5개만)
document.querySelectorAll('#emotes button').forEach((btn) => btn.addEventListener('click', () => {
  const k = btn.dataset.k; if (!EMOTES[k]) return;
  myEmo = { k, since: Date.now(), until: Date.now() + EMOTE_MS };
  syncPresence(true);
  map.focus();
}));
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
    state.works = r.works; state.top = r.top;
    state.byNo = new Map(r.works.filter((w) => w.no >= 1 && w.no <= MAX_BOOTHS).map((w) => [w.no, w]));
    paintSide();
    if (!r.works.length) notice(store.mode === 'local' ? '이 기기에 올린 작품이 없어요. 선생님 화면(teacher.html)에서 .ent 파일을 올려 주세요.' : '아직 걸린 작품이 없어요. 선생님이 작품을 올리면 마당이 열려요.');
    else if (store.showingExamples) notice(`예시 작품 ${r.works.length}개가 걸려 있어요 (${r.works.map((w) => w.no + '번 ' + w.title).join(' · ')}). 마당에 들어가 바로 해 보세요 — 선생님이 작품을 올리면 그 작품으로 바뀌어요.`);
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
    const got = await store.work(w.id);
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
  try { const r = await store.like(w.id, SID); if (r.top) { state.top = r.top; } else await loadWorks(); paintSide(); } catch (e) { notice('👍를 보내지 못했어요: ' + e.message); }
};

// ---------- 함께 보기 ----------
let busy = false, fails = 0;
async function syncPresence(force = false) {
  if ((busy && !force) || document.hidden || store.mode !== 'server') { paintSide(); return; }
  busy = true;
  try {
    const r = await store.presence({ sid: SID, nick: me.nick, animal: me.animal, color: me.color, x: Math.round(pos.x), y: Math.round(pos.y), booth: state.myBooth, emo: myEmo && myEmo.until > Date.now() ? myEmo.k : '' });
    fails = 0;
    const seen = new Set();
    for (const o of r.others || []) {
      seen.add(o.sid);
      const cur = state.others.get(o.sid);
      const animal = o.animal, color = COLORS[o.color] ? o.color : 'orange';
      const emo = EMOTES[o.emo] ? o.emo : '';
      const keep = cur && cur.emo && cur.emo.k === emo && cur.emo.until > Date.now();
      const em = emo ? (keep ? cur.emo : { k: emo, since: Date.now(), until: Date.now() + EMOTE_MS }) : null;
      if (cur) Object.assign(cur, { nick: o.nick, animal, color, tx: o.x, ty: o.y, booth: o.booth || 0, emo: em });
      else state.others.set(o.sid, { sid: o.sid, nick: o.nick, animal, color, x: o.x, y: o.y, tx: o.x, ty: o.y, booth: o.booth || 0, emo: em, dir: 'down' });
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
window.__pg = { state, me, get pos() { return pos; }, get cam() { return cam; }, openRoom, closeRoom, player, walkTo };

await loadWorks();
syncPresence();
requestAnimationFrame(frame);
