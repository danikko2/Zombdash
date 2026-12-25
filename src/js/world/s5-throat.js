//# world/s5-throat.js — Iron Throat (map 27), the garrison half of the secret base, first part: helpers, its dark, the floors (poured concrete, linoleum, steel, bare rock …), the walls and their tops, the slanted corners, the light on what stands (Dec 25, 2026)
//# Its functions and constants start with irt / IRT (one global scope: two modules with the same name, and the later one silently wins). The map file is written by tools/gen/section5-throat.js from the table of rooms in tools/gen/throat-layout.js.
//# The further parts: s5-throat-2.js the garrison (dock, guard room, mess hall, quarters) · -3 machines (reactors, motor pool, pumps, the Lung, the lift) · -4 what moves and glows, the command wing. What happens where: raid/plan-throat.js.
const IRTID='builtin-throat',irtOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===IRTID)},irtIs=()=>typeof HS!='undefined'&&!!HS&&HS.CM===IRTID&&!!HS.PV;
const irtErr=[];   // what went wrong while building or drawing (the suite wants none)
const irtSay=(w,e)=>{if(irtErr.length<30)irtErr.push(w+': '+(e&&(e.stack||e.message)||e))};
const irtTx=(k,w,h,f)=>whTx('irt|'+k,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),f),irtR=(a,b=0,c=0)=>pvHash(Math.round(a),Math.round(b),c+9101);
// a number from 0 to 1 that goes by the spot a thing stands on; a prop's own var; seconds
const irtH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+9103),irtV=v=>v.o&&v.o.vr!=null?+v.o.vr:v.o&&v.o.var!=null?+v.o.var:irtH(v,1),irtT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000;
const irtSm=u=>u<=0?0:u>=1?1:u*u*(3-2*u),irtMix=(a,b,k)=>{const A=cmLtRGB(a),B=cmLtRGB(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const irtLn=(q,x0,y0,x1,y1,w,c)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(x0,y0);q.lineTo(x1,y1);q.stroke()};
// walls and pillars go see-through by how near a player is to what they hide
for(const L of[PVSMOOTH])L.add(IRTID);
// ---------- the dark ----------
// No daylight anywhere: only the lamps, over a dark that still shows where the floor is (a zombie is to be seen from 300 px away without a flashlight, on a phone too)
CMLTI.irtdark={id:'irtdark',n:'Deep in the mountain',d:'No daylight at all: only the lamps of a base under a volcano (Iron Throat).',mul:'#34363f',scr:'70,84,110',sa:.035,lit:1,def:1};

// ================= colours =================
const IRTC={cb:'#7b7c78',cl:'#8f908a',cd:'#5f605d',ck:'#3c3d3e',gr:'#55664a',gl:'#6b7d5b',gd:'#3f4d38',ye:'#d8a42a',yl:'#f0c44a',yd:'#8f6a1c',re:'#b13a2e',rl:'#d9584a',rd:'#6f231d',st:'#737a86',sl:'#979faa',sd:'#4b515c',sk:'#2b2f37',rk:'#574b46',rl2:'#75655d',rkd:'#39302d',wd:'#6e4b31',wl:'#8b6342',wk:'#462e1f',br:'#c39a4a',bl:'#3f6f9f',ink:'#141318',pa:'#d9d3c0'};
// noise that repeats after 256 px: c the size of a cell
const irtW=(i,n)=>((i%n)+n)%n;
const irtN=(x,y,c,k)=>{const n=Math.round(256/c),u=x/c,v=y/c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),f=(p,r)=>pvHash(irtW(p,n),irtW(r,n),k+9111);return(f(i,j)*(1-s)+f(i+1,j)*s)*(1-t)+(f(i,j+1)*(1-s)+f(i+1,j+1)*s)*t};

// ================= floors =================
// Each floor is one picture of 256 px that repeats (its joints fall on multiples of 64 or 128); the room painter lays it out and puts the dirt of the place on it
const irtG=(k,f)=>irtTx('g|'+k,256,256,(q,w,h)=>f(q,w,h));
const irtGrain=(q,C,s,k,mix=.45)=>{for(let y=0;y<256;y+=s)for(let x=0;x<256;x+=s){const n=irtN(x,y,64,k)*(1-mix)*.6+irtN(x,y,16,k+1)*(1-mix)*.4+pvHash(x,y,k+9200)*mix;spR(q,C[Math.min(C.length-1,n*C.length|0)],x,y,s,s)}};
const irtCrack=(q,x,y,a,l,k,c='rgba(24,24,28,.5)')=>{q.strokeStyle=c;q.lineWidth=1;q.beginPath();q.moveTo(x,y);for(let i=0;i<l;i++){a+=(pvHash(i,k,9301)-.5)*1.1;x+=Math.cos(a)*7;y+=Math.sin(a)*7;q.lineTo(x,y)}q.stroke()};
const IRTGT={
 // poured concrete: slabs of 128, form marks, hairline cracks (docks, the wide roads)
 slab:()=>irtG('slab',q=>{irtGrain(q,['#74746f','#7b7b76','#82827c','#898983'],2,1);for(let i=0;i<420;i++){const x=pvHash(i,1,9210)*254,y=pvHash(i,2,9210)*254;spR(q,i%3?'rgba(255,255,248,.09)':'rgba(20,22,28,.16)',x,y,2+(i%2),1)}}),
 // Broadway: the same concrete, trodden smooth and mopped four times a day: long soft streaks, a dull shine
 bway:()=>irtG('bway',q=>{irtGrain(q,['#6f726f','#767975','#7d807b','#84877f'],2,4,.3);for(let i=0;i<70;i++){const x=pvHash(i,1,9220)*256,y=pvHash(i,2,9220)*256,l=24+pvHash(i,3,9220)*70;for(const o of[0,-256])spR(q,i%2?'rgba(230,236,232,.055)':'rgba(24,28,34,.06)',x+o,y,l,2+pvHash(i,4,9220)*3)}}),
 // the motor pool's floor: older, darker, oil in it, scraped by tracks
 oil:()=>irtG('oil',q=>{irtGrain(q,['#5e5d59','#66655f','#6d6c66','#75736c'],2,7);for(let i=0;i<260;i++)spR(q,i%3?'rgba(255,250,236,.07)':'rgba(16,14,14,.16)',pvHash(i,1,9230)*250,pvHash(i,2,9230)*254,2+pvHash(i,3,9230)*6,1)}),
 // linoleum: grey-green squares of 32, waxed, some of them replaced
 lino:null,
 // the mess hall: cream and olive, big squares
 mess:null,
 // white tiles of 16 with grey grout (kitchen, washroom, laundry)
 tile:null,
 // the infirmary: pale green squares, a darker one now and then
 infirm:null,
 // parquet laid in a herringbone: the officers' side of things
 wood:null,
 // dormitories: brown linoleum in long strips, worn pale along the middle
 dorm:()=>irtG('dorm',q=>{irtGrain(q,['#66594b','#6c5f50','#716455','#776a5a'],2,12,.35);for(let k=0;k<256;k+=64){spR(q,'rgba(24,18,14,.5)',0,k,256,2);spR(q,'rgba(255,240,216,.12)',0,k+2,256,1)}for(let i=0;i<60;i++)spR(q,i%2?'rgba(255,238,210,.07)':'rgba(20,14,12,.10)',pvHash(i,1,9290)*240,pvHash(i,2,9290)*254,12+pvHash(i,3,9290)*40,1)}),
 // steel grating over a trough of cables: one sees them run below
 grate:null,
 // steel plates with raised diamonds, bolted down (the reactors, the lift)
 plate:()=>irtG('plate',q=>{irtGrain(q,['#4f555f','#535964','#575d68','#5b626d'],4,15,.3);for(let y=4;y<256;y+=16)for(let x=4;x<256;x+=16){const v=((x+y)>>4)%2;q.strokeStyle='rgba(206,216,228,.22)';q.lineWidth=2;q.beginPath();if(v){q.moveTo(x,y+8);q.lineTo(x+8,y)}else{q.moveTo(x,y);q.lineTo(x+8,y+8)}q.stroke();q.strokeStyle='rgba(12,14,20,.28)';q.lineWidth=1;q.beginPath();if(v){q.moveTo(x+1,y+10);q.lineTo(x+9,y+2)}else{q.moveTo(x,y+2);q.lineTo(x+8,y+10)}q.stroke()}for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=i*128,y=j*128;spR(q,'#23262e',x,y,128,2);spR(q,'#23262e',x,y,2,128);spR(q,'rgba(220,230,240,.22)',x+2,y+2,126,1);spR(q,'rgba(220,230,240,.22)',x+2,y+2,1,126);for(const a of[8,118])for(const b of[8,118]){spR(q,'#2a2e36',x+a-1,y+b-1,5,5);spR(q,'#9aa2ae',x+a,y+b,2,2)}}}),
 // terrazzo with brass strips: the Crossing
 terr:()=>irtG('terr',q=>{spR(q,'#77756c',0,0,256,256);const C=['#8d897c','#656158','#a39c88','#5c6b58','#7e5f50','#91866c'];for(let i=0;i<2600;i++){const u=pvHash(i,3,9320);spR(q,C[u*6|0],pvHash(i,1,9320)*254|0,pvHash(i,2,9320)*254|0,2+(u*7%2|0),2)}for(let i=0;i<200;i++)spR(q,'rgba(255,255,244,.10)',pvHash(i,4,9320)*240,pvHash(i,5,9320)*254,8+pvHash(i,6,9320)*18,1)}),
 // bare rock underfoot: trodden grit and flat stones (where nobody ever poured a floor)
 rock:()=>irtG('rock',q=>{irtGrain(q,['#453c39','#4d4340','#554a46','#5e524d'],4,18,.35);for(let i=0;i<500;i++)spR(q,i%2?'rgba(255,236,214,.08)':'rgba(10,8,10,.22)',pvHash(i,5,9330)*254|0,pvHash(i,6,9330)*254|0,2,2)}),
 // what the crater blows in: grey ash over black rock
 ash:()=>irtG('ash',q=>{irtGrain(q,['#2f2c30','#38353a','#444045','#524d52','#625c60'],4,21,.3);for(let i=0;i<500;i++)spR(q,i%2?'rgba(190,184,188,.12)':'rgba(8,6,10,.25)',pvHash(i,1,9340)*252,pvHash(i,2,9340)*254,3,2)}),
 // stone slabs of dark green marble: Command
 marb:null,
 // black rubber mats, their rims, chalk and sand trodden in (the firing range, the boxing club)
 mat:()=>irtG('mat',q=>{irtGrain(q,['#33343a','#37383e','#3b3c43'],4,24,.4);for(let y=0;y<256;y+=8)for(let x=(y/8%2)*8;x<256;x+=16)spR(q,'rgba(255,255,255,.045)',x,y,6,3);for(let k=0;k<256;k+=128){spR(q,'rgba(10,10,14,.7)',k,0,2,256);spR(q,'rgba(10,10,14,.7)',0,k,256,2);spR(q,'rgba(200,204,214,.10)',k+2,0,1,256);spR(q,'rgba(200,204,214,.10)',0,k+2,256,1)}for(let i=0;i<120;i++)spR(q,'rgba(214,206,190,.10)',pvHash(i,1,9360)*250,pvHash(i,2,9360)*254,4+pvHash(i,3,9360)*8,2)}),
 // the parade hall: the smoothest concrete of the whole base, polished by boots
 parade:()=>irtG('parade',q=>{irtGrain(q,['#6d6b67','#726f6b','#77746f','#7b7973'],2,27,.25);for(let i=0;i<60;i++){const y=pvHash(i,1,9370)*256,x=pvHash(i,2,9370)*256,l=30+pvHash(i,3,9370)*90;for(const o of[0,-256])spR(q,i%2?'rgba(255,250,238,.05)':'rgba(18,18,24,.05)',x+o,y,l,2)}spR(q,'rgba(26,26,30,.34)',0,0,256,1);spR(q,'rgba(26,26,30,.34)',0,0,1,256)}),
 // the last corridor: white panels, a hair of light between them (Day Zero begins to show through)
 clean:()=>irtG('clean',q=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const u=pvHash(i,j,9380);spR(q,['#c2c8ca','#c7cdcf','#bdc3c6'][u*3|0],i*64,j*64,64,64);spR(q,'rgba(255,255,255,.45)',i*64,j*64,64,1);spR(q,'rgba(60,72,80,.34)',i*64,j*64+63,64,1);spR(q,'rgba(60,72,80,.24)',i*64+63,j*64,1,64)}})};
