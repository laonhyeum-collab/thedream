// ⛵ 배 타고 세계 여행 — 학생 화면. 로그인 → 지도 → 나라(활동지 · 함께 하기 · 퍼즐 · 항구) → 출항, 자유 놀이, 내 여권
//   나라 순서 map-data.js · 풍경 lands.js · 퍼즐 puzzle-data.js · 차시 내용 hub/course/world/wNN.js · 저장 state.js
//   학교와 반, 이번 주 나라, 여는 앱은 선생님 교실 관리에서만 바꿔요
import { Account } from '../account.js';
import { appById, FREE_APPS, HUB_APPS, classLink, SITE_ROOT } from '../apps.js';
import { WEEKS, SPECIAL } from '../course/world/index.js';
import { ensureLook, openMaker, lookColors } from '../look.js';
import { lookPhoto } from '../3d/photo.js';
import { PORTS, portOf, px, pz } from './map-data.js';
import { isCalm, setCalm } from './scene.js';
import { harbor, voyage } from './harbor.js';
import { world } from './world.js';
import { SEASON, seasonShore, falling } from './lands.js';
import { Book, solve, solved, sail, canSail, hasPuzzle, stamped } from './state.js';
import { KINDS } from './puzzle-data.js';
import { openPuzzle } from './puzzles.js';
import { passport } from './passport.js';
import { ic, emblem, flag, esc } from './icons.js';

const $ = (q, el = document) => el.querySelector(q), scene = $('#scene'), ui = $('#ui'), over = $('#over'), small = () => innerWidth <= 700;
const SEASON_NAME = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
const seasonNow = () => { const m = new Date().getMonth() + 1; return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; };
const LAST = 'bb.voyage.last', remember = (w) => { try { localStorage.setItem(LAST, String(w)); } catch { /* 괜찮아요 */ } }, recall = () => { try { return +localStorage.getItem(LAST) || 1; } catch { return 1; } };
let E = null, me = null, cls = null, book = null, trip = null, look = '', mail = 0, view = '', here = 1, timer = 0;

// ---------- 공통 ----------
function stage(make) { E?.end(); E = null; scene.replaceChildren(); try { E = make(); } catch (e) { console.warn(e); E = null; } document.body.classList.toggle('calm', isCalm()); return E; }
function toast(t) { document.querySelectorAll('.toast').forEach((x) => x.remove()); const el = Object.assign(document.createElement('p'), { className: 'toast', textContent: t }); el.setAttribute('role', 'status'); document.body.append(el); setTimeout(() => el.remove(), 3600); }
function sheet(html, { close = true } = {}) { const b = document.createElement('div'); b.className = 'veil'; b.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; if (close) b.onclick = (e) => { if (e.target === b) b.remove(); }; over.append(b); return b; }
const on = (q, f, el = ui) => { const b = $(q, el); if (b) b.onclick = f; };
const special = () => cls?.kind === 'special', season = () => (special() && SEASON[cls.season] ? cls.season : seasonNow()), week = () => Math.max(1, Math.min(30, cls?.week || 1));
const placeName = (p) => `${p.name} ${p.port}`;
const sheetTitle = (p) => (p.home ? '한국 인천' : placeName(p));
let ping = ''; function hello(place) { if (ping === place) return; ping = place; Account.call({ action: 'hello', place }).catch(() => {}); }
const top = (left) => `<div class="top">${left}<span class="sp"></span><button class="bt" id="tMail" type="button" aria-label="쪽지">${ic.mail}<span class="hide">쪽지</span>${mail ? `<i>${mail}</i>` : ''}</button><button class="bt navy" id="tPass" type="button" aria-label="내 여권">${ic.pass}<span class="hide">내 여권</span></button></div>`;
const wireTop = () => { on('#tMail', () => openPass('mail')); on('#tPass', () => openPass('pass')); };
async function content() { if (special()) return (await SPECIAL()).default; return here in WEEKS ? (await WEEKS[here]()).default : { week: here, sheet: [], app: '', title: '' }; }

