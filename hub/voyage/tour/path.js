// 🧮 마을 관광 계산(그림 없음): 걷는 길 · 켜진 등불 · 학년 단계 · 다음 할 일
export const ROAD = 2.1, LAMPS = 8;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 길 한가운데로 나와서 걷다가 목적지 앞에서 꺾어요 → [[x, z], …]
export function walk(from, to, ends = [8, -36]) {
  const way = [], z0 = clamp(from[1], ends[1], ends[0]); if (Math.abs(from[1] - to[1]) < 2.5) return [to];
  if (Math.abs(from[0]) > ROAD) way.push([Math.sign(from[0]) * 1.2, clamp(z0 + Math.sign(to[1] - z0) * 1.5, ends[1], ends[0])]);
  const s = Math.sign(to[1] - from[1]); if (Math.abs(to[0]) > ROAD * 0.4) way.push([clamp(to[0], -1.2, 1.2), to[1] - s * 1.8]); way.push(to); return way;
}
export const onRoad = (x, z, ends = [8, -36]) => [clamp(x, -ROAD, ROAD), clamp(z, ends[1], ends[0])];
// 마친 차시만큼 등불이 켜지고 마지막 차시를 마치면 모두 켜져요. 지금 차시는 선생님이 「수업 마침」을 누르면 켜져요
export const lampsOn = (cls, total = 4) => Math.round(clamp((cls?.week || 1) - 1 + (cls?.port ? 1 : 0), 0, total) / total * LAMPS);
// 반 이름의 첫 학년으로: 1~2학년은 쉬운 문제
export const level = (name) => { const m = /([1-6])\s*(?:[~\-·,]\s*[1-6]\s*)?학년/.exec(String(name || '')); return m && +m[1] <= 2 ? 'low' : 'high'; };
// 할 일 순서: 활동지(letter 자리) → 만들기 → 퍼즐 → 볼거리 → 항구
export const nextStop = (d, sights = ['deer', 'post', 'aurora'], letter = 'post') => (d.sheet && !d.sheetDone ? letter : d.app && !d.appDone ? 'work' : d.puzzle && !d.puzzleDone ? 'puzzle' : sights.find((k) => !d.seen?.[k]) || (d.port && d.canGo && !d.sailed ? 'port' : ''));
// 나라 거리의 등불: 오늘 할 일을 마친 만큼 켜져요
export const lampsFor = (d, sights) => { const L = [...(d.sheet ? [d.sheetDone] : []), ...(d.app ? [d.appDone] : []), ...(d.puzzle ? [d.puzzleDone] : []), ...sights.map((k) => d.seen?.[k])]; return L.length ? Math.round(L.filter(Boolean).length / L.length * LAMPS) : 0; };
