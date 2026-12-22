// 🗺️ 오늘 수업 — 나라(특강은 계절) 맵 위 장소를 차례로: 활동지 → 수업 앱 → 항구(배 출발)
// 문제·앱·나라는 주차 내용 파일(hub/course/world/wNN.js)에서 와요. 이 코드는 그대로예요.
import { Account } from '../account.js';
import '../../friends/friends.js';
import { HUB_APPS, appById, classLink } from '../apps.js';
import { createWorld } from './scene3d.js';
import { today, myClass, paint, sayHello, loadTrip, saveTrip, SEASON_NAME, nextHtml, guide } from './world.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hubQ = new URLSearchParams(location.search).get('hub') || '';
function toast(t) { const el = Object.assign(document.createElement('p'), { className: 'toast', textContent: t }); document.body.append(el); setTimeout(() => el.remove(), 3200); }

const me = await Account.require({ app: '오늘 수업', guest: false });
let cls = await myClass();
const T = await today(cls), C = T.content, regular = T.kind === 'regular';
const wk = 'w' + (T.week || 0);
let trip = await loadTrip(me); trip[wk] = trip[wk] || {}; trip.stamps = trip.stamps || [];
paint(T.theme);
$('#loading').remove();

const SPOTS = [
  { id: 'sheet', x: -5, z: 6, label: '📝 활동지' },
  { id: 'app', x: 5.5, z: 5.5, label: '💻 수업 앱' },
  { id: 'puzzle', x: 8.5, z: 9.5, label: '🧩 퍼즐 섬', color: 0xF29E7C },
  ...(regular ? [{ id: 'port', x: 0, z: 11.5, label: '⛵ 항구', color: 0xD9604C }] : []),
];
const W = createWorld($('#map'), T.theme, { port: regular, spots: SPOTS, dist: 42, still: true });
$('#flag').innerHTML = T.theme.flag || '';
$('#place').textContent = regular ? `${T.week}주차 · ${T.theme.name} · ${C.title}` : `${SEASON_NAME[T.season] || ''} 특강 · ${C.title}`;
$('#home').href = new URL('./' + location.search, location.href).href;
$('#hud').hidden = false;
sayHello('lesson');

// ---------- 이름표 ----------
const pins = new Map();
for (const s of SPOTS) {
  const b = Object.assign(document.createElement('button'), { className: 'pin', type: 'button' });
  b.onclick = () => ACT[s.id]();
  $('#pins').append(b); pins.set(s.id, { b, s });
}
function label() {
  const n = C.sheet.length, got = (trip[wk].answers || []).filter((x) => x != null).length;
  const set = (id, html, cls = '') => { const p = pins.get(id); if (p) { p.b.innerHTML = html; p.b.className = 'pin ' + cls; } };
  set('sheet', `📝 활동지 ${trip[wk].done ? '✔' : `<span class="n">${got}/${n}</span>`}`, trip[wk].done ? 'done' : '');
  set('app', `💻 <span class="lg">${esc((curApp() || { name: '수업 앱' }).name)}</span><span class="sh">수업 앱</span>`);
  set('puzzle', '🧩 퍼즐 섬 <small>곧 열려요</small>', 'lock');
  say(tip());
  if (regular) set('port', trip[wk].sailed ? '⛵ 출발했어요 ✔' : cls && cls.port ? '⛵ 항구 — 출발!' : '⛵ 항구 🔒', trip[wk].sailed ? 'done' : cls && cls.port ? '' : 'lock');
}
const say = guide();
W.onFrame(() => { for (const { b, s } of pins.values()) { const p = W.spot(s.id); if (!p) continue; b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; b.style.visibility = p.back ? 'hidden' : 'visible'; } });
label();

// 안내 친구(동물)가 지금 할 일을 알려 줘요
function tip() {
  if (!trip[wk].done) return '📝 활동지부터 풀어 봐요!';
  if (!regular) return '💻 수업 앱에서 만들어 봐요!';
  if (trip[wk].sailed) return '여권 도장을 받았어요! ' + nextHtml(T.week, true);
  if (cls && cls.port) return '⛵ 항구가 열렸어요! 배를 타러 가요';
  return '💻 수업 앱에서 만들어 봐요! 다 하면 선생님이 항구를 열어 줘요';
}

