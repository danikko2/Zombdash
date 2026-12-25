//# world/s5-beach.js — Landfall (map 23) in the 2.5D view, first part: helpers, the light of a late golden afternoon, the ground (sand, lawns, forest floor, trodden ways, old lava, ash) and the colours of the lagoon, all worked out in one go from the map's own shapes (Dec 23, 2026)
//# Its functions and constants start with lfl / LFL (one global scope: two modules with the same name, and the later one silently wins). The map file is written by tools/gen/section5-beach.js. The further parts:
//# s5-beach-2.js what moves on the water, wading, streams and pools · -3 palms, trees, the thick of the forest · -4 houses, roofs, platforms · -5 the pieces · -6 the hill in the north, the old flow, the falls, haze and ash · -7 the shore's and the later houses' pieces · -8 what lives there, sounds, numbers, the arrival · s5-volcano.js a whole volcano, kept for its own map.
// (LFLIDS: the maps drawn this way; a further island map adds its id and gets the sea, the plants, the houses' roofs, the hill or the volcano)
const LFLID='builtin-beach',LFLIDS=new Set([LFLID]),lflOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&LFLIDS.has(d.id))},lflIs=()=>typeof HS!='undefined'&&!!HS&&LFLIDS.has(HS.CM)&&!!HS.PV;
const lflErr=[];   // what went wrong while building or drawing (the suite wants none)
const lflSay=(w,e)=>{if(lflErr.length<20)lflErr.push(w+': '+(e&&e.message||e))};
const lflTx=(k,w,h,f)=>whTx('lfl|'+k,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),f),lflR=(a,b=0,c=0)=>pvHash(Math.round(a*7.3),Math.round(b*7.3),c+6101);
// a number from 0 to 1 that goes by the spot a thing stands on; a prop's own var; seconds
const lflH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+6103),lflV=v=>v.o&&v.o.vr!=null?+v.o.vr:lflH(v,1),lflT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000;
const lflMk=()=>typeof PVMD!='undefined'&&lflOn(PVMD)&&!!PVMD.pv&&!!PVPQ;   // while this map's picture is painted
const lflOnS=(p,m)=>p[0]>cam.x-m&&p[0]<cam.x+W+m&&p[1]>cam.y-m&&p[1]<cam.y+H+m;
const lflPoly=(q,P,c)=>{q.fillStyle=c;q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.fill()};
const lflMix=(a,b,k)=>{const A=cmLtRGB(a),B=cmLtRGB(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
// this island's own light (not in the editor's list of times): the sun low in the west, gold on everything that faces it, blue-green shade, the lamps already lit
CMLTI.islandsun={id:'islandsun',n:'Golden afternoon by the sea',d:'A low sun over the sea: warm gold light, long cool shadows, the first lamps lit (Landfall).',mul:'#ffe2bd',scr:'255,176,96',sa:.05,lit:.46,def:.6};

// ================= shapes as fields =================
// How far a cell of the ground is inside a shape, as numbers 0..1 (.5 on its line, soft px to either side), worked out without a canvas, so that the tests' plain computer gets the same solid water
const LFLG={q:4,n:256};
function lflField(P,closed,half,soft){const q=LFLG.q,w=WW/q|0,h=WH/q|0,m=half+soft+q,Q=closed&&P.length?P.concat([P[0]]):P,B=cmPolyBB(P),i0=Math.max(0,Math.floor((B.x0-m)/q)),j0=Math.max(0,Math.floor((B.y0-m)/q)),i1=Math.min(w-1,Math.ceil((B.x1+m)/q)),j1=Math.min(h-1,Math.ceil((B.y1+m)/q));if(i1<i0||j1<j0)return null;
 const n=i1-i0+1,k=j1-j0+1,D=new Float32Array(n*k).fill(1e6);
 for(let s=1;s<Q.length;s++){const a=Q[s-1],b=Q[s],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,u0=Math.max(i0,Math.floor((Math.min(a[0],b[0])-m)/q)),u1=Math.min(i1,Math.ceil((Math.max(a[0],b[0])+m)/q)),v0=Math.max(j0,Math.floor((Math.min(a[1],b[1])-m)/q)),v1=Math.min(j1,Math.ceil((Math.max(a[1],b[1])+m)/q));
  for(let j=v0;j<=v1;j++){const y=j*q+2;for(let i=u0;i<=u1;i++){const x=i*q+2;let t=L?((x-a[0])*dx+(y-a[1])*dy)/L:0;t=t<0?0:t>1?1:t;const ex=a[0]+dx*t-x,ey=a[1]+dy*t-y,e=ex*ex+ey*ey,o=(j-j0)*n+i-i0;if(e<D[o])D[o]=e}}}
 const F=new Float32Array(n*k);for(let j=0;j<k;j++){let X_=null;if(closed){const y=(j+j0)*q+2;X_=[];for(let i=0,e=P.length-1;i<P.length;e=i++){const a=P[i],b=P[e];if((a[1]>y)!=(b[1]>y))X_.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}X_.sort((a,b)=>a-b)}
  let z=0,on=0;for(let i=0;i<n;i++){const o=j*n+i;let s;if(closed){const x=(i+i0)*q+2;while(z<X_.length&&X_[z]<x){on^=1;z++}s=on?Math.sqrt(D[o])+half:half-Math.sqrt(D[o])}else s=half-Math.sqrt(D[o]);const v=.5+s/(2*soft);F[o]=v<0?0:v>1?1:v}}
 return{i0,j0,i1,j1,n,F}}
// how far every cell is from the water's edge: + out in the sea, − on land (two passes of a parabola per row and column: exact)
function lflEdt(G,w,h){const INF=1e12,f=new Float64Array(Math.max(w,h)),d=new Float64Array(Math.max(w,h)),v=new Int32Array(Math.max(w,h)),z=new Float64Array(Math.max(w,h)+1),one=(n)=>{let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<n;q++){let s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}k++;v[k]=q;z[k]=s;z[k+1]=INF}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])*(q-v[k])+f[v[k]]}};
 for(let x=0;x<w;x++){for(let y=0;y<h;y++)f[y]=G[y*w+x];one(h);for(let y=0;y<h;y++)G[y*w+x]=d[y]}for(let y=0;y<h;y++){const o=y*w;for(let x=0;x<w;x++)f[x]=G[o+x];one(w);for(let x=0;x<w;x++)G[o+x]=d[x]}return G}
