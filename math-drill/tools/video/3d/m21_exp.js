// 중2-1 2단원 앞부분 「지수법칙과 단항식의 계산」 입체 장면 — 대사는 ../say.js
import { THREE, COL, sm, mix, cl, pop, drop, show, mat, mesh, text, frac, rbox, block, sign, world, kid, act, burst, camPath as path3, rich, cue, plate, finale } from './lib3d.js';
const { R, G, Y, K } = COL, O = 0xE08A3C;
const put = (S, L) => L.map(([o, x, y, z = 0, ry = 0]) => { o.position.set(x, y, z); o.rotation.y = ry; S.add(o); return o; });
const camPath = (cam, t, K, S) => path3(cam, t, K.map(([a, x, y, z, ...r]) => [a, x, y, z * 1.17, ...r]), S);   // 양옆 아이들까지 다 보이게 조금 뒤에서
const kids = (S, L) => L.map(([i, x, z, ry]) => { const k = kid(i); k.position.set(x, 0, z); k.rotation.y = ry; S.add(k); return k; });
const table = (S, w, d = 2, y = 0.9, z = 0) => { S.add(mesh(rbox(w, 0.2, d, 0.08), mat(0xC98B4F), 0, y, z)); for (const x of [-w / 2 + 0.35, w / 2 - 0.35]) for (const q of [-d / 2 + 0.25, d / 2 - 0.25]) S.add(mesh(rbox(0.2, y, 0.2, 0.05), mat(0xA96E38), x, y / 2 - 0.05, z + q)); };

// 종이접기: 한 번 접을 때마다 겹이 두 배
function paper() {
  const S = world({ seed: 4 }); table(S, 7.4, 4.4); const TH = 0.055, top = 1.02, cols = [0xFFF8EC, 0xF7C95C];
  const pile = (w, d, n) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(mesh(rbox(w, TH * 0.92, d, 0.02), mat(cols[i % 2]), 0, TH * (i + 0.5), 0)); return g; };
  const F = [[5.6, 3.6, 1, 0], [2.8, 3.6, 2, 1], [2.8, 1.8, 4, 0]].map(([w, d, n, ax]) => { const s = new THREE.Group(), a = pile(ax ? w : w / 2, ax ? d / 2 : d, n), h = new THREE.Group(), c = pile(ax ? w : w / 2, ax ? d / 2 : d, n); if (ax) { a.position.z = d / 4; c.position.z = -d / 4; } else { a.position.x = -w / 4; c.position.x = w / 4; } c.position.y = -TH * n; h.position.y = TH * n; h.add(c); s.add(a, h); S.add(s); return { s, h, ax, w, d, n }; });
  const end = pile(1.4, 1.8, 8); S.add(end); const nums = ['2겹', '4겹', '8겹'].map((s) => { const o = text(s, 1.15, R); S.add(o); return o; });
  const tw = ['2', '×2', '×2'].map((s) => { const o = text(s, 1.15, O); S.add(o); return o; }), eq = rich('=2[R|^3]', 1.3), tag = sign('지수', { w: 1.3, h: 0.65, bg: '#E0573F', fg: '#fff' }), big = sign('지수법칙', { w: 4, h: 1.1, bg: '#F2A033' }); S.add(eq, tag, big);
  const ks = kids(S, [[0, -4.9, -0.3, 0.7], [1, 4.9, -0.3, -0.7]]), bu = burst(20); S.add(bu);
  return { S, draw(t, b, D, cam) {
    const at = [0.9, 2.8, 4.7].map((v) => b[0] + v * Math.min(1, (b[1] - b[0]) / 6.4)), v = at.map((a) => sm(t, a, 1));
    F.forEach((f, i) => { f.s.visible = (i === 0 || v[i - 1] >= 1) && v[i] < 1; f.s.position.set(i === 0 ? 0 : -1.4 * (1 - 0), top, i === 2 ? 0.9 : 0); f.s.position.x = [0, -1.4, -1.4][i]; const a = v[i] * Math.PI; if (f.ax) f.h.rotation.x = a; else f.h.rotation.z = a; });
    end.visible = v[2] >= 1; end.position.set(-2.1, top, 0.9); if (t > at[2] + 1) { const m = sm(t, at[2] + 1.05, 0.8); end.position.set(mix(-2.1, 0, m), top, 0.9); end.scale.setScalar(1 + m * 0.35); }
    nums.forEach((o, i) => { o.position.set(0, 3.25, -0.6); show(o, pop(t, at[i] + 0.8) * (1 - sm(t, i < 2 ? at[i + 1] : b[1] - 0.1, 0.3))); });
    tw.forEach((o, i) => { o.position.set([-2.75, -1.8, -0.55][i], 3.4, -0.6); show(o, pop(t, b[1] + 0.2 + i * 0.4)); }); eq.position.set(1.35, 3.4, -0.6); show(eq, pop(t, b[1] + 2.4)); tag.position.set(3.5, 4.1, -0.6); show(tag, pop(t, b[1] + 4.6)); const w = eq.userData.part[0]; w.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin((t - b[1] - 4.4) * 5)) * (t > b[1] + 4.4 ? 1 : 0));
    big.position.set(0, 5.0, -0.8); show(big, pop(t, b[2] + 1.6)); bu.position.set(0, 5, -0.4); bu.userData.run(t, b[2] + 1.6);
    ks.forEach((k) => act(k, t, t > b[2] + 1.5 ? 'cheer' : t > b[1] ? 'look' : 'idle'));
    camPath(cam, t, [[0, 0.5, 4.6, 7.6, 0, 1.4, 0], [b[1] - 0.2, 0.2, 4.1, 8, 0, 1.75, 0], [b[1] + 1.2, 0, 3.6, 9.6, 0, 2.5, 0], [b[2], 0.3, 3.5, 9.4, 0, 2.6, 0], [D, 0, 3.5, 11, 0, 3.0, 0]], S);
  } };
}

