// 학년마다 다른 그림 재료. 길의 규칙은 같고, 지워진 땅·길·그리는 도구의 모습만 달라요
// off: 지워진 물건 색 · ground: 지워진 땅 · edge: 테두리 · dots: 점선 · road(x): 길 그림(192×1024) · pen(b): 길을 그리는 도구
import { T, rn, add, cyl, ball, cone, box, tor } from '../../../../hub/3d/toy.js';
import { c, POP } from '../tone.js';
const grainy = (x, a, b, n = 900) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 3 ? a : b; x.fillRect(rn(i) * 192, rn(i + 3) * 1024, 3 + rn(i + 5) * 16, 3); } };
export const ART = {
  paper: { off: '#F1EDE4', ground: '#FBF8F1', edge: '#E4DAC6', dots: '#B9A88A',
    road(x) { x.fillStyle = '#F2B632'; x.fillRect(0, 0, 192, 1024); x.fillStyle = '#FFD76A'; x.fillRect(64, 0, 64, 1024); x.fillStyle = '#4A2A1A'; for (let i = 0; i < 40; i++) { const l = i % 10 ? (i % 5 ? 18 : 28) : 40; x.fillRect(0, i * 25.6, l, 4); x.fillRect(192 - l, i * 25.6, l, 4); } },
    pen(b) { add(b, cone(0.28, 0.8, 8), c.dark, 0, 0.4, 0, [Math.PI, 0, 0]); add(b, new T.CylinderGeometry(1.1, 0.28, 2.4, 6), '#F9DDB2', 0, 2, 0); add(b, new T.CylinderGeometry(1.1, 1.1, 13, 6), '#E5483A', 0, 9.7, 0); add(b, cyl(1.16, 1.16, 1.2, 20), '#F1E4CB', 0, 16.7, 0); add(b, cyl(1.1, 1.1, 1.5, 20), POP.king, 0, 18, 0); } },
  board: { off: '#7E9A8B', ground: '#37574C', edge: '#8A5A36', dots: '#E9F0E4',
    road(x) { x.fillStyle = '#F3EBD6'; x.fillRect(0, 0, 192, 1024); grainy(x, 'rgba(255,255,255,.35)', 'rgba(180,150,110,.35)'); x.fillStyle = '#E58A4A'; for (let i = 0; i < 8; i++) x.fillRect(88, i * 128 + 20, 16, 74); },
    pen(b) { add(b, cyl(1.3, 0.9, 0.8, 24), '#FFFDF5', 0, 0.4, 0); add(b, cyl(1.3, 1.3, 9, 24), '#FFFDF5', 0, 5.2, 0); add(b, cyl(1.5, 1.5, 4, 24), c.orange, 0, 8.4, 0); } },
  // 1학년: 스케치북과 크레파스
  book: { off: '#EFE6D6', ground: '#F8EFDC', edge: '#D9603F', dots: '#C9AE86',
    road(x) { ['#E5553F', '#F0913A', '#F7C93B', '#6FAE52'].forEach((k, i) => { x.fillStyle = k; x.fillRect(i * 48, 0, 48, 1024); }); grainy(x, 'rgba(255,246,222,.4)', 'rgba(120,60,20,.14)', 1500); },
    pen(b) { add(b, cyl(1.5, 0.7, 2, 26), '#E5553F', 0, 1, 0); add(b, cyl(1.5, 1.5, 2, 26), '#E5553F', 0, 3, 0); add(b, cyl(1.66, 1.66, 9, 26), '#F7C93B', 0, 8.4, 0); for (const y of [4.6, 12.2]) add(b, cyl(1.7, 1.7, 0.5, 26), c.dark, 0, y, 0); add(b, cyl(1.5, 1.5, 1, 26), '#E5553F', 0, 13.3, 0); } },
  // 2학년: 누런 상자 종이와 색테이프
  craft: { off: '#C9A67A', ground: '#D6B68A', edge: '#9A6B42', dots: '#8A6038',
    road(x) { x.fillStyle = '#F6E7C8'; x.fillRect(0, 0, 192, 1024); x.fillStyle = '#D9603F'; for (let i = -2; i < 20; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(192, i * 64 + 64); x.lineTo(192, i * 64 + 96); x.lineTo(0, i * 64 + 32); x.fill(); } },
    pen(b) { b.rotation.set(0, 0, 0); add(b, tor(2.5, 0.95), '#F6E7C8', 0, 3.4, 0, [0, Math.PI / 2, 0]); add(b, cyl(1.7, 1.7, 2, 30), '#B98A5C', 0, 3.4, 0, [0, 0, Math.PI / 2]); add(b, cyl(1.2, 1.2, 2.2, 30), c.dark, 0, 3.4, 0, [0, 0, Math.PI / 2]); add(b, box(1.9, 0.14, 4, 0.05), '#D9603F', 0, 0.15, -1.6); } },
  // 3학년: 모눈 공책과 형광펜
  note: { off: '#DDE5D3', ground: '#E9EEDD', edge: '#5F8A5A', dots: '#8FA587',
    road(x) { x.fillStyle = '#F7D94A'; x.fillRect(0, 0, 192, 1024); x.fillStyle = 'rgba(255,250,200,.55)'; x.fillRect(20, 0, 46, 1024); x.fillStyle = '#3E7A52'; for (const q of [0, 180]) x.fillRect(q, 0, 12, 1024); for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(66, i * 128 + 74); x.lineTo(96, i * 128 + 34); x.lineTo(126, i * 128 + 74); x.lineTo(126, i * 128 + 96); x.lineTo(96, i * 128 + 56); x.lineTo(66, i * 128 + 96); x.fill(); } },
    pen(b) { add(b, box(1.3, 1.6, 0.8, 0.2), '#F7D94A', 0, 0.8, 0); add(b, cyl(1.5, 0.9, 1.6, 26), c.dark, 0, 2.2, 0); add(b, cyl(1.6, 1.6, 8.6, 26), '#F7D94A', 0, 7.2, 0); add(b, cyl(1.64, 1.64, 2.6, 26), '#3E7A52', 0, 12.6, 0); add(b, ball(1.6, 24), '#3E7A52', 0, 13.8, 0, null, [1, 0.4, 1]); } },
  // 5학년: 오래된 보물 지도와 깃펜
  map: { off: '#C9AE7E', ground: '#D9C194', edge: '#6E4630', dots: '#7A5230',
    road(x) { x.fillStyle = '#F3DDA8'; x.fillRect(0, 0, 192, 1024); grainy(x, 'rgba(160,110,60,.18)', 'rgba(255,246,214,.4)'); x.fillStyle = '#8A3A22'; for (const q of [6, 176]) x.fillRect(q, 0, 10, 1024); for (let i = 0; i < 8; i++) for (const [dx, dy] of [[-26, 0], [26, 62]]) { x.beginPath(); x.ellipse(96 + dx, i * 128 + 30 + dy, 13, 20, 0, 0, 7); x.fill(); x.beginPath(); x.arc(96 + dx, i * 128 + 60 + dy, 8, 0, 7); x.fill(); } },
    pen(b) { add(b, cone(0.5, 2, 8), c.dark, 0, 1, 0, [Math.PI, 0, 0]); add(b, cyl(0.35, 0.3, 14, 14), '#F4E3C4', 0, 8.6, 0); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) add(b, box(2.6 - Math.abs(i - 3) * 0.25, 1.1, 0.25, 0.1), i % 2 ? '#F6E7C8' : '#FFF6E2', s * 1.3, 6.5 + i * 1.5, 0, [0, 0, s * 0.6]); } },
};