const IRTGF={slab:'#7b7b76',bway:'#767975',oil:'#66655f',lino:'#747e70',mess:'#86866c',tile:'#bfc4c1',infirm:'#a4b8ae',wood:'#6f4d34',dorm:'#6c5f50',grate:'#3a3f48',plate:'#535964',terr:'#77756c',rock:'#4d4340',ash:'#444045',marb:'#4c5a50',mat:'#37383e',parade:'#726f6b',clean:'#c2c8ca'};

// Squares, joints, cracks and stains are drawn where they lie in the world, each with luck of its own: no picture that comes back after 256 px (the lead, Dec 25)
const irtCells=(g,o,s,f)=>{for(let j=Math.floor(o.y/s);j*s<o.y+o.h;j++)for(let i=Math.floor(o.x/s);i*s<o.x+o.w;i++)f(i*s,j*s,i,j)},irtJoint=(g,o,s,d,l,w=2)=>{for(let x=Math.floor(o.x/s)*s;x<o.x+o.w;x+=s){spR(g,d,x,o.y,w,o.h);spR(g,l,x+w,o.y,1,o.h)}for(let y=Math.floor(o.y/s)*s;y<o.y+o.h;y+=s){spR(g,d,o.x,y,o.w,w);spR(g,l,o.x,y+w,o.w,1)}};
const irtSpeck=(g,o,k,a,b,m)=>{const n=o.w*o.h/m;for(let i=0;i<n;i++)spR(g,i%2?a:b,o.x+irtR(i,o.x+k,711)*(o.w-4),o.y+irtR(i,o.y+k,712)*(o.h-1),2+irtR(i,k,713)*5,1)};
const IRTGW={
 slab:(g,o)=>irtJoint(g,o,128,'rgba(26,27,32,.62)','rgba(255,255,246,.16)'),bway:(g,o)=>irtJoint(g,o,128,'rgba(28,30,34,.5)','rgba(255,255,246,.13)'),oil:(g,o)=>irtJoint(g,o,128,'rgba(20,20,22,.6)','rgba(255,250,236,.10)'),
 lino:(g,o)=>{irtCells(g,o,32,(x,y,i,j)=>{const u=pvHash(i,j,9240),c=(i+j)%2?['#7d8778','#828c7c','#788273']:['#6b7569','#707a6d','#667064'];spR(g,u>.985?'#8d8a74':u<.012?'#59645b':c[u*3|0],x,y,32,32);spR(g,'rgba(255,255,250,.10)',x,y,32,1);spR(g,'rgba(20,24,22,.26)',x,y+31,32,1);spR(g,'rgba(20,24,22,.18)',x+31,y,1,32)});irtSpeck(g,o,1,'rgba(255,255,250,.06)','rgba(16,20,20,.10)',190)},
 mess:(g,o)=>{irtCells(g,o,64,(x,y,i,j)=>{const u=pvHash(i,j,9250);spR(g,(i+j)%2?['#a39d85','#a8a289','#9d977f'][u*3|0]:['#6a7357','#6f785b','#656e53'][u*3|0],x,y,64,64);spR(g,'rgba(255,255,246,.13)',x,y,64,1);spR(g,'rgba(255,255,246,.09)',x,y,1,64);spR(g,'rgba(20,22,16,.34)',x,y+62,64,2);spR(g,'rgba(20,22,16,.24)',x+62,y,2,64);if(u>.93){g.strokeStyle='rgba(20,22,16,.4)';g.lineWidth=1;g.beginPath();g.moveTo(x+8+u*20,y);g.lineTo(x+20,y+24);g.lineTo(x,y+40);g.stroke()}});irtSpeck(g,o,2,'rgba(255,255,246,.07)','rgba(20,20,14,.10)',130)},
 tile:(g,o)=>{spR(g,'#8d9292',o.x,o.y,o.w,o.h);irtCells(g,o,16,(x,y,i,j)=>{const u=pvHash(i,j,9260);spR(g,u>.985?'#a5a9a4':u<.006?'#7f8886':['#bfc4c1','#c5cac7','#b9bfbc','#cbd0cc'][u*4|0],x+1,y+1,15,15);spR(g,'rgba(255,255,255,.30)',x+1,y+1,15,1);spR(g,'rgba(40,50,54,.13)',x+1,y+14,15,2)})},
 infirm:(g,o)=>irtCells(g,o,32,(x,y,i,j)=>{const u=pvHash(i,j,9270);spR(g,(i*3+j*5)%11==0?'#7fa093':['#a4b8ae','#a9bdb3','#9fb3a9'][u*3|0],x,y,32,32);spR(g,'rgba(255,255,255,.18)',x,y,32,1);spR(g,'rgba(30,50,46,.22)',x,y+31,32,1);spR(g,'rgba(30,50,46,.16)',x+31,y,1,32)}),
 wood:(g,o)=>{const C=['#6b4a30','#75523a','#7e5a3f','#684529','#735036'];irtCells(g,o,32,(x,y,i,j)=>{const v=(i+j)%2;for(let k=0;k<4;k++){const u=pvHash(i*4+k,j,9280),c=C[u*5|0];if(v){spR(g,c,x+k*8,y,8,32);spR(g,'rgba(24,14,8,.45)',x+k*8+7,y,1,32);spR(g,'rgba(255,222,180,.10)',x+k*8,y,1,32)}else{spR(g,c,x,y+k*8,32,8);spR(g,'rgba(24,14,8,.45)',x,y+k*8+7,32,1);spR(g,'rgba(255,222,180,.12)',x,y+k*8,32,1)}}})},
 marb:(g,o)=>irtCells(g,o,64,(x,y,i,j)=>{const u=pvHash(i,j,9350);spR(g,(i+j)%2?['#3e4f45','#42544a'][u*2|0]:['#59645b','#5e6960'][u*2|0],x,y,64,64);g.save();g.beginPath();g.rect(x,y,64,64);g.clip();for(let k=0;k<3;k++){const a=x+pvHash(i*5+k,j,9351)*64,b=y+pvHash(i*5+k,j,9352)*64,d=pvHash(i*5+k,j,9353)*6.28;g.strokeStyle=k%2?'rgba(190,206,192,.16)':'rgba(14,22,18,.3)';g.lineWidth=k?1:2;g.beginPath();g.moveTo(a-Math.cos(d)*50,b-Math.sin(d)*50);g.quadraticCurveTo(a+Math.sin(d)*12,b-Math.cos(d)*12,a+Math.cos(d)*50,b+Math.sin(d)*50);g.stroke()}g.restore();spR(g,'rgba(12,18,14,.6)',x,y,64,1);spR(g,'rgba(12,18,14,.6)',x,y,1,64);spR(g,'rgba(220,236,222,.13)',x+1,y+1,62,1)}),
 // cables under a grating: they run the long way of the tunnel, now and then one crosses to its neighbour
 grate:(g,o)=>{const hz=o.w>=o.h,C=['#2b3d52','#523226','#2f4a34','#4a4530','#3a3a42'],L=hz?o.w:o.h,B=hz?o.h:o.w,R=(c,a,b,l,t)=>hz?spR(g,c,o.x+a,o.y+b,l,t):spR(g,c,o.x+b,o.y+a,t,l);spR(g,'#17181d',o.x,o.y,o.w,o.h);for(let i=0;i*21<B+20;i++){let a=0,b=6+i*21+irtR(i,o.x+o.y,721)*7;const c=C[(i*3+Math.round(o.x/64))%5];while(a<L){const l=90+irtR(a,i,722)*240,n=6+i*21+irtR(a+7,i,723)*7;R('#0f1014',a,b+5,l,3);R(c,a,b,l,6);R(pcSh(c,1.5),a,b+1,l,1);R(c,a+l-3,Math.min(b,n),6,Math.abs(n-b)+6);a+=l;b=n}}
  for(let y=Math.floor(o.y/8)*8;y<o.y+o.h;y+=8){spR(g,'#565c66',o.x,y,o.w,2);spR(g,'#7e8590',o.x,y,o.w,1)}for(let x=Math.floor(o.x/32)*32;x<o.x+o.w;x+=32){spR(g,'#4a5059',x,o.y,4,o.h);spR(g,'#767d88',x,o.y,1,o.h)}for(let x=Math.floor(o.x/128)*128;x<o.x+o.w;x+=128){spR(g,'#686f7a',x,o.y,6,o.h);spR(g,'#8f97a2',x,o.y,1,o.h)}for(let y=Math.floor(o.y/128)*128;y<o.y+o.h;y+=128){spR(g,'#686f7a',o.x,y,o.w,6);spR(g,'#8f97a2',o.x,y,o.w,1)}},
 rock:(g,o)=>irtCells(g,o,30,(x,y,i,j)=>{const u=k=>pvHash(i*7+k,j*5+k,9330);if(u(1)<.3)return;const a=x+u(2)*18,b=y+u(3)*20,w=6+u(4)*17,h=4+u(5)*9;spR(g,'rgba(18,14,14,.4)',a+1,b+2,w,h);spR(g,['#61554f','#6a5d56','#584c47'][u(6)*3|0],a,b,w,h);spR(g,'rgba(255,236,214,.13)',a,b,w,1)})
};
// one picture of 256 px laid out, every square turned over by luck
function irtLay(g,T,o){for(let y=Math.floor(o.y/256)*256;y<o.y+o.h;y+=256)for(let x=Math.floor(o.x/256)*256;x<o.x+o.w;x+=256){const u=pvHash(x/256,y/256,9400),a=u<.5,b=(u*8|0)%2;if(!a&&!b){g.drawImage(T,x,y);continue}g.save();g.translate(x+(a?256:0),y+(b?256:0));g.scale(a?-1:1,b?-1:1);g.drawImage(T,0,0);g.restore()}}
// the floor is not the same shade everywhere: wide, soft patches, lighter where people walk
function irtShade(g,o,k=1){const n=Math.max(2,Math.round(o.w*o.h/21000)),h=(i,q)=>irtR(i+o.x,q+o.y,731);for(let i=0;i<n;i++){const r=44+h(i,1)*110,x=o.x+h(i,2)*o.w,y=o.y+h(i,3)*o.h,a=(.035+h(i,4)*.05)*k,c=h(i,5)<.54?'14,14,20':'255,250,236',G=g.createRadialGradient(x,y,r*.15,x,y,r);G.addColorStop(0,'rgba('+c+','+a.toFixed(3)+')');G.addColorStop(1,'rgba('+c+',0)');g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)}}
// cracks: from a joint or a corner across the slab, no two alike; only where concrete is
const IRTCRK={slab:1,bway:.6,oil:1.1,parade:.35};
function irtCracks(g,o,fl){const n=Math.round(o.w*o.h/52000*(IRTCRK[fl]||0)+(IRTCRK[fl]?irtR(o.x,o.y,741)*.8:0));for(let i=0;i<n;i++){const h=q=>irtR(i*13+o.x,q+o.y,742),s=128,ed=h(1)<.5,x=ed?Math.round((o.x+h(2)*o.w)/s)*s:o.x+h(2)*o.w,y=ed?o.y+h(3)*o.h:Math.round((o.y+h(3)*o.h)/s)*s,a=(ed?0:Math.PI/2)+(h(4)<.5?Math.PI:0)+(h(5)-.5)*1.2,l=4+(h(6)*9|0);g.save();g.lineCap='round';irtCrack(g,x,y,a,l,i+Math.round(o.x),'rgba(24,24,28,.46)');if(h(7)<.5)irtCrack(g,x+Math.cos(a)*22,y+Math.sin(a)*22,a+(h(8)<.5?.8:-.8),l>>1,i+77+Math.round(o.x),'rgba(24,24,28,.36)');g.restore()}}

