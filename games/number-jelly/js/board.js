// 숫자 콩콩이 — 모둠 기록판 (태블릿용, 이 기기에만 저장)
// 우리 젤리 5칸마다 "될 수 있는 숫자"만 보여 줘요. 아닌 숫자를 눌러 ✕ 하다 보면 하나만 남아요.
import { FLAVORS, MAX, flavorOf, starsOf } from './rules.js';
import { jelly } from './art.js';

const box = (await (async () => { try { if (JSON.parse(sessionStorage.getItem('bb.account') || '{}').token) return (await import('../../../hub/drafts.js')).openStore('number-jelly'); } catch { /* 이 기기에 */ } return null; })()) || { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };   // 로그인했으면 계정에, 아니면 이 기기에
const KEY = 'number-jelly:board2';
const TEAM_EMO = ['🍓', '🍊', '🍋', '🍈', '🍑', '🍒'];
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const blank = () => ({ link: null, marks: {}, hist: [] });
let st;
try { st = { ...blank(), ...JSON.parse(box.getItem(KEY) || '{}') }; } catch { st = blank(); }
const save = () => { try { box.setItem(KEY, JSON.stringify(st)); } catch { /* 저장 못 해도 계속 */ } };

// TV의 모둠 QR·링크로 들어오면(?k=… 또는 예전 #k=…) 이 태블릿을 그 모둠에 연결해요. 새 게임이면 기록판도 새로.
function readLink() {
  const m = (location.search + location.hash).match(/[?#&]k=([\w-]+)/);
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
  const owner = new Map(L.r.flatMap((rack, i) => (i === L.t ? [] : rack.map((n) => [n, i]))));   // 다른 모둠 숫자 → 그 모둠
  const seen = owner;
  const mine = L.r[L.t].map((x) => -x - 1); // 우리 젤리 맛 순서
  const cols = mine.map((f, k) => {
    const all = Array.from({ length: MAX }, (_, i) => i + 1).filter((n) => flavorOf(n) === f);
    const cand = all.filter((n) => !seen.has(n));
    const left = cand.filter((n) => !st.marks[n]);
    const c = FLAVORS[f];
    return `<div class="col ${left.length === 1 ? 'done' : ''}"><span class="k">${k + 1}번째</span>${jelly(left.length === 1 ? left[0] : null, { flavor: f, size: 74 })}
      <span class="ans">${left.length === 1 ? '이거다! 🎉' : `남은 숫자 ${left.length}개`}</span>
      <div class="nums">${all.map((n) => seen.has(n)
        ? `<button disabled class="seen" title="${esc(L.n[owner.get(n)])} 젤리">${n}<small class="who">${TEAM_EMO[owner.get(n)]}</small></button>`
        : `<button data-n="${n}" class="${st.marks[n] ? 'x' : ''}" style="background:${c.light};border-color:${c.color}">${n}<small style="display:block;font-size:10px;color:#b07800;line-height:1;margin-top:-4px">${'★'.repeat(starsOf(n))}</small></button>`).join('')}</div></div>`;
  }).join('');
  const others = L.r.map((rack, i) => (i === L.t ? '' : `<div class="tm"><b>${TEAM_EMO[i]} ${esc(L.n[i])}</b><span class="tj">${rack.map((n) => jelly(n, { size: 54 })).join('')}</span></div>`)).join('');
  $('#main').innerHTML = `<section class="others"><h2>👀 다른 모둠 젤리 <small>우리는 다 보여요 · 이 숫자들은 우리 젤리가 아니에요</small></h2><div class="tms">${others}</div></section>
    <h2 class="mineh">🙈 우리 모둠 젤리 <small>숫자는 안 보여요 · 다른 모둠 숫자는 벌써 ✕ · 아닌 숫자를 <b>눌러서 ✕</b> → 칸마다 하나 남으면 「알았다!」 🎉</small></h2>
    <div class="cols">${cols}</div>`;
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
// 기록판이 이미 열린 탭에서 다른 모둠 링크를 열어도(주소 # 부분만 바뀜) 그 모둠으로 바꿔요.
addEventListener('hashchange', () => { readLink(); save(); draw(); });
