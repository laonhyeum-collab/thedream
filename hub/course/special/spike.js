// 🧱 레고 스파이크 겨울방학 특강 — 제목과 날짜는 교안 목록(../spike/index.js)에서 와요
//   앞 회차(조립·코딩): 활동지 문제 3개 · 뒤 회차(놀이 미션): 만들기 공방에서 그날 「나의 발명 노트」가 열려요
import { LESSONS, load } from '../spike/index.js';
// 만들기 회차의 공방: 오늘 만들 것 · 부품 · 다 만들었나요(교안 내용 그대로)
async function build(id) { const L = await load(id), b = L.scenes.find((s) => s.kind === 'build'), c = L.scenes.find((s) => s.kind === 'check'); return { name: b.name, img: `hub/spike/img/${L.model}.jpg`, parts: b.parts, checks: c?.checks || [] }; }
const course = (kit, app, name) => ({ app, title: `레고 스파이크 ${name}`, unit: '회차', lessons: LESSONS.filter((l) => l.kit === kit).map((l) => ({
  title: l.part === 2 ? l.topic[0].replace(' : ', ': ') : l.title, date: l.date, tv: `hub/spike/?id=${l.id}`,
  ...(l.part === 1 ? { sheet: async () => (await import('./sheets.js')).default[l.id], tool: false, make: () => build(l.id) } : { tool: { name: '나의 발명 노트', path: `hub/spike/note.html?id=${l.id}`, say: '만들기 공방에서 발명 노트를 써요' } }),
})) });
export default [course('essential', 'lego-note-e', '에센셜'), course('prime', 'lego-note-p', '프라임')];
