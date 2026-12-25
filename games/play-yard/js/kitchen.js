// 🍔 냠냠 주문 키친 — 주문서를 읽고 재료를 굽고 쌓아서 내보내는 요리 가게(코딩 키친 · 수학 키친)
import { ING, BUTTONS, BURN, jo, KLEVELS, kGroup, codeOrder, mathOrder, doneLines, judge, orderScore, patience, shiftGoal, shiftStars, maxCustomers } from './kitchen-logic.js';
import { icon, layer, H, plateSvg } from './kitchen-art.js';
import { CAFE_ING, CAFE_BUTTONS, cafeCode, cafeMath } from './cafe-logic.js';
import { cafeIcon, cupSvg } from './cafe-art.js';
import { make, KitchenView } from './view3d.js';

let A;   // app.js에서 받은 도구들 { $, el, bt, st, save, show, sfx, tone, done, goHome, setStop }
const SHOPS = [
  { id: 'burger', icon: '🍔', name: '버거 가게', open: true, word: '버거', unit: '인분', ING, BUTTONS, code: codeOrder, math: mathOrder,
    pic: icon, slot: (id, st) => `<svg viewBox="18 -4 164 ${H[id] + 8}" aria-hidden="true">${layer(id, 0, st)}</svg>`, plate: plateSvg,
    machine: '철판', put: '쌓', cookTxt: ['굽는 중', '건지기!', '탔어요 🗑'], cookMark: ' 🔥', cookAria: ' (철판에 굽기)',
    tut: ['bunB', 'patty', 'bunT'], tutTitle: '첫 버거', hint: '아래 빵부터 쌓아요', layerWord: '층', bad: '타서', reg: (k) => k },
  { id: 'cafe', icon: '☕', name: '카페', open: true, word: '음료', unit: '잔', ING: CAFE_ING, BUTTONS: CAFE_BUTTONS, code: cafeCode, math: cafeMath,
    pic: cafeIcon, slot: cafeIcon, plate: cupSvg,
    machine: '커피 기계', put: '담', cookTxt: ['만드는 중', '꺼내기!', '식었어요 🗑'], cookMark: ' ⚙️', cookAria: ' (기계로 만들기)',
    tut: ['cup', 'shot', 'lid'], tutTitle: '첫 커피', hint: '컵부터 놓고 순서대로 담아요', layerWord: '번 담음', bad: '식어서', needFirst: 'cup',
    reg: (k) => (k.cafe ||= { code: {}, math: {}, tut: false }) },
  { id: 'pizza', icon: '🍕', name: '피자 가게' },
  { id: 'pasta', icon: '🍝', name: '스파게티 가게' },
  { id: 'kimbap', icon: '🍙', name: '김밥 가게' },
];
const K = () => A.st.kitchen;
const shop = () => SHOPS.find((x) => x.id === K().shop && x.open) || SHOPS[0];
const rec = (sh = shop()) => sh.reg(K());   // 가게마다 별 기록 { code, math, tut }

export function initKitchen(tools) {
  A = tools;
  A.st.kitchen = { code: {}, math: {}, tut: false, min: 3, kind: 'code', ...(A.st.kitchen || {}) };
}
export const kitchenStars = () => SHOPS.filter((x) => x.open).reduce((t, sh) => { const r = rec(sh); return t + Object.values(r.code).reduce((n, s) => n + s, 0) + (r.math[1] || 0); }, 0);
export const kitchenTotal = (KLEVELS * 3 + 3) * SHOPS.filter((x) => x.open).length;

