// 선생님 화면 — 📮 제출함: 어느 수업이든 같은 틀(게임 공방 게임·앱 주소·글)
// 아이가 낸 작품을 보고 ✅ 통과 / ↩️ 돌려보내기. 통과한 게임은 「우리 반 게임 가게」에서 아이들이 폰으로 받아요.
import { loadConfig, isValidEndpoint } from './store.js';

const $ = (s) => document.querySelector(s);
const STATE = { wait: '⏳ 기다림', ok: '✅ 통과', back: '↩️ 돌려보냄' };
const KIND = { game: '🎮 게임', book: '📚 그림책', link: '🔗 주소', text: '📝 글', app: '💡 앱' };
let list = [];

const tkey = () => { try { return sessionStorage.getItem('entry-playground.tkey') || ''; } catch { return ''; } };
async function call(params, timeout = 25000) {
  const cfg = loadConfig();
  if (!cfg.endpoint || !isValidEndpoint(cfg.endpoint)) throw new Error('먼저 위에서 우리 반 저장소에 연결해 주세요');
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(cfg.endpoint, { method: 'POST', body: JSON.stringify({ ...params, teacherKey: tkey(), classCode: cfg.classCode }), signal: ctrl.signal, redirect: 'follow' });
    let d; try { d = JSON.parse(await res.text()); } catch { throw new Error('저장소 응답을 읽지 못했어요'); }
    if (!d.ok) throw new Error(/모르는 요청/.test(d.error || '') ? 'Code.gs 를 새 버전으로 배포해 주세요(이 기능이 없는 예전 판이에요)' : d.error || '저장소에서 거절했어요');
    return d;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('저장소 응답이 너무 늦어요. 잠시 뒤 다시 해 보세요');
    if (e instanceof TypeError) throw new Error('저장소에 연결하지 못했어요');
    throw e;
  } finally { clearTimeout(timer); }
}
const lesson = () => $('#subLesson').value;
const b64u = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const gameBase = () => new URL('../game-workshop/', location.href);
function shopUrl() {
  const cfg = loadConfig(), u = new URL('games.html', gameBase()), q = new URLSearchParams(location.search);
  u.searchParams.set('class', cfg.classCode);
  if (q.get('api')) u.searchParams.set('api', q.get('api'));
  return u.href;
}
function say(t) { $('#subState').textContent = t; }

// 수업 카드(lessons/catalog.json)에서 제출함을 쓰는 수업을 골라요
async function lessons() {
  const sel = $('#subLesson'), keep = sel.value;
  const seen = new Map([['gw-maggok34', '🏢 우리 게임 회사 (마곡초 3~4학년)'], ['pb-maggok12', '📚 꼬마 그림책 작가 (마곡초 1~2학년)'], ['ai-maggok56', '💡 세상에 없던 앱 발명 (마곡초 5~6학년)']]);
  try {
    const cat = await (await fetch(new URL('../../lessons/catalog.json', location.href), { cache: 'no-cache' })).json();
    cat.forEach((l) => { if (l.submit && l.submit.lesson && !seen.has(l.submit.lesson)) seen.set(l.submit.lesson, `${l.course} (${l.school || ''})`); });
  } catch { /* 목록이 없어도 기본 수업은 있어요 */ }
  sel.replaceChildren(...[...seen].map(([v, t]) => Object.assign(document.createElement('option'), { value: v, textContent: t })));
  if (keep && seen.has(keep)) sel.value = keep;
}