let LFLSEA=null;   // the last sea: {key, w, h, D: px from the shore a cell, sh: how far out one can wade, rf: where the reef lies}
function lflSea(d){const o=d&&(d.paths||[]).find(p=>p.p=='lflsea');if(!o)return null;const W_=d.w*d.tile,H_=d.h*d.tile,isl=(d.paths||[]).filter(p=>p.p=='lflcay').map(cmPathSm),P=cmPathSm(o),key=W_+'x'+H_+JSON.stringify([o.x,o.y,o.pts,isl.map(q=>[q[0],q[q.length>>1],q.length])]);if(LFLSEA&&LFLSEA.key===key)return LFLSEA;
 const q=LFLG.q,w=W_/q|0,h=H_/q|0,In=new Uint8Array(w*h),fill=(P,v)=>{for(let j=0;j<h;j++){const y=j*q+2,X_=[];for(let i=0,e=P.length-1;i<P.length;e=i++){const a=P[i],b=P[e];if((a[1]>y)!=(b[1]>y))X_.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}X_.sort((a,b)=>a-b);for(let k=0;k+1<X_.length;k+=2){const u0=Math.max(0,Math.ceil((X_[k]-2)/q)),u1=Math.min(w-1,Math.floor((X_[k+1]-2)/q));for(let i=u0;i<=u1;i++)In[j*w+i]=v}}};
 fill(P,1);for(const c of isl)fill(c,0);const A=new Float64Array(w*h),B=new Float64Array(w*h);for(let i=0;i<w*h;i++){A[i]=In[i]?1e10:0;B[i]=In[i]?0:1e10}lflEdt(A,w,h);lflEdt(B,w,h);const D=new Float32Array(w*h);for(let i=0;i<w*h;i++)D[i]=In[i]?(Math.sqrt(A[i])-.5)*q:-(Math.sqrt(B[i])-.5)*q;
 return LFLSEA={key,w,h,q,D,o,P,isl,sh:+po(o,'sh',128),rf:+po(o,'rf',430)}}
// how far out in the sea a spot is (− on land), in between the cells
function lflShore(S,x,y){const u=Math.max(0,Math.min(S.w-1.001,(x-2)/S.q)),v=Math.max(0,Math.min(S.h-1.001,(y-2)/S.q)),i=u|0,j=v|0,a=u-i,b=v-j,o=j*S.w+i;return(S.D[o]*(1-a)+S.D[o+1]*a)*(1-b)+(S.D[o+S.w]*(1-a)+S.D[o+S.w+1]*a)*b}

