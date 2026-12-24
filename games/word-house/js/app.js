import { deal, dealCards, dealPics, planCards, nextSpot, words, put, pop, swap, used, score, worth, plan, ranking, read, COLS, ROWS, BONUS } from './game.js';
import { PICS } from './pics.js'; import { isVowel, heads } from './hangul.js'; import { parse } from './dict.js'; import { HouseView, SEAT } from './view.js';
import { hasWebGL, calm } from '../../../hub/3d/stage.js';
import { wake, setSound, dingSound, missSound, flipSound, endSound } from '../../../hub/3d/boardsound.js';

const $ = (id) => document.getElementById(id), ROBOTS = ['기와봇', '꽃님봇', '감돌봇'];
const SMART = { easy: { most: 2, tries: 1, long: 2 }, mid: { most: 4, tries: 6, long: 3 }, hard: { most: 9, tries: 60, long: 4 } };
const OPTIONS = {
  mode: [['robot', '로봇과 겨루기'], ['friends', '친구와 둘이']],
  num: [['2', '2명'], ['3', '3명'], ['4', '4명']],
  level: [['easy', '쉬움'], ['mid', '보통'], ['hard', '어려움']],
  time: [['60', '1분'], ['180', '3분'], ['300', '5분']],
  rounds: [['1', '1판'], ['3', '3판'], ['5', '5판']],
};
const pick = { mode: 'robot', num: '3', level: 'easy', time: '300', rounds: '1' };
let dic, names, humans, boards, total, round, sel, ready, bots, helps, left, spent, phase, paused, running = false, soft = calm, soundOn = true, timers = [], run = 0, last = 0;
const known = (w) => dic.has(w);

/* ── 시작 화면 ── */
for (const [key, list] of Object.entries(OPTIONS)) for (const [value, t] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.v = value; b.addEventListener('click', () => { pick[key] = value; paint(); }); $(key).append(b); }
function paint() { const small = Math.max(innerWidth, innerHeight) < 1000 || innerWidth < 760; if (small && !running) pick.mode = 'robot'; const fr = pick.mode === 'friends'; for (const key of Object.keys(OPTIONS)) for (const b of $(key).children) b.setAttribute('aria-pressed', String(b.dataset.v === pick[key])); $('mode').children[1].disabled = small; $('small').hidden = !small; $('f-num').hidden = fr; $('tip').textContent = { easy: '그림을 보고 글자 카드로 지어요.', mid: '그림을 보고 자음과 모음으로 지어요.', hard: '그림 없이 자음과 모음으로 지어요.' }[pick.level]; }
paint();
const test = location.search.startsWith('?test'), view = hasWebGL() ? new HouseView($('stage'), { still: test }) : null;
if (!view) { $('go').disabled = true; $('no3d').hidden = false; }
const loading = import('./words.js').then((m) => { dic = parse(m.default); });
loading.catch(() => { $('go').textContent = '사전을 못 불러왔어요'; $('go').disabled = true; });

