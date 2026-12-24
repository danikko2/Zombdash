//# world/s5-gates.js — Pearly Gates (map 5, the Island's last: the final battle) in the 2.5D view, first part: helpers, its light, the ground (perfect lawns mown in stripes, marble, pavers, flagstones, the building site's earth) and the borders between them (Dec 24, 2026)
//# Its functions and constants start with gts / GTS (one global scope: two modules with the same name, and the later one silently wins). The map file is written by tools/gen/section5-gates.js.
//# The further parts: s5-gates-2.js the big houses (walls, upper floors, roofs, porches) · -3 the pieces of the neighborhood · -4 the building site · -5 the hill, the tunnel's mouth, the gates, the wall. Things that break while the game runs: world/wreck.js. Kirk: bosses/kirk-*.js
const GTSID='builtin-gates',GTSRD='builtin-gates-road',GTSIDS=new Set([GTSID,GTSRD]),gtsOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&GTSIDS.has(d.id))},gtsIs=()=>typeof HS!='undefined'&&!!HS&&GTSIDS.has(HS.CM)&&!!HS.PV;
const gtsErr=[];   // what went wrong while building or drawing (the suite wants none)
const gtsSay=(w,e)=>{if(gtsErr.length<20)gtsErr.push(w+': '+(e&&e.message||e))};
const gtsTx=(k,w,h,f)=>whTx('gts|'+k,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),f),gtsR=(a,b=0,c=0)=>pvHash(Math.round(a),Math.round(b),c+8101);
// a number from 0 to 1 that goes by the spot a thing stands on; a prop's own var; seconds
const gtsH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+8103),gtsV=v=>v.o&&v.o.vr!=null?+v.o.vr:gtsH(v,1),gtsT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000;
const gtsPoly=(q,P,c)=>{q.fillStyle=c;q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.fill()};
const gtsMix=(a,b,k)=>{const A=cmLtRGB(a),B=cmLtRGB(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const gtsSm=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const gtsLn=(q,x0,y0,x1,y1,w,c)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(x0,y0);q.lineTo(x1,y1);q.stroke()};
// the lists other modules keep per map and that section5.js does not fill: trees that lean
// ---------- light ----------
// A day without a flaw. While the battle runs the sky changes: GTSSKY holds what it is now (bosses/kirk-show.js moves it), the entry is worked out from it every frame
CMLTI.paradise={id:'paradise',n:'A day without a flaw',d:'Bright noon light with a touch of gold (Pearly Gates).',mul:'#fff6e2',scr:'255,244,206',sa:.05,lit:.12,def:.6};
CMLTI.underroad={id:'underroad',n:'Road under the mountain',d:'No daylight at all: only the tunnel’s lamps (the way to Pearly Gates).',mul:'#3a3a45',scr:'120,110,90',sa:.02,lit:1,def:.9};

// ================= the ground =================
// Each kind of ground is one picture of 256 px that repeats; the painters below cut it into the map's tiles
const gtsG=(k,f)=>gtsTx('g|'+k,256,256,(q,w,h)=>f(q,w,h));
const gtsW=(i,n)=>((i%n)+n)%n;
// noise that repeats after 256 px: c the size of a cell
const gtsN=(x,y,c,k)=>{const n=Math.round(256/c),u=x/c,v=y/c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),f=(p,r)=>pvHash(gtsW(p,n),gtsW(r,n),k+8111);return(f(i,j)*(1-s)+f(i+1,j)*s)*(1-t)+(f(i,j+1)*(1-s)+f(i+1,j+1)*s)*t};
const GTSLW=['#3f8f3a','#479a40','#4fa446','#58ae4c','#63b854'];
const GTSGT={
 // a lawn nobody ever walked on: short blades, stripes 64 wide where the mower went up and down
 lawn:()=>gtsG('lawn',q=>{for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2){const n=gtsN(x,y,32,1)*.3+gtsN(x,y,8,2)*.34+pvHash(x,y,8112)*.36;spR(q,GTSLW[Math.min(4,n*5|0)],x,y,2,2)}for(let i=0;i<2600;i++){const x=pvHash(i,1,8113)*256|0,y=pvHash(i,2,8113)*256|0,u=pvHash(i,3,8113);spR(q,u<.5?'#74c663':u<.8?'#36802f':'#86d272',x,y,1,2+(u*3|0))}for(let x=0;x<256;x+=128)spR(q,'rgba(255,255,190,.10)',x,0,64,256),spR(q,'rgba(0,40,10,.07)',x+64,0,64,256),spR(q,'rgba(0,40,10,.10)',x,0,1,256),spR(q,'rgba(0,40,10,.10)',x+64,0,1,256)}),
 // the same grass left alone at the building site: patchy, dusty
 rough:()=>gtsG('rough',q=>{const C=['#6d7d3e','#788a45','#84964c','#8f9f57','#a19a60'];for(let y=0;y<256;y+=4)for(let x=0;x<256;x+=4){const n=gtsN(x,y,64,3)*.5+gtsN(x,y,16,4)*.3+pvHash(x,y,8114)*.2;spR(q,C[Math.min(4,n*5|0)],x,y,4,4)}for(let i=0;i<900;i++){const x=pvHash(i,1,8115)*256|0,y=pvHash(i,2,8115)*256|0,u=pvHash(i,3,8115);spR(q,u<.5?'#a8b468':u<.8?'#56682f':'#c0ae7c',x,y,1,2+(u*3|0))}}),
 // white marble, slabs of 64 with grey veins, polished
 marble:()=>gtsG('marble',q=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const u=pvHash(i,j,8116),x=i*64,y=j*64;spR(q,['#e9e6de','#efece5','#e4e0d8','#f3f1eb'][u*4|0],x,y,64,64);q.save();q.beginPath();q.rect(x,y,64,64);q.clip();for(let k=0;k<4;k++){const a=x+pvHash(i*7+k,j,8117)*64,b=y+pvHash(i*7+k,j,8118)*64,d=pvHash(i*7+k,j,8119)*6.28;q.strokeStyle=k%2?'rgba(150,146,150,.34)':'rgba(180,164,130,.30)';q.lineWidth=k%2?1:2;q.beginPath();q.moveTo(a-Math.cos(d)*50,b-Math.sin(d)*50);q.quadraticCurveTo(a+Math.sin(d)*12,b-Math.cos(d)*12,a+Math.cos(d)*50,b+Math.sin(d)*50);q.stroke()}q.restore();spR(q,'#b7b1a6',x,y,64,1);spR(q,'#b7b1a6',x,y,1,64);spR(q,'#fbfaf6',x+1,y+1,62,1);spR(q,'#fbfaf6',x+1,y+1,1,62);spR(q,'rgba(120,112,104,.35)',x,y+62,64,2)}}),
 // drives: clay pavers in a running bond
 pavers:()=>gtsG('pavers',q=>{spR(q,'#9d8a72',0,0,256,256);const C=['#c6ab8b','#bfa180','#cdb596','#b79a7c','#c9a887'];for(let j=0;j<16;j++)for(let i=0;i<8;i++){const x=i*32+(j%2)*16,u=pvHash(i,j,8121);for(const o of[0,-256]){spR(q,C[u*5|0],x+o+1,j*16+1,30,14);spR(q,'rgba(255,246,226,.35)',x+o+1,j*16+1,30,1);spR(q,'rgba(70,48,34,.22)',x+o+1,j*16+13,30,2);if(u>.8)spR(q,'rgba(255,240,214,.16)',x+o+6,j*16+5,12,5)}}}),
 // terraces and garden walks: pale stone in rows of uneven width
 flag:()=>gtsG('flag',q=>{spR(q,'#a69c8b',0,0,256,256);const C=['#d2c8b5','#c9beaa','#dad1c0','#c2b7a2'];for(let j=0;j<8;j++){let x=0,i=0;while(x<256){let w=[32,48,64,40][pvHash(i,j,8122)*4|0];if(256-x-w<28)w=256-x;const u=pvHash(i,j,8123);spR(q,C[u*4|0],x+1,j*32+1,w-2,30);spR(q,'rgba(255,252,240,.4)',x+1,j*32+1,w-2,1);spR(q,'rgba(80,66,50,.2)',x+1,j*32+29,w-2,2);for(let k=0;k<4;k++)spR(q,'rgba(110,96,78,.18)',x+4+pvHash(i*5+k,j,8124)*(w-12),j*32+4+pvHash(i*5+k,j,8125)*22,3,2);x+=w;i++}}}),
 // round the statue: rings are painted by the plaza itself; this is the field of it: small pale setts
 setts:()=>gtsG('setts',q=>{spR(q,'#9b9384',0,0,256,256);const C=['#cfc7b6','#c4bba8','#d8d1c2','#bcb29e'];for(let j=0;j<16;j++)for(let i=0;i<16;i++){const u=pvHash(i,j,8126),x=i*16+(j%2)*8;for(const o of[0,-256]){spR(q,C[u*4|0],x+o+1,j*16+1,14,14);spR(q,'rgba(255,252,240,.35)',x+o+1,j*16+1,14,1);spR(q,'rgba(70,58,44,.22)',x+o+1,j*16+13,14,2)}}}),
 gravel:()=>gtsG('gravel',q=>{for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2){const u=pvHash(x,y,8127)*.7+gtsN(x,y,32,5)*.3;spR(q,['#b9ab91','#c7baa0','#d4c9b1','#a79a81','#ded5c0'][Math.min(4,u*5|0)],x,y,2,2)}}),
 // the site: earth, clods, the marks of tyres and boots
 earth:()=>gtsG('earth',q=>{const C=['#7a5c40','#866749','#927253','#9e7e5e','#ab8b6a'];for(let y=0;y<256;y+=4)for(let x=0;x<256;x+=4){const n=gtsN(x,y,64,6)*.42+gtsN(x,y,16,7)*.34+pvHash(x,y,8128)*.24;spR(q,C[Math.min(4,n*5|0)],x,y,4,4)}for(let i=0;i<260;i++){const x=pvHash(i,1,8129)*250|0,y=pvHash(i,2,8129)*250|0,u=pvHash(i,3,8129),w=2+(u*4|0);spR(q,'rgba(50,34,22,.34)',x+1,y+2,w,2);spR(q,u<.6?'#b99a78':'#6a4e36',x,y,w,2)}}),
 concrete:()=>gtsG('concrete',q=>{for(let y=0;y<256;y+=4)for(let x=0;x<256;x+=4){const n=gtsN(x,y,64,8)*.5+gtsN(x,y,8,9)*.2+pvHash(x,y,8130)*.3;spR(q,['#a7a49c','#b0ada5','#b8b5ad','#c0bdb5'][Math.min(3,n*4|0)],x,y,4,4)}for(let k=0;k<256;k+=128){spR(q,'rgba(70,66,60,.5)',k,0,1,256);spR(q,'rgba(70,66,60,.5)',0,k,256,1);spR(q,'rgba(255,255,250,.3)',k+1,0,1,256);spR(q,'rgba(255,255,250,.3)',0,k+1,256,1)}}),
 // dark mulch of a flower bed
 bed:()=>gtsG('bed',q=>{for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2){const u=pvHash(x,y,8131)*.6+gtsN(x,y,16,10)*.4;spR(q,['#3a271b','#45301f','#513a27','#5d4530'][Math.min(3,u*4|0)],x,y,2,2)}for(let i=0;i<500;i++)spR(q,i%3?'#6e5239':'#2c1c12',pvHash(i,4,8132)*254|0,pvHash(i,5,8132)*254|0,3,1)}),
 asphalt:()=>gtsG('asphalt',q=>{for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2){const u=pvHash(x,y,8133)*.75+gtsN(x,y,64,11)*.25;spR(q,['#3e4046','#43454b','#484a51','#4e5057'][Math.min(3,u*4|0)],x,y,2,2)}})};
