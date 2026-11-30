// 따라 만들기 길잡이 — 교안 없는 수업: 강사가 단계 카드를 직접 만들기
// 만든 수업은 이 기기 안에만 저장하고, '수업 파일'(.json)로 내려받아 학생 기기에서 한 번 열어요.
// 학생 정보는 넣지 않아요. 그림은 강사가 붙여 넣은 엔트리 화면 캡처만.
import { validateLesson } from './core.js';

export const FORMAT = 'guide-lesson-v1';
export const MAX_IMG = 900 * 1024;          // 캡처 1장 (data URL 글자 수)
export const MAX_TOTAL = 16 * 1024 * 1024;  // 수업 파일 전체
const DATA_URL = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

export function newId(rand = Math.random) { return 'my-' + Math.floor(rand() * 36 ** 6).toString(36).padStart(6, '0'); }
export function codeFor(id) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 500 + (h % 500); } // 함께 보기 채널: 500~999

export function emptyStep() { return { goal: '', img: '', hints: ['', ''], answer: { text: '', img: '' } }; }

// 빈칸만 채우면 되는 예시 3개
export const TEMPLATES = [
  { key: 'game', name: '🎮 엔트리 게임 (장애물 피하기)', title: '장애물 피하기 게임', goal: '방향키로 주인공을 움직여 떨어지는 장애물을 피하는 게임을 만들어요',
    steps: [
      { goal: '배경과 주인공·장애물 오브젝트를 골라요', hints: ['오브젝트 추가하기(+)를 눌러요.', '배경 1개, 주인공 1개, 장애물 1개를 골라요.'], answer: '오브젝트 목록에 배경·주인공·장애물 3개가 있으면 성공!' },
      { goal: '방향키로 주인공을 왼쪽·오른쪽으로 움직여요', hints: ['[시작] 블록 꾸러미의 「~키를 눌렀을 때」를 써요.', '왼쪽 키는 x좌표 -10, 오른쪽 키는 x좌표 +10.'], answer: '「왼쪽 화살표 키를 눌렀을 때 → x 좌표를 -10만큼 바꾸기」, 오른쪽도 같은 방법' },
      { goal: '장애물이 위에서 아래로 계속 떨어지게 해요', hints: ['「계속 반복하기」 안에 y좌표 바꾸기를 넣어요.', '바닥에 닿으면 다시 위(y=130)로 보내요.'], answer: '「계속 반복하기 → y 좌표를 -5만큼 바꾸기 → 만약 y<-130이면 y를 130으로」' },
      { goal: '주인공에 닿으면 게임이 끝나요', hints: ['「만약 ~에 닿았는가?」 블록을 써요.', '닿으면 「모든 코드 멈추기」.'], answer: '「만약 주인공에 닿았는가? → 말하기 \'으악!\' → 모든 코드 멈추기」' },
    ], challenges: [{ title: '도전 1', text: '장애물을 2개로 늘려 보세요.' }, { title: '도전 2', text: '점수 변수를 만들어 피할 때마다 1점씩 올려 보세요.' }] },
  { key: 'anim', name: '🐶 엔트리 애니메이션 (걷는 강아지)', title: '걷는 강아지 애니메이션', goal: '모양 바꾸기와 반복으로 강아지가 걷는 애니메이션을 만들어요',
    steps: [
      { goal: '강아지 오브젝트를 넣고 크기를 알맞게 줄여요', hints: ['오브젝트 추가하기에서 강아지를 찾아요.', '파란 조절점으로 크기를 줄여요.'], answer: '실행 화면 왼쪽에 알맞은 크기의 강아지가 있으면 성공!' },
      { goal: '모양 탭에서 강아지 모양이 2개 이상인지 확인해요', hints: ['위쪽 「모양」 탭을 눌러요.', '걷는 모양이 여러 개 있어요.'], answer: '모양 탭에 강아지 모양 2개 이상' },
      { goal: '계속 반복하며 다음 모양으로 바꾸고 조금씩 움직여요', hints: ['「계속 반복하기」 안에 「다음 모양으로 바꾸기」.', '「이동 방향으로 5만큼 움직이기」와 「0.2초 기다리기」를 더해요.'], answer: '「계속 반복하기 → 다음 모양으로 바꾸기 → 이동 방향으로 5 움직이기 → 0.2초 기다리기」' },
    ], challenges: [{ title: '도전', text: '벽에 닿으면 튕기게(화면 끝에 닿으면 튕기기) 만들어 보세요.' }] },
  { key: 'quiz', name: '❓ 엔트리 퀴즈 (우리 동네 퀴즈)', title: '우리 동네 퀴즈', goal: '묻고 기다리기와 만약 블록으로 퀴즈를 만들어요',
    steps: [
      { goal: '퀴즈를 낼 오브젝트를 골라요', hints: ['사람이나 동물 오브젝트가 좋아요.', '배경도 하나 골라요.'], answer: '퀴즈 낼 오브젝트 1개 + 배경 1개' },
      { goal: '「묻고 대답 기다리기」로 문제를 내요', hints: ['[자료] 꾸러미에 있어요.', '문제 글자를 바꿔 써요.'], answer: '「시작하기 버튼을 클릭했을 때 → \'우리 학교 이름은?\' 묻고 대답 기다리기」' },
      { goal: '대답이 맞으면 \'정답!\', 틀리면 \'다시!\'라고 말해요', hints: ['「만약 ~이라면 / 아니면」 블록을 써요.', '「대답 = 정답」 비교 블록을 넣어요.'], answer: '「만약 대답 = (정답) → 정답! 말하기 / 아니면 → 다시! 말하기」' },
    ], challenges: [{ title: '도전', text: '문제를 3개로 늘리고 맞힌 개수를 세어 보세요.' }] },
];

