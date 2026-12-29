// ⛵ 학생 화면. 일반 반 = 배 타고 세계 여행, 특강 반 = 계절 마을 관광(tour/). 로그인 → 지도 → 나라(활동지 · 함께 하기 · 퍼즐 · 항구) → 출항, 자유 놀이, 내 여권
//   나라 순서 map-data.js · 풍경 lands.js · 퍼즐 puzzle-data.js · 차시 내용 hub/course/world/wNN.js · 저장 state.js
//   학교와 반, 이번 주 나라, 여는 앱은 선생님 교실 관리에서만 바꿔요
import { Account } from '../account.js';
import { appById, HUB_APPS, classLink, SITE_ROOT } from '../apps.js';
import { playsOf } from '../plays.js';
import { WEEKS, SPECIAL } from '../course/world/index.js';
import { courseOf, totalOf, lessonNo, lessonName, toolOf, sheetOf } from '../course/special/index.js';
import { ensureLook, openMaker, lookColors } from '../look.js';
import { lookPhoto } from '../3d/photo.js';
import { PORTS, portOf, px, pz } from './map-data.js';
import { isCalm, setCalm } from './scene.js';
import { harbor, voyage } from './harbor.js';
import { isles } from './isles.js';
import { world } from './world.js';
import { SEASON } from './lands.js';
import { Book, solve, solved, sail, canSail, hasPuzzle, stamped } from './state.js';
import { KINDS } from './puzzle-data.js';
import { openPuzzle } from './puzzles.js';
import { passport } from './passport.js';
import { ic, emblem, flag, esc } from './icons.js';
import { PLACES, STREETS } from './tour/places.js';
import { lampsOn, LAMPS } from './tour/path.js';
import { village } from './tour/village.js';
import { entrance } from './tour/tour.js';
import { pickCard } from './tour/cards.js';

const $ = (q, el = document) => el.querySelector(q), scene = $('#scene'), ui = $('#ui'), over = $('#over'), small = () => innerWidth <= 700;
const SEASON_NAME = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
const seasonNow = () => { const m = new Date().getMonth() + 1; return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; };
const LAST = 'bb.voyage.last', remember = (w) => { try { localStorage.setItem(LAST, String(w)); } catch { /* 괜찮아요 */ } }, recall = () => { try { return +localStorage.getItem(LAST) || 1; } catch { return 1; } };
let E = null, me = null, cls = null, book = null, trip = null, look = '', mail = 0, view = '', here = 1, timer = 0, town = null;

