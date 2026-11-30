// 놀이마당 지도: 마당(부스) 16칸 자리, 걷기, 문 앞 찾기 — 그림 없이 계산만(시험하기 쉽게)
export const W = 1600, H = 1000;
export const SPAWN = { x: 800, y: 560 };
export const SPEED = 280;          // 초당 월드 픽셀
export const DOOR_R = 40;          // 이만큼 가까우면 「문 앞」
const COLS = [230, 610, 990, 1370];
const ROWS = [195, 415, 705, 912]; // 마당 아래(문) 쪽 y
const BW = 132, BH = 112;          // 마당 건물 크기(충돌용)

// n = 1~16: 위 두 줄 1~8, 아래 두 줄 9~16 (가운데 큰길을 사이에 두고)
export function booths() {
  const out = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const n = r * 4 + c + 1, x = COLS[c], bottom = ROWS[r];
    out.push({ n, x, bottom, rect: { x0: x - BW / 2, x1: x + BW / 2, y0: bottom - BH, y1: bottom - 6 }, door: { x, y: bottom + 22 } });
  }
  return out;
}
export const BOOTHS = booths();

const inRect = (r, x, y, pad = 0) => x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad;
export function blocked(x, y) {
  if (x < 30 || x > W - 30 || y < 40 || y > H - 12) return true;
  return BOOTHS.some((b) => inRect(b.rect, x, y, 10));
}

// 한 걸음: pos 를 target 쪽으로(또는 dir 방향으로) dt 초만큼. 막히면 축 하나씩 미끄러지기
export function step(pos, { target = null, dir = null }, dt) {
  let dx = 0, dy = 0;
  if (dir && (dir.x || dir.y)) { const l = Math.hypot(dir.x, dir.y); dx = dir.x / l; dy = dir.y / l; }
  else if (target) {
    const tx = target.x - pos.x, ty = target.y - pos.y, d = Math.hypot(tx, ty);
    if (d < 3) return { x: target.x, y: target.y, arrived: true, moved: false };
    dx = tx / d; dy = ty / d;
    const m = Math.min(d, SPEED * dt);
    return slide(pos, dx * m, dy * m);
  } else return { ...pos, arrived: false, moved: false };
  return slide(pos, dx * SPEED * dt, dy * SPEED * dt);
}
function slide(pos, mx, my) {
  if (!blocked(pos.x + mx, pos.y + my)) return { x: pos.x + mx, y: pos.y + my, arrived: false, moved: true };
  if (!blocked(pos.x + mx, pos.y)) return { x: pos.x + mx, y: pos.y, arrived: false, moved: true };
  if (!blocked(pos.x, pos.y + my)) return { x: pos.x, y: pos.y + my, arrived: false, moved: true };
  return { ...pos, arrived: false, moved: false, stuck: true };
}

export function nearDoor(pos) {
  let best = null, bd = DOOR_R;
  for (const b of BOOTHS) { const d = Math.hypot(b.door.x - pos.x, b.door.y - pos.y); if (d < bd) { bd = d; best = b; } }
  return best;
}
// 화면에서 누른 곳 → 마당이면 그 마당 번호
export function boothAt(x, y) { const b = BOOTHS.find((k) => inRect(k.rect, x, y, 6)); return b ? b.n : 0; }

// 마당별 「N명 노는 중」 (나 포함)
export function boothCounts(others, myBooth = 0) {
  const c = {};
  for (const o of others) if (o.booth) c[o.booth] = (c[o.booth] || 0) + 1;
  if (myBooth) c[myBooth] = (c[myBooth] || 0) + 1;
  return c;
}
