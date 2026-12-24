// 네모 땅 채우기 진행: 주사위 → 곱셈 고르기 → 몇 포기인지 구하기 → 땅 놓기
import { newLand, rollLand, fits, spots, canPut, put, skip, robotLand } from './land.js';
import { hint, solution } from './quiz.js';
import { makePad, edit, keyOf } from './pad.js';
export function runLand(G) {
  const { view, ar, h } = G, g = (G.g = newLand(G.set, G.players, G.upright)), area = g.w * g.h; let held = null, ask = null, off = [0, 0], drag = false;
  view.open(g, G.bots); ar.goal(G.now.box.play[G.level]); ar.time(''); const score = () => { G.rows(g.score.map((s) => `${s}포기`), g.turn); ar.rest(`빈 땅 ${area - g.score.reduce((a, b) => a + b, 0)}칸`); }; score();
  const T = (t, cls = 't') => h('p', cls, t);
  function turn() {
    if (g.over) return end(); score(); held = ask = null; view.who.forEach((w, i) => { w.active = i === g.turn; });
    if (G.isBot(g.turn)) { G.put(G.who(1), T('로봇이 주사위를 굴려요')); G.later(700, robot); return; }
    G.put(G.players > 1 ? G.who(g.turn) : T(g.rests ? `쉰 횟수 ${g.rests} / 3` : '내 텃밭을 가득 채워요'), G.btn('go', '주사위 굴리기', roll));
  }
  function roll() { const d = rollLand(g); G.d = d; G.put(T('데구루루…')); G.sfx.flip(); view.roll([d.dan, ...d.opts], G.safe(() => choose(d))); }
  function choose(d) {
    const can = d.opts.map((b) => fits(g, d.dan, b));
    if (!can.some(Boolean)) { G.put(T(`${d.dan} × ${d.opts[0]}, ${d.dan} × ${d.opts[1]}`, 'big'), T('둘 다 놓을 자리가 없어요. 이번에는 쉬어요.'), G.btn('go', '쉬기', () => { view.hideDice(); skip(g); turn(); })); return; }
    const box = h('div', 'opts'); d.opts.forEach((b, i) => { const e = G.btn('', `${d.dan} × ${b}`, () => { view.hideDice(); question(d.dan, b); }); e.disabled = !can[i]; e.append(h('small', '', can[i] ? `${d.dan}칸씩 ${b}줄` : '놓을 자리가 없어요')); box.append(e); });
    G.put(T('어떤 땅을 받을까요?'), box);
  }
  function question(a, b) {
    const p = { chk: { t: 'num', expr: `${a}*${b}`, val: String(a * b) } }, big = h('p', 'big', `${a} × ${b} = `), o = h('output'), why = h('div', 'why'), pad = h('div', 'pad'); let v = '', miss = 0; big.append(o); o.textContent = '\u00a0';
    const press = (k) => { v = edit(v, k, { max: 3 }); o.textContent = v || '\u00a0'; }, more = () => { why.innerHTML = `<span>${hint(p).text}</span>${miss > 1 ? solution(p) : hint(p).html}`; };
    const ok = () => { if (!v) return; if (Number(v) === a * b) { ask = null; G.sfx.ding(); ar.say(miss ? '맞았어요!' : '한 번에 맞았어요!'); place(a, b); } else { miss++; v = ''; o.textContent = '\u00a0'; G.sfx.miss(); more(); } };
    makePad(pad, press); ask = { press, ok }; const row = h('div', 'row'); row.append(G.btn('btn', '힌트 보기', more), G.btn('go', '확인', ok)); G.put(T('모두 몇 포기를 심을까요?'), big, why, pad, row);
  }
  const fix = (q) => { q.x = Math.max(0, Math.min(g.w - q.w, q.x)); q.y = Math.max(0, Math.min(g.h - q.h, q.y)); return q; };
  let okBtn, turnBtn;
  function draw() { const ok = canPut(g, held.x, held.y, held.w, held.h); view.hold(held, ok); if (okBtn) okBtn.disabled = !ok; }
  function place(a, b) {
    const S = spots(g, a, b), mid = ([x, y, w, k]) => Math.hypot(x + w / 2 - g.w / 2, y + k / 2 - g.h / 2), [x, y, w, k] = S.sort((p, q) => mid(p) - mid(q) || (q[2] === a) - (p[2] === a))[0]; held = { x, y, w, h: k, who: g.turn, dan: a };
    okBtn = G.btn('go', '여기에 심기', drop); turnBtn = G.btn('btn', '돌리기', spin); const row = h('div', 'row'); row.append(turnBtn, okBtn); G.put(T(`${a} × ${b} = ${a * b}포기! 땅을 끌어서 놓아요`), row); draw();
  }
  function spin() { if (!held) return; const cx = held.x + held.w / 2, cy = held.y + held.h / 2; [held.w, held.h] = [held.h, held.w]; if (held.w > g.w || held.h > g.h) { [held.w, held.h] = [held.h, held.w]; ar.say('이쪽으로는 돌릴 수 없어요'); return; } held.x = Math.round(cx - held.w / 2); held.y = Math.round(cy - held.h / 2); fix(held); draw(); }
  function drop() { if (!held || !canPut(g, held.x, held.y, held.w, held.h)) return; sow(held); }
  function sow(q) { const who = g.turn, l = put(g, q.x, q.y, q.w, q.h), d = q.dan; held = null; G.put(T(`${G.names[who]}: ${d} × ${(l.w * l.h) / d} = ${l.w * l.h}`, 'big')); view.plant(l, d, G.safe(() => { G.mood(who, 'cheer', 1.6); G.sfx.ding(); score(); G.later(900, turn); })); }
  function robot() {
    const d = rollLand(g); G.sfx.flip(); view.roll([d.dan, ...d.opts], G.safe(() => { const m = robotLand(g, d, G.level); G.later(500, () => { view.hideDice(); if (!m) { G.put(G.who(1), T('놓을 자리가 없어서 로봇이 쉬어요')); skip(g); G.later(1500, turn); return; }
      const [x, y, w, k] = m.spot, q = { x, y, w, h: k, who: 1, dan: d.dan }; G.put(G.who(1), T(`${d.dan} × ${m.b} = ${d.dan * m.b}`, 'big')); view.hold(q, true); G.later(1200, () => sow(q)); }); }));
  }
  /* 끌기: 땅을 잡으면 잡은 자리 그대로, 다른 곳을 누르면 그리로 */
  const move = (e) => { const c = held && view.cell(e.clientX, e.clientY); if (!c) return; held.x = Math.round(c[0] - off[0]); held.y = Math.round(c[1] - off[1]); fix(held); draw(); };
  G.on(G.canvas, 'pointerdown', (e) => { const c = held && view.cell(e.clientX, e.clientY); if (!c) return; const inside = c[0] >= held.x && c[0] <= held.x + held.w && c[1] >= held.y && c[1] <= held.y + held.h; off = inside ? [c[0] - held.x, c[1] - held.y] : [held.w / 2, held.h / 2]; drag = true; try { G.canvas.setPointerCapture(e.pointerId); } catch { /* 시험 */ } move(e); });
  G.on(G.canvas, 'pointermove', (e) => { if (drag) move(e); }); for (const ev of ['pointerup', 'pointercancel']) G.on(G.canvas, ev, () => { drag = false; });
  G.on(window, 'keydown', (e) => { if (ask) { const k = keyOf(e); if (k === '확인' && e.target.tagName === 'BUTTON') return; if (k) { e.preventDefault(); if (k === '확인') ask.ok(); else if (k !== ',' && k !== '−') ask.press(k); } } else if (held) { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); held.x += m[0]; held.y += m[1]; fix(held); draw(); } else if (e.key === 'r' || e.key === 'ㄱ') spin(); } });
  function end() {
    const [a, b = 0] = g.score, win = G.players < 2 || a === b ? -1 : a > b ? 0 : 1, p = Math.round(((a + b) / area) * 100);
    G.finish({ shout: G.players < 2 ? `${a}포기!` : win < 0 ? '비겼어요!' : win ? `${G.names[1]} 승리!` : G.isBot(1) ? '이겼어요!' : `${G.names[0]} 승리!`, winner: win, title: G.players < 2 ? `${a}포기를 심었어요!` : win < 0 ? '똑같이 심었어요!' : G.isBot(1) && !win ? '내가 이겼어요!' : `${G.names[win]} 승리!`, line: `텃밭 ${area}칸 가운데 ${a + b}칸을 채웠어요. (${p}%)`, rows: g.score.map((s, i) => [G.names[i], `${s}포기`, i === win]) });
  }
  G.begin = turn;
}
