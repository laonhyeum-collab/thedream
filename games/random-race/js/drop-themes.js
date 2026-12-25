// 게임 9곳의 배경(데굴데굴 4 + 캡슐 뽑기 5). 곳마다 장소와 색이 달라요. 멀리(far)와 가까이(near) 두 겹을 한 번만 그려 두고 이어 붙여요
// a·b·c 장애물 색 · base 바탕 · amb 떠다니는 빛 · road 코스 바닥 · deep 가장 짙은 색(당첨 장면·작은 지도) · day 밝은 낮(빛을 더하지 않고 제 색으로) · core 네온 관 속 · hole 블랙홀 색
import { look, glow, disc, TAU, rnd, pick } from './drop-fx.js';
const R = Math.random;
export const TW = 720, TH = 1200;
const wrap=(c,x,y,f)=>{for(const ox of [-TW,0,TW])for(const oy of [-TH,0,TH]){if(x+ox<-420||x+ox>TW+420||y+oy<-520||y+oy>TH+520)continue;c.save();c.translate(x+ox,y+oy);f(c);c.restore()}};
const poly=(c,p,f,s,w=2)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin='round';c.stroke()}};
export const THEMES = {
neon:{name:'네온 야시장',a:'#2FE6B0',b:'#FF4F6D',c:'#FFC93C',base:['#06201E','#12443C'],amb:'#FFD98A',road:'#04181688',deep:'#06201E',
 far(c){for(let i=0;i<16;i++){const x=(i%8)*92+rnd(-10,20),y=Math.floor(i/8)*600+rnd(0,300),w=rnd(80,120),h=rnd(420,560),col=pick(['#0F3A35','#14463A','#1C4A3A','#0E3340']);const win=Array.from({length:70},()=>R()<.45?pick(['#FFD97A','#FFE9B0','#FF9A5A','#FFB46B']):0);
   wrap(c, x,y,q=>{const d=q.createLinearGradient(0,0,w,0);d.addColorStop(0,col);d.addColorStop(1,'#04191A');q.fillStyle=d;q.fillRect(0,0,w,h);q.strokeStyle='#2F7A68';q.lineWidth=1.5;q.strokeRect(0,0,w,h);let k=0;for(let yy=16;yy<h-20;yy+=34)for(let xx=10;xx<w-16;xx+=20){const f=win[k++%70];if(f){q.globalAlpha=.75;q.fillStyle=f;q.fillRect(xx,yy,10,16)}}q.globalAlpha=1})}},
 near(c){const S=[['문방구','#FF4F6D'],['분식','#FFD23D'],['오락실','#2FE6B0'],['뽑기','#FF6B4A'],['달고나','#FFB03D'],['빙수','#7CF7D4'],['만화방','#9BE85A'],['붕어빵','#FF8A3D']];S.forEach(([s,col],i)=>{const l=i%2,x=l?TW-66:22,y=40+i*146,h=s.length*42+18;wrap(c, x,y,q=>{glow(q, 22,h/2,h*.95,col,.55);q.fillStyle='#0A1F1C';q.strokeStyle=col;q.lineWidth=4;q.beginPath();q.roundRect(0,0,46,h,12);q.fill();q.stroke();q.font='32px Jua, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fff';[...s].forEach((t,k)=>{q.shadowColor=col;q.shadowBlur=14;q.fillText(t,23,30+k*42)});q.shadowBlur=0})});
  for(let i=0;i<4;i++){const y=i*300+110;wrap(c, 0,y,q=>{q.strokeStyle='#C99A4A';q.lineWidth=2;q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(360,120,720,0);q.stroke();for(let k=1;k<9;k++){const u=k/9,x=720*u,yy=240*u*(1-u),col=['#FF5A3A','#FFC93C','#FF7A3A'][k%3];glow(q, x,yy+22,46,col,.6);q.fillStyle=col;q.beginPath();q.ellipse(x,yy+20,14,17,0,0,TAU);q.fill();q.fillStyle='#FFF3B8';q.beginPath();q.ellipse(x,yy+21,6,11,0,0,TAU);q.fill()}})}}},
lava:{name:'용암 떡볶이 화산',a:'#FF8A2A',b:'#FF3B2A',c:'#FFE14A',base:['#2A0710','#4F0E12'],amb:'#FF9A3C',road:'#1A050888',deep:'#3A0A0A',
 far(c){for(let i=0;i<7;i++){const x=rnd(0,TW),w=rnd(18,46);for(const o of [-TW,0,TW]){const d=c.createLinearGradient(x+o-w,0,x+o+w,0);d.addColorStop(0,'#FF3B0000');d.addColorStop(.5,pick(['#FF7A1ACC','#FFB02ACC','#FF4A1ACC']));d.addColorStop(1,'#FF3B0000');c.fillStyle=d;c.fillRect(x+o-w,0,w*2,TH)}}
  for(let i=0;i<26;i++){const x=rnd(0,TW),y=rnd(0,TH),r=rnd(60,150),n=8,p=Array.from({length:n},(_,k)=>{const a=k/n*TAU,q=r*rnd(.6,1);return[Math.cos(a)*q*.7,Math.sin(a)*q]}),f=pick(['#1D0A12','#2B0D14','#381016']);wrap(c, x,y,q=>{poly(q,p,f,'#7A1F18',2);poly(q,[p[4],p[5],p[6],[0,0]],'#FF6A2A18')})}},
 near(c){for(let i=0;i<14;i++){const l=i%2,y=i*86+rnd(0,40),w=rnd(60,130),h=rnd(110,190),x=l?TW:0,s=l?-1:1,p=[[0,-h/2],[w*s*.7,-h*.3],[w*s,0],[w*s*.6,h*.32],[0,h/2]];wrap(c, x,y,q=>{poly(q,p,'#1A070C','#FF5A2A',3);q.strokeStyle='#FFB23D';q.lineWidth=3;q.beginPath();q.moveTo(0,-h*.2);q.lineTo(w*s*.35,-h*.06);q.lineTo(w*s*.25,h*.1);q.lineTo(w*s*.6,h*.16);q.stroke();glow(q, w*s*.35,0,70,'#FF5A1A',.6)})}}},
ice:{name:'얼음 빙수 협곡',day:1,core:'#FFFFFF',a:'#35A7D6',b:'#F0567F',c:'#FF9F3D',base:['#BFE9F5','#F2FCFF'],amb:'#FFFFFF',road:'#FFFFFF70',deep:'#12506B',
 far(c){for(let i=0;i<5;i++){const y=i*240+rnd(0,80),col=pick(['#FFFFFF','#9FE6EE','#FFD3DF']);for(let k=0;k<30;k++)glow(c, (k*48)%TW,y+Math.sin(k/30*TAU*2)*46,95,col,.09)}
  for(let i=0;i<24;i++){const x=rnd(0,TW),y=rnd(0,TH),h=rnd(120,280),w=h*.26,t=rnd(-.5,.5);wrap(c, x,y,q=>{q.rotate(t);poly(q,[[0,-h/2],[w,-h*.2],[w*.7,h/2],[-w*.7,h/2],[-w,-h*.2]],'#A9DDEE','#FFFFFF');poly(q,[[0,-h/2],[w,-h*.2],[w*.7,h/2],[0,h*.3]],'#8CCBE2');poly(q,[[0,-h/2],[-w,-h*.2],[0,h*.3]],'#E4F8FFCC')})}},
 near(c){for(let i=0;i<16;i++){const l=i%2,x=l?TW:0,s=l?-1:1,y=i*75,w=rnd(60,130);wrap(c, x,y,q=>{for(const [k,t] of [[1,-.35],[.7,.1],[.55,.5]]){const a=w*k;poly(q,[[0,-26*k+t*70],[a*s,t*90],[0,26*k+t*70]],'#D9F4FC','#FFFFFF',3);poly(q,[[0,t*70],[a*s,t*90],[0,26*k+t*70]],'#8FCDE4')}})}}},
space:{name:'블랙홀 우주 정거장',a:'#B98CFF',b:'#FF5AD2',c:'#5AF0FF',base:['#0B0630','#1A0B4A'],amb:'#BFD8FF',road:'#0B062688',deep:'#140A3A',hole:['#7A2BFF','#FF3DC8','#FFE4FF','#FF8AE8','#B98CFF','#7A5AFF','#5AF0FF'],
 far(c){for(let i=0;i<26;i++){const x=rnd(0,TW),y=rnd(0,TH),r=rnd(120,300),col=pick(['#7A2BFF','#FF2BA8','#2B6BFF','#22C8E6']);wrap(c, x,y,q=>glow(q, 0,0,r,col,.2))}for(let i=0;i<420;i++){c.globalAlpha=rnd(.3,1);c.fillStyle=pick(['#fff','#BFE4FF','#FFD6F4','#FFE9A8']);const s=rnd(.8,3);c.fillRect(rnd(0,TW),rnd(0,TH),s,s)}c.globalAlpha=1;
  for(const [x,y] of [[180,300],[560,900]])wrap(c, x,y,q=>{q.rotate(.5);q.scale(1,.5);for(let k=0;k<420;k++){const u=R(),a=u*9+(k%2)*Math.PI,r=u*150;glow(q, Math.cos(a)*r+rnd(-9,9),Math.sin(a)*r+rnd(-9,9),rnd(4,12),pick(['#FFD6F4','#9CB8FF','#FF8AE0']),.35)}glow(q, 0,0,60,'#FFF0C8',1)})},
 near(c){[[90,150,62,'#FF7A5A','#8E1F5A'],[640,430,84,'#46D8C8','#123A7A'],[110,760,46,'#FFD05A','#B0482A'],[610,1040,66,'#C58BFF','#3A1A8A']].forEach(([x,y,r,a,b],i)=>wrap(c, x,y,q=>{glow(q, 0,0,r*1.9,a,.45);const rr=f=>{q.save();q.rotate(-.35);q.scale(1,.28);q.lineWidth=13;q.strokeStyle=a;q.globalAlpha=.85;q.beginPath();q.arc(0,0,r*1.6,f?0:Math.PI,f?Math.PI:TAU);q.stroke();q.restore();q.globalAlpha=1};if(i%2===0)rr(0);const d=q.createRadialGradient(-r*.4,-r*.4,2,0,0,r);d.addColorStop(0,'#fff');d.addColorStop(.25,a);d.addColorStop(1,b);disc(q,0,0,r,d);q.save();q.beginPath();q.arc(0,0,r,0,TAU);q.clip();q.globalAlpha=.25;q.fillStyle='#fff';for(let k=-2;k<3;k++)q.fillRect(-r,k*r*.42,r*2,r*.13);q.restore();if(i%2===0)rr(1)}))}}};

