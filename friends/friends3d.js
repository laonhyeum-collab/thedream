// 🧸 말랑 친구를 게임에 세워요 — friends/3d/<친구>.bin (blender/build_friends.py 로 뽑은 입체)
//   const f = await friend3d('horang'); scene.add(f); f.mood('smile' | 'cheer' | 'cry');   발끝이 y 0, 앞이 +z, 키 1
//   움직임은 통통 뛰며 찌그러지는 것(말랑)으로 해요. 팔다리는 따로 움직이지 않아요
import * as THREE from '../games/entry-playground/vendor/three/three.module.min.js';
import { FRIENDS } from './friends.js';
const cache = {}, LUT = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
async function read(id) {
  const r = await fetch(new URL(`./3d/${id}.bin`, import.meta.url)); if (!r.ok) throw new Error('친구를 불러오지 못했어요'); const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), G = {}; let o = 4 + n;
  const take = (Type, len) => { const b = buf.slice(o, (o += len * Type.BYTES_PER_ELEMENT)); return new Type(b); };
  for (const [name, [nv, nt]] of Object.entries(head)) {
    const P = take(Int16Array, nv * 3), T = take(Uint16Array, nt), N = take(Int8Array, nv * 3), C = take(Uint8Array, nv * 3), p = new Float32Array(nv * 3), m = new Float32Array(nv * 3), c = new Float32Array(nv * 3);
    for (let k = 0; k < 3; k++) for (let i = 0; i < nv; i++) { p[i * 3 + k] = P[k * nv + i] / 8000; m[i * 3 + k] = N[k * nv + i] / 127; c[i * 3 + k] = LUT[C[k * nv + i]]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(T, 1)); G[name] = g;
  }
  G.down.computeBoundingBox(); G.size = G.down.boundingBox.getSize(new THREE.Vector3()); return G;
}
export async function friend3d(id) {
  if (!FRIENDS.some((f) => f.id === id)) id = FRIENDS[0].id;
  const G = await (cache[id] ||= read(id).catch((e) => { delete cache[id]; throw e; })), g = new THREE.Group(), soft = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, color: new THREE.Color(1.12, 1.12, 1.12), emissive: 0x1C1814 }), M = {}, k = 1 / G.size.y, bare = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 });
  for (const n in G) if (n !== 'size') { const m = (M[n] = new THREE.Mesh(G[n], n.startsWith('face') ? bare : soft)); m.castShadow = !n.startsWith('face'); m.scale.setScalar(k); g.add(m); }
  g.wide = G.size.x * k;
  g.mood = (m) => { const up = m === 'cheer', f = up ? 'face-cheer' : m === 'cry' ? 'face-cry' : 'face-smile'; for (const n in M) M[n].visible = n === f || n === (up ? 'up' : 'down'); };
  g.mood('smile'); return g;
}
