// 랜드마크 건축가 교안. 이야기·문제·정답 코드는 학생 앱의 missions.js 에서 바로 읽어 와요.
import { TYPES } from '../core.js';
import { L1, L2 } from '../lands/eiffel/missions.js';
import parthenon from '../lands/parthenon/missions.js'; import wall from '../lands/wall/missions.js'; import canyon from '../lands/canyon/missions.js'; import pyramid from '../lands/pyramid/missions.js'; import star from '../lands/star/missions.js';
import taj from '../lands/taj/missions.js'; import mill from '../lands/mill/missions.js'; import jeju from '../lands/jeju/missions.js'; import geyser from '../lands/geyser/missions.js'; import savanna from '../lands/savanna/missions.js';
import reef from '../lands/reef/missions.js'; import henge from '../lands/henge/missions.js'; import suwon from '../lands/suwon/missions.js'; import iguazu from '../lands/iguazu/missions.js'; import causeway from '../lands/causeway/missions.js';
import { DATA, FLOW, ORDER } from './data.js';
import { CREDIT } from './credit.js';
import { WHO } from './who.js';

const eiffel = { id: 'eiffel', name: '에펠탑', where: '프랑스 파리', star: 1, learn1: '반복하기', learn2: '만약 ~라면', lead: '무너진 에펠탑을 코드로 고치고, 날씨에서 지켜요.', L1, L2 };
const LANDS = [parthenon, eiffel, wall, canyon, pyramid, taj, star, mill, jeju, geyser, savanna, reef, henge, suwon, iguazu, causeway];
const APP = globalThis.APP_URL || '../index.html', PIC = globalThis.PIC || ((k) => `img/${k}.webp`);
const $ = (s, el = document) => el.querySelector(s), LV = ['', '쉬움', '보통', '도전'], stars = (n) => `<span class="star">${'★'.repeat(n)}</span> ${LV[n]}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const last = (w) => { const m = w.match(/[가-힣](?=[^가-힣]*$)/); return m ? (m[0].charCodeAt(0) - 0xac00) % 28 > 0 : false; }, eul = (w) => w + (last(w) ? '을' : '를');
const online = location.protocol.startsWith('http');

// ───── 블록 그림 ─────
const flat = (l, up = '') => l.flatMap((x) => { const k = `${up}/${x.type}`; return [`${k}:${x.v ?? ''}`, ...(x.body ? flat(x.body, k) : [])]; });
function blocks(list, was) {
  const left = was ? flat(was) : null;
  const face = (x, up) => {
    const T = TYPES[x.type], k = `${up}/${x.type}`, key = `${k}:${x.v ?? ''}`; let fresh = false; if (left) { const i = left.indexOf(key); fresh = i < 0; if (i >= 0) left.splice(i, 1); }
    const label = esc(T.label).replace('□', `<i>${esc(x.v ?? T.def ?? '')}</i>`), hat = T.when ? ' hat' : '';
    return `<div class="b k-${T.kind}${fresh ? ' new' : ''}"><div class="face${hat}${T.body ? ' loopface' : ''}">${label}</div>${T.body ? `<div class="body">${(x.body || []).map((y) => face(y, k)).join('')}</div><div class="foot"></div>` : ''}</div>`;
  };
  const main = list.filter((x) => !TYPES[x.type].when), wait = list.filter((x) => TYPES[x.type].when);
  return `<div class="stacks">${main.length || !wait.length ? `<div class="stack"><div class="b k-event"><div class="face hat">공사를 시작하면</div></div>${main.map((x) => face(x, '')).join('') || '<p class="none">아직 비어 있어요. 아이가 스스로 채워요.</p>'}</div>` : ''}${wait.map((x) => `<div class="stack">${face(x, '')}</div>`).join('')}</div>`;
}
const box = (cls, name, code, was) => `<div class="codebox ${cls}"><p class="t">${name}</p>${blocks(code, was)}</div>`;

// ───── 사진과 영상 ─────
const file = (n) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(n)}`, at2 = (n, h, small) => `https://${small ? 'thumb' : 'upload'}.wikimedia.org/wikipedia/commons/${small ? 'thumb/' : ''}${h[0]}/${h}/${encodeURIComponent(n)}`;
const photo = (n) => { const [, , h, w] = CREDIT[n]; return w ? `${at2(n, h, true)}/${w}px-${encodeURIComponent(n)}` : at2(n, h); };
const whole = (n) => at2(n, CREDIT[n][2]);
const cred = (n) => { const [a, l] = CREDIT[n] || ['', '']; return `사진: ${a ? `${esc(a)}, ` : ''}${l ? `${l}, ` : ''}<a href="${file(n)}" target="_blank" rel="noopener">위키미디어 공용</a>`; };
const img = ([n, cap], cls = 'ph') => `<img class="${cls}" loading="lazy" alt="${esc(cap)}" src="${esc(photo(n))}" referrerpolicy="origin-when-cross-origin" data-photo="${esc(cap)}" data-whole="${esc(whole(n))}">`;
// 사진이 안 오면: 원본 주소로 한 번, 그다음 4초·10초 뒤에 다시. 그래도 안 되면 사진 쪽지에 여는 단추를 둬요
addEventListener('error', (e) => {
  const x = e.target; if (x.tagName !== 'IMG' || !x.dataset.photo) return;
  const n = +(x.dataset.n || 0), src = x.dataset.src || (x.dataset.src = x.src); x.dataset.n = n + 1;
  if (n < 3) { setTimeout(() => { if (x.isConnected) x.src = n ? `${src}?again=${n}` : x.dataset.whole; }, [300, 4000, 10000][n]); return; }
  const d = document.createElement('div'); d.className = `${x.className} off`; d.innerHTML = `<p>${esc(x.dataset.photo)}<br>사진을 불러오지 못했어요. 인터넷을 확인하거나 조금 뒤에 다시 열어요.</p>`;
  d.innerHTML += `<a class="btn" href="${esc(x.dataset.whole)}" target="_blank" rel="noopener">사진 새 창으로 보기</a>`; x.replaceWith(d);
}, true);
const watch = (id) => `https://www.youtube.com/watch?v=${id}`;
// 파일로 연 화면에서는 유튜브가 안에서 틀어지지 않아서 새 창으로 열어요
const frame = (v) => `<a class="frame" data-video="${v[0]}" href="${watch(v[0])}" target="_blank" rel="noopener" aria-label="${esc(v[1])} 영상 보기" style="background-image:url(https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg)"></a>`;

