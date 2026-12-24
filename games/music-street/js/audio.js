// 소리: Web Audio로 직접 만들어요(음원 파일 없음). 첫 터치 때 켜져요.
let ctx = null;
let master = null;

function ensure() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

let muted = false;
export const setMuted = (m) => { muted = m; };
export const isMuted = () => muted;

function tone(freq, { type = 'triangle', at = 0, dur = 0.5, vol = 0.35, glide = 0 } = {}) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + 0.01 + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise({ at = 0, dur = 0.3, vol = 0.12, freq = 2500, q = 0.8 } = {}) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + 0.01 + at;
  const len = Math.ceil(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

// 계이름 소리 (실로폰 느낌: 세모파 + 높은 배음 살짝)
export function playNote(freq) {
  tone(freq, { type: 'triangle', dur: 0.9, vol: 0.4 });
  tone(freq * 2, { type: 'sine', dur: 0.35, vol: 0.08 });
}

export const sfx = {
  unlock: () => ensure(),
  drop: () => { noise({ dur: 0.45, vol: 0.1, freq: 3200 }); tone(180, { type: 'sine', dur: 0.12, vol: 0.2 }); },
  wrong: () => { tone(220, { type: 'square', dur: 0.18, vol: 0.12 }); tone(196, { type: 'square', at: 0.12, dur: 0.22, vol: 0.12 }); },
  golden: () => tone(1318, { type: 'sine', dur: 0.25, vol: 0.12 }),
  flip: () => { noise({ dur: 0.18, vol: 0.12, freq: 1200, q: 0.5 }); tone(392, { type: 'sine', dur: 0.15, vol: 0.15, glide: 1.6 }); },
  burnt: () => { noise({ dur: 0.5, vol: 0.14, freq: 600 }); tone(130, { type: 'sawtooth', dur: 0.35, vol: 0.08 }); },
  coin: () => { tone(988, { type: 'square', dur: 0.1, vol: 0.1 }); tone(1319, { type: 'square', at: 0.08, dur: 0.3, vol: 0.1 }); },
  full: () => tone(330, { type: 'sine', dur: 0.2, vol: 0.15 }),
  end: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { at: i * 0.12, dur: 0.5, vol: 0.2 })),
};

// 군고구마 가게 북소리 (낮은 쿵 + 짧은 가죽 소리)
export function drum(strong = false) {
  tone(strong ? 120 : 104, { type: 'sine', dur: 0.32, vol: 0.75, glide: 0.5 });
  noise({ dur: 0.07, vol: 0.14, freq: 900, q: 0.7 });
}

// 정해진 길이만큼 이어지는 소리(핫초코 카페): dur 초
export function longNote(freq, dur, at = 0) { sustain(freq, at, dur); }
function sustain(freq, at, dur) {
  if (muted || !ensure()) return null;
  const t = ctx.currentTime + 0.01 + at, g = ctx.createGain(), os = [[1, 'triangle', 0.3], [2, 'sine', 0.06]].map(([k, type, v]) => { const o = ctx.createOscillator(), h = ctx.createGain(); o.type = type; o.frequency.value = freq * k; h.gain.value = v; o.connect(h).connect(g); o.start(t); return o; });
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.03); g.connect(master);
  const end = (when) => { g.gain.cancelScheduledValues(when); g.gain.setValueAtTime(1, when); g.gain.linearRampToValueAtTime(0, when + 0.06); os.forEach((o) => o.stop(when + 0.1)); };
  if (dur) end(t + Math.max(0.05, dur - 0.08));
  return () => end(Math.max(ctx.currentTime, t + 0.04));
}
// 꾹 누르는 동안 이어지는 소리 → 멈추는 함수
export function holdNote(freq) { return sustain(freq, 0, 0) || (() => {}); }
// 박을 세는 똑 소리
export function tick(strong = false, at = 0) { tone(strong ? 1180 : 880, { type: 'sine', at, dur: 0.07, vol: 0.22 }); }