// a²×a³ : 두 줄이 만나 다섯
function join() {
  const S = world({ seed: 9, bottom: '#FFF0CC' }), st = mesh(rbox(13, 0.5, 3, 0.2), mat(0xE8C48C), 0, 0.2, 0); S.add(st);
  const A = [...Array(5)].map((_, i) => { const k = block('a', i < 2 ? O : G, 1.2); S.add(k); return k; }), x = text('×', 1.1, K), q = rich('[Y|a^2]×[G|a^3]', 1.35), r5 = rich('=[R|a^5]', 1.35), rule = plate(rich('a^2×a^3=a^{2+3}=[R|a^5]', 1.1), 1.45), n = [...'12345'].map((c) => { const o = text(c, 0.62, R); S.add(o); return o; });
  q.userData.part[0].children.forEach((m) => { m.material.color.setHex(O); }); const tag = sign('밑이 같으면 지수끼리 더하기', { w: 6.4, h: 0.95, bg: '#E0573F', fg: '#fff' }); put(S, [[x, -0.95, 1.05, 0.2], [q, -0.9, 4.1, -0.6], [r5, 2.45, 4.1, -0.6], [rule, 0, 3.05, 0], [tag, 0, 4.75, -0.6]]);
  const ks = kids(S, [[2, -6.8, -1.2, 0.5], [3, 6.8, -1.2, -0.5]]), bu = burst(18); S.add(bu);
  return { S, draw(t, b, D, cam) {
    const m = sm(t, b[1], 0.9), done = t > b[1] + 0.8;
    A.forEach((k, i) => { const x0 = i < 2 ? -3.4 + i * 1.3 : 0.75 + (i - 2) * 1.3, at = b[0] + (i < 2 ? 2.8 : 4.3) + (i % 2) * 0.25 + (i === 4 ? 0.5 : 0); k.position.set(mix(x0, -2.52 + i * 1.26, m), 1.06 + drop(t, at, 5) + (done ? Math.abs(Math.sin(t * 3.4 - i * 0.6)) * 0.1 : 0), 0); k.visible = t > at; });
    n.forEach((o, i) => { o.position.set(-2.52 + i * 1.26, 2.05, 0.1); show(o, pop(t, b[1] + 1 + i * 0.22) * (1 - sm(t, b[2], 0.3))); });
    cue(t, [[x, b[0] + 4.2, b[1]], [q, b[0] + 0.3, b[2]], [r5, b[1] + 2.2, b[2]], [rule, b[2] + 0.2], [tag, b[2] + 1]]); bu.position.set(0, 1.2, 0.8); bu.userData.run(t, b[1] + 0.75);
    ks.forEach((k) => act(k, t, t > b[2] + 1 ? 'cheer' : 'look'));
    camPath(cam, t, [[0, -1.6, 3.2, 9.6, -0.6, 2.4, 0], [b[1], 0.6, 3, 10, 0, 2.35, 0], [b[1] + 1.5, 0, 2.9, 9.4, 0, 2.4, 0], [b[2] + 1, 0, 3.0, 11, 0, 2.55, 0], [D, 0.4, 3.0, 10.6, 0, 2.55, 0]], S);
  } };
}

