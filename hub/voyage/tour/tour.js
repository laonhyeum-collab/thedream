// 🚪 로그인 뒤 마을 입구 · 보는 곳을 알려 주는 고리 · 친구 이름표. 걸어 다니는 틀은 square.js 예요
import { THREE, makeScene } from '../scene.js';
import { kid, act } from '../../3d/kid.js';
// 로그인 화면 뒤의 마을 입구
export function entrance(box, place, tall) {
  const [gx, gz] = place.gate || [0, 0], up = place.open ? 0.1 : 0, E = makeScene(box, { ...place.scene, fov: tall ? 52 : 44, cam: tall ? { az: 0.05, el: 0.12 + up, d: 17, x: gx, y: 0.4, z: gz + 3 } : { az: 0.05, el: 0.1 + up, d: 16, x: gx + (innerWidth / innerHeight < 1.45 ? 3.6 : 2.4), y: 3.7, z: gz + 4 } }); if (!E) return null; const W = place.build(E.S, E), L = [[0, '#D9503C', -1.2, 2.6], [3, '#3F9A6A', 0.6, 2.2]].map(([i, c, x, z]) => { const k = kid(i, c); k.position.set(gx + x, 0, gz + z); k.rotation.y = 0.1; k.scale.setScalar(1.05); E.S.add(k); return k; });
  W.lamps.forEach((l) => l.userData.set(true, true)); E.onFrame = (dt, T) => { W.tick(dt, T, [gx, gz + 2]); L.forEach((k, i) => act(k, T + i, i ? 'idle' : 'cheer')); }; return E;
}
// 어디를 보는지 알려 주는 노란 고리
export function marker(S) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 10, 48), new THREE.MeshBasicMaterial({ color: '#FFD23D', transparent: true, depthTest: false, fog: false })); let t = 0, r = 1; m.visible = false; m.renderOrder = 9; S.add(m);
  m.userData = { on(p, size) { m.position.copy(p); r = size; t = 0; m.visible = true; }, tick(dt, cam) { if (!m.visible) return; t += dt; m.quaternion.copy(cam.quaternion); m.scale.setScalar(r * (1 + Math.max(0, 1 - t * 2.5) * 1.2 + Math.sin(t * 5) * 0.05)); m.material.opacity = Math.min(1, t * 4); if (t > 3.5) m.visible = false; } }; return m;
}
export function nameTag(text) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 320; c.height = 80; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const draw = () => { x.clearRect(0, 0, 320, 80); x.font = '46px Jua, sans-serif'; const w = Math.min(312, x.measureText(text).width + 44); x.fillStyle = '#FFF8EC'; x.strokeStyle = '#4A3426'; x.lineWidth = 6; x.beginPath(); x.roundRect(160 - w / 2, 5, w, 70, 24); x.fill(); x.stroke(); x.fillStyle = '#4A3426'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 160, 43, 280); t.needsUpdate = true; }; draw(); document.fonts?.load('46px Jua', text).then(draw).catch(() => {});
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false })); s.scale.set(2.5, 0.625, 1); s.position.y = 2.85; return s;
}
