// 게임 틀: 고르기 → 시작 → 놀이 → 결과. 게임(g/*.js)은 규칙과 물건 목록만 알려 주고, 나머지는 모두 여기서 해요.
import { GAMES, CATS } from './list.js'; import { think, ranking, same } from './core.js'; import { Table, SEAT } from './table.js';
import { hasWebGL, calm as quiet } from '../../../hub/3d/stage.js';
import { wake, setSound, dingSound, missSound, flipSound, endSound } from '../../../hub/3d/boardsound.js';
const $ = (id) => document.getElementById(id), BOTS = ['콩이봇', '해봇', '솔봇'], test = location.search.startsWith('?test'), r = Math.random;
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
let cat = 'all', info, g, s, ui = {}, names = [], humans = 1, pickd = {}, view = null, running = false, paused = false, timers = [], run = 0, last = 0, seen = -1, soft = quiet, sound = true, busy = false, moving = false, stamp = 0;

/* ── 게임 고르기 ── */
function list() {
  $('cats').replaceChildren(...[['all', '모두'], ...CATS].map(([k, t]) => { const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(k === cat)); b.onclick = () => { cat = k; list(); }; return b; }));
  $('cards').replaceChildren(...GAMES.filter((x) => cat === 'all' || x.cat === cat).map((x) => { const b = el('button', 'card'), box = el('div'), i = el('span', '', x.icon); b.type = 'button'; i.setAttribute('aria-hidden', 'true'); i.style.setProperty('--c', x.color); box.append(el('h3', '', x.name), el('p', '', x.line)); b.append(i, box); b.onclick = () => open(x.id); return b; }));
}
list();
function screen(id) { for (const k of ['list', 'start', 'play', 'end']) $(k).hidden = k !== id; $('stage').hidden = id === 'list'; scrollTo(0, 0); room(); }
if (!hasWebGL()) { $('go').disabled = true; $('no3d').hidden = false; } 
async function open(id) {
  info = GAMES.find((x) => x.id === id); if (!info) return; g = (await import(`../g/${id}.js`)).default; if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
  const lo = g.n?.[0] ?? 2, hi = g.n?.[1] ?? 2; pickd = { mode: g.bots === false ? 'friends' : 'robot', num: String(Math.max(lo, Math.min(hi, 3))), level: 'easy' }; $('name').textContent = g.name; $('line').textContent = g.line; view ||= hasWebGL() ? make() : null; seg(); screen('start'); demo();
}
function seg() {
  const lo = g.n?.[0] ?? 2, hi = g.n?.[1] ?? 2, make1 = (key, L) => $(key).replaceChildren(...L.map(([v, t]) => { const b = el('button', '', t); b.type = 'button'; b.dataset.v = v; b.setAttribute('aria-pressed', String(pickd[key] === v)); b.onclick = () => { pickd[key] = v; seg(); if (key !== 'level') demo(); }; return b; }));
  const solo = hi === 1; $('mode').hidden = solo || g.bots === false || g.friends === false; make1('mode', [['robot', g.team ? '로봇과 힘 합치기' : '로봇과 겨루기'], ['friends', '친구와 함께']]); $('f-num').hidden = lo === hi; make1('num', Array.from({ length: hi - lo + 1 }, (_, i) => [String(lo + i), `${lo + i}명`])); $('f-level').hidden = !!g.oneLevel || (pickd.mode === 'friends' && !g.levels); make1('level', [['easy', '쉬움'], ['mid', '보통'], ['hard', '어려움']]);
}
function make() { const v = new Table($('stage'), { still: test }); v.after = place; v.calm = soft; v.tap = flipSound; v.go(); return v; }
const count = () => ((g.n?.[0] ?? 2) === (g.n?.[1] ?? 2) ? g.n?.[0] ?? 2 : Number(pickd.num));
function fresh() { const n = count(); humans = pickd.mode === 'friends' ? n : 1; names = Array.from({ length: n }, (_, i) => (humans > 1 ? `${i + 1}번` : i ? BOTS[i - 1] : '나')); s = g.setup({ n, level: pickd.level, r, humans }); s.n = n; s.turn ??= 0; s.score ??= Array(n).fill(0); s.ev = []; ui = {}; moving = false; view?.open(g.id, humans > 1 ? 0 : n - 1); }
function demo() { if (!view) return; running = false; fresh(); room(); const d = g.draw(s, look(true)); view.show(d.items.map((x) => ({ ...x, on: false })), d.cam); hits([]); }
function room() {
  if (!view) return; const W = innerWidth, H = innerHeight, now = ['start', 'play', 'end'].find((k) => !$(k).hidden); if (!now) return;
  if (now === 'play') view.pad = { l: 6, r: 6, t: $('bar').getBoundingClientRect().bottom + 6, b: Math.max(8, !$('pad').hidden ? H - Math.max($('pad').getBoundingClientRect().top - 6, H * 0.3) : $('acts').childNodes.length ? H - $('acts').getBoundingClientRect().top + 6 : 8) };
  else { const q = document.querySelector(`#${now} .panel`).getBoundingClientRect(); view.pad = W >= H ? { l: 24, r: W - q.left + 24, t: 24, b: 24 } : { l: 14, r: 14, t: 14, b: H - Math.max(H * 0.24, q.top) + (now === 'start' ? 34 : 14) }; }
}
let tall = innerWidth < innerHeight; addEventListener('resize', () => { room(); const q = innerWidth < innerHeight; if (q !== tall) { tall = q; if (view && s) { view.box = null; running ? refresh() : !$('start').hidden && demo(); } } }); document.fonts?.ready.then(room);