// (a²)³ : 두 개씩 든 상자 세 개
function groups() {
  const S = world({ seed: 13 }), st = mesh(rbox(13.4, 0.5, 3.2, 0.2), mat(0xE8C48C), 0, 0.2, 0); S.add(st);
  const T = [0, 1, 2].map((i) => { const g = new THREE.Group(), m = mat([O, G, Y][i]); g.add(mesh(rbox(2.9, 0.16, 1.5, 0.06), m, 0, 0.55, 0)); for (const z of [-0.72, 0.72]) g.add(mesh(rbox(2.9, 0.42, 0.12, 0.05), m, 0, 0.72, z)); for (const x of [-1.42, 1.42]) g.add(mesh(rbox(0.12, 0.42, 1.5, 0.05), m, x, 0.72, 0)); const bl = [-0.62, 0.62].map((x) => { const k = block('a', [O, G, Y][i], 1.1); k.position.set(x, 1.2, 0); g.add(k); return k; }); S.add(g); return { g, bl }; });
  const q = rich('([R|a^2])[G|^3]', 1.5), r = rich('=[R|a^6]', 1.5), rule = plate(rich('(a^2)^3=a^{2×3}=[R|a^6]', 1.1), 1.45), tag = sign('거듭제곱의 거듭제곱은 지수끼리 곱하기', { w: 7.6, h: 0.95, bg: '#3E9B5F', fg: '#fff' }), n = [...'123456'].map((c) => { const o = text(c, 0.6, R); S.add(o); return o; }), cap = ['1묶음', '2묶음', '3묶음'].map((s, i) => { const o = sign(s, { w: 1.5, h: 0.6 }); o.position.set((i - 1) * 3.5, 2.75, 0); S.add(o); return o; });
  put(S, [[q, -0.9, 4.3, -0.6], [r, 1.95, 4.3, -0.6], [rule, 0, 3.3, 0], [tag, 0, 4.9, -0.6]]); const ks = kids(S, [[1, -6.8, -1.2, 0.5], [0, 6.8, -1.2, -0.5]]);
  return { S, draw(t, b, D, cam) {
    T.forEach(({ g, bl }, i) => { const at = b[0] + 3 + i * 0.6; g.position.set((i - 1) * 3.5, drop(t, at, 5), 0); g.visible = t > at; bl.forEach((k, j) => { k.position.y = 1.2 + (t > b[1] ? Math.sin(cl((t - b[1] - 0.3 - (i * 2 + j) * 0.25) / 0.45) * Math.PI) * 0.5 : 0); }); });
    n.forEach((o, i) => { o.position.set(((i >> 1) - 1) * 3.5 + (i % 2 ? 0.62 : -0.62), 2.2, 0.1); show(o, pop(t, b[1] + 0.4 + i * 0.25) * (1 - sm(t, b[2], 0.3))); });
    cap.forEach((o, i) => show(o, pop(t, b[0] + 3.5 + i * 0.6) * (1 - sm(t, b[1], 0.3))));
    cue(t, [[q, b[0] + 0.3, b[2]], [r, b[1] + 2.9, b[2]], [rule, b[2] + 0.2], [tag, b[2] + 1]]); ks.forEach((k) => act(k, t, t > b[2] + 1 ? 'cheer' : t < b[1] ? 'talk' : 'look'));
    camPath(cam, t, [[0, 0, 3.8, 8.6, 0, 3.0, 0], [b[0] + 3, 0, 3.4, 11, 0, 2.5, 0], [b[1], 0.5, 3.4, 10.8, 0, 2.5, 0], [b[1] + 2.4, -0.4, 3.2, 10.2, 0, 2.5, 0], [D, 0, 3.2, 11.3, 0, 2.65, 0]], S);
  } };
}

