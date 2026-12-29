// 🕹️ 우리 반 오락실 화면: 오락실 → 주문서(한 화면에 하나씩) → 뚝딱 → 해 보고 바꾸기 → 걸기(이기지 않아도 걸 수 있어요)
import * as A from './art.js';
import * as K from './parts.js';
import { mountPlayer, thumb, sound } from './player.js';
import { store, online, login } from './store.js';
import { DUELS, ITEMS, MIN_ITEMS, MAX_ITEMS, isRace } from './duel/kinds.js';
import { backToPlaza } from '../../learning-island/js/hud.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const el = (t, p = {}, ...kids) => { const n = document.createElement(t); for (const [k, v] of Object.entries(p)) { if (k === 'class') n.className = v; else if (k in n && k !== 'list') n[k] = v; else n.setAttribute(k, v); } n.append(...kids.filter((x) => x != null)); return n; };
const btn = (txt, on, cls = '') => el('button', { type: 'button', class: 'btn ' + cls, onclick: on }, txt);
const img = (svg, alt = '') => { const i = el('img', { alt, width: 90, height: 100 }); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; };
let tt = 0; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }
function ask(text, yes) { const d = $('#ask'); $('#askText').textContent = text; $('#askYes').textContent = yes; d.showModal(); return new Promise((res) => { const end = (v) => { d.close(); res(v); }; $('#askYes').onclick = () => end(true); $('#askNo').onclick = () => end(false); d.oncancel = () => res(false); }); }

// 로그인 창: 'in' 로그인함 · 'local' 로그인 없이 이 기기에 걸기 · '' 닫음
function askLogin(text, local) {
  const d = $('#login'), say = $('#logSay'), go = $('#logGo'); $('#logText').textContent = text; say.textContent = ''; $('#logPin').value = ''; $('#logLocal').hidden = !local; d.showModal();
  return new Promise((res) => {
    const end = (v) => { d.close(); res(v); };
    $('#logForm').onsubmit = async (e) => { e.preventDefault(); const id = $('#logId').value.trim(), pin = $('#logPin').value.trim(); if (!id || !pin) { say.textContent = '아이디와 비밀번호를 써 주세요'; return; } go.disabled = true; say.textContent = '들어가는 중…'; try { await login(id, pin); end('in'); } catch (er) { say.textContent = er.message; } go.disabled = false; };
    $('#logLocal').onclick = () => end('local'); $('#logNo').onclick = () => end(''); d.oncancel = () => res('');
  });
}

let stop = () => {}, D = null, list = null, tab = 'new', seq = 0;   // D: 만들던 게임 { g, won, id(이미 건 게임) }
function show(title, home, ...nodes) { stop(); stop = () => {}; seq++; $('#title').textContent = title; $('#back').hidden = home; $('#plaza').hidden = !home; app.replaceChildren(...nodes.filter(Boolean)); scrollTo(0, 0); app.focus({ preventScroll: true }); }
$('#back').onclick = () => { if (D && !D.shown) keep(); location.hash = ''; gallery(); };
// 배움섬 창의 「나가기」: 게임 중이면 게임만 끝내고 오락실로(true). 오락실 첫 화면이거나 인기 작품관에서 바로 연 게임이면 창을 닫아요(false)
window.islandBack = () => { if ($('#back').hidden || location.hash.startsWith('#play=')) return false; $('#ask').open && $('#askNo').click(); $('#login').open && $('#logNo').click(); $('#back').click(); return true; };
// 배움섬 창 안이면 창을 닫고, 새 탭이면 탭을 닫거나 배움섬으로 가요(만들던 게임은 저장하고)
$('#plaza').onclick = async () => { clearTimeout(kt); if (D && ready(D.g)) await Promise.race([store.saveDraft(D).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]); backToPlaza(); };
$('#snd').onclick = (e) => { sound.on = !sound.on; e.target.textContent = sound.on ? '🔊' : '🔇'; e.target.setAttribute('aria-label', sound.on ? '소리 끄기' : '소리 켜기'); e.target.setAttribute('aria-pressed', sound.on); };
let kt = 0; function keep() { clearTimeout(kt); if (D && ready(D.g)) kt = setTimeout(() => store.saveDraft(D).catch(() => {}), 700); }
const ready = (g) => !!K.cleanGame(g);