// ───── 한 차시에 쓰는 재료 모으기 ─────
function lesson(id, n) {
  const land = LANDS.find((l) => l.id === id), d = DATA[id], L = n === 1 ? land.L1 : land.L2, story = L.find((m) => m.story);
  return { land, d, n, story, pages: story.pages, idea: story.pages.at(-1), do3: L.filter((m) => /^(fix|keep)\d$/.test(m.id)), make: L.at(-1), c: n === 1 ? d.c1 : d.c2, name: n === 1 ? land.learn1 : land.learn2, flow: FLOW[n - 1], head: n === 1 ? '고치기' : '지키기', videos: d.video.filter((v) => v[4] === n), looks: d.photo.filter((p) => p[3] === 'look'), harms: d.photo.filter((p) => p[3] === 'harm') };
}

// ───── 첫 화면 ─────
let weeks = 8;
function plan(n) {
  const list = [], ids = ORDER.slice(0, Math.floor(n / 2));
  ids.forEach((id) => { for (const k of [1, 2]) list.push([id, k]); }); if (n % 2) list.push(null);
  return list.map((x, i) => { if (!x) return `<tr><td>${i + 1}주</td><td>모두의 랜드마크 발표회</td><td>작품을 소개하고, 친구 작품으로 재난 시험을 해요.</td><td></td></tr>`; const l = LANDS.find((o) => o.id === x[0]); return `<tr><td>${i + 1}주</td><td>${l.name} ${x[1]}차시: ${x[1] === 1 ? '고치기' : '지키기'}</td><td>${x[1] === 1 ? l.learn1 : l.learn2}</td><td><a class="btn" href="#${l.id}/${x[1]}">수업 열기</a></td></tr>`; }).join('');
}
function home() {
  document.title = '랜드마크 건축가 교안';
  $('#bar').innerHTML = `<span class="t">랜드마크 건축가 교안</span><span class="gap"></span><a class="btn" href="${APP}" target="_blank" rel="noopener">학생 앱 열기</a>`;
  $('#main').innerHTML = `<div class="wrap">
  <section class="intro"><div><h1>세계유산을 배우고, 코드로 고치고 지키는 수업</h1><p>작품 16개에 2차시씩, 모두 32차시예요. 한 차시는 80분이에요. 실제 사진과 영상으로 유산을 배우고, 진짜 훼손된 일을 알아본 다음 코딩을 시작해요.</p><a class="btn go" href="#works">작품 고르기</a> <a class="btn" href="#weeks">주차 계획 보기</a></div><div class="crowd">${['suwon', 'pyramid', 'taj', 'jeju'].map((k) => `<img alt="${WHO[k][0]}, ${WHO[k][1]}" src="${PIC(`who-${k}`)}">`).join('')}</div></section>
  <div class="head" id="works"><h2>작품 16개</h2><p>별이 많을수록 어려워요.</p></div>
  <div class="cards">${LANDS.map((l) => `<article class="card"><div class="pic" style="background-image:url(${PIC(`${l.id}-1`)})"><img alt="" src="${PIC(`who-${l.id}`)}"></div><div class="in"><h3>${l.name}</h3><small>${l.where} · ${stars(l.star)}</small><div class="two"><a class="btn" href="#${l.id}/1"><b>1차시</b>${l.learn1}</a><a class="btn" href="#${l.id}/2"><b>2차시</b>${l.learn2}</a></div></div></article>`).join('')}</div>
  <div class="head" id="weeks"><div><h2>주차 계획</h2><p>한 주에 한 차시씩, 쉬운 작품부터 넣은 추천 순서예요. 작품은 바꿔도 돼요.</p></div><label class="pick"><span>모두 몇 주 수업인가요?</span><select id="wk">${Array.from({ length: 17 }, (_, i) => `<option ${i + 4 === weeks ? 'selected' : ''} value="${i + 4}">${i + 4}주</option>`).join('')}</select></label></div>
  <div class="scroll"><table id="plan"><thead><tr><th>주차</th><th>작품</th><th>배우는 코딩</th><th></th></tr></thead><tbody>${plan(weeks)}</tbody></table></div></div>`;
  $('#wk').onchange = (e) => { weeks = +e.target.value; $('#plan tbody').innerHTML = plan(weeks); };
}

