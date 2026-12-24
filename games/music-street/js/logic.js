// 겨울 골목 음악 가게 — 화면과 떨어진 규칙(시험할 수 있게 순수 함수·작은 상태 기계로 둬요)
// 저장하는 것은 없어요. 이름·점수는 어디에도 남기지 않아요.

// ---------- 계이름 ----------
// step: 오선에서 아래 덧줄 도(C4)를 0으로 한 칸·줄 위치 (한 칸 올라갈 때마다 +1)
export const NOTES = [
  { id: 'do', name: '도', step: 0, freq: 261.63 },
  { id: 're', name: '레', step: 1, freq: 293.66 },
  { id: 'mi', name: '미', step: 2, freq: 329.63 },
  { id: 'fa', name: '파', step: 3, freq: 349.23 },
  { id: 'sol', name: '솔', step: 4, freq: 392.0 },
  { id: 'la', name: '라', step: 5, freq: 440.0 },
  { id: 'si', name: '시', step: 6, freq: 493.88 },
  { id: 'hido', name: '높은 도', step: 7, freq: 523.25 },
];
export const noteById = (id) => NOTES.find((n) => n.id === id);

// ---------- 가게 ----------
// 어묵·핫초코의 문제와 채점은 shops2.js
export const SHOPS = [
  { id: 'hotteok', name: '호떡 가게', skill: '계이름 읽기', icon: '🥞', open: true },
  { id: 'goguma', name: '군고구마 가게', skill: '리듬 세기', icon: '🍠', open: true },
  { id: 'eomuk', name: '어묵 꼬치 가게', skill: '높고 낮은 소리', icon: '🍢', open: true },
  { id: 'choco', name: '핫초코 카페', skill: '음표 길이', icon: '☕', open: true },
];

// ---------- 호떡 가게 단계 (1~10) ----------
// 1단계는 도·레·미만, 단계가 오를수록 음이 늘고(도~라 → 높은 도) 손님이 많이·빨리 와요.
// 굽는 시간·뒤집기 여유는 태블릿 지연을 생각해 넉넉하게 잡았어요.
const POOLS = [
  ['do', 're', 'mi'],
  ['do', 're', 'mi', 'fa'],
  ['do', 're', 'mi', 'fa', 'sol'],
  ['do', 're', 'mi', 'fa', 'sol', 'la'],
  ['do', 're', 'mi', 'fa', 'sol', 'la'],
  ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'],
  ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'hido'],
  ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'hido'],
  ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'hido'],
  ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'hido'],
];

export const LEVELS = POOLS.map((pool, i) => {
  const lv = i + 1;
  return {
    level: lv,
    pool,
    roundMs: lv <= 3 ? 60000 : lv <= 7 ? 75000 : 90000,
    cookMs: Math.round(5000 - i * 200), // 반죽 → 노릇노릇까지
    goldenMs: Math.round(3600 - i * 180), // 노릇할 때 뒤집을 수 있는 여유 (지나면 타요)
    maxQty: lv <= 3 ? 1 : lv <= 6 ? 2 : 3, // 손님 한 명이 주문하는 개수
    queue: lv <= 2 ? 2 : lv <= 6 ? 3 : 4, // 줄 서는 손님 수
    hint: lv <= 5, // 소리 힌트 단추(🔊)는 5단계까지
    stars: [3, 6, 9].map((n) => n + Math.floor(i * 0.8)), // 판매 수 기준 별 1·2·3개
  };
});

export const GRIDDLE_SLOTS = 8;

export function starsFor(level, sold, cfg = LEVELS[level - 1]) {
  const t = cfg.stars;
  return sold >= t[2] ? 3 : sold >= t[1] ? 2 : sold >= t[0] ? 1 : 0;
}

// ---------- 문제 고르기: 자주 틀린 음은 더 자주 ----------
// weak: { noteId: 틀린 횟수 } — 이번 판과 지난 판에서 틀린 음 (화면을 닫으면 사라져요)
export function pickNote(pool, weak = {}, rand = Math.random, avoid = null) {
  const choices = pool.length > 1 && avoid ? pool.filter((n) => n !== avoid) : pool;
  const weights = choices.map((id) => 1 + Math.min(3, weak[id] || 0) * 1.5);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < choices.length; i++) {
    r -= weights[i];
    if (r < 0) return choices[i];
  }
  return choices[choices.length - 1];
}

