// 연습 마당 「벽돌 나르기」: 작품을 짓기 전에 그날 배울 블록을 놀이로 익혀요. 이 파일은 반복을 배우는 날의 징검다리예요.
//   far: 건너편 땅까지 몇 칸,  gap: 돌이 없는 칸.  다 건너면 벽돌 하나를 내려놓아요.
import { TYPES, b, count } from '../core.js';
import { play } from '../vm.js';

Object.assign(TYPES, {
  hop: { label: '한 칸 뛰기', kind: 'move', icon: 'hop', by: 1, act: (c, v, m) => go(c, 1, m) },
  leap: { label: '두 칸 뛰기', kind: 'var', icon: 'leap', by: 2, act: (c, v, m) => go(c, 2, m) },
  w_land: { label: '땅에 닿을 때까지 반복하기', kind: 'loop', icon: 'loop', body: true, until: (c, m) => c.at >= m.far },
  w_set: { label: '뛸 칸 수를 □로 정하기', kind: 'var', icon: 'set', opts: [1, 2, 3, 4], def: 1, act: (c, v) => { c.by = v; } },
  w_inc: { label: '뛸 칸 수를 □ 늘리기', kind: 'var', icon: 'var', opts: [1, 2, 3], def: 1, act: (c, v) => { c.by += v; } },
  w_by: { label: '정한 만큼 뛰기', kind: 'move', icon: 'leap', act: (c, v, m) => (c.by ? go(c, c.by, m) : { why: '뛸 칸 수가 0이에요. 먼저 뛸 칸 수를 정해요.' }) },
  w_x: { label: 'x를 □로 정하기', kind: 'move', icon: 'set', opts: [-4, -3, -2, -1, 0, 1, 2, 3, 4], def: 0, act: (c, v, m) => { const by = v + m.far / 2 - c.at; return by < 1 || by > 3 ? { why: `x가 ${v}인 곳은 ${by < 1 ? '뒤쪽이에요. 오른쪽으로 갈수록 x가 커져요.' : '너무 멀어요. 한 번에 3칸까지만 뛸 수 있어요.'}` } : go(c, by, m); } },
  w_wait: { label: '□초 기다리기', kind: 'move', icon: 'clock', opts: [1, 2, 3, 4], def: 1, act: (c, v) => { c.t += v; return { k: 'wait', v, at: c.at }; } },
  w_copy: { label: '앞에 돌 복제하기', kind: 'build', icon: 'copy', act: (c, v, m) => { if (c.at + 1 >= m.far) return undefined; if (m.max && c.put.length >= m.max) return { why: `돌은 한 번에 ${m.max}개까지만 놓을 수 있어요. 지나온 돌은 지워 볼까요?` }; c.put.push(c.at + 1); return { k: 'copy', at: c.at + 1 }; } },
  w_del: { label: '뒤쪽 돌 지우기', kind: 'loop', icon: 'trash', act: (c) => { const i = c.put.indexOf(c.at - 1); if (i < 0) return undefined; c.put.splice(i, 1); return { k: 'del', at: c.at - 1 }; } },
  w_hi: { label: '개구리에게 인사하기', kind: 'deco', icon: 'guest', act: (c, v, m) => { if (!m.frogs.includes(c.at)) return { why: '여기에는 개구리가 없어요. 개구리가 있는 돌에서 인사해요.' }; c.hi.push(c.at); return { k: 'hi', at: c.at }; } },
  w_send: { label: '「출발」 신호 보내기', kind: 'event', icon: 'signal', send: 'w' },
  w_recv: { label: '「출발」 신호를 받으면', kind: 'event', icon: 'hear', body: true, when: 'w' },
  w_call: { label: '「깡충깡충」 하기', kind: 'loop', icon: 'fn', send: 'wf' },
  w_fn: { label: '약속: 깡충깡충', kind: 'event', icon: 'fn', body: true, when: 'wf' },
  w_calln: { label: '「뛰고 인사하기」 □칸', kind: 'loop', icon: 'fn', opts: [1, 2, 3, 4, 5], def: 1, send: 'wn' },
  w_fnn: { label: '약속: 뛰고 인사하기 (칸 수)', kind: 'event', icon: 'fn', body: true, when: 'wn', param: true },
  w_times: { label: '칸 수만큼 반복하기', kind: 'loop', icon: 'loop', body: true, times: (c) => c.p || 0 },
});
// 코드대로 뛰었을 때 어디서 어떻게 끝나는지: ok | none | water(돌이 없는 자리) | mud(너무 멀리) | stone(돌 위에서 멈춤)
export function jump(m, ops) {
  let at = 0, n = 0;
  for (const o of ops) { const by = TYPES[o.type]?.by; if (!by) continue; at += by; n++; if (at > m.far) return { end: 'mud', at, n }; if (m.gap.includes(at)) return { end: 'water', at, n }; }
  return { end: !n ? 'none' : at === m.far ? 'ok' : 'stone', at, n };
}
const WHY = {
  none: () => '아직 뛰지 않았어요. 뛰기 블록을 넣어 봐요.',
  water: (n) => `${n}번째 뛴 자리에 돌이 없어서 풍덩! 돌이 멀리 있으면 몇 칸을 뛰어야 할까요?`,
  mud: () => '너무 많이 뛰어서 돼지네 진흙탕에 철퍼덕! 조금만 줄여 봐요.',
  stone: (n) => `${n}번 뛰고 멈췄더니 돌이 가라앉았어요! 건너편 땅까지 몇 번 더 뛰어야 할까요?`,
};