function room() {
  if (!view) return; const W = innerWidth, H = innerHeight, now = ['start', 'play', 'end'].find((s) => !$(s).hidden);
  if (now === 'play') view.pad = { l: 3, r: 3, t: $('bar').getBoundingClientRect().bottom + 4, b: 8 };
  else { const s = document.querySelector(`#${now} .panel`).getBoundingClientRect(); view.pad = W >= H ? { l: 24, r: W - s.left + 24, t: 30, b: 30 } : { l: 14, r: 14, t: 14, b: H - Math.max(H * 0.24, s.top) + 62 }; }
}
/** 시작 화면에 보여 줄 모습 */
function demo() {
  if (!view) return; room(); view.set(1, 2); const mk = (tiles, list) => { const b = { tiles: [...tiles], cells: Array.from({ length: COLS * ROWS }, () => []) }; for (const [c, w] of list) for (const j of w) b.cells[c].push(b.tiles.findIndex((x, t) => x === j && !used(b, t))); return b; };
  boards = [mk('ㄱㄱㄴㄴㄷㄹㅁㅅㅇㅈㅎㅏㅏㅏㅓㅗㅜㅡㅣㅣ', [[13, 'ㅎㅏㄴ'], [14, 'ㄱㅡㄹ'], [20, 'ㅈㅏ']]), mk('ㄴㅏㅁㅜ', [[13, 'ㄴㅏ'], [14, 'ㅁㅜ']]), mk('ㅂㅏㄷㅏ', [[14, 'ㅂㅏ'], [20, 'ㄷㅏ']])]; view.deal(boards); boards.forEach((b, i) => view.sync(i, new Set(b.cells.flatMap((c, k) => (c.length ? [k] : [])))));
}
let shape = innerWidth > innerHeight;
addEventListener('resize', () => { room(); paint(); const now = innerWidth > innerHeight; if (!view || now === shape) return; shape = now; if (!$('start').hidden) return demo(); if (!view.cfg || !boards) return; view.set(...view.cfg); view.deal(boards); names.forEach((_, i) => refresh(i)); if (running && phase === 'play') humans.forEach((i) => { if (ready.has(i)) return; view.pick(i, sel[i]); }); });
demo(); document.fonts?.ready.then(room);
function show(id) { for (const s of ['start', 'play', 'end']) $(s).hidden = s !== id; scrollTo(0, 0); room(); }

/* ── 시간: 멈추면 모두 함께 멈춰요 ── */
function after(ms, fn) { timers.push({ ms, fn }); }
function loop(now) {
  if (!running) return; const dt = Math.min(now - last, 100); last = now;
  if (!paused) {
    if (phase === 'play') { left -= dt; spent += dt; clock(); robots(); if (left <= 0) close('시간 끝!'); }
    for (const t of timers) t.ms -= dt; const due = timers.filter((t) => t.ms <= 0), id = run; timers = timers.filter((t) => t.ms > 0); for (const t of due) if (running && id === run) t.fn();
  } requestAnimationFrame(loop);
}
function clock() { const s = Math.max(0, Math.ceil(left / 1000)), t = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if ($('clock').textContent !== t) $('clock').textContent = t; $('clock').classList.toggle('hurry', phase === 'play' && s <= 10); }

