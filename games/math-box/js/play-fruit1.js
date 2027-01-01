// 초1 과일 가게의 진행: 10개씩 상자 · 배달 수레 · 과일 꼬치 · 가게 문 열기. 손님과 점수는 play-shop.js
import * as T from './tens.js';
import * as K from './skewer.js';
import * as P from './opening.js';
import { runShop } from './play-shop.js';
const YUM = { yum: ['최고예요!', '잘했어요!', '고마워요!'], best: '소문난 과일 가게예요!' };
/** 판에 있는 답 카드 셋. 켜기 전에는 누를 수 없어요 */
function cards(C, list, show, pick) { const { G, h } = C, box = h('div', 'opts'), me = { box, v: null, on: false, draw() { btn.forEach((b, i) => { b.disabled = !me.on; b.setAttribute('aria-pressed', String(list[i] === me.v)); }); }, pick(i) { if (C.busy || !me.on || !(i >= 0 && i < list.length)) return; me.v = list[i]; G.sfx.flip(); me.draw(); pick(me.v); } }, btn = list.map((n, i) => { const b = G.btn('', show ? show(n) : String(n), () => me.pick(i)); box.append(b); return b; }); me.draw(); return me; }
const say = (el, t, soft) => { el.textContent = t; el.classList.toggle('none', !!soft); };

const PACK = { ...YUM, order: T.packOrder, check: T.packCheck, talk: T.packTalk, tip: T.packTip, tasks: (C) => ({
  pack() {
    const { G, view, h } = C, o = C.o, p = h('p', 'big count'), flip = () => G.sfx.flip();
    if (o.mode === 'make') {
      const show = () => { const n = view.sum; say(p, n ? T.say(n) : '상자와 낱개를 눌러서 담아요', !n); b.disabled = !n; }, b = C.panel([p], '드리기', () => C.locked(() => { const r = T.packCheck('', o, view.sum); if (r.ok) return view.count(flip, G.safe(() => C.good(r))); C.bad(r); C.open(); }));
      G.tap = (k) => {
        if (C.busy) return; if (k > 1) { const g = view.byK(k); if (g && view.drop(g)) { flip(); show(); } return; } if (!(k >= 0)) return;
        if (!k && view.boxes.length >= T.MAXBOX) return G.ar.say('상자는 5개까지 놓을 수 있어요'); if (k && view.ones.length >= 9 && view.boxes.length >= T.MAXBOX) return G.ar.say('탁자가 꽉 찼어요');
        view.more(k, o.f); flip(); show(); if (view.ones.length === 10) { C.hold(); G.ar.say('낱개 10개가 모여 한 상자!'); G.later(450, () => view.bundle(G.safe(() => { C.free(); show(); }))); }
      }; show(); return;
    }
    const step = o.mode === 'bundle', c = cards(C, o.cards, null, (v) => { view.choose?.(o, v); show(); }), ready = () => !step || view.ones.length < 10; let b = null;
    const show = () => { c.on = ready(); c.draw(); say(p, !step ? '알맞은 수를 골라요' : ready() ? `10개씩 ${view.boxes.length}상자! 모두 몇 개일까요?` : '빈 상자를 누르면 10개가 들어가요', true); b.disabled = c.v === null || !ready(); };
    b = C.panel([p, c.box], '이거예요!', () => C.locked(() => { const r = T.packCheck('', o, c.v); if (r.ok) return view.solve(o, flip, G.safe(() => C.good(r))); C.bad(r); c.v = null; view.choose(o, null); show(); }));
    G.tap = (k) => { if (C.busy) return; if (!step) return c.pick(o.mode === 'most' ? k : -1); if (k !== 0) return; if (ready()) return G.ar.say('10개가 안 되면 낱개로 두어요'); C.hold(); flip(); view.bundle(G.safe(() => { C.free(); show(); })); }; show();
  } }) };