// ---------- 공통 ----------
function stage(make) { E?.end(); town?.end(); town = null; E = null; scene.replaceChildren(); try { E = make(); } catch (e) { console.warn(e); E = null; } document.body.classList.toggle('calm', isCalm()); return E; }
function toast(t) { document.querySelectorAll('.toast').forEach((x) => x.remove()); const el = Object.assign(document.createElement('p'), { className: 'toast', textContent: t }); el.setAttribute('role', 'status'); document.body.append(el); setTimeout(() => el.remove(), 3600); }
function sheet(html, { close = true } = {}) { const b = document.createElement('div'); b.className = 'veil'; b.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; if (close) b.onclick = (e) => { if (e.target === b) b.remove(); }; over.append(b); return b; }
const on = (q, f, el = ui) => { const b = $(q, el); if (b) b.onclick = f; };
const special = () => cls?.kind === 'special', season = () => (special() && SEASON[cls.season] ? cls.season : seasonNow()), week = () => (special() ? lessonNo(cls) : Math.max(1, Math.min(30, cls?.week || 1)));
const tripPlace = () => (special() ? PLACES[season()] : null);   // 특강 여행지(다 만든 계절만)
const streetOf = (p) => (special() || p.home ? null : STREETS[p.id]);   // 걸어 다니는 나라(다 만든 나라만)
const placeName = (p) => `${p.name} ${p.port}`;
const sheetTitle = (p) => (p.home ? '한국 인천' : placeName(p));
let ping = ''; function hello(place) { if (ping === place) return; ping = place; greet(place); }
// 지금 같이 들어와 있는 우리 반 친구(별명과 꾸민 모습만)
let mates = []; const greet = (place) => Account.call({ action: 'hello', place }).then((d) => { mates = d.friends || []; town?.friends(mates); }).catch((e) => console.warn(e));
const tb = (id, icon, name, cls = '', n = 0) => `<button class="tb ${cls}" id="${id}" type="button">${ic[icon]}<span>${name}</span>${n ? `<i>${n}</i>` : ''}</button>`;
const top = (title, more = '') => `<div class="top"><span class="chip">${title}</span><span class="sp"></span>${more}${tripPlace() ? tb('tPass', 'home', '내 방', 'green', mail) : tb('tPass', 'pass', '내 여권', 'navy', mail)}${tb('tOut', 'out', '나가기')}</div>`;   // 빨간 숫자 = 새 쪽지·자료
const wireTop = () => { on('#tOut', leave); on('#tPass', () => openPass(mail ? fresh : 'pass')); };   // 새 쪽지가 왔으면 쪽지부터 열려요
const bye = () => (me?.teacher ? null : Promise.race([Account.call({ action: 'hello', place: 'out' }).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]));   // 친구들 마을에서 바로 사라져요
// 나가기 = 로그아웃: 한 번 묻고, 저장을 마친 뒤 첫 화면(로그인)으로 가요
function leave() {
  const b = sheet(`<h2>나갈까요?</h2><p class="q" id="lvSay" aria-live="polite">한 것은 저장돼요. 다음에 아이디로 다시 들어와요.</p><button class="bt gold go" id="lvOk" type="button">나가기</button><button class="bt" id="lvNo" type="button" style="margin-top:12px">계속 하기</button>`);
  let sure = false; on('#lvNo', () => b.remove(), b);
  on('#lvOk', async () => {
    const ok = $('#lvOk', b), say = $('#lvSay', b);
    if (!sure && book) { ok.disabled = true; say.textContent = '저장하고 있어요'; if (!await book.flush()) { sure = true; ok.disabled = false; ok.textContent = '그래도 나가기'; say.textContent = '인터넷이 느려서 아직 다 저장하지 못했어요. 지금 나가면 이 기기에 적어 두고, 이 기기로 다시 들어올 때 저장해요.'; return; } if (!b.isConnected) return; }
    await bye();
    Account.logout(); forget(); location.reload();
  }, b);
}
// 오늘 내용. week: 기록을 적는 칸(열 때의 차시를 그대로 써요 — 중간에 차시가 바뀌어도 다른 칸에 적히지 않아요)
async function content() {
  if (!special()) return here in WEEKS ? { ...(await WEEKS[here]()).default, week: here } : { week: here, sheet: [], app: '', title: '' };
  const c = courseOf(cls), n = week(), v = cls.sheets?.[n] || '', mine = await ownSheet(n, v);   // 특강: 오늘 차시 → 활동지와 수업 앱
  if (!c) { const D = (await SPECIAL()).default; return { ...D, week: n, v: mine ? v : '', want: v, sheet: mine || D.sheet }; }
  const app = toolOf(c, n), L = c.lessons[n - 1]; return { make: app || !L.make ? null : await L.make(), week: n, v: mine ? v : '', want: v, sheet: mine || await sheetOf(c, n), tool: app, say: app?.say, today: lessonName(c, n) };
}
// 선생님이 고쳐 넣은 활동지: 고친 차시(cls.sheets)만 받아 와요. 못 받으면 처음 활동지로 해요
const sheets = {};
async function ownSheet(n, v) {
  if (!v) return null; const k = `${cls.code}.${n}.${v}`; if (k in sheets) return sheets[k];
  for (let i = 0; i < 2; i++) try { const s = (await Account.call({ action: 'mySheet', n }, 12000)).sheet; return (sheets[k] = Array.isArray(s) ? s : null); } catch { /* 한 번 더 */ } return null;
}

