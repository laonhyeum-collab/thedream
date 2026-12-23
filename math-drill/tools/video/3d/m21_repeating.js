// 중2-1 1단원 「유리수와 순환소수」 입체 장면. b[i] = i번째 문장이 시작되는 때(초) — 대사는 ../say.js
import { THREE, COL, sm, mix, cl, pop, drop, show, mat, mesh, text, frac, rbox, block, sign, car, loco, chug, roll, track, world, kid, act, confetti, burst, camPath } from './lib3d.js';
const { R, G, Y, K } = COL;

// 피자 한 조각(중심이 뾰족한 끝)
function slice(i) {
  const g = new THREE.Group(), a = Math.PI / 6, e = Math.PI * 5 / 6, sec = (r) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(Math.cos(a) * r, Math.sin(a) * r); s.absarc(0, 0, r, a, e); s.lineTo(0, 0); return s; };
  const lay = (r, d, z, c, bev) => { const m = mesh(new THREE.ExtrudeGeometry(sec(r), { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 28 }), mat(c, { roughness: 0.6 })); m.rotation.x = -Math.PI / 2; m.position.y = z; g.add(m); };
  lay(1.34, 0.05, 0.02, 0xE3A85A, 0.02); lay(1.27, 0.02, 0.09, 0xC93F28, 0.015); lay(1.22, 0.035, 0.115, 0xFFD56B, 0.02);
  const cr = mesh(new THREE.TorusGeometry(1.32, 0.13, 14, 40, e - a), mat(0xD08B3E, { roughness: 0.75 })); cr.rotation.set(-Math.PI / 2, 0, a); cr.position.y = 0.12; g.add(cr);
  const at = (r, q) => [Math.cos(q) * r, 0.18, -Math.sin(q) * r];
  for (const [r, q] of [[0.52, 1.5], [0.95, 0.88], [0.98, 1.62], [0.92, 2.28]]) { const p = mesh(new THREE.CylinderGeometry(0.17, 0.175, 0.04, 24), mat(0xC8402F, { roughness: 0.45 }), ...at(r, q + i * 0.06)); g.add(p); for (let k = 0; k < 3; k++) p.add(mesh(new THREE.SphereGeometry(0.022, 8, 6), mat(0xF0B0A0), Math.cos(k * 2.1) * 0.08, 0.02, Math.sin(k * 2.1) * 0.08)); }
  for (const [r, q] of [[0.72, 1.18], [0.74, 2.0], [1.08, 1.3]]) { const l = mesh(new THREE.SphereGeometry(0.1, 14, 10), mat(0x4E9A47), ...at(r, q)); l.scale.set(1, 0.22, 0.55); l.rotation.y = q * 3 + i; g.add(l); }
  for (const [r, q] of [[0.62, 0.95], [0.32, 1.7], [1.05, 1.95], [0.8, 1.5]]) { const l = mesh(new THREE.SphereGeometry(0.1, 14, 10), mat(0xFFF0B8), ...at(r, q)); l.scale.y = 0.35; g.add(l); }
  return g;
}

