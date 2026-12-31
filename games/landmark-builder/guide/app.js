// 랜드마크 건축가 교안: 아이들과 함께 보는 화면. 입체 풍경·블록·문제·정답은 학생 앱의 파일을 그대로 써서 앱을 고치면 교안도 같이 바뀌어요.
//   선생님만 보는 지도안은 plan.html
import { TYPES, flatten } from '../core.js';
import { LANDS } from '../lands/index.js';
import { icon, paint, chip } from '../blocks.js';
import { DAY } from '../lands/eiffel/missions.js';
import { DATA, FLOW } from './data.js';
import { CREDIT } from './credit.js';
import { WHO } from './who.js';

const PIC = globalThis.PIC || ((k) => `img/${k}.webp`), $ = (s, el = document) => el.querySelector(s), B = document.body, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const LV = ['', '쉬움', '보통', '도전'], esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ALL = [...LANDS].sort((a, b) => a.star - b.star), byId = (id) => LANDS.find((l) => l.id === id), tall = () => innerWidth <= innerHeight;
const split = (l) => (l.learn1 ? [l.learn1, l.learn2] : l.learn.split(' · ').map((x) => x.replace(/^\d차시 /, '')));
const PARTS = [['알아보기', '연습 놀이', '고치기', '나만의 작품', '발표하기'], ['두 번째 보고', '새 블록', '지키기', '내 작품 지키기', '발표하기']];
let online = location.protocol.startsWith('http') && window.top === window;

// ───── 입체 풍경: 앱과 같은 무대를 하나만 켜 두고 돌려 써요 ─────
let city = null, on = null, job = 0, running = Promise.resolve(), uid = 1, shownKey = '';
const number = (l) => l.map((x) => ({ id: uid++, type: x.type, v: x.v ?? TYPES[x.type].def, ...(TYPES[x.type].body ? { body: number(x.body || []) } : {}) }));
function stage(part, id) {
  if (on === part && city) return true; city?.end(); city = null; on = part; $('#world').innerHTML = ''; $('#world').style.backgroundImage = '';
  try { city = part.create($('#world')); city.onHit = city.onBoom = () => {}; } catch { $('#world').style.backgroundImage = `url(${PIC(`${id}-1`)})`; }   // 입체 그림이 막힌 컴퓨터: 사진으로 보여 줘요
  return !!city;
}
const pad = () => city?.setPad(B.classList.contains('full') && !tall() ? innerWidth * 0.4 : 0, 0);
async function halt() { const my = ++job; await Promise.race([running, wait(1500)]); return my === job; }
// w: { warm 연습 마당인가, m 단계, act 이야기 장면, done 다 된 모습 }
async function scene(land, w, key) {
  if (key === shownKey && on === (w.warm ? land.warm : land)) return void pad();
  shownKey = key; const part = w.warm ? land.warm : land; if (!(await halt())) return; if (!stage(part, land.id)) return; const M = part.missions, i = w.m ? M.indexOf(w.m) : M.length;
  city.night(false); city.reset(); city.noGuest(); city.lights(false); city.crane?.(false); if (w.m?.own) part.use?.(); part.prepare(city, i); city.clear(i, M); city.show(w.m ? w.m.id : 'show', !w.m); if (w.m?.story) city.page?.(w.act); pad();
  if (w.done) await run(land, w, number(w.m.answer), null, true);
}
function sky(m, k = 0, bad) {
  const S = $('#sky'), CH = m?.chips || DAY; S.hidden = !m?.days; if (!m?.days) return; S.className = m.days.length > 8 ? 'tight' : '';
  S.innerHTML = m.days.map((d, i) => `<li><span class="${i + 1 === k ? (bad ? 'now bad' : 'now') : i + 1 < k && !m.hop ? 'past' : ''}">${icon(CH[d][1]).replace('#fff', 'currentColor')}<small>${m.days.length > 8 ? i + 1 : CH[d][0]}</small></span></li>`).join('');
}
// 앱의 「지어 보기」와 같은 차례로 코드를 한 블록씩 해 봐요
async function run(land, w, prog, box, quick) {
  if (!(await halt()) || !city) return null; const my = job, part = w.warm ? land.warm : land, m = w.m, i = part.missions.indexOf(m), ops = flatten(prog), res = m.judge(ops), c = part.begin(m, ops), todo = m.steps ? m.steps(ops) : ops; if (quick) c.many_ = true;
  const clean = () => { box?.querySelectorAll('.run').forEach((x) => x.classList.remove('run')); box?.querySelectorAll('[data-k]').forEach((x) => { delete x.dataset.k; }); };
  let end; running = new Promise((r) => { end = r; }); clean();
  try {
    city.clear(i, part.missions); if (box) city.show(m.id); part.before?.(m, city); if (!quick) sky(m);
    for (const o of todo) {
      if (my !== job) return null; const node = box?.querySelector(`[data-id="${o.id}"]`), t = node && $('.t', node); box?.querySelectorAll('.run').forEach((x) => x.classList.remove('run')); node?.classList.add('run');
      if (o.type === 'loop' || o.type === 'day') { node?.querySelectorAll('[data-k]').forEach((x) => { delete x.dataset.k; }); if (t) t.dataset.k = `${o.k}번째`; if (o.type === 'day' && !quick) sky(m, o.k); }
      if (o.type === 'check' && t) t.dataset.k = o.hit ? '맞아요' : '아니에요'; if (o.type === 'end' && (o.miss || o.extra || o.bad)) sky(m, o.k, true);
      if (o.type === 'loop') await wait(quick ? 0 : 420); else if (o.type === 'boom') city.boom(); else if (o.type === 'guest') city.guest(o.v); else if (o.type === 'place') await city.place(o.v);
      else if (o.type !== 'secret' && await part.exec(o, c, m, city, () => {}) === false) break; else if (m.walk && o.item?.cell && !quick) sky(m, o.item.cell, o.item.miss);
    }
    if (my !== job) return null; if (res.ok) await part.after(m, city, () => {}); else await part.fail?.(m, city, c, () => {});
  } catch (e) { console.warn(e); } finally { clean(); end(); }
  return my === job ? res : null;
}