// ---------- 로그인 ----------
const KIND = 'bb.trip.kind';   // 지난번에 특강으로 들어왔거나 특강 반 주소로 왔으면 배 대신 마을 입구에서 로그인해요
async function gate() {
  const code = new URLSearchParams(location.search).get('class'); let k = ''; try { k = localStorage.getItem(KIND) || ''; } catch { /* 괜찮아요 */ }
  if (code) try { const c = ((await Account.classList()).classes || []).find((x) => x.code === code); if (c) k = c.kind === 'special' ? (SEASON[c.season] ? c.season : seasonNow()) : ''; } catch { /* 배로 */ }
  const pl = PLACES[k]; if (!pl) return login(); try { const [P, T] = await Promise.all([pl.scene(), pl.text()]); login({ P: P.default, T: T.default }); } catch { login(); }
}
function login(V = null) {
  view = 'login'; clearInterval(timer); const w = recall(), p = portOf(w), m = small(); if (V) document.title = V.T.name;
  stage(() => V ? entrance(scene, V.P, m) : harbor(scene, p, { flag: false, cam: m ? { az: 0.1, el: 0.12, d: 74, x: -1, y: -7 } : { az: 0.1, el: 0.12, d: 64, x: innerWidth / innerHeight < 1.45 ? 3.6 : 1, y: 6 }, ship: m ? [-9, 27, 0.2, 0.72] : [-13.5, 26, 0.2, 0.92], quay: m ? [[3.6, 0.2, 0], [6.4, 0.4, -0.2]] : [[2.8, 0.2, 0.1], [5.6, 0.4, -0.1]] }));
  ui.innerHTML = `<button class="bt quiet" id="quiet" type="button" aria-pressed="${isCalm()}">편안한 화면</button><div class="chip port">${V ? flag(V.T.cc) + esc(V.T.name) : `${flag(p.cc)}${p.name} ${p.port}항`}</div>
  <main class="boarding ${V ? 'town' : ''}"><div class="cover">${V ? ic.home : emblem}<div><h1>${V ? '마을에 들어가요' : '배에 타요'}</h1><p>${V ? '아이디를 쓰고 여행을 시작해요' : '아이디를 쓰고 세계 여행을 떠나요'}</p></div></div>
  <form id="lf"><div class="f"><label for="bbId">아이디</label><input id="bbId" maxlength="20" placeholder="예: 별빛07" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
  <div class="f"><label for="bbPin">비밀번호 (숫자)</label><input id="bbPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="10" autocomplete="new-password"><button class="eye" id="eye" type="button" aria-label="비밀번호 보기" aria-pressed="false">${ic.eye}</button></div>
  <button class="bt gold go" id="bbGo">들어가기</button><p class="help" id="bbSay" aria-live="polite">잊어버렸으면 선생님께 말해요</p></form></main>`;
  const id = $('#bbId'), pin = $('#bbPin'), say = $('#bbSay'), tell = (t, bad) => { say.textContent = t; say.className = 'help' + (bad ? ' bad' : ''); };
  pin.oninput = () => { const v = pin.value.replace(/\D/g, ''); if (v !== pin.value) pin.value = v; };
  on('#eye', () => { const s = pin.type === 'password'; pin.type = s ? 'text' : 'password'; $('#eye').setAttribute('aria-pressed', s); });
  on('#quiet', () => { setCalm(!isCalm()); if (E) E.quiet = isCalm(); $('#quiet').setAttribute('aria-pressed', isCalm()); document.body.classList.toggle('calm', isCalm()); });
  $('#lf').onsubmit = async (e) => {
    e.preventDefault(); if (!id.value.trim() || !pin.value) return tell('아이디와 비밀번호를 넣어 주세요', true); $('#bbGo').disabled = true; tell(V ? '마을로 가는 중이에요' : '배에 타는 중이에요');
    try { const r = await Account.login(id.value.trim(), pin.value); document.activeElement?.blur(); if (r.pick) { me = await Account.require({ app: V ? V.T.name : '배 여행', guest: false }); } else me = r; await enter(); }
    catch (x) { tell(x.message, true); if ($('#bbGo')) $('#bbGo').disabled = false; }
  };
}

// ---------- 들어온 뒤 ----------
// 한 번 들어온 탭: 앱에서 돌아오거나 새로 고칠 때는 첫 화면을 건너뛰어요
const INSIDE = 'bb.inside', AT = 'bb.inside.at', REST = 30 * 60000, put = (k, v) => { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch { /* 다음에 로그인부터 */ } }, got = (k) => { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } };
const forget = () => put(INSIDE), stay = () => put(AT, String(Date.now()));
// 태블릿을 덮어 두고 30분이 지났으면 다른 아이일 수 있어요: 로그인 화면으로
let away = 0; document.addEventListener('visibilitychange', async () => { if (document.hidden) { away = Date.now(); return; } if (!me || me.teacher || view === 'login' || !away || Date.now() - away < REST) return; await book?.flush(4000); await bye(); Account.logout(); forget(); location.reload(); });
async function enter() {
  put(INSIDE, me.classCode + '.' + me.loginId); stay();
  const d = await Account.classList(); cls = (d.classes || []).find((c) => c.code === Account.classCode()) || null;
  book = new Book(me); let told = false; book.onFail = () => { if (!told) { told = true; toast('인터넷이 느려요. 이 기기에 적어 두고 다시 저장할게요'); setTimeout(() => { told = false; }, 60000); } };
  trip = await book.load(); look = await ensureLook(me) || '00000000'; if (!special()) remember(week()); try { localStorage.setItem(KIND, special() ? season() : ''); } catch { /* 괜찮아요 */ }
  here = week(); special() ? land() : map(); clearInterval(timer); timer = setInterval(refresh, 30000); refreshMail();
}
let fresh = 'mail';   // 새로 온 것이 있는 칸
async function refreshMail() { try { const d = await Account.call({ action: 'myPage' }), isNew = (x) => !d.seen || x.at > d.seen, m = d.msgs.filter((x) => x.from === 't' && isNew(x)).length, n = m + d.files.filter(isNew).length; fresh = m ? 'mail' : 'file'; if (n !== mail) { mail = n; const b = $('#tPass'); if (b) { b.querySelector('i')?.remove(); if (n) b.insertAdjacentHTML('beforeend', `<i>${n}</i>`); } } } catch { /* 다음에 */ } }
// 30초마다: 선생님이 이번 주 나라를 바꾸거나 「수업 마침」을 누르면 화면도 따라가요
async function refresh() {
  if (!document.hidden) stay();
  if (document.hidden) return; const place = { map: 'home', land: 'lesson', free: 'plaza' }[view] || 'home'; greet(place); refreshMail();
  try { const old = week(), port = cls?.port, d = await Account.classList(), c = (d.classes || []).find((x) => x.code === Account.classCode()); if (!c) return; cls = c;
    if (special()) { town?.changed(c); if (view !== 'land' || !day || (week() === day.week && (c.sheets?.[day.week] || '') === day.want) || over.childElementCount || town?.near()) return; const next = week() !== day.week; await land(town ? town.at() : dock); return void toast(next ? '새 차시가 시작됐어요' : '선생님이 활동지를 바꿨어요'); }
    if (town && week() === old) return void town.changed(c); if (week() !== old) { remember(week()); const was = here; toast(`${sheetTitle(portOf(week()))}에 도착했어요`); if (view === 'map' && !over.childElementCount) { here = week(); map(); } else if (was === old) here = old; } else if (port !== c.port && view === 'land' && !over.childElementCount) steps(await content()); } catch { /* 다음에 */ }
}
const done = (w) => trip['w' + w] || {}, sheetDone = (C) => !!done(C.week).done && [C.v || '', C.want || ''].includes(done(C.week).v || '');

