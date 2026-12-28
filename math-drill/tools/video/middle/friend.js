// 말랑 친구를 입체로 세워요. 앞 = +z, 발끝 = 0
import { THREE } from './teen.js';
const MO = {};
async function load(id, mood) { const j = await (await fetch(`/fr/${id}_${mood}.json`)).json(), b = await (await fetch(`/fr/${id}_${mood}.bin`)).arrayBuffer(), G = new THREE.Group(); let o = 0; G.rotation.z = -j.tilt * Math.PI / 180 * (mood === 'cheer' ? -0.8 : mood === 'wow' ? 0.3 : 1);
  for (const [mat, nv, ni] of j.parts) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, o, nv * 3), 3)); o += nv * 12; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(b, o, nv * 3), 3)); o += nv * 12; g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o, ni), 1)); o += ni * 4;
    let m; if (mat === 'fur') m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color(1.3, 1.28, 1.26) }); else if (mat === 'glint') m = new THREE.MeshBasicMaterial({ color: 0xffffff }); else { g.computeVertexNormals(); m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: { gloss: 0.3, eye: 0.15 }[mat] ?? 0.75, emissive: 0xffffff, emissiveIntensity: 0 }); }
    const q = new THREE.Mesh(g, m); q.castShadow = mat !== 'fur'; q.receiveShadow = false; G.add(q); } return G; }
export async function friend(id, moods) { const root = new THREE.Group(), sq = new THREE.Group(), F = {}; root.add(sq); for (const m of moods) { F[m] = MO[id + m] || await load(id, m); F[m].visible = m === moods[0]; sq.add(F[m]); }
  // mood 표정 · s 눌림(1보다 작으면 납작) · 숨쉬기는 t
  return { root, pose({ mood, s = 1, t = 0, lean = 0, turn = 0 }) { for (const m in F) F[m].visible = m === mood; const k = s * (1 + 0.012 * Math.sin(t * 3.1)); sq.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); sq.rotation.set(0, turn, lean); } }; }