// 자주 틀린 음 (많이 틀린 순서, 최대 n개)
export function topWeak(weak, n = 2, nameOf = (id) => noteById(id).name) {
  return Object.entries(weak)
    .filter(([, c]) => c > 0)
    .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
    .slice(0, n)
    .map(([id, count]) => ({ id, name: nameOf(id), count }));
}

// ---------- 한 판 (호떡 가게) ----------
// 흐름: 손님 줄 → 주문 카드의 음표 맞히기 → 반죽이 철판에 쏙 → 노릇해지면 탭해서 뒤집기
//       (늦으면 탐) → 접시에 쌓이면 맨 앞 손님에게 판매
export class HotteokRound {
  constructor(level, { weak = {}, rand = Math.random, levels = LEVELS } = {}) {
    this.cfg = levels[level - 1];
    this.level = level;
    this.rand = rand;
    this.weak = { ...weak }; // 다음 판으로 넘겨요
    this.elapsed = 0;
    this.over = false;
    this.slots = Array.from({ length: GRIDDLE_SLOTS }, () => null); // {state:'cooking'|'golden'|'burnt', t}
    this.plate = 0; // 뒤집어서 접시에 놓인 호떡
    this.sold = 0;
    this.served = 0; // 다 받아 간 손님
    this.burnt = 0;
    this.correct = 0;
    this.wrong = 0;
    this.customers = [];
    this.lastNote = null;
    this.nextCustomerId = 1;
    while (this.customers.length < this.cfg.queue) this.addCustomer();
  }

  get remainingMs() {
    return Math.max(0, this.cfg.roundMs - this.elapsed);
  }

  addCustomer() {
    const qty = 1 + Math.floor(this.rand() * this.cfg.maxQty);
    const c = { id: this.nextCustomerId++, qty, answered: 0, note: null };
    this.customers.push(c);
    return c;
  }

  get front() {
    return this.customers[0] || null;
  }

  // 주문을 받는 손님: 줄에서 아직 주문을 다 받지 않은 첫 손님
  // (호떡이 굽는 동안 뒤 손님 주문도 미리 받을 수 있어요)
  get orderCustomer() {
    return this.customers.find((c) => c.answered < c.qty) || null;
  }

  // 지금 맞혀야 할 음 (줄 선 손님 주문을 모두 받았으면 null)
  get question() {
    const c = this.orderCustomer;
    if (!c) return null;
    if (!c.note) {
      c.note = pickNote(this.cfg.pool, this.weak, this.rand, this.lastNote);
      this.lastNote = c.note;
    }
    return c.note;
  }

  // 맞았는지 (호떡: 누른 계이름이 같은지)
  matches(input, q) {
    return input === q;
  }

  freeSlot() {
    return this.slots.findIndex((s) => s === null);
  }

  // 계이름 단추를 눌렀을 때 → {ok, reason}
  answer(noteId) {
    if (this.over) return { ok: false, reason: 'over' };
    const q = this.question;
    if (!q) return { ok: false, reason: 'no-question' };
    if (!this.matches(noteId, q)) {
      this.wrong++;
      this.weak[q] = (this.weak[q] || 0) + 1;
      return { ok: false, reason: 'wrong', expected: q };
    }
    const slot = this.freeSlot();
    if (slot < 0) return { ok: false, reason: 'full' }; // 철판이 꽉 찼어요: 먼저 뒤집기
    this.correct++;
    this.slots[slot] = { state: 'cooking', t: 0, q }; // q: 맞힌 문제(핫초코는 컵 크기가 달라요)
    const c = this.orderCustomer;
    c.answered++;
    c.note = null; // 다음 문제는 새로
    return { ok: true, slot };
  }