// ---------- 지도 ----------
function map(all = false, move = '') {
  if (!all && !move) { const k = 'bb.voyage.seen', w = String(week()); try { if (localStorage.getItem(k) !== w) { move = 'in'; localStorage.setItem(k, w); } } catch { /* 괜찮아요 */ } }
  view = 'map'; hello('home'); const w = week(), p = portOf(w), gone = done(w).sailed && w < 30, nx = portOf(w + 1), m = small(), sp = gone ? nx : p, tags = document.createElement('div'); tags.className = 'pnames';
  stage(() => world(scene, w, { sailed: gone, move, near: !all, names: tags, pin: all ? 0.95 : 0.62, ship: all ? 0.26 : 0.13, flag: all ? 1.3 : 0.75 }));
  const whole = () => { const a = innerWidth / innerHeight; return { az: 0, el: 0.82, d: Math.max(82, 200 / a), x: 0, y: 0, z: small() ? 6 : 3 }; };
  if (E) { const [x, z, q] = E.here, cx = gone ? q.x : (x + q.x) / 2, cz = gone ? q.z : (z + q.z) / 2; E.go(all ? (m ? { az: 0, el: 0.85, d: 74, x: x, y: 0, z: 4 } : whole()) : m ? { az: -0.06, el: 0.72, d: 31, x: cx, y: -2.2, z: cz } : { az: -0.08, el: 0.66, d: 20, x: cx - 1.2, y: 0, z: cz + 1.2 }, true); tapMap(w); }
  ui.innerHTML = top(all ? '전체 지도' : '세계 지도', tb('tAll', all ? 'ship' : 'map', all ? '내 배' : '전체 지도', 'green'))
    + (all ? `<p class="chip" style="position:fixed;left:50%;bottom:20px;translate:-50% 0;z-index:2">다녀온 나라를 누르면 다시 가 볼 수 있어요</p>` : `<section class="card here"><div class="row">${flag(sp.cc)}<div><p class="sm">${gone ? '다음 나라로 가는 길이에요' : w === 1 ? '여기서 배가 떠나요' : w === 30 ? '세계를 한 바퀴 돌아 도착했어요' : `${w}번째 나라에 도착했어요`}</p><p class="big">${sheetTitle(sp)}</p></div></div><button class="bt gold go" id="goLand" type="button">${gone ? `${p.name} 다시 보기` : '오늘 수업 시작'}</button></section>
    <div class="side"><button class="bt" id="goFree" type="button">${ic.play}자유 놀이</button></div>`);
  ui.prepend(tags); on('#tAll', () => map(!all)); on('#goLand', () => { here = w; land(); }); on('#goFree', () => free()); wireTop();
}
function tapMap(w) {   // 다녀온 나라의 항구를 톡 누르면 그 나라로
  let d = null; E.canvas.addEventListener('pointerdown', (e) => { d = [e.clientX, e.clientY]; });
  E.canvas.addEventListener('pointerup', (e) => { if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 8) return; let best = null, near = 46; PORTS.slice(0, w).forEach((p) => { const [x, z] = spot(p); for (const y of [1.3, 3]) { const q = E.at(x, y, z), r = Math.hypot(q.x - e.clientX, q.y - e.clientY); if (!q.back && r < near) { near = r; best = p; } } }); if (best) { here = best.week; land(); } });
}
const spot = (p) => [px(p.at[1]), pz(p.at[0])];

