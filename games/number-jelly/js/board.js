// 숫자 콩콩이 — 모둠 기록판 (태블릿용, 이 기기에만 저장)
import { FLAVORS, MAX, flavorOf, starsOf } from './rules.js';
import { mascot, jelly } from './art.js';

const TEAM_EMO = ['🍓', '🍊', '🍋', '🍈', '🍑', '🍒'];

const KEY = 'number-jelly:board';
const $ = (s) => document.querySelector(s);
const blank = () => ({ team: 0, marks: {}, mine: ['', '', '', '', ''], hist: [], link: null });
let st;
try { st = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { st = blank(); }
let mode = 'x';

// TV의 모둠 QR로 들어오면(#k=…) 이 태블릿을 그 모둠에 연결해요. 새 게임이면 기록판도 새로.
function readLink() {
  const m = location.hash.match(/k=([\w-]+)/);
  if (!m) return;
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))));
    if (o.v !== 1 || !Array.isArray(o.r)) return;
    if (!st.link || st.link.id !== o.id || st.link.t !== o.t) {
      st = { ...blank(), link: o };
      o.r.forEach((rack, i) => { if (i !== o.t) rack.forEach((n) => { st.marks[n] = 'x'; }); });
    }
    history.replaceState(null, '', location.pathname);
  } catch { /* 잘못된 QR은 무시 */ }
}

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* 저장 못 해도 계속 */ } };

function drawOthers() {
  const L = st.link, box = $('#others');
  box.hidden = !L; if (!L) return;
  box.innerHTML = `<h2>👀 모둠 젤리 <small style="font-size:15px;color:var(--soft)">우리 모둠 젤리는 안 보여요</small></h2><div class="tg">${L.r.map((rack, i) => `<div class="tm ${i === L.t ? 'me' : ''}"><b>${TEAM_EMO[i]} ${i === L.t ? '우리' : esc(L.n[i])}</b>${rack.map((n) => (n > 0 ? jelly(n, { size: 44 }) : jelly(null, { flavor: -n - 1, size: 44 }))).join('')}</div>`).join('')}</div>`;
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function drawTeam() {
  if (st.link) { $('#team').hidden = true; $('#title').textContent = `${TEAM_EMO[st.link.t]} ${st.link.n[st.link.t]} 기록판`; return; }
  $('#team').hidden = false;
  $('#team').innerHTML = FLAVORS.map((f, i) => `<button data-i="${i}" class="${i === st.team ? 'on' : ''}" aria-label="${f.name} 모둠">${mascot(i, 46)}</button>`).join('');
  $('#title').textContent = `${FLAVORS[st.team].name} 모둠 기록판`;
}
function drawGrid() {
  let h = `<tr><td></td>${FLAVORS.map((f, i) => `<th>${mascot(i, 46)}${f.name}</th>`).join('')}</tr>`;
  for (let r = 0; r < MAX / 5; r++) {
    h += `<tr><td class="st">${'★'.repeat(starsOf(r * 5 + 1))}</td>`;
    for (let c = 0; c < 5; c++) {
      const n = r * 5 + c + 1, f = FLAVORS[flavorOf(n)];
      h += `<td><button data-n="${n}" class="${st.marks[n] || ''}" style="background:${f.light};border-color:${f.color}" aria-label="${n}">${n}</button></td>`;
    }
    h += '</tr>';
  }
  $('#grid').innerHTML = h;
}
function drawMine() {
  $('#mine').innerHTML = FLAVORS.map((f, i) => `<label>${mascot(i, 42)}<input inputmode="numeric" maxlength="2" data-i="${i}" value="${st.mine[i] || ''}" placeholder="${f.name}"></label>`).join('');
}
const draw = () => { drawTeam(); drawOthers(); drawGrid(); drawMine(); };

$('#team').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; st.team = +b.dataset.i; save(); drawTeam(); };
$('#grid').onclick = (e) => {
  const b = e.target.closest('button[data-n]'); if (!b) return;
  const n = b.dataset.n, cur = st.marks[n] || '';
  st.hist.push([n, cur]); if (st.hist.length > 200) st.hist.shift();
  const next = cur === mode ? '' : mode;
  if (next) st.marks[n] = next; else delete st.marks[n];
  b.className = next; save();
};
$('#mine').oninput = (e) => { const i = e.target.dataset.i; if (i == null) return; e.target.value = e.target.value.replace(/\D/g, ''); st.mine[i] = e.target.value; save(); };
const setMode = (m) => { mode = m; $('#mX').classList.toggle('on', m === 'x'); $('#mO').classList.toggle('on', m === 'o'); };
$('#mX').onclick = () => setMode('x');
$('#mO').onclick = () => setMode('o');
$('#undo').onclick = () => { const h = st.hist.pop(); if (!h) return; if (h[1]) st.marks[h[0]] = h[1]; else delete st.marks[h[0]]; save(); drawGrid(); };
$('#print').onclick = () => window.print();
$('#reset').onclick = () => { if (!confirm('기록판을 모두 지우고 새 판을 시작할까요?')) return; st = { ...blank(), team: st.team, link: st.link }; if (st.link) st.link.r.forEach((rack, i) => { if (i !== st.link.t) rack.forEach((n) => { st.marks[n] = 'x'; }); }); save(); draw(); };
readLink(); save(); draw();