// ================= the kinds of ground =================
// [the tones it drifts between, what lies on it]: at(n, k, (x, y, r, r2) => …) puts a thing n times on the tile, round its edges too
const LFLMAT={
 // dry coral sand: soft wind ripples, grains, a shell here and there
 sand:[['#e3d2a6','#e8d9b0','#eddfb9','#f1e5c3'],(q,at,wv)=>{wv(9,.5,(x,y,k)=>spR(q,k>0?'rgba(255,250,228,.34)':'rgba(170,140,92,.16)',x,y,2,1));at(620,1,(x,y,r,s)=>spR(q,['#d3bf90','#f8efd6','#d9c698'][Math.floor(s*3)],x,y,1+Math.floor(r*2),1));at(22,2,(x,y,r)=>{spR(q,'#c2ab7a',x,y+1,3,1);spR(q,r<.5?'#fbf4e2':r<.8?'#e7b8a0':'#cfd8d2',x,y,3,1)});at(7,3,(x,y)=>{spR(q,'#c9b483',x,y,9,1);spR(q,'#f7edd0',x+1,y-1,7,1)})}],
 // where the last wave was: dark, smooth, a little of the sky in it
 wet:[['#b39a6c','#baa275','#c2ab7f','#c9b389'],(q,at)=>{at(300,1,(x,y,r,s)=>spR(q,['#a68c5e','#d3c09a','#aab9b0'][Math.floor(s*2.3)],x,y,3+Math.floor(r*7),1));at(16,2,(x,y,r)=>{spR(q,'#92794e',x,y+1,3,1);spR(q,r<.6?'#efe6d0':'#c98f78',x,y,3,1)})}],
 // lawn between the houses, cropped by nobody for a week
 lawn:[['#5f8a3c','#689543','#729f4a','#7ba852'],(q,at)=>{at(1500,1,(x,y,r,s)=>spR(q,['#517a34','#8bb85c','#7dab50','#5b8639'][Math.floor(s*4)],x,y,1,2+Math.floor(r*3)));at(70,2,(x,y,r)=>{for(const[a,b]of[[0,0],[3,1],[1,3]])spR(q,r<.5?'#558038':'#649243',x+a,y+b,3,2)});at(10,3,(x,y,r)=>{const c=['#fdf6de','#f6d45e','#f0907a'][Math.floor(r*3)];for(const[a,b]of[[0,0],[4,2]]){spR(q,c,x+a,y+b,2,2);spR(q,'#4c7430',x+a,y+b+2,1,1)}})}],
 // the village's trodden places: sand and grass worn into each other
 green:[['#c3b27c','#cbbb86','#d2c390','#d9cb9b'],(q,at)=>{at(900,1,(x,y,r,s)=>spR(q,['#b3a26c','#e2d6ab','#a7a662','#bcae78'][Math.floor(s*4)],x,y,1+Math.floor(r*3),1));at(120,2,(x,y,r)=>{spR(q,'#8aa257',x,y,1,3);spR(q,'#9db465',x+2,y+1,1,2);if(r<.4)spR(q,'#7b9349',x-2,y+1,1,2)});at(24,3,(x,y,r)=>{spR(q,'#a08f5e',x,y+1,3,1);spR(q,r<.5?'#f3ead0':'#b5a782',x,y,3,1)})}],
 // crushed shell and coral, raked into paths
 shell:[['#e0d5bd','#e8dec8','#eee6d3','#f3ecdc'],(q,at)=>{at(1500,1,(x,y,r,s)=>spR(q,['#fbf6ea','#cdbf9f','#e9d3bf','#d8dcd2','#c2b391'][Math.floor(s*5)],x,y,r<.5?1:2,1));at(90,2,(x,y,r)=>{spR(q,'#b8a987',x,y+2,4,1);spR(q,r<.5?'#fffaf0':'#f2dccb',x,y,4,2)})}],
 // the forest's floor: big leaves lying on each other, roots, moss
 leaf:[['#333a22','#3b4327','#444c2c','#4e5632'],(q,at)=>{at(620,1,(x,y,r,s)=>{const c=['#5b5a30','#2a301b','#6b5a34','#3f5a2c','#4f6a34'][Math.floor(s*5)];if(r<.5){spR(q,c,x,y,4,2);spR(q,pcSh(c,1.18),x,y,3,1)}else{spR(q,c,x,y,2,3)}});at(120,2,(x,y,r,s)=>{const c=['#8a6a34','#a07a3a','#7a4a2c','#64793a'][Math.floor(s*4)];spR(q,'#23281a',x,y+2,7,2);spR(q,c,x,y,6,2);spR(q,c,x+1,y-1,4,1);spR(q,pcSh(c,1.3),x+1,y,4,1)});at(26,3,(x,y,r)=>{spR(q,'#23261a',x,y+1,16,2);spR(q,'#5d4a30',x,y,15,2);spR(q,'#77613e',x+1,y,9,1)});at(60,4,(x,y,r)=>spR(q,r<.5?'#527438':'#64883f',x,y,5+r*4,2))}],
 // under the closed forest: hardly any light gets here
 deep:[['#1b2417','#20291a','#26301e','#2c3722'],(q,at)=>{at(420,1,(x,y,r,s)=>spR(q,['#3a4a28','#141a10','#4b4327','#2c4426'][Math.floor(s*4)],x,y,3+Math.floor(r*3),2));at(50,2,(x,y,r)=>{spR(q,'#10150d',x,y+2,8,2);spR(q,r<.5?'#5c4626':'#36502c',x,y,7,2)})}],
 // damp places: moss, little ferns, wet stones
 moss:[['#4b6a30','#547637','#5e823e','#688d46'],(q,at)=>{at(1100,1,(x,y,r,s)=>spR(q,['#3f5c29','#7ba24e','#6a9145','#567a38'][Math.floor(s*4)],x,y,2,1+Math.floor(r*2)));at(46,2,(x,y,r)=>{for(let k=0;k<5;k++){const a=-2.8+k*.62,l=5+r*4;for(let z=1;z<l;z++)spR(q,z%2?'#3c5a28':'#80a853',Math.round(x+Math.cos(a)*z),Math.round(y+Math.sin(a)*z*.7),1,1)}});at(12,3,(x,y,r)=>{spR(q,'#2f4420',x-1,y+4,9,2);spR(q,'#77796c',x,y,7,5);spR(q,'#979988',x,y,6,2);spR(q,'#6d9147',x+1,y,3,1)})}],
 // a trail: earth, roots across it, prints
 earth:[['#735537','#7c5e3e','#866746','#90714e'],(q,at)=>{at(480,1,(x,y,r,s)=>spR(q,['#614628','#9d7e58','#6c5031'][Math.floor(s*3)],x,y,2+Math.floor(r*3),1));at(60,2,(x,y,r)=>{spR(q,'#513a22',x,y+1,3,2);spR(q,r<.5?'#a89272':'#8f7c5e',x,y,3,2)});at(20,3,(x,y,r)=>{spR(q,'#543d25',x,y+1,17,1);spR(q,'#a1835a',x,y,16,1);spR(q,'#a1835a',x+6,y-1,5,1)});at(44,4,(x,y,r)=>spR(q,r<.5?'#5f7638':'#8a6a34',x,y,4,1))}],
 // garden soil, hoed
 soil:[['#4a3423','#543c29','#5e4530','#684e37'],(q,at)=>{at(700,1,(x,y,r,s)=>spR(q,['#3a281a','#7b5e42','#6a4f36'][Math.floor(s*3)],x,y,2+Math.floor(r*2),1));at(40,2,(x,y)=>{spR(q,'#34241a',x,y+1,3,1);spR(q,'#8c7258',x,y,3,1)})}],
 // the old flows: smooth black rock that wrinkled like cloth while it was soft, a silver skin on it, green glass grains
 black:[['#353133','#3a3638','#403c3e','#454143'],(q,at)=>{at(420,1,(x,y,r,s)=>spR(q,['#29262a','#5a5558','#6c676b'][Math.floor(s*2.4)],x,y,1+Math.floor(r*2),1));at(26,2,(x,y,r)=>{let u=x,v=y;for(let i=0;i<11;i++){spR(q,'#1c1a1c',u,v,2,1);u+=2;v+=Math.floor(pvHash(x+i,y,6203)*3)-1}});at(24,3,(x,y)=>spR(q,'#7f8a55',x,y,1,1));at(9,4,(x,y,r)=>{spR(q,'#221f21',x-1,y+4,9,2);spR(q,'#4b4649',x,y,7,5);spR(q,'#6a6568',x,y,6,2)})}],
 // black sand, glittering
 blacksand:[['#4b4542','#544e4a','#5e5853','#68625c'],(q,at,wv)=>{wv(9,.5,(x,y,k)=>spR(q,k>0?'rgba(190,178,160,.2)':'rgba(14,12,14,.24)',x,y,2,1));at(520,1,(x,y,r,s)=>spR(q,['#3a3533','#7c756d','#8f887e'][Math.floor(s*2.5)],x,y,1+Math.floor(r*2),1));at(18,2,(x,y)=>spR(q,'#d8d2c4',x,y,2,1))}],
 wetblack:[['#2e2b2d','#353134','#3c383a','#444042'],(q,at)=>{at(300,1,(x,y,r,s)=>spR(q,['#262325','#6c7478','#514c4e'][Math.floor(s*2.4)],x,y,3+Math.floor(r*6),1))}],
 // ash and sulphur by the springs
 ash:[['#7a7065','#847a6e','#8e8478','#988e81'],(q,at)=>{at(760,1,(x,y,r,s)=>spR(q,['#6a6056','#aaa092','#968b7e'][Math.floor(s*3)],x,y,1+Math.floor(r*3),1));at(40,2,(x,y,r)=>{spR(q,'#5b5249',x,y+2,5,1);spR(q,r<.5?'#b7ad9e':'#8c8277',x,y,5,2)});at(22,3,(x,y,r)=>{for(let k=0;k<6;k++)spR(q,k%2?'#d8c468':'#c4ae4e',x+Math.floor(pvHash(x,k,6205)*12),y+Math.floor(pvHash(y,k,6206)*7),2+k%3,1)})}],
 // stream banks and the mud of the flooded gardens
 mud:[['#54422d','#5d4a33','#66533a','#6f5c42'],(q,at)=>{at(420,1,(x,y,r,s)=>spR(q,['#44351f','#806b4e','#5c6a3a'][Math.floor(s*3)],x,y,3+Math.floor(r*4),1));at(30,2,(x,y,r)=>{spR(q,'#3a2c1c',x,y+2,6,2);spR(q,'#8a8578',x,y,5,3);spR(q,'#a8a394',x+1,y,3,1)})}],
 // the bed of a stream, seen through its water
 bed:[['#4f7a6a','#578474','#5f8d7c','#699886'],(q,at)=>{at(420,1,(x,y,r,s)=>{const c=['#7a8f7a','#3f6456','#93a48a','#6d7a62'][Math.floor(s*4)];spR(q,pcSh(c,.7),x,y+1,4+r*3,2);spR(q,c,x,y,3+r*3,2)})}],
 // bare rock of the mountain's foot (what the menus and the little map see of it)
 rock:[['#473f3b','#514843','#5b514b','#655b54'],(q,at)=>{at(600,1,(x,y,r,s)=>spR(q,['#3a3330','#796d64','#2f2a28'][Math.floor(s*2.6)],x,y,3+Math.floor(r*5),1+Math.floor(r*2)));at(40,2,(x,y)=>{spR(q,'#2c2725',x,y+4,12,2);spR(q,'#6d625a',x,y,11,4);spR(q,'#83776d',x,y,9,1)})}]};
