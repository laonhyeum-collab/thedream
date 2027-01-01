// 가게 게임의 진행(김밥집 여섯 게임, 과일 가게는 play-fruit.js): 손님이 와요 → 조리대에서 맞춰요 → 틀리면 어디가 다른지 보여 주고 다시 → 손님이 기뻐해요
import { order, check, talk, tip, clockText } from './shop.js';
const STAR = [3, 2, 1], KIMBAP = { order, check, talk, tip, yum: ['최고예요!', '맛있겠다!', '고마워요!'], best: '소문난 김밥집이에요!' };
/** shop: 가게마다 다른 주문·확인·말·놀이(tasks). 없으면 김밥집 */
export function runShop(G, shop = KIMBAP) {
  const { order, check, talk, tip } = shop;
  const { view, ar, h } = G, kind = G.now.box.game, total = G.players > 1 ? 8 : 6, stars = [0, 0]; let served = 0, miss = 0, first = 0, o = null, busy = true, act = null;
  view.start(kind, total); ar.goal(`${G.now.box.title} · ${G.now.box.play[G.level]}`);
  const who = () => (G.players > 1 ? served % 2 : 0), T = (t, cls = 't') => h('p', cls, t), html = (t, cls) => { const p = h('p', cls); p.innerHTML = t; return p; };
  const score = () => { G.rows(stars.map((s) => `별 ${s}개`), who()); ar.time(''); ar.rest(`손님 ${Math.min(total, served + 1)} / ${total}`); }; score();
  function next() {
    if (served >= total) return end(); miss = 0; busy = true; o = G.o = order(kind, G.level, Math.random, o); score(); view[kind](o); act = null; G.drag = G.key = null; G.put(...head(), T('손님이 와요')); G.later(500, () => { view.mood(0, 'talk', 2.5); busy = false; TASK[kind](); });
  }
  const head = () => (G.players > 1 ? [G.who(who()), html(talk(kind, o), 't order')] : [html(talk(kind, o), 't order')]);
  let note = null;
  /** 판: 손님 말 · 조작 · 힌트와 확인 */
  function panel(parts, okText, ok) { note = h('div', 'why'); const row = h('div', 'row'), b = G.btn('go', okText, () => { if (!busy) ok(); }); row.append(G.btn('btn', '힌트', () => { note.className = 'why'; note.innerHTML = tip(kind, o); }), b); G.put(...head(), ...parts, note, row); act = { ok: () => !b.disabled && b.click(), b }; return b; }
  /** ＋ － 로 수 고르기 */
  function step(name, get, set, lo, hi, unit) { const box = h('div', 'ctrl one'), num = h('div', 'num'), s = h('span', '', `${get()}${unit}`), mv = (d) => { if (busy) return; const v = Math.max(lo, Math.min(hi, get() + d)); if (v !== get()) { set(v); s.textContent = `${v}${unit}`; G.sfx.flip(); } }, a = G.btn('', '−', () => mv(-1)), b = G.btn('', '+', () => mv(1)); a.setAttribute('aria-label', `${name} 줄이기`); b.setAttribute('aria-label', `${name} 늘리기`); s.setAttribute('aria-live', 'polite'); num.append(a, s, b); box.append(h('span', 'nm', name), num); box.mv = mv; return box; }
  function good(res) { served++; const s = STAR[Math.min(2, miss)], i = (served - 1) % G.players; stars[i] += s; if (!miss) first++; G.sfx.ding(); view.mood(0, 'cheer', 2.4); view.sparkle(); view.lamp(served - 1); ar.flash('#FFD23D'); ar.shout(shop.yum[Math.min(2, miss)]); G.put(T(res.say, 't big2'), T(`별 ${'★'.repeat(s)}${'☆'.repeat(3 - s)}`)); score(); G.later(2300, () => { view.leave(); G.later(450, next); }); }
  function bad(res, back) { miss++; G.sfx.miss(); view.mood(0, 'look', 1.6); busy = false; back?.(); if (note) { note.className = 'why no'; note.textContent = res.say; if (miss > 1) note.append(html(tip(kind, o), 'tip')); } }
  const locked = (f) => { busy = true; if (act?.b) act.b.disabled = true; f(); }, open = () => { if (act?.b) act.b.disabled = false; };

  const TASK = {
    market() { let on = []; const sum = h('p', 'big'), show = () => { sum.textContent = `${on[0] === undefined ? '□' : o.items[on[0]]} + ${on[1] === undefined ? '□' : o.items[on[1]]}`; b.disabled = on.length < 2; view.chosen(o, on); }, b = panel([sum], '담기', () => { const r = check('market', o, on.map((i) => o.items[i])); if (r.ok) { busy = true; good(r); } else bad(r, () => { on = []; show(); }); }); G.tap = (i) => { if (busy || i === undefined || i >= 6) return; on = on.includes(i) ? on.filter((x) => x !== i) : on.length > 1 ? [on[1], i] : [...on, i]; G.sfx.flip(); show(); }; show(); },
    cut() { let P = []; const b = panel([T(o.need > 1 ? '남은 꼭짓점 두 곳을 눌러요' : '남은 꼭짓점 한 곳을 눌러요', 'sub')], '자르기', () => { const r = check('cut', o, P); view.outline(o, P, r.R, r.k); if (r.ok) { busy = true; view.cutOut(o, r.R, G.safe(() => good(r))); } else bad(r); }); b.disabled = true; G.tap = (p) => { if (busy || !p) return; const same = (q) => q[0] === p[0] && q[1] === p[1]; if (o.given.some(same)) return; P = P.some(same) ? P.filter((q) => !same(q)) : [...P.slice(-(o.need - 1) || P.length), p]; if (o.need === 1) P = P.slice(-1); G.sfx.flip(); view.outline(o, P); b.disabled = P.length < o.need; }; },
    share() { let v = 1; const each = o.ask === 'each', s = step(each ? '한 줄에' : '김밥', () => v, (x) => { v = x; }, 1, 9, each ? '개씩' : '줄'); act = null; panel([s], '나눠 담기', () => locked(() => { const r = check('share', o, v); view.deal(o, r, G.safe(() => { if (r.ok) return good(r); bad(r); busy = true; G.later(1300, () => { view.undo(o); G.later(400, () => { busy = false; open(); }); }); })); })); G.key = s.mv; },
    box() { let i = -1, n = 1; const eq = h('p', 'big'), show = () => { eq.textContent = `${i < 0 ? '□' : o.sizes[i]} × ${n}`; b.disabled = i < 0; }, s = step('상자', () => n, (x) => { n = x; show(); }, 1, 9, '개'), b = panel([eq, s], '모두 담기', () => locked(() => { const r = check('box', o, [o.sizes[i], n]); view.pile(o.sizes[i], n, G.safe((sum) => { eq.textContent = `${sum}줄`; G.sfx.flip(); }), G.safe(() => { if (r.ok) return good(r); bad(r); busy = true; G.later(1300, () => { view.unpile(); busy = false; open(); show(); }); })); })); G.tap = (k) => { if (busy || k === undefined || k > 2) return; i = k; view.chooseBox(k); G.sfx.flip(); show(); }; G.key = s.mv; show(); },
    clock() { let v = o.from; const big = h('p', 'big', clockText(v)), set = (x) => { v = ((x % 720) + 720) % 720; big.textContent = clockText(v); view.setHands(view.hands, v); }, row = h('div', 'row'), mv = (d) => { if (!busy) { set(v + d * 5); G.sfx.flip(); } }; row.append(G.btn('btn', '5분 뒤로', () => mv(-1)), G.btn('btn', '5분 앞으로', () => mv(1))); panel([big, row], o.back ? '이때 출발!' : '이때 도착!', () => { const r = check('clock', o, v); if (r.ok) { locked(() => view.ride(o.back ? o.ans : o.from, o.back ? o.from : o.ans, G.safe(() => good(r)))); } else bad(r); }); G.key = mv; let last = null;
      G.drag = (e, start) => { if (busy) return; const q = view.dialAt(e.clientX, e.clientY); if (start && q.far < 12) return; const m = Math.round(q.m / 5) * 5; if (start) last = v % 60; let d = m - (v % 60); if (d > 30) d -= 60; if (d < -30) d += 60; if (d) set(v + d); last = m; }; },
    slice() { let n = o.dec ? 10 : 2, on = []; const say = h('p', 'big'), show = (f) => { view.slices(n, on, f); say.textContent = `${n}조각 가운데 ${on.length}조각`; b.disabled = !on.length; }, s = step('똑같이 썰기', () => n, (x) => { n = x; on = []; show(true); }, 2, 10, '조각'), b = panel([s, say, T('접시에 담을 조각을 눌러요', 'sub')], '드리기', () => { const r = check('slice', o, [n, on.length]); if (r.ok) { busy = true; good(r); } else bad(r); }); G.tap = (k) => { if (busy || k === undefined || k >= n) return; on = on.includes(k) ? on.filter((x) => x !== k) : [...on, k]; G.sfx.flip(); show(); }; G.key = s.mv; show(true); },
  };
  if (shop.tasks) Object.assign(TASK, shop.tasks({ G, view, h, panel, good, bad, locked, open, get o() { return o; }, get busy() { return busy; }, hold() { busy = true; }, free() { busy = false; } }));
  /* 누르기와 끌기, 글쇠 */
  let down = false; const hitAt = (e) => (kind === 'cut' ? view.gridAt(o, e.clientX, e.clientY) : view.pick(e.clientX, e.clientY)?.k);
  G.on(G.canvas, 'pointerdown', (e) => { if (!o || busy) return; if (G.drag) { down = true; try { G.canvas.setPointerCapture(e.pointerId); } catch { /* 시험 */ } G.drag?.(e, true); } else { const k = hitAt(e); if (k !== undefined && k !== null) G.tap?.(k); } });
  G.on(G.canvas, 'pointermove', (e) => { if (down) G.drag?.(e, false); }); for (const ev of ['pointerup', 'pointercancel']) G.on(G.canvas, ev, () => { down = false; });
  G.on(window, 'keydown', (e) => { if (busy || !o || e.ctrlKey || e.metaKey) return; const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d && G.key) { e.preventDefault(); G.key(d); } else if (/^[0-9]$/.test(e.key) && kind !== 'cut') G.tap?.((Number(e.key) + 9) % 10); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') act?.ok(); });
  function end() {
    const [a, b] = stars, two = G.players > 1, win = !two || a === b ? -1 : a > b ? 0 : 1, max = total * 3;
    G.finish({ shout: two ? (win < 0 ? '비겼어요!' : `${G.names[win]} 승리!`) : '장사 끝!', winner: win, title: two ? (win < 0 ? '별이 똑같아요!' : `${G.names[win]} 승리!`) : a >= max - 2 ? shop.best : '오늘 장사도 잘했어요!', line: `손님 ${total}명 가운데 ${first}명은 한 번에 맞혔어요.`, rows: stars.slice(0, G.players).map((s, i) => [G.names[i], `별 ${s}개`, i === win]) });
  }
  G.begin = next;
}
