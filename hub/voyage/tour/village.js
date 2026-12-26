// 🏘️ 특강 화면: 마을을 걸어 다니며 보고(①②) 만지고(③) 문제를 풀고(④) 사진을 남겨요(⑤). 세계지도·배·여권은 없어요
//   village({ T 글, P 풍경, stage, scene, ui, over, top, wireTop, cls, trip, save, mine, at, total, app, sheet: { n, done, got }, openSheet, openApp, free: [놀이], openFree, toast })
import { tour } from './tour.js';
import { lampsOn, level, nextStop } from './path.js';
import { keepCard, pickCard } from './cards.js';
import { ic, flag, esc } from '../icons.js';
const SIGHTS = ['deer', 'post', 'aurora'];
export function village(o) {
  const { T, P, ui, over } = o, $ = (q, el = document) => el.querySelector(q), log = () => ((o.trip.tour ||= {})[T.id] ||= {}); let E = null, open = '', dead = false, cls = o.cls, lit = lampsOn(cls, o.total);
  const state = () => ({ sheet: !!o.sheet().n, sheetDone: o.sheet().done, app: !!o.app, appDone: !!o.appDone(), seen: log() }), names = { work: '만들기 공방', play: '놀이터' };
  const stops = () => { const d = state(), n = nextStop(d); return [...SIGHTS, ...(o.app ? ['work'] : []), ...(o.free.length ? ['play'] : [])].map((k) => ({ k, name: names[k] || T.sights[k].name, state: k === n ? 'on' : (k === 'work' ? d.appDone : d.seen[k]) ? 'done' : '' })); };
  ui.innerHTML = `${o.top(flag(T.cc) + esc(T.name))}<div class="labs"></div><section class="card guide" id="guide" aria-live="polite"></section>`; o.wireTop();
  E = o.stage(() => tour(o.scene, P, { mine: o.mine, at: o.at, lamps: lit, tags: $('.labs'), stops: stops(), onArrive: enter }));
  if (!E) { $('.labs').className = 'signs flat'; o.scene.innerHTML = `<img src="${new URL(`./img/${T.id}-post.webp`, import.meta.url).href}" alt="" style="width:100%;height:100%;object-fit:cover">`; }   // 입체를 못 그리는 기기: 마을 그림
  town();
  function town() {   // 마을 거리: 다음에 갈 곳을 알려 줘요
    open = ''; const L = stops(), n = L.find((s) => s.state === 'on'), g = $('#guide'); g.className = 'card guide'; if (E) E.set(L); else { $('.signs').hidden = false; $('.signs').innerHTML = L.map((s) => `<button class="sign ${s.state}" data-k="${s.k}" type="button"><b>${esc(s.name)}</b></button>`).join(''); $('.signs').querySelectorAll('button').forEach((b) => { b.onclick = () => enter(b.dataset.k); }); }
    const why = { post: o.sheet().n && !o.sheet().done ? '우체국에 선생님 편지가 왔어요' : '산타 우체국에 가 볼까요?', work: '만들기 공방에서 오늘 작품을 만들어요', deer: '순록이 기다리고 있어요', aurora: '전망대에 올라가 오로라를 봐요' };
    g.innerHTML = n ? `<p>${why[n.k]}</p><button class="bt gold go" id="gGo" type="button">${ic.walk}${esc(n.name)}${n.k === 'work' || n.k === 'post' || n.k === 'deer' ? '으로' : '로'} 가기</button>` : '<p>마을을 모두 둘러봤어요! 가고 싶은 곳을 눌러 보세요</p>';
    const b = $('#gGo'); if (b) b.onclick = () => (E ? E.walkTo(n.k) : enter(n.k));
  }
  function enter(k) {
    if (dead || over.childElementCount) return; if (k === 'work') return o.openApp(); if (k === 'play') return play(); open = k; E?.near(k); if (!E) $('.signs').hidden = true; const letter = k === 'post' && o.sheet().n && !o.sheet().done; sight(k, letter ? 'letter' : 'act');
  }
  // 가까이 보기: 노란 단추 하나가 다음 할 일(만져 보기 → 문제 → 사진)
  function sight(k, step, note = '') {
    const s = T.sights[k], g = $('#guide'); g.className = 'card guide near';
    const big = { letter: ['pen', '선생님 편지 열기'], act: ['play', s.act], quiz: ['pen', '문제 풀기'], photo: ['cam', '사진 찍기'] }[step];
    g.innerHTML = `<header><h2>${esc(s.title)}</h2><button class="bt" id="nBack" type="button">${ic.home}마을로</button></header><p class="tell">${esc(note || (step === 'letter' ? '선생님이 보낸 편지가 있어요. 열어 볼까요?' : s.say))}</p><div class="spots">${s.look.map((l, i) => `<button class="bt" data-i="${i}" type="button" aria-pressed="false">${esc(l[0])}</button>`).join('')}</div><button class="bt gold go" id="nGo" type="button">${ic[big[0]]}${esc(big[1])}</button>`;
    $('#nBack').onclick = () => { E?.back(); town(); };
    g.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const l = s.look[+b.dataset.i]; g.querySelectorAll('[data-i]').forEach((x) => { x.classList.toggle('green', x === b); x.setAttribute('aria-pressed', x === b); }); $('.tell', g).textContent = l[1]; E?.look1(k, l[0], l[2]); }; });
    $('#nGo').onclick = () => ({ letter: () => o.openSheet(() => { if (!dead && open === k) sight(k, o.sheet().done ? 'act' : 'letter', o.sheet().done ? '편지를 다 읽었어요. 이제 우체통을 써 봐요.' : ''); }), act: () => { E?.act(k); sight(k, 'quiz', { deer: '냠냠! 순록이 맛있게 먹어요.', post: '슝! 편지가 우체통에 들어갔어요.', aurora: '와! 오로라가 춤을 춰요.' }[k]); }, quiz: () => quiz(k), photo: () => shoot(k) }[step])();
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
    const left = SIGHTS.filter((q) => !log()[q]).length, v = document.createElement('div'); v.className = 'veil'; v.innerHTML = `<div class="sheet"><figure class="pcard big">${u ? `<img src="${u}" alt="">` : ''}<figcaption>${flag(T.cc)}${esc(T.name)} · ${esc(T.sights[k].name)}</figcaption></figure><h2>엽서가 생겼어요!</h2><p class="q">${left ? '「내 방」에서 언제든 볼 수 있어요' : '마을 엽서를 모두 모았어요!'}</p><button class="bt gold go" type="button">좋아요</button></div>`; over.append(v);
    $('.go', v).onclick = () => { v.remove(); E?.back(); town(); if (!left) E?.party(); };
  }
  function play() {   // 놀이터: 선생님이 연 놀이만
    const v = document.createElement('div'); v.className = 'veil'; v.innerHTML = `<div class="sheet wide" role="dialog" aria-modal="true"><header><h2>놀이터</h2><button class="bt" id="pBack" type="button">${ic.home}마을로</button></header><div class="plays">${o.free.map((s) => `<button data-k="${s.k}" type="button"><img src="${s.img}" alt="">${esc(s.name)}</button>`).join('')}</div></div>`; over.append(v);
    v.onclick = (e) => { if (e.target === v) v.remove(); }; $('#pBack', v).onclick = () => v.remove(); v.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { v.remove(); o.openFree(b.dataset.k); }; }); v.querySelectorAll('img').forEach((i) => { i.onerror = () => { i.onerror = null; i.src = o.thumb(i.closest('button').dataset.k); }; });
  }
  return { E, end() { dead = true; }, near: () => open, play, changed(c) { cls = c; const n = lampsOn(c, o.total); if (n > lit) { E?.party(); o.toast(n >= 8 ? '마을 등불이 모두 켜졌어요!' : '마을 등불이 켜졌어요!'); } lit = n; E?.lamps(n); } };
}
