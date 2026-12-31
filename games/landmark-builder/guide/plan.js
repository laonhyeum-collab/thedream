// 랜드마크 건축가 지도안(선생님만 보는 문서). 이야기·문제·정답 코드는 학생 앱의 missions.js 에서 바로 읽어 와요.
import { TYPES } from '../core.js';
import { L1, L2 } from '../lands/eiffel/missions.js';
import parthenon from '../lands/parthenon/missions.js'; import wall from '../lands/wall/missions.js'; import canyon from '../lands/canyon/missions.js'; import pyramid from '../lands/pyramid/missions.js'; import star from '../lands/star/missions.js';
import taj from '../lands/taj/missions.js'; import mill from '../lands/mill/missions.js'; import jeju from '../lands/jeju/missions.js'; import geyser from '../lands/geyser/missions.js'; import savanna from '../lands/savanna/missions.js';
import reef from '../lands/reef/missions.js'; import henge from '../lands/henge/missions.js'; import suwon from '../lands/suwon/missions.js'; import iguazu from '../lands/iguazu/missions.js'; import causeway from '../lands/causeway/missions.js';
import { DATA, FLOW, ORDER } from './data.js';

const eiffel = { id: 'eiffel', name: '에펠탑', where: '프랑스 파리', star: 1, learn1: '반복하기', learn2: '만약 ~라면', lead: '무너진 에펠탑을 코드로 고치고, 날씨에서 지켜요.', L1, L2 };
const LANDS = [parthenon, eiffel, wall, canyon, pyramid, taj, star, mill, jeju, geyser, savanna, reef, henge, suwon, iguazu, causeway];
const PIC = globalThis.PIC || ((k) => `img/${k}.webp`);
const $ = (s, el = document) => el.querySelector(s), LV = ['', '쉬움', '보통', '도전'], stars = (n) => `<span class="star">${'★'.repeat(n)}</span> ${LV[n]}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const last = (w) => { const m = w.match(/[가-힣](?=[^가-힣]*$)/); return m ? (m[0].charCodeAt(0) - 0xac00) % 28 > 0 : false; }, eul = (w) => w + (last(w) ? '을' : '를');
let online = location.protocol.startsWith('http') && window.top === window;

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
  return `<div class="stacks">${main.length || !wait.length ? `<div class="stack"><div class="b k-event"><div class="face hat">공사를 시작하면</div></div>${main.map((x) => face(x, '')).join('') || '<p class="none">어떤 블록을 넣을까요?</p>'}</div>` : ''}${wait.map((x) => `<div class="stack">${face(x, '')}</div>`).join('')}</div>`;
}
const box = (cls, name, code, was) => `<div class="codebox ${cls}"><p class="t">${name}</p>${blocks(code, was)}</div>`;

const watch = (id) => `https://www.youtube.com/watch?v=${id}`;

// ───── 한 차시에 쓰는 재료 모으기 ─────
function lesson(id, n) {
  const land = LANDS.find((l) => l.id === id), d = DATA[id], L = n === 1 ? land.L1 : land.L2, story = L.find((m) => m.story);
  return { land, d, n, story, pages: story.pages, idea: story.pages.at(-1), do3: L.filter((m) => /^(fix|keep)\d$/.test(m.id)), make: L.at(-1), c: n === 1 ? d.c1 : d.c2, name: n === 1 ? land.learn1 : land.learn2, flow: FLOW[n - 1], head: n === 1 ? '고치기' : '지키기', videos: d.video.filter((v) => v[4] === n), looks: d.photo.filter((p) => p[3] === 'look'), harms: d.photo.filter((p) => p[3] === 'harm') };
}

// ───── 첫 화면 ─────
const top = (html) => { $('#bar').innerHTML = html; };
let weeks = 8;
function plan(n) {
  const list = [], ids = ORDER.slice(0, Math.floor(n / 2));
  ids.forEach((id) => { for (const k of [1, 2]) list.push([id, k]); }); if (n % 2) list.push(null);
  return list.map((x, i) => { if (!x) return `<tr><td>${i + 1}주</td><td>모두의 랜드마크 발표회</td><td>작품을 소개하고, 친구 작품으로 재난 시험을 해요.</td><td></td></tr>`; const l = LANDS.find((o) => o.id === x[0]); return `<tr><td>${i + 1}주</td><td>${l.name} ${x[1]}차시: ${x[1] === 1 ? '고치기' : '지키기'}</td><td>${x[1] === 1 ? l.learn1 : l.learn2}</td><td><a class="btn" href="#${l.id}/${x[1]}">지도안 보기</a></td></tr>`; }).join('');
}
// ───── 지도안(plan.html): 선생님만 보는 문서. 교안(index.html)은 아이들과 함께 보는 화면이라 선생님용 글을 넣지 않아요 ─────
function teacher() {
document.title = '랜드마크 건축가 지도안'; top('<span class="t">랜드마크 건축가 지도안</span>');
  $('#main').innerHTML = `<div class="wrap"><div class="head"><div><h2>차시별 지도안</h2><p>선생님만 보는 문서예요. 80분 흐름, 도움말, 정답 코드가 있어요.</p></div></div>
  <ul class="papers">${LANDS.map((l) => `<li><span>${l.name}<small>${stars(l.star)}</small></span><a class="btn" href="#${l.id}/1">1차시</a><a class="btn" href="#${l.id}/2">2차시</a></li>`).join('')}</ul>
  <div class="head"><div><h2>주차 계획</h2><p>한 주에 한 차시씩, 쉬운 작품부터 넣은 추천 순서예요. 작품은 바꿔도 돼요.</p></div><label class="pick"><span>모두 몇 주 수업인가요?</span><select id="wk">${Array.from({ length: 17 }, (_, i) => `<option ${i + 4 === weeks ? 'selected' : ''} value="${i + 4}">${i + 4}주</option>`).join('')}</select></label></div>
  <div class="scroll"><table id="plan"><thead><tr><th>주차</th><th>작품</th><th>배우는 코딩</th><th></th></tr></thead><tbody>${plan(weeks)}</tbody></table></div></div>`;
  $('#wk').onchange = (e) => { weeks = +e.target.value; $('#plan tbody').innerHTML = plan(weeks); }; scrollTo(0, 0);
}

