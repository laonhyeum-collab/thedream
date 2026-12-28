// 🛂 내 여권: 여권(별명 · 국기 도장 · 푼 퍼즐) · 쪽지 · 자료 받기 · 내 작품 · 꾸미기. 진짜 이름과 사진은 넣지 않아요
import { Account } from '../account.js';
import { PORTS } from './map-data.js';
import { KINDS } from './puzzle-data.js';
import { stamped } from './state.js';
import { ic, flag, esc } from './icons.js';
const when = (t) => (t ? new Date(t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const size = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB');
export const passNo = (id) => '배-' + String([...String(id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 10000).padStart(4, '0');
const ALL = [['pass', 'pass', '여권'], ['card', 'cam', '엽서'], ['mail', 'mail', '쪽지'], ['file', 'file', '자료'], ['art', 'art', '내 작품'], ['face', 'face', '꾸미기']];

export function passport(over, o) {
  const TABS = o.place ? [['pass', 'home', '내 방'], ...ALL.slice(2)] : o.streets?.length ? ALL : ALL.filter(([k]) => k !== 'card');
  const b = document.createElement('div'); b.className = 'veil'; b.innerHTML = `<div class="passwrap ${o.place ? 'room' : ''}" role="dialog" aria-label="${o.place ? '내 방' : '내 여권'}"><div class="book" id="bk"></div><nav class="tabs">${TABS.map(([k, i, n]) => `<button class="bt" data-t="${k}" type="button">${ic[i]}${n}</button>`).join('')}<button class="bt" id="px" type="button">닫기</button></nav></div>`; over.append(b);
  const $ = (q) => b.querySelector(q), bk = $('#bk'); let page = null, look = o.look, cur = '';
  const close = () => { b.remove(); if (look !== o.look) o.redraw(); }; $('#px').onclick = close; b.onclick = (e) => { if (e.target === b) close(); };
  const load = async () => (page ||= await Account.call({ action: 'myPage' }));
  const wide = (html) => { bk.innerHTML = `<section class="pg wide">${html}</section>`; };
  const fail = (e) => { wide(`<p class="q">${esc(e.message)}</p>`); };
  const isNew = (x) => !page.seen || x.at > page.seen;
  const T = {
    async pass() {
      if (o.place) {   // 특강: 내 방 — 마을 등불과 엽서
        const P = (await o.place.text()).default, got = o.trip.tour?.[P.id] || {}, [on, all] = o.place.lamps, L = Object.entries(P.sights); if (cur !== 'pass') return;
        bk.innerHTML = `<section class="pg"><div class="id"><img class="ph" alt="내 캐릭터"><div><small>별명</small><button class="nick" type="button">${esc(o.trip.nick || '별명 짓기')}</button><small>여행하는 곳</small><b>${esc(P.name)}</b></div></div><small style="margin-top:18px;font-size:18px">마을 등불</small><div class="lamps">${Array.from({ length: all }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</div><p class="sm">${on >= all ? '모두 켜졌어요!' : '수업을 마칠 때마다 켜져요'}</p></section>
          <section class="pg"><h2>내 엽서 ${L.filter(([k]) => got[k]).length}장</h2><div class="cards">${L.map(([k, s]) => `<figure class="pcard ${got[k] ? '' : 'no'}" data-c="${k}"><span>${got[k] ? '' : '?'}</span><figcaption>${esc(s.name)}</figcaption></figure>`).join('')}</div></section>`;
        o.photo(look).then((u) => { const i = bk.querySelector('.ph'); if (i && u) i.src = u; }); bk.querySelector('.nick').onclick = nick;
        for (const [k] of L) if (got[k]) o.place.card(P.id, k).then((u) => { const s = bk.querySelector(`[data-c="${k}"] span`); if (s && u) s.outerHTML = `<img src="${u}" alt="">`; }); return;
      }
      const list = PORTS.filter((p) => p.week <= Math.max(o.week, 1)), n = (o.trip.stamps || []).length, count = (k) => PORTS.filter((p) => !p.home && o.trip.pz?.[p.id]?.[k]).length;
      bk.innerHTML = `<section class="pg"><div class="id"><img class="ph" alt="내 캐릭터"><div><small>별명</small><button class="nick" type="button">${esc(o.trip.nick || '별명 짓기')}</button><small>여권 번호</small><b>${passNo(o.me.classCode + o.me.loginId)}</b><small>탄 곳</small><b>부산항</b><small>도장</small><b>${n}개</b></div></div><small style="margin-top:16px;font-size:18px">내가 푼 퍼즐</small><div class="bars">${KINDS.map((k) => `<div>${k.name}<span><i style="width:${count(k.id) / 29 * 100}%"></i></span>${count(k.id)}</div>`).join('')}</div></section>
        <section class="pg"><h2>입국 도장</h2>${o.special ? '<p class="sm" style="margin-top:10px">특강에서는 계절 바다를 여행해요</p>' : `<div class="stamps">${list.map((p) => `<button type="button" data-w="${p.week}" class="${stamped(o.trip, p) ? '' : 'no'}">${flag(p.cc)}${p.home ? '인천 도착' : p.name}</button>`).join('')}</div>`}</section>`;
      o.photo(look).then((u) => { const i = bk.querySelector('.ph'); if (i && u) i.src = u; }); bk.querySelector('.nick').onclick = nick; bk.querySelectorAll('[data-w]').forEach((x) => { x.onclick = () => { b.remove(); o.visit(+x.dataset.w); }; });
    },
    async card() {   // 일반 반: 거리를 걸은 나라에서 찍은 엽서
      const L = (await Promise.all(o.streets.map((s) => s.text()))).map((m) => m.default); if (cur !== 'card') return; const got = (P, k) => o.trip.tour?.[P.id]?.[k];
      wide(`<h2>내 엽서 ${L.reduce((n, P) => n + Object.keys(P.sights).filter((k) => got(P, k)).length, 0)}장</h2>${L.map((P) => `<h3 class="cards-h">${flag(P.cc)}${esc(P.name)}</h3><div class="cards three">${Object.entries(P.sights).map(([k, s]) => `<figure class="pcard ${got(P, k) ? '' : 'no'}" data-c="${P.id}.${k}"><span>${got(P, k) ? '' : '?'}</span><figcaption>${esc(s.name)}</figcaption></figure>`).join('')}</div>`).join('')}`);
      for (const P of L) for (const k in P.sights) if (got(P, k)) o.card(P.id, k).then((u) => { const s = bk.querySelector(`[data-c="${P.id}.${k}"] span`); if (s && u) s.outerHTML = `<img src="${u}" alt="">`; });
    },
    async mail() {
      wide('<p class="sm">쪽지를 가져오고 있어요</p>'); await load(); if (cur !== 'mail') return; let re = '';
      wide(`<h2>선생님과 쪽지</h2><form class="write"><textarea maxlength="300" placeholder="선생님께 쪽지 쓰기" aria-label="쪽지 내용"></textarea><button class="bt gold">보내기</button></form><p class="fb sm" aria-live="polite"></p><div class="list">${page.msgs.length ? page.msgs.map((m) => `<div class="item ${m.from === 't' ? '' : 'mine'}"><div><small>${m.from === 't' ? '선생님' : '나'} · ${esc(when(m.at))}${m.from === 't' && isNew(m) ? '<em>새 쪽지</em>' : ''}</small>${esc(m.text)}</div>${m.from === 't' ? `<button class="bt" data-re="${esc(m.id)}" type="button">답장</button>` : ''}</div>`).join('') : '<p class="sm">아직 쪽지가 없어요</p>'}</div>`);
      Account.call({ action: 'mySeen' }).then(() => o.seen()).catch(() => {}); const t = bk.querySelector('textarea'), say = bk.querySelector('.fb');
      bk.querySelectorAll('[data-re]').forEach((x) => { x.onclick = () => { re = x.dataset.re; say.textContent = '이 쪽지에 답장을 써요'; t.focus(); }; });
      bk.querySelector('form').onsubmit = async (e) => { e.preventDefault(); const text = t.value.trim(); if (!text) return; const g = bk.querySelector('form .bt'); g.disabled = true; try { const r = await Account.call({ action: 'myMsgSend', text, re }); page.msgs.unshift({ id: r.msg.id, from: 'me', to: 'me', text: r.msg.text, re: r.msg.re, at: r.msg.at }); o.toast('선생님께 보냈어요'); T.mail(); } catch (x) { say.textContent = x.message; g.disabled = false; } };
    },
    async file() {
      wide('<p class="sm">자료를 가져오고 있어요</p>'); await load(); if (cur !== 'file') return; Account.call({ action: 'mySeen' }).then(() => o.seen()).catch(() => {});
      wide(`<h2>자료 받기</h2><div class="list">${page.files.length ? page.files.map((f) => `<div class="item"><div>${esc(f.title)}${isNew(f) ? '<em>새 자료</em>' : ''}<small>${esc(f.note || '')} ${f.kind === 'file' ? size(f.size) : '링크'} · ${esc(when(f.at))}</small></div>${f.kind === 'link' ? `<a class="bt gold" target="_blank" rel="noopener noreferrer" href="${esc(/^https?:/.test(f.url) ? f.url : '#')}">열기</a>` : `<button class="bt gold" data-f="${esc(f.id)}" type="button">받기</button>`}</div>`).join('') : '<p class="sm">아직 받은 자료가 없어요</p>'}</div>`);
      bk.querySelectorAll('[data-f]').forEach((x) => { x.onclick = async () => { x.disabled = true; x.textContent = '받는 중'; try { const f = page.files.find((q) => q.id === x.dataset.f), r = await Account.call({ action: 'myFile', id: f.id }, 120000), s = atob(r.data), u8 = Uint8Array.from(s, (c) => c.charCodeAt(0)), u = URL.createObjectURL(new Blob([u8], { type: r.mime || 'application/octet-stream' })), a = Object.assign(document.createElement('a'), { href: u, download: r.name || f.title }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); x.textContent = '받았어요'; } catch (e) { x.textContent = '다시 받기'; o.toast(e.message); } finally { x.disabled = false; } }; });
    },
    async art() {
      wide('<p class="sm">작품을 찾고 있어요</p>'); const L = o.apps.flatMap((a) => (a.lessons || [[a.lesson, '']]).map(([id, n]) => ({ a, id, n }))), got = (await Promise.all(L.map(async (x) => { const r = await Account.call({ action: 'subMine', lesson: x.id }); return r.sub ? { ...x, s: r.sub } : null; }))).filter(Boolean); if (cur !== 'art') return;
      wide(`<h2>내 작품</h2><div class="list">${got.length ? got.map(({ a, n, s }) => `<div class="item"><div>${esc(s.title)}<small>${esc(a.name)}${n ? ' · ' + esc(n) : ''} · ${{ ok: '선생님이 확인했어요', back: '선생님이 다시 보라고 했어요', wait: '선생님이 볼 차례예요' }[s.state] || ''}</small>${s.msg ? `<small>${esc(s.msg)}</small>` : ''}</div></div>`).join('') : '<p class="sm">아직 낸 작품이 없어요</p>'}</div>`);
    },
    async face() {
      wide(`<div class="id" style="align-items:center"><img class="ph" alt="내 캐릭터"><div style="display:grid;gap:12px"><button class="bt gold" id="dr" type="button">내 모습 바꾸기</button><button class="bt" id="nk" type="button">별명 바꾸기</button><button class="bt" id="cm" type="button" aria-pressed="${o.calm}">${o.calm ? '움직이는 화면으로' : '편안한 화면으로'}</button><button class="bt" id="ot" type="button">나가기</button></div></div>`);
      o.photo(look).then((u) => { const i = bk.querySelector('.ph'); if (i && u) i.src = u; }); $('#dr').onclick = async () => { look = await o.dress(); T.face(); }; $('#nk').onclick = nick; $('#cm').onclick = () => { o.calm = !o.calm; o.setCalm(o.calm); T.face(); }; $('#ot').onclick = o.out;
    },
  };
  function nick() {
    wide(`<h2>별명 짓기</h2><p class="sm">진짜 이름 말고 별명을 써요</p><form class="write"><input maxlength="8" value="${esc(o.trip.nick || '')}" aria-label="별명"><button class="bt gold">좋아요</button></form>`); const i = bk.querySelector('input'); i.focus();
    bk.querySelector('form').onsubmit = (e) => { e.preventDefault(); const v = i.value.trim().slice(0, 8); if (v) { o.trip.nick = v; o.nick(v); } go('pass'); };
  }
  function go(k) { cur = k; b.querySelectorAll('[data-t]').forEach((x) => { x.classList.toggle('gold', x.dataset.t === k); x.setAttribute('aria-pressed', x.dataset.t === k); }); T[k]().catch(fail); }
  b.querySelectorAll('[data-t]').forEach((x) => { x.onclick = () => go(x.dataset.t); }); go(o.tab || 'pass');
}
