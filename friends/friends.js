// 🍡 말랑 떡 친구들 — 모든 앱이 같이 쓰는 캐릭터 18마리 (12띠 + 친구 6)
// 쓰는 법
//   import { FRIENDS, friendSvg, randomFriend } from '/thedream/friends/friends.js';   (상대 경로도 돼요)
//   el.innerHTML = friendSvg(randomFriend(), { mood: 'cheer', size: 140 });
//   또는 HTML에 <script type="module" src="../../friends/friends.js"></script> 를 넣고
//        <ttok-friend size="120" mood="smile"></ttok-friend>   ← 열 때마다 무작위 친구
//        <ttok-friend who="yong"></ttok-friend>                  ← 정해진 친구
// 표정 mood: smile · open · cheer · wow · cry
// 한 앱 안에서는 같은 친구가 나오게: randomFriend('앱이름') — 페이지를 새로 열면 다시 뽑아요
// 디자인 규칙: 굵은 갈색 테두리(#5B3E2E), 떡 모양 몸, 파랑·보라 없음. 실제 캐릭터를 따라 그리지 않은 우리 그림이에요.
let U = '';
const L='#5B3E2E', SW=3.2;
const st=`stroke="${L}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"`;
function face(cx,cy,m='smile',gap=15){
  const eye=(x)=> m==='cry'
    ? `<path d="M${x-4} ${cy-1} q4 -4 8 0" ${st} fill="none"/><path d="M${x-1} ${cy+3} q-3 7 0 9 q3 -2 0 -9" fill="#9ED3EA" stroke="#6FA9C2" stroke-width="1.5"/>`
    : m==='wow' ? `<circle cx="${x}" cy="${cy}" r="4.6" fill="${L}"/><circle cx="${x+1.4}" cy="${cy-1.6}" r="1.6" fill="#fff"/>`
    : `<ellipse cx="${x}" cy="${cy}" rx="3.9" ry="5" fill="${L}"/><circle cx="${x+1.3}" cy="${cy-2}" r="1.7" fill="#fff"/><circle cx="${x-1.3}" cy="${cy+1.8}" r=".8" fill="#fff"/>`;
  const mouth = m==='open'||m==='cheer' ? `<path d="M${cx-5} ${cy+7} q5 0 10 0 q0 7 -5 7 q-5 0 -5 -7 Z" fill="#E8707A" ${st}/>`
    : m==='wow' ? `<ellipse cx="${cx}" cy="${cy+10}" rx="3.4" ry="4.2" fill="#E8707A" ${st}/>`
    : m==='cry' ? `<path d="M${cx-5} ${cy+11} q5 -5 10 0" ${st} fill="none"/>`
    : m==='eyes' ? ''
    : `<path d="M${cx-5} ${cy+7} q2.5 3.5 5 0 q2.5 3.5 5 0" ${st} fill="none"/>`;
  const blush=(x)=>`<ellipse cx="${x}" cy="${cy+7}" rx="7.5" ry="4.5" fill="#FFB3BE" opacity=".85"/><path d="M${x-4} ${cy+9} l2 -4 M${x} ${cy+9} l2 -4 M${x+4} ${cy+9} l2 -4" stroke="#F08A9A" stroke-width="1.4" stroke-linecap="round"/>`;
  const sweat = m==='wow' ? `<path d="M${cx+gap+12} ${cy-14} q-5 7 0 10 q5 -3 0 -10 Z" fill="#BFE4F2" stroke="#6FA9C2" stroke-width="1.6"/>` : '';
  return eye(cx-gap)+eye(cx+gap)+blush(cx-gap-9)+blush(cx+gap+9)+mouth+sweat;
}
const spark=(x,y,s=1,c='#FFD54A')=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -9 Q1.5 -1.5 9 0 Q1.5 1.5 0 9 Q-1.5 1.5 -9 0 Q-1.5 -1.5 0 -9 Z" fill="${c}" stroke="${L}" stroke-width="1.6" stroke-linejoin="round"/>`;
const arms=(c,y,up)=> up
  ? `<ellipse cx="22" cy="${y-16}" rx="7" ry="10" transform="rotate(-35 22 ${y-16})" fill="${c}" ${st}/><ellipse cx="118" cy="${y-16}" rx="7" ry="10" transform="rotate(35 118 ${y-16})" fill="${c}" ${st}/>`
  : `<ellipse cx="26" cy="${y}" rx="7" ry="9" transform="rotate(25 26 ${y})" fill="${c}" ${st}/><ellipse cx="114" cy="${y}" rx="7" ry="9" transform="rotate(-25 114 ${y})" fill="${c}" ${st}/>`;
