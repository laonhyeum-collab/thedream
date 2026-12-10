// 🎪 배움광장 진행(선생님): ① 열기 → ② 놀이 고르기 → ③ 진행(TV) → ④ 결과 → ⑤ 수업 리포트 → ⑥ 개인 활동 시작
// 선생님 화면에서 연결한 반(저장소 주소·반 코드·선생님 열쇠)을 그대로 써요. 열쇠는 이 탭에만 있어요.
import { loadConfig, openStore } from './store.js';
import { sourcesOf, loadBank, pickRound, answerText, TYPE_KO } from '../../learning-island/js/bank.js';
import { mapGrid } from '../../learning-island/js/card.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const btn = (text, cls, onClick) => { const b = el('button', 'btn ' + (cls || ''), text); b.type = 'button'; b.onclick = onClick; return b; };
const CHIP = ['#E8664F', '#2F7A3F', '#F2A93B', '#8A5A2E', '#D2691E', '#5DBB63'];
const GAMES = [
  { id: 'quiz', icon: '🎤', name: '선생님 퀴즈쇼', desc: '같은 문제를 TV와 아이 화면에. 정한 시간 안에 고르고, 답 분포를 보며 설명해요.', counts: [5, 6, 7, 8], dflt: 6, types: ['choice', 'ox'] },
  { id: 'race', icon: '🏁', name: '함께 지식 레이스', desc: '같은 10문제를 각자 속도로. 맞히면 한 칸, 틀리면 3초 쉬어요. 먼저 10칸!', counts: [6, 8, 10], dflt: 10, types: null },
  { id: 'ox', icon: '⭕', name: 'O/X 광장 서바이벌', desc: '다음 단계에서 열려요', soon: true },
  { id: 'climb', icon: '⛰', name: '반 협동 등반', desc: '다음 단계에서 열려요', soon: true },
  { id: 'puzzle', icon: '🧩', name: '모둠 퍼즐 탐험대', desc: '다음 단계에서 열려요', soon: true },
];

const cfg = loadConfig();
let key = ''; try { key = sessionStorage.getItem('entry-playground.tkey') || ''; } catch { /* 없음 */ }
const store = openStore(cfg);
let S = null, bank = [], subject = 'coding', pick = { game: 'quiz', range: 'all', count: 6, list: [] }, autoRevealed = '', busy = false, tvBig = false, lastReportAt = '';

function err(t) { $('#err').textContent = t || ''; $('#err').hidden = !t; }
async function cmd(c, more = {}) {
  if (busy) return; busy = true;
  try { S = await store.roomCmd(key, c, more); err(''); paint(); if (c === 'end' || c === 'next' && S.room.phase === 'end') loadPast(); }
  catch (e) { err(/모르는 요청/.test(e.message) ? '저장소(Code.gs)를 새 버전으로 배포해 주세요: ' + e.message : e.message); }
  finally { busy = false; }
}
async function poll() {
  if (busy || document.hidden && !tvBig) return;
  try { S = await store.roomState(key); err(''); paint(); }
  catch (e) { err(/모르는 요청/.test(e.message) ? '저장소(Code.gs)를 새 버전으로 배포해 주세요 — 배움광장 기능이 아직 없어요' : '연결이 잠깐 안 돼요: ' + e.message); }
}

// ---------- 단계 표시 ----------
function step(phase) {
  return { closed: 'open', wait: 'pick', ready: 'run', ask: 'run', reveal: 'run', run: 'run', end: 'end', solo: 'solo' }[phase] || 'open';
}
function paintSteps(s) { document.querySelectorAll('#steps span').forEach((x) => x.classList.toggle('on', x.dataset.s === s || (s === 'end' && x.dataset.s === 'rep'))); }