/* ── 놀이 ── */
const me = () => (busy === true ? -1 : humans === 1 ? 0 : s.turn >= 0 ? s.turn : Math.max(0, seen)), look = (d) => ({ me: me(), ui, tall: innerWidth < innerHeight, names, demo: d, humans });
const mine = () => running && !paused && !busy && !moving && !s.over && (g.live || (s.turn >= 0 && s.turn < humans));
function after(ms, fn) { timers.push({ ms, fn }); }
function loop(now) {
  if (!running) return; const dt = Math.min(now - last, 100); last = now;
  if (!paused) { const id = run; if (g.live && !s.over && !busy) { const k = g.tick(s, dt / 1000, r, pickd.level); if (k || s.ev.length) { refresh(); check(); } } for (const t of timers) t.ms -= dt; const due = timers.filter((t) => t.ms <= 0); timers = timers.filter((t) => t.ms > 0); for (const t of due) if (running && id === run) t.fn(); }
  requestAnimationFrame(loop);
}
function start() { wake(); if (g.intro && told !== g.id) { told = g.id; return ask(g.intro[0], '<ol class="how"></ol>', [['알겠어요, 시작!', start, true]], g.intro.slice(1)); } run++; timers = []; paused = false; busy = false; seen = -1; fresh(); screen('play'); $('shout').textContent = ''; running = true; last = performance.now(); refresh(); requestAnimationFrame(loop); step(); }
/** 다음에 할 사람 */
function step() {
  if (check()) return; const p = s.turn; if (g.live) return; if (p < 0) { const w = s.wait ?? 900; s.wait = undefined; busy = false; return after(w, () => act(null)); }
  if (p >= humans) return after(g.fast ? 450 : 800, () => { if (s.over) return; act(think(g, s, r, pickd.level)); });
  if (g.secret && humans > 1 && seen !== p) { seen = p; busy = true; refresh(); $('dlg').classList.add('hide'); return ask(`${names[p]} 차례예요`, '<p>다른 친구는 잠깐 눈을 감아요.</p>', [['내 카드 보기', () => { busy = false; refresh(); }, true]]); } seen = p;
}
function act(m) {
  if (!running || (s.over && !s.dice)) return; const bot = !mine(); if (view) view.fast = bot; g.play(s, m, r); ui = {}; stamp++; flipSound(); const d = s.dice, id = run; s.dice = null; if (!d || !view) return shown();
  moving = true; d.fast = bot; hits([]); $('acts').replaceChildren(); $('say').textContent = d.say || '주사위가 굴러가요'; if (g.dice) Object.assign(d, g.dice(s, d, innerWidth < innerHeight)); view.throw(d, () => { if (running && id === run) { moving = false; shown(); } });
}
/** 바뀐 것을 보여 주고, 말이 다 걸어간 뒤 다음 사람에게 */
function shown() { moving = true; refresh(true); const w = view?.lag || 0; if (w) return after(w * 1000, () => { moving = false; refresh(); step(); }); moving = false; refresh(); step(); }
function check() { if (!s.over || busy === 'end') return s.over; busy = 'end'; refresh(); after(s.slow ?? 1700, ending); return true; }
function tap(it) { if (!mine()) return; if (it.no) { ui = { ...ui, miss: (ui.miss || 0) + 1 }; missSound(); view?.pop(it.id, 'bad'); shout(it.no, 'bad'); return refresh(); } if (it.go !== undefined) { if (g.live) { g.play(s, it.go, r); ui = {}; flipSound(); refresh(); check(); } else act(it.go); } else if (it.ui) { ui = { ...ui, ...it.ui }; flipSound(); refresh(); } }
function refresh(hold) {
  const d = g.draw(s, { ...look(), hide: busy === true }); if (view) { view.turn = s.turn; view.show(d.items, d.cam); $('cam').hidden = !d.cam; } hits(mine() ? d.items.filter((x) => x.go !== undefined || x.ui || x.no) : []);
  $('say').textContent = s.over ? '' : d.say || (s.turn >= humans ? `${names[s.turn]} 차례예요` : ''); $('acts').replaceChildren(...(mine() ? d.btn || [] : []).map(([t, o, main]) => { const b = el('button', `act${main ? ' main' : ''}`, t); b.type = 'button'; b.onclick = () => tap(o); return b; }));
  board(mine() ? d.pad : null);
  if (!g.team || g.chip) $('chips').replaceChildren(...names.map((n, i) => { const li = el('li', !g.live && i === s.turn && !s.over ? 'on' : '', n), v = g.chip ? g.chip(s, i) : `${s.score[i]}점`; li.style.setProperty('--c', SEAT[i]); if (v !== '') li.append(el('b', '', v)); return li; })); else $('chips').replaceChildren();
  if (hold) return room(); for (const e of s.ev) { if (e.text) shout(e.text, e.kind); if (e.kind !== 'say') { const at = humans === 1 && !g.team && typeof e.at === 'number' && e.at === 0 ? undefined : e.at; view?.pop(at, e.kind); (e.kind === 'bad' ? missSound : dingSound)(); } } s.ev = []; room();
}
/* ── 글쓰기 칸과 그림판: 게임이 pad: { key, kind: 'write' | 'draw', title, n, go(값) } 로 부탁해요. 쓴 것은 저장하지 않아요 ── */
let padKey = null, strokes = []; $('pad').onsubmit = (e) => e.preventDefault();
export function sketch(c, W, H, L) { c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, W, H); c.lineCap = c.lineJoin = 'round'; for (const [col, w, p] of L) { c.strokeStyle = col; c.lineWidth = w * W; c.beginPath(); c.moveTo(p[0] * W, p[1] * H); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] * W, p[i + 1] * H); if (p.length < 3) c.lineTo(p[0] * W + 0.1, p[1] * H); c.stroke(); } }
function board(p) {
  const f = $('pad'), key = p ? `${run}/${p.key}` : null; f.hidden = !p; if (key === padKey) return; padKey = key; if (!p) return; $('pad-h').textContent = p.title; const b = $('pad-b'); b.className = p.kind; b.replaceChildren(); f.classList.toggle('wide', p.kind === 'draw');
  if (p.kind === 'write') { const L = Array.from({ length: p.n || 1 }, (_, i) => { const l = el('label', ''), t = el('input'); if (p.n > 1) l.append(el('span', '', `${i + 1}`)); t.type = 'text'; t.maxLength = 12; t.spellcheck = false; t.autocomplete = 'off'; t.enterKeyHint = 'done'; t.setAttribute('aria-label', p.n > 1 ? `${i + 1}번째 낱말` : p.title); t.placeholder = p.n > 1 ? '' : p.ex || '여기에 써요'; l.append(t); b.append(l); return t; }); $('pad-ok').textContent = '다 썼어요'; const note = el('p', 'note'); note.setAttribute('role', 'alert'); b.append(note); f.onsubmit = (e) => { e.preventDefault(); if (!mine()) return; const v = L.map((t) => t.value.replace(/\s+/g, '').slice(0, 12)).filter(Boolean), bad = !v.length ? '낱말을 써 주세요' : p.check?.(v) || ''; if (bad) { note.textContent = bad; (L.find((t) => !t.value) || L[0]).focus(); return; } wake(); tap({ go: p.go(v) }); }; L[0].focus({ preventScroll: true }); return; }
  strokes = []; const c = el('canvas'), bar = el('div', 'inks'); c.width = 900; c.height = 600; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '그림판'); const q = c.getContext('2d'), again = () => sketch(q, 900, 600, strokes); let ink = '#3A2A1E', now = null; again();
  const at = (e) => { const z = c.getBoundingClientRect(); return [(e.clientX - z.left) / z.width, (e.clientY - z.top) / z.height].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000); }; c.onpointerdown = (e) => { e.preventDefault(); c.setPointerCapture(e.pointerId); now = [ink, 0.013, at(e)]; strokes.push(now); again(); }; c.onpointermove = (e) => { if (!now) return; for (const k of e.getCoalescedEvents?.() || [e]) now[2].push(...at(k)); again(); }; c.onpointerup = c.onpointercancel = () => { now = null; };
  for (const [k, t] of [['#3A2A1E', '검은색'], ['#D9482B', '빨간색'], ['#EDAE1C', '노란색'], ['#2F9464', '초록색'], ['#3E86C4', '파란색']]) { const i = el('button', 'ink'); i.type = 'button'; i.style.setProperty('--c', k); i.setAttribute('aria-label', t); i.setAttribute('aria-pressed', String(k === ink)); i.onclick = () => { ink = k; for (const x of bar.querySelectorAll('.ink')) x.setAttribute('aria-pressed', String(x === i)); }; bar.append(i); }
  const u = el('button', 'tool', '한 줄 지우기'); u.type = 'button'; u.onclick = () => { strokes.pop(); again(); }; bar.append(u); b.append(c, bar); $('pad-ok').textContent = '다 그렸어요'; f.onsubmit = (e) => { e.preventDefault(); if (mine() && strokes.length) tap({ go: p.go(strokes) }); };
}
let told = null, shoutId = 0; function shout(t, k) { const p = $('shout'), id = ++shoutId; p.textContent = t; p.className = `shout ${k === 'bad' ? 'bad' : ''} ${view?.live.on ? 'up' : ''}`; void p.offsetWidth; p.classList.add('pop'); after(1300, () => id === shoutId && (p.textContent = '')); }
/* 누르는 곳: 3D 물건 위에 보이지 않는 단추를 얹어요(키보드·화면 읽기도 돼요) */
let spots = [];
function hits(L) {
  const old = new Map([...$('hits').children].map((b) => [b.dataset.id, b])), keep = new Set(); spots = L.map((it) => { let b = old.get(it.id); if (!b) { b = el('button', 'hit'); b.type = 'button'; b.dataset.id = it.id; b.onclick = () => tap(b.it); $('hits').append(b); } b.it = it; keep.add(it.id); b.style.zIndex = Math.round((it.y || 0) * 20) + 1; const t = it.a || [it.tl, it.t, it.s, it.e].filter((v) => v !== undefined && v !== '').join(' ') || (it.pips ? `${it.pips}` : it.back ? '뒤집힌 카드' : '놓을 자리'); b.setAttribute('aria-label', String(t).replace(/\n/g, ' ')); return { id: it.id, b }; }); for (const [id, b] of old) if (!keep.has(id)) b.remove();
}
function place() { if ($('play').hidden) return; for (const { id, b } of spots) { const q = view.rect(id); if (!q) continue; let [x, y, w, h] = q; if (w < 44) { x -= (44 - w) / 2; w = 44; } if (h < 44) { y -= (44 - h) / 2; h = 44; } b.style.width = `${w.toFixed(1)}px`; b.style.height = `${h.toFixed(1)}px`; b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; } }