// ================= the looks: what floor, what wall =================
// fl: the floor above · wl: the wall's painter (IRTWT) · c, c2: its paint and the line over it · dirt: how much of it lies about · sill: a strip along the foot of the walls (its colour)
const IRTLK={ash:{fl:'ash',wl:'rock'},dock:{fl:'slab',wl:'conc',c:'#8d6f2a',c2:'#d8a42a',haz:1,dirt:1},guard:{fl:'lino',wl:'conc',c:'#55664a',c2:'#c9c39a',dirt:.6,sill:'#4a4f49'},bway:{fl:'bway',wl:'conc',c:'#55664a',c2:'#c9c39a',num:1,dirt:.7},road:{fl:'slab',wl:'conc',c:'#7c7c78',c2:'#d8a42a',haz:1,dirt:1},
 rock:{fl:'rock',wl:'rock',dirt:1},mess:{fl:'mess',wl:'conc',c:'#6f7a52',c2:'#d9d2ac',dirt:.5,sill:'#4b4a3a'},kitchen:{fl:'tile',wl:'tile',c:'#8fa39a',dirt:.4},cook:{fl:'dorm',wl:'plas',c:'#8a7a5c',c2:'#c9b98e',dirt:.3},quarters:{fl:'lino',wl:'conc',c:'#4f6270',c2:'#c2cbd0',num:1,dirt:.6,sill:'#4a4f55'},dorm:{fl:'dorm',wl:'plas',c:'#5d6b60',c2:'#b9bda8',dirt:.4,sill:'#3f3a34'},
 wash:{fl:'tile',wl:'tile',c:'#7d9aa3',dirt:.5},infirm:{fl:'infirm',wl:'plas',c:'#86a497',c2:'#dfe8e0',dirt:.3,sill:'#5f7a70'},rec:{fl:'wood',wl:'plas',c:'#94543c',c2:'#e4c48a',dirt:.2,sill:'#3a2518'},hub:{fl:'terr',wl:'conc',c:'#55664a',c2:'#d8a42a',dirt:.4},cable:{fl:'grate',wl:'rock2',dirt:.2},
 r1:{fl:'plate',wl:'steel',c:'#5c6673',dirt:.3},r2:{fl:'plate',wl:'steel',c:'#4d6470',dirt:.3},brig:{fl:'slab',wl:'conc',c:'#6a6660',c2:'#8f8a80',dirt:1},cell:{fl:'slab',wl:'scratch',dirt:1},lung:{fl:'grate',wl:'steel',c:'#66695f',dirt:.3},motor:{fl:'oil',wl:'conc',c:'#6d6f45',c2:'#d8a42a',haz:1,num:1,dirt:1},office:{fl:'lino',wl:'plas',c:'#7a7c62',c2:'#cfc9a4',dirt:.4,sill:'#4a4a3c'},
 range:{fl:'mat',wl:'conc',c:'#5d5a54',c2:'#a89f8a',dirt:.8},armory:{fl:'slab',wl:'steel',c:'#5a5f4c',dirt:.5},pay:{fl:'slab',wl:'steel',c:'#6b5d3c',dirt:.3},gym:{fl:'mat',wl:'plas',c:'#7a3a30',c2:'#d9c9a0',dirt:.5},pump:{fl:'slab',wl:'wet',c:'#4d6b6a',dirt:1},cmd:{fl:'marb',wl:'wood',dirt:.1},radio:{fl:'lino',wl:'wood',dirt:.4},
 war:{fl:'wood',wl:'wood',dirt:.2},wait:{fl:'marb',wl:'wood',dirt:.2},gallery:{fl:'marb',wl:'wood',dirt:.1},trophy:{fl:'wood',wl:'wood',dirt:.1},parade:{fl:'parade',wl:'hall',c:'#6b2f2a',c2:'#c39a4a',dirt:.4},gate:{fl:'slab',wl:'conc',c:'#6b2f2a',c2:'#c39a4a',haz:1,dirt:.8},clean:{fl:'clean',wl:'clean',dirt:0},lift:{fl:'plate',wl:'steel',c:'#5c6673',dirt:.4}};