// ─────────── 오락실 ───────────
const SAMPLES = [
  { move: 'jump', goal: 'rescue', foe: 'fall', hero: '소방관', foeArt: '불꽃', place: '마을', name: '번개 소방관 대작전' },
  { move: 'fly', goal: 'deliver', foe: 'bounce', hero: '우주비행사', foeArt: '운석', good: '선물', place: '우주', name: '반짝반짝 우주 배달' },
  { move: 'drive', goal: 'collect', foe: 'chase', hero: '닌자', foeArt: '로봇', good: '동전', place: '운동장', name: '수상한 닌자 달리기' },
  { move: 'shoot', goal: 'hit', foe: 'throw', hero: '남학생', foeArt: '눈덩이', place: '눈 덮인 산', name: '꽁꽁 눈싸움' },
  { move: 'run', goal: 'reach', foe: 'pop', hero: '축구 선수', foeArt: '몬스터', place: '숲', name: '신나는 숲 달리기' },
  { kind: 'sp', sp: 'brick', hero: '요리사', good: '과자', place: '교실', name: '배고픈 과자 깨기' },
  { kind: 'duel', duel: 'car', place: '마을', items: ['rocket', 'banana', 'snow', 'swap', 'star'], name: '번개 자동차 한판 승부' },
  { kind: 'duel', duel: 'freeze', place: '숲', items: ['rocket', 'shield', 'swap'], name: '수상한 무궁화 대작전' },
  { kind: 'duel', duel: 'push', place: '우주', items: ['shield', 'rocket', 'tornado', 'star'], name: '말랑말랑 밀어내기 축제' },
].map((x) => K.cleanGame({ kind: 'mix', level: 'easy', ...x }));
function frame(x, sample) {
  const cv = el('canvas', { width: 480, height: 288 }); thumb(cv, x.g).catch(() => {});
  const o = el('button', { type: 'button', class: 'open', onclick: () => playFriend(x, sample) }, cv, el('span', { class: 't' }, x.g.name || '이름 없는 게임'), el('span', { class: 'm' }, sample ? K.kindName(x.g) : x.local ? '내 게임 · 이 기기에만 있어요' : `${x.mine ? '내 게임' : x.by} · 👍 ${x.likes}`));
  const f = el('div', { class: 'frame' }, o);
  if (x.mine) f.append(el('div', { class: 'row' }, btn('고치기', async () => { if (D && ready(D.g) && D.id !== x.id && !await ask('만들던 게임이 있어요. 그 게임 대신 이걸 고칠까요?', '이걸 고칠래요')) return; D = { g: x.g, won: false, id: x.id }; studio(); }), btn('내리기', async (e) => { if (!await ask(`「${x.g.name}」을 오락실에서 내릴까요?`, '내릴래요')) return; e.target.disabled = true; try { await store.del(x.id); if (D?.id === x.id) D.id = ''; toast('게임을 내렸어요'); gallery(true); } catch (er) { toast(er.message); e.target.disabled = false; } })));
  return f;
}
// 걸린 게임 받기: 어느 답이든 먼저 온 것을 지금 화면에 바로 그려요. 잠깐 끊기면 저절로 두 번 더 불러요
let asked = 0, got = 0, waiting = 0, draw = () => {}, fail = () => {};
function pull(tries = 2) {
  const no = ++asked, on = online(); waiting++; store.list().then((l) => { waiting--; if (no < got || on !== online()) return; got = no; list = l; draw(); }, (e) => { waiting--; if (no < asked) return; if (tries && !e.relogin) return void setTimeout(() => { if (no === asked) pull(tries - 1); }, tries === 2 ? 700 : 2500); fail(e); });
}
async function gallery(fresh = true) {
  const grid = el('div', { class: 'grid' }), tabs = el('div', { class: 'tabs' });
  const art = el('div', { class: 'art' }, ...['소방관', '공주', '우주비행사'].map((n) => img(A.heroSvg(n, 0, 'happy'))));
  const cont = D && ready(D.g);
  show('우리 반 오락실', true,
    el('section', { class: 'hero' }, el('div', {}, el('h2', {}, '내 게임을 만들어 볼까요?'), el('p', {}, '카드를 골라 주문서를 채우면 게임이 바로 나와요'), el('div', { class: 'row' }, btn('🔨 게임 만들기', newGame, 'hot xl'), cont ? btn('만들던 게임 이어서', studio) : null)), art), tabs, grid);
  const me = seq;
  const paint = () => {
    if (me !== seq) return;
    tabs.replaceChildren(...[['new', '🆕 새 게임'], ['hot', '👍 인기 게임'], ['mine', '🙂 내 게임'], ['ex', '💡 예시 게임']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': tab === k, onclick: () => { tab = k; paint(); } }, t)), ...(online() ? [] : [el('button', { type: 'button', onclick: async () => { if (await askLogin('로그인하면 우리 반 친구들 게임도 보여요') === 'in') { list = null; gallery(); } } }, '🔑 로그인')]));
    if (tab === 'ex') { grid.className = 'grid'; grid.replaceChildren(...SAMPLES.map((g) => frame({ g }, true))); return; }
    if (!list) { grid.className = ''; grid.replaceChildren(el('p', { class: 'empty' }, '친구들 게임을 불러오는 중…')); return; }
    const l = tab === 'mine' ? list.filter((x) => x.mine) : [...list].sort((a, b) => (tab === 'hot' ? b.likes - a.likes : 0) || String(b.at).localeCompare(String(a.at)));
    // 건 게임이 적어도 첫 화면이 비지 않게 예시 게임을 아래에 바로 보여요
    const note = el('p', { class: 'empty' }, tab === 'mine' ? '아직 건 게임이 없어요. 「게임 만들기」를 눌러 첫 게임을 만들어요!' : '아직 친구들이 건 게임이 없어요. 예시 게임을 먼저 해 봐요!'), ex = tab === 'mine' ? [] : [el('h3', {}, '💡 예시 게임 · 눌러서 바로 해 봐요'), el('div', { class: 'grid' }, ...SAMPLES.map((g) => frame({ g }, true)))];
    grid.className = ''; grid.replaceChildren(l.length ? el('div', { class: 'grid' }, ...l.map((x) => frame(x))) : note, ...ex);
  };
  if (!online() && !list) list = await store.list();
  paint();
  draw = paint; fail = (e) => { if (me !== seq || list) return; if (tab === 'ex') return; grid.className = ''; grid.replaceChildren(el('div', { class: 'empty' }, el('p', {}, e.message), e.relogin ? btn('🔑 로그인', async () => { if (await askLogin('다시 로그인해 주세요') === 'in') gallery(); }) : btn('다시 불러오기', () => gallery()))); };
  if (fresh || (!list && !waiting)) pull();
}
function playFriend(x, sample) {
  const box = el('div'), row = el('div', { class: 'row', style: 'margin-top:16px;justify-content:center' });
  show(x.g.name || '게임', false, el('div', { class: 'make solo' }, el('div', {}, el('p', { class: 'say' }, K.sentence(x.g)), box, row)));
  D && (D.shown = true);
  if (!sample && !x.mine) { const b = btn(x.liked ? '👍 눌렀어요' : '👍 재미있어요', async () => { b.disabled = true; try { const r = await store.like(x.id); x.liked = true; x.likes = r.likes; b.textContent = '👍 눌렀어요'; } catch (e) { toast(e.message); b.disabled = false; } }, 'hot'); b.disabled = !!x.liked; row.append(b); }
  row.append(btn('다른 게임 보기', () => { location.hash = ''; gallery(false); }));
  stop = mountPlayer(box, x.g, { by: x.mine ? '나' : x.by || '' });
}

// ─────────── 주문서 ───────────
const cards = (o) => Object.entries(o).map(([k, v]) => ({ k, em: v.em, t: v.nm || k, s: v.desc || v.tip }));
const mix = (g) => g.kind !== 'sp' && g.kind !== 'duel', duel = (g) => g.kind === 'duel', solo = (g) => g.kind !== 'duel';
const Q = {
  with: { t: '누구랑 하는 게임을 만들까요?', opts: () => [{ k: 'solo', em: '🙂', t: '혼자 하기', s: '나 혼자 하는 게임' }, { k: 'duel', em: '🤝', t: '친구랑 하기', s: '2~4명이 겨루는 경주와 배틀' }], get: (g) => (duel(g) ? 'duel' : g.kind ? 'solo' : undefined), set: (g, k) => { if (k === 'duel') { g.kind = 'duel'; delete g.sp; g.twist = []; } else if (duel(g)) delete g.kind; }, chg: '누구랑' },
  duel: { t: '무엇으로 겨룰까요?', if: duel, opts: () => Object.entries(DUELS).map(([k, v]) => ({ k, em: v.em, t: v.nm, s: v.desc, pic: `img/duel-${k}.jpg`, grp: v.race ? '🏁 경주' : '⚔️ 배틀' })), chg: '대결' },
  kind: { t: '어떤 게임을 만들까요?', if: solo, opts: () => [{ k: 'mix', em: '🧩', t: '내 마음대로 조립하기', s: '움직임 · 이기는 법 · 방해꾼을 골라요' }, ...Object.entries(K.SPECIALS).map(([k, v]) => ({ k: 'sp:' + k, em: v.em, t: v.nm, s: v.desc }))], get: (g) => (g.kind === 'sp' ? 'sp:' + g.sp : g.kind), set: (g, k) => { if (k === 'mix') { g.kind = 'mix'; delete g.sp; } else { g.kind = 'sp'; g.sp = k.slice(3); g.twist = []; } }, chg: '게임 종류' },
  move: { t: '주인공은 어떻게 움직여요?', if: mix, opts: () => cards(K.MOVES), set: (g, k) => { g.move = k; if (g.goal && !K.goalsOf(k).includes(g.goal)) { g.goal = K.goalsOf(k)[0]; g.swapped = true; } }, chg: '움직임' },
  goal: { t: '무엇을 하면 이겨요?', if: mix, opts: (g) => cards(K.GOALS).filter((c) => K.goalsOf(g.move).includes(c.k)), chg: '이기는 법' },
  foe: { t: '방해꾼은 어떻게 움직여요?', if: mix, opts: () => cards(K.FOE_ACTS), chg: '방해꾼 움직임' },
  hero: { t: '주인공은 누구예요?', if: solo, big: 1, opts: () => [...Object.keys(A.HEROES).map((k) => ({ k, svg: A.heroSvg(k), t: k })), { k: '*', em: '🖍️', t: '내가 그리기' }], get: (g) => (g.draw ? '*' : g.hero), set: (g, k) => { g.hero = k; delete g.draw; }, chg: '주인공' },
  foeArt: { t: '방해꾼은 무엇이에요?', if: (g) => mix(g) || ['tap', 'race'].includes(g.sp), title: (g) => (g.sp === 'tap' ? '무엇을 잡아요?' : g.sp === 'race' ? '무엇을 피해요?' : ''), opts: () => A.FOES.map((k) => ({ k, svg: A.thingSvg(k), t: k })), chg: '방해꾼' },
  good: { t: '무엇을 모아요?', if: (g) => (mix(g) ? ['collect', 'deliver'].includes(g.goal) : duel(g) ? g.duel === 'coin' : ['snake', 'brick'].includes(g.sp)), title: (g) => (g.goal === 'deliver' && mix(g) ? '무엇을 배달해요?' : g.sp === 'brick' ? '무엇을 깨요?' : ''), opts: () => A.GOODS.map((k) => ({ k, svg: A.thingSvg(k), t: k })), chg: '모을 것' },
  place: { t: '어디에서 해요?', opts: (g) => cards(K.PLACES).map((c) => (mix(g) ? c : { ...c, s: '' })), chg: '장소' },
  items: { t: `아이템을 골라요 (${MIN_ITEMS}~${MAX_ITEMS}개)`, if: duel, many: 1, opts: () => cards(ITEMS), chg: '아이템' },
  level: { t: '얼마나 어렵게 할까요?', opts: () => cards(K.LEVELS), chg: '어렵기' },
};
const ORDER = [...Object.keys(Q), 'name'], steps = (g) => ORDER.filter((k) => k === 'name' || !Q[k].if || Q[k].if(g));
const filled = (k, g) => (k === 'items' ? g.items?.length >= MIN_ITEMS : val(k, g) != null), val = (k, g) => (Q[k].get ? Q[k].get(g) : g[k]);
async function newGame() {
  if (D && ready(D.g) && !D.id && !await ask('만들던 게임이 있어요. 새로 만들면 그 게임은 없어져요.', '새로 만들래요')) return;
  D = { g: { ver: 1, twist: [], seed: Math.floor(Math.random() * K.SEEDS) }, won: false, id: '' }; order(0);
}
function order(i, one) {   // one: 완성 화면에서 이 칸만 고치러 왔을 때
  D.shown = false; const g = D.g, ks = steps(g), k = one || ks[i], back = () => (one ? studio() : i ? order(i - 1) : gallery(false)), next = () => (one ? fixed(one) : i + 1 < ks.length ? order(i + 1) : cook());
  const bar = one ? null : el('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': i + 1, 'aria-valuemin': 1, 'aria-valuemax': ks.length, 'aria-label': '주문서' }, el('i', { style: `transform:scaleX(${(i + 1) / ks.length})` }));
  if (k === 'name') return naming(bar, back, one ? () => { keep(); studio(); } : cook);
  const q = Q[k], pick = (v) => { if (v === '*') return drawing(back, next); const was = JSON.stringify(g); (q.set || ((a, b) => { a[k] = b; }))(g, v); if (one && was === JSON.stringify(g)) return studio(); next(); };
  if (q.many) return choose(bar, back, () => (one ? fixed(one) : next()));
  const os = q.opts(g), face = (o) => (o.pic ? el('img', { class: 'pic', src: o.pic, alt: '', width: 200, height: 120, loading: 'lazy' }) : o.svg ? img(o.svg) : el('span', { class: 'e', 'aria-hidden': 'true' }, o.em)), card = (o) => el('button', { type: 'button', class: 'opt' + (q.big ? ' big' : '') + (o.pic ? ' haspic' : ''), 'aria-pressed': val(k, g) === o.k, onclick: () => pick(o.k) }, face(o), el('span', {}, o.pic ? `${o.em} ${o.t}` : o.t), o.s ? el('small', {}, o.s) : null), groups = [...new Set(os.map((o) => o.grp || ''))];
  show('게임 주문서', false, bar, el('h2', {}, (q.title && q.title(g)) || q.t),
    ...groups.flatMap((t) => [t ? el('h3', {}, t) : null, el('div', { class: 'opts' }, ...os.filter((o) => (o.grp || '') === t).map(card))]).filter(Boolean),
    el('div', { class: 'nav' }, btn('← 뒤로', back), btn('🎲 아무거나 골라 줘', () => { const l = os.filter((o) => o.k !== '*'); pick(l[Math.floor(Math.random() * l.length)].k); })));
}
// 아이템은 여러 개를 골라요
function choose(bar, back, done) {
  const g = D.g, on = new Set(g.items || []), b = btn('', () => { const v = Object.keys(ITEMS).filter((k) => on.has(k)); if (D.g.items?.join() === v.join() && !bar) return studio(); g.items = v; done(); }, 'go xl');
  const paint = () => { b.disabled = on.size < MIN_ITEMS; b.textContent = on.size < MIN_ITEMS ? `${MIN_ITEMS - on.size}개 더 골라요` : `이 아이템으로 할래요 (${on.size}개)`; list.forEach((x) => x.setAttribute('aria-pressed', on.has(x.dataset.k))); };
  const list = Object.entries(ITEMS).map(([k, v]) => { const x = el('button', { type: 'button', class: 'opt', onclick: () => { if (on.has(k)) on.delete(k); else if (on.size >= MAX_ITEMS) return toast(`아이템은 ${MAX_ITEMS}개까지예요. 하나를 빼고 골라 주세요`); else on.add(k); paint(); } }, el('span', { class: 'e', 'aria-hidden': 'true' }, v.em), el('span', {}, v.nm), el('small', {}, v.desc)); x.dataset.k = k; return x; });
  show('게임 주문서', false, bar, el('h2', {}, Q.items.t), ...[...new Set(Object.values(ITEMS).map((v) => v.kind))].flatMap((t) => [el('h3', {}, t), el('div', { class: 'opts' }, ...list.filter((x) => ITEMS[x.dataset.k].kind === t))]),
    el('div', { class: 'nav stick-nav' }, btn('← 뒤로', back), btn('🎲 아무거나 골라 줘', () => { on.clear(); for (const k of Object.keys(ITEMS).sort(() => Math.random() - 0.5).slice(0, 4)) on.add(k); paint(); }), b)); paint();
}
// 한 칸을 고치면 모자란 칸을 먼저 채우게 해요(예: 특별 게임 → 조립)
function fixed() { const g = D.g; D.won = false; if (g.swapped) { delete g.swapped; toast(`이 움직임에 맞게 이기는 법을 「${K.GOALS[g.goal].nm}」로 바꿨어요`); } const miss = steps(g).find((k) => k !== 'name' && !filled(k, g)); if (miss) return order(0, miss); keep(); studio(); }
const BAD = /시발|씨발|병신|새끼|존나|지랄|꺼져|죽어|바보|멍청/;
function naming(bar, back, next) {
  const g = D.g, dn = duel(g) && DUELS[g.duel].nm.split(' ')[0]; if (!g.name) g.name = K.any.name({ ...g, hero: g.hero || '주인공' });
  const input = el('input', { id: 'gname', maxLength: 16, value: g.name, autocomplete: 'off', spellcheck: false, placeholder: `예: 번개 ${dn || '소방관'} 대소동` }), err = el('p', { class: 'err', role: 'alert' });
  let a = '', b = ''; const mid = dn || (g.draw ? '주인공' : g.hero), mk = () => { input.value = [a, mid, b].filter(Boolean).join(' ').slice(0, 16); };
  const words = (l, set) => el('div', { class: 'words' }, ...l.map((w) => el('button', { type: 'button', 'aria-pressed': false, onclick: (e) => { set(w); for (const q of e.target.parentNode.children) q.setAttribute('aria-pressed', q === e.target); mk(); } }, w)));
  const done = () => { const v = input.value.replace(/[<>]/g, '').trim(); if (!v || BAD.test(v.replace(/\s/g, ''))) { err.textContent = v ? '친구가 들으면 속상한 말이 있어요. 다른 이름으로 지어 주세요.' : '게임 이름을 써 주세요.'; input.focus(); return; } g.name = v; next(); };
  input.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) done(); };
  show('게임 주문서', false, bar, el('h2', {}, '게임 이름을 지어 주세요'), el('label', { class: 'field' }, '게임 이름', input), err, el('h3', {}, '낱말 카드로 지어도 돼요'), words(K.NAME_A, (w) => { a = w; }), el('p', { style: 'margin:10px 0' }, `+ ${mid} +`), words(K.NAME_B, (w) => { b = w; }),
    el('div', { class: 'nav', style: 'margin-top:24px' }, btn('← 뒤로', back), btn('🔨 뚝딱 만들기', done, 'hot xl')));
}
function cook() {
  const g = K.cleanGame(D.g); if (!g) return order(0); D.g = g; D.won = false; keep();
  show('뚝딱뚝딱', false, el('div', { class: 'cook' }, duel(g) ? el('span', { class: 'cook-em' }, DUELS[g.duel].em) : img(g.draw ? A.drawingSvg(g.draw) : A.heroSvg(g.hero, 0, 'happy')), el('p', { role: 'status' }, '게임을 만들고 있어요!')));
  const me = seq; setTimeout(() => { if (me === seq) studio(); }, 1100);
}

