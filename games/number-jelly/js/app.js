// 숫자 콩콩이 — 선생님 TV 화면
// 게임 상태는 이 컴퓨터(localStorage)에만 저장해요. 새로 고침해도 이어서 할 수 있어요.
import { FLAVORS, flavorOf, starsOf, newGame, reveal, clueSort, clueCompare, guess, supplyLeft, useHint, HINTS } from './rules.js';
import { jelly, mascot, basket } from './art.js';
import { startEffects, setCalm, isCalm, spot, burst, ring, party, fly, shout } from './effect.js';

const $ = (s) => document.querySelector(s);
const box = (await (async () => { try { if (JSON.parse(sessionStorage.getItem('bb.account') || '{}').token) return (await import('../../../hub/drafts.js')).openStore('number-jelly'); } catch { /* 이 기기에 */ } return null; })()) || { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };   // 로그인했으면 계정에, 아니면 이 기기에
const KEY = 'number-jelly:game';
const NAMES_KEY = 'number-jelly:names';
const TEAM_EMO = ['🍓', '🍊', '🍋', '🍈', '🍑', '🍒'];

let g = null, hist = [], sel = null, mode = null, teamCount = 4, names = [];

// ───────── 저장 ─────────
function save() { try { box.setItem(KEY, JSON.stringify({ g, hist: hist.slice(-30) })); } catch { /* 저장 못 함 */ } }
function load() { try { const s = JSON.parse(box.getItem(KEY)); return s && s.g ? s : null; } catch { return null; } }
function snap() { hist.push(JSON.stringify(g)); if (hist.length > 40) hist.shift(); }

// ───────── 소리 ─────────
let ac;
function chime(fs = [660, 880], type = 'sine') {
  try {
    ac = ac || new AudioContext();
    fs.forEach((f, i) => { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + i * 0.13; o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.25, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + 0.4); });
  } catch { /* 소리 없이 */ }
}

// ───────── 화면 맞추기 (1600×900 무대를 화면 크기에 맞게) ─────────
function fit() { const f = $('#fit'); const s = Math.min(f.clientWidth / 1600, f.clientHeight / 900); $('#stage').style.transform = `scale(${s})`; }
addEventListener('resize', fit);

// ───────── 준비 화면 ─────────
function setupInit() {
  $('#mascots').innerHTML = [0, 1, 2, 3, 4].map((f) => mascot(f, 92)).join('');
  try { names = JSON.parse(box.getItem(NAMES_KEY)) || []; } catch { names = []; }
  $('#counts').innerHTML = [2, 3, 4, 5, 6].map((n) => `<button data-n="${n}">${n}모둠</button>`).join('');
  $('#counts').onclick = (e) => { const n = +e.target.dataset.n; if (n) { teamCount = n; drawNames(); } };
  drawNames();
  $('#start').onclick = () => {
    const list = [...document.querySelectorAll('#names input')].map((i, k) => i.value.trim() || `${k + 1}모둠`);
    try { box.setItem(NAMES_KEY, JSON.stringify(list)); } catch { /* */ }
    g = newGame(list); g.id = newId(); hist = []; save(); chime([523, 659, 784]); showGame(); openLink(0); shout('게임 시작!');
  };
  const old = load();
  $('#resume').hidden = !(old && old.g.winner == null);
  $('#resume').onclick = () => { ({ g, hist } = old); hist = hist || []; if (!g.id) { g.id = newId(); save(); } showGame(); };
}
function drawNames() {
  document.querySelectorAll('#counts button').forEach((b) => b.classList.toggle('on', +b.dataset.n === teamCount));
  $('#names').innerHTML = Array.from({ length: teamCount }, (_, i) => `<label>${TEAM_EMO[i]}<input maxlength="8" value="${(names[i] || `${i + 1}모둠`).replace(/"/g, '')}"></label>`).join('');
}

// ───────── 게임 화면 ─────────
function showGame() { $('#setup').hidden = true; $('#game').hidden = false; sel = null; mode = null; draw(); }

