// 🤖 봇: 조금 앞을 미리 돌려 보고 가장 나은 입력을 골라요. 아이보다 잘할 필요는 없고 「이길 수 있는 판인지」만 봐요.
import { setup, step, VH, GY } from '../js/sim.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function target(S) {
  const { g, h } = S, near = (l) => l.reduce((m, o) => (!m || D(o, h) < D(m, h) ? o : m), null);
  if (g.goal === 'collect') return near(g.move === 'shoot' ? S.items.filter((o) => o.y > 100) : S.items);
  if (g.goal === 'deliver') return h.carry ? S.home : S.items[0];
  if (g.goal === 'reach') return S.flag;
  if (g.goal === 'rescue') return g.move === 'shoot' ? S.friends.find((f) => f.st === 'bubble') : near(S.friends.filter((f) => f.st === 'wait')) || S.home;
  if (g.goal === 'hit') return near(S.foes.filter((o) => !(o.off > 0) && o.x > 0 && o.x < S.w));
  return null;
}
const danger = (S) => { let d = 0; for (const o of [...S.foes, ...S.balls]) if (!(o.off > 0)) { const e = D(o, S.h); if (e < 90) d += (90 - e) * 0.6; } return d; };
function score(S, s0) {
  if (S.done === 'win') return 1e6; const g = S.g, h = S.h, q = target(S);
  let v = -(s0.lives - S.lives) * 1200 + S.got * 3000 - danger(S) * (g.move === 'run' ? 0 : 1) + (h.carry ? 1500 : 0) + S.friends.filter((f) => f.st === 'follow').length * 1500;
  if (q) {
    if (g.move === 'shoot') v -= Math.abs(q.x + (q.vx || 0) * 0.6 - h.x) * (g.goal === 'collect' ? 1 : 0.5);
    else if (g.goal === 'hit') v -= Math.min(Math.abs(q.y - h.y), Math.abs(q.x - h.x) + (S.top ? 0 : 150)) * 0.8 + Math.abs(D(q, h) - 190) * 0.3;
    else if (g.move === 'run') v -= Math.abs(q.y - h.y) * 0.2;
    else if (g.move === 'jump') v -= Math.abs(q.x - h.x) * 0.9 + Math.abs(q.y - h.y) * 1.1;
    else v -= D(q, h);
  } else if (S.top) v -= Math.hypot(h.x - S.w / 2, h.y - VH / 2) * 0.12;
  return v;
}
const X = (o) => ({ l: 0, r: 0, u: 0, d: 0, fire: 0, ...o });
const TOP = [X(), X({ l: 1 }), X({ r: 1 }), X({ u: 1 }), X({ d: 1 }), X({ l: 1, u: 1 }), X({ r: 1, u: 1 }), X({ l: 1, d: 1 }), X({ r: 1, d: 1 })];
const SIDE = [X(), X({ l: 1 }), X({ r: 1 }), X({ u: 1 }), X({ l: 1, u: 1 }), X({ r: 1, u: 1 }), X({ d: 1 })];
const ACTS = { walk: TOP, drive: TOP, jump: SIDE, fly: SIDE.slice(0, 6), run: [X(), X({ u: 1, j: 99 }), X({ u: 1, j: 8 }), X({ u: 1, j: 15 }), X({ u: 1, j: 22 }), X({ j: 5 }), X({ j: 10 }), X({ j: 15 })], shoot: [X(), X({ l: 1 }), X({ r: 1 })] };
export function play(g, { limit = 120, noise = 1 } = {}) {
  let S = setup(g), n = 0, act = X(), last = [], wander = 0, wa = 0; const dt = 1 / 30, fire = g.goal === 'hit' || g.move === 'shoot', first = S.lives;
  while (!S.done && S.t < limit) {
    if (n++ % 4 === 0) {
      let best = -Infinity;
      last.push([S.h.x, S.h.y, S.got + S.h.carry]); if (last.length > 30) { const [x, y, c] = last.shift(); if (wander <= 0 && g.goal !== 'survive' && c === S.got + S.h.carry && Math.hypot(x - S.h.x, y - S.h.y) < 70) { wander = 14; wa = Math.floor(Math.random() * 9); last = []; } } wander--;
      for (const a of ACTS[g.move]) {
        const T = structuredClone(S); let bestT = -Infinity;
        for (let i = 0; i < (g.move === 'run' ? 40 : 26) && !T.done; i++) { step(T, { ...a, fire, u: g.move === 'run' ? (a.u && i < 2) || i === a.j : g.move === 'jump' ? a.u && i !== 14 : a.u }, dt); if (i === 9 || i === 17) bestT = Math.max(bestT, score(T, S) - 6); }
        const v = Math.max(score(T, S), T.lives < S.lives ? -Infinity : bestT) + (wander > 0 && ACTS[g.move][wa % ACTS[g.move].length] === a ? 700 : 0) + Math.random() * noise;
        if (v > best) { best = v; act = a; }
      }
      if (g.move === 'jump' || g.move === 'run') act = { ...act, u: act.u && !S.h.held };
    }
    step(S, { ...act, fire }, dt);
    if (!Number.isFinite(S.h.x + S.h.y)) throw new Error('숫자가 깨졌어요');
  }
  return { S, win: S.done === 'win', t: S.t, lost: first - S.lives, got: S.got, need: S.need };
}