// ───── 수업 시작 화면: 한눈에 보고 바로 시작 ─────
const top = (html) => { $('#bar').innerHTML = html; };
function start(id, n) {
  const s = lesson(id, n), { land, d } = s; document.title = `${land.name} ${n}차시`;
  top(`<a class="btn" href="#">작품 고르기</a><span class="gap"></span><div class="seg">${[1, 2].map((k) => `<a class="btn" ${k === n ? 'aria-current="true"' : ''} href="#${id}/${k}">${k}차시</a>`).join('')}</div>`);
  $('#main').innerHTML = `<div class="begin"><div class="pict" style="background-image:url(${PIC(`${id}-${n}`)})"><img alt="" src="${PIC(`who-${id}`)}"></div>
   <div class="what"><p>${n}차시 ${s.head} · 80분</p><h1>${land.name}</h1><p>오늘의 코딩: <b>${esc(s.name)}</b></p><a class="btn go huge" href="#${id}/${n}/1">수업 시작하기</a>
   <div class="row2"><a class="btn" href="#${id}/${n}/p">한 장 교안 보기</a><a class="btn" href="${APP}?work=${id}" target="_blank" rel="noopener">학생 앱 열기</a></div>${d.care ? `<details class="care"><summary>선생님, 미리 알아 두세요</summary>${esc(d.care)}</details>` : ''}</div>
   <ol class="five">${s.flow.map((f, i) => `<li><a href="#${id}/${n}/${first(id, n, i)}"><b>${i + 1}</b><span>${f[0]}</span><small>${f[1]}분</small></a></li>`).join('')}</ol></div>`;
  scrollTo(0, 0);
}

