// 🧮 마을 관광 계산(그림 없음): 켜진 등불 · 학년 단계 · 다음 할 일
export const LAMPS = 8;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 마친 차시만큼 등불이 켜지고 마지막 차시를 마치면 모두 켜져요. 지금 차시는 선생님이 「수업 마침」을 누르면 켜져요
export const lampsOn = (cls, total = 4) => Math.round(clamp((cls?.week || 1) - 1 + (cls?.port ? 1 : 0), 0, total) / total * LAMPS);
// 반 이름의 첫 학년으로: 1~2학년은 쉬운 문제
export const level = (name) => { const m = /([1-6])\s*(?:[~\-·,]\s*[1-6]\s*)?학년/.exec(String(name || '')); return m && +m[1] <= 2 ? 'low' : 'high'; };
// 할 일 순서: 활동지(letter 자리) → 만들기 → 퍼즐 → 볼거리 → 항구
export const nextStop = (d, sights = ['deer', 'post', 'aurora'], letter = 'post') => (d.sheet && !d.sheetDone ? letter : d.app && !d.appDone ? 'work' : d.puzzle && !d.puzzleDone ? 'puzzle' : sights.find((k) => !d.seen?.[k]) || (d.port && d.canGo && !d.sailed ? 'port' : ''));
// 나라 거리의 등불: 오늘 할 일을 마친 만큼 켜져요
export const lampsFor = (d, sights) => { const L = [...(d.sheet ? [d.sheetDone] : []), ...(d.app ? [d.appDone] : []), ...(d.puzzle ? [d.puzzleDone] : []), ...sights.map((k) => d.seen?.[k])]; return L.length ? Math.round(L.filter(Boolean).length / L.length * LAMPS) : 0; };
