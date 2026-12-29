// 🎡 놀이공원 화면: 걸어서 구역으로 → 구역 안 놀이 고르기 → 놀이 열기 → 놀이공원으로 돌아오기. 「한눈에 보기」는 그림 목록
import { ZONES, kindName, playsIn, openPlays } from './zones.js';
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), $ = (s, r = document) => r.querySelector(s), ROOT = new URL('../../../', import.meta.url).href;
export function park({ own, stars, muted }) {
  const all = openPlays(location.search), zones = ZONES.filter((z) => playsIn(z, all).length); let E = null, last = '', on = false, making = 0, list = false, inner = null;
  const card = (a) => `<button type="button" class="pk" data-id="${a.id}"><img alt="" loading="lazy" width="200" height="112" src="${ROOT}thumbs/${a.id}.jpg"><b>${esc(a.name)}</b>${stars(a.id) ? `<small>${stars(a.id)}</small>` : a.tv ? '<small>교실 화면으로 다 같이</small>' : ''}</button>`;
  const wire = (box) => { box.querySelectorAll('.pk img').forEach((i) => { i.onerror = () => { i.onerror = null; i.src = `${ROOT}site/thumbs/${i.closest('.pk').dataset.id}.jpg`; }; }); box.querySelectorAll('.pk').forEach((b) => { b.onclick = () => play(b.dataset.id); }); };
  const guide = (t, k) => { const g = $('#guide'); g.innerHTML = `<p>${t}</p>${k ? '<button type="button" class="btn go" id="inZone">들어가기</button>' : ''}`; if (k) $('#inZone').onclick = () => zone(k); };
  const hello = () => guide(zones.length ? '가고 싶은 곳으로 걸어가 봐요' : '지금은 열린 놀이가 없어요');
  const sheet = $('#zone'), shut = () => { sheet.hidden = true; sheet.replaceChildren(); };
  // 구역 안: 놀이가 많으면 종류별로 나눠 봐요
  function zone(id, kind = '') {
    const z = ZONES.find((x) => x.id === id), L = playsIn(z, all), kinds = z.kinds.filter((k) => L.some((a) => a.kind === k)), now = kind || (L.length > 12 && kinds.length > 1 ? kinds[0] : ''); last = id; sheet.hidden = false;
    sheet.innerHTML = `<div class="zp" role="dialog" aria-modal="true" aria-label="${z.name}"><header><h2>${z.name}</h2><p>${z.say}</p><button type="button" class="btn ghost" id="zShut">나오기</button></header>${now ? `<div class="zk">${kinds.map((k) => `<button type="button" data-k="${k}" aria-pressed="${k === now}">${kindName(k)}</button>`).join('')}</div>` : ''}<div class="pks">${L.filter((a) => !now || a.kind === now).map(card).join('')}</div></div>`;
    $('.zp', sheet).style.setProperty('--z', z.color); $('#zShut').onclick = shut; sheet.onclick = (e) => { if (e.target === sheet) shut(); }; sheet.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => zone(id, b.dataset.k); }); wire(sheet); $('#zShut').focus({ preventScroll: true });
  }
  function play(id) { const a = all.find((x) => x.id === id); if (!a) return; shut(); if (own[id]) return own[id](); open(a); }
  // 다른 놀이는 이 안에서 열어요. 그동안 놀이공원 장면은 꺼 둬요
  function open(a) {
    stop(); const u = new URL(a.path, ROOT), q = new URLSearchParams(location.search); for (const k of ['class', 'hub']) if (q.get(k)) u.searchParams.set(k, q.get(k));
    const f = document.createElement('div'); f.className = 'ride'; f.innerHTML = `<header><button type="button" class="btn go">놀이공원으로</button><b>${esc(a.name)}</b></header><iframe title="${esc(a.name)}" allow="fullscreen; autoplay; microphone; camera; clipboard-write"></iframe>`; document.body.append(f); inner = $('iframe', f); inner.src = u.href;
    inner.addEventListener('load', () => { try { if (new URL(f.querySelector('iframe').contentWindow.location.href).pathname.includes('/games/play-yard/')) $('button', f).click(); } catch { /* 다른 곳 */ } });   // 놀이 안의 「에듀랜드」 단추를 눌러도 놀이공원이 겹쳐 열리지 않아요
    $('button', f).onclick = async (e) => { e.target.disabled = true; await flush(); f.remove(); inner = null; const me = account(); if (me !== who) return location.reload(); show(); };
  }
  const account = () => { try { return JSON.parse(sessionStorage.getItem('bb.account') || '{}').loginId || ''; } catch { return ''; } }, who = account(), flush = () => Promise.race([Promise.resolve().then(() => inner?.contentWindow.bbFlush?.()).catch(() => {}), new Promise((r) => setTimeout(r, 6000))]);
  const mine = window.bbFlush; window.bbFlush = async () => { await flush(); return mine ? mine() : true; };   // 마을로 돌아갈 때 안에서 하던 것까지 저장해요
  function overview() { const box = $('#list'); box.innerHTML = zones.map((z) => `<section><h2>${z.name}</h2><div class="pks">${playsIn(z, all).map(card).join('')}</div></section>`).join('') || '<p class="hint">지금은 열린 놀이가 없어요</p>'; wire(box); }
  function paint() { document.body.classList.toggle('listing', list); $('#list').hidden = !list; $('#parkBox').hidden = list; $('#view').textContent = list ? '놀이공원 보기' : '한눈에 보기'; $('#view').hidden = noGL; if (list) overview(); }
  let noGL = false;
  async function scene() {
    const my = ++making; hello(); let look = ''; const [{ square }, P, L] = await Promise.all([import('../../../hub/voyage/tour/square.js'), import('./park-place.js'), import('../../../hub/look.js')]); try { const { Account } = await import('../../../hub/account.js'), me = Account.current(); if (me) look = await L.loadLook(me); } catch { /* 기본 모습 */ }
    if (my !== making || !on || list) return; try { E = square($('#park'), P.default, { mine: /^\d{8}$/.test(look || '') ? look : '', at: last, tags: $('#labs'), lamps: 8, stops: zones.map((z) => ({ k: z.id, name: z.name })), idle: () => sheet.hidden, onArrive: (k) => zone(k), onClose: (k) => (k ? guide(`${ZONES.find((z) => z.id === k).name} 앞이에요`, k) : hello()) }); } catch (e) { console.warn(e); E = null; }
    if (!E) { noGL = list = true; paint(); } window.__park = { E, zone, play };
  }
  function stop() { making++; E?.end(); E = null; }
  function show() { on = true; document.body.classList.add('inpark'); paint(); if (!list) { stop(); scene(); } }
  $('#view').onclick = () => { list = !list; shut(); paint(); if (list) stop(); else scene(); };
  return { show, hide() { on = false; stop(); shut(); document.body.classList.remove('inpark', 'listing'); }, play, get last() { return last; } };
}
