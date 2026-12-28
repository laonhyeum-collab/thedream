// 🌏 세계여행 공용 — 교실 TV 화면(교안 tv.html · 함께 하기 together.html)이 써요: 반에 맞는 테마 고르기 · 오늘 내용
//   정규 반: 진도 주차 → 주차 내용 파일(hub/course/world/wNN.js) → 그 주 나라 테마
//   특강 반: 계절 테마(선생님이 고른 계절, 안 고르면 지금 달의 계절)
import { WEEKS, SPECIAL } from '../course/world/index.js';
import { nextStop } from '../course/world/route.js';

const THEMES = {
  korea: () => import('./themes/korea.js'), japan: () => import('./themes/japan.js'),
  spring: () => import('./themes/spring.js'), summer: () => import('./themes/summer.js'), autumn: () => import('./themes/autumn.js'), winter: () => import('./themes/winter.js'),
};
export const SEASON_NAME = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
export function seasonNow(d = new Date()) { const m = d.getMonth() + 1; return m >= 3 && m <= 5 ? 'spring' : m <= 8 && m >= 6 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; }

async function themeOf(id) { const f = THEMES[id] || THEMES.winter; return (await f()).default; }

// 반 정보(classList 한 줄) → { kind, week, content, theme, port }
export async function today(cls) {
  if (cls && cls.kind !== 'special') {
    const week = cls.week || 1, load = WEEKS[week] || WEEKS[1];
    const content = (await load()).default;
    return { kind: 'regular', week, content, theme: await themeOf(content.country), port: !!cls.port };
  }
  const season = (cls && cls.season) || seasonNow();
  const content = (await SPECIAL()).default;
  return { kind: 'special', week: 0, content, theme: await themeOf(season), port: false, season };
}

// 화면 색을 테마에 맞춰요(CSS 변수)
export function paint(theme) {
  const P = theme.palette, r = document.documentElement.style;
  r.setProperty('--sky', P.sky); r.setProperty('--sky2', P.sky2); r.setProperty('--accent', P.accent); r.setProperty('--ink', P.ink); r.setProperty('--paper', P.paper); r.setProperty('--ground', P.ground);
}

// 다음 나라(30주 뱃길 순서) — 국기 + 이름. short: 한 줄 글로만
export function nextHtml(week, short) {
  const n = nextStop(week);
  if (!n) return short ? '' : '<b>🎉 세계 일주 끝! 여권 완성</b>';
  if (short) return n.home ? '다음 주에는 한국으로 돌아가요!' : `다음 주에는 ${n.name}(으)로 가요!`;
  return `<span class="nx-k">다음 나라</span>${n.flag ? `<span class="flag">${n.flag}</span>` : '⛵'}<b>${n.name}</b>`;
}