/* ── 놀이 ── */
async function start() {
  wake(); if (!dic) { $('go').textContent = '사전을 펴는 중…'; try { await loading; } catch { return; } $('go').textContent = '게임 시작'; if ($('start').hidden) return; }
  const solo = pick.mode === 'robot', n = solo ? Number(pick.num) : 2; run++; timers = []; paused = false; humans = solo ? [0] : [0, 1]; names = Array.from({ length: n }, (_, i) => (solo ? (i ? ROBOTS[i - 1] : '나') : `${i + 1}번`)); total = names.map(() => 0); round = 0;
  show('play'); view.set(humans.length, solo ? n - 1 : 0, pick.level === 'easy' ? 12 : 20, pick.level === 'hard' ? 0 : 1); build(); running = true; last = performance.now(); requestAnimationFrame(loop); begin();
}
/** 칸·조각 버튼과 이름표 */
function build() {
  const box = $('tags'); box.replaceChildren(); names.forEach((name, i) => {
    const tag = document.createElement('p'); tag.className = `name${names.length > 3 && !humans.includes(i) ? ' many' : ''}`; tag.id = `name${i}`; tag.style.setProperty('--c', SEAT[i]); tag.innerHTML = '<span></span><span class="pt"></span>'; tag.firstChild.textContent = name;
    if (!humans.includes(i)) return box.append(tag);
    for (let c = 0; c < COLS * ROWS; c++) { const b = document.createElement('button'); b.type = 'button'; b.className = 'cell'; b.dataset.i = i; b.dataset.c = c; box.append(b); }
    for (let t = 0; t < 20; t++) { const b = document.createElement('button'); b.type = 'button'; b.className = 'bit'; b.dataset.i = i; b.dataset.t = t; press(b, () => add(i, t)); box.append(b); }
    const pics = document.createElement('div'); pics.className = 'pics'; pics.id = `pics${i}`; for (let k = 0; k < 5; k++) { const b = document.createElement('button'); b.type = 'button'; press(b, () => { const w = boards[i].pics?.[k]; if (!can(i) || !w) return; helps[i].add(w); flipSound(); cards(i); }); pics.append(b); } box.append(pics);
    const bar = document.createElement('div'); bar.className = 'acts'; bar.id = `acts${i}`; box.append(tag); for (const [t, c, fn] of [['지우기', 'act', () => undo(i)], ['다 됐어요', 'act ok', () => finish(i)]]) { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; if (humans.length > 1) b.setAttribute('aria-label', `${name} ${t}`); press(b, fn); bar.append(b); } box.append(bar);
  });
}
function begin() {
  round++; phase = 'play'; boards = { easy: dealCards, mid: dealPics, hard: deal }[pick.level](names.length, pick.level === 'mid' ? humans : undefined); helps = names.map(() => new Set()); sel = names.map(() => 2 * COLS + (pick.level === 'easy' ? 0 : 2)); ready = new Set(); left = Number(pick.time) * 1000; spent = 0; view.deal(boards); names.forEach((_, i) => refresh(i)); humans.forEach((i) => view.pick(i, sel[i])); $('round').textContent = `${round}판 / ${pick.rounds}판`; room(); clock(); flipSound(); say(pick.level === 'easy' ? '그림의 이름을 글자 카드로 지어요' : '칸을 고르고 조각을 눌러요'); after(2200, () => phase === 'play' && say(''));
  const T = left, o = SMART[pick.level]; bots = names.map((_, i) => { if (humans.includes(i)) return null; const p = pick.level === 'easy' ? planCards(boards[i]) : plan(boards[i], o), steps = p.flatMap((g) => g.put); return steps.map(([c, t], k) => ({ c, t, at: T * (0.06 + (0.84 * (k + 1)) / steps.length * (0.75 + Math.random() * 0.25)) })).sort((a, b) => a.at - b.at || 0); });
}
/** 점수와 색 다시 칠하기 */
function refresh(i, from = null, party = false) {
  const s = score(boards[i], known), good = new Set(s.good.flatMap((x) => x.cells)), z = view.zones[i]; view.sync(i, good, from); const el = $(`name${i}`); if (el) el.querySelector('.pt').textContent = `${s.pt}점`;
  if (party) { const fresh = s.good.filter((x) => !(z.had || new Set()).has(x.w) && x.cells.length > 1); if (fresh.length) { view.cheer(i, fresh.flatMap((x) => x.cells)); if (humans.includes(i)) dingSound(); } } if (z) z.had = new Set(s.good.map((x) => x.w)); if (humans.includes(i)) { labels(i); cards(i); } return s;
}
function labels(i) { document.querySelectorAll(`.cell[data-i="${i}"]`).forEach((b) => { const c = Number(b.dataset.c), x = boards[i].cells[c].length ? read(boards[i], c) : null; b.setAttribute('aria-label', `${Math.floor(c / COLS) + 1}줄 ${(c % COLS) + 1}칸 ${x ? x.ch : '빈칸'}`); b.setAttribute('aria-pressed', String(sel[i] === c)); }); document.querySelectorAll(`.bit[data-i="${i}"]`).forEach((b) => { const t = Number(b.dataset.t); b.hidden = !boards[i].tiles[t] || used(boards[i], t); b.setAttribute('aria-label', ((j) => `${!j || j >= '가' ? '글자' : isVowel(j) ? '모음' : '자음'} ${j}`)(boards[i].tiles[t])); }); }
const can = (i) => phase === 'play' && !paused && !ready.has(i);
function choose(i, c) { sel[i] = c; view.pick(i, c); labels(i); }
function add(i, t) { if (!can(i)) return; if (!put(boards[i], sel[i], t)) { missSound(); say('이 칸에는 못 넣어요. 다른 칸을 골라요', 'no'); after(1500, () => $('say').textContent.startsWith('이 칸') && say('')); return; } flipSound(); refresh(i, [t, sel[i]], true); if (pick.level === 'easy') step(i); }
function undo(i) { if (!can(i)) return; if (!boards[i].cells[sel[i]].length) { const b = boards[i].cells, c = sel[i]; if (pick.level !== 'easy' || !(c % COLS) || !b[c - 1].length) return; choose(i, c - 1); } pop(boards[i], sel[i]); flipSound(); refresh(i, null, true); }
/** 그림 카드: 누르면 첫소리를 알려 주고, 지으면 낱말이 나타나요 */
function cards(i) { const b = boards[i], done = new Set(score(b, known).good.map((x) => x.w)); document.querySelectorAll(`#pics${i} button`).forEach((e, k) => { const w = b.pics?.[k]; e.hidden = !w; if (!w) return; const ok = done.has(w), open = helps[i].has(w); e.className = `pic${ok ? ' done' : ''}`; e.innerHTML = '<span aria-hidden="true"></span><b></b>'; e.firstChild.textContent = PICS[w]; e.lastChild.textContent = ok ? w : open ? heads(w) : '○'.repeat(w.length); e.setAttribute('aria-label', ok ? `${w} 다 지었어요` : `${PICS[w]} ${w.length}글자 낱말${open ? `, 첫소리 ${heads(w)}` : ', 누르면 첫소리를 알려 줘요'}`); }); }
/** 글자 카드로 할 때는 다음 칸으로 저절로 옮겨 가요 */
function step(i) {
  const b = boards[i], c = sel[i], run = words(b, known).find((x) => x.cells.includes(c) && b.pics.includes(x.w)); if (run) { const s = nextSpot(b); if (s >= 0) choose(i, s); } else if (c % COLS < COLS - 1 && !b.cells[c + 1].length) choose(i, c + 1);
  if (score(b, known).all) { const id = round; after(1000, () => id === round && score(boards[i], known).all && finish(i)); }
}
function finish(i) { if (!can(i)) return; ready.add(i); view.pick(i, -1); $(`acts${i}`).classList.add('done'); flipSound(); if (humans.every((k) => ready.has(k))) { bots.forEach((l, k) => { if (!l) return; for (const s of l) if (s.at <= spent + left) put(boards[k], s.c, s.t); l.length = 0; refresh(k, null, true); }); close('다 지었어요!'); } else { say(`${names[i]} 다 됐어요`); after(1500, () => phase === 'play' && say('')); } }
function robots() { bots.forEach((l, i) => { if (!l?.length || spent < l[0].at) return; const s = l.shift(); put(boards[i], s.c, s.t); refresh(i, null, true); }); }
function close(text) { phase = 'over'; clock(); say(text, 'ok'); dingSound(); humans.forEach((i) => { view.pick(i, -1); }); after(1700, results); }
function results() {
  say(''); document.querySelectorAll('.acts').forEach((e) => e.classList.remove('done')); const box = document.createElement('div'), lastOne = round >= Number(pick.rounds);
  names.map((name, i) => ({ name, i, s: score(boards[i], known) })).sort((a, b) => b.s.pt - a.s.pt).forEach(({ name, i, s }) => {
    total[i] += s.pt; const d = document.createElement('section'); d.className = 'made'; d.style.setProperty('--c', SEAT[i]); d.innerHTML = '<h3><span></span><b></b></h3><p></p>'; d.querySelector('span').textContent = name; d.querySelector('b').textContent = `${s.pt}점`; const p = d.lastChild;
    const chip = (t, c = '') => { const e = document.createElement('span'); e.className = `chip ${c}`; e.textContent = t; p.append(e, ' '); }; s.good.forEach((x) => chip(`${x.w} +${worth(x.cells.length)}`)); if (s.all) chip(`조각 다 쓰기 +${BONUS}`, 'plus'); if (humans.includes(i)) s.list.filter((x) => !x.ok).forEach((x) => chip(x.w, 'off')); if (!p.childNodes.length) p.textContent = '만든 낱말이 없어요'; box.append(d);
  });
  ask('이런 낱말을 지었어요', '', [[lastOne ? '결과 보기' : '다음 판 하기', lastOne ? ending : begin, true]]); $('dlg-b').replaceChildren(box); $('dlg').scrollTop = 0;
}
function ending() {
  running = false; run++; timers = []; const list = ranking(total), first = list.filter((x) => x.rank === 1), solo = pick.mode === 'robot';
  $('end-h').textContent = first.length > 1 ? `${first.map((x) => names[x.who]).join(', ')} 공동 1등!` : solo && !first[0].who ? '내가 이겼어요!' : `${names[first[0].who]} 1등!`;
  $('rank').replaceChildren(...list.map((x) => { const li = document.createElement('li'); for (const [c, t] of [['r', `${x.rank}등`], ['n', names[x.who]], ['d', ''], ['c', `${x.score}점`]]) { const e = document.createElement('span'); e.className = c; e.textContent = t; li.append(e); } return li; }));
  endSound(); show('end'); view.party(first.map((x) => x.who)); $('end-h').focus({ preventScroll: true });
}
function say(t, kind = '') { const p = $('say'); p.textContent = t; p.className = `say ${kind}`; if (t) { void p.offsetWidth; p.classList.add('pop'); } }

