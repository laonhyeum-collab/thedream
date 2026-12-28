// node mkjobs.cjs 번호 이름… : 대본의 말을 두 묶음으로 나눠 jobs<번호>.json 과 jobs.json 에 적어요
const fs = require('fs'), P = require('./plan.cjs'), [, , no, ...N] = process.argv, all = JSON.parse(fs.readFileSync('jobs.json')), out = [];
for (const n of N) { const V = P[n]; if (!V) throw n; const T = [...V.L.map((l) => l[1]), V.end[0], `${V.app}. 블록앤비트에서 만나요!`], k = Math.ceil(T.length / 2); for (const [s, a, b] of [['A', 0, k], ['B', k]]) out.push({ key: `${n}_${s}`, texts: T.slice(a, b) }); }
fs.writeFileSync(`jobs${no}.json`, JSON.stringify(out)); fs.writeFileSync('jobs.json', JSON.stringify([...all.filter((j) => !out.some((o) => o.key === j.key)), ...out])); console.log(out.length, JSON.stringify(out[1]));