const irtLook=k=>IRTLK[k]||IRTLK.bway;
const irtPoly=(a)=>{const c=(a.o&&+a.o.cut)||0,x=a.x,y=a.y,X_=a.x+a.w,Y_=a.y+a.h;return c>0?[[x+c,y],[X_-c,y],[X_,y+c],[X_,Y_-c],[X_-c,Y_],[x+c,Y_],[x,Y_-c],[x,y+c]]:[[x,y],[X_,y],[X_,Y_],[x,Y_]]};
// what lies about on a floor by itself: grit, scuffs, drips, a stain where the wall meets it. Always the same for the same room
function irtDirt(g,a,L){const n=Math.round(a.w*a.h/9000*(L.dirt||0)),h=(i,k)=>pvHash(i+Math.round(a.x),k+Math.round(a.y),9401);for(let i=0;i<n;i++){const x=a.x+h(i,1)*a.w,y=a.y+h(i,2)*a.h,u=h(i,3);if(u<.42){const l=8+h(i,4)*26,d=h(i,5)*3.14;g.save();g.translate(x,y);g.rotate(d);g.fillStyle='rgba(22,20,24,'+(.10+h(i,6)*.14).toFixed(3)+')';g.fillRect(-l/2,-1,l,1+h(i,7)*2);g.restore()}
  else if(u<.78){g.fillStyle=h(i,4)<.5?'rgba(20,18,22,.26)':'rgba(214,206,190,.18)';for(let k=0;k<4;k++)g.fillRect(Math.round(x+(h(i*9+k,8)-.5)*22),Math.round(y+(h(i*9+k,9)-.5)*16),2+(h(i*9+k,10)*3|0),2)}
  else{const r=10+h(i,4)*22;g.fillStyle='rgba(24,20,20,'+(.05+h(i,5)*.08).toFixed(3)+')';g.beginPath();for(let j=0;j<=12;j++){const b=j/12*6.2832,R=r*(.7+h(i*13+j%12,11)*.5);j?g.lineTo(x+Math.cos(b)*R,y+Math.sin(b)*R*.75):g.moveTo(x+Math.cos(b)*R,y+Math.sin(b)*R*.75)}g.fill()}}}
function irtRoomF(g,o){const k=po(o,'k','bway'),L=irtLook(k),P=irtPoly(o);if(!hwCan()){cmFillPoly(g,P,IRTGF[L.fl]||'#777');return}
 g.save();g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();if(IRTGT[L.fl])irtLay(g,IRTGT[L.fl](),o);if(IRTGW[L.fl])IRTGW[L.fl](g,o);irtShade(g,o,L.sh??1);irtCracks(g,o,L.fl);irtDirt(g,o,L);g.restore()}
const IRTLKN={ash:'Ash from the crater',dock:'Loading dock',guard:'Guard room',bway:'Broadway',road:'Service road',rock:'Bare rock',mess:'Mess hall',kitchen:'Kitchen',cook:"Cook's corner",quarters:'Quarters',dorm:'Dormitory',wash:'Washroom',infirm:'Infirmary',rec:'Recreation room',hub:'The Crossing',cable:'Cable tunnel',r1:'Reactor 1',r2:'Reactor 2',brig:'Brig',cell:'Cell',lung:'The Lung',motor:'Motor pool',office:'Office',range:'Firing range',armory:'Armory',pay:'Paymaster',gym:'Boxing club',pump:'Pump station',cmd:'Command',radio:'Radio room',war:'War room',wait:'Waiting room',gallery:'Hall of portraits',trophy:'Trophy room',parade:'Parade hall',gate:'Gate',clean:'White corridor',lift:'Lift shaft'};
cmAddArea({id:'irtroom',n:'Room of the base (its floor and its walls’ look)',cat:'floor',fl:null,def:{o:{k:'bway',cut:0}},opts:[['k','Look',Object.entries(IRTLKN)],['cut','Corners cut off',[0,400]]],min:[16,16],pri:-101,f:irtRoomF});
// the mountain itself, where there is no room
cmAddTer({id:'irtrock',n:'Solid rock, seen from inside a base (almost black)',cat:'ground',mc:'#131116',f(g,x,y){if(!hwCan()){g.fillStyle='#131116';g.fillRect(x,y,32,32);return}g.drawImage(irtG('void',q=>{irtGrain(q,['#100e13','#121015','#151217','#18151a'],4,30,.35);for(let i=0;i<70;i++){const X_=pvHash(i,1,9390)*250,Y_=pvHash(i,2,9390)*250;spR(q,'rgba(60,52,54,.16)',X_,Y_,6+pvHash(i,3,9390)*18,1);spR(q,'rgba(0,0,0,.3)',X_,Y_+1,6+pvHash(i,3,9390)*18,2)}}),x&255,y&255,32,32,x,y,32,32)}});

