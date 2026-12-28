// 🎁 특강 과정 목록 — 차시마다 「활동지 · 수업 앱 · TV 교안」을 이어 줘요. 선생님 화면(오늘 수업)과 아이 마을이 함께 읽어요
//   반에 켠 수업 앱(cls.apps)으로 과정을 찾아요. 새 특강은 과정 파일을 하나 만들고 아래 COURSES 에 더해요
//   과정: { app: 수업 앱 id, title, unit: '차시'|'회차', lessons: [차시] }
//   차시: { title, date?, sheet?: () => Promise<[{ q, choices, answer, why }]>, tool?: false(앱 없음) | { path, name, say }, tv?: 교안 주소 }
//     make: 앱 없이 교구로 만드는 차시에 공방에서 보여 줄 것 () => Promise<{ name, img, parts, checks }>
//     sheet 가 없으면 활동지 없는 차시, tool 을 안 적으면 반의 수업 앱이 그대로 열려요
import { appById } from '../../apps.js';
import MAGGOK from './maggok.js';
import SPIKE from './spike.js';

export const COURSES = [...MAGGOK, ...SPIKE];
export const courseOf = (cls) => { for (const id of (cls?.kind === 'special' && cls.apps) || []) { const c = COURSES.find((x) => x.app === id); if (c) return c; } return null; };
export const totalOf = (cls) => courseOf(cls)?.lessons.length || 0;
// 오늘 몇 번째 차시인가(과정보다 큰 수면 마지막 차시)
export const lessonNo = (cls) => Math.max(1, Math.min(totalOf(cls) || 60, cls?.week || 1));
export const lessonName = (course, n) => { const L = course.lessons[n - 1]; return `${n}${course.unit}${L.date ? ` · ${L.date}` : ''} · ${L.title}`; };
// 그 차시에 여는 앱: null 이면 앱을 쓰지 않는 차시예요
export function toolOf(course, n) { const t = course.lessons[n - 1]?.tool; return t === false ? null : { ...appById(course.app), ...(t || {}) }; }
// 처음 들어 있는 활동지(선생님이 고치기 전)
export const sheetOf = async (course, n) => (await course.lessons[n - 1]?.sheet?.()) || [];
