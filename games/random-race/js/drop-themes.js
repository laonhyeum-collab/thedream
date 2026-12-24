// 데굴데굴 레이스 — 맵 4곳의 배경. 멀리(far)와 가까이(near) 두 겹을 한 번만 그려 두고 이어 붙여요
import { glow, disc, TAU, rnd, pick } from './drop-fx.js';
const R = Math.random;
export const TW = 720, TH = 1200;
const wrap=(c,x,y,f)=>{for(const ox of [-TW,0,TW])for(const oy of [-TH,0,TH]){if(x+ox<-420||x+ox>TW+420||y+oy<-520||y+oy>TH+520)continue;c.save();c.translate(x+ox,y+oy);f(c);c.restore()}};
const poly=(c,p,f,s,w=2)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin='round';c.stroke()}};
export const THEMES = {
neon:{name:'네온 야시장',a:'#22E6FF',b:'#FF3DA5',c:'#FFD23D',base:['#1B0B45','#37105F'],amb:'#FF9CE0',
 far(c){for(let i=0;i<16;i++){const x=(i%8)*92+rnd(-10,20),y=Math.floor(i/8)*600+rnd(0,300),w=rnd(80,120),h=rnd(420,560),col=pick(['#26105A','#1A1556','#3A1262','#14205E']);const win=Array.from({length:70},()=>R()<.45?pick(['#FFD97A','#FF8AD0','#7FE9FF','#FFB46B']):0);
   wrap(c, x,y,q=>{const d=q.createLinearGradient(0,0,w,0);d.addColorStop(0,col);d.addColorStop(1,'#0D0730');q.fillStyle=d;q.fillRect(0,0,w,h);q.strokeStyle='#6A3BC2';q.lineWidth=1.5;q.strokeRect(0,0,w,h);let k=0;for(let yy=16;yy<h-20;yy+=34)for(let xx=10;xx<w-16;xx+=20){const f=win[k++%70];if(f){q.globalAlpha=.75;q.fillStyle=f;q.fillRect(xx,yy,10,16)}}q.globalAlpha=1})}},
 near(c){const S=[['문방구','#FF3DA5'],['분식','#FFD23D'],['오락실','#22E6FF'],['뽑기','#FF6B4A'],['달고나','#FFB03D'],['빙수','#7CF7D4'],['만화방','#C58BFF'],['붕어빵','#FF8A3D']];S.forEach(([s,col],i)=>{const l=i%2,x=l?TW-66:22,y=40+i*146,h=s.length*42+18;wrap(c, x,y,q=>{glow(q, 22,h/2,h*.95,col,.55);q.fillStyle='#0D0628';q.strokeStyle=col;q.lineWidth=4;q.beginPath();q.roundRect(0,0,46,h,12);q.fill();q.stroke();q.font='32px Jua, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fff';[...s].forEach((t,k)=>{q.shadowColor=col;q.shadowBlur=14;q.fillText(t,23,30+k*42)});q.shadowBlur=0})});
  for(let i=0;i<4;i++){const y=i*300+110;wrap(c, 0,y,q=>{q.strokeStyle='#7A5BD0';q.lineWidth=2;q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(360,120,720,0);q.stroke();for(let k=1;k<9;k++){const u=k/9,x=720*u,yy=240*u*(1-u),col=['#FF5A4A','#FFD23D','#FF3DA5'][k%3];glow(q, x,yy+22,46,col,.6);q.fillStyle=col;q.beginPath();q.ellipse(x,yy+20,14,17,0,0,TAU);q.fill();q.fillStyle='#FFF3B8';q.beginPath();q.ellipse(x,yy+21,6,11,0,0,TAU);q.fill()}})}}},
lava:{name:'용암 떡볶이 화산',a:'#FF8A2A',b:'#FF3B2A',c:'#FFE14A',base:['#2A0710','#4F0E12'],amb:'#FF9A3C',
 far(c){for(let i=0;i<7;i++){const x=rnd(0,TW),w=rnd(18,46);for(const o of [-TW,0,TW]){const d=c.createLinearGradient(x+o-w,0,x+o+w,0);d.addColorStop(0,'#FF3B0000');d.addColorStop(.5,pick(['#FF7A1ACC','#FFB02ACC','#FF4A1ACC']));d.addColorStop(1,'#FF3B0000');c.fillStyle=d;c.fillRect(x+o-w,0,w*2,TH)}}
  for(let i=0;i<26;i++){const x=rnd(0,TW),y=rnd(0,TH),r=rnd(60,150),n=8,p=Array.from({length:n},(_,k)=>{const a=k/n*TAU,q=r*rnd(.6,1);return[Math.cos(a)*q*.7,Math.sin(a)*q]}),f=pick(['#1D0A12','#2B0D14','#381016']);wrap(c, x,y,q=>{poly(q,p,f,'#7A1F18',2);poly(q,[p[4],p[5],p[6],[0,0]],'#FF6A2A18')})}},
 near(c){for(let i=0;i<14;i++){const l=i%2,y=i*86+rnd(0,40),w=rnd(60,130),h=rnd(110,190),x=l?TW:0,s=l?-1:1,p=[[0,-h/2],[w*s*.7,-h*.3],[w*s,0],[w*s*.6,h*.32],[0,h/2]];wrap(c, x,y,q=>{poly(q,p,'#1A070C','#FF5A2A',3);q.strokeStyle='#FFB23D';q.lineWidth=3;q.beginPath();q.moveTo(0,-h*.2);q.lineTo(w*s*.35,-h*.06);q.lineTo(w*s*.25,h*.1);q.lineTo(w*s*.6,h*.16);q.stroke();glow(q, w*s*.35,0,70,'#FF5A1A',.6)})}}},
ice:{name:'얼음 빙수 협곡',a:'#8CF4FF',b:'#5A9BFF',c:'#FF9FD8',base:['#06234D','#0B3B73'],amb:'#FFFFFF',
 far(c){for(let i=0;i<5;i++){const y=i*240+rnd(0,80),col=pick(['#46FFC8','#7A8BFF','#C27BFF']);for(let k=0;k<30;k++)glow(c, (k*48)%TW,y+Math.sin(k/30*TAU*2)*46,95,col,.09)}
  for(let i=0;i<24;i++){const x=rnd(0,TW),y=rnd(0,TH),h=rnd(120,280),w=h*.26,t=rnd(-.5,.5);wrap(c, x,y,q=>{q.rotate(t);poly(q,[[0,-h/2],[w,-h*.2],[w*.7,h/2],[-w*.7,h/2],[-w,-h*.2]],'#1A5C9C','#7FD8FF88');poly(q,[[0,-h/2],[w,-h*.2],[w*.7,h/2],[0,h*.3]],'#0F437C');poly(q,[[0,-h/2],[-w,-h*.2],[0,h*.3]],'#4FA6DD88')})}},
 near(c){for(let i=0;i<16;i++){const l=i%2,x=l?TW:0,s=l?-1:1,y=i*75,w=rnd(60,130);wrap(c, x,y,q=>{for(const [k,t] of [[1,-.35],[.7,.1],[.55,.5]]){const a=w*k;poly(q,[[0,-26*k+t*70],[a*s,t*90],[0,26*k+t*70]],'#8FD0EE','#D8F6FF',2);poly(q,[[0,t*70],[a*s,t*90],[0,26*k+t*70]],'#3A8CC8')}glow(q, w*s*.5,0,70,'#6FE3FF',.18)})}}},
space:{name:'블랙홀 우주 정거장',a:'#B98CFF',b:'#FF5AD2',c:'#5AF0FF',base:['#0B0630','#1A0B4A'],amb:'#BFD8FF',
 far(c){for(let i=0;i<26;i++){const x=rnd(0,TW),y=rnd(0,TH),r=rnd(120,300),col=pick(['#7A2BFF','#FF2BA8','#2B6BFF','#22C8E6']);wrap(c, x,y,q=>glow(q, 0,0,r,col,.2))}for(let i=0;i<420;i++){c.globalAlpha=rnd(.3,1);c.fillStyle=pick(['#fff','#BFE4FF','#FFD6F4','#FFE9A8']);const s=rnd(.8,3);c.fillRect(rnd(0,TW),rnd(0,TH),s,s)}c.globalAlpha=1;
  for(const [x,y] of [[180,300],[560,900]])wrap(c, x,y,q=>{q.rotate(.5);q.scale(1,.5);for(let k=0;k<420;k++){const u=R(),a=u*9+(k%2)*Math.PI,r=u*150;glow(q, Math.cos(a)*r+rnd(-9,9),Math.sin(a)*r+rnd(-9,9),rnd(4,12),pick(['#FFD6F4','#9CB8FF','#FF8AE0']),.35)}glow(q, 0,0,60,'#FFF0C8',1)})},
 near(c){[[90,150,62,'#FF7A5A','#8E1F5A'],[640,430,84,'#46D8C8','#123A7A'],[110,760,46,'#FFD05A','#B0482A'],[610,1040,66,'#C58BFF','#3A1A8A']].forEach(([x,y,r,a,b],i)=>wrap(c, x,y,q=>{glow(q, 0,0,r*1.9,a,.45);const rr=f=>{q.save();q.rotate(-.35);q.scale(1,.28);q.lineWidth=13;q.strokeStyle=a;q.globalAlpha=.85;q.beginPath();q.arc(0,0,r*1.6,f?0:Math.PI,f?Math.PI:TAU);q.stroke();q.restore();q.globalAlpha=1};if(i%2===0)rr(0);const d=q.createRadialGradient(-r*.4,-r*.4,2,0,0,r);d.addColorStop(0,'#fff');d.addColorStop(.25,a);d.addColorStop(1,b);disc(q,0,0,r,d);q.save();q.beginPath();q.arc(0,0,r,0,TAU);q.clip();q.globalAlpha=.25;q.fillStyle='#fff';for(let k=-2;k<3;k++)q.fillRect(-r,k*r*.42,r*2,r*.13);q.restore();if(i%2===0)rr(1)}))}}};
export function bake(t) {
  if (t.f) return;
  const mk = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return c; };
  t.f = mk(); t.n = mk();
  const c = t.f.getContext('2d'), d = c.createLinearGradient(0, 0, 0, TH);
  d.addColorStop(0, t.base[0]); d.addColorStop(0.5, t.base[1]); d.addColorStop(1, t.base[0]);
  c.fillStyle = d; c.fillRect(0, 0, TW, TH); t.far(c); t.near(t.n.getContext('2d'));
}