// ---------- TV ----------
const online = () => (S ? S.players.filter((p) => p.on) : []);
function tvHead(left, right) { const h = el('div', 'tvh'); h.append(el('span', '', left), el('span', '', right || '')); return h; }
function chips(list) { const c = el('div', 'chips'); for (const p of list) c.append(el('span', p.on ? '' : 'off', p.n)); return c; }
function tvBtn() { return btn(tvBig ? '↙ 작게 보기' : '📺 TV 크게 보기', '', toggleTv); }
function toggleTv() {
  const tv = $('#tv');
  if (document.fullscreenElement) { document.exitFullscreen(); return; }
  if (tv.requestFullscreen) tv.requestFullscreen().catch(() => { tvBig = !tvBig; tv.classList.toggle('big', tvBig); paintCtl(); });
  else { tvBig = !tvBig; tv.classList.toggle('big', tvBig); paintCtl(); }
}
document.addEventListener('fullscreenchange', () => { tvBig = !!document.fullscreenElement; paintCtl(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#tv').classList.contains('big')) { tvBig = false; $('#tv').classList.remove('big'); paintCtl(); } });

function paintTv() {
  const tv = $('#tv'), r = S.room, on = online();
  tv.replaceChildren();
  const g = GAMES.find((x) => x.id === r.game);
  if (r.phase === 'closed') { tv.append(el('div', 'tvbig', '🎪 배움광장'), el('p', 'tvsmall', '아래 「배움광장 열기」를 누르면 아이들 화면에 알림이 가요')); return; }
  if (r.phase === 'wait') { tv.append(tvHead('🎪 배움광장', `🟢 ${on.length}명 모였어요`), el('div', 'tvbig', '배움광장에 모여요!'), el('p', 'tvsmall', '배움섬 광장의 「🎪 배움광장」으로 들어와요'), chips(S.players)); return; }
  if (r.phase === 'ready') {
    tv.append(tvHead(`${g.icon} ${g.name}`, `🟢 ${on.length}명`), el('div', 'tvbig', `${g.icon} ${g.name}`));
    tv.append(el('p', 'tvsmall', r.game === 'quiz' ? `TV 문제를 보고 내 화면에서 골라요 · 한 문제 ${r.secs}초 · 빨리 맞히면 점수 UP!` : '같은 문제를 각자 속도로! 맞히면 한 칸, 틀리면 3초 쉬어요 · 먼저 결승!'), chips(S.players));
    return;
  }
  if (r.phase === 'ask' || r.phase === 'reveal') {
    const q = S.qs[r.qi], inGame = S.players.filter((p) => p.inGame), got = inGame.filter((p) => p.ans);
    const left = Math.ceil((r.left || 0) / 1000);
    const h = tvHead(`🎤 문제 ${r.qi + 1} / ${r.n} · ${TYPE_KO[q.type]}`, ''); const tm = el('span', 'timer', r.phase === 'ask' ? String(left) : '정답 공개'); h.lastChild.replaceWith(tm); tv.append(h);
    tv.append(el('div', 'tvq', q.q)); if (q.map) tv.append(mapGrid(q.map));
    const opts = q.type === 'ox' ? [[true, '⭕ 맞아요'], [false, '❌ 아니에요']] : q.options.map((o, i) => [i, o]);
    const box = el('div', 'opts'), reveal = r.phase === 'reveal';
    opts.forEach(([v, t], i) => {
      const n = got.filter((p) => p.ans.v === v).length;
      const o = el('div', 'opt' + (reveal && v === q.answer ? ' right' : ''));
      const fill = el('i'); fill.style.width = reveal && got.length ? `${(n / got.length) * 100}%` : '0';
      const b = el('b', '', q.type === 'ox' ? (v ? 'O' : 'X') : String(i + 1)); b.style.background = CHIP[i % CHIP.length];
      o.append(fill, b, el('span', '', q.type === 'ox' ? t.slice(2) : t));
      if (reveal) o.append(el('span', 'n', `${n}명`));
      box.append(o);
    });
    tv.append(box);
    if (reveal) { if (q.why) tv.append(el('div', 'why', `💡 ${q.why}`)); tv.append(el('p', 'tvsmall', `정답 「${answerText(q)}」 · ${got.filter((p) => p.ans.r).length} / ${got.length}명 정답`)); }
    else tv.append(el('p', 'tvsmall', `✋ 답한 친구 ${got.length} / ${inGame.length || on.length}명`));
    return;
  }
  if (r.phase === 'run') {
    const n = r.qs ? r.qs.length : (S.qs || []).length, rank = S.rank || [], fin = rank.filter((x) => x.fin).length;
    tv.append(tvHead('🏁 함께 지식 레이스', `🏁 도착 ${fin} / ${rank.length}명`));
    const lanes = el('div', 'lanes');
    const pen = new Map(S.players.map((p) => [p.id, p.pen]));
    for (const x of rank) {
      const lane = el('div', 'lane'), road = el('div', 'road'), me = el('span', 'who' + (pen.get(x.id) ? ' pen' : ''), x.fin ? '🎉' : '🧭');
      me.style.left = `${Math.min(97, 3 + (x.pos / n) * 94)}%`; road.append(me);
      lane.append(el('span', 'nm', x.n), road, el('span', 'flag', x.fin ? (['🥇', '🥈', '🥉'][x.rank - 1] || '🏁') : `${x.pos}`));
      lanes.append(lane);
    }
    if (!rank.length) lanes.append(el('p', 'tvsmall', '아이들이 들어오면 여기에 달리는 모습이 보여요'));
    tv.append(lanes);
    return;
  }
  if (r.phase === 'end') {
    const top = (S.rank || []).slice(0, 3);
    tv.append(tvHead(`${g ? g.icon + ' ' + g.name : ''} 결과`, '🏆'));
    const pod = el('div', 'podium');
    for (const [i, cls] of [[1, 'p2'], [0, 'p1'], [2, 'p3']]) { const x = top[i], d = el('div', cls); d.append(el('b', '', ['🥇', '🥈', '🥉'][i]), document.createTextNode(x ? x.n : '')); if (x) d.append(el('div', 'tvsmall', r.game === 'race' ? (x.fin ? '도착!' : `${x.pos}칸`) : `${x.score}점`)); pod.append(d); }
    tv.append(pod, el('p', 'tvsmall', '⭐ 참여 1개 · 1~3등 1개 더 — 아이들 계정에 자동으로 들어가요'));
    return;
  }
  if (r.phase === 'solo') { tv.append(el('div', 'tvbig', '🎒 개인 활동 시간!'), el('p', 'tvsmall', '오늘 틀린 문제는 💡 도움방에 모아 뒀어요. 다시 보면 내 것이 돼요!')); }
}

// ---------- 버튼 ----------
function paintCtl() {
  const c = $('#ctl'); c.replaceChildren();
  if (!S) return;
  const r = S.room, add = (...b) => c.append(...b);
  if (r.phase === 'closed') add(btn('🎪 배움광장 열기', 'go big', () => cmd('open')));
  else if (r.phase === 'wait') add(el('span', 'muted', `🟢 접속 ${online().length}명 · 아래에서 놀이를 골라요`));
  else if (r.phase === 'ready') add(btn('🚀 출발', 'go big', () => cmd('start')), btn('다른 놀이 고르기', '', () => cmd('again-game')));
  else if (r.phase === 'ask') add(btn('💡 정답·설명 보기', 'warm big', () => cmd('reveal')), btn('🔁 다시 묻기', '', () => cmd('again')), btn(r.paused ? '▶ 계속' : '⏸ 일시정지', '', () => cmd('pause')), btn('■ 끝내기', 'stop', () => confirm('지금 끝내고 결과를 볼까요?') && cmd('end')));
  else if (r.phase === 'reveal') add(btn(r.qi + 1 >= r.n ? '🏆 결과 보기' : '➡ 다음 문제', 'go big', () => cmd('next')), btn('🔁 다시 묻기', '', () => cmd('again')), btn('■ 끝내기', 'stop', () => confirm('지금 끝내고 결과를 볼까요?') && cmd('end')));
  else if (r.phase === 'run') add(btn(r.paused ? '▶ 계속' : '⏸ 일시정지', '', () => cmd('pause')), btn('🏆 끝내기·결과 보기', 'stop big', () => cmd('end')));
  else if (r.phase === 'end') add(btn('🎒 개인 활동 시작', 'go big', () => confirm('배움광장을 닫고 개인 활동으로 넘어갈까요? 아이들 화면에 틀린 문제 수가 나와요.') && cmd('solo')), btn('🔁 한 판 더 · 다른 놀이', '', () => cmd('again-game')));
  else if (r.phase === 'solo') add(btn('🎪 배움광장 다시 열기', '', () => cmd('open')), btn('배움광장 정리하기', '', () => cmd('close')));
  if (r.phase !== 'closed') add(tvBtn());
}

// ---------- ② 놀이 고르기 ----------
function lessons() { return sourcesOf(bank); }
function pool() {
  const g = GAMES.find((x) => x.id === pick.game);
  return bank.filter((q) => (pick.range === 'all' || q.src === pick.range) && (!g.types || g.types.includes(q.type)));
}
function reroll() { pick.list = pickRound(pool(), pick.count); paintPick(); }
function paintGames() {
  const box = $('#games'); box.replaceChildren();
  for (const g of GAMES) {
    const b = el('button', 'game' + (pick.game === g.id ? ' on' : '')); b.type = 'button'; b.disabled = !!g.soon; b.setAttribute('aria-pressed', String(pick.game === g.id));
    b.append(el('strong', '', `${g.icon} ${g.name}`), el('span', 'muted', g.desc));
    b.onclick = () => { pick.game = g.id; pick.count = g.dflt; paintGames(); paintOpts(); reroll(); };
    box.append(b);
  }
}
function paintOpts() {
  const g = GAMES.find((x) => x.id === pick.game);
  const range = $('#range'); range.replaceChildren();
  const ls = lessons();
  range.append(new Option(`지난 수업까지 모두 (${ls.length}개 수업)`, 'all'));
  ls.forEach((s, i) => range.append(new Option(`${i === ls.length - 1 ? '오늘 수업: ' : ''}${s.label}`, s.id)));
  range.value = ls.some((s) => s.id === pick.range) ? pick.range : 'all'; pick.range = range.value;
  const count = $('#count'); count.replaceChildren(); for (const n of g.counts) count.append(new Option(`${n}문제`, String(n))); count.value = String(pick.count);
  $('#secsBox').hidden = pick.game !== 'quiz';
}
function paintPick() {
  const ol = $('#qlist'); ol.replaceChildren();
  const all = pool();
  $('#pickNote').textContent = !bank.length ? '이 반 과목에는 아직 「오늘의 수업 문제」가 없어요. 선생님 화면에서 반 과목을 확인해 주세요.'
    : pick.game === 'quiz' ? '퀴즈쇼는 고르기·OX 문제만 나와요. ↑↓로 순서를 바꾸고 ✕로 빼요.' : '레이스는 모두 같은 문제를 이 순서대로 풀어요.';
  pick.list.forEach((q, i) => {
    const li = el('li'); li.append(el('b', '', `${i + 1}`), el('span', '', q.q), el('span', 'tag', `${TYPE_KO[q.type]} · ${q.tag}`));
    li.append(btn('↑', 'mini', () => { if (i) { [pick.list[i - 1], pick.list[i]] = [pick.list[i], pick.list[i - 1]]; paintPick(); } }));
    li.append(btn('↓', 'mini', () => { if (i < pick.list.length - 1) { [pick.list[i + 1], pick.list[i]] = [pick.list[i], pick.list[i + 1]]; paintPick(); } }));
    li.append(btn('✕', 'mini', () => { pick.list.splice(i, 1); paintPick(); }));
    ol.append(li);
  });
  const ul = $('#pool'); ul.replaceChildren();
  const rest = all.filter((q) => !pick.list.includes(q));
  $('#moreSum').textContent = `문제 더 고르기 (${rest.length}개)`;
  for (const q of rest) {
    const li = el('li'); li.append(el('span', '', q.q), el('span', 'tag', `${TYPE_KO[q.type]} · ${q.tag}`), btn('+ 넣기', 'mini', () => { if (pick.list.length < 12) { pick.list.push(q); paintPick(); } }));
    ul.append(li);
  }
  $('#setup').disabled = pick.list.length < 3;
}
$('#range').onchange = (e) => { pick.range = e.target.value; reroll(); };
$('#count').onchange = (e) => { pick.count = Number(e.target.value); reroll(); };
$('#reroll').onclick = reroll;
$('#setup').onclick = () => {
  const qs = pick.list.map(({ id, tag, q, why, type, options, answer, items, map }) => ({ id, tag, q, why, type, options, answer, items, map }));
  cmd('setup', { game: pick.game, qs, secs: Number($('#secs').value) });
};

// ---------- ⑤ 수업 리포트 ----------
function paintReport(rep) {
  $('#report').hidden = !rep;
  if (!rep || rep.at === lastReportAt) return;
  lastReportAt = rep.at;
  const box = $('#repQ'); box.replaceChildren();
  rep.perQ.forEach((x, i) => {
    const pct = x.total ? Math.round((x.right / x.total) * 100) : 0;
    const row = el('div', 'rq' + (x.total && pct < 50 ? ' low' : '')), bar = el('div', 'rb'), f = el('i'); f.style.width = `${pct}%`; bar.append(f);
    row.title = x.q; row.append(el('span', '', `${i + 1}번`), bar, el('span', '', x.total ? `${pct}% (${x.right}/${x.total})` : '-'));
    box.append(row);
  });
  const top = $('#repTop'); top.replaceChildren();
  rep.perQ.map((x, i) => ({ ...x, i, miss: x.total - x.right })).filter((x) => x.miss > 0).sort((a, b) => b.miss - a.miss).slice(0, 3)
    .forEach((x) => top.append(el('li', '', `${x.i + 1}번 「${x.q}」 — ${x.miss}명 틀림`)));
  if (!top.children.length) top.append(el('li', '', '모두 잘 맞혔어요 👏'));
  $('#repWeak').textContent = rep.weak.length ? `🙋 도움이 필요한 친구 ${rep.weak.length}명 (정답률 50% 아래)` : '🙋 도움이 필요한 친구는 없어요';
  $('#weakBtn').hidden = !rep.weak.length; $('#weakNames').textContent = '';
  $('#weakBtn').onclick = () => { $('#weakNames').textContent = $('#weakNames').textContent ? '' : rep.weak.join(', '); };
}
async function loadPast() {
  try {
    const list = await store.roomReports(key), box = $('#past'); box.replaceChildren();
    if (!list.length) { box.append(el('p', 'muted', '아직 리포트가 없어요')); return; }
    for (const rep of list) {
      const g = GAMES.find((x) => x.id === rep.game), d = new Date(rep.at);
      const tot = rep.perQ.reduce((a, x) => a + x.total, 0), ok = rep.perQ.reduce((a, x) => a + x.right, 0);
      const worst = rep.perQ.map((x, i) => ({ ...x, i })).filter((x) => x.total).sort((a, b) => a.right / a.total - b.right / b.total)[0];
      box.append(el('p', '', `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')} · ${g ? g.icon + ' ' + g.name : rep.game} · ${rep.players}명 · 정답률 ${tot ? Math.round((ok / tot) * 100) : 0}%${worst ? ` · 가장 어려운 문제 「${worst.q}」` : ''} · 도움 필요 ${rep.weak.length}명`));
    }
  } catch { /* 지난 리포트는 다음에 */ }
}

// ---------- 그리기 ----------
function paint() {
  const r = S.room;
  paintSteps(step(r.phase)); paintTv(); paintCtl();
  $('#pick').hidden = r.phase !== 'wait';
  paintReport(r.phase === 'end' || r.phase === 'solo' ? S.report : null);
  // ⏱ 시간이 다 되면 정답·설명을 저절로 보여 줘요(한 번만)
  const k = `${r.gid}.${r.qi}`;
  if (r.phase === 'ask' && !r.paused && r.left <= 0 && autoRevealed !== k) { autoRevealed = k; cmd('reveal'); }
}

async function start() {
  if (store.mode !== 'server' || !key) {
    err('선생님 화면에서 저장소 주소·반 코드·선생님 열쇠로 먼저 「열기」를 해 주세요(열쇠는 그 탭에만 남아요).');
    $('#ctl').append(Object.assign(el('a', 'btn go', '↩ 선생님 화면으로'), { href: './teacher.html' }));
    return;
  }
  try { const info = await store.info(); subject = String(info.subject || '') || 'coding'; $('#cls').textContent = `${info.className || cfg.classCode} · 반 코드 ${cfg.classCode}`; } catch { /* 이름 없이 */ }
  bank = await loadBank(undefined, undefined, subject, (p) => store.lessonBank(key));
  pick.range = lessons().length ? 'all' : 'all';
  paintGames(); paintOpts(); reroll();
  await poll(); loadPast();
  setInterval(poll, 2000);
  // ⏱ 퀴즈 시간은 1초마다 화면에서 줄여요(저장소는 2초마다)
  setInterval(() => { if (S && S.room.phase === 'ask' && !S.room.paused) { S.room.left = Math.max(0, (S.room.left || 0) - 1000); const t = document.querySelector('#tv .timer'); if (t) t.textContent = String(Math.ceil(S.room.left / 1000)); if (S.room.left <= 0) paint(); } }, 1000);
}
start();
