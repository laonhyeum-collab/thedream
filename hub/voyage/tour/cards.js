// 💌 엽서: 계정에는 「어디서 찍었나」만 저장해요(사진은 이 기기에만). 다른 기기에서는 마을 그림 위에 내 캐릭터를 얹어 다시 만들어요
const key = (who, place, k) => `bb.card.${who}.${place}.${k}`;
export function keepCard(who, place, k, u) { try { localStorage.setItem(key(who, place, k), u); } catch { /* 자리가 없으면 다시 만들면 돼요 */ } }
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export async function pickCard(who, place, k, face) {
  try { const u = localStorage.getItem(key(who, place, k)); if (u) return u; } catch { /* 다시 만들어요 */ }
  try {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 480; c.height = 320; x.drawImage(await load(new URL(`./img/${place}-${k}.webp`, import.meta.url).href), 0, 0, 480, 320);
    const u = await face?.(); if (u) { const f = await load(u), h = 200; x.drawImage(f, 480 - h * f.width / f.height - 6, 320 - h, h * f.width / f.height, h); } return c.toDataURL('image/webp', 0.85);
  } catch { return ''; }
}
