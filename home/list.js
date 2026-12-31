// 공개용 홈페이지에 넣을 수 있는 앱 목록 — 홈페이지·교실 관리(앱 관리)·빌드가 모두 이 파일을 봐요.
//   보일지 말지, 묶음, 순서는 선생님이 교실 관리에서 정해요. 아래 on·k 는 아직 정하지 않았을 때의 처음 값이에요.
//   video: 놀이가 아니라 「수학 영상」 화면에서 여는 것(놀이 목록과 앱 관리에는 나오지 않아요)
//   from: 저장소에서 가져올 폴더 · open: 홈페이지에서 여는 주소
export const KINDS = [['math', '수학'], ['class', '수업용'], ['play', '혼자 · 둘이']];
export const APPS = [
  { id: 'robot-maze', name: '블록 로봇 교실 미로', line: '화살표 블록으로 말랑 친구 길 찾기', k: ['play'] },
  { id: 'doll-claw', name: '문방구 앞 인형뽑기', line: '몰래 적어 둔 것을 집게로 뽑아요', k: ['class'] },
  { id: 'star-sum', name: '셈셈 별 따기', line: '주사위 세 개로 셈해서 별 따기', k: ['play'] },
  { id: 'snow-match', name: '눈송이 짝 맞추기', line: '그림자, 반쪽 그림의 짝을 찾아요', k: ['play'] },
  { id: 'lunch-fit', name: '꼭 맞는 도시락', line: '반찬을 돌려 빈칸을 꼭 맞게', k: ['play'] },
  { id: 'random-race', name: '랜덤뽑기 경주장', line: '번호를 넣으면 캡슐 친구들이 굴러가요', k: ['class'] },
  { id: 'brain-board', name: '우리 반 두뇌 보드게임 대결', line: '팀을 나눠 퀴즈를 풀며 달려요', k: ['class'] },
  { id: 'mugunghwa', name: '무궁화 꽃이 피었습니다', line: '카메라가 술래가 되는 몸놀이', k: ['class'], from: 'mugunghwa' },
  { id: 'signal-tap', name: '순발력 신호등', line: '초록 불엔 탭, 빨간 불엔 멈춤', k: ['class'] },
  { id: 'word-house', name: '낱말 짓는 집', line: '글자 조각으로 낱말 짓기', k: ['play'] },
  { id: 'five-bell', name: '다섯이면 땡!', line: '같은 간식이 다섯이면 종을 땡!', k: ['play'] },
  { id: 'board-room', name: '보드게임 놀이방', line: '보드게임 96개를 골라서 놀아요', k: ['play'] },
  { id: 'pixel-magic-lab', name: '픽셀 마법사 연구소', line: '명령 블록으로 픽셀 그림 그리기', k: ['play'], from: 'pixel-magic-lab' },
  { id: 'math-concept', name: '수학 개념', line: '단원마다 개념과 영상', k: ['math'], from: 'math-drill', open: 'math-drill/concept.html', video: true },
  { id: 'math-box', name: '수학 놀이상자', line: '단원마다 하나씩, 3학년은 김밥집 이야기', k: ['math'] },
].map((a) => ({ on: true, from: 'games/' + a.id, ...a })).map((a) => ({ open: a.from + '/', ...a }));

// 선생님이 저장한 값(saved)을 목록에 얹어요. 저장한 뒤에 새로 생긴 앱은 숨긴 채 맨 뒤에 붙어요(선생님이 켤 때까지)
export function mergeApps(saved) {
  const list = saved && Array.isArray(saved.apps) ? saved.apps : null, all = APPS.filter((a) => !a.video), by = new Map(all.map((a) => [a.id, a]));
  if (!list) return all.map((a) => ({ ...a, k: [...a.k] }));
  const out = [];
  for (const s of list) { const a = by.get(s.id); if (!a) continue; by.delete(s.id); out.push({ ...a, on: !!s.on, k: KINDS.map((x) => x[0]).filter((x) => (s.k || []).includes(x)) }); }
  for (const a of by.values()) out.push({ ...a, on: false, k: [...a.k] });
  return out;
}
export const shown = (apps) => apps.filter((a) => a.on && a.k.length);

// 수학 개념 영상 목록: math-drill 의 영상·단원 파일에서 만들어요(영상을 더하면 저절로 늘어나요)
export function videoList({ VIDEOS, MORE }, units) {
  const by = new Map([...MORE, ...units].map((u) => [u.id, u])), out = [];
  for (const [uid, list] of Object.entries(VIDEOS)) { const u = by.get(uid); if (u) for (const [id, title] of list) out.push({ id, title, u: uid, unit: u.unit, g: u.school + u.grade, sem: u.sem }); }
  return out;
}
// 수학 영상 화면의 단원 카드: 교과서 순서대로 모든 단원의 개념(그림 하나)과 영상 번호
export function unitList({ VIDEOS, MORE }, units, CONCEPTS) {
  const all = [...MORE.filter((u) => !u.after), ...units]; for (const m of MORE.filter((u) => u.after)) all.splice(all.findIndex((x) => x.id === m.after) + 1, 0, m);
  const n = (u) => (u.school === '초' ? 0 : 60) + u.grade * 10 + u.sem;
  return all.map((u, i) => [u, i]).sort((a, b) => n(a[0]) - n(b[0]) || a[1] - b[1]).map(([u]) => { const c = u.concept || CONCEPTS[u.id]; return { u: u.id, unit: u.unit, g: u.school + u.grade, sem: u.sem, fig: (c && c.figs[0]) || '', v: (VIDEOS[u.id] || []).map((x) => x[0]) }; });
}
// 유튜브 채널에 올라간 영상 = 선생님이 확인한 영상. 여기 있는 것만 홈페이지에 나오고, 없는 것은 파일도 넣지 않아요. 지금 영상보다 먼저 올린 예전 것은 넣지 않아요. 선생님이 교실 관리에 적은 주소가 먼저예요
export const YT = { e61_div1: 'u4mzxJMJAOI', e61_div2: 'aBtb2sy_RaE', m21_repeating: '6lHnxYyavA4' };
export const ytOf = (id, vids) => ((vids || {})[id] || {}).yt || YT[id] || '';
// 유튜브 주소에서 영상 번호만 꺼내요
export function ytId(v) { const m = String(v || '').trim().match(/^(?:https?:\/\/)?(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?:[?&#/]|$)/); return m ? m[1] : ''; }
/** 인스타그램 주소. 비어 있으면 그림이 나오지 않아요 */
export const INSTA = 'https://www.instagram.com/blockbit_edu/';
/** 문의 화면의 메일 주소. 비어 있으면 나오지 않아요 */
export const MAIL = 'blockbitedu@gmail.com';
/** 「코딩」「사고력」 칸 맨 위에 놓을 자료. 한 줄씩 더하면 나타나고, 비어 있으면 자리도 안 보여요: { title: '이름', line: '한 줄 설명', open: '주소' } */
export const STUFF = { code: [], think: [] };
