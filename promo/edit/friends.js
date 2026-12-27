// 말랑 친구들: 영상마다 누가, 언제, 어디서, 어떤 표정으로 나오는지. 그림은 friends/img (표정 smile·open·wow·cheer·cry)
// 장면 하나에 [장면 번호, 표정, {x, y(발끝), z(크기), t(장면 안 시작), d(길이), say(말풍선), bx, by, flip}] · 자리를 안 쓰면 앞의 것을 그대로 써요
// 같은 자리에 이어지면 표정만 바뀌고, 자리가 바뀌거나 쉬었다 나오면 다시 톡 튀어나와요
export const OPEN = ['race', 'mugung', 'signal', 'snow', 'five', 'lunch', 'star', 'word', 'pixel', 'brain', 'robot', 'math'];   // 공개 홈페이지에 있는 앱
export const FR = {
  five: { who: 'dak', pal: 'horang',
    v: [[0, 'open', { x: 128, y: 1590, z: 285, t: 0.35, d: 2.3, say: '땡은 내가 먼저!', bx: 330, by: 1215 }], [0, 'smile', { t: 2.65 }], [1, 'cheer'], [2, 'wow'], [3, 'cheer'], [4, 'wow'], [5, 'cry'], [6, 'wow'], [7, 'cheer']],
    h: [[0, 'open', { x: 270, y: 960, z: 400, t: 0.35, d: 2.3, say: '땡은 내가 먼저!', bx: 330, by: 500 }], [0, 'smile', { t: 2.65 }], [1, 'open'], [2, 'cheer'], [3, 'wow'], [4, 'cheer'], [5, 'wow'], [6, 'cry'], [7, 'wow'], [8, 'cheer']] },
};
const cl = (x) => Math.max(0, Math.min(1, x)), back = (k) => { k = cl(k); return 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2; };
export async function load(E, key) { const F = FR[key]; if (!F) return; for (const w of [F.who, F.pal].filter(Boolean)) for (const m of ['smile', 'open', 'wow', 'cheer', 'cry']) await E.img(`fr_${w}_${m}`, `/repo/friends/img/${w}-${m}.webp`); }
// 장면 번호로 적은 것을 영상 전체의 초로 바꾸고, 튀어나올 때 소리도 넣어요
export function plan(key, V, v) {
  const F = FR[key]; if (!F) return; let pos = {}, last; const L = [];
  for (const [i, m, o = {}] of F[v ? 'v' : 'h']) { const s = V.sc[i]; if (!s) throw new Error(`친구 장면 없음 ${i}`); const { t = 0, d, say, bx, by, ...p } = o; pos = { ...pos, ...p }; const a = s.t0 + t, b = Math.min(s.t0 + s.d, d ? a + d : 1e9), join = last && Math.abs(last.b - a) < 0.05 && last.x === pos.x && last.y === pos.y; L.push(last = { ...pos, m, a, b, say, bx, by, w: pos.who || F.who, a0: join ? last.a0 : a }); if (!join) V.aud.sfx.push(['pop', a, 0.8]); }
  L.forEach((q, i) => { q.out = !(L[i + 1] && L[i + 1].a0 === q.a0); }); const e = V.sc.at(-1), z = v ? 270 : 290, ea = e.t0 + 0.75, P = F.end?.[v ? 'v' : 'h'] || (v ? [[918, 790], [165, 790]] : [[1395, 1010], [1650, 1010]]);
  [F.who, F.pal].forEach((w, i) => { if (!w || !P[i]) return; const a = ea + i * 0.18; L.push({ x: P[i][0], y: P[i][1], z: P[i][2] || z, m: 'cheer', a, b: 1e9, a0: a, w }); V.aud.sfx.push(['pop2', a, 0.7]); }); V.fr = L;
}
export function draw(g, V, T) {
  if (!V.fr || g.want) return; const c = g.c, bub = [];
  for (const q of V.fr) { if (T < q.a || T >= q.b) continue; const n = T - q.a0, mt = T - q.a, hide = q.out ? cl((q.b - T) / 0.14) : 1, s = back(n / 0.32) * hide; if (s <= 0) continue;
    const hop = q.m === 'cheer' ? Math.abs(Math.sin(mt * 6.4)) : q.m === 'open' ? Math.abs(Math.sin(mt * 5)) * 0.45 : 0, sq = q.m === 'wow' ? 0.1 * Math.max(0, 1 - mt / 0.3) : (1 - hop) * (q.m === 'cheer' ? 0.05 : 0.02), tilt = q.m === 'cry' ? Math.sin(mt * 22) * 0.02 : Math.sin(T * 2.3) * 0.05, z = q.z;
    c.save(); c.globalAlpha *= 0.2 * hide; c.fillStyle = '#2b1a10'; c.beginPath(); c.ellipse(q.x, q.y - 4, z * 0.3 * (1 - hop * 0.3), z * 0.05, 0, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(q.x, q.y - hop * z * 0.16); c.rotate(tilt); c.scale(s * (1 + sq) * (q.flip ? -1 : 1), s * (1 - sq)); g.image(`fr_${q.w}_${q.m}`, { x: -z / 2, y: -z * 0.86, w: z, h: z }); c.restore(); if (q.say) bub.push([q, mt, hide]); }
  for (const [q, t, hide] of bub) { const k = back((t - 0.12) / 0.25) * hide; if (k <= 0) continue; const sz = g.v ? 62 : 60, w = g.wid(q.say, sz, 'Jua', 400) + 84, h = sz * 1.9, x = Math.max(w / 2 + 24, Math.min(g.W - w / 2 - 24, q.bx ?? q.x)), y = q.by ?? q.y - q.z - 30;
    g.at(x, y, k, 0, () => { const tx = Math.max(-w / 2 + 60, Math.min(w / 2 - 60, q.x - x)); c.save(); c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * 0.42); c.moveTo(tx - 26, h / 2 - 4); c.lineTo(tx - 4, h / 2 + 38); c.lineTo(tx + 26, h / 2 - 4); c.fill(); c.restore(); g.text(q.say, 0, 3, sz, { f: 'Jua', wt: 400, col: '#3a2a1e' }); }); }
}