function pizza() {
  const S = world({ seed: 3 }), T = new THREE.Group(); S.add(T);
  T.add(mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.14, 56), mat(0xC98B4F, { roughness: 0.6 }), 0, 0.98, 0), mesh(new THREE.TorusGeometry(2.33, 0.08, 10, 64), mat(0xA96E38), 0, 0.98, 0)); T.children[1].rotation.x = Math.PI / 2;
  T.add(mesh(new THREE.CylinderGeometry(0.22, 0.4, 1, 20), mat(0xA96E38), 0, 0.45, 0)); for (let i = 0; i < 5; i++) T.add(mesh(rbox(0.02, 4.2 - Math.abs(i - 2) * 0.7, 0.01, 0.004), mat(0xB57B42), -1.4 + i * 0.7, 1.055, 0)).children.at(-1).rotation.x = -Math.PI / 2;
  const tray = mesh(new THREE.CylinderGeometry(1.62, 1.55, 0.06, 56), mat(0xFFF8EC, { roughness: 0.3 }), 0, 1.09, 0); T.add(tray);
  const sl = [0, 1, 2].map((i) => { const g = slice(i), h = new THREE.Group(); h.add(g); h.rotation.y = (i * Math.PI * 2) / 3; h.position.y = 1.12; S.add(h); return { h, g }; });
  const ks = [[0, 0, -3.05, 0], [-2.95, 0, 0.1, 1.15], [2.95, 0, 0.1, -1.15]].map((p, i) => { const k = kid(i); k.position.set(p[0], 0, p[2]); k.rotation.y = p[3]; S.add(k); return k; });
  const q = text('1÷3', 0.95, K), eq = text('=0.', 0.95, K), th = [...Array(26)].map(() => { const d = text('3', 0.95, R); S.add(d); return d; }); S.add(q, eq);
  return { S, draw(t, b, D, cam) {
    const cut = sm(t, b[0] + 2, 1.2);
    sl.forEach(({ h, g }, i) => { g.position.set(0, 0, -cut * 0.3); g.position.y = Math.sin(cut * Math.PI) * 0.35; });
    ks.forEach((k) => act(k, t, t > b[2] ? 'cheer' : t > b[1] + 2 ? 'look' : 'idle'));
    q.position.set(-3.2, 3.95, -1.6); show(q, pop(t, b[1])); eq.position.set(-1.35, 3.95, -1.6); show(eq, pop(t, b[1] + 1.2));
    th.forEach((d, i) => { const at = b[1] + 1.7 + i * 0.27, u = i * 0.56, far = Math.max(0, u - 3.2); d.position.set(-0.35 + Math.min(u, 3.2) + far * 0.75, 3.95 + far * 0.22 + drop(t, at, 2.2, 0.6), -1.6 - far * 1.25); d.rotation.y = -Math.min(far * 0.4, 0.75); show(d, pop(t, at, 0.3)); });
    camPath(cam, t, [[0, 0.4, 4.3, 3.6, 0, 1.0, -0.1], [b[0] + 2, 0.2, 4.4, 4.6, 0, 1.0, -0.1], [b[1] + 0.4, -0.3, 3.7, 9.2, 0.2, 2.35, 0], [b[2], 0.2, 3.5, 9.4, 0.5, 2.45, 0], [D, 1.8, 3.6, 8.8, 1.2, 2.7, -0.5]], S);
  } };
}

function trains() {
  const S = world({ seed: 8, area: 17 }), A = new THREE.Group(), B = new THREE.Group(); S.add(track(120, 1.6), track(120, -2.6), A, B); A.position.z = 1.6; B.position.z = -2.6;
  const la = loco(G), lb = loco(R), ca = ['0', '.', '2', '5'].map((c, i) => { const k = car(c, i < 2 ? 0xE9A94B : G); k.position.x = 2 + i * 1.4; A.add(k); return k; }); la.position.x = 0.1; A.add(la);
  const end = sign('끝!', { w: 1.1, h: 0.8, bg: '#E0573F', fg: '#fff', post: 1.0 }); end.position.set(8.15, 1.7, 1.6); S.add(end);
  const cb = [...Array(44)].map((_, i) => { const k = car(i === 0 ? '0' : i === 1 ? '.' : '3', i < 2 ? 0xE9A94B : R); k.position.x = 2 + i * 1.4; B.add(k); return k; }); lb.position.x = 0.1; B.add(lb);
  const fa = frac('1', '4', 0.95, G), fb = frac('1', '3', 0.95, R), sa = sign('유한소수', { w: 2.7, h: 0.8, bg: '#3E9B5F', fg: '#fff' }), sb = sign('무한소수', { w: 2.7, h: 0.8, bg: '#E0573F', fg: '#fff' }); S.add(fa, fb, sa, sb);
  const k = kid(1), k2 = kid(3); k.position.set(-2.9, 0, 3.1); k.rotation.y = 0.5; k2.position.set(9.6, 0, 3.0); k2.rotation.y = -0.45; S.add(k, k2);
  return { S, draw(t, b, D, cam) {
    const v = sm(t, 0, 2.6), off = sm(t, b[1] - 0.5, 0.6), lv = Math.max(0, t - b[1] + 0.6), xa = mix(12, 0, 1 - (1 - v) ** 1.5) - lv * lv * 7; A.position.x = xa; [la, ...ca].forEach((c) => roll(c, xa)); chug(la, t, 1 - v * 0.8); A.visible = xa > -40;
    show(end, pop(t, b[0] + 2.6) * (1 - off)); fa.position.set(0.4, 3.75, 1.0); show(fa, pop(t, 0.3) * (1 - off)); sa.position.set(4.6, 3.3, 1.2); show(sa, pop(t, b[0] + 3.4) * (1 - off));
    const go = Math.max(0, t - b[1] + 1), xb = 14 - go * 3.1; B.position.x = Math.max(xb, -34); [lb, ...cb].forEach((c) => roll(c, xb)); chug(lb, t);
    fb.position.set(-0.4, 3.9, -3.2); show(fb, pop(t, b[1] + 0.2)); sb.position.set(2.6, 4.1, -3.2); show(sb, pop(t, b[1] + 3));
    act(k, t, t > b[0] + 2.8 && t < b[1] ? 'cheer' : 'idle'); act(k2, t, t > b[1] ? 'look' : 'idle');
    camPath(cam, t, [[0, 6.4, 2.6, 10.5, 3.4, 1.5, 0], [b[0] + 2.4, 3.2, 2.9, 11.6, 3.1, 1.95, 0], [b[1] - 0.2, 3.4, 2.9, 10.8, 3.2, 1.95, 0], [b[1] + 1.8, 2.2, 3.6, 7.6, 2.4, 2.45, -2.6], [b[1] + 4.2, 1.2, 3.5, 7.2, 2.6, 2.4, -2.8], [D, -3.6, 3.9, 2.6, 4.4, 1.9, -2.8]], S);
  } };
}

