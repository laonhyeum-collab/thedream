// 🗺️ 특강 여행지: 계절마다 한 곳. 다 만든 곳만 적어요 (안 적힌 계절은 예전 계절 섬이 나와요)
//   차시 수와 차시마다 하는 일은 hub/course/special/ 에 있어요
export const PLACES = { winter: { scene: () => import('./finland.js'), text: () => import('../../course/tour/finland.js') } };
// 🚶 일반 반: 거리를 걸어 다니는 나라. 다 만든 나라만 적어요 (안 적힌 나라는 섬 지도가 나와요). 이름은 map-data.js 의 id
export const STREETS = Object.fromEntries(['korea', 'japan'].map((id) => [id, { scene: () => import(`./${id}.js`), text: () => import(`../../course/tour/${id}.js`) }]));