// ───── 사진과 영상 ─────
const file = (n) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(n)}`;
const cred = (n) => { const [a, l] = CREDIT[n] || ['', '']; return `사진: ${a ? `${esc(a)}, ` : ''}${l ? `${l}, ` : ''}<a href="${file(n)}" target="_blank" rel="noopener">위키미디어 공용</a>`; };
const real = (n) => { for (const k in DATA) { const i = DATA[k].photo.findIndex((p) => p[0] === n); if (i >= 0) return PIC(`real-${k}-${i}`); } return ''; };
const one = (p) => `<h2>${esc(p[2])}</h2><p class="lead">${esc(p[1])}</p><p class="cred">${cred(p[0])}</p>`;
const qr = (t) => { if (typeof window.qrcode !== 'function') return ''; const q = window.qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); };
// 유튜브는 새 창으로 열어요. 새 창을 막는 화면도 있어서 QR과 주소를 함께 보여 줘요
const frame = (v, id) => `<a class="frame" data-video="${v[0]}" href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener" aria-label="${esc(v[1])} 영상 보기" style="background-image:url(https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg),url(${PIC(`${id}-1`)})"></a>`;

// ───── 수업 장면 짜기: 앱의 단계 순서를 그대로 따라가요 ─────
const kept = {};
function slides(id, n) {
  const key = `${id}/${n}`; if (kept[key]) return kept[key];
  const land = byId(id), d = DATA[id], L = land.lessons[n - 1].steps.filter((m) => m !== 'warm'), story = L.find((m) => m.story), pages = story.pages, idea = pages.at(-1), three = L.filter((m) => /^(fix|keep)\d$/.test(m.id)), make = L.at(-1), learn = split(land)[n - 1], c = n === 1 ? d.c1 : d.c2, verb = n === 1 ? '고치기' : '지키기';
  const out = [], add = (part, html, w = {}, look = '', more = {}) => out.push({ part, html, w, look, ...more }), tag = (t) => `<p class="tag">${esc(t)}</p>`, big = (l) => `<ol class="big">${l.map((x, i) => `<li><b>${i + 1}</b><div>${esc(x)}</div></li>`).join('')}</ol>`;
  const opts = (q) => `<div class="opts${q.o.some((o) => o.length > 9) ? ' tall' : ''}" data-a="${q.a}" data-yes="${esc(q.yes || q.then || '맞아요!')}" data-no="${esc(q.no || '다시 생각해 봐요.')}">${q.o.map((o) => `<button class="btn">${esc(o)}</button>`).join('')}</div><p class="say" aria-live="polite"></p>`;
  const album = (list) => list.length && add(0, `<div class="photo"><img alt="${esc(list[0][1])}" src="${real(list[0][0])}"><div><div class="now">${one(list[0])}</div>${list.length > 1 ? `<div class="thumbs">${list.map((p, i) => `<button class="btn${i ? '' : ' on'}" data-pic="${esc(p[0])}" aria-label="사진 ${i + 1}">${i + 1}</button>`).join('')}</div>` : ''}</div></div>`, null, 'flat');
  const videos = () => d.video.filter((v) => v[4] === n).forEach((v) => add(0, `<div class="video">${frame(v, id)}<div><h2>${esc(v[6])}</h2><div class="qr" role="img" aria-label="영상 주소 QR">${qr(`https://youtu.be/${v[0]}`)}</div><p>안 열리면 QR을 찍어요.</p><p class="addr">youtu.be/${v[0]}</p><button class="btn" data-copy="https://youtu.be/${v[0]}">영상 주소 복사하기</button></div></div>`, null, 'flat'));
  const page = (p) => add(0, `${tag(n === 1 ? '알아보기' : '두 번째 보고')}<h2>${esc(p.quiz ? p.quiz.q : p.title)}</h2>${p.quiz ? `<p class="lead">${esc(p.say)}</p>${opts(p.quiz)}` : `<p class="lead">${esc(p.say)}</p>`}`, { m: story, act: p.act });
  const goals = n === 1 ? [`${land.name}의 진짜 이야기를 알아봐요.`, `「${learn}」 코딩을 배워요.`, '망가진 곳 세 군데를 코드로 고쳐요.'] : [`${land.name}에 어떤 위험이 오는지 알아봐요.`, `「${learn}」 코딩을 배워요.`, '세 가지 위험에서 코드로 지켜요.'];
  add(0, `${tag(`${n}차시 ${verb}`)}<h1>${esc(land.name)}</h1>${big(goals)}<p class="words">오늘의 낱말 ${[learn, ...three.map((m) => m.learn)].filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 4).map((x) => `<i>${esc(x)}</i>`).join(' ')}</p>`, {}, 'full');
  if (n === 1) {
    page(pages[0]); album(d.photo.filter((p) => p[3] === 'look')); videos(); add(0, `${tag('한눈에 보기')}<h2>${esc(land.name)}</h2><dl class="facts">${d.info.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`);
    pages.slice(1, -1).forEach(page); add(0, `${tag('진짜 있었던 일')}<h2>${esc(d.real.when)}</h2><p class="lead">${esc(d.real.what)}</p>${big(d.real.more)}`, { m: story, act: pages.find((p) => p.act)?.act }); album(d.photo.filter((p) => p[3] === 'harm'));
  } else { pages.slice(0, -1).forEach(page); add(0, `${tag('진짜 있는 일')}<h2>사람들은 이렇게 지켜요</h2>${big(d.keep)}`); videos(); }
  const kit = [...new Set(three.flatMap((m) => m.palette))];
  add(1, `${tag('오늘의 코딩')}<h2>${esc(learn)}</h2><p class="lead">${esc(c.mean)}</p><p class="words">오늘 쓰는 블록</p><div class="palette">${kit.map(chip).join('')}</div>`, { m: story });
  if (idea.quiz) add(1, `${tag('오늘의 코딩')}<h2>${esc(idea.quiz.q)}</h2>${opts(idea.quiz)}`, { m: story });
  // 코드 장면: 앱에서 처음 보이는 코드 → 정답 코드. 둘 다 바로 실행해 볼 수 있어요
  const code = (part, m, t, right, w, more) => add(part, `${tag(t)}<div class="duo"><div class="code"></div><div>${right}<div class="row">${more?.fix === 1 && !m.start?.length ? '' : '<button class="btn go" data-run>▶ 실행하기</button>'}${more?.fix === 1 ? '' : '<button class="btn" data-swap>정답 보기</button>'}</div><p class="say" id="res" aria-live="polite"></p></div></div>`, { m, ...w }, 'wide', { code: m, ...more });
  if (n === 1) land.warm?.missions.forEach((m, i) => code(1, m, `연습 ${i + 1}`, `<h2>${esc(m.title)}</h2><p class="lead">${esc(m.say)}</p>`, { warm: true }));
  three.forEach((m, i) => {
    const t = `${verb} ${i + 1}`, g = m.guess;
    if (g) code(2, m, t, `<h2>${esc(g.q.replace(/^예상해 봐요\. /, ''))}</h2>${opts(g)}`, {}, { fix: 1 });
    code(2, m, t, `<h2>${esc(m.title)}</h2><p class="lead">${esc(m.say)}</p><p class="lead">${esc(m.tip || '')}</p>`);
    if (m.why) add(2, `${tag(t)}<div class="duo"><div class="code"></div><div><h2>${esc(m.why.q)}</h2>${opts(m.why)}</div></div>`, { m, done: true }, 'wide', { code: m, fixed: true });
  });
  code(3, make, n === 1 ? '나만의 작품' : '내 작품 지키기', `<h2>${esc(make.title)}</h2><p class="lead">${esc(make.say)}</p>`, {}, { sample: true });
  if (n === 1) { const keys = make.palette.filter((t) => TYPES[t].keep || t === 'place'); add(3, `${tag('바꿔 봐요')}<h2>어떻게 다르게 꾸밀까요?</h2><div class="chips">${keys.map((t) => `<p>${esc(TYPES[t].label.replace(/(은|는|으로|로)? ?□.*/, '') || '색')}</p><div>${TYPES[t].opts.map((o) => `<button class="btn" data-try="${t}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`).join('')}</div>`); }
  else add(3, `${tag('내 작품 지키기')}<h2>친구와 자리를 바꿔요</h2>${big(['친구의 위험 칸을 눌러 바꿔요.', '코드가 지켜 내는지 함께 봐요.', '무너지면 까닭을 말해 줘요.'])}`, { m: make }, '', { days: make });
  add(4, `${tag('발표하기')}<div class="who"><img alt="${esc(WHO[id][0])}" src="${PIC(`who-${id}`)}"><div><h2>작품을 소개해요</h2><p class="blank">${n === 1 ? '제 작품은 <i></i>이에요.<br><i></i> 블록을 썼어요.' : '<i></i>이 와도 괜찮아요.<br><i></i> 블록이 지켜 줘요.'}</p></div></div>`, {}, 'wide');
  add(4, `${tag('발표하기')}<h2>이야기해 봐요</h2><p class="lead">${esc(d.talk[n - 1])}</p>`);
  add(4, `${tag('오늘 나는?')}<h2>별을 눌러 칠해요</h2><ul class="big rate">${goals.map((g) => `<li><div>${esc(g.replace(/알아봐요/, '알아요').replace(/배워요/, '쓸 수 있어요').replace(/고쳐요/, '고쳤어요').replace(/지켜요/, '지켰어요'))}</div><span>${[1, 2, 3].map((k) => `<button data-star aria-label="별 ${k}개">★</button>`).join('')}</span></li>`).join('')}</ul>`);
  add(4, `${tag(`${n}차시 끝`)}<h1>잘했어요!</h1><p class="lead">${n === 1 ? `다음 시간에는 내가 만든 작품을 위험에서 지켜요. 「${esc(split(land)[1])}」 코딩을 배워요.` : '세계유산을 고치고 지킨 멋진 건축가예요.'}</p><div class="row">${n === 1 ? `<a class="btn go" href="#${id}/2/1">2차시 보기</a>` : ''}<a class="btn" href="#">작품 고르기</a></div>`, {}, 'full', { party: true });
  return (kept[key] = out);
}

// ───── 코드 칸 ─────
let prog = [], right = false, X = null, LAND = null;
const flat = (l, up = '') => l.flatMap((x) => { const k = `${up}/${x.type}`; return [`${k}:${x.v ?? ''}`, ...(x.body ? flat(x.body, k) : [])]; });
function changed(list, was) { const left = flat(was), S = new Set(); (function go(l, up) { for (const x of l) { const k = `${up}/${x.type}`, i = left.indexOf(`${k}:${x.v ?? ''}`); if (i < 0) S.add(x.id); else left.splice(i, 1); if (x.body) go(x.body, k); } })(list, ''); return S; }
function code(answer) {
  const m = X.code, box = $('.code'); right = answer; const start = number(m.start || []); prog = answer ? number(m.answer) : start; const mark = answer && start.length ? changed(prog, start) : undefined, hat = (X.w.warm ? LAND.warm : LAND).words?.hat || '공사를 시작하면', main = prog.filter((x) => !TYPES[x.type].when), hear = prog.filter((x) => TYPES[x.type].when);
  box.innerHTML = `<p class="name">${answer ? (X.sample ? '예시 코드' : '정답 코드') : start.length ? (X.w.warm ? '처음 코드' : m.guard ? '처음 코드' : '망가진 코드') : '빈 코드'}</p>${main.length || !hear.length ? `<div class="stack"><div class="hat">${hat}</div>${main.length ? paint(main, mark) : '<div class="void">어떤 블록을 넣을까요?</div>'}</div>` : ''}${hear.map((x) => `<div class="stack">${paint([x], mark)}</div>`).join('')}`;
  const s = $('[data-swap]'); if (s) s.textContent = answer ? '처음 코드 보기' : X.sample ? '예시 코드 보기' : '정답 보기'; $('#res') && ($('#res').textContent = ''); fit();
}
function fit() {
  const p = $('#page'); if (B.classList.contains('home')) return; p.style.setProperty('--uu', Math.max(0.6, Math.min(1.7, Math.min(innerHeight, innerWidth * 0.5625) / 720)) * (tall() ? 1.1 : 1));
  const c = $('.code'); let z = tall() ? 1 : Math.min(1.5, innerHeight / 720); const room = () => p.clientHeight - ($('.tag', p)?.offsetHeight || 0) - innerHeight * 0.075;
  if (c) { const st = [...c.querySelectorAll('.stack')], W = tall() ? p.clientWidth - 8 : innerWidth * 0.26, set = () => st.forEach((s) => s.style.setProperty('--z', z)), wide = () => Math.max(...st.map((s) => s.getBoundingClientRect().width)); set(); while (z > 0.42 && ((!tall() && c.scrollHeight > room()) || wide() > W)) { z -= 0.04; set(); } }
  for (let f = 1; f > 0.6; f -= 0.05) { p.style.setProperty('--f', f); if (tall() || p.scrollHeight <= p.clientHeight + 1) break; }
}

// ───── 화면 넘기기 ─────
let S = [], at = 0, left = 0, tick = 0, showing = {}, pick = null;
const mmss = (t) => `${t < 0 ? '+' : ''}${Math.floor(Math.abs(t) / 60)}:${String(Math.abs(t) % 60).padStart(2, '0')}`;
function clock() { const c = $('#clock'); if (c) { c.innerHTML = `${mmss(left)} <small>${tick ? '멈추기' : '시작'}</small>`; c.classList.toggle('over', left < 0); c.setAttribute('aria-label', `남은 시간 ${mmss(left)}. 누르면 ${tick ? '멈춰요' : '시간을 재요'}`); } }
function setClock(min) { clearInterval(tick); tick = 0; left = min * 60; clock(); }
function show(id, n, k) {
  const key = `${id}/${n}`; if (showing.key !== key) showing = { key, part: -1 }; LAND = byId(id); S = slides(id, n); at = Math.max(0, Math.min(S.length - 1, k - 1)); X = S[at]; const P = PARTS[n - 1];
  document.title = `${LAND.name} ${n}차시`; B.className = X.look; $('#page').innerHTML = X.html; $('#nav').hidden = false; sky(X.code || X.days);
  $('#nav').innerHTML = `<a class="btn" href="#">목록</a><div class="parts">${P.map((t, i) => `<a class="${i === X.part ? 'on' : i < X.part ? 'done' : ''}" ${i === X.part ? 'aria-current="step"' : ''} href="#${key}/${S.findIndex((x) => x.part === i) + 1}"><b>${i + 1}</b>${t}</a>`).join('')}</div><span class="gap"></span><button class="btn" id="clock"></button><button class="btn" id="full">전체 화면</button><button class="btn huge" id="prev" ${at ? '' : 'disabled'} aria-label="이전">◀</button><span class="count">${at + 1} / ${S.length}</span><button class="btn go huge" id="next" aria-label="${at < S.length - 1 ? '다음' : '목록으로'}">${at < S.length - 1 ? '▶' : '끝'}</button>`;
  if (showing.part !== X.part) { showing.part = X.part; setClock(FLOW[n - 1][X.part][1]); } else clock();
  if (X.code) code(!!X.fixed); else fit(); $('#page').scrollTop = 0;
  $('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1); $('#clock').onclick = () => { if (tick) { clearInterval(tick); tick = 0; } else tick = setInterval(() => { left--; clock(); }, 1000); clock(); };
  $('#full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  if (X.w) scene(LAND, X.w, `${key}:${X.w.warm || ''}:${X.w.m?.id || 'all'}:${X.w.act || ''}:${X.w.done || (X.code ? at : '')}`).then(() => { if (X.party) city?.boom(); }); else halt();
}
function move(d) { if (B.classList.contains('home')) return; const k = at + d; if (k < 0) return; location.hash = k >= S.length ? '' : `${showing.key}/${k + 1}`; }
function home() {
  document.title = '랜드마크 건축가 교안'; clearInterval(tick); tick = 0; showing = {}; X = null; B.className = 'home'; $('#nav').hidden = true; sky(null); pick ||= ALL[0].id;
  $('#page').innerHTML = `<h1>랜드마크 건축가</h1><p class="lead">오늘은 어디로 떠날까요?</p><ul class="list">${ALL.map((l) => { const [a, b] = split(l); return `<li data-land="${l.id}" class="${l.id === pick ? 'here' : ''}"><button class="pic" aria-label="${l.name} 풍경 보기" style="background-image:url(${PIC(`${l.id}-1`)})"></button><div><h3>${l.name}</h3><small>${'★'.repeat(l.star)} ${LV[l.star]} · ${l.where}</small></div><div class="two"><a class="btn go" href="#${l.id}/1/1" title="${esc(a)}">1차시</a><a class="btn" href="#${l.id}/2/1" title="${esc(b)}">2차시</a></div></li>`; }).join('')}</ul>`;
  scene(byId(pick), {}, `${pick}:all`);
}
async function copy(b) { let ok = false; try { await navigator.clipboard.writeText(b.dataset.copy); ok = true; } catch { const t = document.createElement('textarea'); t.value = b.dataset.copy; B.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { /* 아래에서 알려 줘요 */ } t.remove(); } b.textContent = ok ? '복사했어요!' : '위 주소를 길게 눌러 복사해요'; }

addEventListener('keydown', (e) => { if (!S.length || B.classList.contains('home')) return; if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); move(1); } if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); move(-1); } });
addEventListener('click', async (e) => {
  const q = (s) => e.target.closest(s); let t = q('.pic'); if (t) { pick = t.parentElement.dataset.land; document.querySelectorAll('.list .here').forEach((x) => x.classList.remove('here')); t.parentElement.classList.add('here'); scene(byId(pick), {}, `${pick}:all`); return; }
  t = q('[data-pic]'); if (t) { const p = Object.values(DATA).flatMap((d) => d.photo).find((x) => x[0] === t.dataset.pic), b = t.closest('.photo'); $('img', b).src = real(p[0]); $('img', b).alt = p[1]; $('.now', b).innerHTML = one(p); b.querySelectorAll('[data-pic]').forEach((x) => x.classList.toggle('on', x === t)); return; }
  t = q('[data-video]'); if (t && online) { e.preventDefault(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${t.dataset.video}?autoplay=1&rel=0`; f.allow = 'autoplay; fullscreen; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = t.getAttribute('aria-label'); t.replaceWith(f); return; }
  t = q('[data-copy]'); if (t) { copy(t); return; }
  t = q('.opts button'); if (t) { const l = t.parentElement, ok = [...l.children].indexOf(t) === +l.dataset.a, s = l.nextElementSibling; [...l.children].forEach((x) => x.classList.remove('no')); t.classList.add(ok ? 'ok' : 'no'); s.textContent = ok ? l.dataset.yes : l.dataset.no; s.classList.toggle('no', !ok); fit(); return; }
  t = q('[data-star]'); if (t) { const l = [...t.parentElement.children], k = l.indexOf(t); l.forEach((x, i) => x.classList.toggle('on', i <= k)); return; }
  t = q('[data-try]'); if (t) { const o = { type: t.dataset.try, v: t.dataset.v }; t.parentElement.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); t.classList.add('on'); shownKey = ''; if (city) { if (o.type === 'place') city.place(o.v); else LAND.exec(o, {}, {}, city, () => {}); } return; }
  if (q('[data-swap]')) { code(!right); shownKey = ''; scene(LAND, X.w, `swap${uid}`); return; }
  t = q('[data-run]'); if (t) { const my = X, r = $('#res'); t.disabled = true; r.textContent = ''; shownKey = ''; const res = await run(LAND, X.w, prog, $('.code')); if (my !== X || !t.isConnected) return; t.disabled = false; if (res) { r.textContent = res.ok ? '성공이에요!' : prog.length ? res.why : '아직 블록이 없어요. 어떤 블록이 필요할까요?'; r.classList.toggle('no', !res.ok); fit(); } }
});
// 화면 안 재생을 막는 곳이면 새 창으로 여는 그림으로 되돌려요
addEventListener('securitypolicyviolation', (e) => { if (/youtube/.test(e.blockedURI) && $('iframe')) { online = false; route(); } });
function route() { const [id, n, k] = decodeURIComponent(location.hash.slice(1)).split('/'); if (byId(id) && (n === '1' || n === '2')) show(id, +n, +k || 1); else home(); }
addEventListener('resize', () => { fit(); pad(); }); document.fonts?.addEventListener('loadingdone', fit); addEventListener('hashchange', route); route();
window.__guide = { get slides() { return S; }, get city() { return city; }, get running() { return running; }, slidesOf: slides, LANDS };