function bead() {
  const S = world({ seed: 5, bottom: '#FFF0CC' }), st = mesh(rbox(15, 0.5, 4.4, 0.2), mat(0xE8C48C), 0, 0.19, -0.4); S.add(st);
  const bl = ['0', '.', '2', '7', '2', '7', '2', '7'].map((c, i) => { const k = block(c, i < 2 ? 0xB98A5A : (i >> 1) % 2 ? G : Y, 1.1); S.add(k); return k; }), dots = text('…', 1.5, K); S.add(dots);
  const ring = new THREE.Group(), rm = mat(R, { emissive: R, emissiveIntensity: 0.25 }), fr = [[0, 0.78, 2.6, 0.14], [0, -0.78, 2.6, 0.14], [-1.3, 0, 0.14, 1.7], [1.3, 0, 0.14, 1.7]]; fr.forEach(([x, y, w, h]) => ring.add(mesh(rbox(w, h, 0.3, 0.06), rm, x, y, 0))); S.add(ring);
  const lab = sign('순환마디', { w: 2.5, h: 0.75, bg: '#E0573F', fg: '#fff' }); S.add(lab);
  const sh = new THREE.Group(), eq = text('=', 1.25, K), z = text('0.', 1.35, K), d2 = text('2', 1.35, R), d7 = text('7', 1.35, R), p = [0, 1].map(() => mesh(new THREE.SphereGeometry(0.17, 24, 18), mat(R, { roughness: 0.25 }))); sh.add(eq, z, d2, d7, ...p); S.add(sh); eq.position.x = -1.75; z.position.x = -0.6; d2.position.x = 0.45; d7.position.x = 1.3;
  const kd = kid(0), kd2 = kid(2); kd.userData.y = kd2.userData.y = 0.42; kd.position.set(-5.3, 0.42, 0.9); kd.rotation.y = 0.55; kd2.position.set(5.6, 0.42, 1.1); kd2.rotation.y = -0.55; S.add(kd, kd2); const bu = [burst(12), burst(12)]; S.add(...bu);
  return { S, draw(t, b, D, cam) {
    const up = sm(t, b[1] + 0.4, 0.9), back = sm(t, b[2], 0.9), lift = up * (1 - back) * 1.15, fly = sm(t, b[2], 1);
    bl.forEach((k, i) => { const at = 0.25 + i * 0.32, mine = i === 2 || i === 3; k.position.set(-3.9 + i * 1.16 + (i > 1 ? -0.1 : 0), 1.0 + drop(t, at, 6) + (mine ? lift : 0) + Math.abs(Math.sin(t * 4 - (i >> 1) * 1.1)) * 0.13 * sm(t, 3.2) * (1 - up), mine ? lift * 0.9 - fly * 1.2 : -fly * 1.2); k.visible = t > at; });
    dots.position.set(5.3, 0.9, -fly * 1.2); show(dots, pop(t, 3));
    ring.position.set(-1.1, 1.0 + lift, lift * 0.9 - fly * 1.2 + 0.1); show(ring, pop(t, b[1] + 1.1) * (1 - fly)); lab.position.set(-1.1, 2.3 + lift, 0.3 + lift * 0.6 - fly * 1.2); show(lab, pop(t, b[1] + 1.7) * (1 - fly));
    sh.position.set(-0.1, 3.6, 0.2); show(sh, pop(t, b[2] + 0.4) * 1.05);
    p.forEach((q, i) => { const at = b[2] + 2.5 + i * 0.75, f = drop(t, at, 3, 0.8), s = 1 + Math.sin(cl((t - at - 0.4) / 0.3) * Math.PI) * 0.35; q.position.set(i ? 1.3 : 0.45, 0.78 + f, 0); q.scale.set(s, 2 - s, s); q.visible = t > at; bu[i].position.set(-0.1 + (i ? 1.3 : 0.45), 4.4, 0.4); bu[i].userData.run(t, at + 0.42); });
    act(kd, t, t > b[2] + 3.5 ? 'cheer' : t > b[1] ? 'point' : 'look'); act(kd2, t, t > b[2] + 3.5 ? 'cheer' : 'look');
    camPath(cam, t, [[0, -3.4, 2.2, 7.6, -1.6, 1.4, 0], [2.6, 0.4, 2.7, 10.2, 0.2, 1.75, 0], [b[1], 0.2, 2.7, 9.8, 0, 1.75, 0], [b[1] + 1.4, -1.6, 2.7, 6.9, -0.9, 2.05, 0], [b[2], -1.2, 2.7, 7.3, -0.7, 2.05, 0], [b[2] + 1.3, 0.3, 3.3, 9.8, 0, 2.45, 0], [D, 0.6, 3.7, 8.3, 0.1, 2.75, 0]], S);
  } };
}