const CART = { ...YUM, order: T.cartOrder, check: T.cartCheck, talk: T.cartTalk, tip: T.cartTip, tasks: (C) => ({
  delivery() {
    const { G, view, h } = C, o = C.o, p = h('p', 'big count'), eq = h('p', 'big'), flip = () => G.sfx.flip(), goal = o.mode === 'goal', take = o.mode === 'take', c = goal ? null : cards(C, o.cards, null, () => show()); let b = null;
    const mine = () => [...view.boxes, ...view.ones].filter((g) => g.userData.mine).reduce((a, g) => a + g.userData.v, 0), done = () => (take ? view.off : mine()), ready = () => goal || done() === o.b;
    const show = () => { const n = done(); if (goal) { say(p, n ? `모두 ${T.say(view.sum)}` : '상자와 낱개를 눌러서 실어요', !n); b.disabled = !n; return; } c.on = ready(); if (!c.on) c.v = null; c.draw(); eq.textContent = T.line(o, c.v); say(p, ready() ? '모두 몇 개일까요?'.replace('모두', take ? '남은 것은' : '모두') : !n ? (take ? '수레의 상자와 낱개를 눌러서 내려요' : '상자와 낱개를 눌러서 실어요') : n < o.b ? `${n}개 ${take ? '내렸어요' : '실었어요'}. 조금 더!` : `${n}개 ${take ? '내렸어요' : '실었어요'}. 너무 많아요`, true); b.disabled = c.v === null; };
    b = C.panel(goal ? [p] : [eq, p, c.box], goal ? '출발!' : '이거예요!', () => C.locked(() => { const r = T.cartCheck('', o, goal ? view.sum : c.v); if (r.ok) return view.count(flip, G.safe(() => C.good(r))); C.bad(r); if (!goal) c.v = null; C.open(); show(); }));
    G.tap = (k) => {
      if (C.busy || !(k >= 0)) return; if (k > 1) { const g = view.byK(k); if (!g) return; if (take) { if (!view.unload(g)) return G.ar.say('너무 많이 내렸어요'); } else if (!g.userData.mine) return G.ar.say('처음부터 실려 있던 과일이에요'); else view.drop(g); flip(); return show(); }
      if (take) return; if (!k && view.boxes.length >= 8) return G.ar.say('수레가 꽉 찼어요'); if (k && view.ones.length >= 9) return G.ar.say('낱개는 9개까지 실을 수 있어요'); view.more(k, o.f); flip(); show();
    }; show();
  } }) };

const SKEWER = { ...YUM, order: K.order, check: K.check, talk: K.talk, tip: K.tip, tasks: (C) => ({
  skewer() {
    const { G, view, h } = C, o = C.o, p = h('p', 'big count'), eq = h('p', 'big'), flip = () => G.sfx.flip(); let b = null;
    if (o.mode === 'fill') {
      const show = () => { const n = view.stuck.length - o.a; eq.textContent = K.line(o, n || null); say(p, n ? `꼬치에 ${view.stuck.length}개` : '접시의 과일을 눌러서 꽂아요', !n); b.disabled = !n; };
      b = C.panel([eq, p], '완성!', () => C.locked(() => { const r = K.check('', o, view.stuck.length); if (!r.ok) { C.bad(r); return C.open(); } view.full(); view.count(o, flip, G.safe(() => C.good(r))); }));
      G.tap = (k) => { if (C.busy || !(k >= 0)) return; const f = view.items.find((g) => g.userData.k === k); if (!f || k >= 100) return; if (view.stuck.includes(f)) view.back(f); else if (!view.thread(f)) return G.ar.say('꼬치가 가득 찼어요'); flip(); show(); }; show(); return;
    }
    let sel = [], gone = 0, fed = false; const c = cards(C, o.cards, null, () => show()), ready = () => (o.mode === 'minus' ? gone === o.b : o.mode === 'plus' ? view.stuck.length === 10 : fed);
    const ask = { three: () => '더해서 10이 되는 두 접시를 눌러요', plus: () => `접시의 과일을 꽂아서 10을 만들어요`, minus: () => (gone ? `${gone}개 먹었어요. ${o.b - gone}개 더!` : '꼬치의 과일을 눌러서 먹여 줘요') }[o.mode];
    const show = () => { c.on = ready(); c.draw(); eq.textContent = K.line(o, c.v); say(p, ready() ? (o.mode === 'minus' ? '꼬치와 접시에 남은 것은 모두 몇 개일까요?' : '10개 꼬치와 남은 것, 모두 몇 개일까요?') : ask(), true); b.disabled = c.v === null; };
    b = C.panel([eq, p, c.box], '이거예요!', () => C.locked(() => { const r = K.check('', o, c.v); if (r.ok) return view.count(o, flip, G.safe(() => C.good(r))); C.bad(r); c.v = null; show(); }));
    G.tap = (k) => {
      if (C.busy || !(k >= 0) || ready()) return;
      if (o.mode === 'minus') { if (k > 9) return G.ar.say('10개 꼬치에서 먼저 먹어요'); view.eat(); gone++; flip(); return show(); }
      if (o.mode === 'plus') { if (k > 9) return; const f = view.items.find((g) => g.userData.k === k); if (!f || view.stuck.includes(f) || !view.thread(f)) return; flip(); if (ready()) { view.full(); G.ar.say('10이 됐어요!'); } return show(); }
      if (k > 2) return; sel = sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k]; flip(); view.lift(sel); if (sel.length < 2) return; C.hold(); const s = o.nums[sel[0]] + o.nums[sel[1]], a = sel; sel = [];
      if (s === 10) view.join(a, G.safe(() => { fed = true; C.free(); G.ar.say(`${o.nums[a[0]]} + ${o.nums[a[1]]} = 10!`); show(); })); else { G.ar.say(`모으면 ${s}개예요. 10이 되는 짝을 찾아요`); G.sfx.miss(); G.later(900, () => { view.lift([]); C.free(); }); }
    }; show();
  } }) };

