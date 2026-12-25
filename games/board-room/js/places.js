// 놀이 장소: 게임마다 이야기에 맞는 바닥·꾸밈·떠다니는 것을 골라요. 새 장소는 PLACES 에 한 줄만 더하면 돼요.
import { THREE, Many, paint, mat, mesh, rbox, rng } from '../../../hub/3d/stage.js';
import { M, fuse } from '../../../hub/3d/boardgame.js';
const PI = Math.PI, ball = (r) => new THREE.SphereGeometry(r, 18, 14), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 16) => new THREE.ConeGeometry(r, h, n), box = (w, h, d, q = 0.08) => rbox(w, h, d, q), blob = new THREE.IcosahedronGeometry(1, 3);

/** 꾸밈 하나 = [모양, 색, 위치] 목록 */
const PROPS = {
  tree: () => [[cyl(0.3, 0.45, 3), '#9A6A44', M(0, 1.5, 0)], [blob, '#6FAF5C', M(0, 4, 0, 0, 0, 0, 1.9)], [blob, '#86C06A', M(-1.2, 3.2, 0.4, 0, 0, 0, 1.3)], [blob, '#5C9E54', M(1.2, 3.4, 0.2, 0, 0, 0, 1.4)]],
  fruit: () => [...PROPS.tree(), ...[[-0.9, 3.6, 1.5], [0.6, 3.1, 1.6], [1.7, 3.9, 1.1], [0, 4.8, 1.6]].map(([x, y, z]) => [ball(0.3), '#F2803A', M(x, y, z)])],
  blossom: () => [[cyl(0.25, 0.42, 3), '#8A5E48', M(0, 1.5, 0)], [blob, '#F9C6CB', M(0, 4, 0, 0, 0, 0, 1.9)], [blob, '#FDDDDD', M(-1.3, 3.3, 0.4, 0, 0, 0, 1.3)], [blob, '#F3AEB8', M(1.2, 3.4, 0.2, 0, 0, 0, 1.4)]],
  pine: () => [[cyl(0.25, 0.35, 1.4), '#8A5E40', M(0, 0.7, 0)], [cone(1.8, 2.4), '#3F8A5C', M(0, 2.2, 0)], [cone(1.4, 2), '#4C9A68', M(0, 3.5, 0)], [cone(0.95, 1.7), '#5CAA76', M(0, 4.7, 0)]],
  snowpine: () => [...PROPS.pine(), [cone(1.05, 0.9), '#FFFFFF', M(0, 3.95, 0)], [cone(0.7, 0.9), '#FFFFFF', M(0, 5.15, 0)], [cone(1.45, 0.8), '#F4FAF8', M(0, 2.75, 0)]],
  palm: () => [...[0, 1, 2, 3].map((i) => [cyl(0.2, 0.28, 1.2), i % 2 ? '#B98352' : '#A87446', M(i * i * 0.1, 0.6 + i * 1.1, 0, 0, 0, -0.12 * i)]), ...[0, 1, 2, 3, 4, 5].map((i) => [new THREE.SphereGeometry(1, 14, 8), i % 2 ? '#58A65A' : '#6DB864', M(1 + Math.cos(i * 1.05) * 1.3, 4.8, Math.sin(i * 1.05) * 1.3, 0, -i * 1.05, -0.35, [1.6, 0.16, 0.45])]), [ball(0.3), '#8A5A34', M(1, 4.4, 0.3)]],
  cactus: () => [[new THREE.CapsuleGeometry(0.55, 2.6, 8, 16), '#5FA463', M(0, 1.7, 0)], [new THREE.CapsuleGeometry(0.3, 0.8, 6, 12), '#6FB46E', M(1, 2.2, 0)], [new THREE.CapsuleGeometry(0.3, 0.6, 6, 12), '#6FB46E', M(-1, 1.7, 0)], [cyl(0.2, 0.2, 1), '#6FB46E', M(0.6, 1.8, 0, 0, 0, PI / 2)], [cyl(0.2, 0.2, 1), '#6FB46E', M(-0.6, 1.4, 0, 0, 0, PI / 2)], [ball(0.28), '#F27F8D', M(0, 3.6, 0)]],
  rock: () => [[blob, '#B9AC98', M(0, 0.6, 0, 0.3, 0.4, 0, [1.5, 1, 1.2])], [blob, '#CABFAC', M(1.3, 0.35, 0.5, 0.3, 0.4, 0, [0.8, 0.6, 0.7])]],
  flower: () => [[-0.9, 0, '#F2787C'], [0, 0.6, '#FFD257'], [0.9, 0.1, '#FFFFFF'], [0.2, -0.7, '#F59A5B']].flatMap(([x, z, c]) => [[cyl(0.05, 0.05, 0.9, 6), '#5FA457', M(x, 0.45, z)], ...[0, 1, 2, 3, 4].map((i) => [ball(0.2), c, M(x + Math.cos(i * 1.26) * 0.25, 1, z + Math.sin(i * 1.26) * 0.25)]), [ball(0.18), '#F0A93A', M(x, 1.07, z)]]),
  mushroom: () => [[cyl(0.3, 0.4, 1), '#FFF3DE', M(0, 0.5, 0)], [new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI / 2), '#E25B49', M(0, 0.9, 0)], ...[[0, 0.98, 0], [0.6, 0.7, 0.3], [-0.5, 0.7, 0.45], [0.1, 0.65, 0.75]].map(([x, y, z]) => [ball(0.15), '#FFFFFF', M(x, 0.9 + y, z)])],
  shell: () => [[new THREE.SphereGeometry(0.8, 16, 10, 0, PI * 2, 0, PI / 2), '#F7B9A6', M(0, 0, 0, 0, 0, 0, [1, 0.6, 0.8])], [ball(0.3), '#FFE3CF', M(0, 0.2, 0.7)], [cyl(0.5, 0.5, 0.2, 5), '#F2A44A', M(1.6, 0.1, 0.4)]],
  umbrella: () => [[cyl(0.08, 0.08, 4.4), '#F6EAD2', M(0, 2.2, 0)], ...Array.from({ length: 8 }, (_, i) => [new THREE.ConeGeometry(2.6, 1.1, 3, 1, false, (i * PI) / 4, PI / 4), i % 2 ? '#FFF8E8' : '#EE6A55', M(0, 4.4, 0)])],
  tent: () => [[box(5, 2.6, 3.4), '#FFF3DB', M(0, 1.3, 0)], ...Array.from({ length: 7 }, (_, i) => [box(0.75, 0.25, 4.6), i % 2 ? '#FFFDF4' : '#E8654E', M(-2.25 + i * 0.75, 3, 0.4, 0.2)]), [box(4.6, 0.9, 0.5), '#C98A54', M(0, 0.6, 2)], [ball(0.35), '#F2A33C', M(-1.2, 1.3, 2)], [ball(0.35), '#E4573F', M(0, 1.3, 2)], [ball(0.35), '#77B255', M(1.2, 1.3, 2)]],
  crate: () => [[box(1.8, 1.4, 1.6), '#C98F56', M(0, 0.7, 0)], [box(1.9, 0.2, 1.7), '#A97040', M(0, 0.3, 0)], [box(1.9, 0.2, 1.7), '#A97040', M(0, 1.2, 0)], [box(1.3, 1, 1.2), '#D9A268', M(1.8, 0.5, 0.3, 0, 0.4)]],
  barrel: () => [[cyl(0.8, 0.7, 1.8, 20), '#B5753F', M(0, 0.9, 0)], [cyl(0.82, 0.82, 0.16, 20), '#6F6257', M(0, 0.5, 0)], [cyl(0.84, 0.84, 0.16, 20), '#6F6257', M(0, 1.4, 0)]],
  shelf: () => [[box(5, 5.4, 1), '#B27A4B', M(0, 2.7, 0)], ...[0.9, 2.5, 4.1].flatMap((y, k) => Array.from({ length: 9 }, (_, i) => [box(0.38, 1 + ((i * 7 + k * 3) % 4) * 0.1, 0.8, 0.04), ['#E2664F', '#F3B63F', '#5FA777', '#F6E6C8', '#E79A7A'][(i + k * 2) % 5], M(-2 + i * 0.5, y + 0.1, 0.35)]))],
  sofa: () => [[box(4.4, 1.1, 2, 0.3), '#E58F6B', M(0, 0.7, 0)], [box(4.4, 1.8, 0.7, 0.3), '#D97E5A', M(0, 1.7, -0.9)], [box(0.7, 1.6, 2, 0.25), '#D97E5A', M(-2.1, 1, 0)], [box(0.7, 1.6, 2, 0.25), '#D97E5A', M(2.1, 1, 0)], [box(1.1, 1.1, 0.4, 0.2), '#FFE3A3', M(-1, 1.7, -0.3, -0.2)]],
  plant: () => [[cyl(0.7, 0.5, 1.1, 20), '#D9764E', M(0, 0.55, 0)], ...Array.from({ length: 8 }, (_, i) => [new THREE.SphereGeometry(1, 12, 8), i % 2 ? '#5BA05E' : '#7ABB6D', M(Math.cos(i * 0.8) * 0.5, 2 + (i % 3) * 0.4, Math.sin(i * 0.8) * 0.5, Math.sin(i * 0.8) * 0.5, 0, -Math.cos(i * 0.8) * 0.5, [0.28, 1, 0.12])])],
  hay: () => [[cyl(1.1, 1.1, 1.8, 24), '#E9BE5A', M(0, 1.1, 0, 0, 0, PI / 2)], [cyl(0.7, 0.7, 1.84, 24), '#D6A544', M(0, 1.1, 0, 0, 0, PI / 2)]],
  barn: () => [[box(6, 4, 4), '#D2553F', M(0, 2, 0)], [box(6.6, 0.4, 3.2), '#FFF4E0', M(0, 4.6, 1.1, 0.7)], [box(6.6, 0.4, 3.2), '#8A4A38', M(0, 4.7, 1, 0.7)], [box(2, 2.6, 0.2), '#FFF4E0', M(0, 1.3, 2)], [box(1.7, 2.3, 0.3), '#B5432F', M(0, 1.2, 2)]],
  castle: () => [[box(6, 4, 3), '#E4D3B4', M(0, 2, 0)], ...[-3, 3].flatMap((x) => [[cyl(1.1, 1.2, 5.6, 20), '#EFE0C4', M(x, 2.8, 0.4)], [cone(1.5, 2.2, 20), '#D6604A', M(x, 6.6, 0.4)]]), ...[-1.8, -0.6, 0.6, 1.8].map((x) => [box(0.7, 0.8, 0.6), '#E4D3B4', M(x, 4.3, 1.3)]), [box(1.6, 2.4, 0.3, 0.5), '#8E5B38', M(0, 1.2, 1.5)]],
  column: () => [[box(2, 0.5, 2), '#EEE0C6', M(0, 0.25, 0)], [cyl(0.65, 0.75, 4.4, 20), '#F8EDD8', M(0, 2.6, 0)], [box(1.9, 0.5, 1.9), '#EEE0C6', M(0, 5, 0)]],
  boat: () => [[new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, PI / 2, PI / 2), '#D9604A', M(0, 1, 0, 0, 0, 0, [2.6, 1.2, 1.1])], [box(5, 0.2, 1.9, 0.6), '#F2D6A6', M(0, 1, 0)], [cyl(0.09, 0.09, 4.4), '#A9714A', M(0, 3.2, 0)], [new THREE.ConeGeometry(1.5, 3.2, 3), '#FFFBEF', M(0.6, 3.4, 0, 0, 0, 0, [1, 1, 0.15])]],
  hanok: () => [[box(9, 0.6, 4), '#D8C7A6', M(0, 0.3, 0)], [box(8, 3.4, 3), '#FFF7E6', M(0, 2.2, 0)], ...[-3.9, -1.3, 1.3, 3.9].map((x) => [box(0.35, 3.6, 0.35), '#B4794A', M(x, 2.2, 1.6)]), [box(2, 2.4, 0.15), '#5C9A78', M(0, 1.8, 1.55)], [box(2, 2.4, 0.15), '#5C9A78', M(-2.6, 1.8, 1.55)], [box(2, 2.4, 0.15), '#5C9A78', M(2.6, 1.8, 1.55)], ...Array.from({ length: 17 }, (_, i) => [cyl(0.32, 0.32, 5, 10), i % 2 ? '#7F8F81' : '#94A294', M(-4.8 + i * 0.6, 4.7, 0.6, 1.2)])],
  flask: () => [[box(4.4, 1.6, 1.8), '#F4E3C6', M(0, 0.8, 0)], [cone(0.7, 1.4, 20), '#EE7B5C', M(-1.2, 2.3, 0)], [cyl(0.18, 0.18, 0.8), '#FFFFFF', M(-1.2, 3, 0)], [cyl(0.25, 0.25, 1.6), '#6DB987', M(0.2, 2.4, 0)], [cyl(0.25, 0.25, 1.3), '#F3BE45', M(0.9, 2.3, 0)], [ball(0.6), '#F6A6A0', M(1.8, 2.2, 0)]],
  bus: () => [[box(4.6, 2.2, 2, 0.35), '#F5BE3F', M(0, 1.6, 0)], ...[-1.5, -0.4, 0.7].map((x) => [box(0.9, 0.8, 2.06, 0.15), '#FFF6DD', M(x, 2, 0)]), [box(0.8, 1.6, 2.06, 0.15), '#FFF6DD', M(1.7, 1.6, 0)], ...[-1.4, 1.4].map((x) => [cyl(0.5, 0.5, 2.2, 20), '#4B4039', M(x, 0.5, 0, PI / 2)])],
  bench: () => [[box(3.6, 0.25, 1), '#C98A55', M(0, 1, 0)], [box(3.6, 0.8, 0.2), '#C98A55', M(0, 1.7, -0.45, -0.15)], [box(0.25, 1, 0.9), '#6F6257', M(-1.4, 0.5, 0)], [box(0.25, 1, 0.9), '#6F6257', M(1.4, 0.5, 0)]],
  lantern: () => [[cyl(0.1, 0.12, 4), '#7A5238', M(0, 2, 0)], [box(1.4, 0.15, 0.15), '#7A5238', M(0.5, 3.9, 0)], [new THREE.SphereGeometry(0.6, 18, 14), '#F2714E', M(1.1, 3.1, 0, 0, 0, 0, [1, 1.15, 1])], [cyl(0.3, 0.3, 0.16), '#F6C445', M(1.1, 3.8, 0)], [cyl(0.3, 0.3, 0.16), '#F6C445', M(1.1, 2.4, 0)]],
};
/* g 바닥색 2개, k 바닥 무늬(plain 풀·모래 / wood 마루 / tile 네모 / rug 줄), far 하늘색, props, t 식탁 [윗면, 테두리], fly [모양, 색들] */
const PLACES = {
  meadow: { g: ['#A8D67C', '#96C76B'], far: '#E6F4D2', props: ['tree', 'flower', 'tree', 'bench', 'flower', 'mushroom'], t: ['#EBC690', '#8BAF5C'], fly: ['petal', ['#FFFFFF', '#FFE28A']] },
  orchard: { g: ['#BBD982', '#A9CB70'], far: '#F6F0CF', props: ['fruit', 'crate', 'fruit', 'hay', 'fruit', 'flower'], t: ['#EBB97C', '#7FA24F'], fly: ['petal', ['#F2A24A', '#8DB45C']] },
  spring: { g: ['#C5DE97', '#B4D186'], far: '#FFEFEA', props: ['blossom', 'flower', 'blossom', 'bench', 'blossom', 'rock'], t: ['#F9D6CE', '#D98F8F'], fly: ['petal', ['#F9BEC6', '#FFE1E1']] },
  beach: { g: ['#F7E2AE', '#F0D699'], far: '#D9F1E8', props: ['palm', 'umbrella', 'shell', 'boat', 'palm', 'crate'], t: ['#DDA66A', '#A9713F'], fly: ['petal', ['#FFFFFF', '#FFF4D0']] },
  desert: { g: ['#F0CB8D', '#E8BE7B'], far: '#FFEBC4', props: ['cactus', 'rock', 'cactus', 'tent', 'column', 'rock'], t: ['#F0B184', '#BC6C42'], fly: ['petal', ['#F8E0B0', '#F2C98A']] },
  snow: { g: ['#F7FAF7', '#EAF1EC'], far: '#E3EFEA', props: ['snowpine', 'rock', 'snowpine', 'lantern', 'snowpine', 'crate'], t: ['#E8B590', '#F4EEE2'], fly: ['snow', ['#FFFFFF']] },
  forest: { g: ['#8DB767', '#7CA85A'], far: '#D6E6BE', props: ['pine', 'mushroom', 'pine', 'rock', 'pine', 'flower'], t: ['#DEC594', '#5F8F5A'], fly: ['petal', ['#E9B24A', '#C8D77A']] },
  farm: { g: ['#C9D67B', '#B8C868'], far: '#FCEFC6', props: ['barn', 'hay', 'tree', 'crate', 'hay', 'flower'], t: ['#E2B774', '#B84E3A'], fly: ['petal', ['#FFE08A', '#FFFFFF']] },
  market: { g: ['#EBD3AC', '#DFC498'], k: 'tile', far: '#FCE7C8', props: ['tent', 'crate', 'tent', 'barrel', 'tent', 'lantern'], t: ['#F7CBA6', '#B84A36'], fly: ['petal', ['#F4B63E', '#EC6A53', '#77B36B']] },
  hanok: { g: ['#EAD6AE', '#E0C99C'], far: '#F8E9C9', props: ['hanok', 'fruit', 'lantern', 'barrel', 'blossom', 'rock'], t: ['#E9AC63', '#B1743C'], fly: ['petal', ['#F28A3A', '#E9B53C', '#8DB56A']] },
  castle: { g: ['#CBD59A', '#BCC98A'], far: '#F5EBD2', props: ['castle', 'column', 'tree', 'barrel', 'column', 'flower'], t: ['#E8C194', '#C2553F'], fly: ['petal', ['#F6C445', '#E2664F']] },
  library: { g: ['#D9A873', '#CD9A64'], k: 'wood', far: '#F7E6C6', wall: '#F3DFB8', props: ['shelf', 'sofa', 'shelf', 'plant', 'shelf', 'plant'], t: ['#A9C49A', '#8E5C38'], fly: ['dust', ['#FFF6D8']] },
  living: { g: ['#EBC898', '#E1BA86'], k: 'wood', far: '#FFF0DC', wall: '#FBE3C8', props: ['sofa', 'plant', 'shelf', 'plant', 'sofa', 'plant'], t: ['#F7E4C6', '#CFA069'], fly: ['dust', ['#FFFFFF']] },
  kitchen: { g: ['#FFF6E6', '#F6D9BE'], k: 'tile', far: '#FFF1DE', wall: '#FBD9BC', props: ['shelf', 'plant', 'crate', 'barrel', 'shelf', 'plant'], t: ['#E7A86C', '#B06B38'], fly: ['dust', ['#FFFFFF']] },
  lab: { g: ['#F4F0E0', '#E4E8D2'], k: 'tile', far: '#EFF5E6', wall: '#DDEBD2', props: ['flask', 'plant', 'shelf', 'flask', 'plant', 'shelf'], t: ['#CFE0B0', '#7FA86B'], fly: ['bubble', ['#A8DCC0', '#FBD07A', '#F5AE9E']] },
  street: { g: ['#DDD3C2', '#D0C5B2'], k: 'tile', far: '#FBEFD8', props: ['bus', 'tree', 'bench', 'tent', 'bus', 'tree'], t: ['#CDD3B4', '#D9A23C'], fly: ['petal', ['#FFFFFF', '#F3C65C']] },
  harbor: { g: ['#E9CFA0', '#DEC08C'], k: 'wood', far: '#DDF0E6', props: ['boat', 'barrel', 'crate', 'boat', 'lantern', 'barrel'], t: ['#BFDCC8', '#A8683C'], fly: ['petal', ['#FFFFFF']] },
  gym: { g: ['#EDB877', '#E5AC68'], k: 'wood', far: '#FFF0D4', wall: '#FCE9C9', props: ['bench', 'crate', 'bench', 'barrel', 'bench', 'plant'], t: ['#F6C9A2', '#C9603F'], fly: ['dust', ['#FFF4D0']] },
  sea: { g: ['#8FD6C4', '#7FCBB8'], far: '#D8F4EA', props: ['boat', 'rock', 'palm', 'boat', 'rock', 'palm'], t: ['#F3D79C', '#C99B58'], fly: ['bubble', ['#FFFFFF', '#D6F5EA']] },
  night: { g: ['#4C5B4A', '#445343'], far: '#2F3A3A', props: ['pine', 'lantern', 'pine', 'lantern', 'tree', 'lantern'], t: ['#CF9A6C', '#855433'], fly: ['bubble', ['#FFD97A', '#FFF2B8']], dark: true },
};
export const placeNames = Object.keys(PLACES);