/* ── 누르기와 끌기 ── */
function press(el, fn) { el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); }); el.addEventListener('click', (e) => { if (e.detail === 0) fn(); }); }
const drags = new Map(); // 놓은 글자는 끌어서 다른 칸으로 옮길 수 있어요
$('tags').addEventListener('pointerdown', (e) => { const b = e.target.closest('.cell'); if (!b) return; e.preventDefault(); const i = Number(b.dataset.i), c = Number(b.dataset.c); if (!can(i)) return; choose(i, c); if (boards[i].cells[c].length) drags.set(e.pointerId, { i, c, x: e.clientX, y: e.clientY }); });
$('tags').addEventListener('click', (e) => { const b = e.target.closest('.cell'); if (b && e.detail === 0 && can(Number(b.dataset.i))) choose(Number(b.dataset.i), Number(b.dataset.c)); });
addEventListener('pointermove', (e) => { const d = drags.get(e.pointerId); if (!d || !can(d.i)) return; if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return; d.on = true; const g = view.ground(d.i, e.clientX, e.clientY); if (g) { view.lift(d.i, d.c, true, g.x, g.z); if (g.cell >= 0) view.pick(d.i, g.cell); } });
const drop = (cancel) => (e) => { const d = drags.get(e.pointerId); drags.delete(e.pointerId); if (!d?.on) return; view.lift(d.i, d.c, false); const g = view.ground(d.i, e.clientX, e.clientY); if (cancel || !can(d.i) || !g || g.cell < 0) return view.pick(d.i, sel[d.i]); swap(boards[d.i], d.c, g.cell); choose(d.i, g.cell); flipSound(); refresh(d.i, null, true); };
addEventListener('pointerup', drop(false)); addEventListener('pointercancel', drop(true));
view && (view.after = () => { // 버튼과 이름표를 3D 자리에 맞춰요
  if ($('play').hidden || !names) return; const put = (el, [x, y, s], d = 0) => { if (d) el.style.width = el.style.height = `${(s * d).toFixed(1)}px`; el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; };
  document.querySelectorAll('.cell').forEach((b) => { const z = view.zones[b.dataset.i]; if (z) put(b, view.spot(z.i, ...view.cellAt(z, Number(b.dataset.c))), 0.98); }); document.querySelectorAll('.bit').forEach((b) => { const z = view.zones[b.dataset.i]; if (z) put(b, view.spot(z.i, ...view.trayAt(z, Number(b.dataset.t))), 1); });
  view.zones.forEach((z, i) => { const el = $(z.bot ? `name${i}` : `acts${i}`); if (!el) return; put(el, z.bot ? view.spot(i, 0, names.length > 3 && innerWidth <= 400 ? 0.9 : 3.9) : view.spot(i, ...z.bar)); if (!z.bot) { const e = $(`pics${i}`), p = view.spot(i, ...z.pic); e.style.width = `${(p[2] * (z.cols + 0.4)).toFixed(0)}px`; put(e, p); put($(`name${i}`), view.tall && view.robots ? view.spot(i, 0, z.bar[1] + 1.12) : view.spot(i, z.bx, z.bz + (view.tall ? -1 : 1) * (ROWS / 2 + 0.42))); } });
});