// LFLMO: kinds of ground that only one map has ({kind: map id}); they are painted there, and wherever a map file asks for them (a copy from the Workshop)
const LFLMO={},LFLMN=Object.keys(LFLMAT),LFLML=Object.fromEntries(LFLMN.map((k,i)=>[k,i])),LFLGT={};
// the kinds a map file can ask for, by name (the editor's list; a copy of the map and the menus' view draw them flat)
const LFLGK=[['sand','White sand'],['lawn','Lawn'],['green','Trodden green (sand and grass)'],['shell','Crushed shell'],['leaf','Forest floor'],['moss','Moss'],['earth','Trail earth'],['soil','Garden soil'],['black','Old lava'],['blacksand','Black sand'],['ash','Ash and sulphur'],['mud','Mud'],['wet','Wet sand']];
function lflTiles(id,M){const N=LFLG.n,use=new Uint8Array(256);if(M)for(let i=0;i<M.length;i++)use[M[i]]=1;return LFLMN.map((k,m)=>{if(LFLMO[k]&&LFLMO[k]!==id&&!use[m])return null;const[C,fn]=LFLMAT[k],G=(c,s)=>{const n=N/c,g=(i,j)=>pvHash((i+n)%n,(j+n)%n,s+m*11+6300);return(x,y)=>{const u=x/c,v=y/c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=a*a*(3-2*a),t=b*b*(3-2*b);return(g(i,j)*(1-p)+g(i+1,j)*p)*(1-t)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*t}},A=G(64,1),B=G(16,2),B2=G(32,3),
  T=pvvMk(N,N,q=>{for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2){const v=A(x,y)*.12+B2(x,y)*.26+B(x,y)*.34+pvHash(x,y,m+6305)*.28;spR(q,C[Math.max(0,Math.min(C.length-1,Math.floor((v-.24)/.52*C.length)))],x,y,2,2)}
   // (wv: ripples of the wind, st px from crest to crest, that run into each other round the tile's edges)
   const wv=(st,am,f)=>{const n=Math.round(N/st);for(let i=0;i<n;i++)for(let x=0;x<N;x+=2){const y=(i+am*(Math.sin(x/N*6.28318*2+i*.9)*.9+Math.sin(x/N*6.28318*5+i*2.1)*.5))*N/n,g=A(x,(y%N+N)%N);if(g<.36)continue;const Y=((Math.round(y)%N)+N)%N;f(x,Y,1);f(x,(Y+3)%N,-1)}};
   fn(q,(n,s,f)=>{for(let i=0;i<n;i++){const x=Math.floor(pvHash(i,s,m+6321)*N),y=Math.floor(pvHash(i,s,m+6322)*N),r=pvHash(i,s,m+6323),r2=pvHash(i,s,m+6324);f(x,y,r,r2);if(x>N-20)f(x-N,y,r,r2);if(y>N-20)f(x,y-N,r,r2)}},wv,(x,y)=>A(x,y)*.8+B2(x,y)*.34+B(x,y)*.12,(x,y)=>B2((x+97)%N,(y+41)%N))});
  LFLGT[k]=T;return new Uint32Array(T.getContext('2d').getImageData(0,0,N,N).data.buffer.slice(0))})}

// ================= the lagoon's colours =================
// by how far from the shore: over white sand clear green, over the lagoon's floor turquoise, brown and gold on the reef, then the drop into the blue
const LFLWC=[[0,'#e6e3bf'],[14,'#d6ebcd'],[44,'#aee2cc'],[104,'#7fd6c5'],[172,'#5cc6bd'],[245,'#34a6ae'],[330,'#2894a5'],[392,'#3f9f9c'],[428,'#7fb494'],[452,'#5aa79c'],[486,'#247f9a'],[560,'#15638a'],[680,'#0f5078'],[900,'#0b3f63']].map(([d,c])=>[d,...cmLtRGB(c)]);
function lflRamp(t){const L=LFLWC;if(t<=0)return[L[0][1],L[0][2],L[0][3]];for(let i=1;i<L.length;i++)if(t<L[i][0]){const a=L[i-1],b=L[i],k=(t-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,a[3]+(b[3]-a[3])*k]}const e=L[L.length-1];return[e[1],e[2],e[3]]}