  // 철판 칸을 탭했을 때 → {action}
  tapSlot(i) {
    const s = this.slots[i];
    if (this.over || !s) return { action: 'none' };
    if (s.state === 'golden') {
      this.slots[i] = null;
      this.plate++;
      this.serve();
      return { action: 'flipped' };
    }
    if (s.state === 'burnt') {
      this.slots[i] = null; // 탄 호떡은 버려요
      return { action: 'discarded' };
    }
    return { action: 'too-early' };
  }

  // 접시에 쌓인 만큼 맨 앞 손님부터 드려요
  serve() {
    const events = [];
    let c = this.front;
    while (c && c.answered >= c.qty && this.plate >= c.qty) {
      this.plate -= c.qty;
      this.sold += c.qty;
      this.served++;
      events.push({ type: 'served', id: c.id, qty: c.qty });
      this.customers.shift();
      this.addCustomer();
      c = this.front;
    }
    return events;
  }

  // 시간 흐르기 (ms) → 바뀐 일들
  tick(dt) {
    const events = [];
    if (this.over) return events;
    this.elapsed += dt;
    this.slots.forEach((s, i) => {
      if (!s) return;
      if (this.hold && s.state === 'golden') return; // 핫초코를 꾹 따르는 동안은 다 된 음식이 기다려 줘요
      s.t += dt;
      if (s.state === 'cooking' && s.t >= this.cfg.cookMs) {
        s.state = 'golden';
        s.t = 0;
        events.push({ type: 'golden', slot: i });
      } else if (s.state === 'golden' && s.t >= this.cfg.goldenMs) {
        s.state = 'burnt';
        s.t = 0;
        this.burnt++;
        events.push({ type: 'burnt', slot: i });
        // 탄 호떡만큼 다시 주문 받기: 손님이 받을 개수가 모자라지 않게 맨 앞 손님 문제를 하나 되살려요
        this.reopenOrder();
      }
    });
    if (this.elapsed >= this.cfg.roundMs) {
      this.over = true;
      events.push({ type: 'over' });
    }
    return events;
  }

  // 탄 만큼 다시 구워야 해요: 받은 주문 수보다 (접시 + 굽는 중)이 모자라면
  // 가장 뒤에서 받은 주문부터 하나씩 되돌려 다시 문제를 내요
  reopenOrder() {
    const supply = this.plate + this.slots.filter((s) => s && s.state !== 'burnt').length;
    let owed = this.customers.reduce((n, c) => n + c.answered, 0);
    for (let i = this.customers.length - 1; i >= 0 && owed > supply; i--) {
      const c = this.customers[i];
      while (c.answered > 0 && owed > supply) {
        c.answered--;
        c.note = null;
        owed--;
      }
    }
  }

  summary() {
    return {
      level: this.level,
      sold: this.sold,
      served: this.served,
      correct: this.correct,
      wrong: this.wrong,
      burnt: this.burnt,
      stars: starsFor(this.level, this.sold, this.cfg),
      weak: topWeak(this.weak, 2, this.nameOf),
    };
  }
}

// ---------- 오선 위치 ----------
// 오선 다섯 줄(아래부터 미·솔·시·레·파)과 음표 높이. 화면(SVG)과 시험에서 같이 써요.
export function staffY(step, { bottomLine = 100, gap = 16 } = {}) {
  // step 2(미) = 맨 아랫줄. 한 step = 줄 간격의 절반
  return bottomLine - (step - 2) * (gap / 2);
}
export const needsLedger = (step) => step === 0; // 아래 덧줄 도
export const stemDown = (step) => step >= 6; // 가운데 줄(시)부터는 기둥이 아래로