/* ── 창 ── */
function ask(title, body, buttons) {
  $('dlg-h').textContent = title; $('dlg-b').innerHTML = body; $('dlg-r').replaceChildren();
  for (const [t, fn, main] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = main ? 'go' : 'tool'; b.addEventListener('click', () => { $('dlg').close(); fn?.(); }); $('dlg-r').append(b); }
  if (!$('dlg').open) $('dlg').showModal();
}
const resume = () => { paused = false; last = performance.now(); };
function hold() { if (!running || paused || $('dlg').open) return; paused = true; $('dlg').classList.add('hide'); ask('잠깐 멈췄어요', '<p>글자 조각은 가려 두었어요.</p>', [[`편안한 화면 ${soft ? '끄기' : '켜기'}`, () => { setCalm(!soft); resume(); }], ['이어서 하기', resume, true]]); }
$('dlg').addEventListener('close', () => $('dlg').classList.remove('hide'));
$('dlg').addEventListener('cancel', (e) => { e.preventDefault(); $('dlg-r').querySelector('.go').click(); });
$('help').addEventListener('click', () => ask('놀이 방법', `<ol class="how">
  <li>쉬움은 <b>글자 카드</b> 12장, 보통과 어려움은 자음 11개와 모음 9개를 받아요.</li>
  <li>그림의 이름을 떠올려 조각을 눌러요. 그림을 누르면 <b>첫소리</b>를 알려 줘요. 다른 낱말을 지어도 좋아요.</li>
  <li>글자를 가로나 세로로 이어 <b>낱말</b>을 지어요. 맞는 낱말은 노랗게 변해요.</li>
  <li>자음과 모음은 합쳐져요. ㅏ와 ㅣ를 합치면 ㅐ, ㄱ을 두 번 넣으면 ㄲ이에요.</li>
  <li>놓은 글자는 끌어서 옮길 수 있어요.</li>
  <li>시간이 끝나면 점수를 세요. 긴 낱말일수록 점수가 커요.</li></ol>
  <p class="ex">1글자 1점 · 2글자 3점<br>3글자 6점 · 4글자 10점<br>조각을 다 쓰면 +10점</p>`, [['알겠어요', null, true]]));
