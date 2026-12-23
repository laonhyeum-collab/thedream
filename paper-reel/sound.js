// 소리도 전부 계산으로 만든다. makeSound(폭풍 세기 0~10, 표본율) → [왼쪽, 오른쪽] Float32Array
export function makeSound(storm, sr = 44100) {
  const D = 24, n = Math.round(D * sr), L = new Float32Array(n), R = new Float32Array(n), st = storm / 10;
  let seed = 7; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6D2B79F5 | 0; return ((seed ^ seed >>> 14) >>> 0) / 4294967296; };
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const add = (t, dur, f, pan = 0) => { const s = Math.round(t * sr), m = Math.round(dur * sr); for (let i = 0; i < m && s + i < n; i++) { if (s + i < 0) continue; const v = f(i / sr); L[s + i] += v * (1 - Math.max(0, pan)); R[s + i] += v * (1 + Math.min(0, pan)); } };
  // 뜯는 현(가야금 느낌)
  const pluck = (t, f, vol, pan = 0, dec = .9965) => { const N = Math.round(sr / f), b = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) b[i] = p = p * .45 + (rnd() * 2 - 1) * .55; let k = 0; add(t, 2.6, x => { const v = b[k], j = (k + 1) % N; b[k] = (v + b[j]) * .5 * dec; k = j; return v * vol * Math.min(1, (2.6 - x) * 3); }, pan); };
  const bell = (t, f, vol, pan = 0) => add(t, 1.8, x => (Math.sin(6.2832 * f * x) + .4 * Math.sin(6.2832 * f * 2.76 * x) * Math.exp(-x * 6)) * Math.exp(-x * 3) * vol, pan);
  const noise = (t, dur, cut, env, pan = 0) => { let a = 0, b = 0; add(t, dur, x => { const c = 1 - Math.exp(-6.2832 * (typeof cut === 'function' ? cut(x) : cut) / sr); a += (rnd() * 2 - 1 - a) * c; b += (a - b) * c * .25; return (a - b) * env(x); }, pan); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // 1 종이학: 오음계 + 종이 접는 소리 + 날갯짓
  [[.2, 62], [.8, 69], [1.4, 71], [2, 74], [2.6, 76], [3.2, 78], [3.6, 81], [4, 86], [4.6, 83], [5.2, 81], [5.8, 78]].forEach(([t, m], i) => { pluck(t, hz(m), .34, i % 2 ? .3 : -.3); if (i % 3 === 0) pluck(t, hz(m - 12), .26); });
  for (const t of [.75, 1.8, 2.8]) { noise(t, .75, 6500, x => .55 * Math.sin(Math.PI * x / .75) * (.35 + .65 * (Math.sin(x * 90 + Math.sin(x * 37) * 3) > .2))); noise(t + .7, .09, 8000, x => .8 * Math.exp(-x * 60)); }
  for (let t = 3.5; t < 6.3; t += .285) noise(t, .22, 1500, x => .5 * Math.sin(Math.PI * x / .22));
  // 2 시계: 똑딱 + 오르골
  for (let i = 0; i < 12; i++) { const f = i % 2 ? 1900 : 2500; add(6.5 + i * .5, .06, x => Math.sin(6.2832 * f * x) * Math.exp(-x * 90) * .3, i % 2 ? .4 : -.4); noise(6.5 + i * .5, .03, 9000, x => .5 * Math.exp(-x * 150)); }
  [86, 90, 93, 95, 93, 90, 88, 86, 83, 86, 88, 90, 93, 90, 88, 86, 83, 81, 83, 86].forEach((m, i) => bell(6.75 + i * .27, hz(m), .13, Math.sin(i) * .4)); [62, 66, 59, 57].forEach((m, i) => pluck(6.6 + i * 1.45, hz(m - 12), .3));
  // 3 바다: 폭풍 세기에 따라 바람·비·천둥이 커진다
  const E = x => ss(0, .9, x) * (1 - ss(5.2, 6.1, x));
  for (const p of [-.6, .6]) { noise(12, 6.2, x => 260 + 500 * st + 260 * Math.sin(x * 1.7 + p), x => E(x) * (.45 + st * 2.1) * (.7 + .3 * Math.sin(x * 2.1 + p * 3)), p); if (st > .15) noise(12, 6.2, 7500, x => E(x) * st * .2, p); }
  if (st > .2) add(12.1, 6, x => Math.sin(6.2832 * (330 * x) + Math.sin(x * 1.9) * 70) * E(x) * st * .025);
  [[1.35, 3], [3, 5], [4.35, 8]].forEach(([t, min]) => { if (storm >= min) { noise(12.1 + t, .25, 5000, x => 1.2 * st * Math.exp(-x * 16)); noise(12.18 + t, 2.4, x => 420 * Math.exp(-x * 1.2) + 60, x => 6 * st * Math.exp(-x * 1.7) * (1 - Math.exp(-x * 40))); } });
  [50, 53, 50, 48, 50].forEach((m, i) => { pluck(12.6 + i * 1.05, hz(m), .3 + st * .12); pluck(12.6 + i * 1.05, hz(m - 12), .3 + st * .12); });
  // 4 붓글씨: 획 스치는 소리, 도장, 마지막 화음
  for (const [t, d] of [[18.35, .42], [18.87, .43], [19.4, .5], [20.0, .1], [20.2, .16], [20.46, .42], [20.98, .3]]) noise(t, d, 3000, x => .8 * Math.sin(Math.PI * Math.min(1, x / d)));
  [[18.3, 62], [19.35, 69], [20.2, 66], [21, 71]].forEach(([t, m], i) => pluck(t, hz(m), .32, i % 2 ? .25 : -.25));
  add(21.85, .5, x => Math.sin(6.2832 * (70 * x + 2.2 * (1 - Math.exp(-x * 30)))) * Math.exp(-x * 11) * .95); noise(21.85, .06, 2500, x => 1.2 * Math.exp(-x * 60));
  [50, 57, 62, 66, 69, 74].forEach((m, i) => pluck(22 + i * .055, hz(m), .27, (i - 2.5) * .14, .998)); bell(22.35, hz(86), .1);
  // 약한 울림 + 음량 맞춤
  for (const [ch, d] of [[L, .043], [R, .057]]) for (const [m, g] of [[1, .22], [2.7, .15], [5.3, .1]]) { const k = Math.round(d * m * sr); for (let i = n - 1; i >= k; i--) ch[i] += ch[i - k] * g; }
  for (let i = 0; i < n; i++) { const f = Math.min(1, i / sr * 20, (n - i) / sr * 2); L[i] = Math.tanh(L[i] * 1.1) * .9 * f; R[i] = Math.tanh(R[i] * 1.1) * .9 * f; }
  return [L, R];
}