function gate() {
  const S = world({ seed: 11 }), road = mesh(rbox(26, 0.12, 3, 0.05), mat(0xEBCF9E, { roughness: 1 }), 0, 0.0, 0.4); S.add(road);
  const gt = new THREE.Group(), wall = mat(0xF6E3BF), brick = mat(0xD98A4A); gt.position.set(2.7, 0, 0); S.add(gt);
  for (const z of [-1.55, 2.0]) { gt.add(mesh(rbox(1.1, 3.1, 0.9, 0.1), wall, 0, 1.5, z), mesh(rbox(1.35, 0.3, 1.15, 0.08), brick, 0, 3.15, z), mesh(new THREE.ConeGeometry(0.8, 0.9, 4), mat(R), 0, 3.72, z)); gt.children.at(-1).rotation.y = Math.PI / 4; }
  gt.add(mesh(rbox(0.9, 0.75, 3.4, 0.1), wall, 0, 3.0, 0.2)); const bd = sign('2 · 5만 통과!', { w: 3.1, h: 0.78, bg: '#FFF8EC' }); bd.position.set(-0.3, 5.05, 0.2); bd.rotation.y = -0.45; gt.add(bd);
  const bar = new THREE.Group(); bar.position.set(-0.62, 1.05, 1.5); const pole = mesh(rbox(0.16, 0.16, 2.8, 0.06), mat(0xFFF8EC), 0, 0, -1.35); bar.add(pole); for (let i = 0; i < 4; i++) bar.add(mesh(rbox(0.18, 0.18, 0.34, 0.05), mat(R), 0, 0, -0.35 - i * 0.68)); gt.add(bar);
  const lamp = mesh(new THREE.SphereGeometry(0.24, 24, 18), new THREE.MeshStandardMaterial({ color: 0xDDCDB5, roughness: 0.2 }), -0.62, 3.05, 0.2); gt.add(lamp);
  const row = (n, cs, col) => cs.map((c) => { const k = block(c, c === '3' ? R : col, 0.98); S.add(k); return k; }), ra = row(0, ['2', '2', '5'], G), rb = row(1, ['2', '2', '3'], G);
  const F = [frac('6', '40', 0.92), frac('3', '20', 0.92), frac('5', '12', 0.92)], x20 = text('20=2×2×5', 0.8, K), x12 = text('12=2×2×3', 0.8, K); S.add(...F, x20, x12);
  const ok = sign('유한소수 0.15', { w: 3.2, h: 0.8, bg: '#3E9B5F', fg: '#fff' }), no = sign('순환소수 0.41666…', { w: 4, h: 0.8, bg: '#E0573F', fg: '#fff' }); S.add(ok, no); const kd = kid(1), k2 = kid(3); kd.position.set(-6.7, 0, -1.2); kd.rotation.y = 0.5; k2.position.set(5.3, 0, -1.5); k2.rotation.y = -0.6; S.add(kd, k2); const bu = burst(18), bm = burst(16, 0xF2A08F); S.add(bu, bm); const gl = new THREE.Color(0x59D07A), rl = new THREE.Color(0xFF5B45), of = new THREE.Color(0xDDCDB5);
  return { S, draw(t, b, D, cam) {
    const B = b[3], second = t > B - 0.1, sw = sm(t, b[1] + 1.3, 0.4);
    F[0].position.set(-4.3, 3.5, 0); show(F[0], second ? 0 : pop(t, b[1] - 0.2) * (1 - sw)); bu.position.set(-4.3, 3.5, 0.4); bu.userData.run(t, b[1] + 1.3); F[1].position.copy(F[0].position); show(F[1], second ? 0 : pop(t, b[1] + 1.5));
    x20.position.set(-1.35, 3.5, 0); show(x20, second ? 0 : pop(t, b[1] + 2.6)); F[2].position.set(-4.3, 3.5, 0); show(F[2], second ? pop(t, B) : 0); x12.position.set(-1.35, 3.5, 0); show(x12, second ? pop(t, B + 0.8) : 0);
    const run = (r, at0, at1, block3) => r.forEach((k, i) => { const j = 2 - i, inn = pop(t, at0 + i * 0.2), a = at1 + j * 0.32; let x = -3.4 + i * 1.12 + sm(t, a, 1.7) * 8.4, y = 0.56 + Math.abs(Math.sin(cl((t - a) / 1.7) * Math.PI * 3)) * 0.35, rz = 0;
      if (block3) { const hit = at1 + 0.95, v = cl((t - at1) / 0.95), bk = 1 - (1 - cl((t - hit) / 0.9)) ** 2; if (i === 2) { x = mix(-1.16, 1.35, v * v) - bk * 1.7; y = 0.56 + Math.sin(cl((t - hit) / 0.9) * Math.PI) * 0.9; rz = bk * Math.PI * 2; } else { x = -3.4 + i * 1.12 - (t > hit + 0.3 ? 0.25 * sm(t, hit + 0.4, 0.4) : 0); y = 0.56; } }
      k.position.set(x, y, 0.4); k.rotation.z = rz; show(k, inn * (x > 11 ? 0 : 1)); });
    run(ra, b[1] + 2.8, b[2] + 0.6, 0); run(rb, B + 1, B + 2.2, 1); if (second) ra.forEach((k) => { k.visible = false; }); else rb.forEach((k) => { k.visible = false; });
    const open = second ? 0 : sm(t, b[2] + 0.2, 0.5) * (1 - sm(t, B - 0.5, 0.4)); bar.rotation.x = open * 1.35; lamp.material.color.copy(second ? (t > B + 3.1 ? rl : of) : open > 0.2 ? gl : of); lamp.material.emissive.copy(lamp.material.color).multiplyScalar(second ? (t > B + 3.1 ? 0.6 : 0) : open > 0.2 ? 0.6 : 0); bm.position.set(1.9, 1, 1); bm.userData.run(t, B + 3.15);
    ok.position.set(6.3, 3.6, -0.6); ok.rotation.y = -0.2; show(ok, second ? 0 : pop(t, b[2] + 2)); no.position.set(-1.6, 2.1, -1.1); show(no, second ? pop(t, B + 4) : 0);
    act(kd, t, t > b[2] + 2 && !second ? 'cheer' : t < b[1] ? 'talk' : 'look'); act(k2, t, t > b[2] + 2 && !second ? 'cheer' : 'idle');
    camPath(cam, t, [[0, -4.4, 2.4, 6.5, -3.2, 1.7, -0.6], [b[1] - 0.3, -0.9, 3.3, 12.4, -0.6, 2.6, 0], [b[1] + 2.6, -1.1, 3.2, 12, -0.8, 2.6, 0], [b[2] + 0.4, -0.6, 3.2, 12, -0.3, 2.6, 0], [b[2] + 2.4, 2.6, 3.2, 12.4, 2.5, 2.55, 0], [B - 0.2, 2.5, 3.2, 12.4, 2.4, 2.55, 0], [B + 1, -1.1, 3.2, 12, -0.8, 2.6, 0], [B + 3.4, -0.8, 3, 11, -0.6, 2.45, 0], [D, -1, 3.1, 11.6, -0.7, 2.55, 0]], S);
  } };
}