// ---------- 고르기 ----------
export function openKitchen() {
  const { $, el, bt } = A;
  A.show('kpick', '🍔 냠냠 주문 키친');
  const box = $('#kpick'); box.replaceChildren();
  const SH = shop(), R = rec(SH);
  const shops = el('div', 'kshops');
  for (const s of SHOPS) {
    const b = bt('', 'kshop' + (s.open ? ' open' : ' lock') + (s === SH ? ' on' : ''), s.open ? s.name : `${s.name} 곧 열려요`);
    b.append(el('span', 'ic', s.icon), el('b', '', s.name), el('small', '', s === SH ? '✔ 골랐어요' : s.open ? '영업 중' : '🔒 곧 열려요'));
    if (s.open) b.setAttribute('aria-pressed', String(s === SH));
    b.disabled = !s.open; b.onclick = () => { K().shop = s.id; A.save(); openKitchen(); }; shops.append(b);
  }
  const kinds = el('div', 'ktabs'); kinds.setAttribute('role', 'tablist');
  for (const [id, name] of [['code', '💻 코딩 키친'], ['math', '➕ 수학 키친']]) {
    const b = bt(name, 'ktab' + (K().kind === id ? ' on' : '')); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(K().kind === id));
    b.onclick = () => { K().kind = id; A.save(); openKitchen(); }; kinds.append(b);
  }
  const mins = el('div', 'kmins'); mins.append(el('span', '', '근무 시간'));
  for (const m of [3, 5]) {
    const b = bt(`${m}분`, 'band' + (K().min === m ? ' on' : '')); b.setAttribute('aria-pressed', String(K().min === m));
    b.onclick = () => { K().min = m; A.save(); openKitchen(); }; mins.append(b);
  }
  const hero = el('div', 'khero'), pic = el('div', 'pic'), txt = el('div', 'txt');
  pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', '접시 위 버거와 감자튀김, 음료가 있는 가게 그림');
  txt.append(el('b', '', '🍔 냠냠 주문 키친'), el('p', 'kh1', '오늘도 손님이 기다려요! 버거 가게와 카페에서 주문서를 읽고 맛있게 만들어요'));
  hero.append(pic, txt);
  box.append(hero, el('h2', 'sub', '가게를 골라요'), shops, kinds, mins);
  if (K().kind === 'code') {
    box.append(el('p', 'hint', `${SH.icon} ${SH.name} · 주문서가 코딩이 돼요 · 1단계부터 차례로 열려요 · ${K().min}분 동안 ${shiftGoal(K().min)}개를 내보내면 다음 단계가 열려요`));
    const g = el('div', 'stage-grid');
    for (let i = 0; i < KLEVELS; i++) {
      const grp = kGroup(i);
      if (i + 1 === grp.from) g.append(el('h3', 'grp', `${grp.name} (${grp.from}~${grp.to}단계)`));
      const s = R.code[i] || 0, open = i === 0 || (R.code[i - 1] || 0) > 0;
      const b = bt('', 'stage' + (open ? '' : ' lock'), open ? `${i + 1}단계` : `${i + 1}단계 잠김`);
      b.append(el('b', '', `${i + 1}`), el('span', 'st', open ? '★'.repeat(s) + '☆'.repeat(3 - s) : '🔒'));
      b.disabled = !open; b.onclick = () => startShift('code', i); g.append(b);
    }
    box.append(g, el('p', 'hint', '10~15단계(섞어서 · 내가 고치기)는 다음에 열려요'));
  } else {
    const band = A.st.band, s = R.math[1] || 0;
    box.append(el('p', 'hint', `${SH.icon} ${SH.name} · 주문서가 수학 문제가 돼요 · 1~2학년: 10 안의 덧셈·뺄셈, 거스름돈 · ${K().min}분 동안 ${shiftGoal(K().min)}개를 내보내면 ★`));
    if (band !== 1) box.append(el('p', 'hint note', '3~4 · 5~6학년 문제(곱셈·나눗셈·분수·소수·비율)는 다음에 열려요. 지금은 1~2학년 문제로 할 수 있어요'));
    const go = bt('', 'btn go big kgo', '수학 키친 시작'); go.append(`➕ 1~2학년 시작  `, el('span', 'st', '★'.repeat(s) + '☆'.repeat(3 - s)));
    go.onclick = () => startShift('math', 1); box.append(go);
  }
}