// ───── 한 장 교안: 수업 전에 읽고 인쇄하는 표 ─────
function sheet(id, n) {
  const s = lesson(id, n), { land, d, flow } = s; document.title = `${land.name} ${n}차시 한 장 교안`;
  top(`<a class="btn" href="#${id}/${n}">돌아가기</a><span class="gap"></span><button class="btn" id="print">인쇄하기</button><a class="btn go" href="#${id}/${n}/1">수업 시작하기</a>`); $('#print').onclick = () => print();
  const rows = [
    [n === 1 ? '실제 사진과 영상을 보고, 무엇이 훼손됐는지 알아봐요.' : '실제로 어떻게 지키는지 알아봐요.', `${d.real.what} ${d.made}`],
    [n === 1 ? '몸으로 해 본 다음 앱에서 연습 놀이 세 판을 해요.' : '몸으로 해 보고 새 블록의 뜻을 맞혀요.', `${s.c.mean} ${s.c.body}`],
    ['예상하고, 앱에서 고치고, 까닭을 말해요. 한 문제에 10분이에요.', s.c.miss.map(([a, b]) => `${a}: ${b}`)],
    [n === 1 ? '배운 블록으로 새 작품을 만들어요.' : '내 작품을 지키고, 친구와 자리를 바꿔 시험해요.', s.make.tip],
    ['작품을 한 문장으로 소개해요.', d.talk[n - 1]],
  ];
  $('#main').innerHTML = `<div class="paper"><h1>${land.name} ${n}차시 ${s.head}</h1><p>오늘의 코딩: <b>${esc(s.name)}</b> · 80분 · ${stars(land.star)}</p>
   <p>준비물: 태블릿이나 컴퓨터, 「랜드마크 건축가」 앱, 큰 화면. ${n === 1 ? '2차시에도 같은 기기를 써요.' : '1차시에 쓴 기기를 그대로 써요.'}</p>
   <table class="rate"><tr><th>시간</th><th>아이들 활동</th><th>선생님이 할 말과 도움말</th></tr>${rows.map(([a, b], i) => `<tr><td><b>${flow[i][1]}분</b><br>${flow[i][0]}</td><td>${esc(a)}</td><td>${Array.isArray(b) ? b.map((x) => `<p>${esc(x)}</p>`).join('') : esc(b)}</td></tr>`).join('')}</table>
   <h2>정답 코드</h2><div class="keys">${s.do3.map((m, i) => `<div>${box('good', `${i + 1}. ${esc(m.title)}`, m.answer, m.start)}<p>${esc(m.why.o[m.why.a])}</p></div>`).join('')}</div>
   ${d.care ? `<p class="care">${esc(d.care)}</p>` : ''}<p class="src">출처 ${d.src.map(([a, b]) => `<a href="${b}" target="_blank" rel="noopener">${esc(a)}</a>`).join('')}</p></div>`;
  scrollTo(0, 0);
}