// ---- what grows on the lagoon's floor: grass in meadows, corals: round heads with furrows, tables with a pale rim, thickets of antlers, fans. Painted into the ground's picture, bluer the deeper they lie ----
const LFLCO=[['#8c6b3e','#b08a52','#d2ae70'],['#6f4a3a','#946650','#bb8a6c'],['#7a4c66','#a06c8a','#c896ac'],['#5f6e3a','#84934e','#aeb970'],['#3f7a70','#5da394','#8fcab6'],['#a5643f','#cb8858','#ecb581']];
const lflCoralTx=(k,r,sd)=>lflTx('coral|'+[k,r,sd].join(),r*2+8,r*2+8,(q,w,h)=>{const C=LFLCO[(sd*5+k)%LFLCO.length],c=w/2,R=(i,j)=>pvHash(i,j,sd*31+k+6601),blob=(e,col,ox=0,oy=0)=>{q.fillStyle=col;q.beginPath();const n=14;for(let i=0;i<=n;i++){const a=i/n*6.283,z=e*(.84+R(i%n,1)*.3),x=c+ox+Math.cos(a)*z,y=c+oy+Math.sin(a)*z*.82;i?q.lineTo(x,y):q.moveTo(x,y)}q.closePath();q.fill()};
 if(k==0){blob(r,'rgba(8,50,62,.5)',2,4);blob(r,C[0]);blob(r*.86,C[1],-r*.07,-r*.1);blob(r*.5,C[2],-r*.22,-r*.26);q.strokeStyle=C[0];q.lineWidth=1;for(let i=0;i<r*.8;i++){const a=R(i,2)*6.283,e=Math.sqrt(R(i,3))*r*.8,x=c+Math.cos(a)*e,y=c+Math.sin(a)*e*.8;q.beginPath();q.moveTo(x-2.5,y);q.quadraticCurveTo(x,y-2.4,x+2.5,y+.6);q.stroke()}}
 else if(k==1){blob(r,'rgba(8,50,62,.5)',3,6);blob(r,C[0],0,1.6);blob(r*.97,C[2]);blob(r*.86,C[1]);for(let i=0;i<r*1.6;i++){const a=R(i,4)*6.283,e=Math.sqrt(R(i,5))*r*.8;spR(q,R(i,6)<.5?C[0]:C[2],Math.round(c+Math.cos(a)*e),Math.round(c+Math.sin(a)*e*.8),2,1)}}
 else{q.lineCap='round';for(const[o,col,lw]of[[2,'rgba(8,50,62,.45)',3.4],[0,C[0],3],[-.8,C[1],1.8]])for(let i=0;i<r*.9;i++){const a=R(i,7)*6.283,e=Math.sqrt(R(i,8))*r*.55,x=c+Math.cos(a)*e,y=c+Math.sin(a)*e*.8+r*.2,b=(R(i,9)-.5)*2.2-1.57,l=r*(.3+R(i,10)*.3);q.strokeStyle=col;q.lineWidth=lw;q.beginPath();q.moveTo(x+o*.4,y+o);q.lineTo(x+Math.cos(b)*l+o*.4,y+Math.sin(b)*l+o);q.stroke();if(!o||o<0){spR(q,C[2],Math.round(x+Math.cos(b)*l)-1,Math.round(y+Math.sin(b)*l)-1,2,2)}}}});
function lflReef(g,S){const a=cgpNoise(150,6611),b=cgpNoise(52,6612),st=30;
 for(let j=0;j*st<WH;j++)for(let i=0;i*st<WW;i++){const h=k=>pvHash(i,j,k+6620),x=(i+h(1))*st,y=(j+h(2))*st,D=lflShore(S,x,y);if(D<84||D>520)continue;const m=a(x*1.4+300,y*1.4)*.6+b(x+90,y)*.4;
  // meadows of grass: blades that lean with the swell
  if(D<310&&m>.56){g.save();g.globalAlpha=Math.min(.72,(m-.54)*7)*(D<120?.6:1);for(let k=0;k<15;k++){const u=pvHash(i*7+k,j,6641),v=pvHash(i,j*7+k,6642),l=5+u*8,X_=x+(u-.5)*44,Y_=y+(v-.5)*38;g.fillStyle=['#1f6a58','#2b7f64','#3d9272','#17584e'][k%4];for(let z=0;z<l;z+=2)g.fillRect(Math.round(X_+z*.25),Math.round(Y_-z),1.6,2)}g.restore();continue}
  if(D<S.sh+8)continue;const rf=Math.max(0,1-Math.abs(D-428)/50),q=b(x*1.1,y*1.1+500);if(h(3)>.10+rf*.78+(q>.6?.34:0)+(D<S.sh+44?.36:0)||D>462&&h(4)<.7)continue;const k=h(5)<.42?0:h(5)<.66?1:2,r=Math.round((6+h(6)*(rf>.3?13:15)));g.save();g.globalAlpha=(D>440?.42:.8-D*.0006);const T=lflCoralTx(k,r,Math.floor(h(7)*9));g.drawImage(T,Math.round(x-T.width/2),Math.round(y-T.height/2));g.restore()}}

