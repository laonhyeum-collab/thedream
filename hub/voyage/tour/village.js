// 🏘️ 마을과 거리 화면: 걸어 다니며 보고(①②) 만지고(③) 문제를 풀고(④) 사진을 남겨요(⑤)
//   특강: 계절 마을(세계지도·배·여권 없음). 일반 반: 나라 거리 — o.puzzle · o.port 가 있으면 퍼즐 집과 항구가 함께 나와요
//   village({ T 글, P 풍경, stage, scene, ui, over, top, wireTop, cls, trip, save, mine, at, total, app, today 오늘 차시 이름, workSay, sheet: { n, done }, openSheet, openApp, free: [놀이], openFree, toast })
import { square } from './square.js';
import { lampsOn, lampsFor, level, nextStop } from './path.js';
import { keepCard, pickCard } from './cards.js';
import { ic, flag, esc } from '../icons.js';
const ro = (w) => { const c = (w.charCodeAt(w.length - 1) - 0xAC00) % 28; return c && c !== 8 ? '으로' : '로'; };   // 받침에 맞게: 한옥으로 · 항구로 · 마을로
export function village(o) {
  const { T, P, ui, over } = o, $ = (q, el = document) => el.querySelector(q), log = () => ((o.trip.tour ||= {})[T.id] ||= {}); const SIGHTS = Object.keys(T.sights), street = !!o.port, spot = street ? '거리' : '마을', book = street ? '「내 여권」' : '「내 방」'; let E = null, open = '', last = o.at || '', dead = false, cls = o.cls;
  const state = () => ({ sheet: !!o.sheet().n, sheetDone: o.sheet().done, app: !!(o.app || o.make), appDone: !!o.appDone(), seen: log(), puzzle: !!o.puzzle, puzzleDone: o.puzzle?.done(), port: street, canGo: o.port?.open(), sailed: o.port?.done() }), names = { work: '만들기 공방', play: '놀이터', puzzle: '퍼즐 집', port: '항구' };
  const count = () => (street ? lampsFor(state(), SIGHTS) : lampsOn(cls, o.total)); let lit = count();
  const stops = () => { const d = state(), n = nextStop(d, SIGHTS, T.letter), ok = { work: d.appDone, puzzle: d.puzzleDone, port: d.sailed }; return [...SIGHTS, ...(o.app || o.make ? ['work'] : []), ...(o.puzzle ? ['puzzle'] : []), ...(street ? ['port'] : []), ...(o.free?.length ? ['play'] : [])].map((k) => ({ k, name: names[k] || T.sights[k].name, label: k === T.letter && d.sheet && !d.sheetDone ? `${T.sights[k].name} · 활동지` : '', state: k === n ? 'on' : (k in ok ? ok[k] : d.seen[k]) ? 'done' : k === 'port' && !d.canGo ? 'lock' : '' })); };
  ui.innerHTML = `${o.top(flag(T.cc) + esc(T.name))}<div class="labs"></div><section class="card guide" id="guide" aria-live="polite"></section>`; o.wireTop();
  E = o.stage(() => square(o.scene, P, { idle: () => !over.childElementCount, onClose: beside, mine: o.mine, at: o.at, lamps: lit, tags: $('.labs'), stops: stops(), onArrive: enter }));
  if (!E) { $('.labs').className = 'signs flat'; o.scene.innerHTML = `<img src="${new URL(`./img/${T.id}-${T.letter}.webp`, import.meta.url).href}" alt="" style="width:100%;height:100%;object-fit:cover">`; }   // 입체를 못 그리는 기기: 마을 그림
  town();
  function town() {   // 마을 거리: 다음에 갈 곳을 알려 줘요
    open = ''; const L = stops(), n = L.find((s) => s.state === 'on'), g = $('#guide'); g.className = 'card guide'; if (E) E.set(L); else { $('.signs').hidden = false; $('.signs').innerHTML = L.map((s) => `<button class="sign ${s.state}" data-k="${s.k}" type="button"><b>${esc(s.name)}</b></button>`).join(''); $('.signs').querySelectorAll('button').forEach((b) => { b.onclick = () => enter(b.dataset.k); }); }
    const why = { ...T.why, ...(o.sheet().n && !o.sheet().done ? { [T.letter]: T.letterSay } : {}), work: o.workSay || '만들기 공방에서 오늘 작품을 만들어요', puzzle: '퍼즐을 풀고 국기 도장을 받아요', port: o.port?.home ? '항구에서 여행을 마쳐요' : '항구로 가서 다음 나라로 떠나요' };
    const d = state(), left = (d.sheet && !d.sheetDone) || (d.app && !d.appDone), tour = !street && !left, today = o.today ? `<small class="today">${esc(o.today)}${left ? ' · 오늘 할 일' : ' · 오늘 할 일 끝!'}</small>` : '';   // 특강: 오늘 할 일(활동지·공방)과 구경거리를 나눠 알려 줘요
    if (tour && n) why[n.k] = `이제 마을을 구경해요. ${why[n.k]}`; g.innerHTML = n ? `<p>${today}${why[n.k]}</p><button class="bt gold go" id="gGo" type="button">${ic.walk}${esc(n.name)}${ro(n.name)} 가기</button>` : `<p>${today}${L.some((s) => s.state === 'lock') ? '모두 둘러봤어요! 선생님이 수업을 마치면 배가 떠나요' : `${spot}를 모두 둘러봤어요! 가고 싶은 곳을 눌러 보세요`.replace('마을를', '마을을')}</p>`; relight();
    const b = $('#gGo'); if (b) b.onclick = () => (E ? E.walkTo(n.k) : enter(n.k));
  }
  // 걸어서 가까이 가면 바로 들어가는 단추
  function beside(k) {
    if (dead || open || over.childElementCount) return; if (!k) return town(); const s = stops().find((q) => q.k === k); if (!s || s.state === 'on') return town();
    const g = $('#guide'), go = k === 'work' || k === 'play'; g.innerHTML = `<p>${esc(s.name)} 앞이에요</p><button class="bt gold go" id="gGo" type="button">${ic[go ? 'play' : 'eye']}${go ? '들어가기' : '자세히 보기'}</button>`; $('#gGo').onclick = () => (E ? E.walkTo(k) : enter(k));
  }
  function relight() { const n = count(); if (n !== lit) { lit = n; E?.lamps(n); } }
  function enter(k) {
    if (dead || over.childElementCount) return; last = k; if (k === 'work') return o.app ? o.openApp() : make(); if (k === 'play') return play(); if (k === 'puzzle') return o.puzzle.open(); if (k === 'port') return o.port.go(); open = k; E?.near(k); if (!E) $('.signs').hidden = true; const letter = k === T.letter && o.sheet().n && !o.sheet().done; sight(k, letter ? 'letter' : 'act');
  }
  // 가까이 보기: 노란 단추 하나가 다음 할 일(만져 보기 → 문제 → 사진)
  function sight(k, step, note = '') {
    const s = T.sights[k], g = $('#guide'); g.className = 'card guide near';
    const big = { letter: ['pen', street ? '활동지 풀기' : '오늘 활동지 열기'], act: ['play', s.act], quiz: ['pen', '문제 풀기'], photo: ['cam', '사진 찍기'] }[step];
    g.innerHTML = `<header><h2>${esc(s.title)}</h2><button class="bt" id="nBack" type="button">${ic.home}${spot}로</button></header><p class="tell">${esc(note || (step === 'letter' ? (street ? '선생님이 보낸 활동지가 있어요. 풀어 볼까요?' : '오늘 활동지가 우체국에 왔어요. 열어 볼까요?') : s.say))}</p><div class="spots">${s.look.map((l, i) => `<button class="bt" data-i="${i}" type="button" aria-pressed="false">${esc(l[0])}</button>`).join('')}</div><button class="bt gold go" id="nGo" type="button">${ic[big[0]]}${esc(big[1])}</button>`;
    $('#nBack').onclick = () => { E?.back(); town(); };
    g.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const l = s.look[+b.dataset.i]; g.querySelectorAll('[data-i]').forEach((x) => { x.classList.toggle('green', x === b); x.setAttribute('aria-pressed', x === b); }); $('.tell', g).textContent = l[1]; E?.look1(k, l[0], l[2]); }; });
    $('#nGo').onclick = () => ({ letter: () => o.openSheet(() => { if (!dead && open === k) sight(k, o.sheet().done ? 'act' : 'letter', o.sheet().done ? T.letterDone : ''); }), act: () => { E?.act(k); sight(k, 'quiz', s.after); }, quiz: () => quiz(k), photo: () => shoot(k) }[step])();
  }
  function quiz(k) {   // 방금 본 것을 묻는 짧은 문제 3개
    const L = T.sights[k][level(cls?.name)], b = document.createElement('div'); let i = 0; b.className = 'veil'; b.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"></div>'; over.append(b); const box = b.firstChild;
    b.onclick = (e) => { if (e.target === b) b.remove(); };
    const show = () => {
      const q = L[i]; box.innerHTML = `<div class="dots">${L.map((_, n) => `<i class="${n < i ? 'on' : ''}"></i>`).join('')}</div><h2>${i + 1}번</h2><p class="q">${esc(q.q)}</p><div class="choices">${q.choices.map((c, n) => `<button type="button" data-k="${n}">${esc(c)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p>`;
      box.querySelectorAll('[data-k]').forEach((c) => { c.onclick = async () => {
        if (+c.dataset.k !== q.answer) { c.classList.add('no'); $('.fb', box).textContent = '다시 생각해 봐요'; return; }
        c.classList.add('ok'); box.querySelectorAll('button').forEach((x) => { x.disabled = true; }); $('.fb', box).textContent = '맞았어요!'; await new Promise((r) => setTimeout(r, 750)); if (!b.isConnected) return; if (++i < L.length) return show(); b.remove(); E?.party(); sight(k, 'photo', '모두 맞혔어요! 여기서 사진을 찍어요.');
      }; });
    }; show();
  }
  async function shoot(k) {
    const b = $('#nGo'); b.disabled = true; let u = ''; try { u = E ? await E.photo(k) : ''; } catch { u = ''; } if (dead) return;
    log()[k] = 1; o.save(); if (u) keepCard(o.who, T.id, k, u); u ||= await pickCard(o.who, T.id, k, o.face); if (dead) return;
    const left = SIGHTS.filter((q) => !log()[q]).length, v = document.createElement('div'); v.className = 'veil'; v.innerHTML = `<div class="sheet"><figure class="pcard big">${u ? `<img src="${u}" alt="">` : ''}<figcaption>${flag(T.cc)}${esc(T.name)} · ${esc(T.sights[k].name)}</figcaption></figure><h2>엽서가 생겼어요!</h2><p class="q">${left ? `${book}에서 언제든 볼 수 있어요` : `${spot} 엽서를 모두 모았어요!`}</p><button class="bt gold go" type="button">좋아요</button></div>`; over.append(v);
    $('.go', v).onclick = () => { v.remove(); E?.back(); town(); if (!left) E?.party(); };
  }
  // 교구로 만드는 차시의 공방: 오늘 만들 것과 「다 만들었나요?」
  function make() {
    const M = o.make, v = document.createElement('div'); v.className = 'veil'; over.append(v); const shut = () => { v.remove(); if (!dead) town(); }; v.onclick = (e) => { if (e.target === v) shut(); };
    v.innerHTML = `<div class="sheet wide" role="dialog" aria-modal="true"><header><h2>만들기 공방</h2><button class="bt" id="mBack" type="button">${ic.home}마을로</button></header><div class="make"><figure><img src="${esc(M.img)}" alt=""><figcaption>${esc(M.name)}</figcaption></figure><div><p class="sm">부품</p><ul>${M.parts.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ul></div><div class="ck"><p class="sm">다 만들었나요? 하나씩 눌러요</p>${M.checks.map((c, i) => `<button type="button" data-m="${i}" aria-pressed="${!!M.got[i]}"><i></i>${esc(c)}</button>`).join('')}<p class="fb" aria-live="polite"></p></div></div></div>`;
    const all = () => M.checks.every((_, i) => M.got[i]), say = () => { $('.fb', v).textContent = all() ? '다 만들었어요! 최고예요!' : ''; }; say(); $('#mBack', v).onclick = shut;
    v.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { const i = +b.dataset.m; M.got[i] = M.got[i] ? 0 : 1; b.setAttribute('aria-pressed', !!M.got[i]); M.save(all()); say(); if (all()) E?.party(); }; });
  }
  function play() {   // 놀이터: 선생님이 연 놀이만
    const v = document.createElement('div'); v.className = 'veil'; v.innerHTML = `<div class="sheet wide" role="dialog" aria-modal="true"><header><h2>놀이터</h2><button class="bt" id="pBack" type="button">${ic.home}마을로</button></header><div class="plays">${o.free.map((s) => `<button data-k="${s.k}" type="button"><img src="${s.img}" alt="">${esc(s.name)}</button>`).join('')}</div></div>`; over.append(v);
    v.onclick = (e) => { if (e.target === v) v.remove(); }; $('#pBack', v).onclick = () => v.remove(); v.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { v.remove(); o.openFree(b.dataset.k); }; }); v.querySelectorAll('img').forEach((i) => { i.onerror = () => { i.onerror = null; i.src = o.thumb(i.closest('button').dataset.k); }; });
  }
  return { E, friends: (l) => E?.friends(l), end() { dead = true; }, near: () => open, at: () => last, play, town: () => { if (!dead) town(); }, changed(c) { cls = c; if (street) { if (!open && !over.childElementCount) town(); return; } const n = lampsOn(c, o.total); if (n > lit) { E?.party(); o.toast(n >= 8 ? '마을 등불이 모두 켜졌어요!' : '마을 등불이 켜졌어요!'); } lit = n; E?.lamps(n); } };
}