// ---------- 로그인 ----------
function login() {
  view = 'login'; clearInterval(timer); const w = recall(), p = portOf(w), m = small();
  stage(() => harbor(scene, p, { flag: false, cam: m ? { az: 0.1, el: 0.12, d: 74, x: -1, y: -7 } : { az: 0.1, el: 0.12, d: 64, x: innerWidth / innerHeight < 1.45 ? 3.6 : 1, y: 6 }, ship: m ? [-9, 27, 0.2, 0.72] : [-13.5, 26, 0.2, 0.92], quay: m ? [[3.6, 0.2, 0], [6.4, 0.4, -0.2]] : [[2.8, 0.2, 0.1], [5.6, 0.4, -0.1]] }));
  ui.innerHTML = `<div class="logo"><img src="../../home/img/icon.png" alt="">블록앤비트</div><button class="bt quiet" id="quiet" type="button" aria-pressed="${isCalm()}">편안한 화면</button><div class="chip port">${flag(p.cc)}${p.name} ${p.port}항</div>
  <main class="boarding"><div class="cover">${emblem}<div><h1>배에 타요</h1><p>아이디를 쓰고 세계 여행을 떠나요</p></div></div>
  <form id="lf"><div class="f"><label for="bbId">아이디</label><input id="bbId" maxlength="20" placeholder="예: 별빛07" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
  <div class="f"><label for="bbPin">비밀번호 (숫자)</label><input id="bbPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="10" autocomplete="new-password"><button class="eye" id="eye" type="button" aria-label="비밀번호 보기" aria-pressed="false">${ic.eye}</button></div>
  <button class="bt gold go" id="bbGo">들어가기</button><p class="help" id="bbSay" aria-live="polite">잊어버렸으면 선생님께 말해요</p></form></main>`;
  const id = $('#bbId'), pin = $('#bbPin'), say = $('#bbSay'), tell = (t, bad) => { say.textContent = t; say.className = 'help' + (bad ? ' bad' : ''); };
  pin.oninput = () => { const v = pin.value.replace(/\D/g, ''); if (v !== pin.value) pin.value = v; };
  on('#eye', () => { const s = pin.type === 'password'; pin.type = s ? 'text' : 'password'; $('#eye').setAttribute('aria-pressed', s); });
  on('#quiet', () => { setCalm(!isCalm()); if (E) E.quiet = isCalm(); $('#quiet').setAttribute('aria-pressed', isCalm()); document.body.classList.toggle('calm', isCalm()); });
  $('#lf').onsubmit = async (e) => {
    e.preventDefault(); if (!id.value.trim() || !pin.value) return tell('아이디와 비밀번호를 넣어 주세요', true); $('#bbGo').disabled = true; tell('배에 타는 중이에요');
    try { const r = await Account.login(id.value.trim(), pin.value); document.activeElement?.blur(); if (r.pick) { me = await Account.require({ app: '배 여행', guest: false }); } else me = r; await enter(); }
    catch (x) { tell(x.message, true); if ($('#bbGo')) $('#bbGo').disabled = false; }
  };
}

// ---------- 들어온 뒤 ----------
async function enter() {
  const d = await Account.classList(); cls = (d.classes || []).find((c) => c.code === Account.classCode()) || null;
  book = new Book(me); let told = false; book.onFail = () => { if (!told) { told = true; toast('인터넷이 느려요. 이 기기에 적어 두고 다시 저장할게요'); setTimeout(() => { told = false; }, 60000); } };
  trip = await book.load(); look = await ensureLook(me) || '00000000'; if (!special()) remember(week());
  here = week(); special() ? land() : map(); clearInterval(timer); timer = setInterval(refresh, 30000); refreshMail();
}
async function refreshMail() { try { const d = await Account.call({ action: 'myPage' }), n = [...d.msgs.filter((x) => x.from === 't'), ...d.files].filter((x) => !d.seen || x.at > d.seen).length; if (n !== mail) { mail = n; const b = $('#tMail'); if (b) { b.querySelector('i')?.remove(); if (n) b.insertAdjacentHTML('beforeend', `<i>${n}</i>`); } } } catch { /* 다음에 */ } }
// 30초마다: 선생님이 이번 주 나라를 바꾸거나 「수업 마침」을 누르면 화면도 따라가요
async function refresh() {
  if (document.hidden) return; const place = { map: 'home', land: 'lesson', free: 'plaza' }[view] || 'home'; Account.call({ action: 'hello', place }).catch(() => {}); refreshMail();
  try { const old = week(), port = cls?.port, d = await Account.classList(), c = (d.classes || []).find((x) => x.code === Account.classCode()); if (!c) return; cls = c;
    if (special()) return; if (week() !== old) { remember(week()); const was = here; toast(`${sheetTitle(portOf(week()))}에 도착했어요`); if (view === 'map' && !over.childElementCount) { here = week(); map(); } else if (was === old) here = old; } else if (port !== c.port && view === 'land' && !over.childElementCount) steps(await content()); } catch { /* 다음에 */ }
}
const done = (w) => trip['w' + w] || {};

