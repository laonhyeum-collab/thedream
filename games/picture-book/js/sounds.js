// 🔔 소리 8가지(파일 없이 바로 만들어요). 이름은 blocks.js 의 SOUNDS 차례
let ac = null, off = false; export const setMute = (v) => { off = v; }, muted = () => off;
const tone = (f, t0, len, { type = 'triangle', to = f, v = 0.2 } = {}) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02); };
const noise = (t0, len, f = 1800, v = 0.25) => { const n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(ac.destination); s.start(ac.currentTime + t0); };
const S = [
  () => { tone(1047, 0, 0.35); tone(784, 0.2, 0.5); }, () => tone(320, 0, 0.18, { to: 1200, type: 'sine', v: 0.3 }), () => { tone(140, 0, 0.35, { to: 45, type: 'sine', v: 0.6 }); noise(0, 0.12, 300, 0.4); }, () => [0, 0.16, 0.32].forEach((t) => noise(t, 0.09, 1500, 0.9)),
  () => [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.08, 0.35, { type: 'sine', v: 0.14 })), () => [0, 0.24].forEach((t) => { tone(392, t, 0.17, { type: 'square', v: 0.09 }); tone(494, t, 0.17, { type: 'square', v: 0.07 }); }), () => [0, 0.18].forEach((t) => { tone(220, t, 0.08, { to: 150, type: 'sine', v: 0.5 }); noise(t, 0.05, 700, 0.5); }), () => { tone(500, 0, 0.5, { to: 1600, type: 'sine', v: 0.16 }); tone(1600, 0.25, 0.4, { to: 420, type: 'sine', v: 0.1 }); },
];
export function play(i) { if (off) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); S[i]?.(); } catch { /* 소리가 안 나도 괜찮아요 */ } }
// 글 읽어 주기: 기기에 들어 있는 목소리로만(녹음하지 않아요)
export const canRead = () => 'speechSynthesis' in window;
export function read(text) { if (off || !canRead()) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.rate = 0.9; speechSynthesis.speak(u); }
export const hush = () => { try { speechSynthesis.cancel(); } catch { /* 괜찮아요 */ } };