// ───── 지도안 한 장: 수업 전에 읽고 인쇄하는 표 ─────
function sheet(id, n) {
  const s = lesson(id, n), { land, d, flow } = s; document.title = `${land.name} ${n}차시 지도안`;
  top(`<a class="btn" href="#">지도안 목록</a><span class="gap"></span><div class="seg">${[1, 2].map((k) => `<a class="btn" ${k === n ? 'aria-current="true"' : ''} href="#${id}/${k}">${k}차시</a>`).join('')}</div><button class="btn go" id="print">인쇄하기</button>`); $('#print').onclick = () => print();
  const rows = [
    [n === 1 ? '실제 사진과 영상을 보고, 무엇이 훼손됐는지 알아봐요.' : '실제로 어떻게 지키는지 알아봐요.', `${d.real.what} ${d.made}`],
    [n === 1 ? '코드의 뜻을 배우고 앱에서 연습 놀이 세 판을 해요.' : '새 블록의 뜻을 배우고 문제를 맞혀요.', n === 1 ? `${s.c.mean} 틀리면 "어디에서 멈췄어?"라고 묻고, 한 번에 하나만 바꾸게 해요.` : s.c.mean],
    ['예상하고, 앱에서 고치고, 까닭을 말해요. 한 문제에 10분이에요.', s.c.miss.map(([a, b]) => `${a}: ${b}`)],
    [n === 1 ? '배운 블록으로 새 작품을 만들어요.' : '내 작품을 지키고, 친구와 자리를 바꿔 시험해요.', s.make.tip],
    ['작품을 한 문장으로 소개해요.', d.talk[n - 1]],
  ];
  $('#main').innerHTML = `<div class="paper"><h1>${land.name} ${n}차시 지도안</h1><p>${s.head} · 오늘의 코딩: <b>${esc(s.name)}</b> · 80분 · ${stars(land.star)}</p>
   <p>준비물: 태블릿이나 컴퓨터, 「랜드마크 건축가」 앱, 큰 화면. ${n === 1 ? '2차시에도 같은 기기를 써요.' : '1차시에 쓴 기기를 그대로 써요.'}</p>
   <table class="rate"><tr><th>시간</th><th>아이들 활동</th><th>선생님이 할 말과 도움말</th></tr>${rows.map(([a, b], i) => `<tr><td><b>${flow[i][1]}분</b><br>${flow[i][0]}</td><td>${esc(a)}</td><td>${Array.isArray(b) ? b.map((x) => `<p>${esc(x)}</p>`).join('') : esc(b)}</td></tr>`).join('')}</table>
   <h2>정답 코드</h2><div class="keys">${s.do3.map((m, i) => `<div>${box('good', `${i + 1}. ${esc(m.title)}`, m.answer, m.start)}<p>${esc(m.why.o[m.why.a])}</p></div>`).join('')}</div>
   ${s.videos.length ? `<p class="src">영상: ${s.videos.map((v) => `<a href="${watch(v[0])}" target="_blank" rel="noopener">${esc(v[1])}</a> (${v[3]}, ${v[5]})`).join(' ')}</p>` : ''}
   ${d.care ? `<p class="care"><b>미리 알아 두기</b> ${esc(d.care)}</p>` : ''}<p class="src">출처 ${d.src.map(([a, b]) => `<a href="${b}" target="_blank" rel="noopener">${esc(a)}</a>`).join('')}</p></div>`;
  scrollTo(0, 0);
}

function route() { const [id, n] = decodeURIComponent(location.hash.slice(1)).split('/'); if (DATA[id] && (n === '1' || n === '2')) sheet(id, +n); else teacher(); }
addEventListener('hashchange', route); route();
