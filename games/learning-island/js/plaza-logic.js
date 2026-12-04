// 광장 세 곳(오늘의 수업 게시판 · 오늘의 시상대 · 포춘쿠키 가게)에 보여 줄 내용 — 계산만(시험하기 쉽게)
import { SOURCES } from './bank.js';
export const GATES = [
  { id: 'race', name: '지식 레이스', icon: '🏁', open: true },
  { id: 'treasure', name: '보물 탐험', icon: '🗺', open: true },
  { id: 'battle', name: '미션 배틀', icon: '⚔', open: false },
  { id: 'escape', name: '탈출 게임', icon: '🔐', open: false },
];
export const SHOWS = ['board', 'podium', 'cookie'];
export const pickShow = (search = '') => { const s = new URLSearchParams(search).get('show'); return SHOWS.includes(s) ? s : 'board'; };
// 오늘의 수업: 문제 은행에 실제로 들어온 묶음만 + 열린 게이트
export function boardLines(bank) {
  const have = SOURCES.filter((s) => bank.some((q) => q.src === s.id));
  return {
    topics: have.map((s) => `${s.label} (${bank.filter((q) => q.src === s.id).length}문제)`),
    open: GATES.filter((g) => g.open).map((g) => `${g.icon} ${g.name}`),
    soon: GATES.filter((g) => !g.open).map((g) => `${g.icon} ${g.name}`),
  };
}
// 시상대: 게이트마다 1~3등(같은 반, 오늘)
export const top3 = (list) => list.slice(0, 3).map((r, i) => ({ medal: ['🥇', '🥈', '🥉'][i], id: r.id, name: r.name || r.id, right: r.right, total: r.total }));
