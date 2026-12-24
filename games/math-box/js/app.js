// 놀이상자 고르기 → 개념 보고 문제 풀기(수학 개념 화면) → 게임하기. 아무것도 저장하지 않아요
import { BOXES, LEVELS, boxOf } from './units.js';
import { hasWebGL } from '../../../hub/3d/stage.js';
import { play, stopPlay } from './play.js';
const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search), edu = q.get('from') === 'eduland';
const SCREENS = ['home', 'ready', 'play', 'done'], did = new Set(), ok3d = hasWebGL();
function show(id, focus) { for (const s of SCREENS) $(s).hidden = s !== id; scrollTo(0, 0); const h = focus && $(focus); h?.focus({ preventScroll: true }); }
const now = { box: BOXES[0], level: 0, mode: 'robot' };
const concept = (b) => `../../math-drill/concept.html#u=${b.id}`;

function home() {
  stopPlay(); try { history.replaceState(null, '', location.pathname + location.search); } catch { /* 파일로 열었을 때 */ }
  $('boxes').replaceChildren(...BOXES.map((b) => {
    const a = document.createElement('article'); a.className = 'box';
    a.innerHTML = `<img class="shot" src="./img/${b.game}.jpg" alt="${b.title} 놀이 화면" width="960" height="600"><div class="in"><p class="where">${b.where}</p><h2>${b.name}</h2><p>${b.line}</p><div class="steps"><a href="${concept(b)}"><b>1</b>개념 보고 문제 풀기</a><button type="button" class="main"><b>2</b>${b.title}</button></div></div>`;
    const g = a.querySelector('.main'); if (did.has(b.id)) { g.classList.add('did'); g.firstChild.textContent = '✓'; } g.addEventListener('click', () => ready(b)); return a;
  })); show('home');
}
const MODES = { land: [['robot', '로봇과'], ['friend', '친구와', '한 화면에서'], ['solo', '혼자']], path: [['robot', '로봇과'], ['friend', '친구와', '한 화면에서'], ['solo', '혼자', '길게 잇기']], scale: [['robot', '로봇과'], ['friend', '친구와', '한 화면에서'], ['solo', '혼자']] };
function seg(el, list, key) { el.replaceChildren(...list.map(([v, t, s]) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = t + (s ? `<small>${s}</small>` : ''); b.setAttribute('aria-pressed', String(now[key] === v)); b.addEventListener('click', () => { now[key] = v; for (const x of el.children) x.setAttribute('aria-pressed', String(x === b)); }); return b; })); }
function ready(b) {
  stopPlay(); if (now.box !== b) now.level = 0; now.box = b;
  $('r-where').textContent = `${b.where} · ${b.name}`; $('r-title').textContent = b.title; $('r-pic').src = `./img/${b.game}.jpg`; $('r-pic').alt = `${b.title} 놀이 화면`; $('r-line').textContent = b.line;
  seg($('r-level'), LEVELS.map((t, i) => [i, t, b.play[i]]), 'level'); seg($('r-mode'), MODES[b.game], 'mode');
  $('r-go').textContent = '출발!'; $('r-go').disabled = !ok3d; $('no3d').hidden = ok3d; $('d-quiz').href = `${concept(b)}&s=quiz`;
  $('r-how').querySelector('ol').replaceChildren(...b.how.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  try { history.replaceState(null, '', `#u=${b.id}&s=game`); } catch { /* 파일로 열었을 때 */ } show('ready', 'r-title');
}
$('r-go').addEventListener('click', () => game());
const game = () => play(now, { quit: () => ready(now.box), end: (r) => { did.add(now.box.id); $('d-title').textContent = r.title; $('d-line').textContent = r.line; $('d-list').replaceChildren(...r.rows.map(([n, v, win]) => { const li = document.createElement('li'); if (win) li.className = 'win'; li.textContent = n; const e = document.createElement('b'); e.textContent = v; li.append(e); return li; })); show('done', 'd-title'); } });
$('d-again').addEventListener('click', game); $('d-change').addEventListener('click', () => ready(now.box));
document.querySelectorAll('[data-home]').forEach((e) => e.addEventListener('click', () => { if (edu) location.href = '../play-yard/'; else home(); }));
$('eduland').hidden = !edu;
function open() { const h = new URLSearchParams(location.hash.slice(1)), b = boxOf(h.get('u')); if (b) ready(b); else home(); }
addEventListener('hashchange', open); open();
