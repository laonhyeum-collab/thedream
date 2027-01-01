// 🏁 말랑 경주의 효과 고르기: 코스마다 다른 빛·가루와 길 그림. 효과 부품은 hub/3d/alive.js 에 있어요
import { rn, canvas } from './kit.js';
import { leaf } from '../../../hub/3d/alive.js';
export { grain, scenery, shade, Air, Puff, Marks, tufts, shallows } from '../../../hub/3d/alive.js';
// 코스마다 다른 빛·결·가루. air: 하늘에서 날리는 것 · dust: 바퀴에서 나는 것 · mark: 바퀴 자국
export const MOOD = {
  island: { sun: [-150, 78, 70], light: '#FFE2B0', power: 4, hemi: ['#DCEFFA', '#DCE0A8', 1.3], disc: '#FFF6D8', ridge: [['#A9D3A6', '#CBE4CE', 15, 0.55], ['#C7E2D8', '#DDEFE6', 26, 0.5]], air: { n: 90, kind: 'leaf', cols: ['#F9B9C8', '#FFD3DC', '#FFFFFF'], size: 0.22, fall: 0.9, wind: [1.6, 0.6] }, dust: { col: ['#F3E3C0', '#FFFFFF'], size: 0.5, rate: 0.4 }, mark: { col: '#4A3A34', a: 0.32, always: false, life: 9 } },
  snow: { sun: [-150, 52, 50], light: '#FFD3A0', power: 3.6, hemi: ['#CFE3F2', '#C4D4E0', 1.3], disc: '#FFF3DE', ridge: [['#F7FBFF', '#A9C4D6', 62, 1], ['#FFFFFF', '#C6DAE6', 88, 1]], air: { n: 420, kind: 'dot', cols: ['#FFFFFF', '#F1F9FF'], size: 0.17, fall: 2.6, wind: [2.2, 0.8] }, dust: { col: ['#FFFFFF', '#EAF4FA'], size: 0.75, rate: 1.4 }, mark: { col: '#93AEC0', a: 0.62, always: true, life: 16 } },
  maple: { sun: [-160, 44, 36], light: '#FFB268', power: 4.4, hemi: ['#FFE3C6', '#C98F58', 1.2], disc: '#FFE2A6', ridge: [['#E09A55', '#F2C48A', 44, 1], ['#EFB880', '#FBDDB2', 70, 1]], air: { n: 150, kind: 'leaf', cols: ['#EE6A3A', '#F6A62F', '#D9482F', '#FFC93D'], size: 0.34, fall: 1.7, wind: [2.6, 1.2] }, dust: { col: ['#E9C791', '#F6DFB6'], size: 0.65, rate: 0.9, leaf: ['#EE6A3A', '#F6A62F', '#D9482F', '#FFC93D'] }, mark: { col: '#4A342A', a: 0.34, always: false, life: 9 } },
};
// 길 그림: 32m 를 한 장에. 알갱이, 바퀴가 다닌 자리, 가장자리에 쌓인 눈·낙엽·꽃잎
export function roadArt(Q, kind) {
  const W = 512, N = 1024; return canvas(W, N, (x) => {
    x.fillStyle = Q.road; x.fillRect(0, 0, W, N); for (const u of [170, 342]) { const g = x.createLinearGradient(u - 62, 0, u + 62, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, kind === 'snow' ? 'rgba(110,140,162,.34)' : 'rgba(50,34,28,.20)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(u - 62, 0, 124, N); }
    for (let i = 0; i < 5200; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.17)' : 'rgba(45,30,24,.13)'; const r = 1 + rn(i + 8) * 2.2; x.fillRect(rn(i) * W, rn(i + 5300) * N, r, r); } for (let i = 0; i < 46; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(50,34,28,.07)'; x.beginPath(); x.ellipse(rn(i) * W, rn(i + 9) * N, 14 + rn(i + 2) * 44, 10 + rn(i + 4) * 22, rn(i), 0, 7); x.fill(); }
    x.fillStyle = kind === 'snow' ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.8)'; for (let j = 0; j < 4; j++) for (const u of [180, 326]) x.fillRect(u, 40 + j * 256, 7, 120); x.fillRect(34, 0, 6, N); x.fillRect(472, 0, 6, N);
    for (const e of [0, 1]) for (let i = 0; i < 16; i++) { x.fillStyle = Q.edge[i % 2]; x.fillRect(e * 484, i * 64, 28, 64); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(e * 484, i * 64, 28, 5); x.fillStyle = 'rgba(60,40,30,.16)'; x.fillRect(e ? 484 : 25, i * 64, 3, 64); }
    if (kind === 'snow') for (let i = 0; i < 26; i++) { const e = i % 2, u = rn(i + 3) ** 2 * 64, y = rn(i + 21) * N, r = 12 + rn(i + 6) * 30; for (const v of [y, y - N, y + N]) { x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(e ? W - u : u, v, r * 0.7, r * 1.3, 0, 0, 7); x.fill(); } }
    else if (Q.litter !== false) for (let i = 0; i < (kind === 'maple' ? 130 : 46); i++) { x.save(); x.translate(i % 2 ? W - rn(i + 3) ** 2 * 190 : rn(i + 3) ** 2 * 190, 10 + rn(i + 21) * (N - 20)); x.rotate(rn(i) * 6.3); x.fillStyle = kind === 'maple' ? ['#EE7A44', '#F6B43C', '#D9543A'][i % 3] : ['#F9C3CF', '#FFE3E9'][i % 2]; leaf(x, kind === 'maple' ? 7 + rn(i) * 5 : 4 + rn(i) * 2); x.restore(); }
  });
}
