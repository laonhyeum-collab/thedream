// 수 길 막기 진행: 돌을 눌러 약수나 배수로 건너가요. 둘이 하면 두 판을 먼저 이긴 쪽이 이겨요
import { newPath, moves, reason, step, robotPath } from './path.js';
export function runPath(G) {
  const { view, ar, h } = G, set = G.upright ? { n: G.set.n, cols: G.set.n === 30 ? 5 : G.set.n === 50 ? 7 : 10 } : G.set, wins = [0, 0]; let g, busy = false, first = 0, why = '', bad = false;
  const T = (t, cls = 't') => h('p', cls, t), fresh = () => { g = G.g = newPath(set, G.players); g.turn = first; view.open(g, G.bots, set.cols); why = ''; bad = false; rows(); };
  const rows = () => { if (G.players > 1) G.rows(wins.map((w) => `${w}승`), g.turn); else ar.rows([]); ar.rest(`밟은 돌 ${g.used.length}개`); }; ar.goal(G.now.box.play[G.level]); ar.time(''); fresh();
  function turn() {
    rows(); view.who.forEach((w, i) => { w.active = i === g.turn; }); if (g.over) return stuck(); busy = false; if (G.isBot(g.turn)) { busy = true; panel(); G.later(1100, () => { const k = robotPath(g, G.level); go(k); }); return; } panel();
  }
  function panel() {
    const bot = G.isBot(g.turn), list = [];
    if (G.players > 1) list.push(G.who(g.turn)); list.push(T(g.cur ? `지금 ${g.cur}` : '출발', 'big'));
    if (bot) list.push(T('로봇이 생각해요')); else list.push(T(g.cur ? `${g.cur}의 약수나 배수를 눌러요` : `${set.n / 2}보다 작은 짝수를 눌러요`));
    if (why) list.push(T(why, `why${bad ? ' no' : ''}`));
    if (!bot) list.push(G.btn('btn', '힌트 보기', () => { const m = moves(g); view.show(m); why = `갈 수 있는 돌이 ${m.length}개 있어요`; bad = false; panel(); })); G.put(...list);
  }
  function go(k) {
    const who = g.turn, r = reason(g, k); busy = true; step(g, k); why = r.text; bad = false; view.show([]); G.sfx.flip(); if (r.kind) ar.say(r.text, r.kind === '약수' ? '#F2A033' : '#5FA14B', 2400); view.hop(k, who, G.safe(() => { G.sfx.ding(); G.later(450, turn); }));
  }
  function stuck() {
    G.put(T(`지금 ${g.cur}`, 'big'), T(`${g.cur}의 약수와 배수를 모두 밟았어요`)); view.show([]);
    if (G.players < 2) { const n = g.used.length; G.finish({ shout: `${n}개!`, title: `돌 ${n}개를 이었어요!`, line: `길: ${g.used.join(' → ')}`, rows: [['이은 돌', `${n}개`, true]] }); return; }
    const w = 1 - g.loser; wins[w]++; rows(); G.mood(w, 'cheer', 3); G.mood(g.loser, 'sad', 2); ar.flash(G.color(w)); ar.shout('길이 막혔어요!');
    if (wins[w] === 2) { G.later(1500, () => G.finish({ shout: G.isBot(1) && !w ? '이겼어요!' : `${G.names[w]} 승리!`, winner: w, title: G.isBot(1) && !w ? '내가 이겼어요!' : `${G.names[w]} 승리!`, line: `마지막 길: ${g.used.join(' → ')}`, rows: wins.map((x, i) => [G.names[i], `${x}승`, i === w]) })); return; }
    first = 1 - first; G.later(1500, () => G.put(T(G.isBot(1) && !w ? '내가 이겼어요!' : `${G.names[w]} 승리!`, 'big'), T(`길: ${g.used.join(' → ')}`), G.btn('go', '다음 판', () => { fresh(); turn(); })));
  }
  G.on(G.canvas, 'pointerdown', (e) => {
    if (busy || !g || g.over || !G.started) return; const k = view.pick(e.clientX, e.clientY); if (!k) return; const r = reason(g, k); if (r.ok) return go(k);
    view.no(k); G.sfx.miss(); why = r.text; bad = true; panel();
  });
  G.begin = () => { G.started = true; turn(); };
}
