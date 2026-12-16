// 숫자 콩콩이 — 모둠 기록판 (태블릿용, 이 기기에만 저장)
// 우리 젤리 5칸마다 "될 수 있는 숫자"만 보여 줘요. 아닌 숫자를 눌러 ✕ 하다 보면 하나만 남아요.
import { FLAVORS, MAX, flavorOf, starsOf } from './rules.js';
import { jelly } from './art.js';

const KEY = 'number-jelly:board2';
const TEAM_EMO = ['🍓', '🍊', '🍋', '🍈', '🍑', '🍒'];
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const blank = () => ({ link: null, marks: {}, hist: [] });
let st;
try { st = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { st = blank(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* 저장 못 해도 계속 */ } };

// TV의 모둠 QR로 들어오면(#k=…) 이 태블릿을 그 모둠에 연결해요. 새 게임이면 기록판도 새로.
function readLink() {
  const m = location.hash.match(/k=([\w-]+)/);
  if (!m) return;
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))));
    if (o.v === 1 && Array.isArray(o.r) && (!st.link || st.link.id !== o.id || st.link.t !== o.t)) st = { ...blank(), link: o };
    history.replaceState(null, '', location.pathname);
  } catch { /* 잘못된 QR은 무시 */ }
}

function draw() {
  const L = st.link;
  if (!L) {
    $('#title').textContent = '📝 모둠 기록판';
    $('#main').innerHTML = '<div class="empty"><div>📱</div>TV 화면의 <b>우리 모둠 QR</b>을 찍어 주세요.</div>';
    return;
  }
  $('#title').textContent = `${TEAM_EMO[L.t]} ${L.n[L.t]} 기록판`;
  const seen = new Set(L.r.flatMap((rack, i) => (i === L.t ? [] : rack)));
  const mine = L.r[L.t].map((x) => -x - 1); // 우리 젤리 맛 순서
  const cols = mine.map((f, k) => {
    const cand = Array.from({ length: MAX }, (_, i) => i + 1).filter((n) => flavorOf(n) === f && !seen.has(n));
    const left = cand.filter((n) => !st.marks[n]);
    const c = FLAVORS[f];
    return `<div class="col ${left.length === 1 ? 'done' : ''}"><span class="k">${k + 1}번째</span>${jelly(left.length === 1 ? left[0] : null, { flavor: f, size: 74 })}
      <span class="ans">${left.length === 1 ? '이거다! 🎉' : `남은 숫자 ${left.length}개`}</span>
      <div class="nums">${cand.map((n) => `<button data-n="${n}" class="${st.marks[n] ? 'x' : ''}" style="background:${c.light};border-color:${c.color}">${n}<small style="display:block;font-size:10px;color:#b07800;line-height:1;margin-top:-4px">${'★'.repeat(starsOf(n))}</small></button>`).join('')}</div></div>`;
  }).join('');
  const others = L.r.map((rack, i) => (i === L.t ? '' : `<div class="tm"><b>${TEAM_EMO[i]} ${esc(L.n[i])}</b>${rack.map((n) => jelly(n, { size: 46 })).join('')}</div>`)).join('');
  $('#main').innerHTML = `<div class="tip">TV에 나온 숫자, 단서로 아닌 숫자를 <b>눌러서 ✕</b> 해요. 칸마다 하나만 남으면 「알았다!」 🎉</div>
    <div class="cols">${cols}</div>
    <details><summary>👀 다른 모둠 젤리 보기 (이 숫자들은 미리 빼 두었어요)</summary>${others}</details>`;
}

$('#main').onclick = (e) => {
  const b = e.target.closest('button[data-n]'); if (!b) return;
  const n = b.dataset.n;
  st.hist.push(n); if (st.hist.length > 200) st.hist.shift();
  if (st.marks[n]) delete st.marks[n]; else st.marks[n] = 1;
  save(); draw();
};
$('#undo').onclick = () => { const n = st.hist.pop(); if (n == null) return; if (st.marks[n]) delete st.marks[n]; else st.marks[n] = 1; save(); draw(); };
readLink(); save(); draw();
