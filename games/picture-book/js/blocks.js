// 🧩 그림 블록: 이름 · 묶음 · 고를 수 있는 값(화면 없음)
//   n: 숫자를 고르는 블록(몇 칸·몇 번·몇 초) · v: 종류를 고르는 블록 · text: 글
export const SOUNDS = ['딩동', '뿅', '쿵', '짝짝짝', '반짝', '빵빵', '똑똑', '휘리릭'];
export const WEATHER = ['눈', '비', '꽃잎', '별', '그치기'];
export const MOODS = ['웃어요', '신나요', '속상해요'];
export const SIGNALS = ['빨강', '노랑', '초록'];
const N = (a, b, d = a) => ({ min: a, max: b, def: d });
export const BLOCKS = [
  { id: 'right', c: 'r', g: 'move', name: '오른쪽으로', n: N(1, 6), unit: '칸' }, { id: 'left', c: 'l', g: 'move', name: '왼쪽으로', n: N(1, 6), unit: '칸' },
  { id: 'far', c: 'f', g: 'move', name: '멀리', n: N(1, 6), unit: '칸' }, { id: 'near', c: 'n', g: 'move', name: '가까이', n: N(1, 6), unit: '칸' },
  { id: 'jump', c: 'j', g: 'move', name: '폴짝', n: N(1, 6), unit: '번' }, { id: 'spin', c: 's', g: 'move', name: '빙글', n: N(1, 6), unit: '바퀴' }, { id: 'home', c: 'h', g: 'move', name: '제자리로' },
  { id: 'wave', c: 'w', g: 'look', name: '인사' }, { id: 'dance', c: 'd', g: 'look', name: '춤추기', n: N(1, 6, 2), unit: '번' }, { id: 'mood', c: 'M', g: 'look', name: '표정', v: MOODS },
  { id: 'big', c: 'B', g: 'look', name: '커지기' }, { id: 'small', c: 'S', g: 'look', name: '작아지기' }, { id: 'hide', c: 'H', g: 'look', name: '숨기' }, { id: 'show', c: 'V', g: 'look', name: '나타나기' },
  { id: 'say', c: 'T', g: 'talk', name: '말하기', text: 1 }, { id: 'sound', c: 'O', g: 'talk', name: '소리', v: SOUNDS }, { id: 'sky', c: 'W', g: 'talk', name: '날씨', v: WEATHER },
  { id: 'repeat', c: 'R', g: 'flow', name: '반복', n: N(2, 6), unit: '번' }, { id: 'forever', c: 'E', g: 'flow', name: '처음부터 계속' }, { id: 'wait', c: 't', g: 'flow', name: '기다리기', n: N(1, 6), unit: '초' }, { id: 'send', c: 'Z', g: 'flow', name: '신호 보내기', v: SIGNALS },
];
export const BLOCK = Object.fromEntries(BLOCKS.map((b) => [b.id, b])), BY = Object.fromEntries(BLOCKS.map((b) => [b.c, b]));
export const GROUPS = [{ id: 'move', name: '움직이기' }, { id: 'look', name: '모습' }, { id: 'talk', name: '말·소리' }, { id: 'flow', name: '반복·신호' }];
// 언제 시작하나요
export const WHENS = [
  { id: 'open', c: 'o', name: '책장을 펼치면' }, { id: 'tap', c: 'p', name: '나를 누르면' }, { id: 'meet', c: 'm', name: '누구를 만나면' },
  { id: 'got0', c: '0', name: '빨강 신호를 받으면' }, { id: 'got1', c: '1', name: '노랑 신호를 받으면' }, { id: 'got2', c: '2', name: '초록 신호를 받으면' },
];
export const WHEN = Object.fromEntries(WHENS.map((w) => [w.id, w]));
export function makeBlock(id) { const b = BLOCK[id]; if (!b) return null; const o = { t: id }; if (b.n) o.n = b.n.def; if (b.v) o.v = 0; if (b.text) o.text = '안녕!'; return o; }

// 블록 줄 → 할 일 목록. 반복은 바로 뒤 블록 하나를 여러 번, 「처음부터 계속」은 그 앞까지를 끝없이. at: 줄에서 몇 번째 블록인지
export function compile(blocks) {
  const steps = []; let loop = false;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]; if (b.t === 'forever') { loop = steps.length > 0; break; }
    if (b.t !== 'repeat') { steps.push({ ...b, at: i }); continue; }
    const nx = blocks[i + 1]; if (!nx || nx.t === 'repeat' || nx.t === 'forever') continue; for (let k = 0; k < b.n; k++) steps.push({ ...nx, at: i + 1 }); i++;
  }
  return { steps, loop };
}