// 새 연습은 vm.js 로 한 줄씩 돌려 봐요. 물에 빠지면 까닭(why)을 돌려줘요
function go(c, by, m) {
  c.at += by; c.n++; const at = c.at, o = { k: 'hop', by };
  if (at > m.far) return { ...o, over: true, why: WHY.mud() };
  if (at < m.far && (m.gap.includes(at) || (m.empty && !c.put.includes(at)))) return { ...o, miss: true, why: m.empty ? '앞에 돌이 없어서 풍덩! 뛰기 전에 돌을 먼저 놓아요.' : WHY.water(c.n) };
  if (at < m.far && m.rise && c.t < m.rise) return { ...o, miss: true, why: `돌이 아직 떠오르지 않아서 풍덩! 돌은 ${m.rise}초 뒤에 떠올라요.` };
  c.t = 0; return o;
}
const vmake = (m) => { const x = { gap: [], par: count(m.answer) + 1, slow: true, init: { at: 0, n: 0, t: 0, by: 0, put: [], hi: [] }, ...m, late: (r) => (r.deaf ? '신호를 보냈지만 아무도 듣지 않았어요. 「받으면」 안에 할 일을 넣어요.' : !r.c.n ? WHY.none() : r.c.at !== m.far ? WHY.stone(r.c.n) : m.frogs && r.c.hi.length < m.frogs.length ? `개구리 ${m.frogs.length - r.c.hi.length}마리에게 인사를 못 했어요.` : '') }; x.judge = (ops) => play(x, ops).res; x.steps = (ops) => play(x, ops).steps; return x; };
const R = 'repeat', H = () => b('hop'), L = () => b('leap');
const make = (m) => ({ ...m, goal: [], free: true, par: count(m.answer) + 1, judge(ops) { const r = jump(this, ops); return r.end === 'ok' ? { ok: true } : { why: WHY[r.end](r.n) }; } });

