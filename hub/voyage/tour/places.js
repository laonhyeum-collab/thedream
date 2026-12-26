// 🗺️ 특강 여행지: 계절마다 한 곳. 다 만든 곳만 적어요 (안 적힌 계절은 예전 계절 섬이 나와요)
//   days: 특강이 모두 몇 차시인가(수업 앱마다) — 마지막 차시를 마치면 마을 등불이 모두 켜져요
export const PLACES = { winter: { scene: () => import('./finland.js'), text: () => import('../../course/tour/finland.js') } };
export const DAYS = { 'picture-book': 6, 'game-workshop': 4, 'app-invent': 4 };