function tails() {
  const S = world({ seed: 14, bottom: '#FFEFCF' });
  const shelf = (y, z) => { S.add(mesh(rbox(12.5, 0.24, 1.5, 0.08), mat(0xC98B4F), 1.2, y, z)); for (const x of [-4.4, 1.2, 6.8]) S.add(mesh(rbox(0.3, y + 0.06, 1.2, 0.05), mat(0xA96E38), x, y / 2 - 0.1, z)); }; shelf(2.55, -1.4); shelf(0.75, 0.4);
  const mk = (l, a, n) => { const L = text(l, 1.05, K); S.add(L); const H = [...a].map((c) => { const k = block(c, Y, 1); S.add(k); return k; }), D = [...'2727'].map((c) => { const k = block(c, R, 1); S.add(k); return k; }), e = text('…', 1.1, R), p = text('.', 1.5, K); S.add(e, p); return { L, H, D, e, p }; };
  const u = mk('100x=', '27'), d = mk('x=', '0'), X = 2.15, minus = text('−', 1.5, G); S.add(minus);
  const res = text('99x=27', 1.25, K), f1 = new THREE.Group(), a1 = text('x=', 1.15, K), a2 = frac('27', '99', 0.98, K), a3 = text('=', 1.15, K), a4 = frac('3', '11', 0.98, R); a1.position.x = -2.5; a2.position.x = -0.8; a3.position.x = 0.7; a4.position.x = 1.95; f1.add(a1, a2, a3, a4); const card = mesh(rbox(9.6, 4.5, 0.3, 0.3), mat(0xFFF8EC), 0, 0, -0.45); const board = new THREE.Group(); board.add(card, mesh(rbox(9.9, 4.8, 0.2, 0.34), mat(K), 0, 0, -0.6)); S.add(board, res, f1);
  const bs = [...Array(8)].map(() => { const z = burst(14); S.add(z); return z; }), kd = kid(2), k2 = kid(0); kd.position.set(-6.3, 0, 1.9); kd.rotation.y = 0.6; k2.position.set(7.9, 0, -0.2); k2.rotation.y = -0.6; S.add(kd, k2);
  return { S, draw(t, b, D, cam) {
    const gone = b[2] + 2.0;
    [[u, 3.2, -1.4, b[1] + 1.1], [d, 1.4, 0.4, 0.7]].forEach(([r, y, z, at], q) => {
      r.L.position.set(-3.15 + (q ? 0.95 : 0.15), y, z + 0.1); show(r.L, pop(t, at)); r.H.forEach((k, i) => { const n = r.H.length; k.position.set(X - 0.62 - (n - 1 - i) * 1.05 - 0.25, y + drop(t, at + 0.3 + i * 0.2, 3), z); k.visible = t > at + 0.3 + i * 0.2; });
      r.p.position.set(X - 0.16, y + 0.15, z + 0.2); show(r.p, pop(t, at + 0.6) * (1 - sm(t, gone, 0.3)));
      r.D.forEach((k, i) => { const a2 = at + 0.8 + i * 0.22, g = gone + i * 0.22, sh = cl((t - b[2] - 0.9) * 2) * (t < g ? 1 : 0); k.position.set(X + 0.62 + i * 1.05 + Math.sin(t * 38 + i) * 0.035 * sh, y + drop(t, a2, 3) + (q ? sm(t, g - 0.5, 0.5) * 0.55 : -sm(t, g - 0.5, 0.5) * 0.25), z + (q ? 0 : 0)); show(k, t > a2 ? 1 - sm(t, g, 0.18) : 0); bs[q * 4 + i].position.set(k.position.x, y, z + 0.5); bs[q * 4 + i].userData.run(t, g); });
      r.e.position.set(X + 5.0, y, z + 0.1); show(r.e, pop(t, at + 1.7) * (1 - sm(t, gone + 0.9, 0.2))); });
    minus.position.set(-3.95, 1.45, 1.0); show(minus, pop(t, b[2] + 0.2));
    board.position.set(0.8, 2.95, 1.5); show(board, pop(t, b[3] - 0.15)); res.position.set(0.8, 4.05, 1.55); show(res, pop(t, b[3] + 0.1)); f1.position.set(0.8, 2.2, 1.55); show(f1, t > b[3] + 1.6 ? 1 : 0); show(a1, pop(t, b[3] + 2)); show(a2, pop(t, b[3] + 2.4)); show(a3, pop(t, b[3] + 5)); show(a4, pop(t, b[3] + 5.3));
    act(kd, t, t > gone + 0.6 && t < b[3] ? 'cheer' : t < 3 ? 'talk' : 'look'); act(k2, t, (t > gone + 0.6 && t < b[3]) || t > b[3] + 5.5 ? 'cheer' : 'look');
    camPath(cam, t, [[0, -2.4, 2.3, 8, -0.6, 1.6, 0], [2.4, 0.9, 2.8, 12, 1.1, 2.1, 0], [b[1] + 1, 0.9, 3.3, 13, 1.1, 2.5, 0], [b[2] - 0.2, 0.9, 3.3, 12.8, 1.1, 2.5, 0], [b[2] + 1.6, 1.9, 3.2, 11.4, 1.7, 2.4, 0], [gone + 1.3, 1.2, 3.2, 12, 1.2, 2.4, 0], [b[3] + 0.6, 0.8, 3.1, 11.4, 0.8, 2.6, 0], [D, 1, 3.0, 10.2, 0.8, 2.65, 0]], S);
  } };
}