// a⁵÷a² : 위아래에서 두 개씩 펑
function cancel() {
  const S = world({ seed: 17, bottom: '#FFEFCF' }); const bar = mesh(rbox(7.6, 0.26, 1.5, 0.1), mat(0xC98B4F), 0, 2.45, 0); S.add(bar); for (const x of [-3.9, 3.9]) S.add(mesh(rbox(0.28, 4.4, 0.9, 0.1), mat(0xA96E38), x, 2.1, 0)); const low = mesh(rbox(7.6, 0.26, 1.5, 0.1), mat(0xC98B4F), 0, 0.72, 0); S.add(low);
  const U = [...Array(5)].map(() => block('a', O, 1.15)), L = [...Array(2)].map(() => block('a', G, 1.15)), bs = [0, 1, 2, 3].map(() => burst(14)); S.add(...U, ...L, ...bs);
  const q = rich('[Y|a^5]÷[G|a^2]', 1.15), a3 = rich('=[R|a^3]', 1.15), r1 = rich('a^5÷a^2=a^{5−2}=[R|a^3]', 0.92), r2 = rich('a^2÷a^5=', 0.92), f = frac('1', 'a', 0.8, R), sup = text('3', 0.5, R); q.userData.part[0].children.forEach((m) => m.material.color.setHex(O)); f.children[1].position.x = -0.12; sup.position.set(0.27, -0.2, 0); f.add(sup);
  const brd = mesh(rbox(8.6, 3.5, 0.3, 0.3), mat(0xFFF8EC), 0, 0, -0.5), board = new THREE.Group(); board.add(brd, mesh(rbox(8.9, 3.8, 0.2, 0.34), mat(K), 0, 0, -0.65)); put(S, [[board, 0, 3.3, 1.7], [r1, 0, 4.2, 1.8], [r2, -0.75, 2.6, 1.8], [f, 1.75, 2.6, 1.8], [q, -0.8, 5.2, 0], [a3, 2.2, 5.2, 0]]); const ks = kids(S, [[3, -5.7, 0.6, 0.6], [2, 5.7, 0.6, -0.6]]);
  return { S, draw(t, b, D, cam) {
    const at = b[1] + 1; const go = (k, i, y) => { const h = at + i * 0.8, sh = t > h - 0.5 && t < h ? Math.sin(t * 40) * 0.04 : 0; k.position.x += sh; k.visible = k.visible && t < h; };
    U.forEach((k, i) => { const a = b[0] + 2.6 + i * 0.18, m = i > 1 ? sm(t, at + 1.9, 0.7) : 0; k.position.set(-2.6 + i * 1.3 - m * 1.3, 3.17 + drop(t, a, 4), 0); k.visible = t > a; if (i < 2) go(k, i); });
    L.forEach((k, i) => { const a = b[0] + 3.8 + i * 0.18; k.position.set(-2.6 + i * 1.3, 1.44 + drop(t, a, 0.9), 0); k.visible = t > a; go(k, i); });
    bs.forEach((z, i) => { z.position.set(-2.6 + (i % 2) * 1.3, i < 2 ? 3.17 : 1.44, 0.6); z.userData.run(t, at + (i % 2) * 0.8); });
    cue(t, [[q, b[0] + 0.4, b[2]], [a3, b[1] + 3.6, b[2]], [board, b[2] - 0.1], [r1, b[2] + 0.2], [r2, b[2] + 3], [f, b[2] + 3.6]]); ks.forEach((k) => act(k, t, t > at + 1.6 && t < b[2] ? 'cheer' : 'look'));
    camPath(cam, t, [[0, -1, 3.6, 9.6, 0, 3.2, 0], [b[1], 0.5, 3.4, 11, 0, 3.0, 0], [b[1] + 1.6, -0.6, 3.3, 9.8, -0.4, 2.9, 0], [b[2], 0.3, 3.4, 11, 0, 3.0, 0], [b[2] + 1, 0, 3.3, 11.4, 0, 2.9, 0], [D, 0.3, 3.3, 10.8, 0, 2.95, 0]], S);
  } };
}

