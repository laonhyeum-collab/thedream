// 흔들흔들 저울 진행: 물건을 눌러 한쪽씩 덜거나, 아래 단추로 양쪽을 똑같이 바꿔요
import { makeScale, touch, both, divide, solved, level, advise, doStep, stars, eq, side, robotStep } from './scale.js';
export function runScale(G) {
  const { view, ar, h } = G, each = G.players > 1 ? 3 : 5, total = each * G.players, got = [0, 0], cnt = [0, 0]; let g, round = 0, who = 0, busy = true, kind = 'n', num = 1, why = '', bad = false;
  const T = (t, cls = 't') => h('p', cls, t), X = (s) => s.replace(/x/g, '<i>x</i>'), H = (tag, cls, s) => { const e = h(tag, cls); e.innerHTML = X(s); return e; }, star = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  ar.goal(G.now.box.play[G.level]); ar.time(''); const rows = () => { G.rows(got.map((s) => `별 ${s}개`), who); ar.rest(`${Math.min(round + 1, total)} / ${total}`); };
  const load = (scene) => { who = round % G.players; g = G.g = makeScale(G.set.kind); view.open(g, G.bots, G.players, scene); kind = 'n'; num = 1; why = ''; bad = false; rows(); }; load(true);
  function turn() { if (round) load(false); view.who.forEach((w, i) => { w.active = i === who; }); busy = G.isBot(who); panel(); if (busy) G.later(1700, robot); }
  function panel() {
    const list = []; if (G.players > 1) list.push(G.who(who)); list.push(H('p', 'big', level(g) ? eq(g) : `${side(g.L)} <b>≠</b> ${side(g.R)}`));
    if (g.steps.length) { const ul = h('ol', 'hist'); g.steps.slice(-3).forEach((s) => ul.append(H('li', '', `<span>${s.text}</span><b>${s.eq}</b>`))); list.push(ul); }
    if (why) list.push(H('p', `why${bad ? ' no' : ''}`, why));
    if (!busy) {
      const c = h('div', 'ctrl'), seg = h('div', 'seg'), n = h('div', 'num'), s = h('span', '', String(num)), ch = (d) => { num = Math.max(1, Math.min(12, num + d)); s.textContent = num; };
      for (const [k, t] of [['n', '추'], ['x', 'x 상자']]) { const b = G.btn('', '', () => { kind = k; num = 1; panel(); }); b.innerHTML = X(t); b.setAttribute('aria-pressed', String(kind === k)); seg.append(b); }
      const a = G.btn('', '−', () => ch(-1)), z = G.btn('', '+', () => ch(1)); a.setAttribute('aria-label', '하나 적게'); z.setAttribute('aria-label', '하나 많게'); n.append(a, s, z); c.append(seg, n); list.push(T('양쪽을 똑같이'), c);
      const r = h('div', 'row'); r.append(G.btn('btn', '빼기', () => act(both(g, kind, -num))), G.btn('btn', '더하기', () => act(both(g, kind, num))), G.btn('btn', '나누기', split)); list.push(r);
      const r2 = h('div', 'row'); r2.append(G.btn('btn', '힌트 보기', () => { const t = advise(g); why = t ? t.text : ''; bad = false; panel(); }), G.btn('btn', '처음부터', () => { const f = g.first; g.L = { ...f.L }; g.R = { ...f.R }; g.steps = []; g.pend = { L: { x: 0, n: 0 }, R: { x: 0, n: 0 } }; why = ''; view.sync(); panel(); })); list.push(r2);
    } G.put(...list);
  }
  function split() { const list = [H('p', 'big', eq(g)), T('몇 묶음으로 똑같이 나눌까요?')], o = h('div', 'opts'); for (const d of [2, 3, 4, 5]) o.append(G.btn('', String(d), () => act(divide(g, d)))); G.put(...list, o, G.btn('btn', '돌아가기', panel)); }
  function act(r) { if (!r.ok) { why = r.text; bad = true; G.sfx.miss(); G.mood(who, 'sad', 1); panel(); return; } why = ''; bad = false; num = 1; G.sfx.flip(); view.sync(); if (solved(g)) return open(); panel(); }
  G.on(G.canvas, 'pointerdown', (e) => { if (busy) return; const q = view.pick(e.clientX, e.clientY); if (!q) return; const r = touch(g, q.side, q.kind === 'x' ? 'x' : 'n', q.kind === '-' ? 1 : -1); if (!r.ok) return; view.sync(); G.sfx.flip(); if (r.level && solved(g)) return open(); why = r.level ? '다시 평평해졌어요!' : '한쪽만 바뀌어서 저울이 기울었어요. 다른 쪽도 똑같이 덜어요.'; bad = false; panel(); });
  function robot() { const s = robotStep(g, G.level); if (!s) return open(); doStep(g, s); why = ''; view.sync(); G.sfx.flip(); if (solved(g)) return open(); panel(); G.later(1700, robot); }
  function open() {
    busy = true; panel(); const n = stars(g), f = g.first, one = (s) => (s.x ? `${s.x === 1 ? '' : `${s.x} × `}${g.sol < 0 && s.x !== 1 ? `(${g.sol})` : g.sol}`.replace(/-/g, '−') : '') + (s.n || !s.x ? (s.x ? (s.n < 0 ? ` − ${-s.n}` : ` + ${s.n}`) : `${s.n}`.replace('-', '−')) : ''), v = String(f.R.x * g.sol + f.R.n).replace('-', '−');
    G.later(500, () => { view.reveal(G.safe(() => { got[who] += n; cnt[who]++; rows(); ar.say(`${star(n)} ${g.steps.length}단계로 풀었어요`, '#F2A033', 2200); G.mood(who, 'cheer', 2); G.sfx.ding();
      const list = [H('p', 'big', `x = ${String(g.sol).replace('-', '−')}`), H('p', 't', star(n)), H('p', 'why', `처음 식에 넣어 봐요<br>${one(f.L)} = ${v}${f.R.x ? `<br>${one(f.R)} = ${v}` : ''}`)]; if (n < 3) list.push(T(`가장 짧게는 ${g.min}단계예요`)); round++;
      list.push(G.btn('go', round < total ? '다음 저울' : '끝내기', () => (round < total ? turn() : end()))); G.put(...list); })); });
  }
  function end() { const [a, b] = got, win = G.players < 2 || a === b ? -1 : a > b ? 0 : 1, me = G.isBot(1) && win === 0; G.finish({ shout: G.players < 2 ? `별 ${a}개!` : win < 0 ? '비겼어요!' : me ? '이겼어요!' : `${G.names[win]} 승리!`, winner: win, title: G.players < 2 ? `별 ${a}개를 모았어요!` : win < 0 ? '별 수가 같아요!' : me ? '내가 이겼어요!' : `${G.names[win]} 승리!`, line: `저울 ${total}개를 풀었어요. 적은 단계로 풀수록 별이 많아요.`, rows: got.slice(0, G.players).map((s, i) => [G.names[i], `별 ${s} / ${each * 3}`, i === win]) }); }
  G.begin = () => { busy = false; turn(); };
}