const feet=(c,y=124)=>`<ellipse cx="56" cy="${y}" rx="9" ry="6" fill="${c}" ${st}/><ellipse cx="84" cy="${y}" rx="9" ry="6" fill="${c}" ${st}/>`;
const shadow=`<ellipse cx="70" cy="132" rx="40" ry="5" fill="#5B3E2E18"/>`;
const dbl=(d,col,w=4.4)=>`<path d="${d}" stroke="${L}" stroke-width="${w+3.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
function jwi(m='smile'){ const c='#D6CFCB', p='#FFC2CB', b='#FFF6EE';
  return shadow + dbl('M104 116 q28 4 24 -16 q-3 -12 -13 -5',p,3)
  + feet(p) + arms(c,102)
  + `<circle cx="34" cy="42" r="19" fill="${c}" ${st}/><circle cx="34" cy="42" r="10.5" fill="${p}"/><circle cx="106" cy="42" r="19" fill="${c}" ${st}/><circle cx="106" cy="42" r="10.5" fill="${p}"/>`
  + `<ellipse cx="70" cy="86" rx="44" ry="39" fill="${c}" ${st}/><ellipse cx="70" cy="106" rx="22" ry="14" fill="${b}"/>`
  + [[38,70],[102,72],[44,104],[96,104],[70,52]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#B3A8A2"/>`).join('')
  + face(70,78,m==='smile'?'eyes':m,14)
  + `<ellipse cx="70" cy="86" rx="4" ry="3.2" fill="#F48FA0" ${st}/><path d="M65 91 q2.5 3 5 0 q2.5 3 5 0" stroke="${L}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
  + `<path d="M44 86 h-14 M44 91 l-13 4 M96 86 h14 M96 91 l13 4" stroke="${L}" stroke-width="2" stroke-linecap="round"/>`; }
function so4(m='smile'){ const c='#FFFDF8', k='#4E403B', p='#B4614E', mz='#FFD3C6', nz='#E9927F';
  return shadow + feet(k) + arms(c,104)
  + `<path d="M42 42 q-10 -10 -2 -20 q4 8 10 14 Z" fill="#FFE27A" ${st}/><path d="M98 42 q10 -10 2 -20 q-4 8 -10 14 Z" fill="#FFE27A" ${st}/>`
  + `<ellipse cx="22" cy="58" rx="13" ry="6.5" transform="rotate(-18 22 58)" fill="${c}" ${st}/><ellipse cx="118" cy="58" rx="13" ry="6.5" transform="rotate(18 118 58)" fill="${k}" ${st}/><ellipse cx="22" cy="58" rx="7" ry="3" transform="rotate(-18 22 58)" fill="#FFC9D0"/>`
  + `<clipPath id="sk4${U}"><rect x="26" y="36" width="88" height="88" rx="24"/></clipPath>`
  + `<g clip-path="url(#sk4${U})"><rect x="26" y="36" width="88" height="88" fill="${c}"/>`
  + `<path d="M98 36 q14 0 16 10 v12 q-10 2 -14 -6 q-4 -8 -2 -16 Z" fill="${k}"/><path d="M26 94 q12 -6 16 4 q2 10 -16 12 Z" fill="${k}"/>`
  + `<rect x="26" y="108" width="88" height="7" fill="${p}"/>${Array.from({length:14},(_,i)=>`<circle cx="${30+i*6.3}" cy="${108+(i%2)*1.6}" r="2.2" fill="${p}"/>`).join('')}<rect x="26" y="119" width="88" height="7" fill="${p}"/></g>`
  + `<rect x="26" y="36" width="88" height="88" rx="24" fill="none" ${st}/>`
  + `<path d="M64 36 q2 -8 8 -6 q-2 4 2 6" fill="${k}" ${st}/>`
  + `<g transform="translate(70 60) scale(1.25) translate(-70 -60)">${face(70,60,m==='smile'?'eyes':m,15)}</g>`
  + `<ellipse cx="70" cy="88" rx="26" ry="12" fill="${mz}" ${st}/>`
  + `<ellipse cx="59" cy="86" rx="2.6" ry="1.8" fill="${nz}"/><ellipse cx="81" cy="86" rx="2.6" ry="1.8" fill="${nz}"/>`
  + `<path d="M65 91 q2.5 3 5 0 q2.5 3 5 0" stroke="${L}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; }