// ─────────── 주인공 그리기 ───────────
function drawing(back, next) {
  const g = D.g; let lines = (A.cleanDrawing(g.draw) || []).map(([c, w, s]) => [c, w, A.unpackPts(s)]), ink = 0, pen = 1, cur = null;
  const cv = el('canvas', { width: 880, height: 880, 'aria-label': '주인공 그리는 종이' }), c = cv.getContext('2d'); const count = () => lines.reduce((n, l) => n + l[2].length, 0);
  const paint = () => { c.setTransform(10, 0, 0, 10, 0, 0); c.clearRect(0, 0, 88, 88); c.lineCap = c.lineJoin = 'round'; for (const [q, w, p] of cur ? [...lines, cur] : lines) { c.strokeStyle = A.INKS[q]; c.lineWidth = A.PENS[w]; c.beginPath(); c.moveTo(...p[0]); p.length > 1 ? p.slice(1).forEach((o) => c.lineTo(...o)) : c.lineTo(p[0][0] + 0.01, p[0][1]); c.stroke(); } };
  const at = (e) => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(87, (e.clientX - r.left) * 88 / r.width)), Math.max(0, Math.min(87, (e.clientY - r.top) * 88 / r.height))]; };
  cv.onpointerdown = (e) => { if (count() >= A.MAX_PTS - 20) return toast('그림이 꽉 찼어요. 「하나 지우기」로 줄여 주세요'); e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = [ink, pen, [at(e)]]; paint(); };
  cv.onpointermove = (e) => { if (!cur) return; const p = at(e), q = cur[2][cur[2].length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.6 && count() + cur[2].length < A.MAX_PTS) { cur[2].push(p); paint(); } };
  cv.onpointerup = cv.onpointercancel = () => { if (cur) { lines.push(cur); cur = null; paint(); } };
  const guide = img(A.heroSvg(g.hero && A.HEROES[g.hero] ? g.hero : '남학생')), group = (cls, l, set) => { const d = el('div', { class: cls }, ...l); d.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; set([...d.children].indexOf(b)); for (const x of d.children) x.setAttribute('aria-pressed', x === b); }; return d; };
  const NM = ['검정', '하양', '살구색', '갈색 살구', '빨강', '주황', '노랑', '초록', '분홍', '갈색', '회색', '청록'];
  show('주인공 그리기', false, el('h2', {}, '내 주인공을 그려요'), el('p', {}, '흐린 그림은 밑그림이에요. 따라 그려도 되고 마음대로 그려도 돼요.'),
    el('div', { class: 'draw' }, el('div', { class: 'paper' }, guide, cv), el('div', {}, el('h3', { style: 'margin-top:0' }, '색'), group('inks', A.INKS.map((h, i) => el('button', { type: 'button', style: `background:${h}`, 'aria-label': NM[i], 'aria-pressed': i === 0 })), (i) => { ink = i; }), el('h3', {}, '굵기'), group('row pens', [10, 20, 34].map((s, i) => el('button', { type: 'button', 'aria-label': ['가늘게', '보통', '굵게'][i], 'aria-pressed': i === 1 }, el('i', { style: `width:${s}px;height:${s}px` }))), (i) => { pen = i; }),
      el('div', { class: 'row', style: 'margin-top:18px' }, btn('↩ 하나 지우기', () => { lines.pop(); paint(); }), btn('모두 지우기', async () => { if (lines.length && await ask('그림을 모두 지울까요?', '모두 지울래요')) { lines = []; paint(); } })))),
    el('div', { class: 'nav' }, btn('← 뒤로', async () => { if (cur || JSON.stringify(lines.map((l) => [l[0], l[1], A.packPts(l[2])])) === JSON.stringify(g.draw || []) || await ask('그린 그림이 없어져요. 뒤로 갈까요?', '뒤로 갈래요')) back(); }), btn('이 그림으로 할래요', () => { if (!lines.length) return toast('먼저 주인공을 그려 주세요'); g.draw = lines.map(([a, b, p]) => [a, b, A.packPts(p)]); g.hero ||= '남학생'; next(); }, 'go')));
  paint();
}

