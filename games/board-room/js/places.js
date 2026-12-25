// 놀이 장소: 게임마다 looks.js 에 적은 바닥·소품·떠다니는 것을 펼쳐요.
import { THREE, Many, mesh, rng } from '../../../hub/3d/stage.js';
import { fuse } from '../../../hub/3d/boardgame.js'; import { PROPS } from './props.js'; import { ground } from './skins.js'; import { LOOKS } from './looks.js';

const PI = Math.PI;
export class Place {
  constructor(st) { this.st = st; this.g = new THREE.Group(); st.S.add(this.g); }
  set(name) {
    if (this.name === name) return; this.name = name; const p = LOOKS[name] || LOOKS.hedge, st = this.st, g = this.g; this.p = p;
    this.g.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); g.clear(); if (this.fly) { this.fly.o.removeFromParent(); this.fly.o.geometry.dispose(); }
    st.S.background = new THREE.Color(p.g[0]); st.sun.color.set(p.dark ? 0xFFE6BC : 0xFFFBF3); st.sun.intensity = p.dark ? 1.7 : 2.05; st.hemi.intensity = p.dark ? 1.3 : 1.75; st.hemi.groundColor.set(p.dark ? 0x9A9280 : 0xEFEBE0);
    const seed = [...name].reduce((s, c) => s * 7 + c.charCodeAt(0), 3) % 9973, r = rng(seed + 1), tex = ground(p.k, ...p.g, seed + 1); this.seedNo = seed + 1; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(17, 17);
    this.floor = mesh(new THREE.PlaneGeometry(140, 140, 28, 28), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }), 0, -1.6, 0); this.floor.rotation.x = -PI / 2; this.floor.castShadow = false; g.add(this.floor);
    this.props = p.props.filter((k) => PROPS[k]).map((k, i) => { const o = mesh(fuse(PROPS[k]()), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })); o.position.y = -1.6; o.userData = { k, i }; g.add(o); return o; });
    const [kind, cs] = p.fly; this.kind = kind; const geo = kind === 'petal' ? new THREE.CircleGeometry(0.17, 8).scale(1, 0.6, 1) : new THREE.SphereGeometry(kind === 'dust' ? 0.05 : kind === 'snow' ? 0.09 : 0.14, 10, 8), n = kind === 'dust' ? 14 : 30;
    this.fly = new Many(st.S, geo, p.dark ? new THREE.MeshBasicMaterial({ color: 0xffffff }) : new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), n, false); this.seed = Array.from({ length: n }, (_, i) => { this.fly.color(i, cs[i % cs.length]); return [r() * 2 - 1, r() * 9, r(), r() * 6.3, 0.4 + r() * 0.5]; });
    this.box = null;
  }
  /** 놀이판 크기에 맞춰 둘레에 꾸밈을 놓아요 */
  fit(x0, x1, z0, z1) {
    this.box = [x0, x1, z0, z1]; this.still = false; const w = (x1 - x0) / 2, cx = (x0 + x1) / 2;
    const at = [[cx, z0 - 6.5, 1], [x0 - 3.2, z0 - 1.5, 0.95], [x1 + 3.6, z0 - 2.5, 1], [x0 - 4.2, z1 - 3, 0.9], [x1 + 4.4, z1 - 4, 1], [x0 - 7.5, z0 - 5.5, 1.05]]; this.props.forEach((o, i) => { const [x, z, s] = at[i]; o.position.x = x; o.position.z = z; o.scale.setScalar(s); o.rotation.y = i ? Math.sign(cx - x) * 0.25 : 0; }); void w;
  }
  move(t, calm) {
    if (!this.box || (calm && this.still)) return; this.still = true; const [x0, x1, z0, z1] = this.box, k = calm ? 0 : t, w = (x1 - x0) / 2, cx = (x0 + x1) / 2;
    this.seed.forEach(([a, y, z, q, v], i) => { const up = this.kind === 'bubble' || this.kind === 'dust', h = up ? ((y + k * v * 0.6) % 8) - 1.2 : 6.8 - ((y + k * v) % 8.2), s = a < 0 ? -1 : 1; this.fly.set(i, cx + s * (w + 0.9) + a * 5 + Math.sin(k * 0.9 + q) * 0.6, h, z0 - 3 + z * (z1 - z0 + 3), up ? 0 : k * v + q, up ? 0 : k * 0.7 + q, q); });
    this.props.forEach((o, i) => { if (['tree', 'fruit', 'blossom', 'palm', 'pine', 'flower', 'plant'].includes(o.userData.k)) o.rotation.z = Math.sin(k * 1.1 + i) * 0.018; else if (o.userData.k === 'boat') o.position.y = -1.6 + Math.sin(k * 1.4 + i) * 0.12; else if (o.userData.k === 'lantern') o.rotation.z = Math.sin(k * 1.6 + i) * 0.03; });
  }
}