// (2x)³ : 선물 상자 셋에서 2와 x가 모두 세 번
function gift() {
  const S = world({ seed: 21 }), st = mesh(rbox(13.4, 0.5, 3.6, 0.2), mat(0xE8C48C), 0, 0.2, 0); S.add(st);
  const B = [0, 1, 2].map((i) => { const g = new THREE.Group(), m = mat([R, G, Y][i]), w = mat(0xFFF8EC), box = mesh(rbox(1.9, 1.3, 1.5, 0.1), m, 0, 1.1, 0), lid = new THREE.Group(); lid.add(mesh(rbox(2.05, 0.3, 1.65, 0.08), m), mesh(rbox(0.3, 0.32, 1.68, 0.04), w, 0, 0.005, 0)); for (const s of [-1, 1]) { const q = mesh(new THREE.TorusGeometry(0.2, 0.07, 10, 22), w, s * 0.2, 0.3, 0); q.rotation.z = s * 0.6; lid.add(q); } g.add(box, mesh(rbox(0.3, 1.31, 1.53, 0.04), w, 0, 1.1, 0), lid); S.add(g); return { g, lid }; });
  const T = [0, 1, 2].map(() => block('2', O, 1.1)), X = [0, 1, 2].map(() => block('x', G, 1.1)); S.add(...T, ...X); const m1 = [0, 1].map(() => text('×', 0.6, K)), m2 = [0, 1].map(() => text('×', 0.6, K)); S.add(...m1, ...m2);
  const q = rich('([Y|2][G|x])[R|^3]', 1.4), e8 = plate(rich('=8', 1.05, O)), ex = plate(rich('=x^3', 1.05, G)), res = rich('([Y|2][G|x])^3=[Y|8][G|x^3]', 1.35), no = new THREE.Group(), nt = rich('2x^3', 0.95), c1 = mesh(rbox(2.4, 0.16, 0.2, 0.06), mat(R), 0, 0, 0.2), c2 = c1.clone(); c1.rotation.z = 0.5; c2.rotation.z = -0.5; no.add(nt, c1, c2); [q, res].forEach((o) => o.userData.part.filter((_, i) => i === 0 || (o === res && i === 2)).forEach((p) => p.children.forEach((m) => m.material.color.setHex(O))));
  put(S, [[q, 0, 4.6, -0.8], [e8, -0.0, 3.0, 0.2], [ex, 5.4, 3.0, 0.2], [res, -0.6, 4.75, -0.6], [no, 4.7, 4.75, -0.6]]); const ks = kids(S, [[0, -6.8, -1.2, 0.5], [1, 6.8, -1.2, -0.5]]);
  return { S, draw(t, b, D, cam) {
    const op = b[0] + 3, mv = sm(t, b[1] + 0.2, 1.1);
    B.forEach(({ g, lid }, i) => { const a = b[0] + 1 + i * 0.5; g.position.set((i - 1) * 3.6, drop(t, a, 5), 0); show(g, t > a ? 1 - sm(t, b[1], 0.4) : 0); const o = sm(t, op + i * 0.25, 0.6); lid.position.set(o * 0.9, 1.85 + o * 0.5, -o * 0.9); lid.rotation.z = -o * 1.1; });
    T.forEach((k, i) => { const v = sm(t, op + 0.3 + i * 0.25, 0.7); k.position.set(mix((i - 1) * 3.6 - 0.6, -4.9 + i * 1.75, mv), mix(1.2, 2.95, v) - mv * 1.9 + Math.sin(mv * Math.PI) * 0.8, mix(0, 0.3, v)); show(k, v); });
    X.forEach((k, i) => { const v = sm(t, op + 0.3 + i * 0.25, 0.7); k.position.set(mix((i - 1) * 3.6 + 0.6, 1.4 + i * 1.75, mv), mix(1.2, 2.95, v) - mv * 1.9 + Math.sin(mv * Math.PI) * 0.8, mix(0, 0.3, v)); show(k, v); });
    [...m1, ...m2].forEach((o, i) => { o.position.set((i < 2 ? -4.02 : 2.28) + (i % 2) * 1.75, 1.05, 0.4); show(o, pop(t, b[1] + 1.4)); }); e8.position.set(-3.15, 2.45, 0.2); ex.position.set(3.15, 2.45, 0.2);
    const no0 = (b[2] || D) - 2.4; cue(t, [[q, b[0] + 0.3, b[1] + 0.1], [e8, b[1] + 1.8], [ex, b[1] + 2.3], [res, b[1] + 2.9], [no, no0]]); ks.forEach((k) => act(k, t, t > b[1] + 3 && t < no0 ? 'cheer' : 'look'));
    camPath(cam, t, [[0, -0.6, 3.6, 10, 0, 2.8, 0], [op, 0, 3.6, 11.4, 0, 2.6, 0], [b[1], 0.4, 3.5, 11.2, 0, 2.7, 0], [b[1] + 1.6, 0, 3.3, 12, 0, 2.6, 0], [D, 0.5, 3.3, 11.6, 0.1, 2.7, 0]], S);
  } };
}