function hobak(m = 'smile') { const c = '#F7B860';
  return shadow + feet(c) + arms(c, 100)
  + `<circle cx="34" cy="50" r="11" fill="${c}" ${st}/><circle cx="106" cy="50" r="11" fill="${c}" ${st}/><circle cx="34" cy="50" r="4.5" fill="#FFE8CC"/><circle cx="106" cy="50" r="4.5" fill="#FFE8CC"/>`
  + `<ellipse cx="70" cy="86" rx="44" ry="38" fill="${c}" ${st}/>`
  + `<path d="M62 52 v10 M70 50 v12 M78 52 v10 M28 82 h10 M28 92 h8 M112 82 h-10 M112 92 h-8" stroke="${L}" stroke-width="3.2" stroke-linecap="round"/>`
  + `<ellipse cx="70" cy="100" rx="18" ry="11" fill="#FFF3E2"/>` + `<ellipse cx="46" cy="112" rx="3" ry="5" transform="rotate(30 46 112)" fill="#FFF3E2" stroke="#E5A050" stroke-width="1.4"/>`
  + face(70, 88, m, 16) + `<path d="M67 93 L73 93 L70 96 Z" fill="${L}"/>`; }
function chapssal(m = 'smile') { const c = '#FFE6EA', in_ = '#FFC2CC';
  return shadow + feet(c) + arms(c, 100)
  + `<ellipse cx="52" cy="34" rx="10" ry="26" transform="rotate(-10 52 34)" fill="${c}" ${st}/><ellipse cx="88" cy="34" rx="10" ry="26" transform="rotate(10 88 34)" fill="${c}" ${st}/>`
  + `<ellipse cx="52" cy="36" rx="4.5" ry="17" transform="rotate(-10 52 36)" fill="${in_}"/><ellipse cx="88" cy="36" rx="4.5" ry="17" transform="rotate(10 88 36)" fill="${in_}"/>`
  + `<ellipse cx="70" cy="88" rx="44" ry="36" fill="${c}" ${st}/>`
  + `<g transform="translate(70 52)"><path d="M-11 -2 Q-12 14 0 18 Q12 14 11 -2 Q0 -7 -11 -2 Z" fill="#F0606E" ${st}/><path d="M-10 -3 q5 -8 10 -2 q5 -6 10 2" fill="#7CBF6A" ${st}/>${[[-5, 4], [4, 3], [-1, 10], [6, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#FFE27A"/>`).join('')}</g>`
  + face(70, 90, m, 15); }
function yong2(m='smile'){ const c='#6CCBBB', d='#2E9C8C', b='#FFF3D1', g='#FFCF4A';
  const horn=(s)=>`<g transform="translate(70 0) scale(${s} 1) translate(-70 0)"><path d="M54 22 Q48 10 40 4 M47 12 L37 14" stroke="${L}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M54 22 Q48 10 40 4 M47 12 L37 14" stroke="${g}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  return shadow + `<path d="M94 112 Q126 114 124 90 Q122 78 112 82 Q116 100 96 100 Z" fill="${c}" ${st}/><path d="M118 82 l4 -8 l2 9 M124 92 l7 -4 l-3 8" fill="${d}" ${st}/>`
  + feet(c) + horn(1) + horn(-1)
  + `<path d="M46 30 L50 12 L58 22 L64 6 L70 20 L76 6 L82 22 L90 12 L94 30 Z" fill="${d}" ${st}/>`
  + `<rect x="40" y="16" width="60" height="108" rx="30" fill="${c}" ${st}/>`
  + `<ellipse cx="70" cy="98" rx="20" ry="24" fill="${b}" ${st}/><path d="M53 90 q17 5 34 0 M51 102 q19 5 38 0 M56 114 q14 4 28 0" stroke="#E6CFA2" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
  + `<path d="M56 60 q-14 -2 -22 6 q-6 6 0 10" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M84 60 q14 -2 22 6 q6 6 0 10" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
  + `<circle cx="26" cy="92" r="9" fill="${g}" ${st}/><circle cx="23" cy="89" r="2.6" fill="#fff"/>`
  + arms(c,96) + face(70,46,m,13) + `<circle cx="65" cy="56" r="1.4" fill="${L}"/><circle cx="75" cy="56" r="1.4" fill="${L}"/>`; }
