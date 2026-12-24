// 무궁화 꽃이 피었습니다 — 위는 진짜 나, 아래는 게임 속 나 (생존 게임 화면)
export default (v, E) => {
  const { clamp, back, spring, ease } = E, C = v ? 'mugung_v' : 'mugung_h', F = 'Black Han Sans', cx = v ? 540 : 960, G0 = '#0F3D2E', PK = '#FF3D7F';
  const cam = v ? [0.055, 0.145, 0.89, 0.375] : [0.03, 0.17, 0.46, 0.7], gm = v ? [0.055, 0.615, 0.89, 0.36] : [0.51, 0.17, 0.46, 0.7];
  const both = (g, m, t, o = {}) => { g.fill(G0); const A = v ? { x: 0, y: 330, w: 1080, h: 760 } : { x: 40, y: 220, w: 900, h: 790 }, B = v ? { x: 0, y: 1110, w: 1080, h: 640 } : { x: 980, y: 220, w: 900, h: 790 }, fr = o.fr; g.clip(C, m, t, { ...A, crop: cam, r: v ? 0 : 40, ...o }); g.clip(C, m, t, { ...B, crop: gm, r: v ? 0 : 40, ...o, vol: 0, zoom: o.z2 || 1, fy: 0.3 });
    if (fr) { g.box(A.x + 12, A.y + 12, A.w - 24, A.h - 24, v ? 0 : 34, null, { line: '#FF2B2B', lw: 24 }); }
    g.tag('진짜 나', A.x + (v ? 150 : 130), A.y + 70, 54, { bg: PK, f: F, wt: 400 }); g.tag('게임 속 나', B.x + (v ? 180 : 160), B.y + 70, 54, { bg: '#1E9E5A', f: F, wt: 400 }); };
  const cap = (g, t, l, o = {}) => g.lines(v ? l : [l.join(' ')], cx, v ? (l.length > 1 ? 110 : 170) : 110, v ? 118 : 112, t, { f: F, wt: 400, hi: '#FFE14D', max: v ? 1000 : 1700, lh: 130, ...o });
  const go = (m, d, l, say, o = {}) => ({ d, say, at: o.at || 0, sfx: o.sfx || [['whoosh2', 0]], draw(g, t, D) { both(g, m, t, { off: o.off || 0, speed: o.speed ?? 1 }); cap(g, t, l); } });
  const fz = (m, d, l, say, o = {}) => ({ d, say, at: 0, sfx: [['hit', 0, 1], ...[0.3, 0.95, 1.6].filter((x) => x < d).map((x) => ['heart', x, 1.2])], draw(g, t) { g.shake(20 * (1 - t / 0.25)); both(g, m, t, { fr: Math.floor(t * 5) % 2 === 0 || t < 0.4, off: o.off || 0, zoom: 1 + 0.06 * t }); cap(g, t, l, { col: '#FF6A6A' }); } });
  const s = () => [
    { say: 'mug1', pad: 0, sfx: [['boom', 0], ['hit', 0.5]], draw(g, t, D) { both(g, 'freeze3', 0, { fr: 1, vol: 0, zoom: 1.02 + 0.05 * t, off: 0.6 }); cap(g, t + 0.1, t < D * 0.42 ? ['움직이면', '[탈락]'] : ['게임 말고', '[진짜 내 몸!]'], {}); } },
    { say: 'mug2', pad: 0.1, draw(g, t, D) { both(g, 'play', t, { off: 0.3, speed: Math.min(1.1, 2.2 / D) }); cap(g, t, t < D * 0.35 ? ['[카메라]가', '술래예요'] : ['노래할 때만', '[움직이기]']); } },
    fz('freeze3', 1.5, ['멈춰!', '']), go('chant4', v ? 3.2 : 4.6, ['지금! [뛰어!]', ''], 'mug3', { off: 0.6 }), fz('freeze5', 2.3, ['멈춰!', '[숨도 쉬지 마!]'], 'mug4'), go('chant6', v ? 1.8 : 2.7, ['조금만 [더!]', ''], null, { off: 0.4 }),
    { ...fz('freeze7', 3, ['앗…', '']), say: 'mug5', at: 1.0, sfx: [['hit', 0], ['heart', 0.3, 1.2], ['no', 1.0, 1.6]], draw(g, t) { g.shake(t > 1 ? 30 * (1 - (t - 1) / 0.4) : 0); both(g, 'freeze7', t, { fr: 1, zoom: t < 1 ? 1 + t * 0.08 : 1.1 }); cap(g, t < 1 ? t : t - 1, t < 1 ? ['…', ''] : ['[걸렸다!]', '뒤로 돌아가기'], { col: '#FF6A6A' }); } },
    go('chant8', v ? 2.4 : 3, ['다시 [전력 질주!]', '']), fz('freeze9', 1.7, ['제발…', '']),
    { d: 3, sfx: [['tada', 1.3], ['up', 1.3, 0.7]], draw(g, t) { both(g, 'chant10', t); cap(g, t < 1.3 ? t : t - 1.3, t < 1.3 ? ['마지막 [한 걸음]', ''] : ['[살았다!]', '']); g.confetti(t - 1.3, { y: g.H * 0.4 }); } },
    { say: 'mug6', at: 0.2, pad: 0.8, sfx: [['boom', 0, 0.7]], draw(g, t) { g.fill(G0); [[0.18, '#fff'], [0.5, PK], [0.82, '#FFE14D']].forEach(([x, c], i) => { if (v) { const X = x * 1080, Y = 240; g.box(X - 70, Y - 70, 140, 140, i === 0 ? 70 : i === 1 ? 24 : 8, null, { line: c, lw: 16, a: 0 }); } }); g.end(t, { name: v ? ['무궁화 꽃이', '피었습니다'] : '무궁화 꽃이 피었습니다', top: '끝까지 살아남을 수 있어요?', say: ['카메라가 술래가 되는 몸놀이'], f: F, y: 0.35, btn: PK, btnc: '#fff', hero: [C, 'chant4', cam] }); } }];
  return { clips: [C], fonts: [F], qr: 'mugunghwa', music: 'mugung', scenes: s, mix: { app: 0.85, music: 0.5 }, shift: 110, thumb(g) { g.fill(G0); g.still('mugung_h', E.M.meta.mugung_h.marks.freeze5 + 20, { x: 640, y: 60, w: 600, h: 600, crop: cam, r: 40, line: '#FF2B2B', lw: 18 }); g.text('움직이면', 320, 230, 150, { f: F, wt: 400, max: 580 }); g.text('탈락', 320, 440, 260, { f: F, wt: 400, col: '#FF3B3B', st: '#fff', sw: 26 }); } };
};