// 단항식의 곱셈·나눗셈
function mono() {
  const S = world({ seed: 24, bottom: '#FFF0CC' }), st = mesh(rbox(13.4, 0.5, 3.2, 0.2), mat(0xE8C48C), 0, 0.2, 0); S.add(st);
  const src = [['3', O, -4.6], ['x', G, -3.3], ['x', G, -2.0], ['4', O, 0.6], ['x', G, 1.9], ['y', R, 3.2]].map(([c, col, x]) => { const k = block(c, col, 1.15); S.add(k); return { k, x }; }), dst = [-4.6, -0.9, 0.35, -3.3, 1.6, 4.6], mul = text('×', 1, K);
  const q = rich('3x^2×4xy', 1.3), r12 = plate(text('12', 1.05, O)), r3 = plate(rich('x^3', 1.05, G)), ry = plate(text('y', 1.05, R)), res = rich('=[Y|12][G|x^3][R|y]', 1.3); res.userData.part[0].children.forEach((m) => m.material.color.setHex(O));
  const s1 = sign('계수끼리', { w: 1.9, h: 0.62, bg: '#E08A3C', fg: '#fff' }), s2 = sign('문자끼리', { w: 1.9, h: 0.62, bg: '#3E9B5F', fg: '#fff' });
  const board = new THREE.Group(); board.add(mesh(rbox(10, 3.4, 0.3, 0.3), mat(0xFFF8EC), 0, 0, -0.5), mesh(rbox(10.3, 3.7, 0.2, 0.34), mat(K), 0, 0, -0.65)); const d0 = rich('8a^3÷2a=', 0.92), f = new THREE.Group(), fu = rich('8a^3', 0.9), fl = rich('2a', 0.9), d1 = rich('=[R|4a^2]', 0.95); fu.position.y = 0.62; fl.position.y = -0.58; f.add(fu, fl, mesh(rbox(2.2, 0.1, 0.2, 0.04), mat(K)));
  put(S, [[q, -1.7, 4.6, -0.6], [res, 2.55, 4.6, -0.6], [mul, -0.7, 1.1, 0.2], [r12, -3.95, 2.55, 0], [r3, 0.35, 2.55, 0], [ry, 4.6, 2.55, 0], [s1, -3.95, 3.5, 0], [s2, 2.0, 3.5, 0], [board, 0, 3.1, 1.6], [d0, -2.55, 3.15, 1.65], [f, 0.95, 3.15, 1.65], [d1, 3.3, 3.15, 1.65]]); const ks = kids(S, [[2, -6.8, -1.2, 0.5], [3, 6.8, -1.2, -0.5]]);
  return { S, draw(t, b, D, cam) {
    const mv = sm(t, b[0] + 3.2, 1.2); src.forEach(({ k, x }, i) => { const a = b[0] + 0.7 + i * 0.22; k.position.set(mix(x, dst[i], mv), 1.04 + drop(t, a, 5) + Math.sin(mv * Math.PI) * (0.6 + (i % 3) * 0.5), Math.sin(mv * Math.PI) * (i % 2 ? 0.7 : -0.5)); k.visible = t > a; });
    cue(t, [[q, b[0] + 0.3, b[2] - 0.2], [mul, b[0] + 1.6, b[0] + 3.1], [s1, b[0] + 4.3, b[1]], [s2, b[0] + 4.8, b[1]], [r12, b[1] + 0.8, b[2] - 0.2], [r3, b[1] + 3, b[2] - 0.2], [ry, b[1] + 4.6, b[2] - 0.2], [res, b[1] + 5.2, b[2] - 0.2], [board, b[2] - 0.1], [d0, b[2] + 0.3], [f, b[2] + 1.4], [d1, b[2] + 4.2]]);
    ks.forEach((k) => act(k, t, (t > b[1] + 5 && t < b[2]) || t > b[2] + 4.2 ? 'cheer' : 'look'));
    camPath(cam, t, [[0, -1, 3.2, 10.4, 0, 2.6, 0], [b[0] + 4, 0, 3.2, 11.2, 0, 2.5, 0], [b[1] + 2, 0.4, 3.1, 10.8, 0, 2.6, 0], [b[2], 0, 3.1, 11.4, 0, 2.65, 0], [D, 0.2, 3.1, 10.4, 0, 2.75, 0]], S);
  } };
}