// ---------- 근무 ----------
let view;   // 3D 주방(안 되는 기기는 평면 그림)
export function startShift(mode, lv) {
  const { $, el, bt, sfx } = A;
  const SH = shop(), R = rec(SH), ING = SH.ING;
  const tut = mode === 'code' && lv === 0 && !R.tut;
  const title = `${SH.icon} ${mode === 'code' ? '코딩' : '수학'} 키친`;
  document.body.classList.toggle('kcafe', SH.id === 'cafe');
  A.show('kplay', title, '가게 고르기');
  const box = $('#kplay'); box.replaceChildren();
  const min = K().min;
  const S = { left: min * 60, score: 0, streak: 0, best: 0, served: 0, mistakes: 0, burnt: 0, lost: 0, wrong: 0, cust: [], sel: 0, plate: [], grill: [null, null, null, null], since: 99, paused: false, over: false, seq: 0, tut: tut ? 1 : 0 };

  // 위 막대
  const top = el('div', 'bar ktop');
  const pTime = el('span', 'pill'), pName = el('span', 'pill', mode === 'code' ? `💻 ${lv + 1}단계 · ${kGroup(lv).name}` : '➕ 1~2학년'), pStreak = el('span', 'pill hot'), pScore = el('span', 'pill');
  top.append(pTime, pName, pStreak, pScore);
  const queue = el('div', 'kqueue'); queue.setAttribute('aria-label', '손님 주문서');
  const mid = el('div', 'kmid');
  const grill = el('div', 'kgrill'); grill.setAttribute('aria-label', SH.machine);
  const plateBox = el('div', 'kplate'); const plateArt = el('div', 'art'); const plateNote = el('p', 'pn'); plateBox.append(plateArt, plateNote);
  const acts = el('div', 'kacts');
  const serve = bt('🛎 내보내기', 'btn go kserve'), undo = bt('↩️ 맨 위 빼기', 'btn ghost'), trash = bt('🗑 접시 비우기', 'btn ghost');
  acts.append(serve, undo, trash);
  if (view === undefined) view = make(KitchenView, A.canvas());
  if (view) { const stage = el('div', 'kstage'); stage.append(view.canvas, grill, plateBox); mid.append(stage, acts); mid.classList.add('k3'); }
  else mid.append(grill, plateBox, acts);
  const say = el('p', 'say ksay'); say.setAttribute('aria-live', 'polite');
  const btns = el('div', 'kbtns');
  box.append(top, queue, mid, say, btns);

  const ar = A.arena('kplay', view); let endT = 0;
  if (ar) {
    box.append(ar.flashEl, ar.left, ar.right, ar.sayEl, ar.live, ar.shoutEl, ar.btns); ar.goal(pName.textContent);
    view.layout = () => { ar.root.style.setProperty('--kb', `${btns.offsetHeight}px`); const W = innerWidth, H = innerHeight, q = A.rect(queue), a = A.rect(acts), b = A.rect(ar.btns), g = A.rect(btns), wide = W > H; return wide ? { l: q.right, r: W - a.left, t: b.bottom, b: H - g.top + 34 } : { l: 0, r: 0, t: q.bottom, b: H - a.top + 40 }; };
  }
  const slots = S.grill.map((_, k) => { const b = bt('', 'kslot', `${SH.machine} ${k + 1}번 칸`); b.onclick = () => takeGrill(k); grill.append(b); return b; });
  const ingBtn = {};
  for (const id of SH.BUTTONS) {
    const b = bt('', 'king', ING[id].name + (ING[id].cook ? SH.cookAria : '')); b.innerHTML = SH.pic(id, ING[id].cook ? 'raw' : 'cooked'); b.append(el('span', 'nm', ING[id].name + (ING[id].cook ? SH.cookMark : '')));
    b.onclick = () => addIng(id); btns.append(b); ingBtn[id] = b;
  }
  const tell = (t, bad = false) => { say.textContent = t; say.classList.toggle('bad', bad); };

  // 손님
  const newCustomer = () => {
    let o;
    if (S.tut === 1 && !S.seq) o = { title: SH.tutTitle, cust: '🧒', say: '', ordered: true, stack: SH.tut, lines: SH.tut.map((id, i) => ({ text: ING[id].name + (ING[id].cook ? (SH.id === 'cafe' ? ' (기계)' : ' (굽기)') : ''), from: i, to: i + 1 })) };
    else o = mode === 'code' ? SH.code(lv) : SH.math(1);
    const p = patience(o, ING) + (mode === 'math' ? 15 : 0);
    S.cust.push({ o, left: p, total: p, no: ++S.seq }); S.since = 0;
    paintQueue();
  };
  const cur = () => S.cust[S.sel];
  const paintQueue = () => {
    queue.replaceChildren();
    S.cust.forEach((c, k) => {
      const t = bt('', 'kticket' + (k === S.sel ? ' sel' : ''), `주문 ${c.no}번 ${c.o.title}${k === S.sel ? ' (만드는 중)' : ' (눌러서 고르기)'}: ${c.o.say ? c.o.say + ' / ' : ''}${c.o.lines.map((l) => l.text).join(', ')}`);
      const head = el('span', 'kh'); head.append(el('span', 'face', c.o.cust), el('b', '', `${c.no}번 · ${c.o.title}`));
      t.append(head);
      if (c.o.say) t.append(el('span', 'bubble', `“${c.o.say}”`));
      const ol = el('span', 'lines'); const ok = doneLines(c.o, k === S.sel ? S.plate : []);
      c.o.lines.forEach((l, i) => ol.append(el('span', ok[i] ? 'li ok' : 'li', `${i + 1}. ${l.text}${ok[i] ? ' ✓' : ''}`)));
      t.append(ol);
      const bar = el('span', 'pat'); const fill = el('i'); bar.append(fill); t.append(bar); c.fill = fill;
      t.onclick = () => { if (S.sel !== k) { S.sel = k; paintQueue(); } };
      queue.append(t);
    });
    if (!S.cust.length) queue.append(el('p', 'kwait', '다음 손님이 오고 있어요…'));
    paintBars();
  };
  const paintBars = () => {
    for (const c of S.cust) if (c.fill) { const f = Math.max(0, c.left / c.total); c.fill.style.width = `${f * 100}%`; c.fill.className = f < 0.25 ? 'low' : f < 0.5 ? 'mid' : ''; }
    const s = Math.max(0, Math.ceil(S.left)); pTime.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    pStreak.textContent = `연속 ${S.streak}`; pScore.textContent = `★ ${S.score.toLocaleString()}점`;
    if (ar) { ar.time(pTime.textContent, s <= 20 && !S.tut); ar.rest(`★ ${S.score.toLocaleString()}점`); }
  };
  const paintPlate = () => {
    plateArt.innerHTML = SH.plate(S.plate);
    plateNote.textContent = S.plate.length ? `${S.plate.length}${SH.layerWord}` : SH.id === 'cafe' ? '컵을 먼저 놓아요' : '접시가 비었어요';
    if (cur()) paintQueue();
  };
  const paintGrill = () => {
    S.grill.forEach((g, k) => {
      const b = slots[k];
      if (!g) { b.innerHTML = ''; b.append(A.el('span', 'empty', '빈 칸')); b.className = 'kslot'; b.setAttribute('aria-label', `${SH.machine} ${k + 1}번 칸 비었어요`); return; }
      const st = g.t >= ING[g.id].cook + BURN ? 'burnt' : g.t >= ING[g.id].cook ? 'cooked' : 'raw';
      if (b.dataset.st !== st || b.dataset.id !== g.id || !b.querySelector('svg')) {
        b.innerHTML = `${SH.slot(g.id, st)}<span class="gbar"><i></i></span><span class="gl"></span>`;
        b.dataset.st = st; b.dataset.id = g.id;
      }
      b.className = 'kslot ' + st;
      const gl = b.querySelector('.gl'); gl.textContent = SH.cookTxt[st === 'raw' ? 0 : st === 'cooked' ? 1 : 2];
      const f = st === 'raw' ? g.t / ING[g.id].cook : st === 'cooked' ? 1 - (g.t - ING[g.id].cook) / BURN : 0;
      b.querySelector('.gbar i').style.width = `${Math.max(0, Math.min(1, f)) * 100}%`;
      b.setAttribute('aria-label', `${SH.machine} ${k + 1}번 칸: ${ING[g.id].name} ${gl.textContent}`);
    });
  };

  // 하기
  const addIng = (id) => {
    if (S.over || S.paused) return;
    if (ING[id].cook) {
      const k = S.grill.indexOf(null);
      if (k < 0) { tell(`${SH.machine} 칸이 꽉 찼어요. 다 된 것을 먼저 꺼내요`, true); sfx.miss(); return; }
      S.grill[k] = { id, t: 0 }; A.tone(240, 160, 0.12, 'sawtooth'); paintGrill();
      tell(SH.id === 'cafe' ? `${jo(ING[id].name, '을를')} 기계에 넣었어요. 다 되면 눌러서 꺼내요` : `${jo(ING[id].name, '을를')} 철판에 올렸어요. 다 익으면 눌러서 건져요`);
      tutNext(); return;
    }
    if (SH.needFirst && !S.plate.length && id !== SH.needFirst) { tell(`먼저 ${jo(ING[SH.needFirst].name, '을를')} 놓아요`, true); sfx.miss(); return; }
    if (S.plate.length >= 12) { tell(SH.id === 'cafe' ? '컵이 꽉 찼어요' : '접시가 꽉 찼어요', true); return; }
    S.plate.push(id); sfx.step(); tell(''); paintPlate(); tutNext();
  };
  const takeGrill = (k) => {
    const g = S.grill[k]; if (!g || S.over || S.paused) return;
    if (g.t < ING[g.id].cook) { tell(`아직 ${SH.cookTxt[0]}이에요. 막대가 다 차면 꺼내요`); return; }
    S.grill[k] = null;
    if (g.t >= ING[g.id].cook + BURN) { S.burnt++; S.mistakes++; sfx.bump(); tell(`앗, ${jo(ING[g.id].name, '이가')} ${SH.bad} 버렸어요. 다 되면 바로 꺼내요`, true); paintGrill(); return; }
    if (SH.needFirst && !S.plate.length) { S.grill[k] = g; tell(`먼저 ${jo(ING[SH.needFirst].name, '을를')} 놓아요`, true); return; }
    if (S.plate.length >= 12) { S.grill[k] = g; tell('꽉 찼어요', true); return; }
    S.plate.push(g.id); sfx.pop(); tell(''); paintGrill(); paintPlate(); tutNext();
  };
  undo.onclick = () => { if (S.over || S.paused || !S.plate.length) return; S.plate.pop(); paintPlate(); tell('맨 위 한 층을 덜어 냈어요'); };
  trash.onclick = () => { if (S.over || S.paused || !S.plate.length) return; if (S.plate.length >= 3 && !confirm('접시에 쌓은 재료를 모두 버릴까요?')) return; S.plate = []; paintPlate(); tell('접시를 비웠어요'); };
  serve.onclick = () => {
    if (S.over || S.paused) return;
    const c = cur(); if (!c) { tell('아직 손님이 없어요'); return; }
    const res = judge(c.o, S.plate, ING);
    if (!res.ok) { S.wrong++; S.mistakes++; S.streak = 0; sfx.miss(); if (ar) ar.flash('#E0412F'); tell(res.msg, true); paintBars(); return; }
    const pts = orderScore(c.left, S.streak + 1);
    S.streak++; S.best = Math.max(S.best, S.streak); S.served++; S.score += pts;
    S.cust.splice(S.sel, 1); S.sel = 0; S.plate = [];
    sfx.win(); tell(`${c.o.cust} 감사합니다! +${pts}점`); if (ar) { ar.flash('#5BC46C'); ar.say(S.streak > 1 ? `${S.streak}번 연속! +${pts}점` : `맛있게 드세요! +${pts}점`, '#5BC46C'); }
    paintPlate(); paintQueue();
    if (S.tut) { S.tut = 0; R.tut = true; A.save(); hand(null); tell('잘했어요! 이제 손님이 계속 와요. 시간 안에 많이 만들어요 ⏱'); }
    if (c.o.money) askMoney(c.o.money);
  };

  // 거스름돈(수학 키친)
  const askMoney = (m) => {
    S.paused = true;
    const ov = el('div', 'done kmoney'); const p = el('div', 'panel');
    p.append(el('h2', '', '💰 거스름돈'), el('p', 'mq', `${SH.word}는 ${m.price.toLocaleString()}원이에요. 손님이 ${m.paid.toLocaleString()}원을 냈어요. 거스름돈은 얼마일까요?`));
    const hint = el('p', 'mh'); const row = el('div', 'row');
    for (const v of m.opts) {
      const b = bt(`${v.toLocaleString()}원`, 'btn ghost big-ish');
      b.onclick = () => {
        if (v === m.ans) { S.score += 50; sfx.key(); ov.remove(); S.paused = false; tell(`거스름돈 ${v.toLocaleString()}원, 맞아요! +50점`); paintBars(); }
        else { sfx.miss(); b.disabled = true; hint.textContent = `💡 ${m.paid.toLocaleString()} − ${m.price.toLocaleString()} = ? 천 원짜리로 세어 봐요: ${'💵'.repeat(m.paid / 1000)} 에서 ${m.price / 1000}장을 빼요`; }
      };
      row.append(b);
    }
    p.append(row, hint); ov.append(p); (ar ? box : document.body).append(ov); row.querySelector('button').focus();
    S.closeMoney = () => ov.remove();
  };

  // 처음 하는 아이: 손가락으로 하나씩
  const hand = (target, text) => {
    box.querySelectorAll('.point').forEach((x) => x.classList.remove('point'));
    if (target) { target.classList.add('point'); tell(`👉 ${text}`); }
  };
  const tutNext = () => {
    if (!S.tut) return;
    const p = S.plate, g = S.grill.find(Boolean), want = SH.tut, [a, c, z] = want.map((id) => ING[id].name);
    const cafe = SH.id === 'cafe';
    if (p.some((id, i) => id !== want[i])) hand(undo, '주문서와 달라요. ↩️ 맨 위 빼기로 덜어 내요');
    else if (!p.length) hand(ingBtn[want[0]], `주문서 1번부터! ${jo(a, '을를')} 눌러요`);
    else if (p.length === 1 && !g) hand(ingBtn[want[1]], cafe ? `${c}은 기계로 만드는 재료예요. 눌러서 기계에 넣어요` : `${c}는 굽는 재료예요. 눌러서 철판에 올려요`);
    else if (p.length === 1 && g) hand(slots[S.grill.indexOf(g)], cafe ? '막대가 다 차면 「꺼내기!」 — 기계 칸을 눌러 컵에 담아요' : '막대가 다 차면 「건지기!」 — 철판을 눌러 접시에 올려요');
    else if (p.length === 2) hand(ingBtn[want[2]], `마지막은 ${z}!`);
    else hand(serve, '주문서대로 다 쌓았어요. 🛎 내보내기를 눌러요');
  };

  // 시간
  let last = performance.now();
  const iv = setInterval(() => {
    const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now;
    if (S.over || S.paused) return;
    for (const g of S.grill) if (g) g.t += dt * 1000;
    paintGrill();
    if (S.tut) { if (S.tut && !S.cust.length) newCustomer(); tutNext(); return; }   // 처음 배울 때는 시간이 멈춰요
    S.left -= dt; S.since += dt;
    for (let k = S.cust.length - 1; k >= 0; k--) {
      const c = S.cust[k]; c.left -= dt;
      if (c.left <= 0) { S.cust.splice(k, 1); S.lost++; S.mistakes++; S.streak = 0; if (S.sel >= S.cust.length) S.sel = 0; else if (k < S.sel) S.sel--; sfx.miss(); tell(`${c.o.cust} 손님이 기다리다 돌아갔어요`, true); paintQueue(); }
    }
    if (S.cust.length < maxCustomers(S.served, mode, lv) && (S.since > 2.5 || !S.cust.length) && S.left > 8) newCustomer();
    paintBars();
    if (S.left <= 0) finish();
  }, 100);
  A.setStop(() => { clearInterval(iv); clearTimeout(endT); view?.stop(); S.over = true; S.closeMoney?.(); });

  const finish = () => {
    S.over = true; clearInterval(iv); S.closeMoney?.();
    const stars = shiftStars(S.served, min, S.mistakes);
    if (mode === 'code') R.code[lv] = Math.max(R.code[lv] || 0, stars); else R.math[1] = Math.max(R.math[1] || 0, stars);
    A.save();
    const last = mode === 'code' && lv + 1 >= KLEVELS;
    const text = `${SH.word} ${S.served}${SH.unit}을 만들었어요! · 점수 ${S.score.toLocaleString()} · 가장 긴 연속 ${S.best} · ${SH.id === 'cafe' ? '식어서 버린 것' : '태운 음식'} ${S.burnt} · 다시 만든 주문 ${S.wrong} · 놓친 손님 ${S.lost}`;
    const fin = () => A.done({
      title: stars ? `${SH.icon} 근무 끝! 수고했어요` : `조금만 더! ${shiftGoal(min)}개를 내보내면 ★`,
      stars, text,
      next: mode === 'code' && stars && !last ? '다음 단계 ▶' : `${SH.icon} 가게 고르기`,
      onNext: mode === 'code' && stars && !last ? () => startShift('code', lv + 1) : openKitchen,
      onAgain: () => startShift(mode, lv),
    });
    if (ar) endT = A.finale(ar, view, stars ? '수고했어요!' : '근무 끝!', fin); else fin();
  };

  paintPlate(); paintGrill(); paintQueue();
  if (view) { view.build(SH.id, S, { slots, note: plateNote }); view.start(); }
  if (tut) { newCustomer(); tutNext(); } else { tell(mode === 'code' && lv + 1 === kGroup(lv).from ? `💡 ${SH.id === 'cafe' ? kGroup(lv).hint.replace('아래 빵부터 쌓아요', SH.hint).replace('쌓으라는', '담으라는') : kGroup(lv).hint}` : '손님이 와요! 주문서를 읽고 만들어요'); newCustomer(); }
  window.__kitchen = S; window.__kview = view;   // 시험용
}