const puff=(q,k,col,sh)=>{for(const [f,o] of [[sh,10],[col,0]]){q.fillStyle=f;for(const [x,y,r] of [[-70,8,34],[-30,-14,46],[22,-22,54],[70,2,38],[0,14,44]]){q.beginPath();q.arc(x*k,(y+o)*k,r*k,0,TAU);q.fill()}}};
Object.assign(THEMES, {
// 와르르 버티기: 솜사탕 구름 위 과자 나라
arena:{name:'솜사탕 하늘',day:1,a:'#FF7A9C',b:'#E8457A',c:'#FFB03D',base:['#FFB4C6','#FFE9DC'],amb:'#FFFFFF',deep:'#8A2F4E',
 far(c){for(let i=0;i<15;i++){const x=rnd(0,TW),y=i*80+rnd(0,30),k=rnd(.8,1.7),f=pick(['#FFD9E4','#FFF1EA','#FFC9D8']);wrap(c,x,y,q=>puff(q,k,f,'#FFA6BC'))}},
 near(c){for(let i=0;i<6;i++){const x=i%2?rnd(560,700):rnd(20,160),y=i*200+rnd(0,60),k=rnd(.7,1.1);wrap(c,x,y,q=>puff(q,k,'#FFFFFF','#FFD3DE'))}
  [[70,130,'#FF5A7A','#FFFFFF'],[650,330,'#FFB03D','#FFF3C8'],[80,560,'#4CC79A','#F2FFF6'],[640,760,'#FF7A4A','#FFFFFF'],[90,960,'#FFC93C','#FFFFFF'],[660,1120,'#E8457A','#FFE3EC']].forEach(([x,y,a,b])=>wrap(c,x,y,q=>{q.rotate(x<360?-.25:.25);q.strokeStyle='#FFFFFF';q.lineWidth=13;q.lineCap='round';q.beginPath();q.moveTo(0,40);q.lineTo(0,165);q.stroke();q.strokeStyle='#E9B9A4';q.lineWidth=3;q.beginPath();q.moveTo(7,52);q.lineTo(7,165);q.stroke();disc(q,0,0,54,a,'#FFFFFF',5);q.strokeStyle=b;q.lineWidth=9;q.beginPath();for(let k=0;k<70;k++){const t=k*.22,r=k*.62;q.lineTo(Math.cos(t)*r,Math.sin(t)*r)}q.stroke()}))}},
// 두근두근 집게: 동네 장난감 가게
claw:{name:'장난감 가게',day:1,core:'#DDF6E8',a:'#E0483A',b:'#E0483A',c:'#FFC93C',base:['#FFD978','#FFE7A6'],amb:'#FFFDF0',deep:'#7A3414',
 far(c){for(let x=0;x<TW;x+=60){c.fillStyle=(x/60)%2?'#FFE29055':'#FFC85A66';c.fillRect(x,0,60,TH)}for(let y=30;y<TH;y+=60)for(let x=30;x<TW;x+=120)disc(c,x+((y/60|0)%2)*60,y,5,'#FFF6D8')},
 near(c){for(let r=0;r<4;r++){const y=r*300+230;wrap(c,0,y,q=>{for(let i=0;i<6;i++){const x=60+i*120,k=(i+r*2)%5;q.save();q.translate(x,0);
   if(k===0){for(const s of [-1,1])disc(q,s*30,-104,16,'#B9713C','#7A4420',3);disc(q,0,-34,38,'#C98148','#7A4420',3);disc(q,0,-82,36,'#C98148','#7A4420',3);disc(q,0,-72,15,'#F6DDB8');for(const s of [-1,1])disc(q,s*13,-90,4,'#3A2010');disc(q,0,-77,5,'#3A2010')}
   else if(k===1){for(const [w,h,f,g] of [[72,40,'#E0483A',0],[54,34,'#3FAE7A',40],[38,30,'#FF9A3C',74]]){q.fillStyle=f;q.strokeStyle='#7A3414';q.lineWidth=3;q.beginPath();q.roundRect(-w/2,-h-g,w,h,6);q.fill();q.stroke()}}
   else if(k===2){disc(q,0,-46,44,'#FFFFFF','#7A3414',3);q.save();q.beginPath();q.arc(0,-46,43,0,TAU);q.clip();q.fillStyle='#F0567F';q.fillRect(-44,-62,88,32);q.restore();disc(q,0,-46,11,'#FFC93C','#7A3414',3)}
   else if(k===3){q.fillStyle='#3FAE7A';q.strokeStyle='#1F6A48';q.lineWidth=3;q.beginPath();q.roundRect(-46,-52,92,36,10);q.fill();q.stroke();q.beginPath();q.roundRect(-24,-84,50,34,10);q.fill();q.stroke();q.fillStyle='#FFF6D8';q.fillRect(-14,-76,30,18);for(const s of [-26,26])disc(q,s,-13,13,'#4A2A1A','#FFF6D8',4)}
   else{q.fillStyle='#FF7A9C';q.strokeStyle='#9A2F50';q.lineWidth=3;for(const s of [-1,1]){q.beginPath();q.ellipse(s*14,-124,10,30,s*.15,0,TAU);q.fill();q.stroke()}disc(q,0,-34,36,'#FF9DB6','#9A2F50',3);disc(q,0,-80,32,'#FF9DB6','#9A2F50',3);for(const s of [-1,1])disc(q,s*12,-84,4,'#3A2010');disc(q,0,-74,4,'#9A2F50')}
   q.restore()}q.fillStyle='#A8602E';q.fillRect(0,0,TW,22);q.fillStyle='#D08A4A';q.fillRect(0,0,TW,9);q.fillStyle='#7A341433';q.fillRect(0,22,TW,16)})}}},
// 블랙홀 탈출: 금빛 먼지가 도는 까만 우주
hole:{name:'황금 소용돌이',a:'#FFC04A',b:'#FF7A2A',c:'#FFE9A8',base:['#0A0705','#1E130A'],amb:'#FFC978',deep:'#1A0F06',hole:['#FF6A1A','#FFB43A','#FFF8E4','#FFD68A','#FFB04A','#FF7A2A','#FFE9A8'],
 far(c){for(let i=0;i<20;i++){const x=rnd(0,TW),y=rnd(0,TH),r=rnd(110,260),f=pick(['#8A4A12','#5A2A0A','#A8661A','#3A2412']);wrap(c,x,y,q=>glow(q,0,0,r,f,.45))}for(let i=0;i<460;i++){c.globalAlpha=rnd(.25,1);c.fillStyle=pick(['#FFFFFF','#FFE9B8','#FFC978']);const s=rnd(.8,3);c.fillRect(rnd(0,TW),rnd(0,TH),s,s)}c.globalAlpha=1},
 near(c){for(let i=0;i<16;i++){const x=i%2?rnd(560,720):rnd(0,160),y=i*75+rnd(0,30),r=rnd(18,58),p=Array.from({length:9},(_,k)=>{const a=k/9*TAU,q=r*rnd(.75,1.1);return[Math.cos(a)*q,Math.sin(a)*q]});wrap(c,x,y,q=>{poly(q,p,'#4A3422','#A8743A',3);q.save();q.beginPath();p.forEach((v,k)=>k?q.lineTo(...v):q.moveTo(...v));q.clip();disc(q,-r*.45,-r*.45,r*.95,'#7A5630');disc(q,r*.2,r*.1,r*.24,'#33220F');disc(q,-r*.35,r*.3,r*.14,'#33220F');disc(q,-r*.2,-r*.4,r*.16,'#4A3422');q.restore()})}}},
// 슝 대포: 맑은 날 들판(언덕은 party-view 가 땅에 맞춰 그려요)
cannon:{name:'맑은 들판',day:1,a:'#FF8A3D',b:'#E0483A',c:'#FFC93C',base:['#79CDF0','#DDF5FF'],amb:'#FFFFFF',deep:'#1F5A3A',
 far(c){for(let i=0;i<9;i++){const x=rnd(0,TW),y=i*133+rnd(0,50),k=rnd(.6,1.2);wrap(c,x,y,q=>puff(q,k,'#FFFFFF','#CDEBF7'))}},
 near(c){[[130,150,'#FF6A4A','#FFE9A8'],[560,460,'#FFC93C','#FF8A3D'],[190,790,'#4CC07A','#FFF6D8'],[600,1060,'#FF7A9C','#FFFFFF']].forEach(([x,y,a,b])=>wrap(c,x,y,q=>{q.strokeStyle='#8A5A34';q.lineWidth=3;q.beginPath();for(const s of [-1,1]){q.moveTo(s*38,44);q.lineTo(s*16,98)}q.stroke();q.save();q.beginPath();q.moveTo(-18,72);q.bezierCurveTo(-90,10,-74,-72,0,-72);q.bezierCurveTo(74,-72,90,10,18,72);q.closePath();q.fillStyle=a;q.fill();q.clip();q.fillStyle=b;for(const s of [-1,1]){q.beginPath();q.ellipse(s*38,-4,13,84,s*-.12,0,TAU);q.fill()}q.beginPath();q.ellipse(0,-4,12,84,0,0,TAU);q.fill();q.fillStyle='#FFFFFF44';q.beginPath();q.ellipse(-34,-34,14,26,.5,0,TAU);q.fill();q.restore();q.fillStyle='#B9713C';q.beginPath();q.roundRect(-19,96,38,28,6);q.fill()}))}},
// 번개 사다리: 먹구름 속 소나기
ladder:{name:'소나기 먹구름',a:'#FFD23D',b:'#FF9A3C',c:'#FFF3B0',base:['#26343A','#5B6E73'],amb:'#DCE8EA',deep:'#1D282C',
 far(c){for(let i=0;i<16;i++){const x=rnd(0,TW),y=i*75+rnd(0,30),k=rnd(1,2),f=pick(['#4E6167','#66797E','#3D4E54']);wrap(c,x,y,q=>puff(q,k,f,'#2A383E'))}},
 near(c){for(const [x,y,m] of [[90,140,1],[640,520,-1],[110,860,1]])wrap(c,x,y,q=>{q.scale(m,1);const p=[[0,-90],[34,-90],[14,-20],[44,-20],[-16,100],[2,14],[-26,14]];glow(q,8,0,170,'#FFD23D',.45);poly(q,p,'#FFE45C','#FFFFFF',4)});for(let i=0;i<150;i++){const x=rnd(0,TW),y=rnd(0,TH),l=rnd(30,70);wrap(c,x,y,q=>{q.strokeStyle='#CFE3E855';q.lineWidth=2.5;q.beginPath();q.moveTo(0,0);q.lineTo(-l*.25,l);q.stroke()})}}},
});
export function bake(t) {
  look.day = !!t.day; look.core = t.core || '#1A0F0C';
  if (t.f) return;
  const mk = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return c; };
  t.f = mk(); t.n = mk();
  const c = t.f.getContext('2d'), d = c.createLinearGradient(0, 0, 0, TH);
  d.addColorStop(0, t.base[0]); d.addColorStop(0.5, t.base[1]); d.addColorStop(1, t.base[0]);
  c.fillStyle = d; c.fillRect(0, 0, TW, TH); t.far(c); t.near(t.n.getContext('2d'));
}