/* ── 결과 ── */
function ending() {
  running = false; run++; timers = []; busy = false; const solo = humans === 1, team = g.team || names.length === 1; let head, L = [];
  if (team) head = s.end || '끝났어요!'; else { const v = g.final ? g.final(s) : s.win !== undefined ? s.score.map((_, i) => (i === s.win ? 1 : 0)) : s.score; L = ranking(v, g.low); const top = L.filter((x) => x.rank === 1); head = top.length === names.length ? '비겼어요!' : top.length > 1 ? `${top.map((x) => names[x.i]).join(', ')} 공동 1등!` : solo && !top[0].i ? '내가 이겼어요!' : `${names[top[0].i]} 1등!`; }
  $('end-h').textContent = head; $('end-p').textContent = s.note || ''; $('end-p').hidden = !s.note; $('rank').hidden = !L.length; $('rank').replaceChildren(...L.map((x) => { const li = el('li'); li.append(el('span', '', `${x.rank}등`), el('span', '', names[x.i]), el('span', '', g.chip ? String(g.chip(s, x.i)) : `${s.score[x.i]}점`)); return li; }));
  hits([]); endSound(); screen('end'); if (!team || s.good !== false) view?.party(); $('end-h').focus({ preventScroll: true });
}

/* ── 창 ── */
function ask(title, body, buttons, lines) { $('dlg-h').textContent = title; $('dlg-b').innerHTML = body; if (lines) $('dlg-b').firstChild.replaceChildren(...lines.map((t) => el('li', '', t))); $('dlg-r').replaceChildren(...buttons.map(([t, fn, main]) => { const b = el('button', main ? 'go' : 'tool', t); b.type = 'button'; b.onclick = () => { $('dlg').close(); fn?.(); }; return b; })); if (!$('dlg').open) $('dlg').showModal(); }
const resume = () => { paused = false; last = performance.now(); refresh(); };
function hold() { if (!running || paused || $('dlg').open) return; paused = true; ask('잠깐 멈췄어요', '', [[`편안한 화면 ${soft ? '끄기' : '켜기'}`, () => { setCalm(!soft); resume(); }], ['이어서 하기', resume, true]]); }
$('dlg').addEventListener('close', () => $('dlg').classList.remove('hide')); $('dlg').addEventListener('cancel', (e) => { e.preventDefault(); $('dlg-r').querySelector('.go').click(); });
$('help').onclick = () => { ask('놀이 방법', '<ol class="how"></ol>', [['알겠어요', null, true]]); $('dlg-b').firstChild.replaceChildren(...g.how.map((t) => el('li', '', t))); };
$('go').onclick = start; $('again').onclick = start; $('home').onclick = () => { screen('start'); seg(); demo(); }; const away = () => { running = false; view?.fx.stop(); history.replaceState(null, '', location.pathname + location.search); screen('list'); }; $('back').onclick = away; $('other').onclick = away; $('pause').onclick = hold;
$('quit').onclick = () => { if (!running || paused || $('dlg').open) return; paused = true; ask('게임을 그만할까요?', '<p>지금까지 한 놀이는 사라져요.</p>', [['계속하기', resume, true], ['그만하기', () => { running = false; run++; timers = []; busy = false; screen('start'); seg(); demo(); }]]); };
function setCalm(on) { soft = on; if (view) view.calm = on; $('calm').setAttribute('aria-pressed', String(on)); $('calm').textContent = on ? '편안한 화면 켜짐' : '편안한 화면 꺼짐'; } setCalm(soft); $('calm').onclick = () => setCalm(!soft);
$('sound').onclick = () => { sound = !sound; setSound(sound); $('sound').setAttribute('aria-pressed', String(sound)); $('sound').textContent = sound ? '소리 켜짐' : '소리 꺼짐'; };
/* 시점: 단추로 위에서 보기, 손가락으로 밀어 돌려 보기 */
const camText = () => { $('cam').textContent = view?.over ? '가까이 보기' : '위에서 보기'; $('cam').setAttribute('aria-pressed', String(!!view?.over)); }; $('cam').onclick = () => { if (!view) return; view.over = !view.over; view.drag = [0, 0]; camText(); };
let grab = null; $('play').addEventListener('pointerdown', (e) => { grab = view?.cam && !e.target.closest('.bar, .act, .pad') ? { x: e.clientX, y: e.clientY, a: [...view.drag], on: false } : null; }); addEventListener('pointermove', (e) => { if (!grab) return; const x = e.clientX - grab.x, y = e.clientY - grab.y; if (!grab.on && Math.hypot(x, y) < 12) return; grab.on = true; const c = (v, m) => Math.max(-m, Math.min(m, v)); view.drag = [c(grab.a[0] - x * 0.006, 1.3), c(grab.a[1] + y * 0.004, 0.7)]; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (grab?.on) setTimeout(() => { grab = null; }, 0); else grab = null; }); $('play').addEventListener('click', (e) => { if (grab?.on) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); });
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id && id !== info?.id && !running) open(id); }); if (location.hash) open(location.hash.slice(1));
if (test) window.__b = { get view() { return view; }, get s() { return s; }, get g() { return g; }, set pick(v) { Object.assign(pickd, v); seg(); demo(); }, open, start, get mine() { return mine(); }, get humans() { return humans; }, same, get stamp() { return stamp; } };
// 아이 놀이터 안에서 한 게임만 열었을 때: 선생님이 고르지 않은 게임으로는 가지 않아요
if (location.hash && window.top !== window) { let kid = false; try { kid = !!JSON.parse(sessionStorage.getItem('bb.account') || '{}').token; } catch { /* 그대로 */ } if (kid) { $('back').hidden = $('other').hidden = true; } }
