// 숫자 콩콩이 — 모둠 기록판 (태블릿용, 이 기기에만 저장)
import { FLAVORS, MAX, flavorOf, starsOf } from './rules.js';
import { mascot } from './art.js';

const KEY = 'number-jelly:board';
const $ = (s) => document.querySelector(s);
const blank = () => ({ team: 0, marks: {}, mine: ['', '', '', '', ''], hist: [] });
let st;
try { st = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { st = blank(); }
let mode = 'x';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* 저장 못 해도 계속 */ } };

function drawTeam() {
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
const draw = () => { drawTeam(); drawGrid(); drawMine(); };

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
$('#reset').onclick = () => { if (!confirm('기록판을 모두 지우고 새 판을 시작할까요?')) return; st = { ...blank(), team: st.team }; save(); draw(); };
draw();