// ================= the ground, all of it at once =================
let LFLGD=null;   // the last ground: {d, w, h, M: its kind a cell, sea}
const lflMat=(x,y)=>{if(!LFLGD)return'lawn';const i=Math.max(0,Math.min(LFLGD.w-1,x/LFLG.q|0)),j=Math.max(0,Math.min(LFLGD.h-1,y/LFLG.q|0));return LFLMN[LFLGD.M[j*LFLGD.w+i]]||'sea'};
const LFLXG=[];   // what the other parts add: f(put, d) with put(points, closed, half width, how soft, kind, how ragged)
function lflGround(g,d){const q=LFLG.q,w=WW/q|0,h=WH/q|0,L=LFLML,M=new Uint8Array(w*h).fill(L.leaf),a=cgpNoise(46,6401),b=cgpNoise(13,6402),big=cgpNoise(230,6403),e=cgpNoise(74,6404),SEA=lflSea(d),Sh=new Float32Array(w*h).fill(1);
 const put=(P,closed,half,soft,kind,am=1)=>{const F=lflField(P,closed,half,soft);if(!F)return;const k=L[kind];if(k==null)return;const gr=kind=='blacksand'?.9:0;   // (black sand runs out into the white in single grains)
  for(let j=F.j0;j<=F.j1;j++)for(let i=F.i0;i<=F.i1;i++){const v=F.F[(j-F.j0)*F.n+i-F.i0];if(v<=0)continue;if(v>=1){M[j*w+i]=k;continue}const x=i*q,y=j*q;if(v+((a(x,y)-.5)*.62+(b(x,y)-.5)*.46)*am+(gr&&M[j*w+i]!==L.black?(pvHash(i,j,6412)-.5)*gr:0)>.5)M[j*w+i]=k}};
 for(const o of (d.paths||[]).slice().sort((p,r)=>(p.z||0)-(r.z||0))){if(o.p=='lflland')put(cmPathSm(o),1,0,5+(+po(o,'e',.5))*56,po(o,'s','sand'));else if(o.p=='lflway')put(cmPathSm(o),0,(o.w||80)/2,o.w>150?30:17,po(o,'s','earth'),1.1)}
 for(const f of LFLXG)f(put,d,Sh,{w,h,q,a,b,big,e});
 // the sea's edge: wet sand along it, the water beyond
 const SH=255;if(SEA)for(let i=0;i<w*h;i++){const D=SEA.D[i];if(D<-46)continue;const x=(i%w)*q,y=(i/w|0)*q,z=D+(b(x,y)-.5)*9+(a(x,y)-.5)*10;if(z>0)M[i]=SH;else if(z>-30)M[i]=M[i]===L.blacksand||M[i]===L.black?L.wetblack:M[i]===L.rock?M[i]:L.wet}
 LFLGD={d,w,h,M,sea:SEA,Sh};
 // light and shade over it: Sh a cell, 1 in the open; cool where it is dark, a touch of gold where it is light
 const LR=new Float32Array(257),LG=new Float32Array(257),LB=new Float32Array(257);for(let i=0;i<=256;i++){const s=i/256*1.25,c=Math.max(0,1-s);LR[i]=s*(1-c*.34);LG[i]=s*(1-c*.16);LB[i]=s*(1+c*.16)}
 const T=lflTiles(d&&d.id,M),N=LFLG.n,JX=new Int8Array(256),JY=new Int8Array(256);for(let i=0;i<256;i++){JX[i]=Math.floor(pvHash(i,1,6411)*7)-3;JY[i]=Math.floor(pvHash(i,2,6411)*7)-3}
 const n1=cgpNoise(130,6421),n2=cgpNoise(34,6422),n3=cgpNoise(9,6423),n4=cgpNoise(58,6424),n5=cgpNoise(21,6425),n6=cgpNoise(300,6426),SX=new Float32Array(3);
 // the colour of the sea at a spot (2 px blocks)
 const water=(x,y)=>{const D=lflShore(SEA,x,y),dz=pvHash(x>>1&127,y>>1&127,6431)-.5,t=Math.max(0,D+(n1(x,y)-.5)*Math.min(70,20+D*.3)+(n2(x,y)-.5)*Math.min(26,6+D*.14)+dz*5),C=lflRamp(t);let r=C[0],gg=C[1],bb=C[2];
  // ripples in the sand, seen through the water
  if(D<210){const k=(1-D/210)*.9,v=Math.sin((y*1.05+n2(x,y)*46+x*.16)/4.6);if(v>.55){r+=11*k;gg+=11*k;bb+=8*k}else if(v<-.72){r-=10*k;gg-=9*k;bb-=6*k}}
  // where the shallows end: the floor drops away, a ragged edge with its shade (beyond it nobody wades)
  const e=D-SEA.sh-6+(n2(x,y)-.5)*34+(n3(x,y)-.5)*12;if(e>-10&&e<70){const z=e<0?(e+10)/10:1-e/70;r*=1-z*.34;gg*=1-z*.19;bb*=1-z*.13}
  // the reef's top, pale with broken coral
  if(D>330&&D<480){const rf=Math.max(0,1-Math.abs(D-430)/46),c=n5(x,y)*.6+n3(x,y)*.4;if(rf>0&&c>.62-rf*.16){const k=rf*.4;r+=(176-r)*k;gg+=(168-gg)*k;bb+=(122-bb)*k}else if(rf>0&&c<.3){r*=1-rf*.2;gg*=1-rf*.16;bb*=1-rf*.1}}
  // the evening on it, far out: long soft bands of gold and rose
  const v=n6(x*.42,y*2.1)*.5+n1(x*.35+50,y*3)*.32+n3(x*.2,y*1.5)*.18+dz*.05,z=Math.max(0,Math.min(1,(v-.52)*5))*Math.min(1,Math.max(0,D-240)/300)*(.34-.18*Math.min(1,x/WW));if(z>0){const s=n2(x*.3,y)<.5?[244,198,140]:[226,170,150];r+=(s[0]-r)*z;gg+=(s[1]-gg)*z;bb+=(s[2]-bb)*z}
  SX[0]=r+dz*4;SX[1]=gg+dz*4;SX[2]=bb+dz*4};
 for(let y0=0;y0<WH;y0+=256){const hh=Math.min(256,WH-y0),I=g.createImageData(WW,hh),U=new Uint32Array(I.data.buffer);
  for(let y=0;y<hh;y+=2){const Y=y+y0,jr=(Y>>1&15)<<4,fy=Math.max(0,Math.min(h-1.001,(Y-2)/q)),vy=fy|0,by=fy-vy,r0=(Y&N-1)*N,r1=(Y+1&N-1)*N,o0=y*WW,o1=y+1<hh?o0+WW:o0;for(let x=0;x<WW;x+=2){const jt=jr|x>>1&15;let u=x+JX[jt]>>2,v=Y+JY[jt]>>2;if(u<0)u=0;else if(u>=w)u=w-1;if(v<0)v=0;else if(v>=h)v=h-1;const m=M[v*w+u];
    if(m===SH){water(x,Y);const C=255<<24|Math.max(0,Math.min(255,SX[2]))<<16|Math.max(0,Math.min(255,SX[1]))<<8|Math.max(0,Math.min(255,SX[0]));U[o0+x]=U[o0+x+1]=C;U[o1+x]=U[o1+x+1]=C;continue}
    const fx=Math.max(0,Math.min(w-1.001,(x-2)/q)),vx=fx|0,ax=fx-vx,o=vy*w+vx,s=((Sh[o]*(1-ax)+Sh[o+1]*ax)*(1-by)+(Sh[o+w]*(1-ax)+Sh[o+w+1]*ax)*by)*(.87+big(x*.82+Y*.57+400,Math.abs(Y*.82-x*.57)+90)*.16+e(x*.6+Y*.8,Math.abs(Y*.6-x*.8))*.1),si=Math.max(0,Math.min(256,s*204.8|0)),R_=LR[si],G_=LG[si],B_=LB[si],t=T[m],mx=x&N-1;
    for(let k=0;k<4;k++){const c=t[(k<2?r0:r1)+(mx+(k&1)&N-1)],R1=(c&255)*R_,G1=(c>>8&255)*G_,B1=(c>>16&255)*B_;U[(k<2?o0:o1)+x+(k&1)]=255<<24|(B1>255?255:B1)<<16|(G1>255?255:G1)<<8|(R1>255?255:R1)}}}
  g.putImageData(I,0,y0)}
 if(SEA)lflReef(g,SEA);lflToes(g);lflRims(g);lflLitter(g,d);for(const f of LFLUN)f(g,d);return 1}