// ================= walls =================
// A wall style of its own: 24 px of concrete round every room, painted on each side by the look of the room it faces. irtsolid: the rock behind (blocks everything, nothing to see); irtarch: an opening without a door, its lintel
cmAddWall({id:'irtwall',n:'Wall of the base (looks like the room it faces)',fl:0,f(g,x,y,w,h){kwOut(g,x,y,w,h);g.fillStyle='#5f605d';g.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2))}});
cmAddWall({id:'irtsolid',n:'Rock behind the walls (not seen)',fl:0,hid:1,f(g,x,y,w,h){}});
cmAddWall({id:'irtarch',n:'Opening in a wall of the base (its lintel)',fl:0,walk:1,f(g,x,y,w,h){}});
cmAddWall({id:'irtbars',n:'Grille in a wall of the base (see-through)',fl:2,see:1,f(g,x,y,w,h){CMWI.bars.f(g,x,y,w,h)}});
cmAddWall({id:'irtglass',n:'Armoured glass in a wall of the base',fl:0,lp:1,f(g,x,y,w,h){CMWI.glass.f(g,x,y,w,h)}});
cmAddWall({id:'irthatch',n:'Serving hatch in a wall of the base (see-through, a counter)',fl:2,see:1,f(g,x,y,w,h){CMWI.bars.f(g,x,y,w,h)}});
PVTHRU.add('irtbars');
// ---------- their surfaces: pictures 240 px long, 100 rows for the height, four of each (a stretch of wall takes the one that belongs to its place) ----------
const irtHs=(a,b,c)=>pvHash(Math.round(a),Math.round(b),c+9500);
// concrete as it was cast: grain, form boards, tie holes, rust and lime that ran down
function irtCast(q,w,sd,C){C=C||['#6f706d','#777874','#7f807b','#878882'];for(let y=0;y<100;y+=2)for(let x=0;x<w;x+=4){const u=irtHs(x>>4,(y>>3)+sd*31,1)*.5+irtHs(x,y+sd*17,2)*.5;spR(q,C[Math.min(3,u*4|0)],x,y,4,2)}
 for(let x=0;x<w;x+=80){spR(q,'rgba(26,27,32,.55)',x,0,2,100);spR(q,'rgba(255,255,246,.18)',x+2,0,1,100)}for(const y of[33,66]){spR(q,'rgba(26,27,32,.34)',0,y,w,1);spR(q,'rgba(255,255,246,.10)',0,y+1,w,1)}
 for(let x=20;x<w;x+=40)for(const y of[16,50,83]){spR(q,'rgba(20,21,26,.62)',x-2,y-2,4,4);spR(q,'rgba(255,255,246,.20)',x-2,y+2,4,1)}
 for(let i=0;i<6;i++){const u=irtHs(i,sd,3);if(u>.7)continue;const x=irtHs(i,sd,4)*w,l=22+irtHs(i,sd,5)*60,t=2+irtHs(i,sd,6)*5;spR(q,'rgba(34,34,40,.22)',x,0,t,l);spR(q,'rgba(222,222,210,.16)',x-1,0,1,l*.7);if(u<.26)spR(q,'rgba(150,82,40,.34)',x+1,4,2,l*.8)}}
const irtFoot=(q,w,sd,k=1)=>{for(let i=0;i<10;i++)spR(q,'rgba(14,13,18,'+(.05*k*(i+1)).toFixed(3)+')',0,90+i,w,1);for(let i=0;i<w/8;i++)spR(q,'rgba(20,18,20,'+(.24*k).toFixed(3)+')',irtHs(i,sd,11)*w,97-irtHs(i,sd,12)*12,2+irtHs(i,sd,13)*6,4+irtHs(i,sd,12)*12);for(let i=0;i<6;i++)spR(q,'rgba(14,14,20,'+(.055*(6-i)).toFixed(3)+')',0,i,w,1)};
// paint up to a man's hip, a line above it, chipped
const irtPaint=(q,w,sd,c,c2,y=58)=>{spR(q,c,0,y,w,100-y);for(let i=0;i<w/5;i++)spR(q,irtHs(i,sd,21)<.5?pcSh(c,1.12):pcSh(c,.88),irtHs(i,sd,22)*w,y+irtHs(i,sd,23)*(100-y),4+irtHs(i,sd,24)*10,1);spR(q,pcSh(c2||c,.7),0,y+1,w,1);spR(q,c2||c,0,y-3,w,4);for(let i=0;i<w/9;i++){const x=irtHs(i,sd,25)*w,z=y-3+irtHs(i,sd,26)*(100-y);spR(q,irtHs(i,sd,27)<.6?'#8a8b85':'#5b5c59',x,z,1+irtHs(i,sd,28)*4,1+irtHs(i,sd,29)*3)}};
const irtPipes=(q,w,L)=>{for(const[y,h,c]of L){spR(q,'rgba(10,10,14,.42)',0,y+h,w,3);spR(q,pcSh(c,.72),0,y,w,h);spR(q,c,0,y,w,Math.max(1,h*.6|0));spR(q,pcSh(c,1.45),0,y+1,w,1);for(let x=30;x<w;x+=60){spR(q,'#33363d',x,y-1,5,h+3);spR(q,'#8d939d',x,y-1,5,1)}}};
const irtHazard=(q,x,y,w,h,s=8)=>{q.save();q.beginPath();q.rect(x,y,w,h);q.clip();spR(q,'#d8a42a',x,y,w,h);q.fillStyle='#1c1b1f';for(let k=-h-s*2;k<w+h;k+=s*2){q.beginPath();q.moveTo(x+k,y+h);q.lineTo(x+k+s,y+h);q.lineTo(x+k+s+h,y);q.lineTo(x+k+h,y);q.fill()}q.restore()};
// rough rock in beds: ledges lit from above, dark joints, damp
function irtRockT(q,w,sd,C){C=C||['#3f3633','#4b413d','#584d47','#665a53','#776a61'];spR(q,C[1],0,0,w,100);let y=0,r=0;while(y<100){const h=9+irtHs(r,sd,31)*15;let x=-irtHs(r,sd,32)*40,i=0;while(x<w){const l=26+irtHs(i,r+sd*7,33)*62,u=irtHs(i,r+sd*7,34),c=C[1+(u*3.2|0)],o=(irtHs(i,r+sd*7,35)-.5)*5;q.fillStyle=c;q.beginPath();q.moveTo(x,y+o+2);q.lineTo(x+l*.3,y+o);q.lineTo(x+l,y-o+2);q.lineTo(x+l-3,y+h-o);q.lineTo(x+l*.5,y+h+1);q.lineTo(x+2,y+h+o);q.closePath();q.fill();q.strokeStyle=C[4];q.lineWidth=1.4;q.beginPath();q.moveTo(x+1,y+o+2.6);q.lineTo(x+l*.3,y+o+.8);q.lineTo(x+l-2,y-o+2.6);q.stroke();q.strokeStyle='rgba(12,9,10,.72)';q.lineWidth=2;q.beginPath();q.moveTo(x+2,y+h+o);q.lineTo(x+l*.5,y+h+1);q.lineTo(x+l-3,y+h-o);q.lineTo(x+l,y-o+2);q.stroke();x+=l;i++}y+=h;r++}
 for(let i=0;i<w/2;i++)spR(q,irtHs(i,sd,36)<.5?'rgba(255,232,206,.10)':'rgba(8,6,8,.24)',irtHs(i,sd,37)*w,irtHs(i,sd,38)*99,2+irtHs(i,sd,39)*3,1);for(let i=0;i<4;i++){const x=irtHs(i,sd,40)*w,l=30+irtHs(i,sd,41)*60;spR(q,'rgba(150,190,200,.10)',x,8,2,l);spR(q,'rgba(20,26,32,.26)',x+2,8,5,l)}for(let i=0;i<8;i++)spR(q,'rgba(8,6,10,'+(.07*(i+1)).toFixed(3)+')',0,92+i,w,1)}
