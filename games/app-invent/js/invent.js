// 세상에 없던 앱 발명 — 발명 카드 · 기획서 · 프롬프트 만들기 · 고치기 주문 · 작업대 미리보기 (화면 없이 쓰는 부분)
// 카드와 주문 틀은 마곡초 겨울방학 특강 기획안 6차(5~6학년 앱 발명)에서 그대로 가져왔어요.

export const GENRES = [
  { id: 'game', icon: '🎮', name: '게임', mean: '점수·목표가 있는 놀이', look: '시작 버튼, 점수, 시간 제한, 게임 끝 화면' },
  { id: 'quiz', icon: '❓', name: '퀴즈', mean: '문제를 내고 맞히는 앱', look: '문제 카드, 보기 버튼, 정답·오답 반응' },
  { id: 'mystery', icon: '🔍', name: '추리', mean: '단서를 모아 비밀을 푸는 앱', look: '장면 속 물건 누르기, 단서 목록, 범인·정답 고르기' },
  { id: 'create', icon: '🎨', name: '창작', mean: '사용자가 무언가를 만드는 앱', look: '부품 고르기, 색 바꾸기, 완성작 보기' },
  { id: 'shop', icon: '🏪', name: '경영', mean: '가게·공간을 운영하는 앱', look: '돈·손님 수, 메뉴·시설 고르기, 만족도' },
  { id: 'learn', icon: '📚', name: '학습', mean: '무언가를 배우게 돕는 앱', look: '설명 카드, 연습 문제, 진도 표시' },
  { id: 'music', icon: '🎵', name: '음악', mean: '소리·리듬을 다루는 앱', look: '소리 버튼, 박자 칸, 재생·멈춤' },
  { id: 'life', icon: '🏠', name: '생활', mean: '매일 쓰는 도움 앱', look: '할 일 목록, 체크, 기록 보기' },
];
export const SYSTEMS = [
  { id: 'grow', icon: '📈', name: '성장', how: '하면 할수록 점수·레벨이 오르고 모습이 바뀜', look: '경험치 막대, 레벨업 축하, 캐릭터 모습 3단계', ex: '정답 3개마다 레벨이 1 오르고 캐릭터가 커지게 해 줘' },
  { id: 'collect', icon: '📒', name: '수집', how: '활동하면 아이템·카드를 모음', look: '도감 칸(처음엔 ?), 모은 개수 n/10', ex: '요리를 완성할 때마다 도감 칸이 하나씩 열리게 해 줘' },
  { id: 'choice', icon: '🔀', name: '선택', how: '고르는 것에 따라 결과가 달라짐', look: '선택 버튼 2~3개, 여러 결말', ex: '왼쪽 문과 오른쪽 문을 고르면 다른 장면이 나오고 결말이 3개 있게 해 줘' },
  { id: 'random', icon: '🎲', name: '랜덤', how: '할 때마다 다른 결과', look: '뽑기·주사위 버튼, 매번 다른 문제·재료', ex: '버튼을 누르면 재료 8개 중 3개가 무작위로 나오게 해 줘' },
  { id: 'explore', icon: '🗺️', name: '탐험', how: '조건을 채우면 새 장소·단계가 열림', look: '지도, 잠긴 곳(🔒), 다음 단계 열림', ex: '1단계를 깨면 지도에서 2번 행성이 열리게 해 줘' },
];
export const TOPICS = [
  { id: 'dino', icon: '🦖', name: '공룡' }, { id: 'space', icon: '🚀', name: '우주' }, { id: 'monster', icon: '👾', name: '몬스터' },
  { id: 'cook', icon: '🍳', name: '요리' }, { id: 'world', icon: '🌏', name: '세계' }, { id: 'bingsu', icon: '🍧', name: '빙수' },
  { id: 'magic', icon: '🪄', name: '마법' }, { id: 'animal', icon: '🐾', name: '동물' },
];
// 1차시에 보여 주는 조합 예시(기획안 6차 예시 갤러리에서)
export const EXAMPLES = [
  { g: 'quiz', s: 'grow', t: 'dino', name: '공룡 박사 RPG', one: '퀴즈를 맞혀 탐험가가 공룡 박사로 자라요' },
  { g: 'shop', s: 'random', t: 'cook', name: '랜덤 레스토랑', one: '무작위 재료와 손님 주문으로 가게를 운영해요' },
  { g: 'create', s: 'collect', t: 'monster', name: '몬스터 도감 공작소', one: '머리·몸·다리를 조합해 몬스터를 만들고 도감에 모아요' },
  { g: 'life', s: 'collect', t: 'animal', name: '동물 습관 도감', one: '물 마시기·정리하기를 하면 동물 친구가 모여요' },
];
// 막혔을 때 보는 도움 카드(기획안 6차 수준별 운영)
export const HELP = ['코드를 끝까지 붙였나요? (맨 끝 </html> 까지)', '▶ 실행을 다시 눌러 봐요', '바로 전 저장본으로 되돌려 봐요', '고치기 주문 틀을 써서 Gem에게 물어봐요'];