function baem4(m='smile'){ const c='#B2E29C', d='#86C873', b='#FFF2BF', t='#FFF4DE';
  const fl=(x,y)=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle cx="${(5*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(5*Math.sin(a*Math.PI/180)).toFixed(1)}" r="4" fill="#FF9DB0" stroke="${L}" stroke-width="1.6"/>`).join('')}<circle r="2.6" fill="#FFE27A"/></g>`;
  return shadow
  + `<path d="M100 104 q14 -10 8 -22 q-3 -5 -7 -2" stroke="${L}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M100 104 q14 -10 8 -22 q-3 -5 -7 -2" stroke="${c}" stroke-width="6.6" fill="none" stroke-linecap="round"/>`
  + `<rect x="50" y="62" width="32" height="50" rx="15" fill="${c}" ${st}/><rect x="59" y="74" width="14" height="34" rx="7" fill="${b}"/>`
  + `<path d="M16 128 Q16 94 70 94 Q124 94 124 128 Z" fill="${t}" ${st}/>`
  + [[34,112],[50,104],[92,106],[108,114],[70,118]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.6" transform="rotate(30 ${x} ${y})" fill="#C9B79A"/>`).join('')
  + `<path d="M30 102 q40 -10 80 0" stroke="#F0E0C4" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
  + `<ellipse cx="66" cy="52" rx="35" ry="27" fill="${c}" ${st}/>`
  + [[50,32],[64,28],[78,31]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 -3.5 L4.5 0 L0 3.5 L-4.5 0 Z" fill="${d}"/>`).join('')
  + fl(90,30)
  + face(66,52,m,14)
  + (m==='smile'?`<path d="M66 65 v5 l-2.2 2.6 M66 70 l2.2 2.6" stroke="#F27A8A" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`:''); }
function mal(m='smile'){ const c='#DDA36C', mn='#7A4B2E', mz='#F8D9BC';
  return shadow
  + `<path d="M104 112 q26 0 24 -26 q-6 6 -10 4 q4 -10 -4 -16 q-2 16 -12 28 Z" fill="${mn}" ${st}/>`
  + feet(mn) + arms(c,106)
  + `<path d="M48 34 L42 10 L60 26 Z" fill="${c}" ${st}/><path d="M92 34 L98 10 L80 26 Z" fill="${c}" ${st}/><path d="M48 28 L46 18 L54 25 Z" fill="#FFBFC7"/><path d="M92 28 L94 18 L86 25 Z" fill="#FFBFC7"/>`
  + `<path d="M98 30 q16 8 14 32 q8 8 2 22 q-8 -10 -14 -14 Z" fill="${mn}" ${st}/>`
  + `<rect x="30" y="24" width="80" height="100" rx="34" fill="${c}" ${st}/>`
  + `<path d="M70 38 q-5 10 0 20 q5 -10 0 -20 Z" fill="#FFF6EA"/>`
  + `<path d="M52 30 q6 -14 18 -6 q10 -10 18 4 q-2 12 -12 10 q-6 8 -14 0 q-8 4 -10 -8 Z" fill="${mn}" ${st}/>`
  + face(70,56,m==='smile'?'eyes':m,19)
  + `<ellipse cx="70" cy="86" rx="27" ry="17" fill="${mz}" ${st}/><ellipse cx="59" cy="83" rx="2.4" ry="3.6" fill="${L}"/><ellipse cx="81" cy="83" rx="2.4" ry="3.6" fill="${L}"/><path d="M63 93 q7 5 14 0" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
function yang4(m='smile'){ const w='#FFFFFF', f='#EBC7A6', d='#7A5E52';
  const ring=Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return [70+40*Math.cos(a),84+35*Math.sin(a)]});
  const ear=(x,r)=>`<g transform="translate(${x} 72) rotate(${r})"><path d="M0 -6 Q14 -6 16 6 Q14 14 4 10 Q-4 4 0 -6 Z" fill="${f}" ${st}/><path d="M3 -1 Q11 -1 12 6 Q10 9 5 7 Z" fill="#FFBFC7"/></g>`;
  return shadow
  + ring.map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="${w}" ${st}/>`).join('')
  + `<ellipse cx="70" cy="84" rx="41" ry="36" fill="${w}"/>`
  + [[40,104],[100,104],[56,116],[86,116]].map(([x,y])=>`<path d="M${x-4} ${y} q4 -6 8 0" stroke="#E3D6C6" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')
  + `<rect x="51" y="114" width="11" height="15" rx="5" fill="${d}" ${st}/><rect x="78" y="114" width="11" height="15" rx="5" fill="${d}" ${st}/>`
  + ear(95,20) + `<g transform="translate(140 0) scale(-1 1)">${ear(95,20)}</g>`
  + `<ellipse cx="70" cy="77" rx="23" ry="22" fill="${f}" ${st}/>`
  + [[58,57],[70,52],[82,57]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9.5" fill="${w}" ${st}/>`).join('') + `<ellipse cx="70" cy="59" rx="19" ry="6" fill="${w}"/>`
  + `<circle cx="80" cy="46" r="4.5" fill="#C8463C" ${st}/>`
  + face(70,79,m,10); }