export function fromTemplate(t) {
  return { title: t.title, goal: t.goal, steps: t.steps.map((s) => ({ goal: s.goal, img: '', hints: [...s.hints], answer: { text: s.answer, img: '' } })), challenges: t.challenges.map((c) => ({ ...c })), finished: { text: '', img: '' } };
}

// 편집 중인 초안 → 길잡이 교안(A안과 같은 모양) + 그림 목록
// 그림은 draft 안에 data URL 로 들어 있고, 교안에는 이름(c1.png …)만 남겨요.
export function buildLesson(draft, id) {
  const images = {};
  let n = 0;
  const put = (url) => { if (!url) return null; if (!DATA_URL.test(url)) throw new Error('그림은 PNG·JPG 캡처만 넣을 수 있어요'); if (url.length > MAX_IMG) throw new Error('캡처 한 장이 너무 커요(900KB 이하로 잘라 주세요)'); const ext = url.startsWith('data:image/jpeg') ? 'jpg' : 'png'; const name = `c${++n}.${ext}`; images[name] = url; return name; };
  const clean = (s, max = 200) => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, max);
  const steps = (draft.steps || []).filter((s) => clean(s.goal)).map((s, i) => {
    const img = put(s.img);
    const ansImg = put(s.answer && s.answer.img);
    const hints = [clean(s.hints?.[0]) || `STEP ${i + 1} 목표를 다시 읽어 봐요.`, clean(s.hints?.[1]) || '옆 친구 화면과 비교해 봐요.'];
    const st = { goal: clean(s.goal, 120), hints, answer: { text: clean(s.answer?.text) || '선생님께 손을 들어요.' } };
    if (img) st.img = img;
    if (ansImg) st.answer.img = ansImg;
    return st;
  });
  const challenges = (draft.challenges || []).map((c) => ({ title: clean(c.title, 40), text: clean(c.text) })).filter((c) => c.title && c.text);
  const lesson = {
    id, code: codeFor(id), course: '직접 만든 수업', chapter: '', title: clean(draft.title, 60), goal: clean(draft.goal) || clean(draft.title, 60), who: '',
    steps, challenges: challenges.length ? challenges : [{ title: '도전', text: '내 작품에 나만의 기능을 하나 더해 보세요.' }], custom: true,
  };
  const fin = put(draft.finished && draft.finished.img);
  if (fin || clean(draft.finished?.text)) lesson.finished = { ...(fin ? { img: fin } : {}), text: clean(draft.finished?.text) };
  const v = validateLesson(lesson);
  if (!v.ok) throw new Error('아직 비어 있는 칸이 있어요: ' + v.errors.join(', ').replace('title', '작품 이름').replace('steps(1~30)', '단계(1개 이상)'));
  return { lesson, images };
}

// 수업 파일: 교안 + 그림(data URL) 한 덩어리
export function packLesson(lesson, images, draft) {
  const text = JSON.stringify({ format: FORMAT, lesson, images, draft: draft || null });
  if (text.length > MAX_TOTAL) throw new Error('수업 파일이 너무 커요(캡처 수를 줄여 주세요)');
  return text;
}
export function unpackLesson(text) {
  if (typeof text !== 'string' || text.length > MAX_TOTAL) throw new Error('수업 파일이 너무 크거나 비어 있어요');
  let o; try { o = JSON.parse(text); } catch { throw new Error('길잡이 수업 파일이 아니에요'); }
  if (!o || o.format !== FORMAT || !o.lesson) throw new Error('길잡이 수업 파일이 아니에요');
  const l = o.lesson;
  if (!/^my-[a-z0-9]{6}$/.test(l.id || '')) throw new Error('수업 파일 번호가 올바르지 않아요');
  l.code = codeFor(l.id); l.custom = true;
  const v = validateLesson(l);
  if (!v.ok) throw new Error('수업 파일 오류: ' + v.errors.join(', '));
  const images = {};
  for (const [k, u] of Object.entries(o.images || {})) {
    if (!/^c\d{1,3}\.(png|jpg)$/.test(k) || typeof u !== 'string' || !DATA_URL.test(u) || u.length > MAX_IMG) throw new Error('수업 파일 그림이 올바르지 않아요');
    images[k] = u;
  }
  return { lesson: l, images, draft: o.draft || null };
}
export function dataUrlToBlob(u) {
  const [head, b64] = u.split(','); const type = head.slice(5, head.indexOf(';'));
  const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new Blob([a], { type });
}
