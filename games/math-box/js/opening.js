// 초1-2 과일 가게의 계산만. 가게 문 열기: 1 몇 시 맞추기, 2 몇 시 30분 맞추기, 3 시계 읽기. 시각은 12시간을 도는 분(0~719)으로 적어요
import { int, mix } from './tens.js';
export const hourOf = (m) => Math.floor(m / 60) || 12, text = (m) => `${hourOf(m)}시${m % 60 ? ` ${m % 60}분` : ''}`, wrap = (m) => ((m % 720) + 720) % 720;
function make(L, r) {
  const h = int(r, 0, 11); if (L < 2) { const t = h * 60 + (L ? 30 : 0); return { mode: 'set', half: L === 1, t, from: wrap(t + int(r, 2, 9) * 60 + (r() < 0.5 ? 30 : 0)) }; }
  const half = r() < 0.65, t = h * 60 + (half ? 30 : 0), L2 = half ? [wrap(t + 60), wrap(t - 30), wrap(t + 30)] : [wrap(t + 30), wrap(t + 60), wrap(t - 60)]; return { mode: 'read', half, t, ans: t, cards: mix(r, [t, ...mix(r, L2).slice(0, 2)]) };
}
export function order(_, L, r = Math.random, prev = null) { let o, k = 0; do o = make(L, r); while (prev && o.t === prev.t && ++k < 30); return o; }
export function check(_, o, got) {
  if (got === o.t) return { ok: true, say: o.half ? `긴바늘이 6, 짧은바늘은 ${hourOf(o.t)} 지나서! ${text(o.t)}` : `긴바늘이 12, 짧은바늘이 ${hourOf(o.t)}! ${text(o.t)}` };
  if (got % 60 !== o.t % 60) return { ok: false, say: `긴바늘을 봐요. ${o.half ? '30분이면 6을' : '「몇 시」면 12를'} 가리켜요` };
  return { ok: false, say: o.half ? '짧은바늘을 봐요. 두 숫자 사이에 있으면 지나온 앞 숫자를 읽어요' : '짧은바늘이 가리키는 숫자를 다시 봐요' };
}
export const answer = (_, o) => o.t;
export const talk = (_, o) => (o.mode === 'read' ? '가게 시계를 봐요. 지금은 <b>몇 시</b>일까요?' : `<b>${text(o.t)}</b>에 가게 문을 열어요. 시계를 맞춰 주세요!`);
export const tip = (_, o) => (o.half ? '긴바늘이 6을 가리키면 30분이에요. 짧은바늘은 두 숫자 사이에 있고, 지나온 앞 숫자가 「시」예요.' : '긴바늘이 12를 가리키면 「몇 시」예요. 짧은바늘이 가리키는 숫자를 읽어요.');