// ───── 수업 화면: 한 장에 하나씩 ─────
let S = null, at = 0, left = 0, tick = 0, showing = {}, memo = false;
const DO = { look: '함께 봐요', body: '일어나요', app: '앱에서 해요', talk: '말해 봐요' };
const lines = (t) => t.split(/(?<=[.!?]) /);
const kept = {};
function slides(id, n) {
  const key = `${id}/${n}`; if (kept[key]) return kept[key];
  const s = lesson(id, n), { d, land } = s, out = [], add = (part, kind, html, note = []) => out.push({ part, kind, html, note: note.filter(Boolean) });
  const opts = (q, after = '') => `<div class="opts" data-a="${q.a}" data-yes="${esc(`${q.yes || q.then || '맞아요!'}${after}`)}" data-no="${esc(q.no || '다시 생각해 봐요.')}">${q.o.map((o) => `<button>${esc(o)}</button>`).join('')}</div><p class="say" aria-live="polite"></p>`;
  const two = (l, r, c = '') => `<div class="row ${c}"><div>${l}</div><div>${r}</div></div>`, pic = (k) => `<img class="${k.startsWith('who') ? 'guy' : 'big'}" alt="" src="${PIC(k)}">`;
  const album = (list, head) => `<div class="album" data-list="${esc(JSON.stringify(list.map((p) => p[0])))}"><div class="now">${one(list[0])}</div>${list.length > 1 ? `<div class="thumbs" aria-label="${head}">${list.map((p, i) => `<button data-pic="${i}" class="${i ? '' : 'on'}">${i + 1}</button>`).join('')}</div>` : ''}</div>`;
  const video = (v) => add(0, 'look', `<h2>${esc(v[6])}</h2><div class="bvid">${frame(v)}</div>`, [`${v[1]} (${v[2]}, ${v[3]}, ${v[5]})`, v[5] === '한국어' ? '' : '소리를 줄이고 화면만 봐도 돼요.', '질문을 먼저 읽어 주고 영상을 틀어요.']);
  const step = (list) => `<ol class="steps">${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
  add(0, 'look', `<div class="cover-slide" style="background-image:url(${PIC(`${id}-${n}`)})"><div><p>${n}차시 ${s.head}</p><h2>${esc(land.name)}</h2></div></div>`, [n === 1 ? `${land.where}에 있어요. 가 본 곳이나 책에서 본 적이 있는지 물어봐요.` : '지난 시간에 무엇을 고쳤는지 물어봐요.', d.care]);
  if (n === 1) {
    add(0, 'look', album(s.looks, '사진 고르기'), d.info.map(([a, b]) => `${a}: ${b}`)); s.videos.forEach(video);
    const q = s.pages.find((p) => p.quiz && p !== s.idea); if (q) add(0, 'talk', two(`<h2>${esc(q.quiz.q)}</h2>${opts(q.quiz)}`, pic(`${id}-2`), 'wide'), [q.say]);
    add(0, 'look', two(`<p class="tag">진짜 있었던 일</p><h2>${esc(d.real.when)}</h2>${lines(d.real.what).map((x) => `<p>${esc(x)}</p>`).join('')}`, pic(`${id}-1`)), [...d.real.more, d.made]);
    if (s.harms.length) add(0, 'look', album(s.harms, '사진 고르기'), ['사진을 하나씩 누르며 질문해요.', d.made]);
  } else {
    add(0, 'talk', two(`<p class="tag">${WHO[id][0]}의 말</p>${lines(s.pages[0].say).map((x) => `<h3>${esc(x)}</h3>`).join('')}`, pic(`who-${id}`), 'wide'), [s.pages[0].title]);
    add(0, 'look', `<h2>진짜 사람들은 이렇게 지켜요</h2>${step(d.keep)}`, [d.made]); s.videos.forEach(video);
  }
  add(1, 'look', two(`<p class="tag">오늘의 코딩</p><h2>${esc(s.name)}</h2><p>${esc(s.c.mean)}</p>`, pic(`who-${id}`), 'wide'), ['뜻을 다 함께 소리 내어 읽어요.']);
  add(1, 'body', `<h2>몸으로 해 봐요</h2>${step(lines(s.c.body))}`, ['두세 번 해 보고 숫자나 말을 바꿔요.']);
  if (s.idea.quiz) add(1, 'talk', `<h2>${esc(s.idea.quiz.q)}</h2>${opts(s.idea.quiz)}`, [s.idea.say]);
  if (n === 1) add(1, 'app', two('<h2>연습 놀이 세 판!</h2><p>실행하기 전에 어디에서 멈출지 먼저 말해요.</p>', pic(`who-${id}`), 'wide'), ['틀리면 "어디에서 멈췄어?"라고 물어요.', '한 번에 하나만 바꾸게 해요.']);
  s.do3.forEach((m, i) => {
    add(2, 'talk', two(`<p class="tag">${s.head} ${i + 1}</p><h2>${esc(m.guess.q.replace(/^예상해 봐요\. /, ''))}</h2>${opts(m.guess)}`, box('bad', '망가진 코드', m.start), 'code'), [m.say]);
    add(2, 'app', two(`<p class="tag">${s.head} ${i + 1}</p><h2>${esc(m.title)}</h2><p>앱에서 코드를 고쳐요.</p>`, `<div class="ans"><div class="hidden-ans"><button class="btn go huge" data-show>정답 코드 보기</button></div><div hidden>${box('good', '정답 코드', m.answer, m.start)}</div></div>`, 'code'), [`도움말: ${m.tip}`, `생각할 점: ${m.think}`, ...(i < 2 ? [s.c.miss[i]].map(([a, b]) => `막힐 때: ${a}. ${b}`) : []), '다 고친 다음 정답을 열어요.']);
    add(2, 'talk', two(`<p class="tag">${s.head} ${i + 1}</p><h2>${esc(m.why.q)}</h2>${opts(m.why)}`, box('good', '고친 코드', m.answer, m.start), 'code'), ['노란 테두리가 바뀐 블록이에요.']);
  });
  add(3, 'app', two(`<h2>${esc(s.make.title)}</h2>${lines(s.make.say).slice(0, 2).map((x) => `<p>${esc(x)}</p>`).join('')}`, pic(`${id}-2`)), [`도움말: ${s.make.tip}`, `생각할 점: ${s.make.think}`, '답은 하나가 아니에요. 모양이 달라도 까닭을 말하면 잘한 거예요.']);
  if (n === 2) add(3, 'app', `<h2>친구와 자리를 바꿔요</h2>${step(['친구의 위험 칸을 눌러 바꿔요.', '코드가 지켜 내는지 함께 봐요.', '무너지면 까닭을 말해 줘요.'])}`, ['놀리지 않고 까닭을 찾아 주는 놀이라고 먼저 말해요.']);
  add(4, 'talk', two(`<h2>작품을 소개해요</h2><p class="blank">${n === 1 ? '제 작품은 <i></i>이에요.<br><i></i> 블록을 썼어요.' : '<i></i>이 와도 괜찮아요.<br><i></i> 블록이 지켜 줘요.'}</p>`, pic(`who-${id}`), 'wide'), [`더 이야기하기: ${d.talk[n - 1]}`, `다른 과목과 잇기(${d.link[0]}): ${d.link[1]}`]);
  return (kept[key] = out);
}
const everyPhoto = () => Object.values(DATA).flatMap((d) => d.photo);
const one = (p) => `${img(p, 'full')}<div><h2>${esc(p[2])}</h2><p>${esc(p[1])}</p><p class="cred">${cred(p[0])}</p></div>`;
const first = (id, n, part) => slides(id, n).findIndex((x) => x.part === part) + 1;
// 글과 코드가 한 화면에 들어오게 크기를 맞춰요(세로 화면에서는 내려 봐도 돼요)
function fit() {
  const el = $('#slide'); if (!el || $('#board').hidden) return; const wide = innerWidth > innerHeight;
  const code = () => { for (const c of el.querySelectorAll('.codebox')) { const g = $('.stacks', c); for (let z = 1.5; z >= 0.45; z -= 0.05) { g.style.zoom = z; if (!c.clientHeight || (c.scrollHeight <= c.clientHeight + 1 && c.scrollWidth <= c.clientWidth + 1)) break; } } };
  for (let k = 1; k >= 0.55; k -= 0.05) { el.style.setProperty('--k', k); if (!wide || el.scrollHeight <= el.clientHeight + 1) break; } code();
}
const mmss = (t) => `${t < 0 ? '+' : ''}${Math.floor(Math.abs(t) / 60)}:${String(Math.abs(t) % 60).padStart(2, '0')}`;
function clock() { const c = $('#clock'); if (c) { c.innerHTML = `${mmss(left)} <small>${tick ? '멈추기' : '시작'}</small>`; c.classList.toggle('over', left < 0); c.classList.toggle('run', !!tick); c.setAttribute('aria-label', `남은 시간 ${mmss(left)}. 누르면 ${tick ? '멈춰요' : '시간을 재요'}`); } }
function setClock(min) { clearInterval(tick); tick = 0; left = min * 60; clock(); }
function show(id, n, k) {
  const key = `${id}/${n}`, b = $('#board'), f = FLOW[n - 1]; if (showing.key !== key) showing = { key, part: -1 }; S = slides(id, n); at = Math.max(0, Math.min(S.length - 1, k - 1)); const x = S[at], end = at === S.length - 1;
  b.hidden = false; document.body.style.overflow = 'hidden';
  b.innerHTML = `<div id="steps"><a class="btn" href="#${key}">나가기</a>${f.map((t, i) => `<a class="st${i === x.part ? ' on' : i < x.part ? ' done' : ''}" ${i === x.part ? 'aria-current="step"' : ''} href="#${key}/${first(id, n, i)}"><b>${i + 1}</b><span>${t[0]}</span></a>`).join('')}</div>
   <div id="stage"><div id="slide" class="${x.html.includes('cover-slide') ? 'full' : ''}" tabindex="-1">${x.html.includes('cover-slide') ? '' : `<div class="hd"><p class="do ${x.kind}">${DO[x.kind]}</p>${(x.html.match(/<p class="tag">.*?<\/p>/) || [''])[0]}</div>`}${x.html.replace(/<p class="tag">.*?<\/p>/, '')}</div></div>
   <div id="memo" ${memo ? '' : 'hidden'}><b>선생님 쪽지</b><ul>${x.note.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
   <div id="nav"><button class="btn" id="mbtn" aria-pressed="${memo}">선생님 쪽지</button><button class="btn" id="clock"></button><span class="gap"></span><span class="count">${at + 1} / ${S.length}</span><button class="btn huge" id="prev" ${at ? '' : 'disabled'}>이전</button><button class="btn go huge" id="next">${end ? '수업 마치기' : '다음'}</button></div>`;
  if (showing.part !== x.part) { showing.part = x.part; setClock(f[x.part][1]); } else clock(); fit();
  $('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1); $('#mbtn').onclick = () => { memo = !memo; $('#memo').hidden = !memo; $('#mbtn').setAttribute('aria-pressed', memo); fit(); };
  $('#clock').onclick = () => { if (tick) { clearInterval(tick); tick = 0; } else tick = setInterval(() => { left--; clock(); }, 1000); clock(); };
}
function move(d) { if (!S || $('#board').hidden) return; const k = at + d; if (k < 0) return; location.hash = k >= S.length ? showing.key : `${showing.key}/${k + 1}`; }
addEventListener('keydown', (e) => { if ($('#board').hidden) return; if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); move(1); } if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); move(-1); } if (e.key === 'Escape') location.hash = showing.key; });
addEventListener('click', (e) => {
  const t = e.target.closest('[data-pic]'); if (t) { const a = t.closest('.album'), n = JSON.parse(a.dataset.list)[+t.dataset.pic]; $('.now', a).innerHTML = one(everyPhoto().find((p) => p[0] === n)); a.querySelectorAll('[data-pic]').forEach((x) => x.classList.toggle('on', x === t)); return; }
  const v = e.target.closest('[data-video]'); if (v && online) { e.preventDefault(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.video}?autoplay=1&rel=0`; f.allow = 'autoplay; fullscreen; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = v.getAttribute('aria-label'); v.replaceWith(f); return; }
  const o = e.target.closest('.opts button'); if (o) { const list = o.parentElement, ok = [...list.children].indexOf(o) === +list.dataset.a; o.classList.add(ok ? 'ok' : 'no'); list.nextElementSibling.textContent = ok ? list.dataset.yes : list.dataset.no; fit(); return; }
  if (e.target.closest('[data-show]')) { const a = e.target.closest('.ans'); a.firstElementChild.hidden = true; a.lastElementChild.hidden = false; fit(); }
});

let drawn = null;
function route() {
  const [id, n, k] = decodeURIComponent(location.hash.slice(1)).split('/'), here = DATA[id] && (n === '1' || n === '2'), cls = here && /^\d+$/.test(k || '');
  if (!cls) { $('#board').hidden = true; document.body.style.overflow = ''; clearInterval(tick); tick = 0; showing.part = -1; }
  const want = here ? `${id}/${n}${k === 'p' ? '/p' : ''}` : '';
  if (drawn !== want) { drawn = want; if (!here) { home(); scrollTo(0, 0); } else if (k === 'p') sheet(id, +n); else start(id, +n); }
  if (['works', 'weeks'].includes(id)) $(`#${id}`).scrollIntoView(); if (cls) show(id, +n, +k);
}
addEventListener('resize', fit); document.fonts?.addEventListener('loadingdone', fit); addEventListener('hashchange', route); route();
