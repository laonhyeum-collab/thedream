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
const fig = (p) => `<figure><button data-zoom="${esc(p[0])}" aria-label="${esc(p[1])} 크게 보기">${img(p)}</button><figcaption>${esc(p[1])}<em>${esc(p[2])}</em><small>${cred(p[0])}</small></figcaption></figure>`;
// 사진이 안 오면: 원본 주소로 한 번, 그다음 4초·10초 뒤에 다시. 그래도 안 되면 사진 쪽지에 여는 단추를 둬요
addEventListener('error', (e) => {
  const x = e.target; if (x.tagName !== 'IMG' || !x.dataset.photo) return;
  const n = +(x.dataset.n || 0), src = x.dataset.src || (x.dataset.src = x.src); x.dataset.n = n + 1;
  if (n < 3) { setTimeout(() => { if (x.isConnected) x.src = n ? `${src}?again=${n}` : x.dataset.whole; }, [300, 4000, 10000][n]); return; }
  const d = document.createElement('div'); d.className = `${x.className} off`; d.innerHTML = `<p>${esc(x.dataset.photo)}<br>사진을 불러오지 못했어요. 인터넷을 확인하거나 조금 뒤에 다시 열어요.</p>`;
  if (!x.closest('button')) d.innerHTML += `<a class="btn" href="${esc(x.dataset.whole)}" target="_blank" rel="noopener">사진 새 창으로 보기</a>`; x.replaceWith(d);
}, true);
const watch = (id) => `https://www.youtube.com/watch?v=${id}`;
// 파일로 연 화면에서는 유튜브가 안에서 틀어지지 않아서 새 창으로 열어요
const frame = (v) => `<a class="frame" data-video="${v[0]}" href="${watch(v[0])}" target="_blank" rel="noopener" aria-label="${esc(v[1])} 영상 보기" style="background-image:url(https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg)"></a>`;
const vid = (v) => `<div class="vid">${frame(v)}<div><b class="t">${esc(v[1])}</b><small>${esc(v[2])} · ${v[3]} · ${v[5]}</small>${esc(v[6])}<br><a href="${watch(v[0])}" target="_blank" rel="noopener">유튜브에서 보기</a></div></div>`;

// ───── 한 차시에 쓰는 재료 모으기 ─────
function lesson(id, n) {
  const land = LANDS.find((l) => l.id === id), d = DATA[id], L = n === 1 ? land.L1 : land.L2, story = L.find((m) => m.story);
  return { land, d, n, story, pages: story.pages, idea: story.pages.at(-1), do3: L.filter((m) => /^(fix|keep)\d$/.test(m.id)), make: L.at(-1), c: n === 1 ? d.c1 : d.c2, name: n === 1 ? land.learn1 : land.learn2, flow: FLOW[n - 1], head: n === 1 ? '고치기' : '지키기', videos: d.video.filter((v) => v[4] === n), looks: d.photo.filter((p) => p[3] === 'look'), harms: d.photo.filter((p) => p[3] === 'harm') };
}
const goals = (s) => (s.n === 1
  ? [`${s.land.name}의 진짜 모습과 훼손된 까닭을 말할 수 있어요.`, `「${s.name}」의 뜻을 알고, 망가진 코드 3개를 고칠 수 있어요.`, `배운 블록으로 비슷한 작품을 새로 만들 수 있어요.`]
  : [`${eul(s.land.name)} 실제로 어떻게 지키는지 말할 수 있어요.`, `「${s.name}」의 뜻을 알고, 지키는 코드 3개를 완성할 수 있어요.`, `상황이 바뀌어도 움직이는 코드를 만들고 친구와 시험할 수 있어요.`]);
const qa = (q, more = '') => `<div class="qa"><b>${esc(q.q)}</b><ol>${q.o.map((o, i) => `<li class="${i === q.a ? 'ok' : ''}">${esc(o)}</li>`).join('')}</ol>${more}</div>`;
const pictures = (s) => (s.n === 1 ? s.looks : s.harms.length ? s.harms : s.looks);