// a²+a³ 은 못 합쳐요: 밀어도 튕겨 나와요
function careful() {
  const S = world({ seed: 27 }), st = mesh(rbox(13.4, 0.5, 3.2, 0.2), mat(0xE8C48C), 0, 0.2, 0); S.add(st);
  const mk = (n, c) => { const g = new THREE.Group(); g.add(mesh(rbox(n * 1.2 + 0.3, 0.18, 1.5, 0.06), mat(0xA96E38), 0, 0.55, 0)); for (let i = 0; i < n; i++) { const k = block('a', c, 1.1); k.position.set((i - (n - 1) / 2) * 1.18, 1.22, 0); g.add(k); } S.add(g); return g; }, a = mk(2, O), c = mk(3, G), plus = text('+', 1.3, K), bu = burst(20, 0xF2A08F); S.add(bu);
  const q = rich('a^2+a^3', 1.4), ne = rich('≠[R|a^5]', 1.4), s1 = sign('조심!', { w: 1.9, h: 0.8, bg: '#E0573F', fg: '#fff' }), s2 = sign('동류항이 아니에요', { w: 4.6, h: 0.9, bg: '#FFF8EC' }); put(S, [[q, -1.3, 4.4, -0.6], [ne, 2.35, 4.4, -0.6], [plus, 0, 1.25, 0.2], [s1, -4.9, 4.5, -0.6], [s2, 0, 3.05, -0.4]]); const ks = kids(S, [[1, -6.8, -1.2, 0.5], [0, 6.8, -1.2, -0.5]]);
  return { S, draw(t, b, D, cam) {
    const h = b[1] + 1.6, v = cl((t - b[1] - 0.8) / 0.8), bk = 1 - (1 - cl((t - h) / 0.8)) ** 3, m = v * v * (t < h ? 1 : 1 - bk); a.position.set(-2.6 + m * 0.95, drop(t, b[0] + 1.2, 5), 0); c.position.set(3.0 - m * 0.95, drop(t, b[0] + 1.8, 5), 0); a.visible = t > b[0] + 1.2; c.visible = t > b[0] + 1.8; a.rotation.z = t > h ? Math.sin((t - h) * 14) * 0.08 * (1 - bk) : 0; c.rotation.z = -a.rotation.z; bu.position.set(0, 1.4, 0.8); bu.userData.run(t, h);
    cue(t, [[s1, b[0] + 0.3], [q, b[0] + 2.2], [plus, b[0] + 2.4, b[1] + 0.7], [ne, h + 0.2], [s2, h + 1.6]]); ks.forEach((k) => act(k, t, t < b[1] ? 'talk' : 'look'));
    camPath(cam, t, [[0, -1.6, 3.4, 10.6, -0.6, 2.7, 0], [b[1], 0, 3.2, 11.4, 0, 2.6, 0], [h, 0.3, 3, 10.2, 0, 2.5, 0], [D, 0, 3.2, 11, 0, 2.65, 0]], S);
  } };
}
export default { name: '지수법칙과 단항식의 계산', scenes: [paper, join, groups, cancel, gift, mono, careful, () => finale(31, [['곱하면 더하기\n나누면 빼기', '#E0573F'], ['거듭제곱의 거듭제곱\n지수끼리 곱하기', '#3E9B5F'], ['단항식은\n계수끼리 · 문자끼리', '#C9792A']])] };