const lflToeTx=(r,sd)=>lflTx('toe|'+r+'|'+sd,r*2+10,Math.round(r*1.5)+12,(q,w,h)=>{const cx=w/2,cy=h*.42,R=(i,k)=>pvHash(i,k,sd+6651),out=k=>{q.beginPath();for(let i=0;i<=22;i++){const a=i/22*6.283,e=k*(.9+R(i%22,1)*.2),x=cx+Math.cos(a)*r*e,y=cy+Math.sin(a)*r*.72*e;i?q.lineTo(x,y):q.moveTo(x,y)}q.closePath()};q.save();q.translate(0,3);out(1);q.fillStyle='#1f1c1e';q.fill();q.restore();out(1);q.fillStyle=['#3c383a','#423e40','#373335','#474345'][sd%4];q.fill();q.save();out(1);q.clip();q.fillStyle='rgba(120,114,120,.16)';q.beginPath();q.ellipse(cx-r*.3,cy-r*.16,r*.7,r*.4,0,0,7);q.fill();const n=3+Math.floor(r/9);for(let j=1;j<=n;j++){const e=1-j*(.78/n),b=r*.72*e;for(let i=0;i<=r;i++){const a=.12+i/r*2.9,wb=Math.sin(a*5+j*1.7+sd)*1.3,x=cx+Math.cos(a)*r*e*1.02,y=cy+Math.sin(a)*b*1.06+wb;if(R(i>>2,j+3)<.16)continue;q.fillStyle='#262325';q.fillRect(Math.round(x)-1,Math.round(y)+1,3,1);q.fillStyle=Math.cos(a)<-.1?'#67626a':'#545054';q.fillRect(Math.round(x)-1,Math.round(y),3,1)}}q.restore();q.globalCompositeOperation='destination-out';const G=q.createLinearGradient(0,cy-r*.75,0,cy+r*.1);G.addColorStop(0,'rgba(0,0,0,1)');G.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=G;q.fillRect(0,0,w,h)});
function lflToes(g){for(let j=0;j*26<WH;j++)for(let i=0;i*44<WW;i++){const h=k=>pvHash(i,j,k+6661),x=(i+(j%2)*.5+(h(1)-.5)*.7)*44,y=(j+(h(2)-.5)*.8)*26;if(lflMat(x,y)!='black')continue;const r=Math.round((18+h(3)*h(3)*34)/4)*4;if((lflMat(x-r*.8,y)!='black'||lflMat(x+r*.8,y)!='black'||lflMat(x,y+r*.9)!='black'))continue;const T=lflToeTx(r,Math.floor(h(4)*8));g.globalAlpha=.55+h(5)*.4;g.drawImage(T,Math.round(x-T.width/2),Math.round(y-T.height*.42))}g.globalAlpha=1}
// where one ground stops above another: the front of a lava flow stands a hand high, turf hangs over sand and earth
function lflRims(g){const{M,w,h}=LFLGD,q=LFLG.q,L=LFLML,R=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)},turf=m=>m===L.lawn||m===L.moss||m===L.leaf,bare=m=>m===L.sand||m===L.earth||m===L.green||m===L.shell||m===L.soil||m===L.black||m===L.ash||m===L.mud;
 for(let j=1;j<h-3;j++)for(let i=1;i<w-1;i++){const o=j*w+i,m=M[o],s=M[o+w];if(m===s&&M[o+1]===m&&M[o-1]===m)continue;const x=i*q,y=(j+1)*q,r=pvHash(i,j,6441);
  if(m===L.black&&s!==L.black&&s!==L.rock&&s!==L.wetblack){const e=6+Math.floor(r*5);R('rgba(12,10,14,.34)',x,y+e,q,4);R('#1d1a1c',x,y-1,q,e);R('#38343a',x,y,q,Math.floor(e*.5));R('#6d676a',x,y-2,q,1);if(r<.2)R('#111',x+1,y,1,e)}
  else if(m===L.black&&M[o+1]!==L.black&&M[o+1]!==L.rock){R('#1d1a1c',x+2,y-q,3,q);R('rgba(12,10,14,.26)',x+5,y-q,4,q)}
  else if(turf(m)&&bare(s)){R('rgba(30,26,14,.3)',x,y,q,3);if(r<.75){const C=m===L.lawn?['#5b8639','#83b156','#4a7030']:m===L.moss?['#4b6a30','#7ba24e','#3c5a28']:['#3f5a2c','#5b7a3a','#2c3a1c'];for(let k=0;k<2;k++){const u=pvHash(i*3+k,j,6442);R(C[Math.floor(u*3)],x+Math.floor(u*4),y-3,1,4+Math.floor(r*4))}}}
  else if(bare(m)&&turf(s)&&r<.7){const C=s===L.lawn?['#83b156','#5b8639']:s===L.moss?['#7ba24e','#4b6a30']:['#5b7a3a','#3f5a2c'];for(let k=0;k<2;k++){const u=pvHash(i*5+k,j,6443);R(C[k],x+Math.floor(u*4),y-4-Math.floor(u*4),1,5+Math.floor(u*4))}}}}
