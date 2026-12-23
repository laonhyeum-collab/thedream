// 종·카드 소리(파일 없이 만들어요). 아이가 시작을 누른 뒤에만 나요.
let ctx, on = true;
export const setSound = (v) => { on = v; };
export function wake() {
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { /* 소리가 안 되는 기기 */ }
}
function tone(freq, gain, dur, type = 'sine', delay = 0) {
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
const safe = (f) => (...a) => { if (on && ctx) try { f(...a); } catch { /* 무시 */ } };
export const dingSound = safe(() => { [[1318, .22, 1.5], [2637, .1, 1.1], [3951, .06, .7], [5588, .03, .4]].forEach((x) => tone(...x)); });
export const missSound = safe(() => { tone(220, .12, .22, 'triangle'); tone(165, .12, .32, 'triangle', .14); });
export const endSound = safe(() => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, .5, 'triangle', i * .12)); });
export const flipSound = safe(() => {
  const n = ctx.sampleRate * .05, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = .12; s.buffer = b; s.connect(f).connect(g).connect(ctx.destination); s.start();
});
