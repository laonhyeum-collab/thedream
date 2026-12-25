// 주차 목록 — 새 주차 파일을 만들면 여기에 한 줄 더해요
export const WEEKS = { 1: () => import('./w01.js'), 2: () => import('./w02.js') };
// 특강(계절 반)이 쓰는 오늘 내용
export const SPECIAL = () => import('./special-winter.js');