async function load() {
  await lessonsReady;
  say('불러오는 중…'); $('#subLoad').disabled = true;
  try { list = (await call({ action: 'subList', lesson: lesson() })).list || []; paint(); say(list.length ? '' : '아직 낸 작품이 없어요'); }
  catch (e) { say('불러오지 못했어요: ' + e.message); }
  finally { $('#subLoad').disabled = false; }
}
async function mark(s, state, msg = '') {
  try { await call({ action: 'subMark', lesson: lesson(), loginId: s.id, state, msg }); s.state = state; s.msg = msg; paint(); }
  catch (e) { say('바꾸지 못했어요: ' + e.message); }
}
function paint() {
  const tb = $('#subTable tbody'); tb.replaceChildren();
  const n = { wait: 0, ok: 0, back: 0 }; list.forEach((s) => (n[s.state] = (n[s.state] || 0) + 1));
  $('#subCount').textContent = list.length ? `모두 ${list.length}개 · 기다림 ${n.wait} · 통과 ${n.ok} · 돌려보냄 ${n.back}` : '';
  for (const s of list) {
    const tr = document.createElement('tr'), td = (...k) => { const x = document.createElement('td'); x.append(...k); return x; };
    const btn = (t, f, cls = 'btn ghost') => { const b = Object.assign(document.createElement('button'), { type: 'button', className: cls, textContent: t }); b.onclick = f; return b; };
    const act = document.createElement('div'); act.className = 'row'; act.style.margin = '0';
    if (s.kind === 'game') act.append(Object.assign(document.createElement('a'), { className: 'btn ghost', textContent: '▶ 해 보기', target: '_blank', rel: 'noopener', href: new URL('play.html#g=' + b64u(s.data), gameBase()).href }));
    else if (s.kind === 'book') act.append(Object.assign(document.createElement('a'), { className: 'btn ghost', textContent: '📖 보기', target: '_blank', rel: 'noopener', href: new URL('../picture-book/read.html#b=' + b64u(s.data), location.href).href }));
    else if (s.kind === 'app') { let f = ''; try { f = JSON.parse(s.data).f || ''; } catch { /* 없음 */ } if (f) act.append(Object.assign(document.createElement('a'), { className: 'btn ghost', textContent: '▶ 해 보기', target: '_blank', rel: 'noopener', href: new URL(`../app-invent/play.html?l=${encodeURIComponent(lesson())}&f=${encodeURIComponent(f)}&t=1`, location.href).href })); }
    else if (s.kind === 'link' && /^https:\/\//.test(s.data)) act.append(Object.assign(document.createElement('a'), { className: 'btn ghost', textContent: '🔗 열기', target: '_blank', rel: 'noopener noreferrer', href: s.data }));
    if (s.state !== 'ok') act.append(btn('✅ 통과', () => mark(s, 'ok'), 'btn go'));
    act.append(btn('↩️ 돌려보내기', () => { const m = prompt('아이에게 한마디(비워도 돼요)', s.msg || ''); if (m !== null) mark(s, 'back', m.slice(0, 80)); }));
    act.append(btn('지우기', async () => { if (!confirm(`${s.id} 작품을 제출함에서 지울까요?`)) return; try { await call({ action: 'subRemove', lesson: lesson(), loginId: s.id }); list = list.filter((x) => x !== s); paint(); } catch (e) { say('지우지 못했어요: ' + e.message); } }));
    const when = s.at ? new Date(s.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
    const title = document.createElement('span'); title.textContent = `${KIND[s.kind] || s.kind} ${s.title}`;
    if (s.kind === 'text') title.title = s.data;
    tr.append(td(s.id + (s.nick ? ` (${s.nick})` : '')), td(title), td(when), td(STATE[s.state] + (s.msg ? ` · ${s.msg}` : '')), td(act));
    tb.append(tr);
  }
}

$('#subLoad').onclick = load;
$('#subLesson').onchange = () => { list = []; paint(); load(); };
$('#subAllOk').onclick = async () => {
  const wait = list.filter((s) => s.state === 'wait'); if (!wait.length) return say('기다리는 작품이 없어요');
  if (!confirm(`기다리는 작품 ${wait.length}개를 모두 통과시킬까요?`)) return;
  for (const s of wait) await mark(s, 'ok');
  say(`✅ ${wait.length}개를 통과시켰어요`);
};
$('#subShop').onclick = () => window.open(shopUrl(), '_blank', 'noopener');
$('#subShopCopy').onclick = async () => { try { await navigator.clipboard.writeText(shopUrl()); say('게임 가게 주소를 복사했어요. 쪽지로 보내도 돼요'); } catch { prompt('주소를 복사해 주세요', shopUrl()); } };

// 선생님 확인이 끝나 화면이 열리면 한 번 불러와요
const lessonsReady = lessons();
const box = $('#unlocked');
new MutationObserver(() => { if (!box.hidden) load(); }).observe(box, { attributes: true, attributeFilter: ['hidden'] });
if (!box.hidden) load();

// ---------- 🕹️ 우리 반 오락실: 아이들이 만든 게임 보기·내리기 ----------
const mkSay = (t) => { $('#mkState').textContent = t; };
$('#mkLoad').onclick = async () => {
  const b = $('#mkLoad'), tb = $('#mkTable tbody'); b.disabled = true; mkSay('불러오는 중…');
  try {
    const games = (await call({ action: 'mkAll' })).list.sort((x, y) => String(y.at).localeCompare(String(x.at)));
    tb.replaceChildren(); mkSay(games.length ? `모두 ${games.length}개` : '아직 걸린 게임이 없어요');
    for (const g of games) {
      const tr = document.createElement('tr'), td = (...k) => { const x = document.createElement('td'); x.append(...k); return x; };
      const see = Object.assign(document.createElement('a'), { className: 'btn ghost', textContent: '▶ 해 보기', target: '_blank', rel: 'noopener', href: new URL('../island-maker/#g=' + b64u(g.data), location.href).href });
      const del = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: '내리기' });
      del.onclick = async () => {
        if (!confirm(`「${g.title}」을 오락실에서 내릴까요? 되돌릴 수 없어요.`)) return;
        del.disabled = true;
        try { await call({ action: 'mkHide', id: g.id }); tr.remove(); mkSay(`「${g.title}」을 내렸어요`); } catch (e) { del.disabled = false; mkSay('내리지 못했어요: ' + e.message); }
      };
      const act = document.createElement('div'); act.className = 'row'; act.style.margin = '0'; act.append(see, del);
      const no = g.id.split('_')[1];
      tr.append(td(no + (g.by !== no ? ` (${g.by})` : '')), td(g.title), td(new Date(g.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })), td(String(g.likes)), td(act)); tb.append(tr);
    }
  } catch (e) { mkSay('불러오지 못했어요: ' + e.message); } finally { b.disabled = false; }
};