const chip = (n, extra = '') => `<span data-n="${n}" class="chip f${flavorOf(n)} ${extra}"><b>${n}</b><i>${'★'.repeat(starsOf(n))}</i></span>`;

function draw() {
  const t = g.teams[g.turn];
  const step = g.winner != null ? '🎉 게임 끝!' : g.phase === 'reveal' ? '① 바구니에서 젤리 하나 뒤집기' : g.phase === 'clue' ? (mode === 'cmp' ? '③ 비교할 우리 젤리를 눌러요' : sel != null ? '② 줄 세우기? 별 비교?' : '② 가운데 젤리 하나 고르기') : '단서가 더 없어요 — 「알았다!」로 맞혀요';
  $('#banner').innerHTML = g.winner != null ? `<span class="who">🎉 ${esc(g.teams[g.winner].name)} 승리!</span>` : `<span class="who">${TEAM_EMO[g.turn]} ${esc(t.name)} 차례</span><span class="step">${step}</span><span class="rd">${g.round}바퀴째</span>`;
  $('#undo').disabled = !hist.length;

  // 바구니
  $('#jars').innerHTML = FLAVORS.map((f, i) => `<button class="jar ${g.phase === 'reveal' && g.supply[i].length && g.winner == null ? 'can' : ''}" data-f="${i}" ${g.supply[i].length ? '' : 'disabled'}>
      ${basket(i)}<span class="jn">${f.name} <b>${g.supply[i].length}</b></span></button>`).join('')
    + `<div class="jarsum">남은 젤리 ${supplyLeft(g)}개</div>`;
  document.querySelectorAll('.jar').forEach((b) => b.onclick = () => doReveal(+b.dataset.f));

  // 가운데
  $('#center').innerHTML = g.center.map((n) => `<button class="cj ${sel === n ? 'sel' : ''} ${g.log.at(-1)?.t === 'reveal' && g.log.at(-1).n === n ? 'new' : ''}" data-n="${n}">${jelly(n, { size: 92 })}</button>`).join('') || '<span class="muted">가운데 젤리가 없어요</span>';
  document.querySelectorAll('.cj').forEach((b) => b.onclick = () => { if (g.phase !== 'clue' || g.winner != null) return toast('먼저 바구니에서 젤리를 뒤집어요'); sel = +b.dataset.n; mode = null; draw(); });
  $('#ask').hidden = !(g.phase === 'clue' && sel != null && g.winner == null);
  $('#askCmp').classList.toggle('on', mode === 'cmp');

  // 모둠
  const N = g.teams.length;
  $('#teams').className = `teams n${N}`;
  $('#teams').innerHTML = g.teams.map((tm, i) => {
    const showNums = tm.out || g.winner != null;
    const slots = [];
    for (let k = 0; k <= 5; k++) {
      slots.push(`<div class="notch">${[...tm.sorts[k]].sort((a, b) => a - b).map((n) => chip(n)).join('')}</div>`);
      if (k < 5) slots.push(`<div class="slot"><button class="mine ${i === g.turn && mode === 'cmp' ? 'pick' : ''}" data-t="${i}" data-k="${k}">${jelly(showNums ? tm.rack[k] : null, { flavor: flavorOf(tm.rack[k]), size: 70 })}</button>
        ${(tm.hints || []).filter((h) => h.k === k).map((h) => `<span class="hintag">💡${h.lo}~${h.hi}</span>`).join('')}
        <div class="cmps">${tm.cmps[k].map((c) => chip(c.n, c.same ? 'yes' : 'no')).join('')}</div></div>`);
    }
    return `<div data-i="${i}" class="team ${i === g.turn && g.winner == null ? 'now' : ''} ${tm.out ? 'out' : ''} ${g.winner === i ? 'win' : ''}">
      <div class="th"><span class="tn">${TEAM_EMO[i]} ${esc(tm.name)}</span>${tm.out ? '<span class="tag">탈락</span>' : g.winner === i ? '<span class="tag w">👑 승리</span>' : g.winner == null ? `<button class="hintb" data-t="${i}" ${(tm.hints || []).length >= HINTS ? 'disabled' : ''}>💡 힌트 ${HINTS - (tm.hints || []).length}</button><button class="got" data-t="${i}">알았다!</button>` : ''}</div>
      <div class="rack">${slots.join('')}</div></div>`;
  }).join('');
  document.querySelectorAll('.mine').forEach((b) => b.onclick = () => { if (mode === 'cmp' && +b.dataset.t === g.turn) doCompare(+b.dataset.k); });
  document.querySelectorAll('.got').forEach((b) => b.onclick = () => openGuess(+b.dataset.t));
  document.querySelectorAll('.hintb').forEach((b) => b.onclick = () => doHint(+b.dataset.t));
  fit();
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let toastT = 0;
function toast(html, ms = 3200) { const t = $('#toast'); t.innerHTML = html; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms); }

