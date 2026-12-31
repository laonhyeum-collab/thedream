// 🎡 에듀랜드 — 정문 → 광장 → 구역 → 놀이 → 다시 그 자리. 로그인이 없고, 이름이나 기록을 받지 않아요
import { ZONES, KINDS, merge } from './catalog.js';
import { openWorld } from './world.js';
import { island, zonePlace, EASELS } from './places.js';
import { calmOn, setCalmOn } from '../../../hub/3d/toy.js';
const $ = (s) => document.querySelector(s), ROOT = new URL('../../../', import.meta.url).href, PUB = document.documentElement.hasAttribute('data-pub'), esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let W = null, apps = [], zone = '', spot = '', kidNo = 0, calm = calmOn(), making = 0, riding = false, shutDown = false, started = false; const pic = (a) => `${ROOT}thumbs/${a.id}.jpg`, inZone = (z) => apps.filter((a) => a.on && a.zone === z);
try { kidNo = +(sessionStorage.getItem('eduland.kid') || 0) % 6; } catch { /* 처음 모습 */ }
const zoneOf = (id) => ZONES.find((z) => z.id === id), guide = (t, btn, fn) => { const g = $('#guide'); g.replaceChildren(); if (!t) return; g.append(Object.assign(document.createElement('span'), { textContent: t })); if (btn) { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: btn }); b.onclick = fn; g.append(b); } };
const setCalm = (v) => { calm = v; $('#calm').setAttribute('aria-pressed', v); }; setCalm(calm); $('#calm').onclick = () => { setCalm(!calm); setCalmOn(calm); };
// ---------- 어디로 ----------
async function go(z = '', at = '', map = false) {
  const my = ++making; $('#load').classList.remove('off'); shut(); guide(''); W?.end(); W = null; zone = z; spot = at; const Z = zoneOf(z), picks = Z ? [...inZone(z)].sort((a, b) => b.star - a.star).slice(0, EASELS).map((a) => ({ ...a, img: pic(a) })) : [], place = Z ? zonePlace(Z, picks) : island; $('#where').textContent = Z ? Z.name : '에듀랜드'; $('#what').textContent = Z ? Z.about : ''; $('#back').hidden = !Z; document.body.classList.toggle('inzone', !!Z); $('#map').hidden = !started; mapped(map && started); document.title = Z ? Z.name + ' · 에듀랜드' : '에듀랜드';
  // 새 그림판을 깔아요(앞 장면의 3D 를 깨끗이 비워 느린 태블릿도 가볍게)
  const old = $('#cv'), cv = old.cloneNode(); old.replaceWith(cv); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 20))); if (document.fonts) await document.fonts.load('40px Jua', '에듀랜드블록앤비트숫자성비밀의숲책마을세계시장로봇연구소피아노공방축제무대광장으로가나다ABCㄱㄴ123456789+×=').catch(() => {});
  let w; try { w = await openWorld(cv, place, { kid: kidNo, tags: $('#tags'), at, map, calm: () => calm, door: () => !started, idle: () => $('#sheet').hidden && !riding, stop: () => riding, onNear: near, onArrive: (k) => { near(k); act(k); }, onPick: pick, onFriend: (n) => guide(`${n}이(가) 따라와요!`.replace('이(가)', /[가-힣]$/.test(n) && (n.charCodeAt(n.length - 1) - 44032) % 28 ? '이' : '가')) }); } catch (e) { console.warn(e); return flat(); }
  if (my !== making) return w.end(); W = w; window.__edu = { W, go, get zone() { return zone; }, place }; $('#load').classList.add('off'); if (started && !map) near(at);
}
function near(k) { spot = k; if (!started) return; if (!k) return guide(zone ? '그림판이나 건물로 가서 놀이를 골라요' : '가고 싶은 곳으로 걸어가 봐요'); if (k === 'out') return guide('광장으로 돌아갈까요?', '나가기', () => act(k)); if (k === 'all') return guide(zoneOf(zone).say, '놀이 고르기', () => act(k)); if (!zone) { const z = zoneOf(k); return guide(`${z.name} · ${z.about}`, '들어가기', () => act(k)); } const a = pickAt(k); guide(a.name, '놀기', () => act(k)); }
const pickAt = (k) => [...inZone(zone)].sort((a, b) => b.star - a.star)[+k.slice(1)];
function act(k) { if (k === 'out') return go('', zone); if (k === 'all') return sheet(zone); if (!zone) return go(k); ride(pickAt(k)); }
// ---------- 지도: 같은 섬을 멀리서 봐요 ----------
function mapped(v) { $('#map').textContent = v ? '걸어가기' : '지도'; $('#map').setAttribute('aria-pressed', v); if (v) guide('가고 싶은 곳을 눌러요'); }
$('#map').onclick = () => { if (zone) return go('', zone, true); if (!W) return; const v = !W.over; W.map(v); mapped(v); if (!v) near(W.near); };
function pick(k) { if (shutDown) return; if (!started) return enter(k); if (zone) return; W.put(k); W.map(false); mapped(false); act(k); }
$('#back').onclick = () => go('', zone);
// ---------- 놀이 고르기 ----------
function shut() { $('#sheet').hidden = true; $('#sheet').replaceChildren(); }
function sheet(id, kind = '') {
  const z = zoneOf(id), L = inZone(id), ks = [...new Set(L.map((a) => a.kind))], now = kind || (L.length > 12 && ks.length > 1 ? ks[0] : ''), box = $('#sheet'); box.hidden = false; box.style.setProperty('--z', z.color);
  box.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="${z.name}"><header><h2>${z.name}</h2><p>${z.say}</p><button type="button" id="shut">닫기</button></header>${now ? `<div class="kinds">${ks.map((k) => `<button type="button" data-k="${k}" aria-pressed="${k === now}">${KINDS[k]}</button>`).join('')}</div>` : ''}${L.length ? `<div class="apps">${L.filter((a) => !now || a.kind === now).sort((a, b) => b.star - a.star).map((a) => `<button type="button" class="app" data-id="${a.id}"><img src="${pic(a)}" alt="" loading="lazy">${a.star ? '<em>추천</em>' : ''}<b>${esc(a.name)}</b></button>`).join('')}</div>` : '<p class="none">곧 새로운 놀이가 열려요</p>'}</div>`;
  $('#shut').onclick = shut; box.onclick = (e) => { if (e.target === box) shut(); }; box.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => sheet(id, b.dataset.k); }); box.querySelectorAll('.app').forEach((b) => { b.querySelector('img').onerror = (e) => { e.target.onerror = null; e.target.src = `${ROOT}site/thumbs/${b.dataset.id}.jpg`; }; b.onclick = () => ride(apps.find((a) => a.id === b.dataset.id)); }); $('#shut').focus({ preventScroll: true });
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden) shut(); });
// ---------- 놀이 열기: 이 안에서 열리고, 언제든 하던 자리로 돌아와요 ----------
function ride(a) {
  if (!a || riding) return; riding = true; const f = document.createElement('div'); f.className = 'ride'; f.innerHTML = `<header><button type="button">에듀랜드로 돌아가기</button><b>${esc(a.name)}</b></header><iframe title="${esc(a.name)}" allow="fullscreen; autoplay; microphone; camera"></iframe>`; const fr = f.querySelector('iframe'), out = () => { if (!riding) return; riding = false; f.remove(); W?.cheer(); $('#guide').querySelector('button')?.focus({ preventScroll: true }); }; f.querySelector('button').onclick = out; document.body.append(f); fr.src = new URL(a.path, ROOT).href;
  fr.addEventListener('load', () => { try { const p = fr.contentWindow.location.pathname; if (/\/games\/(eduland|play-yard)\//.test(p) || p === new URL(ROOT).pathname) out(); } catch { /* 다른 곳 */ } });   // 놀이 안에서 홈으로 나가도 공원이 겹쳐 열리지 않아요
}
// ---------- 입체 화면이 안 되는 기기 ----------
function flat() { $('#load').classList.add('off'); $('#door').hidden = true; $('#tags').innerHTML = ''; $('#map').hidden = $('#back').hidden = true; guide(''); const d = document.createElement('div'); d.className = 'apps'; d.style.cssText = 'position:fixed;inset:84px 0 0;z-index:3'; d.innerHTML = ZONES.map((z) => `<button type="button" class="app" data-z="${z.id}"><img src="img/${z.id}.webp" alt=""><b>${z.name} · ${z.about}</b></button>`).join(''); d.querySelectorAll('[data-z]').forEach((b) => { b.onclick = () => sheet(b.dataset.z); }); document.body.append(d); }
// ---------- 시작 ----------
function kids() { $('#kids').replaceChildren(...Array.from({ length: 6 }, (_, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<img src="${ROOT}hub/3d/kids/${i}.webp" alt="${i + 1}번 캐릭터">`; b.setAttribute('aria-pressed', i === kidNo); b.onclick = () => { kidNo = i; kids(); }; return b; })); } kids();
function enter(k = '') { started = true; try { sessionStorage.setItem('eduland.kid', kidNo); } catch { /* 이번만 */ } $('#door').hidden = true; go(typeof k === 'string' ? k : ''); } $('#enter').onclick = () => enter();
async function list() { if (!PUB) return merge({ list: merge(null).map((a) => `${a.id}|${a.zone}|1`) }); try { const d = await (await fetch('/api/home')).json(); shutDown = !d.edu?.open; return merge(d.edu); } catch { return merge(null); } }   // 만드는 중에는 모두 보여요. 공개용에서는 관리자 앱에서 켠 것만
list().then((l) => { apps = l; if (shutDown) { $('#kids').hidden = true; $('#enter').hidden = true; $('#door p:not(.brand)').textContent = '놀이공원을 꾸미고 있어요. 곧 만나요!'; } go('', '', true); });