const OPENING = { ...YUM, order: P.order, check: P.check, talk: P.talk, tip: P.tip, tasks: (C) => ({
  opening() {
    const { G, view, h } = C, o = C.o, read = o.mode === 'read', big = h('p', read ? 'big count' : 'big'), flip = () => G.sfx.flip(), win = (r) => view.open(flip, G.safe(() => C.good(r))); G.drag = G.key = null; G.tap = null;
    if (read) { let b = null; const c = cards(C, o.cards, P.text, () => show()), show = () => { b.disabled = c.v === null; }; say(big, '긴바늘과 짧은바늘을 모두 봐요', true); b = C.panel([big, c.box], '이거예요!', () => C.locked(() => { const r = P.check('', o, c.v); if (r.ok) return win(r); C.bad(r); c.v = null; c.draw(); show(); })); c.on = true; c.draw(); show(); return; }
    let v = o.from; const row = h('div', 'row four'), set = (x, slow) => { x = P.wrap(x); if (x === v) return; if (slow) view.turn(v, x); else { view.turnId = (view.turnId || 0) + 1; view.setHands(view.hands, x); } v = x; big.textContent = P.text(v); flip(); }, mv = (d) => { if (!C.busy) set(v + d, true); };
    for (const [t, d] of [['1시간 뒤로', -60], ['30분 뒤로', -30], ['30분 앞으로', 30], ['1시간 앞으로', 60]]) row.append(G.btn('btn', t, () => mv(d))); big.textContent = P.text(v);
    C.panel([big, row, h('p', 'sub', '시계 바늘을 손가락으로 돌려도 돼요')], '문 열기!', () => C.locked(() => { const r = P.check('', o, v); if (r.ok) return win(r); C.bad(r); C.open(); })); G.key = (d) => mv(d * 30);
    G.drag = (e, start) => { if (C.busy) return; const q = view.dialAt(e.clientX, e.clientY); if (q.far < 12 || (start && q.far > view.dialSize() * 1.25)) { if (start) G.hold = false; return; } if (start) G.hold = true; if (G.hold) set(Math.round((q.m * 12) / 30) * 30); };
  } }) };
export const runPack = (G) => runShop(G, PACK), runCart = (G) => runShop(G, CART), runSkewer = (G) => runShop(G, SKEWER), runOpening = (G) => runShop(G, OPENING);
