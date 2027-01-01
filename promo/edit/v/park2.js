// 꽉 막힌 주차장 — 새 방식 견본: 「하나만 고르세요」 내기 → 줄줄이 막힌 차(반전) → 결과는 맨 끝에. 촬영은 board/cine
export default (v, E) => {
  const { clamp, back, ease, spring } = E, C = 'park2', F = 'Black Han Sans', K = () => E.M.meta[C].key, PK = [2, 5, 7], st = '#2b1a10';
  const T = () => K().T, N = () => K().N, Bk = () => K().B, go = () => K().go;
  // 말하는 것과 화면의 때를 하나로: 촬영한 영상의 시각을 그대로 써요
  const film = (g, t0, t) => { g.fill('#FFD98C'); g.clip(C, Math.round(t0 * 30), t, { x: -32, y: -57, w: 1144, h: 2034, vol: 0 }); };   // 흔들려도 가장자리가 비지 않게 조금 크게
  const head = (g, L, t, y = 330, sz = 150, o = {}) => g.lines(L, 540, y, sz, t, { f: F, wt: 400, st, sw: sz * 0.2, hi: '#FFE14D', max: 980, lh: sz * 1.14, sh: 14, ...o });
  // 고른 번호 셋: out 은 떨어진 때(영상 전체의 초), win 은 맞힌 때
  const picks = (g, now, y, z = 1) => PK.forEach((n, i) => {
    const s0 = 0.5 + i * 0.16, k = back((now - s0) / 0.3); if (k <= 0) return; const out = n === 2 ? K().out2 : n === 7 ? K().win : 1e9, gone = clamp((now - out) / 0.25), win = n === 5 && now >= K().win, w = 280 * z, h = 170 * z, x = 540 + (i - 1) * 316 * z, wob = now > 1.5 && now < T()[1] ? Math.sin(now * 5 + i * 1.6) * 7 : 0;
    g.at(x, y + wob, k * (win ? 1 + 0.12 * Math.abs(Math.sin((now - K().win) * 5)) : 1) * (1 - gone * 0.12), gone * (i ? 0.09 : -0.09), () => { g.box(-w / 2, -h / 2, w, h, 44 * z, gone > 0.5 ? '#8d8378' : win ? '#FFE14D' : '#fff', { sh: 22, sha: 0.35 }); g.text(`${n}번`, 0, 6 * z, 118 * z, { f: F, wt: 400, col: gone > 0.5 ? '#d8d0c4' : win ? '#D92B1C' : '#2b1a10' });
      if (gone > 0) { const c = g.c, q = back(gone); c.save(); c.strokeStyle = '#E5321F'; c.lineWidth = 18 * z; c.lineCap = 'round'; for (const d of [1, -1]) { c.beginPath(); c.moveTo(-70 * z * q * d, -58 * z * q); c.lineTo(70 * z * q * d, 58 * z * q); c.stroke(); } c.restore(); } });
  });
  // 가운데 위의 큰 숫자: 몇 번째 움직임인지
  const count = (g, now, n, t0) => { const t = now - t0; if (t < 0) return; const k = back(t / 0.22), s = 1 + 0.5 * (1 - ease(t / 0.22)); g.at(540, 420, k * s, 0, () => { g.circle(0, 0, 165, '#E5321F', { line: '#fff', lw: 14 }); g.text(`${n}`, -34, 6, 220, { f: F, wt: 400 }); g.text('번', 82, 42, 84, { f: F, wt: 400 }); }); };
  const S = (i, say, draw, o = {}) => ({ d: T()[i + 1] - T()[i], say, at: 0.1, ...o, draw: (g, t, d) => draw(g, t, T()[i] + t, d) });
  const name = (g, t, s, col, x = 540, y = 1370) => { const k = back(t / 0.2); if (t > 0) g.tag(s, x, y, 104, { bg: col, f: F, wt: 400, sc: k, line: '#fff', lw: 8, r: 34, rot: -0.03 }); };
  const scenes = () => [
    S(0, 'pk1', (g, t, now, d) => { const c0 = d - 1.85, n = 3 - Math.floor((t - c0) / 0.6), u = ((t - c0) % 0.6) / 0.6; film(g, 0, t); head(g, ['[하나만] 고르세요!'], 1, 330, 164, { sc: 1 - 0.1 * Math.max(0, 1 - t / 0.25) }); if (t > 0.35) head(g, ['빨간 차, 몇 번 만에 나올까?'], t - 0.35, 500, 96, { hi: '#FF5A43' }); picks(g, now, 690);
      if (t > c0 && n > 0) { g.circle(540, 1130, 150, 'rgba(43,26,16,.82)'); g.ring(540, 1130, 150, 1 - (t - c0) / 1.8, '#FFE14D', 20); g.text(String(n), 540, 1138, 190 * (1.25 - 0.25 * ease(u * 3)), { f: F, wt: 400 }); } }, { sfx: [['heart', 0, 0.8], ['whoosh', 0.6], ['pop', 0.5], ['pop', 0.66], ['pop', 0.82], ...[1.85, 1.25, 0.65].map((x) => ['tock', T()[1] - x, 1.6])] }),
    S(1, 'pk2', (g, t, now) => { const hit = clamp(1 - (t - 0.8) / 0.4); if (t > 0.78) g.shake(hit * 26); film(g, T()[1], t); head(g, ['앞을 막은 차는', '[딱 한 대!]'], t, 330, 140); if (t > 0.82) name(g, t - 0.82, '노란 차', '#E9A21B'); }, { sfx: [['whoosh2', 0.1], ['hit', 0.78]] }),
    S(2, 'pk3', (g, t, now) => { const L = [['초록 차', '#1F8A64'], ['주황 차', '#EE7D22'], ['연두 차', '#7DB22E']], i = Bk().findLastIndex((x) => now >= x), q = i >= 0 ? now - Bk()[i] : 9; g.shake(clamp(1 - q / 0.3) * 24); film(g, T()[2], t); if (i < 0) head(g, ['[그런데…]'], t, 380, 170); else { head(g, [i === 0 ? '[초록 차]가 막고!' : i === 1 ? '[주황 차]가 막고!' : '[연두 차]까지!'], q, 380, 150); name(g, q - 0.05, L[i][0], L[i][1], 540, 1400); }
      if (now > K().out2 - 0.5) picks(g, now, 610, 0.72); }, { sfx: [...Bk().flatMap((x) => [['whoosh2', x - T()[2] - 0.15], ['hit', x - T()[2], 0.9]]), ['no', K().out2 - T()[2], 1.4]] }),
    S(3, 'pk4', (g, t, now) => { const i = N().findLastIndex((x) => now >= x); film(g, T()[3], t); if (i < 0) head(g, ['[연두 차]부터!'], t, 400, 160); else count(g, now, i + 1, N()[i]); }, { sfx: N().flatMap((x) => [['whoosh2', x - T()[3] - 0.05, 0.9], ['ding', x - T()[3] + 0.3, 0.9]]) }),
    S(4, 'pk5', (g, t, now) => { film(g, T()[4], t); count(g, now, 4, T()[4] + 0.35); if (t > 0.8) head(g, ['[길이 열렸다!]'], t - 0.8, 690, 130); }, { sfx: [['whoosh2', 0.3], ['ding', 0.65], ['riser', Math.max(0, T()[5] - T()[4] - 0.6), 0.9]] }),
    S(5, [['pk6', 0.1], ['pk9', 1.95]], (g, t, now) => { const w = now - go(), l = K().win; g.shake(clamp(1 - Math.abs(now - l) / 0.35) * 26); film(g, T()[5], t); if (w < 0) head(g, ['[5번]일까, [7번]일까?'], t, 330, 118); picks(g, now, w < 0 ? 520 : 330, 0.86); if (now > l) head(g, ['[탈출!]'], now - l, 560, 230, { hi: '#FFE14D' }); if (now > l && now < l + 0.12) g.flash(0.5); }, { sfx: [['heart', 0.05, 1.1], ['heart', 0.65, 1.2], ['whoosh', go() - T()[5]], ['boom', K().win - T()[5], 0.9], ['tada', K().win + 0.05 - T()[5]]] }),
    S(6, 'pk7', (g, t, now) => { film(g, T()[6], t); head(g, ['정답은 [5번!]'], t, 330, 180); picks(g, now, 560, 0.86); g.tag('맞힌 사람, 손!', 440, 1690, 100, { bg: '#FFE14D', col: st, f: F, wt: 400, sc: back((t - 0.9) / 0.2) }); }, { sfx: [['up', 0.05], ['pop2', 0.9]] }),
    { say: 'pk8', at: 0.2, pad: 0.8, sfx: [['whoosh', 0], ['boom', 0, 0.4]], draw(g, t) { g.fill(['#FFD23F', '#FF9F1C']); g.rays(540, 760, '#fff', t, 14, 0.2); g.end(t, { name: ['꽉 막힌', '주차장'], top: '여러분은 몇 번 만에?', say: ['할 때마다 새 문제', '혼자 하는 차 빼기 퍼즐'], f: F, sz: 168, col: st, sub: st, hi: '#D92B1C', btn: '#D92B1C', btnc: '#fff', hl: '#fff', hero: [C, 84, [0, 0.37, 1, 0.4]], hw: 880, hh: 560, hm: 128 }); } },
  ];
  return { clips: [C], fonts: [F], music: 'parking', scenes, mix: { app: 0, music: 0.6 } };
};