// ---------- 지도 ----------
function map(all = false) {
  view = 'map'; hello('home'); const w = week(), p = portOf(w), gone = done(w).sailed && w < 30, nx = portOf(w + 1), m = small(), sp = gone ? nx : p;
  stage(() => world(scene, w, { sailed: gone, near: !all, pin: all ? 0.95 : 0.62, ship: all ? 0.3 : 0.2, flag: all ? 1.5 : 1 }));
  const whole = () => { const a = innerWidth / innerHeight; return { az: 0, el: 1, d: Math.max(84, 192 / a), x: 0, y: 0, z: small() ? 6 : 3 }; };
  if (E) { const [x, z, q] = E.here, cx = gone ? q.x : (x + q.x) / 2, cz = gone ? q.z : (z + q.z) / 2; E.go(all ? (m ? { az: 0, el: 0.85, d: 74, x: x, y: 0, z: 4 } : whole()) : m ? { az: -0.06, el: 0.72, d: 31, x: cx, y: -2.2, z: cz } : { az: -0.08, el: 0.62, d: 25, x: cx - 1.8, y: 0, z: cz + 1.6 }, true); tapMap(w); }
  ui.innerHTML = top(`<button class="bt" id="tAll" type="button">${all ? ic.ship : ic.map}${all ? '배로 가기' : '전체 지도'}</button>`)
    + (all ? `<p class="chip" style="position:fixed;left:50%;bottom:20px;translate:-50% 0;z-index:2">다녀온 나라를 누르면 다시 가 볼 수 있어요</p>` : `<section class="card here"><div class="row">${flag(sp.cc)}<div><p class="sm">${gone ? '다음 나라로 가는 길이에요' : w === 1 ? '여기서 배가 떠나요' : w === 30 ? '세계를 한 바퀴 돌아 도착했어요' : `${w}번째 나라에 도착했어요`}</p><p class="big">${sheetTitle(sp)}</p></div></div><button class="bt gold go" id="goLand" type="button">${gone ? `${p.name} 다시 보기` : '오늘 수업 시작'}</button></section>
    <div class="side"><button class="bt" id="goFree" type="button">${ic.play}자유 놀이</button></div>`);
  on('#tAll', () => map(!all)); on('#goLand', () => { here = w; land(); }); on('#goFree', free); wireTop();
}
function tapMap(w) {   // 다녀온 나라의 항구를 톡 누르면 그 나라로
  let d = null; E.canvas.addEventListener('pointerdown', (e) => { d = [e.clientX, e.clientY]; });
  E.canvas.addEventListener('pointerup', (e) => { if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 8) return; let best = null, near = 46; PORTS.slice(0, w).forEach((p) => { const [x, z] = spot(p); for (const y of [1.3, 3]) { const q = E.at(x, y, z), r = Math.hypot(q.x - e.clientX, q.y - e.clientY); if (!q.back && r < near) { near = r; best = p; } } }); if (best) { here = best.week; land(); } });
}
const spot = (p) => [px(p.at[1]), pz(p.at[0])];