function finish() {
  const S = world({ seed: 20, top: '#9ED8EE', bottom: '#FFE9B8' }), bs = [['순환마디\n가장 짧은 되풀이', '#E0573F', -3.95, 1.0], ['유한소수\n기약분수 분모에 2·5뿐', '#3E9B5F', 0, 1.45], ['분수로 바꾸기\n곱해서 빼기', '#C9792A', 3.95, 1.0]].map(([s, c, x, h], i) => { const p = mesh(rbox(3.5, h, 2.2, 0.16), mat([0xF2B33D, 0xF7D58A, 0xF2B33D][i]), x, h / 2 - 0.05, -0.6), g = sign(s, { w: 3.6, h: 1.6, bg: '#FFF8EC', fg: c, edge: new THREE.Color(c).getHex() }); S.add(p, g); const k = kid([0, 1, 2][i]); k.userData.y = h - 0.05; k.position.set(x, h, -0.6); S.add(k); return { g, k, x, h }; });
  const cf = confetti(120); S.add(cf);
  return { S, draw(t, b, D, cam) {
    bs.forEach(({ g, k, x, h }, i) => { const v = pop(t, b[i] + 0.25); g.position.set(x, h + 3.35, -0.7); show(g, v); g.rotation.z = Math.sin(t * 1.6 + i) * 0.02; act(k, t, t > b[3] ? 'cheer' : t > b[i] && t < (b[i + 1] || 1e9) ? 'talk' : 'idle'); });
    cf.userData.run(t, t > b[3] ? 1 : 0);
    camPath(cam, t, [[0, -3.2, 3.2, 8.2, -3.4, 2.7, 0], [b[1] - 0.3, -2.9, 3.2, 8.2, -3.3, 2.7, 0], [b[1] + 0.9, 0, 3.4, 8.6, 0, 3.0, 0], [b[2] - 0.3, 0.2, 3.4, 8.6, 0.1, 3.0, 0], [b[2] + 0.9, 3.1, 3.2, 8.2, 3.4, 2.7, 0], [b[3] - 0.3, 2.9, 3.2, 8.2, 3.3, 2.7, 0], [b[3] + 1, 0, 3.1, 12.2, 0, 2.6, 0], [D, 0, 3.1, 11.8, 0, 2.6, 0]], S);
  } };
}
export default { name: '유리수와 순환소수', scenes: [pizza, trains, bead, gate, tails, finish] };