// ───────── 행동 ─────────
function act(fn) { try { snap(); const r = fn(); save(); return r; } catch (e) { hist.pop(); toast(e.message); return undefined; } }

const COLORS = FLAVORS.map((f) => [f.color, 0xFFFFFF, 0xFFD23D]);
/** 날아가는 동안 도착할 곳을 비워 두고, 닿으면 별을 터뜨려요 */
async function flyTo(html, from, sel, colors, size = 1) {
  const el = document.querySelector(sel); if (!el) return;
  el.style.visibility = 'hidden'; const to = spot(el); await fly(html, from, to); const now = document.querySelector(sel); if (now) now.style.visibility = '';
  burst(to, colors); ring(to, size, colors[0]);
}
function doReveal(f) {
  if (g.winner != null) return;
  if (g.phase !== 'reveal') return toast(g.phase === 'clue' ? '이번 차례에는 이미 뒤집었어요 — 단서를 받아요' : '뒤집을 젤리가 없어요');
  const from = spot(document.querySelector(`.jar[data-f="${f}"]`)), n = act(() => reveal(g, f));
  if (n != null) { chime([523, 784]); sel = n; mode = null; draw(); burst(from, COLORS[f], 24, 3.5); flyTo(jelly(n, { size: 150, mood: 'joy' }), from, `.cj[data-n="${n}"]`, COLORS[f], 1.3); toast(`${chip(n)} 젤리가 나왔어요! 모두 기록판에서 <b>${n}번</b>을 지워요`); }
}
function doHint(i) {
  const tm = g.teams[i];
  if (!confirm(`${tm.name}: 힌트를 쓸까요? (남은 힌트 ${HINTS - (tm.hints || []).length}번)`)) return;
  const h = act(() => useHint(g, i));
  if (!h) return;
  chime([988, 1319]); draw(); { const e = spot(document.querySelector(`.mine[data-t="${i}"][data-k="${h.k}"]`)); burst(e, [0xFFC845, 0xFFFFFF, 0xFFE9A8]); ring(e, 1.2, 0xFFC845); }
  toast(`💡 <b>${esc(tm.name)}</b>의 <b>${h.k + 1}번째</b> 젤리(${FLAVORS[flavorOf(tm.rack[h.k])].name})는 <b>${h.lo}~${h.hi}</b> 사이에 있어요!`, 6000);
}
$('#askSort').onclick = () => {
  const n = sel, team = g.turn, name = g.teams[team].name;
  const from = spot(document.querySelector('.cj.sel')), pos = act(() => clueSort(g, n));
  if (pos == null) return;
  sel = null; mode = null; chime([659, 880]); draw(); flyTo(jelly(n, { size: 92 }), from, `.team[data-i="${team}"] .notch .chip[data-n="${n}"]`, COLORS[flavorOf(n)], 0.9);
  toast(`${chip(n)} → <b>${esc(name)}</b> ${pos === 0 ? '첫째 젤리보다 작아요(맨 앞)' : pos === 5 ? '다섯째 젤리보다 커요(맨 뒤)' : `<b>${pos}번째</b>와 <b>${pos + 1}번째</b> 젤리 사이에 들어가요`}`, 5000);
};
$('#askCmp').onclick = () => { mode = mode === 'cmp' ? null : 'cmp'; draw(); if (mode) toast('비교할 우리 모둠 젤리를 눌러요'); };
function doCompare(k) {
  const n = sel, team = g.turn, name = g.teams[team].name;
  const from = spot(document.querySelector('.cj.sel')), same = act(() => clueCompare(g, n, k));
  if (same == null) return;
  sel = null; mode = null; chime(same ? [784, 988] : [392, 330]); draw(); flyTo(jelly(n, { size: 92 }), from, `.team[data-i="${team}"] .cmps .chip[data-n="${n}"]`, same ? [0x5CC96B, 0xFFFFFF, 0xFFD23D] : [0xE53935, 0xFFC9BD], 1.1);
  toast(`${chip(n)} 와 <b>${esc(name)}</b>의 <b>${k + 1}번째</b> 젤리: 별 개수가 ${same ? '<b class="ok">같아요 ⭕</b>' : '<b class="bad">달라요 ❌</b>'}`, 5000);
}
$('#undo').onclick = () => { if (!hist.length) return; g = JSON.parse(hist.pop()); sel = null; mode = null; save(); draw(); toast('한 단계 되돌렸어요'); };
$('#newBtn').onclick = () => { if (confirm('지금 게임을 끝내고 새 게임을 할까요?')) { $('#game').hidden = true; $('#setup').hidden = false; setupInit(); fit(); } };
const paintCalm = () => $('#calm').setAttribute('aria-pressed', String(isCalm()));
$('#calm').onclick = () => { setCalm(!isCalm()); paintCalm(); };
$('#full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());

// ───────── 모둠 태블릿 연결 ─────────
// 모둠마다 QR이 달라요: 그 모둠 태블릿에는 다른 모둠 젤리 숫자만 담기고, 자기 모둠은 맛(색)만 담겨요.
const newId = () => Math.random().toString(36).slice(2, 8);
function linkUrl(t) {
  const r = g.teams.map((tm, i) => (i === t ? tm.rack.map((n) => -(flavorOf(n) + 1)) : tm.rack));
  const o = { v: 1, id: g.id, t, n: g.teams.map((x) => x.name), r };
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return new URL(`board.html?k=${code}`, location.href).href;
}
let lt = 0;
function openLink(t) {
  lt = (t + g.teams.length) % g.teams.length;
  $('#linkTitle').innerHTML = `${TEAM_EMO[lt]} ${esc(g.teams[lt].name)} 태블릿 <small class="muted">(${lt + 1}/${g.teams.length})</small>`;
  $('#linkQr').innerHTML = '<div class="qrhide">🙈<br>준비되면 「QR 보이기」</div>';
  $('#linkShow').hidden = false; $('#linkText').hidden = true; $('#linkText').value = '';
  $('#linkBox').hidden = false;
}
$('#linkBtn').onclick = () => openLink(g.turn);
$('#linkShow').onclick = () => {
  if (typeof window.qrcode !== 'function') return;
  const q = window.qrcode(0, 'L'); q.addData(linkUrl(lt)); q.make();
  $('#linkQr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  $('#linkShow').hidden = true;
};
// QR을 못 찍는 모둠: 링크를 복사해 그 모둠에만 보내요(메신저·배움섬 쪽지 등). 복사가 막히면 칸에 보여 주고 골라 복사
$('#linkCopy').onclick = async () => {
  const url = linkUrl(lt), box = $('#linkText');
  box.value = url;
  try { await navigator.clipboard.writeText(url); box.hidden = true; toast(`🔗 <b>${esc(g.teams[lt].name)}</b> 태블릿 링크를 복사했어요. 그 모둠에만 보내 주세요`); }
  catch { box.hidden = false; box.focus(); box.select(); toast('아래 칸의 링크를 복사(Ctrl+C)해서 그 모둠에만 보내 주세요'); }
};
$('#linkPrev').onclick = () => openLink(lt - 1);
$('#linkNext').onclick = () => openLink(lt + 1);
$('#linkClose').onclick = () => { $('#linkBox').hidden = true; $('#linkQr').innerHTML = ''; $('#linkText').value = ''; };

// ───────── 알았다! ─────────
let gTeam = 0, gNums = [], gAt = 0;
function openGuess(i) {
  gTeam = i; gNums = ['', '', '', '', '']; gAt = 0;
  const tm = g.teams[i];
  $('#guessTitle').innerHTML = `${TEAM_EMO[i]} ${esc(tm.name)}: 알았다!`;
  $('#guessBox').hidden = false; drawGuess(); chime([880, 988, 1175]);
}
function drawGuess() {
  const tm = g.teams[gTeam];
  $('#guessSlots').innerHTML = tm.rack.map((n, k) => `<button class="gs f${flavorOf(n)} ${k === gAt ? 'at' : ''}" data-k="${k}">${jelly(null, { flavor: flavorOf(n), size: 64 })}<span>${gNums[k] || '?'}</span></button>`).join('');
  document.querySelectorAll('.gs').forEach((b) => b.onclick = () => { gAt = +b.dataset.k; drawGuess(); });
  $('#pad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '지움', 0, '다음'].map((k) => `<button data-k="${k}">${k}</button>`).join('');
  document.querySelectorAll('#pad button').forEach((b) => b.onclick = () => padKey(b.dataset.k));
}
function padKey(k) {
  if (k === '지움') gNums[gAt] = gNums[gAt].slice(0, -1);
  else if (k === '다음') gAt = Math.min(4, gAt + 1);
  else if (gNums[gAt].length < 2) { gNums[gAt] += k; if (gNums[gAt].length === 2 || +gNums[gAt] > 6) gAt = Math.min(4, gAt + 1); }
  drawGuess();
}
$('#guessCancel').onclick = () => { $('#guessBox').hidden = true; };
$('#guessOk').onclick = () => {
  const nums = gNums.map(Number);
  if (gNums.some((x) => !x) || nums.some((n) => n < 1 || n > 60)) return toast('1~60 사이 숫자 5개를 모두 넣어요');
  if (!confirm(`${g.teams[gTeam].name}: ${nums.join(' · ')} 로 할까요? 기회는 한 번이에요!`)) return;
  const team = gTeam;
  const r = act(() => guess(g, team, nums));
  $('#guessBox').hidden = true;
  if (!r) return;
  showResult(team, nums, r);
};
// 젤리를 하나씩 뒤집어 보여 주고, 마지막에 결과를 알려 줘요
async function showResult(team, nums, r) {
  const tm = g.teams[team], id = g.id, wait = (ms) => new Promise((ok) => setTimeout(ok, isCalm() ? ms / 4 : ms));
  $('#resultIn').innerHTML = `<h2 id="resT">${TEAM_EMO[team]} ${esc(tm.name)}, 두구두구두구…</h2><div class="rvrow">${tm.rack.map((n) => `<div class="rv">${jelly(null, { flavor: flavorOf(n), size: 130 })}<small>?</small></div>`).join('')}</div><div id="resB" class="resb"></div>`;
  $('#resultBox').hidden = false;
  const cards = [...document.querySelectorAll('#resultIn .rv')];
  await wait(700);
  for (const [k, n] of tm.rack.entries()) {
    const ok = nums[k] === n, c = cards[k]; if (!c.isConnected) return;
    c.className = `rv open ${ok ? 'hit' : 'miss'}`; c.innerHTML = `${jelly(n, { size: 130, mood: ok ? 'joy' : 'sad' })}<small>${ok ? '⭕' : `❌ ${nums[k]}`}</small>`;
    chime(ok ? [523 + k * 90] : [300 - k * 10]); if (ok) { burst(spot(c), COLORS[flavorOf(n)], 34); ring(spot(c), 1.3, 0x5CC96B); }
    await wait(620);
  }
  if (!cards[0].isConnected || g.id !== id) return;
  const win = r.winner;
  $('#resT').innerHTML = r.ok ? `🎉 ${TEAM_EMO[team]} ${esc(tm.name)} 정답! 승리!` : `${TEAM_EMO[team]} ${esc(tm.name)} 아쉬워요… 탈락`;
  $('#resB').innerHTML = `${r.ok ? '' : '<p class="muted">탈락한 모둠의 젤리는 모두 공개돼요. 기록판에서 지워요!</p>'}${!r.ok && win != null ? `<h2 class="w">👑 마지막까지 남은 ${TEAM_EMO[win]} ${esc(g.teams[win].name)} 승리!</h2>` : ''}<div class="row"><button id="resultOk" class="go">확인</button></div>`;
  $('#resultOk').onclick = () => { $('#resultBox').hidden = true; }; $('#resultOk').focus();
  if (win != null) { party(); shout('승리!'); chime([523, 659, 784, 1047]); } else chime([392, 330, 262], 'triangle');
  draw();
}

// ───────── 규칙 ─────────
$('#rulesBody').innerHTML = `
  <div class="rl"><div class="mrow">${[0, 1, 2, 3, 4].map((f) => mascot(f, 70)).join('')}</div>
  <p>젤리는 1~60까지 60개. <b>맛(색)</b>과 <b>별 개수</b>는 숫자마다 정해져 있어요 → 기록판 표를 보세요.</p></div>
  <ol>
    <li><b>준비</b>: 모둠마다 맛별로 1개씩 젤리 5개를 숨겨 받아요. 작은 수 → 큰 수 순서로 놓여요. 가운데에 맛별 1개씩 5개를 펼쳐요.</li>
    <li><b>태블릿</b>: 시작할 때 모둠마다 QR을 찍어요. 태블릿에는 다른 모둠 젤리만 보여요. 우리 모둠 젤리는 아무 화면에도 안 나와요.</li>
    <li><b>① 뒤집기</b>: 원하는 맛 바구니를 눌러 젤리 1개를 뒤집어요. 숫자를 크게 읽고, 모두 기록판에서 지워요.</li>
    <li><b>② 단서</b>: 가운데 젤리 6개 중 하나를 골라
      <br>↕ <b>줄 세우기</b> — 우리 젤리 5개 사이 어디에 들어가는지 알려 줘요.
      <br>⭐ <b>별 비교</b> — 우리 젤리 하나와 별 개수가 같은지(⭕/❌) 알려 줘요.
      <br>쓴 젤리는 우리 모둠 줄에 남아서 모두가 볼 수 있어요.</li>
    <li><b>💡 힌트</b>: 모둠마다 2번, 아무 때나 쓸 수 있어요. 우리 젤리 하나가 1~20, 21~40, 41~60 중 어디에 있는지 알려 줘요.</li>
    <li><b>알았다!</b>: 아무 때나, 차례가 아니어도 외칠 수 있어요. 작은 수부터 5개를 말해 <b>다 맞히면 승리</b>, 하나라도 틀리면 <b>탈락</b>(기회 한 번). 마지막까지 남은 모둠도 승리!</li>
  </ol>`;
$('#rulesBtn').onclick = () => { $('#rulesBox').hidden = false; };
$('#rulesClose').onclick = () => { $('#rulesBox').hidden = true; };
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.querySelectorAll('.modal').forEach((m) => { if (m.id !== 'resultBox') m.hidden = true; });
  if (!$('#guessBox').hidden && /^[0-9]$/.test(e.key)) padKey(e.key);
  if (!$('#guessBox').hidden && e.key === 'Backspace') padKey('지움');
});

setCalm(isCalm()); paintCalm(); startEffects();
setupInit(); fit();
document.getElementById('needjs')?.remove();
window.__jelly = { get g() { return g; } };   // 화면 시험용