const IRTWT={
 conc:(q,w,sd,L,o)=>{irtCast(q,w,sd);if(L.c)irtPaint(q,w,sd,L.c,L.c2);if(L.haz)irtHazard(q,0,92,w,8);irtPipes(q,w,o.hz?[[8,6,'#7d6a4e'],[17,3,'#8a3a30'],[22,2,'#4f5a66']]:[[8,6,'#7d6a4e'],[17,3,'#8a3a30']]);irtFoot(q,w,sd,.8)},
 plas:(q,w,sd,L)=>{irtCast(q,w,sd,['#a19a86','#a8a18d','#afa893','#b5ae99']);irtPaint(q,w,sd,L.c,L.c2,54);for(let i=0;i<3;i++)if(irtHs(i,sd,51)<.5)irtCrack(q,irtHs(i,sd,52)*w,irtHs(i,sd,53)*30,1.2,5,sd+i,'rgba(40,34,28,.45)');spR(q,'#8d9098',0,9,w,4);spR(q,'#c3c6cc',0,9,w,1);spR(q,'rgba(10,10,14,.35)',0,13,w,2);for(let x=30;x<w;x+=80)spR(q,'#565a62',x,7,5,8);irtFoot(q,w,sd,.7)},
 tile:(q,w,sd,L)=>{irtCast(q,w,sd,['#94988f','#9a9e95','#a0a49b','#a6aaa1']);for(let y=30;y<100;y+=10)for(let x=0;x<w;x+=20){const o=0,u=irtHs(x+o,y+sd*9,55);spR(q,u>.96?'#7b817f':['#c2c9c6','#cad0cd','#bcc4c1'][u*3|0],x+1,y+1,19,9);spR(q,'rgba(255,255,255,.45)',x+1,y+1,19,1);spR(q,'rgba(50,60,64,.22)',x+1,y+9,19,1)}spR(q,L.c,0,26,w,5);spR(q,pcSh(L.c,1.3),0,26,w,1);irtPipes(q,w,[[8,5,'#8b929b'],[15,3,'#9a6a4a']]);for(let i=0;i<5;i++)spR(q,'rgba(120,96,56,.20)',irtHs(i,sd,56)*w,34,2,20+irtHs(i,sd,57)*44);irtFoot(q,w,sd,.7)},
 steel:(q,w,sd,L)=>{for(let y=0;y<100;y+=2)for(let x=0;x<w;x+=6)spR(q,pcSh(L.c||'#5c6673',.9+irtHs(x>>3,y+sd*13,61)*.2),x,y,6,2);for(let x=0;x<w;x+=60){spR(q,'#1f232a',x,0,3,100);spR(q,'rgba(226,236,246,.30)',x+3,0,1,100);spR(q,pcSh(L.c||'#5c6673',1.18),x+6,24,48,1);for(let y=8;y<100;y+=12){spR(q,'#22262d',x+7,y,3,3);spR(q,'#a8b0bb',x+7,y,2,1);spR(q,'#22262d',x+52,y,3,3);spR(q,'#a8b0bb',x+52,y,2,1)}}spR(q,'#23272e',0,48,w,3);spR(q,'rgba(226,236,246,.24)',0,51,w,1);for(let i=0;i<8;i++){const x=irtHs(i,sd,62)*w,y=irtHs(i,sd,63)*70;spR(q,'rgba(150,84,44,.30)',x,y,2,10+irtHs(i,sd,64)*26)}irtPipes(q,w,[[7,7,'#7d8794'],[18,3,'#b08a3a']]);irtFoot(q,w,sd,.9)},
 rock:(q,w,sd)=>{irtRockT(q,w,sd)},
 // the cable tunnel: rock above, a shelf of cables along it
 rock2:(q,w,sd)=>{irtRockT(q,w,sd);const C=['#34506e','#7a3f2c','#3d6243','#6d6538','#2d2f38','#7d828c'];for(const y of[30,47]){spR(q,'rgba(6,6,10,.5)',0,y+11,w,5);for(let i=0;i<5;i++){const c=C[(i+(y>40?2:0)+sd)%6];spR(q,c,0,y+i*2.2,w,2.4);spR(q,pcSh(c,1.6),0,y+i*2.2,w,.8)}for(let x=24;x<w;x+=48){spR(q,'#4e545e',x,y-3,4,17);spR(q,'#8b929e',x,y-3,1,17);spR(q,'#4e545e',x-3,y+12,10,3)}}},
 // the pump station: concrete that has been under water: tide lines, algae, lime
 wet:(q,w,sd,L)=>{irtCast(q,w,sd,['#5f6863','#66706a','#6d7771','#747e77']);irtPaint(q,w,sd,L.c,'#a9bdb4',48);for(let i=0;i<w/6;i++){const x=irtHs(i,sd,71)*w,l=8+irtHs(i,sd,72)*26;spR(q,'rgba(58,92,56,.45)',x,100-l,3+irtHs(i,sd,73)*7,l)}spR(q,'rgba(214,220,206,.32)',0,74,w,1);spR(q,'rgba(214,220,206,.22)',0,81,w,1);spR(q,'rgba(24,38,36,.35)',0,82,w,18);irtPipes(q,w,[[6,9,'#5b7f7c'],[20,4,'#7f8790']]);irtFoot(q,w,sd,.6)},
 // a cell: days counted, words nobody answered
 scratch:(q,w,sd)=>{irtCast(q,w,sd,['#6a6864','#716f6a','#787670','#7f7d76']);for(let k=0;k<5;k++){const x0=irtHs(k,sd,81)*(w-40),y0=28+irtHs(k,sd,82)*40;for(let i=0;i<4;i++)irtLn(q,x0+i*5,y0,x0+i*5+(irtHs(i+k*4,sd,83)-.5)*3,y0+13,1.4,'rgba(226,220,204,.6)');irtLn(q,x0-3,y0+10,x0+19,y0+3,1.4,'rgba(226,220,204,.6)')}irtFoot(q,w,sd,1)},
 // panelling: dark oak to a man's shoulder, green cloth above, brass between (Command)
 wood:(q,w,sd)=>{for(let y=0;y<46;y+=2)for(let x=0;x<w;x+=6)spR(q,pcSh('#38493f',.92+irtHs(x>>3,y+sd*11,91)*.16),x,y,6,2);for(let y=8;y<44;y+=14)for(let x=(y%28?10:22);x<w;x+=24){spR(q,'rgba(196,170,98,.20)',x,y,3,3);spR(q,'rgba(196,170,98,.13)',x-2,y+1,7,1)}for(let x=0;x<w;x+=4)spR(q,pcSh('#5f4029',.86+irtHs(x>>2,sd*3,92)*.3),x,49,4,51);spR(q,'#2b1b11',0,46,w,4);spR(q,'#b98f43',0,46,w,2);spR(q,'#ecc877',0,46,w,.8);for(let x=0;x<w;x+=60){spR(q,'#2f1e13',x+7,56,46,1.4);spR(q,'#2f1e13',x+7,56,1.4,34);spR(q,'#8a6342',x+8,89,45,1.4);spR(q,'#8a6342',x+52,57,1.4,33);spR(q,'#7a5538',x,49,5,51);spR(q,'#a87e57',x,49,1,51);spR(q,'#23160d',x+5,49,1,51)}spR(q,'#2b1b11',0,93,w,7);spR(q,'#6e4b31',0,93,w,1);spR(q,'#8f6d33',0,3,w,3);spR(q,'#e0bb68',0,3,w,1);for(let i=0;i<5;i++)spR(q,'rgba(10,10,14,'+(.06*(5-i)).toFixed(3)+')',0,i,w,1)},
 // the parade hall: tall concrete ribs, dark red between them, a brass line
 hall:(q,w,sd,L)=>{irtCast(q,w,sd,['#77736c','#7f7b73','#86827a','#8d8980']);for(let x=0;x<w;x+=120){spR(q,L.c,x+18,16,84,72);for(let i=0;i<30;i++)spR(q,irtHs(i,x+sd,95)<.5?pcSh(L.c,1.14):pcSh(L.c,.86),x+18+irtHs(i,x+sd,96)*78,16+irtHs(i,x+sd,97)*70,4+irtHs(i,x+sd,98)*4,1);spR(q,L.c2,x+18,16,84,2);spR(q,L.c2,x+18,86,84,2);spR(q,'rgba(12,10,14,.42)',x+18,18,3,68);spR(q,'#a5a096',x,0,14,100);spR(q,'#c4bfb3',x,0,2,100);spR(q,'#57534d',x+12,0,4,100)}spR(q,'#5d5952',0,0,w,7);spR(q,'#a5a096',0,7,w,2);spR(q,'#4b4843',0,92,w,8);spR(q,'#8d8980',0,92,w,1);irtFoot(q,w,sd,.6)},
 clean:(q,w)=>{spR(q,'#cdd3d5',0,0,w,100);for(let x=0;x<w;x+=60){spR(q,'#8f9a9f',x,0,1.4,100);spR(q,'#f2f6f7',x+1.4,0,1.2,100)}spR(q,'#8f9a9f',0,34,w,1);spR(q,'#4f8fb8',0,58,w,4);spR(q,'#8cc3e2',0,58,w,1);spR(q,'#eef6fa',0,4,w,5);spR(q,'#aab4b9',0,94,w,6);spR(q,'#e6ecee',0,94,w,1)}};