// ---------- 군고구마 가게 (리듬) ----------
// 1~4단계: 북소리 횟수 세기('n3' = 쿵 3번) · 5~10단계: 리듬 듣고 따라 치기
// 리듬 글자: 숫자 = 8분음표 몇 개 길이(2 = 4분음표 ♩, 1 = 8분음표 ♪), x가 붙으면 쉼표
const G_POOLS = [
  ['n1', 'n2', 'n3'],
  ['n1', 'n2', 'n3', 'n4'],
  ['n2', 'n3', 'n4', 'n5'],
  ['n3', 'n4', 'n5', 'n6'],
  ['r:2.2', 'r:2.2.2', 'r:2.2.2.2'],
  ['r:2.2.2', 'r:1.1.2', 'r:2.1.1', 'r:2.2.2.2'],
  ['r:1.1.2', 'r:2.1.1', 'r:1.1.1.1', 'r:1.1.2.2', 'r:2.2.1.1'],
  ['r:1.1.2.2', 'r:2.1.1.2', 'r:1.1.2.1.1', 'r:2.2.1.1', 'r:1.1.1.1.2'],
  ['n4', 'n5', 'n6', 'r:2.x2.2', 'r:2.x2.1.1', 'r:1.1.2.x2'],
  ['r:2.x2.1.1', 'r:1.1.x2.2', 'r:2.1.1.x2.2', 'r:1.1.1.1.2.2', 'r:2.1.1.1.1'],
];

export const GOGUMA_LEVELS = G_POOLS.map((pool, i) => {
  const lv = i + 1;
  const L = LEVELS[i];
  return {
    level: lv,
    pool,
    roundMs: L.roundMs,
    cookMs: L.cookMs + 1500, // 듣는 시간이 있어서 굽는 시간을 조금 길게
    goldenMs: L.goldenMs + 600,
    maxQty: lv <= 4 ? 1 : 2,
    queue: lv <= 2 ? 2 : 3,
    hint: true, // 🔊 다시 듣기는 늘 있어요
    beatMs: lv <= 4 ? 640 - i * 60 : 420, // 북소리 세기: 쿵과 쿵 사이
    eighthMs: lv <= 7 ? 300 : 270, // 리듬: 8분음표 길이 (4분음표 = 두 배)
    tolMs: Math.max(130, 210 - Math.max(0, lv - 5) * 16), // 따라 치기 허용 오차 (태블릿 지연까지 넉넉히)
    stars: [2, 4, 6].map((n) => n + Math.floor(i * 0.5)),
  };
});

export const isCount = (key) => /^n\d+$/.test(key);
export const countOf = (key) => Number(key.slice(1));

// 리듬 글자 → 소리 나는 때(8분음표 단위)와 전체 길이
export function parseRhythm(key) {
  const toks = key.replace(/^r:/, '').split('.');
  const onsets = [];
  const marks = [];
  let t = 0;
  for (const tok of toks) {
    const rest = tok.startsWith('x');
    const len = Number(rest ? tok.slice(1) : tok);
    if (!rest) onsets.push(t);
    marks.push(rest ? (len === 2 ? '𝄽' : '𝄾') : len === 2 ? '♩' : '♪');
    t += len;
  }
  return { onsets, length: t, marks };
}

// 문제 → 실제로 울릴 때(ms)
export function questionTimes(key, cfg) {
  if (isCount(key)) return Array.from({ length: countOf(key) }, (_, i) => i * cfg.beatMs);
  return parseRhythm(key).onsets.map((o) => o * cfg.eighthMs);
}

// 따라 친 때(ms, 아무 기준) → 맞았는지
export function judgeCopy(key, taps, cfg) {
  const want = questionTimes(key, cfg);
  if (taps.length !== want.length) return { ok: false, reason: taps.length < want.length ? 'few' : 'many' };
  const t0 = taps[0];
  const off = taps.map((t, i) => Math.abs(t - t0 - want[i]));
  const worst = Math.max(...off);
  return { ok: worst <= cfg.tolMs, reason: worst <= cfg.tolMs ? 'ok' : 'timing', worst: Math.round(worst) };
}

export function gogumaName(key) {
  if (isCount(key)) return `쿵 ${countOf(key)}번`;
  return parseRhythm(key).marks.join(' ');
}

export class GogumaRound extends HotteokRound {
  constructor(level, opts = {}) {
    super(level, { ...opts, levels: GOGUMA_LEVELS });
    this.nameOf = gogumaName;
  }

  // 숫자(몇 번) 또는 { taps: [ms…] }(따라 치기)
  matches(input, q) {
    if (isCount(q)) return input === countOf(q);
    return !!input && Array.isArray(input.taps) && judgeCopy(q, input.taps, this.cfg).ok;
  }
}