$('go').addEventListener('click', start); $('again').addEventListener('click', start);
const home = () => { show('start'); paint(); demo(); }; $('home').addEventListener('click', home);
$('pause').addEventListener('click', hold);
$('quit').addEventListener('click', () => { if (!running || paused) return; paused = true; ask('게임을 그만할까요?', '<p>지금까지 지은 낱말은 사라져요.</p>', [['계속하기', resume, true], ['그만하기', () => { running = false; run++; timers = []; home(); }]]); });
/* 편안한 화면: 흔들림과 번쩍임을 줄여요 */
function setCalm(on) { soft = on; if (view) view.calm = on; $('calm').setAttribute('aria-pressed', String(on)); $('calm').textContent = on ? '편안한 화면 켜짐' : '편안한 화면 꺼짐'; }
setCalm(soft); $('calm').addEventListener('click', () => setCalm(!soft));
$('sound').addEventListener('click', () => { soundOn = !soundOn; setSound(soundOn); $('sound').setAttribute('aria-pressed', String(soundOn)); $('sound').textContent = soundOn ? '소리 켜짐' : '소리 꺼짐'; });
document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); });
if (test) window.__g = { view, get boards() { return boards; }, set boards(v) { boards = v; }, get phase() { return phase; }, get sel() { return sel; }, get total() { return total; }, get helps() { return helps; }, get left() { return left; }, set left(v) { left = v; }, set spent(v) { spent = v; }, refresh, score: (i) => score(boards[i], known) };
