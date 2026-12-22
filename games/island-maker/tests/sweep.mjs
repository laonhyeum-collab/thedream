// 모든 조합 × 판 모양 × 어렵기를 봇이 해 봐요(오래 걸려서 수동): node tests/sweep.mjs [어렵기]
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { combos, cleanGame, PLACES, SEEDS } from '../js/parts.js';
import { play } from './bot.js';
const jobs = [];
const levels = process.argv[2] ? [process.argv[2]] : ['easy', 'normal', 'hard'];
const tw = [[], ['giant'], ['fast']];
if (isMainThread) {
  const places = Object.keys(PLACES); let i = 0;
  for (const level of levels) for (const [move, goal, foe] of combos().filter(([m]) => !process.argv[3] || m === process.argv[3])) for (let seed = 0; seed < SEEDS; seed++) jobs.push({ kind: 'mix', move, goal, foe, level, seed, place: places[(seed + i) % 6], twist: tw[(i++ + seed) % 3] });
  const n = 4, res = []; let left = n; console.time('봇');
  for (let w = 0; w < n; w++) new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, j) => j % n === w) }).on('message', (m) => res.push(...m)).on('exit', () => {
    if (--left) return; console.timeEnd('봇');
    const bad = res.filter((r) => !r.win), by = {};
    for (const r of res) { const k = `${r.g.move} ${r.g.goal} ${r.g.foe}`; (by[k] ||= [0, 0, 0]); by[k][0] += r.win; by[k][1]++; by[k][2] += r.t; }
    console.log('한 번에', res.filter((r) => r.win && r.n === 1).length); console.log('판', res.length, '이김', res.length - bad.length);
    for (const [k, v] of Object.entries(by).filter(([, v]) => v[0] < v[1])) console.log(k, `${v[0]}/${v[1]}`);
    for (const r of bad.slice(0, 25)) console.log(JSON.stringify([r.g.move, r.g.goal, r.g.foe, r.g.level, r.g.seed, r.g.place, r.g.twist, r.got, r.need, Math.round(r.t), r.lost]));
    const ts = res.filter((r) => r.win).map((r) => r.t).sort((a, b) => a - b); console.log('시간 가운데', ts[ts.length >> 1], '빠른', ts[Math.floor(ts.length * .05)], '느린', ts[Math.floor(ts.length * .95)]);
  });
} else parentPort.postMessage(workerData.map((j) => { const g = cleanGame(j); let r = play(g), n = 1; while (!r.win && n < 6) { r = play(g, { noise: n * 25 }); n++; } delete r.S; return { g, n, ...r }; }));