// ─────────── 완성: 해 보고 바꾸고 걸기 ───────────
function studio() {
  const g = D.g = K.cleanGame(D.g); if (!g) return newGame(); D.shown = false;
  const box = el('div'), hang = el('div', { class: 'hang' }), why = el('p', { role: 'status' });
  const hb = btn('', hangUp, 'hot'); hang.append(hb, why);
  const paintHang = () => { hb.disabled = false; hb.textContent = D.id ? '🕹️ 바뀐 게임으로 걸기' : '🕹️ 오락실에 걸기'; why.textContent = duel(g) ? (g.ghost ? `👻 내 그림자 ${g.ghost.t}초도 함께 걸려요` : isRace(g) ? '「그림자 경주」를 하면 내 기록도 함께 걸려요' : '친구랑 한 판 해 보고 걸어요') : D.won ? '이겼어요! 친구들에게 보여 줘요.' : '한 판 해 보고, 마음에 들면 걸어요.'; };
  const change = () => { D.won = false; keep(); studio(); };
  const label = { with: () => (duel(g) ? '친구랑 하기' : '혼자 하기'), duel: () => DUELS[g.duel].nm, items: () => g.items.map((k) => ITEMS[k].em).join(' '), kind: () => (g.kind === 'sp' ? K.SPECIALS[g.sp].nm : '조립 게임'), move: () => K.MOVES[g.move].nm, goal: () => K.GOALS[g.goal].nm, foe: () => K.FOE_ACTS[g.foe].nm, hero: () => K.heroName(g), foeArt: () => g.foeArt, good: () => g.good, place: () => g.place, level: () => K.LEVELS[g.level].nm };
  const chg = el('div', { class: 'chg' }, ...steps(g).map((k) => el('button', { type: 'button', onclick: () => order(0, k) }, el('small', {}, k === 'name' ? '이름' : Q[k].chg), k === 'name' ? g.name : label[k]())));
  const tw = g.kind !== 'mix' ? null : el('div', { class: 'tw' }, ...Object.entries(K.TWISTS).map(([k, v]) => el('button', { type: 'button', 'aria-pressed': g.twist.includes(k), onclick: () => { if (g.twist.includes(k)) g.twist = g.twist.filter((x) => x !== k); else { const o = { tiny: 'giant', giant: 'tiny' }[k]; g.twist = g.twist.filter((x) => x !== o); if (g.twist.length >= 2) return toast('깜짝 카드는 두 장까지예요. 하나를 빼고 골라 주세요'); g.twist.push(k); } change(); } }, `${v.em} ${v.nm}`, el('small', {}, v.desc))));
  show(g.name, false, el('div', { class: 'make' }, el('div', {}, el('p', { class: 'say' }, K.sentence(g)), box),
    el('aside', { class: 'side' }, hang, el('h3', {}, '바꾸고 싶은 칸을 눌러요'), chg, g.kind === 'sp' ? null : el('div', { class: 'row', style: 'margin-top:10px' }, btn('🔀 판 모양 바꾸기', () => { g.seed = (g.seed + 1) % K.SEEDS; change(); toast('판 모양이 바뀌었어요'); }, 'small')), tw ? el('h3', {}, '깜짝 카드 (두 장까지)') : null, tw)));
  paintHang();
  stop = mountPlayer(box, g, { winNote: '친구들에게도 보여 줘요', onEnd: (r, x) => { if (duel(g)) { if (x?.ghost && (!g.ghost || x.ghost.t < g.ghost.t)) { g.ghost = x.ghost; toast(`👻 내 그림자를 남겼어요 (${x.ghost.t}초)`); } D.won = true; keep(); paintHang(); return; } if (r === 'win' && !D.won) { D.won = true; keep(); paintHang(); toast('🎉 이겼어요! 「오락실에 걸기」를 눌러 봐요'); } } });
  async function hangUp() {
    let how = online() ? 'in' : await askLogin('아이디로 들어가면 우리 반 친구들도 해 볼 수 있어요', true);
    while (how) {
      hb.disabled = true; hb.textContent = '거는 중…';
      try {
        if (how === 'local') store.putLocal(g, D.id); else await store.put(g, D.id);
        clearTimeout(kt); D = null; store.saveDraft(null).catch(() => {}); tab = 'new'; list = null; toast(`🕹️ 「${g.name}」이 오락실에 걸렸어요!`); gallery(); return;
      } catch (e) {
        paintHang(); if (e.relogin) { how = await askLogin('로그인이 풀렸어요. 다시 들어가면 바로 걸려요', true); continue; }
        why.textContent = e.message; toast(e.message); return;
      }
    }
  }
}

// ─────────── 시작: 인기 작품관(#play=…)·선생님 화면(#g=…)에서 바로 열기 ───────────
(async () => {
  const h = location.hash;
  if (h.startsWith('#g=')) { let g = null; try { g = K.cleanGame(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.slice(3).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))))); } catch { /* 아래에서 알려요 */ } if (g) { playFriend({ g }, true); return; } toast('게임을 열 수 없어요'); }
  const id = h.startsWith('#play=') ? h.slice(6) : '';
  if (id) { try { list = await store.list(); const x = list.find((q) => q.id === id); if (x) { playFriend(x); store.loadDraft().then((d) => { D ||= d && { ...d, shown: true }; }).catch(() => {}); return; } toast('이 게임은 내려갔어요'); } catch (e) { toast(e.message); } }
  gallery();
  try { const d = await store.loadDraft(); if (d && !D) { D = d; if (!$('#back').hidden) return; gallery(false); } } catch { /* 새로 만들면 돼요 */ }
})();