const irtWallT=(k,sd,hz)=>{const L=irtLook(k),f=IRTWT[L.wl]||IRTWT.conc;return irtTx('w|'+[k,sd,hz?1:0].join(),240,100,(q,w)=>f(q,w,sd+1,L,{hz}))};
// a stretch of one picture laid on a wall: as mnTexFace (s2-mansion.js), but any part of it (c0 to c1 px along the picture). f0, f1: the face from 0 to 1
function irtFaceT(g,tx,s,u0,u1,c0,c1,t0,t1,pr,n=5){const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),X_=u=>s.ax+(s.bx-s.ax)*u,Y_=u=>s.ay+(s.by-s.ay)*u,k=hz?1:0,j=hz?0:1,um=(u0+u1)/2,B0=hz?Y_(um):X_(um),E0=hz?X_(u0):Y_(u0),E1=hz?X_(u1):Y_(u1),
 q0=pr(X_(um),Y_(um),t1),q1=pr(X_(um)+100,Y_(um)+100,t1),S1=(q1[0]-q0[0])/100;if(!(S1>1.0001))return;const Cb=(q0[k]-B0*S1)/(1-S1),Ca=(q0[j]-(hz?X_(um):Y_(um))*S1)/(1-S1),Zz=t1/(1-1/S1),sc=h=>1/(1-h/Zz),pos=h=>Cb+(B0-Cb)*sc(h),hOf=p=>Zz*(1-(B0-Cb)/(p-Cb)),al=(e,h)=>Ca+(e-Ca)*sc(h);
 const P0=Math.round(pos(t0)),P1=Math.round(pos(t1)),d=P1<P0?-1:1,tw=c1-c0,Em=(E0+E1)/2;if(P0==P1||!(tw>0))return;const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(let p=P0;p!=P1;){let e=p+d*n;if((P1-e)*d<0)e=P1;const ha=p==P0?t0:cl(hOf(p),t0,t1),hb=e==P1?t1:cl(hOf(e),t0,t1),va=100-ha,vb=100-hb,hm=(ha+hb)/2;if(va-vb>.02){const a0=al(E0,hm),a1=al(E1,hm),ux=(a1-a0)/tw,sh=(al(Em,ha)-al(Em,hb))/(va-vb),sv=(p-e)/(va-vb),vm=(va+vb)/2;g.save();
   if(hz)g.transform(ux,0,sh,sv,a0-sh*vm,e-sv*vb);else g.transform(0,ux,sv,sh,e-sv*vb,a0-sh*vm);g.drawImage(tx,c0,vb,tw,va-vb,0,vb,tw,va-vb);g.restore()}p=e}
 g.imageSmoothingEnabled=sm}
const irtDim=L=>'rgba(14,14,22,'+cl((1-Math.min(1,L))*.9,0,.46).toFixed(3)+')';
// one wall face: the room's look, in stretches of 240 px that belong to the place (so nothing slides when a wall is broken up)
function irtFace(g,s,H,L,pr,Q,ln,w,h0=0){const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=hz?s.ax:s.ay,hi=hz?s.bx:s.by,l=hi-lo;if(l<1)return;const k=s._ik||'bway';if(!hwCan()){Q(0,1,h0,H,'#6f706d');return}
 if(l<=30&&!s._il){Q(0,1,h0,H,pvSh(IRTEND[irtLook(k).wl]||'#85867f',L));Q(0,1,h0,h0+6,'rgba(12,12,18,.34)');return}   // the end of a wall in a doorway: cut concrete
 const c0=hz?cam.x-160:cam.y-80,c1=hz?cam.x+W+160:cam.y+pvViewH()+140,at=Math.round(Math.abs(hz?s.ay:s.ax));for(let a=lo;a<hi;){const n=Math.floor(a/240+1e-6),b=Math.min(hi,(n+1)*240);if(b>c0&&a<c1&&b-a>.5)irtFaceT(g,irtWallT(k,Math.floor(irtHs(n,at,7)*4),hz),s,(a-lo)/l,(b-lo)/l,a-n*240,b-n*240,h0,H,pr);a=b}
 if(L<.99)Q(0,1,h0,H,irtDim(L))}
const IRTEND={conc:'#8b8c86',plas:'#a39c88',tile:'#a9aea9',steel:'#59626e',rock:'#4b413d',rock2:'#4b413d',wet:'#67716b',scratch:'#74726d',wood:'#5a3c27',hall:'#8d8980',clean:'#c3c9cc'};
PVWP.irtwall=(g,s,H,L,pr,Q,ln,w)=>irtFace(g,s,H,L,pr,Q,ln,w);
// an opening without a door: the lintel over it, 80 to 100
PVWP.irtarch=(g,s,H,L,pr,Q,ln,w)=>{irtFace(g,s,H,L,pr,Q,ln,w,80);Q(0,1,80,83,'rgba(10,10,14,.6)')};
// a grille: upright bars with a rail across
PVWP.irtbars=(g,s,H,L,pr,Q)=>{const l=Math.hypot(s.bx-s.ax,s.by-s.ay)||1;Q(0,1,0,14,pvSh('#6a6b67',L));Q(0,1,12,14,pvSh('#a3a49d',L));Q(0,1,86,H,pvSh('#6a6b67',L));Q(0,1,86,88,pvSh('#3a3b3c',L));const c=pvSh('#8b929c',L),k=pvSh('#3c4048',L);for(let i=6;i<l;i+=12){const u=i/l,d=1.5/l;Q(u-d,u+d,14,86,k);Q(u-d,u+d*.2,14,86,c)}Q(0,1,48,52,k);Q(0,1,50,52,c)};
// thick glass between steel: what stands behind shows a little green
PVWP.irtglass=(g,s,H,L,pr,Q)=>{const l=Math.hypot(s.bx-s.ax,s.by-s.ay)||1;Q(0,1,0,26,pvSh('#5b626d',L));Q(0,1,24,26,pvSh('#98a1ad',L));Q(0,1,84,H,pvSh('#5b626d',L));Q(0,1,84,86,pvSh('#23272e',L));Q(0,1,26,84,'rgba(120,196,176,.17)');for(let i=0;i<=l+1;i+=Math.max(40,l/Math.max(1,Math.round(l/64)))){const u=Math.min(1,i/l),d=2.6/l;Q(Math.max(0,u-d),Math.min(1,u+d),26,84,pvSh('#6d7580',L))}for(const[a,b]of[[.10,.17],[.22,.25],[.62,.70]]){const A=pr(s.ax+(s.bx-s.ax)*a,s.ay+(s.by-s.ay)*a,28),B=pr(s.ax+(s.bx-s.ax)*b,s.ay+(s.by-s.ay)*b,28),C=pr(s.ax+(s.bx-s.ax)*(b+.08),s.ay+(s.by-s.ay)*(b+.08),82),D=pr(s.ax+(s.bx-s.ax)*(a+.08),s.ay+(s.by-s.ay)*(a+.08),82);g.fillStyle='rgba(226,255,246,.16)';g.beginPath();g.moveTo(...A);g.lineTo(...B);g.lineTo(...C);g.lineTo(...D);g.fill()}};
// the serving hatch: a steel counter, open above it, a rolled-up shutter
PVWP.irthatch=(g,s,H,L,pr,Q)=>{Q(0,1,0,34,pvSh('#7e8791',L));Q(0,1,31,34,pvSh('#c9d0d8',L));Q(0,1,0,5,'rgba(10,10,14,.5)');Q(0,1,82,H,pvSh('#8a8f8a',L));for(const t of[84,88,92,96])Q(0,1,t,t+1,'rgba(20,22,26,.35)');Q(0,.014,34,82,pvSh('#59606a',L));Q(.986,1,34,82,pvSh('#59606a',L))};
// ---------- the tops of the walls ----------
// a man-made edge toward the room, broken rock toward the mountain: it fades into the black after some 50 px, one sees that the rooms were cut out of something
const IRTCP={c:'#3d3c42',l:'#6c6b70',d:'#232228'};
const irtShould=()=>irtTx('shoulder',256,64,q=>{for(let y=0;y<64;y+=2)for(let x=0;x<256;x+=2){const n=irtN(x,y,32,41)*.5+irtN(x,y,8,42)*.5,e=1-y/64+(n-.5)*.55;if(e<=.12)continue;q.fillStyle='rgba('+[58,50,50].map((c,i)=>Math.round(c*(.55+n*.8))).join()+','+Math.min(.95,e*e*1.15).toFixed(3)+')';q.fillRect(x,y,2,2)}for(let i=0;i<46;i++){const x=pvHash(i,1,9601)*250,y=pvHash(i,2,9601)*40;q.fillStyle='rgba(120,106,100,'+(.34*(1-y/44)).toFixed(3)+')';q.fillRect(x,y,8+pvHash(i,3,9601)*20,1.4);q.fillStyle='rgba(8,6,8,'+(.5*(1-y/44)).toFixed(3)+')';q.fillRect(x+1,y+1.4,8+pvHash(i,3,9601)*20,2)}});
function irtCap(g,f,pr){const w=f.w,a=pr(w.x0,w.y0,w.H),b=pr(w.x1,w.y1,w.H),k=(b[0]-a[0])/(w.x1-w.x0||1);g.globalAlpha=w.al||1;g.fillStyle=IRTCP.d;g.fillRect(a[0]-.4,a[1]-.4,b[0]-a[0]+.8,b[1]-a[1]+.8);g.fillStyle=IRTCP.c;g.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);
 // the edges toward rooms catch the light; toward the mountain the rock goes on
 for(const e of w._ie||[]){if(e.r){g.fillStyle=IRTCP.l;if(e.hz)g.fillRect(a[0]+(e.a-w.x0)*k,e.n>0?b[1]-2.4*k:a[1],(e.b-e.a)*k,2.4*k);else g.fillRect(e.n>0?b[0]-2.4*k:a[0],a[1]+(e.a-w.y0)*k,2.4*k,(e.b-e.a)*k)}}
 g.globalAlpha=1}
