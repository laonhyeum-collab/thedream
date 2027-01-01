// 놀이상자 고르기 → 개념 보기(수학 개념 화면) → 게임하기. 아무것도 저장하지 않아요
import { BOXES, LEVELS, boxOf } from './units.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { play, stopPlay } from './play.js';
const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search), edu = q.get('from') === 'eduland', emb = q.get('in') === 'concept';   // emb: 개념 화면 안에 들어가 있을 때
const SCREENS = ['home', 'ready', 'play', 'done'], did = new Set(), ok3d = hasWebGL();
const PUB = document.documentElement.hasAttribute('data-pub');   // 공개용 홈페이지: 개념은 「수학 영상」에 있어서 여기에는 놀이만 나와요
if (PUB) { $('sub').textContent = '단원마다 하나씩, 골라서 놀아요'; $('d-concept').hidden = true; $('no3d').textContent = '이 기기에서는 3D 게임이 열리지 않아요.'; }
let seen = false, at = '';
// 개념 화면에 높이와 놀이 중인지를 알려 줘요. 놀이 중에는 개념 화면이 게임을 화면 가득 펼쳐요
function tell(id = at) { at = id; if (emb && parent !== window) parent.postMessage({ mathbox: id === 'play' ? 'play' : 'rest', height: Math.ceil($(id).getBoundingClientRect().height) }, location.origin); }
if (emb) { document.documentElement.classList.add('emb'); const ro = new ResizeObserver(() => at && at !== 'play' && tell()); for (const s of ['ready', 'done']) ro.observe($(s)); }
function show(id, focus) { for (const s of SCREENS) $(s).hidden = s !== id; scrollTo(0, 0); const h = focus && $(focus); if (!emb || seen) h?.focus({ preventScroll: true }); seen = true; tell(id); }
const now = { box: BOXES[0], level: 0, mode: 'robot' };
const concept = (b) => `../../math-drill/concept.html#u=${b.id}`;

function home() {
  stopPlay(); try { history.replaceState(null, '', location.pathname + location.search); } catch { /* 파일로 열었을 때 */ }
  $('boxes').replaceChildren(...BOXES.map((b) => {
    const a = document.createElement('article'); a.className = 'box';
    a.innerHTML = `<img class="shot" src="./img/${b.game}.jpg" alt="${b.title} 놀이 화면" width="960" height="600"><div class="in"><p class="where">${b.where}</p><h2>${b.name}</h2><p>${b.line}</p><div class="steps">${PUB ? '' : `<a href="${concept(b)}"><b>1</b>개념 보기</a>`}<button type="button" class="main"><b>${PUB ? '▶' : 2}</b>${b.title}</button></div></div>`;
    const g = a.querySelector('.main'); if (did.has(b.id)) { g.classList.add('did'); g.firstChild.textContent = '✓'; } g.addEventListener('click', () => ready(b)); return a;
  })); for (const s of new Set(BOXES.map((b) => b.shop || ''))) { const at = $('boxes').children[BOXES.findIndex((b) => (b.shop || '') === s) + $('boxes').querySelectorAll('h2.shop').length], h = document.createElement('h2'); h.className = 'shop'; h.textContent = s || '단원 게임'; at.before(h); } show('home');
}
const MODES = { land: [['robot', '로봇과'], ['friend', '친구와', '한 화면에서'], ['solo', '혼자']], path: [['robot', '로봇과'], ['friend', '친구와', '한 화면에서'], ['solo', '혼자', '길게 잇기']], scale: [['robot', '로봇과'], ['friend', '친구와', '한 화면에서'], ['solo', '혼자']] };
const SHOP = [['solo', '혼자', '손님 6명'], ['friend', '친구와', '번갈아 8명']], modes = (b) => MODES[b.game] || SHOP;
function seg(el, list, key) { el.replaceChildren(...list.map(([v, t, s]) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = t + (s ? `<small>${s}</small>` : ''); b.setAttribute('aria-pressed', String(now[key] === v)); b.addEventListener('click', () => { now[key] = v; for (const x of el.children) x.setAttribute('aria-pressed', String(x === b)); }); return b; })); }
function ready(b) {
  stopPlay(); if (now.box !== b) now.level = 0; now.box = b;
  $('r-where').textContent = `${b.where} · ${b.name}`; $('r-title').textContent = b.title; $('r-pic').src = `./img/${b.game}.jpg`; $('r-pic').alt = `${b.title} 놀이 화면`; $('r-line').textContent = b.line;
  seg($('r-level'), b.play.map((t, i) => [i, b.names?.[i] || LEVELS[i], t]), 'level'); if (!modes(b).some(([v]) => v === now.mode)) now.mode = modes(b)[0][0]; seg($('r-mode'), modes(b), 'mode');
  $('r-go').textContent = '출발!'; $('r-go').disabled = !ok3d; $('no3d').hidden = ok3d; $('d-concept').href = concept(b);
  $('r-how').querySelector('ol').replaceChildren(...b.how.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  try { history.replaceState(null, '', `#u=${b.id}`); } catch { /* 파일로 열었을 때 */ } show('ready', 'r-title');
}
$('r-go').addEventListener('click', () => game());
const game = () => { tell('play'); return play(now, { quit: () => ready(now.box), end: (r) => { did.add(now.box.id); $('d-title').textContent = r.title; $('d-line').textContent = r.line; $('d-list').replaceChildren(...r.rows.map(([n, v, win]) => { const li = document.createElement('li'); if (win) li.className = 'win'; li.textContent = n; const e = document.createElement('b'); e.textContent = v; li.append(e); return li; })); show('done', 'd-title'); } }); };
$('d-again').addEventListener('click', game); $('d-change').addEventListener('click', () => ready(now.box));
document.querySelectorAll('[data-home]').forEach((e) => e.addEventListener('click', () => { if (edu) location.href = '../play-yard/'; else home(); }));
$('eduland').hidden = !edu;
function open() { const h = new URLSearchParams(location.hash.slice(1)), b = boxOf(h.get('u')); if (b) ready(b); else home(); }
addEventListener('hashchange', open); open();