const byId = (list, id) => list.find((x) => x.id === id) || null;
export const genre = (id) => byId(GENRES, id);
export const system = (id) => byId(SYSTEMS, id);
export const topic = (id) => byId(TOPICS, id);

// 카드 뽑기: rnd()는 0~1 (시험할 때 바꿔 넣어요)
export function draw(rnd = Math.random) {
  const pick = (list) => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))].id;
  return { g: pick(GENRES), s: pick(SYSTEMS), t: pick(TOPICS) };
}
// 다시 뽑기 찬스: 세 장 중 한 장만, 한 번만. 같은 카드가 또 나오지 않게 해요
export function redraw(cards, which, rnd = Math.random) {
  const list = { g: GENRES, s: SYSTEMS, t: TOPICS }[which];
  if (!list) return cards;
  const rest = list.filter((x) => x.id !== cards[which]);
  return { ...cards, [which]: rest[Math.min(rest.length - 1, Math.floor(rnd() * rest.length))].id };
}
export function formula(cards) {
  if (!cards) return '';
  const g = genre(cards.g), s = system(cards.s), t = topic(cards.t);
  return [g && g.name, s && s.name, t && t.name].filter(Boolean).join(' + ');
}

// 글 다듬기: 줄바꿈·꺾쇠 빼고 길이 자르기
const clip = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
export const PLAN_FIELDS = [
  { k: 'name', label: '📛 앱 이름', max: 20, ph: '예: 공룡 박사 RPG' },
  { k: 'who', label: '🙋 누가 쓰나요?', max: 30, ph: '예: 공룡을 좋아하는 2학년 동생' },
  { k: 'does', label: '👆 사용자가 하는 일', max: 60, ph: '예: 공룡 퀴즈를 풀고 레벨을 올려요' },
  { k: 'one', label: '💬 한 문장 소개', max: 60, ph: '예: 퀴즈를 맞혀 탐험가가 공룡 박사로 자라요' },
  { k: 's1', label: '🖥️ 화면 순서: 시작 다음', max: 20, ph: '예: 퀴즈 화면' },
  { k: 's2', label: '🖥️ 그다음', max: 20, ph: '예: 레벨업 화면' },
  { k: 'look', label: '🎨 색과 분위기', max: 30, ph: '예: 초록과 주황, 귀여운 분위기' },
];
export function cleanPlan(p) {
  const o = {};
  for (const f of PLAN_FIELDS) o[f.k] = clip(p && p[f.k], f.max);
  return o;
}
export function planDone(p) { return ['name', 'does', 'one'].every((k) => clip(p && p[k], 99).length > 0); }

// ① 기획서 → Gem에게 보낼 프롬프트 초안(기획안 6차 주문 카드 ①~③의 빈칸을 모은 모양)
export function promptDraft(st) {
  const p = cleanPlan(st.plan), s = st.sys ? system(st.sys) : null;
  const lines = ['[내 앱 기획서]', `앱 이름: ${p.name || '(아직 안 정함)'}`];
  lines.push(st.mode === 'card' && st.cards ? `발명 공식: ${formula(st.cards)}` : `내 아이디어: ${clip(st.idea, 80) || '(자유 아이디어)'}`);
  if (p.who) lines.push(`누가 쓰나요: ${p.who}`);
  if (p.does) lines.push(`사용자가 하는 일: ${p.does}`);
  if (p.one) lines.push(`한 문장 소개: ${p.one}`);
  lines.push(`화면 순서: 시작 → ${p.s1 || '?'} → ${p.s2 || '?'} → 끝`);
  if (s) lines.push(`특별 시스템: ${s.name} — ${s.how}`);
  if (p.look) lines.push(`색과 분위기: ${p.look}`);
  lines.push('', '위 기획서로 초등학생이 쓰는 앱을 만드는 프롬프트를 써 줘. 첫 화면, 핵심 기능 2~3개, 특별 시스템이 언제 · 무엇이 · 어떻게 바뀌는지 꼭 넣어 줘. HTML 한 파일로 만들 수 있게.');
  return lines.join('\n');
}