// what lies and grows on it, by the kind of ground (all of it low, painted)
const LFLUN=[];   // what the other parts lay on the finished ground, as it is painted: f(g, d)
function lflLitter(g,d){const n=Math.round(WW*WH/1500),R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)},H_=(i,k)=>pvHash(i,k,6451),S=LFLGD.sea;
 for(let i=0;i<n;i++){const x=Math.floor(H_(i,1)*WW),y=Math.floor(H_(i,2)*WH),r=H_(i,3),s=H_(i,4),m=lflMat(x,y);if(m=='sea'||m=='deep'||m=='rock'||m=='bed')continue;
  if(m=='sand'){const D=S?-lflShore(S,x,y):999;
    // the line the last high tide left: weed, shells, sticks; higher up a leaf, a print, a crab's hole
    if(D>58&&D<96+s*16&&r<.62){if(r<.34)for(let k=0;k<6;k++){const u=x+H_(i,k+10)*22-11,v=y+H_(i,k+20)*7-3;R(k%3?'#5c5a2c':'#7a6a34',u,v,3+k%3,1);R('#3f4424',u+1,v+1,3,1)}else if(r<.5){R('#a58d5c',x,y+2,5,1);R(['#f7e9dc','#e9b49c','#dcd0b0'][Math.floor(s*3)],x,y,5,2);R('#ffffff',x+1,y,2,1)}else{R('#a58d5c',x-1,y+2,13,1);R('#8f7f68',x,y,12,2);R('#b8aa92',x,y,11,1)}}
    else if(r<.035){R('#b79e6c',x-3,y+4,8,1);for(const[a,b]of[[0,-4],[-4,-1],[4,-1],[-2,3],[3,3]]){R('#c9603e',x+a*.5,y+b*.5,2,2);R('#d9774e',x+a,y+b,2,2)}R('#e8946a',x,y,2,2)}
    else if(r<.06){R('#b9a273',x-1,y+1,6,2);R('#6d5a38',x,y,4,2);R('#4d3d25',x+1,y,2,1);for(let k=0;k<4;k++)R('#cdb888',x-4+k*4,y+3+k%2,1,1)}
    else if(r<.1){const a=s*6.28;for(let k=-7;k<8;k++){R(k%3?'#a39a58':'#7f7a42',x+Math.cos(a)*k,y+Math.sin(a)*k*.6,2,1)}}
    else if(r<.13){R('#c4ad7b',x,y,3,2);R('#c4ad7b',x+5,y-3,3,2);R('#c4ad7b',x+9,y+1,3,2)}}
  else if(m=='lawn'){if(r<.42){const C=s<.5?['#7dab50','#96c266','#517a34']:['#6b9745','#8bb85c','#47702e'];for(let k=0;k<5;k++){const e=4+Math.floor(H_(i,k+30)*6);R(C[k%3],x-4+k*2,y-e,1,e)}R('rgba(24,34,14,.28)',x-5,y,11,1)}
    else if(r<.5){const c=['#fff8e2','#ffd75e','#f58a72','#f6a8c8'][Math.floor(s*4)];for(let k=0;k<4;k++){const u=x+Math.floor(H_(i,k+40)*16)-8,v=y+Math.floor(H_(i,k+50)*10)-5;R('#4a7030',u,v,1,3);R(c,u-1,v-2,3,2);R('#fff6cc',u,v-2,1,1)}}else if(r<.53){R('#4a7030',x-1,y+3,8,1);R('#a58a4e',x,y,7,2);R('#c4a862',x+1,y-1,5,1)}}
  else if(m=='moss'&&r<.6){if(r<.3)for(let k=0;k<7;k++){const a=-2.8+k*.42,l=6+(k*3)%5;for(let z=1;z<l;z++)R(z%2?'#4a7033':'#7fa651',x+Math.cos(a)*z,y+Math.sin(a)*z*.8,1,1)}else if(r<.4)for(let k=0;k<3;k++){R('#efe2c4',x+k*4,y+k%2,1,3);R(s<.5?'#d8643e':'#e8c06a',x-1+k*4,y-1+k%2,3,2)}else{R('#36502a',x-1,y+4,9,2);R('#7d8071',x,y,7,5);R('#a0a28e',x,y,6,2);R('#76994c',x+1,y,3,1)}}
  else if(m=='leaf'&&r<.5){if(r<.22){const C=s<.5?'#4f7434':'#3f6230';for(let k=0;k<8;k++){const a=-2.9+k*.38,l=7+(k*3)%5;for(let z=1;z<l;z++)R(z%2?C:pcSh(C,1.3),x+Math.cos(a)*z,y+Math.sin(a)*z*.8,1,1)}}else if(r<.3){R('#1f2415',x,y+3,12,2);R('#7a5c30',x,y,11,3);R('#a47e44',x+1,y,8,1);R('#5c4423',x+5,y+1,1,2)}else if(r<.36)for(let k=0;k<4;k++){R('#e9dcc0',x+k*4,y+(k%2)*2,1,3);R(s<.4?'#e08a4a':'#c9bfa0',x-1+k*4,y-1+(k%2)*2,3,2)}else{for(let k=0;k<5;k++)R(k%2?'#6d8d43':'#48662f',x-5+k*3,y-3-k%3,2,5)}}
  else if(m=='earth'&&r<.14){R('rgba(40,28,16,.4)',x,y+2,5,2);R(s<.5?'#a89a7c':'#8f846c',x,y,5,3);R('#c8bb98',x,y,4,1)}
  else if(m=='black'&&r<.34){if(r<.2){const e=5+s*9;R('rgba(10,8,12,.4)',x-1,y+e*.55,e+5,3);R('#2a2628',x,y,e,e*.6);R('#4e494c',x,y,e-1,e*.3);R('#716b6e',x+1,y,e*.6,1)}else if(r<.26){for(let k=0;k<4;k++){const l=4+Math.floor(H_(i,k+60)*5);R(k%2?'#8aa354':'#5f7a3c',x-3+k*2,y-l,1,l)}}else{let u=x,v=y;for(let k=0;k<14;k++){R('#171416',u,v,2,2);u+=2;v+=Math.floor(H_(i,k+70)*3)-1}}}
  else if(m=='ash'&&r<.3){R('rgba(30,24,20,.34)',x-1,y+3,8,2);R('#7c7268',x,y,6,4);R('#a69b8d',x,y,5,2);if(s<.3)R('#dcc45c',x+1,y,3,1)}
  else if(m=='mud'&&r<.6)for(let k=0;k<3;k++){const u=x+Math.floor(H_(i,k+80)*14),v=y+Math.floor(H_(i,k+90)*8);R('#33271a',u-1,v+3,8,2);R(k%2?'#77766c':'#8d8c80',u,v,6,4);R('#b0ae9f',u,v,5,1)}
  else if(m=='green'&&r<.3){const C=['#8aa257','#a6bd6e','#6e8a44'];for(let k=0;k<4;k++){const e=3+Math.floor(H_(i,k+100)*5);R(C[k%3],x-3+k*2,y-e,1,e)}}
  else if(m=='blacksand'&&r<.05){R('#2f2b2a',x,y+2,5,1);R('#efe7d8',x,y,4,2)}}}
{const f0=cmGround;cmGround=function(g,d,...a){if(typeof CMGP!='undefined'&&CMGP&&d&&LFLIDS.has(d.id)&&d.pv&&hwCan()&&g.createImageData){try{if(lflGround(g,d))return}catch(e){lflSay('ground',e)}}LFLGD=null;return f0(g,d,...a)}}
// what is part of the ground is not painted a second time
const lflDone=()=>!!(LFLGD&&typeof PVMD!='undefined'&&PVMD&&LFLGD.d===PVMD);
const LFLFLAT={sand:'#e9dab2',wet:'#bda578',lawn:'#6d9a47',green:'#cfbf8b',shell:'#ebe2cd',leaf:'#424a2b',moss:'#5a7d3b',earth:'#816342',soil:'#594029',black:'#3e3a3c',blacksand:'#5a544f',ash:'#897f73',mud:'#614e36'};
cmAddPath({id:'lflland',n:'Island ground (sand, lawn, shell, lava, forest floor …)',cat:'shape',closed:1,pri:-124,def:{o:{s:'sand',e:.5}},opts:[['s','Ground',LFLGK],['e','Raggedness of its edge',[0,1]]],f(g,P,o){if(lflDone())return;cmFillPoly(g,P,LFLFLAT[po(o,'s','sand')]||LFLFLAT.sand)}});
cmAddPath({id:'lflway',n:'Island way (shell, earth, old lava …)',cat:'path',w:84,wr:[20,260],pri:-123,def:{o:{s:'earth'}},opts:[['s','Ground',LFLGK]],f(g,P,o){if(lflDone())return;cmLine(g,P,o.w||84,LFLFLAT[po(o,'s','earth')]||LFLFLAT.earth)}});