export class Place {
  constructor(st) { this.st = st; this.g = new THREE.Group(); st.S.add(this.g); }
  set(name) {
    if (this.name === name) return; this.name = name; const p = PLACES[name] || PLACES.meadow, st = this.st, g = this.g; this.p = p;
    this.g.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); g.clear(); if (this.fly) { this.fly.o.removeFromParent(); this.fly.o.geometry.dispose(); }
    st.S.background = new THREE.Color(p.far); st.sun.color.set(p.dark ? 0xFFE0A8 : 0xFFF3DC); st.sun.intensity = p.dark ? 1.5 : 2.1; st.hemi.intensity = p.dark ? 1.05 : 1.7; st.hemi.groundColor.set(p.dark ? 0x8A7A58 : 0xF0DFC0);
    const [a, b] = p.g, r = rng(name.length * 31 + name.charCodeAt(0)), tex = paint(512, 512, (c) => {
      c.fillStyle = a; c.fillRect(0, 0, 512, 512);
      if (p.k === 'tile') { c.fillStyle = b; c.fillRect(0, 0, 256, 256); c.fillRect(256, 256, 256, 256); } else if (p.k === 'wood') for (let y = 0; y < 8; y++) { c.fillStyle = y % 2 ? b : a; c.fillRect(0, y * 64, 512, 64); c.fillStyle = 'rgba(110,60,20,.22)'; c.fillRect(0, y * 64, 512, 2); c.fillRect((y * 197) % 512, y * 64, 2, 64); }
      else for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? b : 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(16 + r() * 480, 16 + r() * 480, 3 + r() * 12, 2 + r() * 6, r() * 3, 0, 7); c.fill(); }
    }); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(p.k ? 12 : 9, p.k ? 12 : 9);
    this.floor = mesh(new THREE.PlaneGeometry(140, 140, 28, 28), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }), 0, -1.6, 0); this.floor.rotation.x = -PI / 2; this.floor.castShadow = false; g.add(this.floor);
    this.props = p.props.map((k, i) => { const o = mesh(fuse(PROPS[k]()), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })); o.position.y = -1.6; o.userData = { k, i }; g.add(o); return o; });
    if (p.wall) { this.wall = mesh(new THREE.PlaneGeometry(140, 24), mat(p.wall, { roughness: 1 }), 0, 10.4, 0); this.base = mesh(new THREE.BoxGeometry(140, 1, 0.3), mat(0xB98556), 0, -1.1, 0.2); g.add(this.wall, this.base); } else this.wall = null;
    const [kind, cs] = p.fly; this.kind = kind; const geo = kind === 'petal' ? new THREE.CircleGeometry(0.17, 8).scale(1, 0.6, 1) : new THREE.SphereGeometry(kind === 'dust' ? 0.05 : kind === 'snow' ? 0.09 : 0.14, 10, 8), n = kind === 'dust' ? 14 : 30;
    this.fly = new Many(st.S, geo, p.dark ? new THREE.MeshBasicMaterial({ color: 0xffffff }) : new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), n, false); this.seed = Array.from({ length: n }, (_, i) => { this.fly.color(i, cs[i % cs.length]); return [r() * 2 - 1, r() * 9, r(), r() * 6.3, 0.4 + r() * 0.5]; });
    this.box = null;
  }
  /** 놀이판 크기에 맞춰 둘레에 꾸밈을 놓아요 */
  fit(x0, x1, z0, z1) {
    this.box = [x0, x1, z0, z1]; this.still = false; const w = (x1 - x0) / 2, cx = (x0 + x1) / 2;
    const at = [[cx, z0 - 6.5, 1], [x0 - 3.2, z0 - 1.5, 0.95], [x1 + 3.6, z0 - 2.5, 1], [x0 - 4.2, z1 - 3, 0.9], [x1 + 4.4, z1 - 4, 1], [x0 - 7.5, z0 - 5.5, 1.05]]; this.props.forEach((o, i) => { const [x, z, s] = at[i]; o.position.x = x; o.position.z = z; o.scale.setScalar(s); o.rotation.y = i ? Math.sign(cx - x) * 0.25 : 0; }); if (this.wall) { this.wall.position.z = z0 - 8; this.base.position.z = z0 - 8; } void w;
  }
  move(t, calm) {
    if (!this.box || (calm && this.still)) return; this.still = true; const [x0, x1, z0, z1] = this.box, k = calm ? 0 : t, w = (x1 - x0) / 2, cx = (x0 + x1) / 2;
    this.seed.forEach(([a, y, z, q, v], i) => { const up = this.kind === 'bubble' || this.kind === 'dust', h = up ? ((y + k * v * 0.6) % 8) - 1.2 : 6.8 - ((y + k * v) % 8.2), s = a < 0 ? -1 : 1; this.fly.set(i, cx + s * (w + 0.9) + a * 5 + Math.sin(k * 0.9 + q) * 0.6, h, z0 - 3 + z * (z1 - z0 + 3), up ? 0 : k * v + q, up ? 0 : k * 0.7 + q, q); });
    this.props.forEach((o, i) => { if (['tree', 'fruit', 'blossom', 'palm', 'pine', 'flower', 'plant'].includes(o.userData.k)) o.rotation.z = Math.sin(k * 1.1 + i) * 0.018; else if (o.userData.k === 'boat') o.position.y = -1.6 + Math.sin(k * 1.4 + i) * 0.12; else if (o.userData.k === 'lantern') o.rotation.z = Math.sin(k * 1.6 + i) * 0.03; });
  }
}
