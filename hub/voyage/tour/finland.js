// 🎄 핀란드 산타 마을: 큰 트리를 가운데 두고 둥글게 둘러선 열린 마을. 마을 틀(square.js)이 불러요
import { THREE, mat, G, put, many, bake } from '../scene.js';
import { prop, ferris } from '../lands.js';
import { rn, house, deer, deerAct, deerReact, lamp, forest, garland, mailbox, letter, lookout, aurora, snowfall, board, bigTree, sleigh } from './models.js';
import { smooth } from './field.js';
const R = 46, TOP = [0, -38], SLED = [-27, 20], POND = [24, 20, 9.5], LOOK = [0, -42];
const bump = (x, z, [a, b], h, r0, r1) => h * (1 - smooth(r0, r1, Math.hypot(x - a, z - b)));
const high = (x, z) => { const r = Math.hypot(x, z); return bump(x, z, TOP, 6, 7, 20) + bump(x, z, SLED, 4.6, 2, 14) + smooth(47, 84, r) * (13 + Math.sin(x * 0.09) * 4 + Math.sin(z * 0.11 + 1) * 4); };
// 가운데(트리)를 바라보는 방향과, 그 앞·옆 자리
const face = ([x, z]) => Math.atan2(-x, -z), front = (p, d, side = 0, f = face(p)) => [p[0] + Math.sin(f) * d + Math.cos(f) * side, p[1] + Math.cos(f) * d - Math.sin(f) * side];
const AT = { deer: [-23, 2], work: [28, -1], post: [-21, -21], play: [22, -23] }, MAIL = front(AT.post, 4.6, 2.2);
const near = (p, d, side, y, k, el = 0.07) => { const [x, z] = front(p, 1.3, side), [a, b] = front(p, 1.3, k[1]); return { near: { az: face(p) + 0.1, el, d, x, y, z }, t: { az: face(p) + 0.1, el, d: k[0], x: a, y: k[2], z: b } }; };
const HOUSES = [['work', { wall: '#B5503E', dark: '#8A3A2C', name: '만들기 공방', door: '#3F7D5C' }], ['post', { wall: '#A8653F', name: '산타 우체국', door: '#D9503C' }], [[-35, -9], { wall: '#8A5A3B', dark: '#6B432B' }], [[37, -13], { wall: '#A8653F' }], [[40, 8], { wall: '#B5503E', dark: '#8A3A2C' }], [[-39, 6], { wall: '#A8653F' }], [[-13, 39], { wall: '#B5503E', dark: '#8A3A2C' }], [[13, 39], { wall: '#8A5A3B', dark: '#6B432B' }]].map(([p, o]) => { const q = typeof p === 'string' ? AT[p] : p; return { p: q, o, f: face(q) }; });
const LAMPS = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [Math.sin(a) * 14, Math.cos(a) * 14]; });
const TREES = [[-9, 27, 1.5], [9.5, 27.5, 1.6], [-13, -31, 1.4], [13.5, -30, 1.5], [33, 3.5, 1.3], [-31, -16, 1.6], [30, -18, 1.4], [-18, 11, 1.2], [19, 8.5, 1.15], [-12, -24, 1.2], [37, 26, 1.7], [31, 33, 1.5], [-14, 31, 1.4]];
const PINE = Array.from({ length: 150 }, (_, i) => { const a = i / 150 * 6.2832 + rn(i) * 0.2, r = 49 + rn(i + 40) * 34; return [Math.sin(a) * r, Math.cos(a) * r, 1.6 + rn(i + 9) * 1.4]; });
const MEN = [[-11.5, 18.5], [33, 14], [-8, -29]];
export const field = {
  R, high,
  solids: [{ x: 0, z: 0, r: 4 }, ...HOUSES.flatMap(({ p, f }) => [-1.7, 1.7].map((k) => ({ x: p[0] + Math.cos(f) * k, z: p[1] - Math.sin(f) * k, r: 2.6 }))), ...LAMPS.map(([x, z]) => ({ x, z, r: 0.35 })), ...TREES.map(([x, z, s]) => ({ x, z, r: 0.75 * s })), ...MEN.map(([x, z]) => ({ x, z, r: 0.9 })),
    { x: AT.deer[0], z: AT.deer[1], r: 1.5 }, { x: MAIL[0], z: MAIL[1], r: 0.75 }, { x: AT.play[0], z: AT.play[1], r: 3.2 }, ...[[-2, -1.7], [2, -1.7], [-2, 1.7], [2, 1.7]].map(([a, b]) => ({ x: LOOK[0] + a, z: LOOK[1] + b, r: 0.25, y1: 11 }))],
  // 전망대 계단과 마루: 진짜로 올라가요
  floors: [{ x0: -0.95, x1: 0.95, z0: LOOK[1] + 2.2, z1: LOOK[1] + 6.9, y: (x, z) => 6 + Math.max(0, Math.min(1, (LOOK[1] + 6.9 - z) / 4.5)) * 5.75 }, { x0: -2.3, x1: 2.3, z0: LOOK[1] - 1.9, z1: LOOK[1] + 2.2, y: () => 11.75, rail: true }],
};
const STAIR = [[0, LOOK[1] + 7.6], [0, LOOK[1] + 2], [0, LOOK[1] + 0.4]];
function snowGround(S) {   // 눈밭 하나에 길과 언덕을 함께
  const W = 230, n = 116, g = new THREE.PlaneGeometry(W, W, n, n); g.rotateX(-Math.PI / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, high(a.getX(i), a.getZ(i))); g.computeVertexNormals();
  const c = document.createElement('canvas'), x = c.getContext('2d'), K = 1536 / W; c.width = c.height = 1536; x.fillStyle = '#F4F6F2'; x.fillRect(0, 0, 1536, 1536); x.scale(K, K); x.translate(W / 2, W / 2); x.lineCap = x.lineJoin = 'round';
  for (let i = 0; i < 260; i++) { x.fillStyle = i % 3 ? 'rgba(190,210,208,.17)' : 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse((rn(i) - 0.5) * W, (rn(i + 300) - 0.5) * W, 1.5 + rn(i + 7) * 5, 0.8 + rn(i + 8) * 2, rn(i) * 3, 0, 7); x.fill(); }
  const ways = [[[0, 11], [0, 41]], [[0, -11], [1.5, -20], [0, -30], [0, -35]], ...['deer', 'work', 'post', 'play'].map((k) => [front(AT[k], Math.hypot(...AT[k]) - 11), front(AT[k], 4.4)]), [[-9, 7], [-16, 14], [-22, 18]], [[9, 7], [14, 13], [17, 16]]], line = (w, col) => { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = w; for (const L of ways) { x.beginPath(); L.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); } x.beginPath(); x.arc(0, 0, 11.6 + w * 0.22, 0, 7); x.fill(); };
  line(5.4, '#D3C6AE'); line(4.4, '#E4D9C3'); x.fillStyle = '#D9CBB1'; for (let i = 0; i < 70; i++) { const t = i / 70 * 6.2832; for (const r of [7, 10.6]) { x.beginPath(); x.arc(Math.sin(t) * r, Math.cos(t) * r, 0.24, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = put(S, g, new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), 0, 0, 0, { cast: false }); return m;
}
export default {
  open: true, field, scene: { sky: ['#143B46', '#7FB3A6'], sun: [-20, 34, 26], area: 40, near: 70, far: 230 }, start: [0, 20], gate: [0, 21],
  ice: ([x, z]) => Math.hypot(x - POND[0], z - POND[1]) < POND[2] - 0.4,
  // at 물건 · stand 아이가 서는 곳 · via 계단 · tag 이름표 자리 · near 가까이 볼 때 카메라(t: 휴대폰)
  stops: {
    deer: { at: AT.deer, stand: front(AT.deer, 1.8, 3.1), tag: [AT.deer[0], 5.9, AT.deer[1]], ...near(AT.deer, 7.6, 3.4, 2.1, [10, 1.6, 1]) },
    work: { at: AT.work, stand: front(AT.work, 4.6), tag: [AT.work[0], 7.6, AT.work[1]] },
    post: { at: MAIL, stand: front(MAIL, 1.3, 2.3, face(AT.post)), tag: [AT.post[0], 7.6, AT.post[1]], ...(() => { const f = face(AT.post), [x, z] = front(MAIL, 0.6, 1.2, f), [a, b] = front(MAIL, 0.6, 0.5, f); return { near: { az: f, el: 0.08, d: 9.5, x, y: 2.5, z }, t: { az: f, el: 0.08, d: 13, x: a, y: 0.7, z: b } }; })() },
    play: { at: AT.play, stand: front(AT.play, 5), tag: [AT.play[0], 10.2, AT.play[1]] },
    aurora: { at: [0, -70], stand: STAIR[2], via: STAIR, tag: [0, 15.5, LOOK[1]], fix: true, near: { az: 0.03, el: -0.12, d: 11, x: 1.6, y: 15.6, z: LOOK[1] }, t: { az: 0.03, el: -0.08, d: 14, x: 0, y: 13.6, z: LOOK[1] } },
  },
  build(S, E) {
    S.traverse((o) => { if (o.isHemisphereLight) { o.intensity = 2.25; o.color.set('#F8FCFB'); o.groundColor.set('#E2DFD6'); } if (o.isDirectionalLight) { o.intensity = 2; o.color.set('#FFE4C2'); } });
    const land = snowGround(S), Y = (x, z) => high(x, z);
    put(S, new THREE.CylinderGeometry(POND[2], POND[2], 0.1, 48), mat('#A9D6D8', { roughness: 0.12, metalness: 0.1 }), POND[0], 0.02, POND[1], { cast: false }); many(S, G.rock(0.62), mat('#F7F6F0', { flatShading: true }), Array.from({ length: 34 }, (_, i) => i), (i, _, d) => { const a = i / 34 * 6.2832; d.position.set(POND[0] + Math.sin(a) * (POND[2] + 0.25), 0.05, POND[1] + Math.cos(a) * (POND[2] + 0.25)); d.scale.set(1.2, 0.55 + rn(i) * 0.3, 1.2); d.rotation.y = i; });
    for (const { p, o, f } of HOUSES) { const h = bake(house(o)); h.position.set(p[0], 0, p[1]); h.rotation.y = f; h.scale.setScalar(1.05); S.add(h); }
    forest(S, [...TREES, ...PINE].map(([x, z, s]) => [x, z, s, Y(x, z)])); const big = bigTree(S);
    const fd = face(AT.deer), D = deer(1.15); D.position.set(AT.deer[0], 0, AT.deer[1]); D.rotation.y = fd + 0.75; S.add(D); const D2 = deer(1), d2 = front(AT.deer, -4.6, -2.6); D2.position.set(d2[0], 0, d2[1]); D2.rotation.y = fd + 1.3; S.add(D2);
    const pen = Array.from({ length: 9 }, (_, i) => fd + Math.PI + (i - 4) * 0.3).map((a) => [AT.deer[0] + Math.sin(a) * 7.4, AT.deer[1] + Math.cos(a) * 7.4]); many(S, G.box(0.2, 1.2, 0.2), '#8A5A3B', pen, ([x, z], _, d) => d.position.set(x, Y(x, z) + 0.6, z)); for (const y of [0.45, 0.9]) many(S, G.box(0.1, 0.13, 2.3), '#A9764A', pen.slice(1).map((q, i) => [q, pen[i]]), ([a, b], _, d) => { d.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); d.rotation.y = Math.atan2(a[0] - b[0], a[1] - b[1]); });
    const food = new THREE.Group(); many(food, G.rock(0.17), mat('#B9C79A', { flatShading: true }), Array.from({ length: 16 }, (_, i) => i), (i, _, d) => d.position.set((rn(i) - 0.5) * 0.9, 0.12 + rn(i + 3) * 0.16, (rn(i + 6) - 0.5) * 0.7)); food.visible = false; S.add(food);
    const fp = face(AT.post), mr = fp + 0.25, M = mailbox(); M.position.set(MAIL[0], 0, MAIL[1]); M.rotation.y = mr; M.scale.setScalar(1.15); S.add(M); const Lt = letter(); Lt.visible = false; S.add(Lt); const slot = new THREE.Vector3(...((q) => [q[0], 2.25, q[1]])(front(MAIL, 0.62, 0, mr))), over = new THREE.Vector3(...((q) => [q[0], 3.5, q[1]])(front(MAIL, 0.7, 0.3, fp)));
    MEN.forEach(([x, z], i) => prop(S, 'snowman', x, z, 1.1 + i * 0.12, face([x, z]))); for (const g of S.children.slice(-MEN.length)) g.position.y += Y(g.position.x, g.position.z);
    const W = ferris(S, AT.play[0], AT.play[1], 1.05); W.rotation.y = face(AT.play); const bp = front(AT.play, 4.6, -4.4), bd = board('놀이터', 2.8); bd.position.set(bp[0], 1.7, bp[1]); bd.rotation.y = face(AT.play); S.add(bd); put(S, G.box(0.18, 1.6, 0.18), '#4A3426', bp[0], 0.6, bp[1]);
    const L = bake(lookout()); L.position.set(LOOK[0], 6, LOOK[1]); S.add(L); const sl = new THREE.Group(); put(sl, G.box(1.1, 0.14, 2.2), '#D9503C', 0, 0.5, 0); for (const k of [-1, 1]) { put(sl, G.box(0.1, 0.12, 2.6), '#4A3426', k * 0.42, 0.08, 0.1); for (const q of [-0.7, 0.7]) put(sl, G.box(0.1, 0.4, 0.1), '#4A3426', k * 0.42, 0.28, q); } sl.position.set(SLED[0], Y(...SLED), SLED[1]); sl.rotation.y = 2.3; S.add(sl);
    const gate = new THREE.Group(); for (const k of [-1, 1]) put(gate, G.box(0.5, 5.4, 0.5), '#8A5A3B', k * 3.6, 2.7, 0); put(gate, G.box(8.4, 0.5, 0.7), '#8A5A3B', 0, 5.4, 0); put(gate, G.box(8.8, 0.3, 0.9), '#F7F6F0', 0, 5.75, 0); const gb = board('산타 마을', 4.6); gb.position.set(0, 4.5, -0.1); gb.rotation.y = Math.PI; gate.add(gb); bake(gate); gate.position.set(0, 0, 38); S.add(gate);
    LAMPS.forEach(([x, z], i) => { const [a, b] = LAMPS[(i + 1) % 8]; garland(S, [x, 3.9, z], [a, 3.9, b], 13); garland(S, [x, 3.9, z], [x * 0.09, 9.6, z * 0.09], 15); });
    const lamps = LAMPS.map(([x, z]) => lamp(S, x, z)), RE = deerReact(S, D), mark = board('북극권 도장', 1.9, '#FBD9C0'), V = (x, y, z) => new THREE.Vector3(x, y, z), skies = [0, 2.1, -2.1].map((r) => { const g = new THREE.Group(); g.rotation.y = r; S.add(g); return aurora(g); }), snow = snowfall(S), fly = sleigh(S); let eat = 0, mail = -1, from = null, pop = '', pt = 9; mark.position.copy(over); mark.rotation.y = fp; mark.visible = false; S.add(mark);
    return {
      lamps, land, turn: { deer: D }, flat: { deer: fd + 0.75 },
      part: (k, n) => (k === 'deer' ? RE.at(n) : k === 'post' ? (n === '산타 마을' ? [V(AT.post[0], 3.6, AT.post[1]), 9] : [V(over.x, n === '도장' ? 3.3 : 2.9, over.z), 6]) : null),
      react(k, n) { if (k === 'deer') { eat = 0; RE.go(n); } if (k === 'post') { pop = n; pt = 0; } },
      say(k, v) { if (k === 'aurora') skies.forEach((s) => s.color(v || 'green')); },
      act(k, kid) { if (k === 'deer') { eat = 3.4; const a = D.rotation.y; food.position.set(D.position.x + Math.sin(a) * 2.75, 0, D.position.z + Math.cos(a) * 2.75); food.visible = true; } if (k === 'post') { pt = 9; mail = 0; from = kid.position.clone().add(V(0, 2, 0)); Lt.visible = true; } if (k === 'aurora') skies.forEach((s) => s.dance()); },
      tick(dt, T, p) {
        gate.visible = Math.hypot(E.cam.position.x, E.cam.position.z - 38) > 6.5;   // 카메라가 대문에 묻히지 않게
        lamps.forEach((l) => l.userData.tick(dt)); skies.forEach((s) => s.tick(dt, T)); snow.o.visible = !E.quiet; snow.o.position.set(p[0], Math.max(0, high(p[0], p[1]) - 1), p[1]); snow.tick(T); big.tick(T); fly.tick(T); eat = Math.max(0, eat - dt); const e = Math.min(1, eat * 1.6, (3.4 - eat) * 1.8); deerAct(D, T, eat ? Math.max(0, e) : 0); RE.tick(dt, T); deerAct(D2, T + 3); if (!eat) food.visible = false;
        pt += dt; const show = pt < 4 ? Math.min(1, pt * 5, (4 - pt) * 4) : 0; mark.visible = pop === '도장' && show > 0; mark.scale.setScalar(Math.max(0.01, show * (1 + Math.max(0, 0.35 - pt) * 1.5))); if (mail < 0) { Lt.visible = pop === '편지' && show > 0; if (Lt.visible) { Lt.position.copy(over); Lt.position.y += Math.sin(T * 3) * 0.12; Lt.rotation.set(0, fp + Math.sin(T * 2) * 0.35, 0); Lt.scale.setScalar(Math.max(0.01, show * 1.7)); } }
        if (mail >= 0) { mail += dt / 1.1; const t = Math.min(1, mail); Lt.position.lerpVectors(from, slot, t); Lt.position.y += Math.sin(t * Math.PI) * 1.3; Lt.rotation.set(0, mr + (1 - t) * 6, 0); Lt.scale.setScalar(1.2 - t * 0.35); if (t >= 1) { Lt.visible = false; mail = -1; } }
      },
    };
  },
};