// 고치기 주문 틀(기획안 6차 4차시): 「___」 버튼을 눌렀더니 ___ 이(가) 돼. 원래는 ___ 이(가) 되길 바랐어.
export function fixOrder({ what = '', got = '', want = '', error = '' } = {}) {
  const a = clip(what, 40) || '___', b = clip(got, 60) || '___', c = clip(want, 60) || '___';
  const lines = [`「${a}」을(를) 눌렀더니 ${b} 이(가) 돼. 원래는 ${c} 이(가) 되길 바랐어.`];
  if (clip(error, 200)) lines.push(`앱에 이런 오류가 나와: ${clip(error, 200)}`);
  lines.push('다른 기능은 그대로 두고 이 부분만 고쳐 줘. 고친 코드 전체를 HTML 한 파일로 다시 줘.');
  return lines.join('\n');
}

// Gem 대답을 통째로 붙여도 코드만 골라내요: ```html … ``` → <!DOCTYPE …> ~ </html> → 그대로
export function extractHtml(text) {
  let t = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
  const fence = /```(?:html|HTML)?[^\n]*\n([\s\S]*?)```/g;
  let m, best = '';
  while ((m = fence.exec(t))) if (m[1].length > best.length) best = m[1];
  if (best) t = best;
  const start = t.search(/<!doctype html|<html[\s>]/i);
  if (start > 0) t = t.slice(start);
  const end = t.toLowerCase().lastIndexOf('</html>');
  if (end >= 0) t = t.slice(0, end + 7);
  return t.trim();
}
export const MAX_CODE = 200000;
export function looksLikeHtml(t) { return /<\s*(html|body|div|canvas|script|h1|button|style)\b/i.test(String(t || '')); }

// 작업대 미리보기: 아이 코드를 막힌 칸(sandbox iframe)에서 돌려요.
// - 막힌 칸에서는 기기 저장소(localStorage)를 못 써서 많은 앱이 멈춰요 → 잠깐 쓰는 저장소로 바꿔 줘요
// - 오류가 나면 작업대에 알려 줘요(고치기 주문에 붙여 넣기)
// 같은 줄에 넣어서 오류 줄 번호가 아이 코드와 같게 해요
const GUARD = '<script>(function(){function mem(){var d={};return{getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v)},removeItem:function(k){delete d[String(k)]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}'
  + "['localStorage','sessionStorage'].forEach(function(n){try{window[n].getItem('x')}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e2){}}});"
  + "function send(m){try{parent.postMessage({aiw:1,msg:String(m).slice(0,300)},'*')}catch(e){}}"
  + "window.addEventListener('error',function(e){if(e&&e.message)send(e.message+(e.lineno?' (코드 '+e.lineno+'번째 줄)':''))});"
  + "window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;send(r&&r.message?r.message:r)});"
  + '})();</script>';
export function previewDoc(code) {
  const c = String(code || '');
  const head = /<head\b[^>]*>/i.exec(c);
  if (head) return c.slice(0, head.index + head[0].length) + GUARD + c.slice(head.index + head[0].length);
  const html = /<html\b[^>]*>/i.exec(c);
  if (html) return c.slice(0, html.index + html[0].length) + GUARD + c.slice(html.index + html[0].length);
  return GUARD + c;
}
// 막힌 칸 규칙: 스크립트·알림창·입력칸은 되고, 이 사이트 저장소·로그인 정보·바깥 창은 못 건드려요
export const SANDBOX = 'allow-scripts allow-modals allow-forms allow-pointer-lock';

// 저장소에 함께 내는 앱 정보(코드는 따로 파일로 가요)
export function appMeta(st) {
  const p = cleanPlan(st.plan);
  return JSON.stringify({ v: 1, formula: st.mode === 'card' && st.cards ? formula(st.cards) : '자유 아이디어', one: p.one, sys: st.sys || '' });
}
export const CHEERS = [
  { id: 'idea', icon: '💡', name: '기발해요' }, { id: 'fun', icon: '🎮', name: '재미있어요' },
  { id: 'pretty', icon: '🎨', name: '예뻐요' }, { id: 'fix', icon: '🛠️', name: '끝까지 고쳤어요' },
];
