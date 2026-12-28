// 🎄 핀란드 산타 마을 풍경과 자리. 마을 틀(tour.js)이 불러요. 새 여행지는 이 파일과 course/tour/<이름>.js 를 본떠 만들어요
import { THREE, mat, G, put, disc, terrain, many } from '../scene.js';
import { prop, ferris } from '../lands.js';
import { rn, house, deer, deerAct, deerReact, lamp, forest, garland, mailbox, letter, lookout, aurora, snowfall, board } from './models.js';
export default {
  scene: { sky: ['#143B46', '#7FB3A6'], sun: [-20, 34, 26], area: 46, near: 62, far: 210 }, start: [0.4, 6], ends: [8, -36],
  // at 물건 · stand 아이가 서는 곳 · tag 이름표 자리 · near 가까이 볼 때 카메라(t: 휴대폰)
  stops: {
    deer: { at: [-3.4, -6.4], stand: [-0.35, -4.9], tag: [-3.4, 5.9, -6.4], near: { az: 0.12, el: 0.07, d: 7.6, x: 0.3, y: 2.1, z: -5 }, t: { az: 0.12, el: 0.07, d: 10, x: -1.8, y: 1, z: -5 } },
    work: { at: [8.4, -13], stand: [3.6, -9.6], tag: [7.6, 7.4, -11.6] },
    post: { at: [-4.1, -18.6], stand: [-1.7, -17.4], tag: [-7.6, 7.4, -20], near: { az: 0.22, el: 0.08, d: 9.5, x: -2.9, y: 2.5, z: -18 }, t: { az: 0.2, el: 0.08, d: 11.5, x: -3, y: 0.9, z: -18 } },
    play: { at: [10, -28], stand: [3.4, -24], tag: [9.6, 9.6, -27.5] },
    aurora: { at: [0, -44], stand: [-0.6, -33.6], tag: [0, 9.4, -44], fix: true, near: { az: 0.03, el: -0.17, d: 13, x: 1.6, y: 5.2, z: -35 }, t: { az: 0.03, el: -0.1, d: 16, x: 0, y: 3, z: -35 }, shot: { az: 0.03, el: -0.1, d: 20, x: -0.2, y: 3, z: -35 } },
  },
  build(S, E) {
    S.traverse((o) => { if (o.isHemisphereLight) { o.intensity = 2; o.color.set('#FFFFFF'); o.groundColor.set('#E9E2D6'); } if (o.isDirectionalLight) { o.intensity = 1.5; o.color.set('#FFE9CF'); } });
    disc(S, 190, '#FAFAF8'); put(S, new THREE.PlaneGeometry(5.4, 50), mat('#E0D6C2', { roughness: 1 }), 0, 0.03, -14, { r: [-Math.PI / 2, 0, 0], cast: false }); put(S, new THREE.CircleGeometry(6.4, 36), mat('#E0D6C2', { roughness: 1 }), 0, 0.035, -36, { r: [-Math.PI / 2, 0, 0], cast: false });
    terrain(S, 240, 60, 48, 12, (x, z) => Math.max(0, 1 - Math.pow((z + 92) / 27, 2)) * (15 + Math.sin(x * 0.07) * 6 + Math.sin(x * 0.17) * 2) - 0.4, () => '#DCE6E0', 0, -92);
    const H = (o, x, z, r, s = 1) => { const h = house(o); h.position.set(x, 0, z); h.rotation.y = r; h.scale.setScalar(s); S.add(h); return h; };
    H({ wall: '#B5503E', dark: '#8A3A2C' }, -9.8, -7.5, 0.9); H({ wall: '#B5503E', dark: '#8A3A2C', name: '만들기 공방', door: '#3F7D5C' }, 8.4, -13, -0.72, 1.05); H({ wall: '#A8653F', name: '산타 우체국', door: '#D9503C' }, -8.6, -21, 0.72, 1.05); H({ wall: '#8A5A3B', dark: '#6B432B' }, -9.6, -33, 0.75); H({ wall: '#A8653F' }, 9.6, -3, -0.85);
    const T = []; for (let i = 0; i < 74; i++) { const s = i % 2 ? 1 : -1; T.push([s * (15 + rn(i) * 34), 6 - rn(i + 50) * 66, 1.5 + rn(i + 9) * 1.3]); } for (let i = 0; i < 26; i++) T.push([(i - 13) * 5 + rn(i) * 3, -58 - rn(i + 5) * 9, 1.8 + rn(i + 8)]); T.push([5.2, -33, 1.5], [-5.4, -28, 1.25], [4.9, -18.5, 1.2], [-4.9, 1.6, 1.2]); forest(S, T);
    const D = deer(1.15); D.position.set(-3.4, 0, -6.4); D.rotation.y = 0.75; S.add(D); const D2 = deer(1); D2.position.set(-6.2, 0, -12.6); D2.rotation.y = 1.3; S.add(D2);
    many(S, G.box(0.16, 1.1, 0.16), '#8A5A3B', [[-6.6, -4], [-6.6, -7], [-6.6, -10]], ([x, z], _, d) => d.position.set(x, 0.55, z)); put(S, G.box(0.1, 0.12, 6.4), '#A9764A', -6.6, 0.85, -7); put(S, G.box(0.1, 0.12, 6.4), '#A9764A', -6.6, 0.45, -7);
    const food = new THREE.Group(); many(food, G.rock(0.17), mat('#B9C79A', { flatShading: true }), Array.from({ length: 16 }, (_, i) => i), (i, _, d) => d.position.set((rn(i) - 0.5) * 0.9, 0.12 + rn(i + 3) * 0.16, (rn(i + 6) - 0.5) * 0.7)); food.visible = false; S.add(food);
    const M = mailbox(); M.position.set(-4.1, 0, -18.6); M.rotation.y = 0.5; M.scale.setScalar(1.15); S.add(M); const Lt = letter(); Lt.visible = false; S.add(Lt);
    prop(S, 'snowman', 5.2, -5.8, 1.05, -0.6); prop(S, 'snowman', -5.6, -36.6, 1.6, 0.6); ferris(S, 10.4, -29, 0.95); const bd = board('놀이터', 2.8); bd.position.set(6, 1.6, -20.4); bd.rotation.y = -0.5; S.add(bd); put(S, G.box(0.18, 1.6, 0.18), '#4A3426', 6, 0.6, -20.5);
    const L = lookout(); L.position.set(0, 0, -44); S.add(L); garland(S, [-6, 6, -3], [6, 6, -4]); garland(S, [-6, 6.4, -15], [6, 6.4, -16]); garland(S, [-6, 6.6, -27], [6, 6.6, -28]);
    const lamps = [[-3.2, 0.5], [4.9, -1], [3.4, -9.6], [-3.2, -10.6], [3.2, -15], [-3.2, -23], [3.2, -21], [-3.2, -30]].map(([x, z]) => lamp(S, x, z)), R = deerReact(S, D), mark = board('북극권 도장', 1.9, '#FBD9C0'), V = (x, y, z) => new THREE.Vector3(x, y, z), sky = aurora(S), snow = snowfall(S); let eat = 0, mail = -1, from = null, pop = '', pt = 9; mark.position.set(-3.7, 3.5, -17.9); mark.rotation.y = 0.2; mark.visible = false; S.add(mark);
    return {
      lamps, turn: { deer: D },   // 손가락으로 돌려 보는 것
      // 누른 곳을 화면 가운데로([자리, 거리]) · 누르면 그것이 움직여요
      part: (k, n) => (k === 'deer' ? R.at(n) : k === 'post' ? (n === '산타 마을' ? [V(-6.8, 3.6, -18.6), 5] : [V(-3.8, n === '도장' ? 3.3 : 2.9, -17.9), 6]) : null),
      react(k, n) { if (k === 'deer') { eat = 0; R.go(n); } if (k === 'post') { pop = n; pt = 0; } },
      say(k, v) { if (k === 'aurora') sky.color(v || 'green'); },
      act(k, kid) { if (k === 'deer') { eat = 3.4; const a = D.rotation.y; food.position.set(D.position.x + Math.sin(a) * 2.75, 0, D.position.z + Math.cos(a) * 2.75); food.visible = true; } if (k === 'post') { pt = 9; mail = 0; from = [kid.position.x - 0.5, 2, kid.position.z - 0.4]; Lt.visible = true; } if (k === 'aurora') sky.dance(); },
      tick(dt, T, p) {
        lamps.forEach((l) => l.userData.tick(dt)); sky.tick(dt, T); snow.o.visible = !E.quiet; snow.o.position.set(p[0], 0, p[1] + 2); snow.tick(T); eat = Math.max(0, eat - dt); const e = Math.min(1, eat * 1.6, (3.4 - eat) * 1.8); deerAct(D, T, eat ? Math.max(0, e) : 0); R.tick(dt, T); deerAct(D2, T + 3); if (!eat) food.visible = false;
        pt += dt; const show = pt < 4 ? Math.min(1, pt * 5, (4 - pt) * 4) : 0; mark.visible = pop === '도장' && show > 0; mark.scale.setScalar(Math.max(0.01, show * (1 + Math.max(0, 0.35 - pt) * 1.5))); if (mail < 0) { Lt.visible = pop === '편지' && show > 0; if (Lt.visible) { Lt.position.set(-3.8, 3.5 + Math.sin(T * 3) * 0.12, -17.9); Lt.rotation.set(0, 0.2 + Math.sin(T * 2) * 0.35, 0); Lt.scale.setScalar(Math.max(0.01, show * 1.7)); } }
        if (mail >= 0) { mail += dt / 1.1; const t = Math.min(1, mail), s = Math.sin(0.5), c = Math.cos(0.5), x = -4.1 + s * 0.62, z = -18.6 + c * 0.62; Lt.position.set(from[0] + (x - from[0]) * t, from[1] + (2.25 - from[1]) * t + Math.sin(t * Math.PI) * 1.3, from[2] + (z - from[2]) * t); Lt.rotation.set(0, 0.5 + (1 - t) * 6, 0); Lt.scale.setScalar(1.2 - t * 0.35); if (t >= 1) { Lt.visible = false; mail = -1; } }
      },
    };
  },
};