// ---------- 나라: 섬을 돌며 할 일을 해요 ----------
let dock = '';   // 배가 서 있는 섬
const NAME = { sheet: '활동지 섬', together: '함께 섬', puzzle: '퍼즐 섬', port: '항구', free: '놀이 섬' };
async function land(from = '') {
  if (tripPlace()) return visit(from); if (streetOf(portOf(here))) return street(from);
  view = 'land'; dock = from; hello('lesson'); const C = await content(), p = portOf(here); if (view !== 'land') return; day = C;
  ui.innerHTML = top(special() ? `${SEASON_NAME[season()]} 특강` : flag(p.cc) + sheetTitle(p), special() ? '' : tb('tMap', 'map', '지도', 'green')) + '<div class="signs"></div><section class="card guide" id="guide" aria-live="polite"></section>';
  on('#tMap', () => { here = week(); map(); }); wireTop(); const L = stopList(C), n = portOf(Math.min(30, here + 1));
  stage(() => isles(scene, { land: p, season: special() ? season() : '', next: p.home ? 'kr' : n.cc, stops: L, at: dock, mine: look, signs: $('.signs'), onArrive: (k) => { dock = k; open(k, C); } }));
  if (!E) plain(L, C); guide(L);
}
// 나라 화면의 섬: 교안에서 고른 것(content.steps)만. 안 골랐으면 있는 것 모두
function plan(C) {
  const p = portOf(here), app = 'tool' in C ? C.tool : appById(C.app || (cls?.apps || [])[0]), have = { sheet: !!C.sheet?.length, together: !!app, puzzle: !special() && hasPuzzle(p), port: !special() };
  return { app, list: [...(C.steps || ['sheet', 'together', 'puzzle', 'port']).filter((k) => have[k]), ...(special() ? ['free'] : [])] };
}
const canGo = () => here < week() || canSail(trip, portOf(here), cls?.port && here === week());
function stopList(C) {
  const p = portOf(here), { app, list } = plan(C), t = done(C.week), n = solved(trip, p.id), got = (t.answers || []).filter((x) => x != null).length, go = canGo();
  const S = { sheet: [sheetDone(C), sheetDone(C) ? '다 풀었어요' : got ? `${got}문제 풀었어요` : `${C.sheet?.length}문제`], together: [t.app, app?.name], puzzle: [n === 4, n === 4 ? '도장 받았어요' : n ? `4단계 중 ${n}단계` : '4단계 풀면 도장'], port: [t.sailed, t.sailed ? (p.home ? '여행을 마쳤어요' : '떠났어요') : go ? (p.home ? '여권 완성' : '떠날 준비 끝') : hasPuzzle(p) ? '도장 받으면 출발' : '수업 끝나면 출발'], free: [false, '게임하기'] };
  const next = list.find((k) => !S[k][0] && (k !== 'port' || go));
  return list.map((k) => ({ k, name: NAME[k], sub: S[k][1] || '', state: S[k][0] ? 'done' : k === next ? 'on' : k === 'port' && !go ? 'lock' : '' }));
}
// 아래 안내판: 지금 무엇을 하면 되는지 한 줄 + 출발 단추
const SAY = { sheet: '먼저 활동지 섬으로 가서 문제를 풀어요', together: '함께 섬으로 가서 오늘 활동을 해요', puzzle: '퍼즐 섬에서 퍼즐을 풀고 도장을 받아요', port: '항구로 가서 다음 나라로 떠나요', free: '놀이 섬으로 가서 놀아요' };
function guide(L) {
  const g = $('#guide'), n = L.find((s) => s.state === 'on'); if (!g) return;
  g.innerHTML = n ? `<p>${SAY[n.k]}</p><button class="bt gold go" id="gGo" type="button">${ic.ship}${n.name}${n.k === 'port' ? '로' : '으로'} 출발</button>` : `<p>${L.some((s) => s.state === 'lock') ? '잘했어요! 선생님이 수업을 마치면 배가 떠나요' : '모두 했어요! 가고 싶은 섬을 눌러 보세요'}</p>`;
  on('#gGo', () => E ? E.sailTo(n.k) : $(`.signs [data-k=${n.k}]`)?.click());
}
// ---------- 특강: 계절 마을 관광 ----------
let day = null, turnNo = 0;   // 지금 마을에 나온 차시 내용
async function visit(from = '') {
  view = 'land'; dock = from; hello('lesson'); const my = ++turnNo, pl = tripPlace(), [P, X, C] = await Promise.all([pl.scene(), pl.text(), content()]); if (view !== 'land' || my !== turnNo) return; day = C; const T = X.default, { app } = plan(C), t = (trip['w' + C.week] ||= {}); document.title = T.name;
  const list = freeList(), v = village({ T, P: P.default, stage, scene, ui, over, top, wireTop, cls, trip, save: () => book.save(), mine: look, at: from, total: totalDays(), who: me.classCode + '.' + me.loginId, face: () => lookPhoto(look, lookColors(look)), toast,
    today: C.today, workSay: C.make ? '만들기 공방에서 오늘 만들 것을 봐요' : C.say, make: C.make && { ...C.make, img: SITE_ROOT + C.make.img, got: (t.mk ||= []), save: (all) => { if (all) t.app = true; book.save(); } }, app, appDone: () => t.app, sheet: () => ({ n: C.sheet?.length || 0, done: sheetDone(C) }), openSheet: (then) => work(C, then), openApp: () => { t.app = true; book.save(); inApp(classLink(app, Account.classCode(), new URLSearchParams(location.search).get('hub') || ''), app.name, 'work'); },
    free: list.map((a) => ({ k: a.id, name: a.name, img: `${SITE_ROOT}thumbs/${a.id}.jpg` })), thumb: (k) => `${SITE_ROOT}site/thumbs/${k}.jpg`, openFree: (k) => { hello('plaza'); const a = list.find((q) => q.id === k); inApp(new URL(a.path, SITE_ROOT).href, a.name, 'play'); } });
  town = v; v.friends(mates); if (from === 'play') v.play();
}
// ---------- 일반 반: 나라 거리를 걸어요 ----------
async function street(from = '') {
  view = 'land'; dock = from; hello('lesson'); const w = here, p = portOf(w), pl = streetOf(p), [P, X, C] = await Promise.all([pl.scene(), pl.text(), content()]); if (view !== 'land' || here !== w) return; const T = X.default, { app, list } = plan(C), t = () => done(w);
  town = village({ T, P: P.default, stage, scene, ui, over, cls, trip, toast, save: () => book.save(), mine: look, at: from, who: me.classCode + '.' + me.loginId, face: () => lookPhoto(look, lookColors(look)),
    top: (title) => top(title, tb('tMap', 'map', '지도', 'green')), wireTop: () => { wireTop(); on('#tMap', () => { here = week(); map(); }); },
    app: list.includes('together') ? app : null, appDone: () => t().app, sheet: () => ({ n: list.includes('sheet') ? C.sheet.length : 0, done: !!t().done }), openSheet: (then) => work(C, then), openApp: () => open('together', C, 'work'),
    puzzle: list.includes('puzzle') ? { done: () => solved(trip, p.id) === 4, open: () => puzzles(C) } : null, port: { home: p.home, open: canGo, done: () => !!t().sailed, go: () => depart(C, canGo()) } }); town.friends(mates);
}
const totalDays = () => totalOf(cls) || 4;
const freeList = () => playsOf(cls, season());   // 선생님이 교실 관리에서 고른 놀이
function plain(L, C) { $('.signs').classList.add('flat'); $('.signs').innerHTML = L.map((s) => `<button class="sign ${s.state}" data-k="${s.k}" type="button"><b>${esc(s.name)}</b><small>${esc(s.sub)}</small></button>`).join(''); $('.signs').querySelectorAll('button').forEach((b) => { b.onclick = () => { dock = b.dataset.k; open(dock, C); }; }); }   // 입체를 못 그리는 기기
function steps(C) { if (view !== 'land') return; if (town) return town.town(); const L = stopList(C); E?.set ? E.set(L) : plain(L, C); guide(L); }
function open(k, C, back = k) {
  const { app } = plan(C); if (view !== 'land') return;
  ({ sheet: () => work(C), together: () => { (trip['w' + C.week] ||= {}).app = true; book.save(); inApp(classLink(app, Account.classCode(), new URLSearchParams(location.search).get('hub') || ''), app.name, back); }, puzzle: () => puzzles(C), port: () => depart(C, canGo()), free })[k]();
}
function work(C, then = () => steps(C)) {   // 활동지
  const t = (trip['w' + C.week] ||= {}); if ((t.v || '') !== (C.v || '')) { t.answers = []; t.done = false; if (C.v) t.v = C.v; else delete t.v; }   // 선생님이 활동지를 바꿨으면 처음부터
  const ans = (t.answers ||= []), empty = () => C.sheet.findIndex((_, i) => ans[i] == null); let i = Math.max(0, empty()); const b = sheet(''), box = b.firstChild;
  b.addEventListener('click', (e) => { if (e.target === b) then(); });
  const show = () => {
    const Q = C.sheet[i]; box.innerHTML = `<div class="dots">${C.sheet.map((_, k) => `<i class="${ans[k] != null ? 'on' : ''}"></i>`).join('')}</div><h2>${i + 1}번</h2><p class="q">${esc(Q.q)}</p><div class="choices">${Q.choices.map((c, k) => `<button type="button" data-k="${k}" class="${ans[i] === k ? 'ok' : ''}">${esc(c)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p>`;
    box.querySelectorAll('[data-k]').forEach((c) => { c.onclick = async () => {
      const k = +c.dataset.k; if (Q.answer >= 0 && Q.answer !== k) { c.classList.add('no'); $('.fb', box).textContent = '다시 생각해 봐요'; return; }
      ans[i] = k; c.classList.add('ok'); box.querySelectorAll('button').forEach((x) => { x.disabled = true; }); $('.fb', box).textContent = `맞았어요! ${Q.why || ''}`; const n = empty(); if (n < 0) t.done = true; book.save(); if (Q.why) { box.insertAdjacentHTML('beforeend', '<button class="bt gold go" type="button">다음</button>'); $('.go', box).focus({ preventScroll: true }); $('.go', box).scrollIntoView({ block: 'nearest' }); await new Promise((r) => { $('.go', box).onclick = r; }); } else await new Promise((r) => setTimeout(r, 750)); if (!b.isConnected) return; if (n >= 0) { i = n; return show(); }
      E?.party?.(); box.innerHTML = `<h2>활동지를 다 풀었어요</h2><button class="bt gold go" type="button">좋아요</button>`; $('.go', box).onclick = () => { b.remove(); then(); }; if (!town) steps(C);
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
  $('#guide').hidden = true; if ($('.signs')) $('.signs').hidden = true; await E?.leave?.(); if (view !== 'land') return; st ? stampSheet(p, () => goSea(p)) : goSea(p);
}

// ---------- 출항: 다음 나라 알려 주기 ----------
function goSea(p) {
  view = 'sea'; const n = portOf(p.week + 1), m = small();
  stage(() => voyage(scene, { mine: look, wake: true, turn: 0.42, face: 0.35, deck: [[1.8, 1.8, 'cheer']], cam: m ? { az: 0.25, el: 0.2, d: 58, x: 1, y: 4 } : { az: 0.25, el: 0.2, d: 40, x: 1, y: 7 } }));
  ui.innerHTML = `<section class="card next">${flag(n.cc)}<div><p class="sm">다음 나라</p><p class="big">${sheetTitle(n)}</p></div></section><div class="corner"><button class="bt gold go" id="seaMap" type="button">지도 보기</button></div>`; on('#seaMap', () => { here = week(); map(false, 'out'); });
}

// ---------- 자유 놀이: 놀이 하나가 섬 하나 ----------
function free(from = '') {
  view = 'free'; hello('plaza'); const id = season(), list = freeList(), go = (k) => { const a = list.find((x) => x.id === k); inApp(new URL(a.path, SITE_ROOT).href, a.name, k); };
  ui.innerHTML = top(`${ic.play}자유 놀이`, special() ? tb('tMap', 'pen', '수업으로', 'green') : tb('tMap', 'map', '지도', 'green')) + `<div class="signs"></div><section class="card guide one"><p>${list.length ? list.length > 8 ? '하고 싶은 놀이를 눌러요' : '하고 싶은 놀이 섬을 눌러요. 배가 데려다줘요!' : '지금은 열린 놀이가 없어요'}</p></section>`;
  on('#tMap', () => { here = week(); special() ? land('free') : map(); }); wireTop(); if (!list.length) return void stage(() => voyage(scene, { ...SEASON[id], mine: look, cam: { az: 0.16, el: 0.18, d: small() ? 72 : 40, x: 0, y: 3 } }));
  const L = list.map((a) => ({ k: a.id, name: a.name, img: `${SITE_ROOT}thumbs/${a.id}.jpg` })); stage(() => (L.length > 8 ? null : isles(scene, { season: id, stops: L, at: from, mine: look, signs: $('.signs'), onArrive: go })));   // 놀이가 많으면 섬 대신 그림 목록
  if (!E) { $('.signs').classList.add('flat'); $('.signs').classList.toggle('lots', L.length > 8); $('.signs').innerHTML = L.map((s) => `<button class="sign pic" data-k="${s.k}" type="button"><img src="${s.img}" alt="">${esc(s.name)}</button>`).join(''); $('.signs').querySelectorAll('button').forEach((b) => { b.onclick = () => go(b.dataset.k); }); }
  ui.querySelectorAll('.signs img').forEach((i) => { const u = `${SITE_ROOT}site/thumbs/${i.closest('button').dataset.k}.jpg`; i.onerror = () => { i.onerror = null; i.src = u; }; });   // 배포 전에는 site/ 안에 있어요
}
// 앱을 이 화면 안에서 열어요: 언제든 위쪽 단추로 배에 돌아와요. 그동안 배 장면은 꺼서 앱이 느려지지 않아요
function inApp(url, name, from = 'together') {
  const again = view, f = document.createElement('div'); f.className = 'inapp'; f.innerHTML = `<header><button class="bt gold" type="button">${tripPlace() ? ic.home + '마을로 돌아가기' : again === 'land' && town ? ic.home + '거리로 돌아가기' : ic.ship + '배로 돌아가기'}</button><span class="hide">${esc(name)}</span></header><iframe title="${esc(name)}" allow="fullscreen; autoplay; microphone; camera; clipboard-write"></iframe>`; over.append(f); E?.end(); E = null; $('iframe', f).src = url;
  $('button', f).onclick = async () => { const bt = $('button', f); bt.disabled = true; const slow = setTimeout(() => { bt.append(' · 저장하는 중'); }, 400); try { await Promise.race([f.querySelector('iframe').contentWindow.bbFlush?.(), new Promise((r) => setTimeout(r, 6000))]); } catch { /* 앱이 먼저 닫혔어요 */ } clearTimeout(slow); if (!f.isConnected) return; const now = Account.current(); if (!now || now.loginId !== me.loginId) { forget(); return location.reload(); } f.remove();   // 앱 안에서 나갔거나 다른 아이로 들어왔으면 첫 화면부터
    again === 'free' ? free(from) : again === 'land' ? land(from) : map(); };
}

// ---------- 여권 ----------
function openPass(tab) {
  const card = (id, k) => pickCard(me.classCode + '.' + me.loginId, id, k, () => lookPhoto(look, lookColors(look)));
  passport(over, { tab, me, cls, trip, look, week: week(), special: special(), place: special() && tripPlace() ? { ...tripPlace(), lamps: [lampsOn(cls, totalDays()), LAMPS], card } : null, card, streets: special() ? [] : PORTS.filter((p) => p.week <= Math.max(1, week()) && streetOf(p)).map(streetOf), apps: HUB_APPS.filter((a) => (cls?.apps || []).includes(a.id)), calm: isCalm(), photo: (c) => lookPhoto(c, lookColors(c)),
    nick: (v) => { trip.nick = v; book.save(); }, seen: () => { mail = 0; $('#tPass i')?.remove(); }, toast,
    dress: async () => { look = (await openMaker(me, look)) || look; return look; }, setCalm: (v) => { setCalm(v); if (E) E.quiet = v; document.body.classList.toggle('calm', v); },
    visit: (w) => { here = w; land(); }, redraw: () => { if (view === 'land') land(dock); }, out: leave });
}

// ---------- 시작 ----------
let turned = innerWidth > innerHeight; addEventListener('resize', () => { const t = innerWidth > innerHeight; if (t === turned || over.childElementCount) return; turned = t; if (view === 'map') map(); else if (view === 'land') land(dock); else if (view === 'free') free(); });
// 새로 열면 언제나 로그인 화면이에요. 지난 로그인은 지워요(다른 친구 아이디로 들어가지 않게).
// 바로 들어가는 때는 둘뿐: 이 창에서 방금 들어온 아이가 앱에서 돌아오거나 새로 고쳤을 때, 선생님이 교실 관리에서 반을 눌렀을 때
function straight() {
  const from = document.referrer.split(/[?#]/)[0].replace(/index\.html$/, ''), root = new URL(SITE_ROOT, location.href).href, mine = from.startsWith(root) && from !== root;
  if (me.teacher && from === root + 'hub/teacher/' && new URLSearchParams(location.search).has('class')) return true;
  const how = performance.getEntriesByType('navigation')[0]?.type; return got(INSIDE).endsWith('.' + me.loginId) && Date.now() - (+got(AT) || 0) < REST && (how !== 'navigate' || mine);
}
function start() {
  return enter().catch((e) => {
    if (/다시 로그인/.test(e.message)) { Account.logout(); forget(); return gate(); }
    ui.innerHTML = `<section class="wait" style="text-align:center">${esc(e.message)}<br><button class="bt gold" id="retry" type="button" style="margin-top:12px">다시 해 보기</button></section>`; on('#retry', () => location.reload());
  });
}
me = Account.current();
if (me && straight()) start(); else { if (me) { bye(); Account.logout(); forget(); me = null; document.getElementById('bb-teacher')?.remove(); } gate(); }