const GTSGF={lawn:'#4fa446',rough:'#84964c',marble:'#ebe8e0',pavers:'#c2a684',flag:'#cfc5b2',setts:'#c9c0ae',gravel:'#c7baa0',earth:'#927253',concrete:'#b4b1a9',bed:'#4a3423',asphalt:'#46484e'};
const gtsTile=k=>{const T=GTSGT[k]();return(g,x,y)=>g.drawImage(T,x&255,y&255,32,32,x,y,32,32)};
cmAddTer({id:'gtslawn',n:'Perfect lawn, mown in stripes (Pearly Gates)',cat:'ground',mc:'#4fa446',f(g,x,y){if(!hwCan()){g.fillStyle='#4fa446';g.fillRect(x,y,32,32);return}g.drawImage(GTSGT.lawn(),x&255,y&255,32,32,x,y,32,32)}});
// A piece of ground inside an outline. e: how ragged its edge is (px; earth, grass); b: what runs round it: kerb (pale stone), brick (on edge), box (a low clipped hedge is a piece of its own), steel (a dark line), none
const GTSGK=[['lawn','Perfect lawn'],['rough','Grass left alone'],['marble','White marble'],['pavers','Clay pavers (a drive)'],['flag','Flagstones'],['setts','Small setts'],['gravel','Pale gravel'],['earth','Bare earth (a building site)'],['concrete','Concrete'],['bed','Flower bed (mulch)'],['asphalt','New asphalt']];
function gtsEdge(g,P,b){if(!b||b=='none')return;const Q=P.concat([P[0],P[1]]);if(b=='kerb'){cmLine(g,Q,9,'rgba(40,34,30,.35)','butt');cmLine(g,Q,8,'#a59d8e','butt');cmLine(g,Q,6,'#e6e0d2','butt');cmLine(g,Q,2,'#f7f4ea','butt');let i=0;cmAlong(Q,22,(x,y,a)=>{i++;g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(110,100,86,.7)';g.fillRect(-.5,-4,1,8);g.restore()})}
 else if(b=='brick'){cmLine(g,Q,8,'#6d3f31','butt');let i=0;cmAlong(Q,5,(x,y,a)=>{i++;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=['#a85a44','#b8674e','#9b4f3b'][i%3];g.fillRect(-2,-3.5,4,7);g.fillStyle='rgba(255,226,200,.3)';g.fillRect(-2,-3.5,4,1);g.restore()})}
 else if(b=='steel')cmLine(g,Q,2,'#54504a','butt')}
cmAddPath({id:'gtsground',n:'Ground of a grand estate (outline)',cat:'shape',closed:1,pri:-117,def:{o:{s:'flag',b:'kerb',e:0}},opts:[['s','Ground',GTSGK],['b','Border',[['none','None'],['kerb','Pale stone'],['brick','Brick on edge'],['steel','Steel line']]],['e','Raggedness of its edge',[0,60]]],f(g,P,o){if(P.length<3)return;const s=po(o,'s','flag'),e=+po(o,'e',0)||0;if(!hwCan()){cmFillPoly(g,P,GTSGF[s]||'#b8b0a0');return}
 const f=gtsTile(GTSGT[s]?s:'flag'),B=P.concat([P[0]]),BB=cmPolyBB(P),k=8140+Math.round(cmR(o,1,1)*20);
 if(e>0)jncCells(g,BB,f,(x,y,q)=>q?cmPolyIn(P,x+jncWob(x,y,k)*e,y+jncWob(x+900,y+300,k)*e):cmPolyIn(P,x,y),(x,y)=>cmPolyDist(B,x,y),e*1.7);
 else{g.save();g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();for(let y=Math.floor(BB.y0/32)*32;y<BB.y1;y+=32)for(let x=Math.floor(BB.x0/32)*32;x<BB.x1;x+=32)f(g,x,y);g.restore()}
 gtsEdge(g,P,po(o,'b',e>0?'none':'kerb'))}});
// The plaza round the statue: rings of marble and setts, a star of gold bars, the ring kept clear for whoever is expected. o: r its radius
cmAddPath({id:'gtsplaza',n:'Round plaza with a star (its middle and a point on its rim)',cat:'shape',closed:0,sharp:1,pri:-105,def:{o:{}},opts:[],f(g,P,o){if(P.length<2)return;const[x,y]=P[0],R=Math.hypot(P[1][0]-x,P[1][1]-y);if(!hwCan()){g.fillStyle='#d8d2c4';g.beginPath();g.arc(x,y,R,0,7);g.fill();return}
 const disc=(r,k)=>{const f=gtsTile(k);g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();for(let b=Math.floor((y-r)/32)*32;b<y+r;b+=32)for(let a=Math.floor((x-r)/32)*32;a<x+r;a+=32)f(g,a,b);g.restore()},ring=(r,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,7);g.stroke()};
 disc(R,'setts');ring(R-3,8,'#a59d8e');ring(R-3,6,'#ece7da');disc(R*.72,'marble');ring(R*.72,10,'#8f8779');ring(R*.72,7,'#c9a24c');ring(R*.72,2,'#f4dc92');
 // sixteen points of a star, light and dark halves
 const n=16;for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2,r1=R*(i%4==0?.70:i%2?.42:.56),r0=R*.27,b=Math.PI/n*.9;for(const s of[-1,1])gtsPoly(g,[[x+Math.cos(a)*r1,y+Math.sin(a)*r1],[x+Math.cos(a)*r0,y+Math.sin(a)*r0],[x+Math.cos(a+s*b)*r0,y+Math.sin(a+s*b)*r0]],s<0?(i%4==0?'#d9b55c':'#cfc9bb'):(i%4==0?'#a8843a':'#a49d8f'))}
 disc(R*.27,'marble');ring(R*.27,8,'#8f8779');ring(R*.27,5,'#c9a24c');ring(R*.27,1.6,'#f4dc92')}});