// ───── 첫 화면 ─────
let weeks = 8;
function plan(n) {
  const list = [], ids = ORDER.slice(0, Math.floor(n / 2));
  ids.forEach((id) => { for (const k of [1, 2]) list.push([id, k]); }); if (n % 2) list.push(null);
  return list.map((x, i) => { if (!x) return `<tr><td>${i + 1}주</td><td>모두의 랜드마크 발표회</td><td>작품을 소개하고, 친구 작품으로 재난 시험을 해요.</td><td></td></tr>`; const l = LANDS.find((o) => o.id === x[0]); return `<tr><td>${i + 1}주</td><td>${l.name} ${x[1]}차시: ${x[1] === 1 ? '고치기' : '지키기'}</td><td>${x[1] === 1 ? l.learn1 : l.learn2}</td><td><a class="btn" href="#${l.id}/${x[1]}">교안 열기</a></td></tr>`; }).join('');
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

// ───── 교안 ─────
function bar(s, id) {
  $('#bar').innerHTML = `<a class="btn" href="#">작품 고르기</a><span class="t">${s.land.name}</span><div class="seg">${[1, 2].map((k) => `<a class="btn" ${k === s.n ? 'aria-current="true"' : ''} href="#${id}/${k}">${k}차시</a>`).join('')}</div><span class="gap"></span><button class="btn" id="print">인쇄하기</button><a class="btn" href="${APP}?work=${id}" target="_blank" rel="noopener">학생 앱 열기</a><button class="btn go" id="open">칠판에 띄우기</button>`;
  $('#print').onclick = () => print(); $('#open').onclick = () => { location.hash = `${id}/${s.n}/1`; };
}
const helper = (s) => `<h3>아이가 막힐 때</h3><table class="rate"><tr><th>이런 모습이 보이면</th><th>이렇게 물어봐요</th></tr>${s.c.miss.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>`;
const task = (m, i, s) => `<div class="mis"><h3>${s.head} ${i + 1}. ${esc(m.title)}</h3><p>${esc(m.say)}</p>
  <h4>먼저 예상하기</h4>${qa(m.guess, `<p>${esc(m.guess.then || '')}</p>`)}
  <div class="pair">${box('bad', '아이가 처음 보는 코드', m.start)}${box('good', '정답 코드', m.answer, m.start)}</div>
  <div class="two-col"><div><h4>도움말</h4><p>${esc(m.tip)}</p></div><div><h4>생각할 점</h4><p>${esc(m.think)}</p></div></div>
  <h4>고친 다음 까닭 고르기</h4>${qa(m.why, `<p>${esc(m.why.yes || '')}</p>`)}</div>`;
function doc(id, n) {
  const s = lesson(id, n), { d, land, flow } = s, [who, job] = WHO[id]; bar(s, id); document.title = `${land.name} ${n}차시 교안`;
  const anchors = ['s1', 's2', 's3', 's4', 's5'], sheet = (i, inner) => `<section class="sheet" id="s${i + 1}"><h2>${i + 1}. ${flow[i][0]}<small>${flow[i][1]}분</small></h2>${inner}</section>`;
  const facts = `<dl class="facts">${d.info.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  const real = `<div class="real"><div class="r1"><h4>진짜 있었던 일 (${esc(d.real.when)})</h4><p>${esc(d.real.what)}</p><ul class="dots">${d.real.more.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="r2"><h4>실제로 이렇게 지켜요</h4><ul class="dots">${d.keep.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div><p class="made"><span class="t">상상한 부분</span> ${esc(d.made)}</p><p class="src">출처 ${d.src.map(([a, b]) => `<a href="${b}" target="_blank" rel="noopener">${esc(a)}</a>`).join('')}</p>`;
  const quizzes = s.pages.filter((p) => p.quiz).map((p) => qa(p.quiz, `<p>${esc(p.quiz.yes || '')}</p>`)).join('');
  const see = `<h3>실제 모습 보기</h3>${n === 1 ? facts : ''}<div class="photos" style="margin-top:14px">${(n === 1 ? s.looks : pictures(s)).map(fig).join('')}</div>${s.videos.length ? `<h3>영상 보기</h3><div class="vids">${s.videos.map(vid).join('')}</div>` : ''}${n === 1 ? d.video.filter((v) => !v[4]).map((v) => `<p style="margin-top:12px">선생님 준비용 영상: <a href="${watch(v[0])}" target="_blank" rel="noopener">${esc(v[1])}</a> (${esc(v[2])}, ${v[3]})</p>`).join('') : ''}
   <p class="talk" style="margin-top:16px">${esc(n === 1 ? `이곳은 ${land.where}에 있는 ${land.name}이에요. 사진에서 가장 먼저 눈에 띄는 것은 무엇인가요?`.replace(/([가-힣])이에요/, (m, c) => (last(c) ? m : `${c}예요`)) : `지난 시간에 고친 ${eul(land.name)} 기억하나요? 오늘은 다시 망가지지 않게 지켜요.`)}</p>`;
  const harm = `<h3>${n === 1 ? '훼손된 사실 알아보기' : '실제로 지키는 방법 알아보기'}</h3>${real}${n === 1 && s.harms.length ? `<div class="photos" style="margin-top:14px">${s.harms.map(fig).join('')}</div>` : ''}`;
  const app = `<h3>앱에서 이야기 보기</h3><ol class="dots">${s.pages.map((p) => `<li><b class="t">${esc(p.title)}</b> ${esc(p.say)}</li>`).join('')}</ol>`;
  const idea = `<h3>오늘의 코딩: ${esc(s.name)}</h3><p class="talk">${esc(s.c.mean)}</p><h4>몸으로 먼저 해 보기</h4><p>${esc(s.c.body)}</p>`;
  const make = s.make, mk = `<h3>${esc(make.title)}</h3><p>${esc(make.say)}</p><div class="pair">${box('good', n === 1 ? '이렇게 만들 수도 있어요' : '이렇게 지킬 수도 있어요', make.answer)}<div><h4>쉽게 시작하기</h4><p>${esc(make.tip)}</p><h4>더 해 보기</h4><p>${n === 1 ? '색과 장소 블록을 더해 내 작품을 꾸며요. 숫자 하나를 바꾸고 달라진 점을 친구에게 말해요.' : '친구와 자리를 바꿔 앉아요. 친구 화면의 위험 칸을 누르고, 코드가 그대로 지켜 내는지 봐요.'}</p><h4>생각할 점</h4><p>${esc(make.think)}</p><h4>답은 하나가 아니에요</h4><p>모양이 달라도 오늘 배운 블록을 쓰고 까닭을 말하면 잘한 거예요.</p></div></div>`;
  const end = `<h3>이야기 나누기</h3><ul class="dots"><li>${esc(d.talk[n - 1])}</li><li>오늘 고친 코드 가운데 가장 어려웠던 곳은 어디였나요? 무엇을 바꾸니 됐나요?</li></ul><h3>작품 소개 문장</h3><p class="talk">"제 작품은 ${n === 1 ? '(이름)이에요. (어떤 블록)을 써서 (어떤 모양)을 만들었어요.' : '(어떤 위험)이 와도 괜찮아요. (어떤 블록)이 (무엇)을 살펴서 지켜 줘요.'}"</p>
   <h3>배운 것 살펴보기</h3><div class="scroll"><table class="rate"><tr><th>살펴볼 것</th><th>잘해요</th><th>하고 있어요</th><th>도움이 필요해요</th></tr><tr><td>유산 이해</td><td>${n === 1 ? '훼손된 까닭' : '지키는 방법'}을 자기 말로 설명해요.</td><td>사진을 보며 말해요.</td><td>선생님 질문을 듣고 골라요.</td></tr><tr><td>${esc(s.name)}</td><td>실행하기 전에 결과를 예상하고 까닭을 말해요.</td><td>실행해 본 다음 고쳐요.</td><td>힌트를 따라 고쳐요.</td></tr><tr><td>${n === 1 ? '새 작품 만들기' : '친구 시험'}</td><td>${n === 1 ? '배운 블록으로 내 생각을 담아 만들어요.' : '위험이 바뀌어도 코드가 지켜 내요.'}</td><td>예시를 조금 바꿔 만들어요.</td><td>예시를 보며 함께 만들어요.</td></tr></table></div>
   <h3>다른 과목과 잇기</h3><p><b class="t">${esc(d.link[0])}</b> ${esc(d.link[1])}</p>`;
  $('#main').innerHTML = `<div class="doc"><nav class="toc" aria-label="차례"><a href="#s0" data-to="s0">수업 한눈에 보기</a>${flow.map((f, i) => `<a href="#" data-to="${anchors[i]}"><span>${f[0]}</span><small>${f[1]}분</small></a>`).join('')}<img alt="" src="${PIC(`who-${id}`)}"><p>${who}<br>${job}</p></nav><div>
   <div class="hero" style="background-image:url(${PIC(`${id}-${n}`)})"><div><p>${esc(land.where)} · ${stars(land.star)}</p><h1>${land.name} ${n}차시: ${s.head}</h1><p>배우는 코딩: ${esc(s.name)}</p></div></div>
   <section class="sheet" id="s0"><h2>수업 한눈에 보기<small>80분</small></h2><div class="time">${flow.map((f, i) => `<a href="#" data-to="${anchors[i]}" style="--m:${f[1]}"><b>${f[1]}분</b>${f[0]}</a>`).join('')}</div><div class="two-col"><div><h3>배움 목표</h3><ul class="dots">${goals(s).map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div><div><h3>준비물</h3><ul class="dots"><li>학생: 태블릿이나 컴퓨터, 「랜드마크 건축가」 앱</li><li>선생님: 이 교안을 띄울 큰 화면, 인터넷(사진과 영상)</li><li>작품은 쓰던 기기에만 저장돼요. ${n === 1 ? '2차시에도 같은 기기를 써요.' : '1차시에 쓴 기기를 그대로 써요.'}</li></ul></div></div>${d.care ? `<p class="care"><span class="t">미리 알아 두기</span>${esc(d.care)}</p>` : ''}</section>
   ${sheet(0, see + harm + app + quizzes)}
   ${sheet(1, idea + (n === 1 ? '<h4>앱에서 연습하기</h4><p>연습 놀이 세 판을 해요. 틀려도 괜찮아요. 어디에서 멈췄는지 말하고 한 가지만 바꿔 다시 해요.</p>' : ''))}
   ${sheet(2, `<p>한 문제에 10분쯤 써요. 예상하기, 실행하기, 고치기, 까닭 말하기 차례로 해요. 노란 테두리가 달라진 블록이에요.</p>${s.do3.map((m, i) => task(m, i, s)).join('')}${helper(s)}`)}
   ${sheet(3, mk)}
   ${sheet(4, end)}</div></div>`;
  scrollTo(0, 0);
}

// ───── 칠판 화면 ─────
let S = null, at = 0, left = 0, tick = 0, showing = {};
function slides(id, n) {
  const s = lesson(id, n), { d, land, flow } = s, out = [], add = (part, html, min) => out.push({ part, html, min });
  const quiz = (q, head, small, side = '') => `${side ? '<div class="row wide"><div>' : ''}<h2><small>${small}</small>${esc(head)}</h2><p>${head === q.q ? '' : esc(q.q)}</p><div class="opts" data-a="${q.a}" data-yes="${esc(q.yes || q.then || '')}" data-no="${esc(q.no || '다시 생각해 봐요.')}">${q.o.map((o) => `<button>${esc(o)}</button>`).join('')}</div><p class="say" aria-live="polite"></p>${side ? `</div>${side}</div>` : ''}`;
  const pic = (p, small) => `<div class="row wide"><div>${img(p, 'big')}<p class="cred">${cred(p[0])}</p></div><div><h2><small>${small}</small>${esc(p[1])}</h2><p class="q">${esc(p[2])}</p></div></div>`;
  const video = (v) => `<div class="row film"><div class="bvid">${frame(v)}</div><div><h2><small>영상 보기 · ${v[3]}</small>${esc(v[1])}</h2><p class="q">${esc(v[6])}</p><p class="cred">${esc(v[2])} · ${v[5]}</p></div></div>`;
  const both = (html, k) => `<div class="row wide"><div>${html}</div><img class="${k.startsWith('who') ? 'guy' : 'big'}" alt="" src="${PIC(k)}"></div>`;
  const guy = (h, small, say) => `<div class="row wide"><div><h2><small>${small}</small>${esc(h)}</h2><p>${esc(say)}</p></div><img class="guy" alt="" src="${PIC(`who-${id}`)}"></div>`;
  add(0, `<div class="cover-slide" style="background-image:url(${PIC(`${id}-${n}`)})"><div><h2><small>${n}차시 ${s.head} · ${esc(s.name)}</small>${esc(land.name)}</h2></div></div>`, flow[0][1]);
  if (n === 1) { s.looks.slice(0, 3).forEach((p) => add(0, pic(p, land.where))); add(0, `<h2><small>한눈에 보기</small>${esc(land.name)}</h2><dl class="facts" style="color:var(--ink)">${d.info.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`); }
  else add(0, guy(s.pages[0].title, '지난 시간에 이어서', s.pages[0].say));
  s.videos.forEach((v) => add(0, video(v)));
  if (n === 1) { s.pages.filter((p) => p.quiz && p !== s.idea).forEach((p) => add(0, quiz(p.quiz, p.quiz.q, '문제'))); }
  add(0, n === 1 ? `<h2><small>진짜 있었던 일 · ${esc(d.real.when)}</small>무슨 일이 있었을까요?</h2><p>${esc(d.real.what)}</p><ul class="steps">${d.real.more.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<h2><small>진짜 사람들은</small>이렇게 지켜요</h2><ul class="steps">${d.keep.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`);
  s.harms.slice(n === 1 ? 0 : 1).slice(0, 2).forEach((p) => add(0, pic(p, n === 1 ? '훼손과 보존' : '다시 살펴보기')));
  const call = s.pages.find((p) => p.act) || s.pages[0]; if (n === 1) add(0, guy(call.title, `${WHO[id][0]}의 보고`, call.say)); add(0, both(`<h2><small>진짜일까, 상상일까?</small>구별해 봐요</h2><p>${esc(d.made)}</p>`, `${id}-${n}`));
  add(1, `<h2><small>오늘 배울 코딩</small>${esc(s.name)}</h2><p class="mean">${esc(s.c.mean)}</p>`, flow[1][1]);
  if (s.idea.quiz) add(1, quiz(s.idea.quiz, s.idea.quiz.q, '뜻 문제'));
  add(1, both(`<h2><small>몸으로 먼저</small>일어나서 해 봐요</h2><p>${esc(s.c.body)}</p>`, `who-${id}`));
  if (n === 1) add(1, both(`<h2><small>앱에서 연습</small>연습 놀이 세 판!</h2><ol class="steps"><li>코드를 보고 어디에서 멈출지 예상해요.</li><li>실행하고 예상과 견주어요.</li><li>한 가지만 바꿔서 다시 해요.</li></ol>`, `who-${id}`));
  s.do3.forEach((m, i) => { add(2, `<div class="row"><div><h2><small>${s.head} ${i + 1}</small>${esc(m.title)}</h2><p>${esc(m.say)}</p></div>${box('bad', '처음 코드', m.start)}</div>`, i ? 0 : flow[2][1]); add(2, quiz(m.guess, m.guess.q, `${s.head} ${i + 1} · 예상하기`, m.start.length ? box('bad', '처음 코드', m.start) : '')); add(2, `<div class="row"><div><h2><small>${s.head} ${i + 1} · 정답 확인</small>어디를 바꿨나요?</h2><p>${esc(m.tip)}</p></div><div class="ans"><div class="hidden-ans"><button class="btn go" data-show>정답 코드 보기</button></div><div hidden>${box('good', '정답 코드', m.answer, m.start)}</div></div></div>`); add(2, quiz(m.why, m.why.q, `${s.head} ${i + 1} · 까닭 고르기`, box('good', '정답 코드', m.answer, m.start))); });
  add(3, both(`<h2><small>${n === 1 ? '비슷한 새 작품' : '내 작품 지키기'}</small>${esc(s.make.title)}</h2><p>${esc(s.make.say)}</p><p class="q">${esc(s.make.think)}</p>`, `${id}-2`), flow[3][1]);
  if (n === 2) add(3, `<h2><small>친구의 재난 시험</small>자리를 바꿔 봐요</h2><ol class="steps"><li>친구 자리로 가요.</li><li>위험 칸을 눌러 바꿔요.</li><li>코드가 지켜 내는지 함께 봐요.</li><li>무너졌다면 까닭을 찾아 말해 줘요.</li></ol>`);
  add(4, `<h2><small>소개하기</small>이렇게 말해 봐요</h2><p class="mean">${n === 1 ? '"제 작품은 ○○이에요. ○○ 블록을 써서 ○○ 모양을 만들었어요."' : '"○○이 와도 괜찮아요. ○○ 블록이 살펴서 지켜 줘요."'}</p>`, flow[4][1]);
  add(4, both(`<h2><small>마무리</small>함께 이야기해요</h2><p>${esc(d.talk[n - 1])}</p>`, `who-${id}`));
  return out;
}
// 긴 코드는 칠판에 한눈에 들어오게 줄여요
function fit() { for (const c of document.querySelectorAll('#slide .codebox')) { const g = $('.stacks', c); g.style.zoom = 1; for (let z = 1; z > 0.5 && c.clientHeight && c.scrollHeight > c.clientHeight + 1; z -= 0.05) g.style.zoom = z; } }
const mmss = (t) => `${t < 0 ? '+' : ''}${Math.floor(Math.abs(t) / 60)}:${String(Math.abs(t) % 60).padStart(2, '0')}`;
function clock() { const c = $('#clock'); if (c) { c.textContent = mmss(left); c.classList.toggle('over', left < 0); $('#tgo').textContent = tick ? '멈추기' : '시간 재기'; } }
function setClock(min) { clearInterval(tick); tick = 0; left = min * 60; clock(); }
function show(id, n, k) {
  const key = `${id}/${n}`; if (showing.key !== key) { showing = { key, s: slides(id, n), part: -1 }; S = showing.s; } at = Math.max(0, Math.min(S.length - 1, k - 1)); const x = S[at], b = $('#board'), f = FLOW[n - 1];
  b.hidden = false; document.body.style.overflow = 'hidden'; if (!$('#slide')) b.innerHTML = '<div id="stage"><div id="slide" tabindex="-1"></div></div><div id="nav"></div>';
  $('#slide').innerHTML = x.html; $('#slide').scrollTop = 0; fit();
  $('#nav').innerHTML = `<button class="btn" id="quit">교안으로</button><span class="where">${f[x.part][0]} · ${f[x.part][1]}분</span><div id="track" aria-hidden="true">${S.map((_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('')}</div><span class="clock" id="clock"></span><button class="btn" id="tgo"></button><button class="btn" id="prev" ${at ? '' : 'disabled'}>이전</button><button class="btn go" id="next">${at === S.length - 1 ? '끝내기' : '다음'}</button>`;
  if (showing.part !== x.part) { showing.part = x.part; setClock(f[x.part][1]); } else clock();
  $('#quit').onclick = () => { location.hash = key; }; $('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1); $('#tgo').onclick = () => { if (tick) { clearInterval(tick); tick = 0; } else tick = setInterval(() => { left--; clock(); }, 1000); clock(); };
}
function move(d) { if (!S || $('#board').hidden) return; const k = at + d; if (k < 0) return; location.hash = k >= S.length ? showing.key : `${showing.key}/${k + 1}`; }
addEventListener('keydown', (e) => { if ($('#board').hidden || $('#zoom').open) return; if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); move(1); } if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); move(-1); } if (e.key === 'Escape') location.hash = showing.key; });
addEventListener('click', (e) => {
  const to = e.target.closest('[data-to]'); if (to) { e.preventDefault(); $(`#${to.dataset.to}`).scrollIntoView(); return; }
  const z = e.target.closest('[data-zoom]'); if (z) { const p = Object.values(DATA).flatMap((d) => d.photo).find((x) => x[0] === z.dataset.zoom); $('#zoom').innerHTML = `${img(p, 'full')}<p><b class="t">${esc(p[1])}</b> ${esc(p[2])}<br><small>${cred(p[0])}</small> <button class="btn">닫기</button></p>`; $('#zoom').showModal(); $('#zoom .btn').onclick = () => $('#zoom').close(); return; }
  const v = e.target.closest('[data-video]'); if (v && online) { e.preventDefault(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.video}?autoplay=1&rel=0`; f.allow = 'autoplay; fullscreen; encrypted-media'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = v.getAttribute('aria-label'); v.replaceWith(f); return; }
  const o = e.target.closest('.opts button'); if (o) { const box = o.parentElement, ok = [...box.children].indexOf(o) === +box.dataset.a; o.classList.add(ok ? 'ok' : 'no'); box.nextElementSibling.textContent = ok ? box.dataset.yes || '맞아요!' : box.dataset.no; return; }
  if (e.target.closest('[data-show]')) { const a = e.target.closest('.ans'); a.firstElementChild.hidden = true; a.lastElementChild.hidden = false; fit(); }
});

let drawn = '';
function route() {
  const [id, n, k] = decodeURIComponent(location.hash.slice(1)).split('/'), here = DATA[id] && (n === '1' || n === '2'); if (!k) { $('#board').hidden = true; document.body.style.overflow = ''; clearInterval(tick); tick = 0; showing.part = -1; }
  const want = here ? `${id}/${n}` : ''; if (!here && ['works', 'weeks'].includes(id)) { if (drawn !== '') { home(); drawn = ''; } $(`#${id}`).scrollIntoView(); return; }
  if (drawn !== want || !$('#main').innerHTML) { drawn = want; if (here) doc(id, +n); else { home(); scrollTo(0, 0); } } if (here && k) show(id, +n, +k || 1);
}
addEventListener('resize', fit); addEventListener('hashchange', route); route();