function wonsung(m='smile'){ const c='#B97A4E', f='#FFE3C4';
  return shadow + dbl('M100 114 q30 2 28 -26 q-2 -16 -14 -10 q-8 6 0 12',c,4.6)
  + feet(c) + arms(c,104)
  + `<circle cx="24" cy="70" r="13" fill="${c}" ${st}/><circle cx="24" cy="70" r="7" fill="${f}"/><circle cx="116" cy="70" r="13" fill="${c}" ${st}/><circle cx="116" cy="70" r="7" fill="${f}"/>`
  + `<ellipse cx="70" cy="82" rx="43" ry="42" fill="${c}" ${st}/>`
  + `<path d="M62 42 q2 -10 8 -6 q0 -8 9 -3" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  + [[36,108,'#8E3B2E'],[104,108,'#8E3B2E'],[48,118,'#F7E3B0'],[92,118,'#F7E3B0']].map(([x,y,k])=>`<ellipse cx="${x}" cy="${y}" rx="3" ry="4.2" fill="${k}" stroke="${L}" stroke-width="1.4"/>`).join('')
  + `<path d="M70 62 Q58 44 44 56 Q34 70 46 88 Q56 104 70 104 Q84 104 94 88 Q106 70 96 56 Q82 44 70 62 Z" fill="${f}" ${st}/>`
  + face(70,76,m==='smile'?'eyes':m,12)
  + `<circle cx="67" cy="86" r="1.5" fill="${L}"/><circle cx="73" cy="86" r="1.5" fill="${L}"/><path d="M62 92 q8 6 16 0" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
function dak(m='smile'){ const c='#FFFFFF', r='#F0574E', y='#FFB238';
  return shadow + feet(y)
  + `<path d="M104 98 Q128 90 126 62 Q116 66 112 76 Q116 58 104 50 Q100 66 100 82 Z" fill="${c}" ${st}/>`
  + `<path d="M56 36 q-6 -14 8 -12 q2 -13 12 -6 q8 -9 13 4 q7 4 -3 14 Z" fill="${r}" ${st}/>`
  + `<path d="M70 30 Q112 30 112 88 Q112 124 70 124 Q28 124 28 88 Q28 30 70 30 Z" fill="${c}" ${st}/>`
  + `<path d="M36 108 q34 8 68 0" stroke="#EFE3D3" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-dasharray="1 6"/>`
  + `<path d="M30 86 q-14 8 -8 24 q12 -2 16 -14 Z" fill="${c}" ${st}/><path d="M110 86 q14 8 8 24 q-12 -2 -16 -14 Z" fill="${c}" ${st}/>`
  + face(70,64,m==='smile'?'eyes':m,15)
  + `<path d="M67 80 q-4 11 3 11 q6 0 2 -11 Z" fill="${r}" ${st}/><path d="M63 73 L77 73 L70 82 Z" fill="${y}" ${st}/>`; }
function jeolmi(m='smile'){ const c='#F6D79B', e='#E3B56A';
  return shadow+feet(c)+arms(c,104)
  +`<rect x="18" y="50" width="104" height="72" rx="26" fill="${c}" ${st}/>`
  +[[34,64],[52,58],[92,60],[108,70],[30,96],[112,100],[46,112],[96,114],[70,58]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#D3A45B"/>`).join('')
  +`<path d="M26 56 Q8 64 12 92 Q20 100 28 84 Q30 68 36 58 Z" fill="${e}" ${st}/><path d="M114 56 Q132 64 128 92 Q120 100 112 84 Q110 68 104 58 Z" fill="${e}" ${st}/>`
  +face(70,84,m,16)+`<ellipse cx="70" cy="80" rx="4.5" ry="3.2" fill="${L}"/>`
  +`<g transform="translate(112 30) rotate(12)"><path d="M0 0 v18" ${st}/><ellipse cx="-4" cy="19" rx="6" ry="4.5" fill="${L}"/><path d="M0 0 q8 2 9 9" ${st} fill="none"/></g>`; }
function dwaeji(m='smile'){ const c='#FFC6CF', d='#F59DAE';
  return shadow + dbl('M110 106 q14 2 12 -8 q-2 -8 -8 -4 q-4 4 2 7',d,3.4)
  + feet(d) + arms(c,102)
  + `<ellipse cx="70" cy="84" rx="45" ry="40" fill="${c}" ${st}/>`
  + `<path d="M34 56 L28 30 L58 44 Z" fill="${c}" ${st}/><path d="M38 50 L35 37 L50 45 Z" fill="${d}"/><path d="M106 56 L112 30 L82 44 Z" fill="${c}" ${st}/><path d="M102 50 L105 37 L90 45 Z" fill="${d}"/>`
  + `<g transform="translate(86 52)">${[0,72,144,216,288].map(a=>`<circle cx="${(6*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(6*Math.sin(a*Math.PI/180)).toFixed(1)}" r="4.6" fill="#FF8FA6" stroke="${L}" stroke-width="1.8"/>`).join('')}<circle r="3" fill="#FFE27A"/></g>`
  + face(70,74,m==='smile'?'eyes':m,17)
  + `<ellipse cx="70" cy="90" rx="13" ry="9" fill="${d}" ${st}/><ellipse cx="65.5" cy="90" rx="2" ry="3.2" fill="${L}"/><ellipse cx="74.5" cy="90" rx="2" ry="3.2" fill="${L}"/>`
  + `<path d="M65 103 q5 4 10 0" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
function jeolpyeon(m = 'smile') { const c = '#FFF9F0';
  return shadow + feet(c) + arms(c, 100)
  + `<path d="M30 50 L36 24 L54 42 Z" fill="${c}" ${st}/><path d="M110 50 L104 24 L86 42 Z" fill="${c}" ${st}/><path d="M36 44 L39 32 L47 40 Z" fill="#FFC2CC"/><path d="M104 44 L101 32 L93 40 Z" fill="#FFC2CC"/>`
  + `<rect x="24" y="40" width="92" height="82" rx="20" fill="${c}" ${st}/>`
  + `<g transform="translate(70 106)" stroke="#E2CDB4" stroke-width="2.2" fill="none">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-7" rx="4" ry="7" transform="rotate(${a})"/>`).join('')}<circle r="3"/></g>`
  + `<path d="M28 76 h-14 M28 82 h-12 M112 76 h14 M112 82 h12" stroke="${L}" stroke-width="2.2" stroke-linecap="round"/>`
  + `<path d="M84 30 q8 -12 18 -6" stroke="#E2CDB4" stroke-width="3" fill="none" stroke-linecap="round"/>`
  + face(70, 72, m, 15) + `<path d="M67 76 L73 76 L70 79 Z" fill="#F08A9A"/>`; }
function girin3(m='smile'){ const c='#FFDB7E', p='#C97A3F', mz='#FFF1D6';
  const blob=(x,y,s,r=0)=>`<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M-1 -.8 Q0 -1.15 1 -.75 Q1.25 .15 .75 .9 Q-.2 1.15 -.95 .65 Q-1.25 -.1 -1 -.8 Z" fill="${p}"/>`;
  return shadow + feet('#8E5A36',126)
  + `<defs><clipPath id="gb${U}"><ellipse cx="70" cy="110" rx="30" ry="16"/><path d="M56 56 L54 112 L86 112 L84 56 Z"/></clipPath><clipPath id="gh${U}"><ellipse cx="70" cy="38" rx="30" ry="26"/></clipPath></defs>`
  + `<path d="M84 58 q8 2 7 8 q6 2 4 9 q6 3 3 10 q5 4 0 10 l-12 -2 Z" fill="${p}" ${st}/>`
  + `<ellipse cx="70" cy="110" rx="30" ry="16" fill="${c}" ${st}/>`
  + `<path d="M56 56 L54 110 L86 110 L84 56 Z" fill="${c}" ${st}/><rect x="56" y="100" width="28" height="14" fill="${c}"/>`
  + `<g clip-path="url(#gb${U})">${blob(62,70,6,10)+blob(78,80,5.5,-20)+blob(62,92,6.5,40)+blob(79,99,5,0)+blob(47,110,6,15)+blob(93,111,6,-30)+blob(70,122,5,0)}</g>`
  + `<path d="M58 18 v-12 M82 18 v-12" stroke="${L}" stroke-width="4" stroke-linecap="round"/><circle cx="58" cy="6" r="5.5" fill="${p}" ${st}/><circle cx="82" cy="6" r="5.5" fill="${p}" ${st}/>`
  + `<ellipse cx="38" cy="26" rx="11" ry="5.5" transform="rotate(-20 38 26)" fill="${c}" ${st}/><ellipse cx="102" cy="26" rx="11" ry="5.5" transform="rotate(20 102 26)" fill="${c}" ${st}/><ellipse cx="38" cy="26" rx="6" ry="2.4" transform="rotate(-20 38 26)" fill="#FFBFC7"/><ellipse cx="102" cy="26" rx="6" ry="2.4" transform="rotate(20 102 26)" fill="#FFBFC7"/>`
  + `<ellipse cx="70" cy="38" rx="30" ry="26" fill="${c}" ${st}/>`
  + `<g clip-path="url(#gh${U})">${blob(46,24,5,20)+blob(94,26,5,-15)+blob(70,14,4.5,0)}</g><ellipse cx="70" cy="38" rx="30" ry="26" fill="none" ${st}/>`
  + `<ellipse cx="70" cy="51" rx="17" ry="10" fill="${mz}" ${st}/><ellipse cx="64" cy="49" rx="1.6" ry="2.2" fill="${L}"/><ellipse cx="76" cy="49" rx="1.6" ry="2.2" fill="${L}"/><path d="M66 54 q4 3 8 0" stroke="${L}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
  + face(70,34,m==='smile'?'eyes':m,14); }
function kkae(m = 'smile') { const c = '#6E6662', w = '#FFFBF2', o = '#F6A545';
  return shadow + feet(o) + arms(c, 98)
  + `<ellipse cx="70" cy="80" rx="40" ry="44" fill="${c}" ${st}/>`
  + [[40, 60], [36, 84], [44, 104], [100, 62], [104, 86], [96, 106], [70, 40], [58, 44], [82, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.6" transform="rotate(30 ${x} ${y})" fill="#3E3633"/>`).join('')
  + `<path d="M70 64 Q56 50 44 62 Q36 80 70 104 Q104 80 96 62 Q84 50 70 64 Z" fill="${w}"/>`
  + face(70, 76, m, 13) + `<path d="M65 82 L75 82 L70 88 Z" fill="${o}" ${st}/>`; }
function seolgi(m='smile',up=false){ const c='#FFFFFF';
  return shadow+feet(c)+arms(c,98,up)
  +`<circle cx="44" cy="34" r="11" fill="${c}" ${st}/><circle cx="96" cy="34" r="11" fill="${c}" ${st}/><circle cx="44" cy="34" r="4.5" fill="#FFD9DE"/><circle cx="96" cy="34" r="4.5" fill="#FFD9DE"/>`
  +`<rect x="28" y="32" width="84" height="90" rx="24" fill="${c}" ${st}/>`
  +`<path d="M36 46 q34 -8 68 0" stroke="#F1E6D6" stroke-width="3" fill="none" stroke-linecap="round"/>`
  +`<path d="M58 14 q-5 -6 0 -12 M70 16 q-5 -7 0 -14 M82 14 q-5 -6 0 -12" stroke="#E3D3C1" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
  +face(70,80,m)+(m==='cheer'?spark(16,40,1)+spark(124,46,.8,'#FFB3BE'):''); }
function daram2(m='smile'){ const c='#E2A064', t='#C9803F', cr='#FFF0D8', s='#7A4B2E';
  return shadow
  + `<path d="M98 112 Q142 110 136 70 Q132 36 108 38 Q88 42 94 60 Q112 56 114 76 Q116 96 96 102 Z" fill="${t}" ${st}/><path d="M104 104 Q130 98 128 72 Q126 50 110 48" stroke="#F1C48E" stroke-width="5" fill="none" stroke-linecap="round"/>`
  + feet(c) + arms(c,104)
  + `<path d="M42 46 Q40 22 56 30 Z" fill="${c}" ${st}/><path d="M98 46 Q100 22 84 30 Z" fill="${c}" ${st}/><path d="M46 40 Q46 30 52 32" stroke="#FFC9B8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M94 40 Q94 30 88 32" stroke="#FFC9B8" stroke-width="3" fill="none" stroke-linecap="round"/>`
  + `<path d="M18 120 Q16 42 70 38 Q124 42 122 120 Z" fill="${c}" ${st}/>`
  + `<path d="M70 40 v22 M56 43 q-3 10 -1 20 M84 43 q3 10 1 20" stroke="${s}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M63 42 q-1 10 0 20 M77 42 q1 10 0 20" stroke="${cr}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  + `<ellipse cx="70" cy="98" rx="38" ry="22" fill="${cr}"/>`
  + `<path d="M36 82 q8 -6 16 -2 M104 82 q-8 -6 -16 -2" stroke="${s}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
  + face(70,92,m==='smile'?'eyes':m,15)
  + `<ellipse cx="70" cy="98" rx="3.2" ry="2.3" fill="${L}"/><path d="M64 101 q3 3 6 0 q3 3 6 0" stroke="${L}" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="67" y="103" width="6" height="6" rx="1.5" fill="#fff" stroke="${L}" stroke-width="1.8"/>`
  + `<g transform="translate(20 104)"><ellipse cx="0" cy="6" rx="8" ry="9" fill="#D19A5E" ${st}/><path d="M-9 0 q9 -9 18 0 Z" fill="#8A5A3C" ${st}/><path d="M0 -6 v-4" ${st}/></g>`; }
function kkul(m='smile',up=false){ const c='#FFE27A', o='#F6A545';
  return shadow+feet(o)+(up?arms(c,92,true):`<path d="M30 92 q-12 2 -10 14 q8 2 14 -6" fill="${c}" ${st}/><path d="M110 92 q12 2 10 14 q-8 2 -14 -6" fill="${c}" ${st}/>`)
  +`<circle cx="70" cy="82" r="44" fill="${c}" ${st}/>`
  +`<path d="M44 46 Q70 30 96 46 Q96 56 90 54 Q88 66 82 60 Q80 52 74 54 Q70 70 64 58 Q58 52 54 58 Q48 60 50 52 Q44 54 44 46 Z" fill="#F6B44A" opacity=".9" ${st}/>`
  +`<path d="M66 40 q4 -10 10 -4" ${st} fill="none"/>`
  +face(70,84,m,15)+`<path d="M65 90 L75 90 L70 96 Z" fill="${o}" ${st}/>`
  +(up||m==='cheer'?spark(20,36,1)+spark(122,34,1.1)+spark(118,70,.7,'#FFB3BE'):''); }

export const FRIENDS = [
  { id: 'jwi', name: '찍찍', animal: '쥐', draw: jwi },
  { id: 'so', name: '음메', animal: '소', draw: so4 },
  { id: 'horang', name: '어흥', animal: '호랑이', draw: hobak },
  { id: 'tokki', name: '토토', animal: '토끼', draw: chapssal },
  { id: 'yong', name: '용용', animal: '용', draw: yong2 },
  { id: 'baem', name: '스르', animal: '뱀', draw: baem4 },
  { id: 'mal', name: '히힝', animal: '말', draw: mal },
  { id: 'yang', name: '몽실', animal: '양', draw: yang4 },
  { id: 'wonsung', name: '우끼', animal: '원숭이', draw: wonsung },
  { id: 'dak', name: '꼬꼬', animal: '닭', draw: dak },
  { id: 'gae', name: '보리', animal: '강아지', draw: jeolmi },
  { id: 'dwaeji', name: '꿀꿀', animal: '돼지', draw: dwaeji },
  { id: 'goyang', name: '나비', animal: '고양이', draw: jeolpyeon },
  { id: 'girin', name: '키키', animal: '기린', draw: girin3 },
  { id: 'peng', name: '펭펭', animal: '펭귄', draw: kkae },
  { id: 'gom', name: '곰곰', animal: '곰', draw: seolgi },
  { id: 'daram', name: '토리', animal: '다람쥐', draw: daram2 },
  { id: 'byeong', name: '삐약', animal: '병아리', draw: kkul },
];
export const ZODIAC = FRIENDS.slice(0, 12).map((f) => f.id);
export const MOODS = ['smile', 'open', 'cheer', 'wow', 'cry'];
let seq = 0;
export function friendById(id) { return FRIENDS.find((f) => f.id === id) || null; }
const picked = {};
// 무작위 친구: key 를 주면 같은 페이지 안에서는 같은 친구
export function randomFriend(key = '', rnd = Math.random) {
  if (key && picked[key]) return picked[key];
  const f = FRIENDS[Math.min(FRIENDS.length - 1, Math.floor(rnd() * FRIENDS.length))];
  if (key) picked[key] = f;
  return f;
}
// 친구 그림 SVG 글자 (viewBox 140×140)
export function friendSvg(f, { mood = 'smile', size = 140, label = true } = {}) {
  if (typeof f === 'string') f = friendById(f);
  if (!f) return '';
  if (!MOODS.includes(mood)) mood = 'smile';
  U = '_f' + (++seq);
  const g = f.draw(mood);
  const t = label ? `<title>${f.name} (${f.animal})</title>` : '';
  return `<svg viewBox="0 0 140 140" width="${size}" height="${size}" role="img" aria-label="${f.name}">${t}${g}</svg>`;
}
// <ttok-friend> 꼬리표: who(없으면 무작위) · mood · size · key(같은 key는 같은 친구)
if (typeof customElements !== 'undefined' && !customElements.get('ttok-friend')) {
  customElements.define('ttok-friend', class extends HTMLElement {
    static get observedAttributes() { return ['mood', 'who']; }
    connectedCallback() { this.paint(); }
    attributeChangedCallback() { if (this.isConnected) this.paint(); }
    get friend() { return this._f; }
    paint() {
      const who = this.getAttribute('who');
      this._f = (who && friendById(who)) || this._f || randomFriend(this.getAttribute('key') || '');
      this.style.display = this.style.display || 'inline-block';
      this.innerHTML = friendSvg(this._f, { mood: this.getAttribute('mood') || 'smile', size: +this.getAttribute('size') || 120 });
    }
  });
}
