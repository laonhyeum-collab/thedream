// 🙂 마이페이지 — 로그인한 아이가 쪽지를 읽고 선생님께 쓰고, 자료를 받아요
import { Account } from '../account.js';
import { ensureLook, openMaker } from '../look.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const when = (iso) => (iso ? new Date(iso).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const size = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB');
function say(el, t, bad) { el.textContent = t; el.className = 'say' + (bad ? ' bad' : ''); }

let D = { seen: '', msgs: [], files: [] }, reId = '';

async function start() {
  const me = await Account.require({ app: '마이페이지', guest: false });
  $('#where').textContent = [`🙂 ${me.loginId}`, me.school, me.className].filter(Boolean).join(' · ');
  let look = await ensureLook(me);
  $('#buddy').setAttribute('code', look);
  $('#lookEdit').onclick = async () => { look = await openMaker(me, look) || look; $('#buddy').setAttribute('code', look); };
  $('#out').hidden = false;
  await load();
}
async function load() {
  say($('#say'), '불러오는 중…');
  try {
    D = await Account.call({ action: 'myPage' });
    $('#main').hidden = false; say($('#say'), '');
    paint();
    Account.call({ action: 'mySeen' }).catch(() => {});
  } catch (e) {
    say($('#say'), e.message, true);
    if (/다시 로그인/.test(e.message)) { Account.logout(); setTimeout(() => location.reload(), 1200); }
  }
}
const isNew = (x) => !D.seen || x.at > D.seen;
function paint() {
  const nm = D.msgs.filter((m) => m.from === 't' && isNew(m)).length, nf = D.files.filter(isNew).length;
  $('#nMsg').hidden = !nm; $('#nMsg').textContent = nm;
  $('#nFile').hidden = !nf; $('#nFile').textContent = nf;
  paintMsgs(); paintFiles();
}
function paintMsgs() {
  const box = $('#msgList'), byId = new Map(D.msgs.map((m) => [m.id, m]));
  if (!D.msgs.length) { box.innerHTML = '<p class="empty">아직 쪽지가 없어요</p>'; return; }
  box.replaceChildren(...D.msgs.map((m) => {
    const el = document.createElement('div'), t = m.from === 't', re = m.re && byId.get(m.re);
    el.className = 'item ' + (t ? 't' : 'me');
    el.innerHTML = `<div class="who">${t ? '<b>🧑‍🏫 선생님</b>' : '<b>✏️ 나 → 선생님</b>'}<span>${esc(when(m.at))}</span>${t && m.to === 'me' ? '<span class="only">나에게만</span>' : ''}${t && isNew(m) ? '<span class="new">새 쪽지</span>' : ''}</div>
      ${re ? `<div class="who">↪ 「${esc(re.text.slice(0, 30))}」에 답장</div>` : ''}<div class="text">${esc(m.text)}</div>
      ${t ? '<button class="small" type="button">답장하기</button>' : ''}`;
    const b = $('button', el);
    if (b) b.onclick = () => { reId = m.id; $('#reTip').hidden = false; $('#reTip').innerHTML = `↪ 「${esc(m.text.slice(0, 24))}」에 답장해요 <button type="button">취소</button>`; $('#reTip button').onclick = clearRe; $('#askText').focus(); scrollTo({ top: 0, behavior: 'smooth' }); };
    return el;
  }));
}
function clearRe() { reId = ''; $('#reTip').hidden = true; }
function paintFiles() {
  const box = $('#fileList');
  if (!D.files.length) { box.innerHTML = '<p class="empty">아직 받은 자료가 없어요</p>'; return; }
  box.replaceChildren(...D.files.map((f) => {
    const el = document.createElement('div');
    el.className = 'item file';
    el.innerHTML = `<span class="ic">${f.kind === 'link' ? '🔗' : '📄'}</span><div class="body"><b>${esc(f.title)}</b><div class="note">${esc(f.note || '')} ${f.kind === 'file' ? esc(size(f.size)) : '링크'} · ${esc(when(f.at))} ${f.mine ? '<span class="only">나에게만</span>' : ''}${isNew(f) ? '<span class="new">새 자료</span>' : ''}</div></div>`
      + (f.kind === 'link' ? `<a class="get" target="_blank" rel="noopener noreferrer" href="${esc(f.url)}">열기</a>` : '<button class="get" type="button">받기</button>');
    const g = $('button.get', el);
    if (g) g.onclick = async () => {
      g.disabled = true; g.textContent = '받는 중…';
      try {
        const r = await Account.call({ action: 'myFile', id: f.id }, 120000);
        const bin = atob(r.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([u8], { type: r.mime || 'application/octet-stream' }));
        const a = Object.assign(document.createElement('a'), { href: url, download: r.name || f.title }); document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        g.textContent = '받았어요';
      } catch (e) { g.textContent = '다시 받기'; say($('#say'), e.message, true); }
      finally { g.disabled = false; }
    };
    return el;
  }));
}
document.querySelectorAll('.tabs button').forEach((b) => { b.onclick = () => { document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b)); $('#t-msgs').hidden = b.dataset.t !== 'msgs'; $('#t-files').hidden = b.dataset.t !== 'files'; }; });
$('#ask').onsubmit = async (e) => {
  e.preventDefault();
  const text = $('#askText').value.trim(); if (!text) return say($('#askSay'), '쪽지 내용을 써 주세요', true);
  const b = $('#ask .go'); b.disabled = true; say($('#askSay'), '보내는 중…');
  try {
    const r = await Account.call({ action: 'myMsgSend', text, re: reId });
    D.msgs.unshift({ id: r.msg.id, from: 'me', to: 'me', text: r.msg.text, re: r.msg.re, at: r.msg.at });
    $('#askText').value = ''; clearRe(); paint(); say($('#askSay'), '선생님께 보냈어요 💌');
  } catch (e) { say($('#askSay'), e.message, true); }
  finally { b.disabled = false; }
};
$('#out').onclick = () => { Account.logout(); location.reload(); };
$('#homeLink').href = new URL('../voyage/' + location.search, location.href).href;
start();