// the rock beyond the walls: one strip per outer edge, all of them before the first wall
function irtRock(g,V,pr,c){const T=irtShould(),x0=cam.x-90,y0=cam.y-90,x1=cam.x+W+90,y1=cam.y+pvViewH()+190,sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;for(const e of V.IRO||[]){const X0=e.hz?e.a:e.n>0?e.at:e.at-64,X1=e.hz?e.b:X0+64,Y0=e.hz?(e.n>0?e.at:e.at-64):e.a,Y1=e.hz?Y0+64:e.b;if(X1<x0||X0>x1||Y1<y0||Y0>y1)continue;
  const p=pr(e.hz?e.a:e.at,e.hz?e.at:e.a,100),q=pr(e.hz?e.b:e.at,e.hz?e.at:e.b,100),l=e.b-e.a,k=(e.hz?q[0]-p[0]:q[1]-p[1])/l;for(let o=0;o<l;o+=256){const n=Math.min(256,l-o);g.save();if(e.hz){g.translate(p[0]+o*k,p[1]);g.scale(k,e.n*k)}else{g.translate(p[0],p[1]+o*k);g.transform(0,k,e.n*k,0,0,0)}g.drawImage(T,0,0,n,64,0,0,n,64);g.restore()}}g.imageSmoothingEnabled=sm}
{const f0=pvFace_;pvFace_=function(g,f,pr,poly){if(f.cap&&f.w.irt){irtCap(g,f,pr);return}return f0.apply(this,arguments)}}
// ---------- what the walls of this map know: which room each side looks into; sides nobody can see are dropped ----------
const irtRooms=d=>(d.areas||[]).filter(a=>a.a=='irtroom').map(a=>({x0:a.x,y0:a.y,x1:a.x+a.w,y1:a.y+a.h,k:po(a,'k','bway'),cut:+((a.o||{}).cut)||0}));
const irtRoomAt=(R,x,y)=>R.find(r=>x>=r.x0&&x<r.x1&&y>=r.y0&&y<r.y1&&!(r.cut&&Math.min(x-r.x0,r.x1-x)+Math.min(y-r.y0,r.y1-y)<r.cut))||null;   // (a cut corner belongs to no room)
function irtView(V,d){const R=V.IR=irtRooms(d);V.IRO=[];const open=(d.walls||[]).filter(w=>/^irt(arch|door)/.test(w.s)),isF=(x,y)=>irtRoomAt(R,x,y);
 for(const w of V.W){if(!/^irt/.test(w.s))continue;w.irt=1;w._ie=[];
  w.S=w.S.filter(s=>{const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=hz?s.ax:s.ay,hi=hz?s.bx:s.by;let k=null,n=0;for(let i=0;i<5;i++){const u=lo+(hi-lo)*(i+.5)/5,r=isF((hz?u:s.ax)+s.nx*5,(hz?s.ay:u)+s.ny*5);if(r){n++;if(!k)k=r.k}}s._ik=k;return n>0});
  for(const s of w.S){const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay);w._ie.push({hz,n:hz?s.ny:s.nx,a:hz?s.ax:s.ay,b:hz?s.bx:s.by,r:1})}}
 // the outer edges: where the lining meets the rock
 for(const w of V.W){if(w.s!='irtwall')continue;for(const[hz,n,at,a,b]of[[1,-1,w.y0,w.x0,w.x1],[1,1,w.y1,w.x0,w.x1],[0,-1,w.x0,w.y0,w.y1],[0,1,w.x1,w.y0,w.y1]]){const m=(a+b)/2,px=hz?m:at+n*4,py=hz?at+n*4:m;if(isF(px,py)||V.W.some(o=>o!==w&&px>o.x0&&px<o.x1&&py>o.y0&&py<o.y1))continue;V.IRO.push({hz,n,at,a,b})}}}
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V&&d&&d.id===IRTID)try{irtView(V,d);for(const f of IRTMKS)f(V,d)}catch(e){irtSay('view',e)}return V}}
const IRTMKS=[];   // more to do when the map is built (the other parts of the base): (V, d) => …
// the rock before the walls, and only the walls near the picture in the slow passes
{const f0=pvFrame;pvFrame=function(V,part){if(V&&V.IRO&&part!='hi'&&X&&X.drawImage&&hwCan()){const c={x:cam.x+W/2,y:cam.y+pvViewH()/2+(V.z?0:PVK)},Z=V.z||PVZ,pr=(x,y,h)=>{const s=1/(1-h/Z);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]};try{irtRock(X,V,pr,c)}catch(e){irtSay('rock',e)}}return f0.apply(this,arguments)}}
{const p0=pvAfter;pvAfter=function(V,g,c,Z,pr,v0,v1,v2,v3){if(!V||!V.IR||!V.W)return p0.apply(this,arguments);const A=V.W,L=A.filter(w=>w.x1>v0-280&&w.x0<v2+280&&w.y1>v1-280&&w.y0<v3+280);L.find=f=>A.find(f);V.W=L;try{return p0.apply(this,arguments)}finally{V.W=A}}}
// ---------- the light on what stands: s5-throat-6.js (irtWallLight); more of it: the slanted corners, machines that glow ----------
const IRTWLT=[];

// ================= soft shadow where walls meet the floor =================
// all walls as one dark shape, blurred, laid under everything when the map is painted
{const b0=pvBake;pvBake=function(g,d){b0.apply(this,arguments);if(!irtOn(d)||!d.pv||!hwCan())return;try{const k=.25,WW_=d.w*d.tile,WH_=d.h*d.tile,mk=()=>{const c=document.createElement('canvas');c.width=Math.ceil(WW_*k);c.height=Math.ceil(WH_*k);return c},a=mk(),b=mk(),q=a.getContext('2d'),r=b.getContext('2d');q.fillStyle='#07060a';for(const w of d.walls||[])if(/^irt(wall|bars|glass|hatch)$/.test(w.s))q.fillRect(w.x*k,w.y*k,w.w*k,w.h*k);
  let n=0;for(const e of[1.5,3,4.6])for(let i=0;i<10;i++){const u=i/10*6.2832;r.globalAlpha=1/(++n);r.drawImage(a,Math.cos(u)*e,Math.sin(u)*e)}g.save();g.imageSmoothingEnabled=true;g.globalAlpha=.62;g.drawImage(b,0,0,WW_,WH_);g.restore();a.width=b.width=0}catch(e){irtSay('shade',e)}}}