const SETS = {
  // 순서
  order: () => [
    make({ learn: '순서', far: 4, gap: [], title: '돌을 하나씩 건너요', say: '돌을 하나씩 밟고 건너편 땅까지 가요.', tip: '「건너 보기」를 눌러 봐요. 그다음 모자란 만큼 더 붙여요.', think: '돌 세 개를 밟고 땅까지 가려면 모두 몇 번 뛰어야 할까요?', palette: ['hop'], start: [H(), H()], answer: [H(), H(), H(), H()], fact: '코드는 위에서 아래로 한 줄씩 움직여요.' }),
    make({ learn: '순서', far: 5, gap: [2], title: '돌 하나가 사라졌어요', say: '가운데 돌이 물에 떠내려갔어요. 돌이 먼 곳은 「두 칸 뛰기」로 넘어가요.', tip: '몇 번째에 멀리 뛰어야 하는지 봐요.', think: '첫 돌을 밟은 다음, 바로 앞에 돌이 있나요?', palette: ['hop', 'leap'], start: [L(), H(), H(), H()], answer: [H(), L(), H(), H()], fact: '같은 블록이라도 순서가 바뀌면 결과가 달라요.' }),
    make({ learn: '순서', far: 7, gap: [1, 4], title: '이번에는 혼자 건너요', say: '돌 사이가 제멋대로예요. 순서를 잘 생각해서 코드를 짜요.', tip: '왼쪽부터 돌 하나하나를 손가락으로 짚어 봐요.', think: '첫 돌은 두 칸 앞에 있어요. 그다음 돌은 몇 칸 앞인가요?', palette: ['hop', 'leap'], start: [], answer: [L(), H(), L(), H(), H()], fact: '순서를 정하고 하나씩! 이제 신전 기둥도 순서대로 세워요.' }),
  ],
  // ~할 때까지 반복하기
  until: () => [
    vmake({ learn: '반복', far: 5, title: '몇 번 뛰면 될까요?', say: '돌을 세고, 그만큼 반복해서 건너요.', tip: '흰 숫자를 바꿔요.', think: '땅에 내리는 것까지 모두 몇 번 뛰나요?', palette: ['hop', R], start: [b(R, 3, [H()])], answer: [b(R, 5, [H()])], fact: '돌을 셀 수 있으면 숫자로 반복하면 돼요. 그런데 셀 수 없으면요?' }),
    vmake({ learn: '~할 때까지 반복', far: 9, title: '돌이 너무 많아요', say: '세지 않아도 되는 블록이 있어요. 「땅에 닿을 때까지 반복하기」 안에 뛰기를 넣어요.', tip: '뛰기 블록을 끌어서 반복 안으로 옮겨요.', think: '되풀이할 블록은 반복 안에 있어야 해요.', palette: ['hop', 'w_land'], start: [b('w_land', undefined, []), H()], answer: [b('w_land', undefined, [H()])], fact: '땅에 닿았는지 한 번 뛸 때마다 물어보고, 닿으면 멈춰요.' }),
    vmake({ learn: '~할 때까지 반복', far: 12, gap: [1, 3, 5, 7, 9, 11], title: '이번에는 혼자 건너요', say: '돌이 두 칸마다 있어요. 몇 번인지 세지 말고 건너 봐요.', tip: '빈 화면이에요. 반복 블록을 먼저 놓아요.', think: '돌 사이가 두 칸이면 어떤 뛰기를 써야 할까요?', palette: ['hop', 'leap', 'w_land'], start: [], answer: [b('w_land', undefined, [L()])], fact: '강이 길어져도 같은 코드로 건널 수 있어요. 다리도 이렇게 놓아 봐요.' }),
  ],
  // 변수
  variable: () => [
    vmake({ learn: '변수', far: 6, gap: [1, 2, 4, 5], title: '뛸 칸 수를 정해요', say: '「뛸 칸 수」는 숫자를 담는 상자예요. 상자에 담은 숫자만큼 뛰어요.', tip: '숫자를 바꾸고 건너 봐요.', think: '돌이 몇 칸마다 있나요?', palette: ['w_set', 'w_by', R], start: [b('w_set', 2), b(R, 2, [b('w_by')])], answer: [b('w_set', 3), b(R, 2, [b('w_by')])], fact: '이렇게 숫자를 담아 두는 상자를 「변수」라고 해요.' }),
    vmake({ learn: '변수 바꾸기', far: 6, gap: [2, 4, 5], title: '돌이 점점 멀어져요', say: '한 칸, 두 칸, 세 칸! 뛸 때마다 상자의 숫자가 1씩 커져야 해요.', tip: '「뛸 칸 수를 1 늘리기」를 반복 안에 넣어요.', think: '한 번 뛰고 나면 다음에는 1칸 더 멀리 뛰어야 해요.', palette: ['w_set', 'w_inc', 'w_by', R], start: [b('w_set', 1), b(R, 3, [b('w_by')])], answer: [b('w_set', 1), b(R, 3, [b('w_by'), b('w_inc', 1)])], fact: '변수는 코드가 움직이는 동안 바뀔 수 있어요.' }),
    vmake({ learn: '변수', far: 9, gap: [2, 3, 5, 6, 7, 8], title: '이번에는 혼자 건너요', say: '1칸, 3칸, 5칸! 몇씩 늘어나는지 찾아 봐요.', tip: '먼저 정하고, 뛰고, 늘려요.', think: '1에서 3, 3에서 5가 되려면 얼마를 늘려야 하나요?', palette: ['w_set', 'w_inc', 'w_by', R], start: [], answer: [b('w_set', 1), b(R, 3, [b('w_by'), b('w_inc', 2)])], fact: '정하기, 쓰기, 바꾸기! 피라미드의 너비도 이렇게 바꿔요.' }),
  ],
  // 반복 이어 쓰기
  chain: () => [
    vmake({ learn: '반복', far: 6, title: '한 칸씩 건너요', say: '돌이 한 칸마다 있어요. 몇 번 반복할까요?', tip: '흰 숫자를 바꿔요.', think: '땅에 내리는 것까지 세어 봐요.', palette: ['hop', R], start: [b(R, 4, [H()])], answer: [b(R, 6, [H()])], fact: '똑같은 돌이면 반복 하나로 충분해요.' }),
    vmake({ learn: '반복 두 개', far: 9, gap: [4, 6, 8], title: '중간부터 돌이 멀어져요', say: '앞의 세 번은 한 칸, 그다음 세 번은 두 칸이에요. 반복을 하나 더 이어 붙여요.', tip: '첫 번째 반복 아래에 반복을 하나 더 놓아요.', think: '일이 달라지면 반복도 새로 시작해야 해요.', palette: ['hop', 'leap', R], start: [b(R, 6, [H()])], answer: [b(R, 3, [H()]), b(R, 3, [L()])], fact: '앞의 반복이 다 끝나면 다음 반복이 시작돼요.' }),
    vmake({ learn: '반복 두 개', far: 12, gap: [1, 3, 5, 7], title: '이번에는 혼자 건너요', say: '이번에는 먼 돌이 먼저 나와요. 반복 두 개를 이어서 건너요.', tip: '먼 돌이 몇 번, 가까운 돌이 몇 번인지 세어 봐요.', think: '두 칸씩 네 번 가면 어디까지 가나요? 거기서부터는 몇 번 남았나요?', palette: ['hop', 'leap', R], start: [], answer: [b(R, 4, [L()]), b(R, 4, [H()])], fact: '첨성대도 아래는 좁아지고 위는 곧아요. 반복이 두 개 필요하겠죠?' }),
  ],
  // 좌표
  coord: () => [
    vmake({ learn: 'x좌표', far: 6, gap: [1, 3, 5], label: true, title: '돌에 번호가 있어요', say: '가운데가 0이에요. 오른쪽은 1, 2, 3, 왼쪽은 −1, −2, −3이에요. 돌이 있는 x로 가요.', tip: '숫자 하나만 바꾸면 돼요.', think: '두 번째 돌에 적힌 숫자는 무엇인가요?', palette: ['w_x'], start: [b('w_x', -1), b('w_x', 0), b('w_x', 3)], answer: [b('w_x', -1), b('w_x', 1), b('w_x', 3)], fact: 'x는 왼쪽과 오른쪽 자리를 알려 주는 숫자예요.' }),
    vmake({ learn: '음수 자리', far: 8, gap: [1, 3, 4, 7], label: true, title: '왼쪽 돌부터 밟아요', say: '왼쪽 돌은 0보다 작은 숫자, −로 시작하는 숫자예요. 순서대로 밟아요.', tip: '왼쪽에서 오른쪽으로 갈수록 숫자가 커져요.', think: '첫 돌에 적힌 숫자 앞에 −가 있나요?', palette: ['w_x'], start: [b('w_x', 2), b('w_x', 1), b('w_x', 2), b('w_x', 4)], answer: [b('w_x', -2), b('w_x', 1), b('w_x', 2), b('w_x', 4)], fact: '2와 −2는 0을 가운데 두고 서로 반대쪽이에요.' }),
    vmake({ learn: 'x좌표', far: 8, gap: [2, 4, 5, 7], label: true, title: '이번에는 혼자 건너요', say: '돌에 적힌 숫자를 보고 자리를 하나씩 정해요.', tip: '왼쪽 돌부터 숫자를 읽어요. 마지막은 건너편 땅 4예요.', think: '돌은 −3, −1, 2에 있어요. 그다음은 땅이에요.', palette: ['w_x'], start: [], answer: [b('w_x', -3), b('w_x', -1), b('w_x', 2), b('w_x', 4)], fact: '숫자만 알면 어디든 딱 맞게 갈 수 있어요. 진흙도 이렇게 발라요.' }),
  ],
  // 신호
  signal: () => [
    vmake({ learn: '신호 받기', far: 4, title: '신호를 보내도 가만히 있어요', say: '「출발」 신호를 보냈는데 받을 때 할 일이 비어 있어요. 안에 뛰기를 넣어요.', tip: '「출발」 신호를 받으면 안에 뛰기 4번이 필요해요.', think: '신호를 받은 다음 무엇을 해야 강을 건널까요?', palette: ['w_send', 'w_recv', 'hop', R], start: [b('w_send'), b('w_recv', undefined, [b(R, 4, [])])], answer: [b('w_send'), b('w_recv', undefined, [b(R, 4, [H()])])], fact: '신호를 보내면, 그 신호를 받는 블록이 움직여요.' }),
    vmake({ learn: '신호 보내기', far: 6, title: '아무도 신호를 안 보내요', say: '「받으면」에는 할 일이 다 들어 있어요. 그런데 왜 움직이지 않을까요?', tip: '맨 위에 신호 보내기를 놓아요.', think: '신호는 누군가 보내야 들을 수 있어요.', palette: ['w_send', 'w_recv', 'hop', R], start: [b('w_recv', undefined, [b(R, 6, [H()])])], answer: [b('w_send'), b('w_recv', undefined, [b(R, 6, [H()])])], fact: '보내기와 받기는 짝꿍이에요. 하나만 있으면 움직이지 않아요.' }),
    vmake({ learn: '신호 여러 번', far: 6, gap: [2, 5], title: '이번에는 혼자 건너요', say: '「한 칸, 두 칸」을 신호 하나에 담아요. 신호를 두 번 보내면 다 건널 수 있어요.', tip: '받으면 안에 한 칸 뛰기와 두 칸 뛰기를 넣어요.', think: '신호 한 번에 3칸을 가요. 6칸이면 신호가 몇 번 필요할까요?', palette: ['w_send', 'w_recv', 'hop', 'leap'], start: [], answer: [b('w_send'), b('w_send'), b('w_recv', undefined, [H(), L()])], fact: '신호는 몇 번이든 다시 보낼 수 있어요.' }),
  ],
  // 기다리기
  wait: () => [
    vmake({ learn: '기다리기', far: 3, rise: 2, title: '돌이 천천히 떠올라요', say: '돌은 2초가 지나야 물 위로 떠올라요. 기다렸다가 뛰어요.', tip: '기다리는 숫자를 바꿔요.', think: '1초만 기다리면 돌이 아직 물속에 있어요.', palette: ['w_wait', 'hop', R], start: [b(R, 3, [b('w_wait', 1), H()])], answer: [b(R, 3, [b('w_wait', 2), H()])], fact: '컴퓨터는 아주 빨라요. 기다리라고 하지 않으면 바로 다음 일을 해요.' }),
    vmake({ learn: '기다리는 자리', far: 5, rise: 2, title: '기다렸는데 왜 빠질까요?', say: '뛸 때마다 기다려야 하는데, 처음에 한 번만 기다려요.', tip: '기다리기를 반복 안으로 옮겨요.', think: '기다리기는 모두 몇 번 해야 할까요?', palette: ['w_wait', 'hop', R], start: [b('w_wait', 2), b(R, 5, [H()])], answer: [b(R, 5, [b('w_wait', 2), H()])], fact: '반복 안에 넣으면 뛸 때마다 기다려요.' }),
    vmake({ learn: '기다리기', far: 6, rise: 3, title: '이번에는 혼자 건너요', say: '이번 돌은 3초 뒤에 떠올라요. 6번 뛰면 건너편이에요.', tip: '반복하기 안에 두 블록을 넣어요.', think: '먼저 기다리고, 그다음 뛰어요.', palette: ['w_wait', 'hop', R], start: [], answer: [b(R, 6, [b('w_wait', 3), H()])], fact: '물기둥도 쉬었다가 솟아요. 기다리기가 또 나와요!' }),
  ],
  // 복제
  clone: () => [
    vmake({ learn: '복제하기', far: 3, empty: true, title: '돌이 하나도 없어요', say: '돌이 없으면 만들면 돼요! 「앞에 돌 복제하기」를 하고 뛰어요.', tip: '두 번째 돌이 빠졌어요.', think: '뛰기 전에 앞에 돌이 있나요?', palette: ['w_copy', 'hop'], start: [b('w_copy'), H(), H()], answer: [b('w_copy'), H(), b('w_copy'), H(), H()], fact: '복제하기는 똑같은 것을 하나 더 만드는 블록이에요.' }),
    vmake({ learn: '복제와 반복', far: 8, empty: true, title: '돌을 많이 만들어요', say: '돌을 놓고 뛰고, 돌을 놓고 뛰고! 반복하기로 묶어요.', tip: '복제하기를 반복 안으로 옮겨요.', think: '돌은 뛸 때마다 하나씩 필요해요.', palette: ['w_copy', 'hop', R], start: [b('w_copy'), b(R, 8, [H()])], answer: [b(R, 8, [b('w_copy'), H()])], fact: '복제와 반복을 함께 쓰면 금세 아주 많아져요.' }),
    vmake({ learn: '복제와 지우기', far: 9, empty: true, max: 2, title: '이번에는 혼자 건너요', say: '돌은 한 번에 2개까지만 놓을 수 있어요. 지나온 돌은 지우면서 가요.', tip: '놓고, 뛰고, 뒤쪽 돌을 지워요.', think: '되풀이할 일은 세 가지예요.', palette: ['w_copy', 'hop', 'w_del', R], start: [], answer: [b(R, 9, [b('w_copy'), H(), b('w_del')])], fact: '만들었으면 치우기도 해야 해요. 안 그러면 너무 많아져서 느려져요.' }),
  ],
  // 반복 안의 반복
  nest: () => [
    vmake({ learn: '무늬', far: 4, gap: [3], title: '한 칸, 한 칸, 두 칸', say: '한 칸을 두 번 뛰고 두 칸을 한 번 뛰면 건너편이에요.', tip: '반복 숫자를 봐요.', think: '한 칸 뛰기는 몇 번 해야 할까요?', palette: ['hop', 'leap', R], start: [b(R, 1, [H()]), L()], answer: [b(R, 2, [H()]), L()], fact: '이 무늬가 계속 나오면 어떻게 할까요?' }),
    vmake({ learn: '반복 안의 반복', far: 12, gap: [3, 7, 11], title: '무늬가 세 번 나와요', say: '「한 칸 두 번, 두 칸 한 번」이 통째로 3번 되풀이돼요. 반복 안에 반복을 넣어요.', tip: '바깥 반복의 숫자를 바꿔요.', think: '무늬 하나에 4칸을 가요. 12칸이면 무늬가 몇 번 나오나요?', palette: ['hop', 'leap', R], start: [b(R, 2, [b(R, 2, [H()]), L()])], answer: [b(R, 3, [b(R, 2, [H()]), L()])], fact: '안쪽 반복이 다 끝나야 바깥 반복이 한 번 끝나요.' }),
    vmake({ learn: '반복 안의 반복', far: 10, gap: [4, 9], title: '이번에는 혼자 건너요', say: '한 칸 세 번, 두 칸 한 번! 이 무늬가 두 번 나와요.', tip: '바깥 반복을 먼저 놓고, 그 안에 반복을 하나 더 넣어요.', think: '안쪽 반복에는 무엇을 몇 번 넣어야 할까요?', palette: ['hop', 'leap', R], start: [], answer: [b(R, 2, [b(R, 3, [H()]), L()])], fact: '산호 밭도 한 줄을 심고, 그 줄을 다시 반복해요.' }),
  ],
  // 함수(약속)
  func: () => [
    vmake({ learn: '약속 부르기', far: 3, gap: [2], title: '약속만 하고 안 불렀어요', say: '「깡충깡충」은 한 칸, 두 칸을 뛰자는 약속이에요. 약속은 불러야 움직여요.', tip: '「깡충깡충」 하기를 놓아요.', think: '약속 이름을 부르는 블록이 있나요?', palette: ['w_call', 'w_fn', 'hop', 'leap'], start: [b('w_fn', undefined, [H(), L()])], answer: [b('w_call'), b('w_fn', undefined, [H(), L()])], fact: '이름을 붙인 코드 묶음을 「함수」라고 해요. 여기서는 약속이라고 불러요.' }),
    vmake({ learn: '약속 여러 번', far: 9, gap: [2, 5, 8], title: '같은 약속을 또 불러요', say: '무늬가 세 번 나와요. 약속을 한 번 만들었으니 이름만 여러 번 불러요.', tip: '「깡충깡충」 하기를 더 놓아요.', think: '한 번 부르면 3칸을 가요. 9칸이면 몇 번 부를까요?', palette: ['w_call', 'w_fn', 'hop', 'leap'], start: [b('w_call'), b('w_fn', undefined, [H(), L()])], answer: [b('w_call'), b('w_call'), b('w_call'), b('w_fn', undefined, [H(), L()])], fact: '긴 코드를 한 번만 쓰고 여러 번 부를 수 있어요.' }),
    vmake({ learn: '약속 만들기', far: 8, gap: [1, 5], title: '이번에는 약속을 만들어요', say: '「두 칸, 한 칸, 한 칸」을 약속으로 만들고, 두 번 불러요.', tip: '약속 안을 먼저 채워요.', think: '약속 하나에 4칸을 가요. 8칸이면 몇 번 부를까요?', palette: ['w_call', 'w_fn', 'hop', 'leap'], start: [b('w_fn', undefined, [])], answer: [b('w_call'), b('w_call'), b('w_fn', undefined, [L(), H(), H()])], fact: '포루도 짓는 방법을 약속으로 만들면 여러 채를 금방 지어요.' }),
  ],
  // 숫자를 넣는 함수
  param: () => [
    vmake({ learn: '숫자 넣기', far: 6, frogs: [3], title: '몇 칸 뛰고 인사할까요?', say: '「뛰고 인사하기」는 숫자를 받는 약속이에요. 개구리는 3번째 돌에 있어요.', tip: '부르는 블록의 숫자를 바꿔요.', think: '개구리까지 몇 칸인가요?', palette: ['w_calln', 'hop', R], start: [b('w_calln', 1), b(R, 3, [H()]), b('w_fnn', undefined, [b('w_times', undefined, [H()]), b('w_hi')])], answer: [b('w_calln', 3), b(R, 3, [H()]), b('w_fnn', undefined, [b('w_times', undefined, [H()]), b('w_hi')])], fact: '숫자만 바꾸면 같은 약속이 다르게 움직여요.' }),
    vmake({ learn: '다른 숫자로 부르기', far: 7, frogs: [2, 6], title: '개구리가 두 마리예요', say: '개구리는 2번째와 6번째 돌에 있어요. 약속을 다른 숫자로 두 번 불러요.', tip: '두 번째 숫자는 첫 개구리부터 세어요.', think: '2번째 돌에서 6번째 돌까지 몇 칸인가요?', palette: ['w_calln', 'hop'], start: [b('w_calln', 2), b('w_calln', 2), H(), b('w_fnn', undefined, [b('w_times', undefined, [H()]), b('w_hi')])], answer: [b('w_calln', 2), b('w_calln', 4), H(), b('w_fnn', undefined, [b('w_times', undefined, [H()]), b('w_hi')])], fact: '약속은 하나인데 숫자마다 다르게 뛰었어요.' }),
    vmake({ learn: '숫자 받는 약속', far: 9, frogs: [3, 8], title: '이번에는 약속을 채워요', say: '약속 안이 비었어요. 받은 칸 수만큼 뛰고 인사하게 채워요.', tip: '「칸 수만큼 반복하기」 안에 뛰기를 넣어요.', think: '인사는 다 뛴 다음에 한 번만 해요.', palette: ['w_times', 'w_hi', 'hop', 'w_calln'], start: [b('w_calln', 3), b('w_calln', 5), H(), b('w_fnn', undefined, [])], answer: [b('w_calln', 3), b('w_calln', 5), H(), b('w_fnn', undefined, [b('w_times', undefined, [H()]), b('w_hi')])], fact: '이제 높이가 다른 돌기둥도 약속 하나로 지을 수 있어요.' }),
  ],
};
// to: 짓는 작품에서 짐이 가는 곳(예: '성벽'),  item: 나르는 짐
// kind: 그날 배우는 것(SETS). 없으면 반복하기
export const stones = ({ to, go, item = '벽돌', kind }) => ({
  id: 'stones', words: { hat: '출발하면', run: '건너 보기', busy: '건너는 중…', again: '다시 건너 보기', next: `다음 ${item} 나르기`, last: go, count: '건넜어요' }, gauge: ['뛴 횟수', 'n', '번'],
  missions: (kind ? SETS[kind]().map((m, i) => ({ ...m, id: `s${i + 1}`, name: `연습 ${i + 1}`, done: i < 2 ? `${['첫', '두'][i]} 번째 ${item} 도착!` : `${item}${/[가-힣]/.test(item) && (item.charCodeAt(item.length - 1) - 0xac00) % 28 ? '을' : '를'} 모두 날랐어요!` })) : [
    make({ id: 's1', name: '연습 1', learn: '순서', far: 4, gap: [], title: `첫 번째 ${item}을 날라요`, say: `${item}을 이고 강을 건너요. 돌을 하나씩 밟고 건너편 땅까지 가야 해요.`, tip: '「건너 보기」를 눌러 봐요. 그다음 모자란 만큼 「한 칸 뛰기」를 더 붙여요.', think: '돌 세 개를 밟고 땅까지 가려면 모두 몇 번 뛰어야 할까요?',
      palette: ['hop'], start: [b('hop'), b('hop')], answer: [b('hop'), b('hop'), b('hop'), b('hop')], done: `첫 번째 ${item} 도착!`, fact: '그런데 돌이 훨씬 많으면 블록을 계속 붙여야 할까요?' }),
    make({ id: 's2', name: '연습 2', learn: '반복', far: 8, gap: [], title: `두 번째 ${item}을 날라요`, say: '돌이 많아졌어요! 「반복하기」가 있으면 뛰기 블록은 하나면 돼요.', tip: '돌을 세어 보고 「2번 반복하기」의 흰 숫자를 눌러 바꿔요.', think: '한 번 반복할 때 한 칸을 뛰어요. 땅에 내리는 것까지 세면 몇 번일까요?',
      palette: ['hop', R], start: [b(R, 2, [b('hop')])], answer: [b(R, 8, [b('hop')])], done: `두 번째 ${item} 도착!`, fact: '블록 두 개로 여덟 번을 뛰었어요. 똑같은 일은 반복하기에 맡겨요.' }),
    make({ id: 's3', name: '연습 3', learn: '무늬를 반복하기', far: 9, gap: [2, 5, 8], title: `마지막 ${item}은 혼자 날라요`, say: '이번에는 빈 화면이에요. 돌이 가까이, 멀리, 가까이, 멀리! 되풀이되는 무늬를 찾아 봐요.', tip: '돌 사이를 잘 봐요. 가까우면 「한 칸 뛰기」, 멀면 「두 칸 뛰기」예요.', think: '「한 칸, 두 칸」이 한 묶음이에요. 이 묶음이 몇 번 되풀이되나요?',
      palette: ['hop', 'leap', R], start: [], answer: [b(R, 3, [b('hop'), b('leap')])], done: `${item}을 모두 날랐어요!`, fact: `이제 ${item === '벽돌' ? '이 벽돌로' : '이 철 조각으로'} ${to}을 쌓아요. 방금 쓴 「반복하기」가 또 나와요!` }),
  ]).map((m, i) => ({ ...m, view: i })),
});