// ---------- 나라 ----------
async function land() {
  view = 'land'; hello('lesson'); const C = await content(), p = portOf(here), m = small(), s = SEASON[season()];
  if (special()) shoreScene({ cam: m ? { az: 0.16, el: 0.2, d: 50, x: 0, y: 0 } : { az: 0.16, el: 0.15, d: 40, x: 1, y: 3.4 } });
  else stage(() => harbor(scene, p, { mine: look, cam: m ? { az: 0.06, el: 0.12, d: 70, x: 3.6, y: -0.6 } : { az: 0.08, el: 0.12, d: 56, x: 2, y: 4 }, ship: m ? [-8, 28, 0.2, 0.7] : [-15, 27, 0.2, 0.85], quay: m ? [[2.6, 0.5, 0.1, 'cheer'], [5.2, 0.3, -0.1]] : [[3.4, 0.7, 0.1, 'cheer'], [6.2, 0.2, 0], [9, 0.5, -0.2]], flag: m ? [8.2, 1.4, 18.4] : [12.5, 1.4, 18.4] }));
  if (view !== 'land') return;
  ui.innerHTML = top(`<span class="chip">${special() ? `${SEASON_NAME[season()]} 특강` : flag(p.cc) + sheetTitle(p)}</span>${special() ? `<button class="bt" id="tFree" type="button">${ic.play}<span class="hide">자유 놀이</span></button>` : `<button class="bt" id="tMap" type="button" aria-label="지도">${ic.map}<span class="hide">지도</span></button>`}`) + '<nav class="steps" id="steps"></nav>';
  on('#tMap', () => { here = week(); map(); }); on('#tFree', free); wireTop(); steps(C);
}
// 나라 화면의 칸: 교안에서 고른 것(content.steps)만. 안 골랐으면 있는 것 모두
function plan(C) {
  const p = portOf(here), app = appById(C.app || (cls?.apps || [])[0]), have = { sheet: !!C.sheet?.length, together: !!app, puzzle: !special() && hasPuzzle(p), port: !special() };
  return { app, list: (C.steps || ['sheet', 'together', 'puzzle', 'port']).filter((k) => have[k]) };
}
function steps(C) {
  const box = $('#steps'); if (!box) return; const p = portOf(here), { app, list } = plan(C), t = done(special() ? 0 : here), n = solved(trip, p.id), got = (t.answers || []).filter((x) => x != null).length, open = here < week() || canSail(trip, p, cls?.port && here === week());
  const S = { sheet: [t.done, 'pen', '활동지', t.done ? '다 풀었어요' : got ? `${got}문제 풀었어요` : `${C.sheet?.length}문제가 있어요`], together: [t.app, 'face', '함께 하기', app?.name], puzzle: [n === 4, 'puz', `${p.name} 퍼즐`, n === 4 ? '도장을 받았어요' : n ? `${n}단계까지 풀었어요` : '4단계 풀면 도장'], port: [t.sailed, 'ship', p.home ? '여행 마치기' : '항구로 가기', t.sailed ? (p.home ? '세계 여행을 마쳤어요' : '다음 나라로 떠났어요') : open ? (p.home ? '여권을 완성해요' : '배가 떠날 준비를 했어요') : hasPuzzle(p) ? '도장을 받으면 출발' : '수업이 끝나면 출발'] };
  const next = list.find((k) => !S[k][0] && (k !== 'port' || open));
  box.innerHTML = list.map((k) => { const [ok, i, a, b] = S[k]; return `<button class="st ${ok ? 'done' : k === next ? 'on' : k === 'port' && !open ? 'lock' : ''}" data-k="${k}" type="button">${ic[ok ? 'ok' : i]}<span><b>${esc(a)}</b><span>${esc(b)}</span></span></button>`; }).join('');
  box.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => ({ sheet: () => work(C), together: () => { (trip['w' + (special() ? 0 : here)] ||= {}).app = true; book.save(); inApp(classLink(app, Account.classCode(), new URLSearchParams(location.search).get('hub') || ''), app.name, () => steps(C)); }, puzzle: () => puzzles(C), port: () => depart(C, open) })[b.dataset.k](); });
}
function work(C) {   // 활동지
  const key = 'w' + (special() ? 0 : here), t = (trip[key] ||= {}), ans = (t.answers ||= []), empty = () => C.sheet.findIndex((_, i) => ans[i] == null); let i = Math.max(0, empty()); const b = sheet(''), box = b.firstChild;
  b.addEventListener('click', (e) => { if (e.target === b) steps(C); });
  const show = () => {
    const Q = C.sheet[i]; box.innerHTML = `<div class="dots">${C.sheet.map((_, k) => `<i class="${ans[k] != null ? 'on' : ''}"></i>`).join('')}</div><h2>${i + 1}번</h2><p class="q">${esc(Q.q)}</p><div class="choices">${Q.choices.map((c, k) => `<button type="button" data-k="${k}" class="${ans[i] === k ? 'ok' : ''}">${esc(c)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p>`;
    box.querySelectorAll('[data-k]').forEach((c) => { c.onclick = async () => {
      const k = +c.dataset.k; if (Q.answer >= 0 && Q.answer !== k) { c.classList.add('no'); $('.fb', box).textContent = '다시 생각해 봐요'; return; }
      ans[i] = k; c.classList.add('ok'); box.querySelectorAll('button').forEach((x) => { x.disabled = true; }); $('.fb', box).textContent = '맞았어요!'; const n = empty(); if (n < 0) t.done = true; book.save(); await new Promise((r) => setTimeout(r, 750)); if (!b.isConnected) return; if (n >= 0) { i = n; return show(); }
      E?.party?.(); box.innerHTML = `<h2>활동지를 다 풀었어요</h2><button class="bt gold go" type="button">좋아요</button>`; $('.go', box).onclick = () => { b.remove(); steps(C); }; steps(C);
    }; });
  }; show();
}
function puzzles(C) {   // 퍼즐 4단계 고르기: 앞 단계를 풀면 다음이 열려요
  const p = portOf(here), id = p.id, b = sheet(`<h2>${p.name} 퍼즐</h2><p class="sm">네 단계를 풀면 국기 도장을 받아요</p><div class="choices" style="margin-top:14px">${KINDS.map((k, i) => { const ok = trip.pz?.[id]?.[k.id]; return `<button type="button" data-k="${k.id}" class="${ok ? 'ok' : ''}">${i + 1}단계 · ${k.name}${ok ? ' · 풀었어요' : ''}</button>`; }).join('')}</div>`);
  b.querySelectorAll('[data-k]').forEach((x) => { x.onclick = () => { b.remove(); play(x.dataset.k); }; });
  function play(kind) {
    const z = document.createElement('div'); z.className = 'pz'; over.append(z); const out = () => { z.remove(); steps(C); };
    openPuzzle(id, kind, { box: z, back: () => { out(); puzzles(C); }, win: () => {
      if (!z.isConnected) return; const stampNow = solve(trip, p, kind); book.save(); out(); E?.party?.(); if (stampNow) return stampSheet(p, () => steps(C));
      const left = KINDS.find((k) => !trip.pz[id][k.id]), s = sheet(`<h2>풀었어요!</h2><p class="q">${solved(trip, id)}단계까지 왔어요</p>${left ? '<button class="bt gold go" id="nx" type="button">다음 퍼즐</button>' : ''}<button class="bt" id="no" type="button">나라로 가기</button>`); on('#nx', () => { s.remove(); play(left.id); }, s); on('#no', () => s.remove(), s);
    } });
  }
}
function stampSheet(p, then) { const s = sheet(`<img class="fl slam" src="${new URL(`./flags/${p.cc}.webp`, import.meta.url).href}" alt=""><h2>${p.home ? '세계 여행을 마쳤어요' : `${p.name} 도장을 받았어요`}</h2><p class="q">여권에 도장이 ${trip.stamps.length}개 모였어요</p><button class="bt gold go" type="button">좋아요</button>`, { close: false }); $('.go', s).onclick = () => { s.remove(); then(); }; }
async function depart(C, open) {
  const p = portOf(here), t = done(here); if (t.sailed && here < 30) return here === week() ? goSea(p) : toast('이미 다녀온 나라예요. 지도에서 배를 찾아봐요');
  if (!open) return toast(hasPuzzle(p) ? '퍼즐을 다 풀면 배가 떠나요. 선생님이 수업을 마쳐도 떠나요' : '선생님이 수업을 마치면 배가 떠나요');
  const st = sail(trip, p); book.save(); if (p.home) { E?.party?.(); return stampSheet(p, () => openPass('pass')); }
  $('#steps').style.visibility = 'hidden'; await E?.sail?.(); if (view !== 'land') return; st ? stampSheet(p, () => goSea(p)) : goSea(p);
}

// ---------- 출항: 다음 나라 알려 주기 ----------
function goSea(p) {
  view = 'sea'; const n = portOf(p.week + 1), m = small();
  stage(() => voyage(scene, { mine: look, wake: true, turn: 0.42, face: 0.35, deck: [[1.8, 1.8, 'cheer'], [-0.4, 1.7, 'cheer'], [-4.4, 1.9, 'talk'], [6.1, 1, 'point']], cam: m ? { az: 0.25, el: 0.2, d: 58, x: 1, y: 4 } : { az: 0.25, el: 0.2, d: 40, x: 1, y: 7 } }));
  ui.innerHTML = `<section class="card next">${flag(n.cc)}<div><p class="sm">다음 나라</p><p class="big">${sheetTitle(n)}</p></div></section><div class="corner"><button class="bt gold go" id="seaMap" type="button">지도 보기</button></div>`; on('#seaMap', () => { here = week(); map(); });
}

// ---------- 자유 놀이 ----------
function shoreScene(o) { const id = season(), s = SEASON[id]; let fall = null; stage(() => voyage(scene, { sky: s.sky, sea: s.sea, mine: look, turn: 0.3, deck: [[1.8, 1.7, 'cheer'], [-0.4, 1.6, 'jump'], [-4.4, 1.9, 'cheer'], [6.1, 1, 'talk']], shore: (g) => { seasonShore(g, id); fall = falling(g, id); }, frame: (T) => fall?.(T), ...o })); }
function free() {
  view = 'free'; hello('plaza'); const m = small(), id = season(), list = FREE_APPS.filter((a) => (!cls?.free || cls.free.includes(a.id)) && (!a.season || a.season === id));
  shoreScene({ cam: m ? { az: 0.16, el: 0.18, d: 72, x: 0, y: -5.5 } : { az: 0.16, el: 0.15, d: 38, x: 6.5, y: 5 } });
  ui.innerHTML = top(`<span class="chip">${ic.play}자유 놀이</span><button class="bt" id="tMap" type="button" aria-label="${special() ? '수업' : '지도'}">${special() ? ic.pen : ic.map}<span class="hide">${special() ? '수업으로' : '지도'}</span></button>`) + (list.length ? `<div class="apps">${list.map((a) => `<button type="button" data-a="${a.id}"><img src="${SITE_ROOT}thumbs/${a.id}.jpg" alt="">${esc(a.name)}</button>`).join('')}</div>` : '<p class="wait">지금은 열린 놀이가 없어요</p>');
  ui.querySelectorAll('.apps img').forEach((i) => { i.onerror = () => { i.onerror = null; i.src = `${SITE_ROOT}site/thumbs/${i.closest('button').dataset.a}.jpg`; }; });   // 배포 전에는 site/ 안에 있어요
  ui.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { const a = list.find((x) => x.id === b.dataset.a); inApp(new URL(a.path, SITE_ROOT).href, a.name, () => {}); }; });
  on('#tMap', () => { here = week(); special() ? land() : map(); }); wireTop();
}
// 앱을 이 화면 안에서 열어요: 언제든 위쪽 단추로 배에 돌아와요. 그동안 배 장면은 꺼서 앱이 느려지지 않아요
function inApp(url, name, then) {
  const again = view, f = document.createElement('div'); f.className = 'inapp'; f.innerHTML = `<header><button class="bt gold" type="button">${ic.ship}배로 돌아가기</button><span class="hide">${esc(name)}</span></header><iframe title="${esc(name)}" allow="fullscreen; autoplay; microphone; camera; clipboard-write"></iframe>`; over.append(f); E?.end(); E = null; $('iframe', f).src = url;
  $('button', f).onclick = () => { f.remove(); then(); again === 'free' ? free() : again === 'land' ? land() : map(); };
}

// ---------- 여권 ----------
function openPass(tab) {
  passport(over, { tab, me, cls, trip, look, week: week(), special: special(), apps: HUB_APPS.filter((a) => (cls?.apps || []).includes(a.id)), calm: isCalm(), photo: (c) => lookPhoto(c, lookColors(c)),
    nick: (v) => { trip.nick = v; book.save(); }, seen: () => { mail = 0; $('#tMail i')?.remove(); }, toast,
    dress: async () => { look = (await openMaker(me, look)) || look; return look; }, setCalm: (v) => { setCalm(v); if (E) E.quiet = v; document.body.classList.toggle('calm', v); },
    visit: (w) => { here = w; land(); }, redraw: () => { if (view === 'land') land(); }, out: () => { Account.logout(); location.reload(); } });
}

// ---------- 시작 ----------
let turned = innerWidth > innerHeight; addEventListener('resize', () => { const t = innerWidth > innerHeight; if (t === turned || over.childElementCount) return; turned = t; if (view === 'map') map(); else if (view === 'land') land(); else if (view === 'free') free(); });
me = Account.current();
if (!me) login();
else enter().catch((e) => {
  if (/다시 로그인/.test(e.message)) { Account.logout(); return login(); }
  ui.innerHTML = `<section class="wait" style="text-align:center">${esc(e.message)}<br><button class="bt gold" id="retry" type="button" style="margin-top:12px">다시 해 보기</button></section>`; on('#retry', () => location.reload());
});