// 항구가 열렸는지 30초마다 봐요(선생님 「수업 마침」)
setInterval(async () => { try { const c = await myClass(); if (c) { cls = c; label(); } } catch { /* 다음에 */ } }, 30000);

// ---------- 창 ----------
function sheet(html) {
  const el = document.createElement('div'); el.className = 'sheet';
  el.innerHTML = `<div class="box">${html}</div>`;
  el.onclick = (e) => { if (e.target === el) el.remove(); };
  document.body.append(el); return el;
}
function curApp() {
  const id = C.app || (cls && cls.apps && cls.apps[0]) || '';
  return appById(id);
}
async function save() { try { await saveTrip(me, trip); } catch (e) { toast('저장하지 못했어요: ' + e.message); } }

const ACT = {
  sheet() {
    const ans = trip[wk].answers = trip[wk].answers || [];
    const open = () => C.sheet.findIndex((_, k) => ans[k] == null);
    let i = Math.max(0, open());
    const el = sheet('');
    const show = () => {
      const Q = C.sheet[i];
      el.firstChild.innerHTML = `<div class="dots">${C.sheet.length > 1 ? C.sheet.map((_, k) => `<i class="${ans[k] != null ? 'on' : ''}"></i>`).join('') : ''}</div>
        <h2>📝 ${i + 1}번 문제</h2><p class="q">${esc(Q.q)}</p>
        <div class="choices">${Q.choices.map((c, k) => `<button class="choice${ans[i] === k ? (Q.answer < 0 || Q.answer === k ? ' ok' : ' no') : ''}" data-k="${k}">${esc(c)}</button>`).join('')}</div>
        <p class="soft" id="fb"></p>`;
      el.querySelectorAll('.choice').forEach((b) => { b.onclick = async () => {
        const k = +b.dataset.k, right = Q.answer < 0 || Q.answer === k;
        b.classList.add(right ? 'ok' : 'no');
        if (!right) { $('#fb', el).textContent = '다시 생각해 봐요!'; return; }
        ans[i] = k; $('#fb', el).textContent = '맞았어요! 🎉';
        el.querySelectorAll('.choice').forEach((x) => (x.disabled = true));
        await new Promise((r) => setTimeout(r, 700));
        const next = open();
        if (next >= 0) { i = next; return show(); }
        trip[wk].done = true; save(); label();
        el.firstChild.innerHTML = `<ttok-friend size="110" key="world-guide" mood="cheer"></ttok-friend><h2>활동지 끝! 🎉</h2><p class="soft">이제 💻 수업 앱으로 가요</p><button class="go" id="toApp">수업 앱 열기</button>`;
        $('#toApp', el).onclick = () => { el.remove(); ACT.app(); };
      }; });
    };
    show();
  },
  app() {
    const a = curApp();
    if (!a) return toast('오늘은 수업 앱이 없어요');
    location.href = classLink(a, Account.classCode(), hubQ);
  },
  puzzle() { toast('🧩 퍼즐 섬은 곧 열려요'); },
  async port() {
    if (trip[wk].sailed) return stampSheet(true);
    if (!cls || !cls.port) return toast('선생님이 「수업 마침」을 누르면 배가 떠나요');
    for (const p of pins.values()) p.b.style.display = 'none';
    await W.sail();
    trip[wk].sailed = true;
    if (!trip.stamps.includes(T.theme.id)) trip.stamps.push(T.theme.id);
    save(); label();
    stampSheet(false);
  },
};
function stampSheet(again) {
  const el = sheet(`<h2>${again ? '여권 도장' : '⛵ 출발!'}</h2><div class="stamp"><div>${T.theme.flag || ''}${esc(T.theme.name)}<br><small>${T.week}주차</small></div></div>
    <div class="next">${nextHtml(T.week)}</div><p class="soft">모은 도장 ${trip.stamps.length}개</p>
    <button class="go" id="ok">좋아요</button>`);
  $('#ok', el).onclick = () => { el.remove(); for (const p of pins.values()) p.b.style.display = ''; label(); };
}
