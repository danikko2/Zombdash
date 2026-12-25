//# world/s5-quarry-2.js — Overtime Quarry (map 25): the granite (blocks, cliffs, stacks), the gravel hill, and the machines of the cement works: crusher, silos, mixing tower, kiln, overhead belts, heaps, dump trucks (Dec 25, 2026)
// ---------- registering a piece: k its kind, n its name in the editor, m its model, b what is solid at its foot (a box, a circle, several boxes, or a function of the prop), o: w h how large its flat picture is, txt how long its words may be ----------
if(typeof EDCAT!='undefined'&&!EDCAT.some(c=>c[0]=='quarry'))EDCAT.splice(EDCAT.findIndex(c=>c[0]=='signs'),0,['quarry','Quarry & cement works']);
const qryReg=(k,n,m,b,o={})=>{spReg(k,Object.assign({n,cat:'quarry',m:v=>{try{return m(v)}catch(e){qrySay(k,e);return null}},d:0,w:80,h:80,c:0},o));const f=B=>!B?null:Array.isArray(B[0])?{bs:B,s:1,so:o.so?1:0}:B.length==3?{c:B,s:1,so:o.so?1:0}:{b:B,s:1,so:o.so?1:0};if(!b)delete CMFTB[k];else CMFTB[k]=typeof b=='function'?q=>f(b({x:q&&q.x||0,y:q&&q.y||0,o:q&&q.o||q||{}})):f(b)};
// ================= granite =================
// its tones from the shade to the sun; every face of a block is a picture of its own size: 2 px grains drifting from tone to tone, mica, quartz, a little pink feldspar; drill marks where it was split off
const QRYGT=['#857b6e','#978d80','#a99f92','#bab0a3','#cac1b4','#d9d1c5','#e7e0d5'],QRYGS=['#a79d90','#b5ab9e','#c3b9ac','#cfc6b9','#dad2c6','#e5ded3','#efeae0'];   // (a rock's; a sawn block's, paler)
function qryGrain(q,w,h,sd,o){o=o||{};const n1=cgpNoise(o.c||26,8200+sd%97),n2=cgpNoise(7,8300+sd%89),b=o.b==null?3.4:o.b,T=o.T||QRYGT,ox=sd*37%911,oy=sd*53%877;
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const v=b+(n1(x+ox,y+oy)-.5)*2.6+(n2(x+ox,y+oy)-.5)*1.5+(pvHash(x+ox,y+oy,8201)-.5)*1.1;spR(q,T[Math.max(0,Math.min(T.length-1,Math.round(v)))],x,y,2,2)}
 const n=Math.round(w*h/26);for(let i=0;i<n;i++){const r=pvHash(i,sd,8202),x=Math.floor(pvHash(i,sd,8203)*w),y=Math.floor(pvHash(i,sd,8204)*h);spR(q,r<.42?'rgba(70,64,58,.55)':r<.7?'rgba(255,253,246,.75)':r<.84?'rgba(214,170,146,.6)':'rgba(120,112,102,.6)',x,y,r>.95?2:1,1)}}
// a cut face, w × h: o.dr how much of it was split along drill holes (0..1), o.lip a sun-lit upper edge, o.st stains, o.nr words sprayed on it, o.beds how many layers show
function qryFace(w,h,sd,o){o=o||{};w=Math.max(8,Math.round(w));h=Math.max(6,Math.round(h));return qryTx(['fc',w,h,sd,o.dr||0,o.st||0,o.beds||0,o.nr||'',o.b||0,o.sw||0].join(),w,h,q=>{const R=(i,k)=>pvHash(i,k,sd+8210);qryGrain(q,w,h,sd,{b:o.b,T:o.sw?QRYGS:QRYGT});
 const bd=o.beds||Math.max(1,Math.round(h/46));for(let j=0;j<bd;j++){const y0=Math.round(h*j/bd),y1=Math.round(h*(j+1)/bd);
  // holes of the drill, split through their middle: dark on one side, light on the other
  if(o.dr){let x=4+R(j,1)*8;while(x<w-3){const run=20+R(j,Math.round(x))*90,on=R(j,Math.round(x)+400)<o.dr;for(const e=Math.min(w-3,x+run);x<e;x+=8+Math.round(R(Math.round(x),j)*3)){if(!on)continue;const l=y1-y0-3-R(Math.round(x),j+9)*(y1-y0)*.34;spR(q,'rgba(84,76,68,.5)',Math.round(x),y0+2,1,l);spR(q,'rgba(255,252,244,.62)',Math.round(x)+2,y0+2,1,l);spR(q,'rgba(120,110,98,.28)',Math.round(x)+1,y0+2,1,l);spR(q,'rgba(60,52,46,.6)',Math.round(x),y0+1+l,3,1)}if(!on)x=Math.max(x,x+4)}}
  if(j){for(let x=0;x<w;x+=2){const d=Math.floor(pvHash(x>>3,j,sd+8211)*3)-1;spR(q,'rgba(58,50,46,.72)',x,y0+d,2,2);spR(q,'rgba(255,252,244,.5)',x,y0+d+2,2,1)}}}
 // rust and black where water ran down
 for(let i=0;i<(o.st||0)*w/22;i++){const x=Math.floor(R(i,21)*w),a=2+Math.floor(R(i,22)*7),l=h*(.25+R(i,23)*.75),c=R(i,24)<.55?'164,104,58':'58,52,50';for(let k=0;k<a;k++)for(let y=0;y<l;y+=3)if(pvHash(x+k,y,sd+8212)<.62)spR(q,'rgba('+c+','+(.30*(1-y/l)).toFixed(3)+')',x+k,y,1,3)}
 // chipped edges
 for(let x=0;x<w;x+=2){if(pvHash(x>>2,sd,8216)<.82)spR(q,'rgba(255,251,240,.6)',x,0,2,1);if(pvHash(x>>1,sd,8213)<.26)spR(q,'rgba(255,251,240,.5)',x,1,2,1);spR(q,'rgba(56,48,46,.42)',x,h-2,2,2)}for(let y=0;y<h;y+=2){if(pvHash(y,sd,8214)<.8)spR(q,'rgba(255,253,246,.4)',0,y,1,2);if(pvHash(y,sd,8215)<.8)spR(q,'rgba(56,48,46,.35)',w-1,y,1,2)}
 if(o.nr){const z=o.nz||2;spPix(q,o.nr,Math.round(w/2)+1,Math.round(h/2-2.5*z)+1,'rgba(90,20,16,.35)',z,'c');spPix(q,o.nr,Math.round(w/2),Math.round(h/2-2.5*z),o.nc||'#c8382c',z,'c')}})}
// the top of a block, lit from above: saw lines or broken, dust along its edges
function qryTop(w,h,sd,o){o=o||{};w=Math.max(8,Math.round(w));h=Math.max(8,Math.round(h));return qryTx(['tp',w,h,sd,o.sw||0,o.nr||''].join(),w,h,q=>{qryGrain(q,w,h,sd+5,{b:o.sw?4.6:4.7,T:o.sw?QRYGS:QRYGT});const R=(i,k)=>pvHash(i,k,sd+8220);
 if(o.sw)for(let y=3;y<h;y+=5)for(let x=0;x<w;x+=6)if(R(x,y)<.8)spR(q,'rgba(126,116,102,.2)',x,y+Math.round(Math.sin(x/w*3)*1.5),6,1);
 for(let i=0;i<w*h/900;i++){let x=R(i,1)*w,y=R(i,2)*h;const n=5+R(i,3)*14;for(let k=0;k<n;k++){spR(q,'rgba(100,90,80,.45)',Math.round(x),Math.round(y),1,1);x+=1;y+=Math.floor(R(i,k+5)*3)-1}}
 for(let i=0;i<w*h/260;i++){const x=R(i,31)*w,y=R(i,32)*h;spR(q,'rgba(88,78,70,.4)',Math.round(x),Math.round(y)+1,3,1);spR(q,'#f4f0e7',Math.round(x),Math.round(y),2,1)}
 for(let x=0;x<w;x+=2)for(const y of[0,h-2])if(R(x>>1,y+70)<.62)spR(q,'rgba(255,252,244,'+(R(x>>1,y+71)<.4?.8:.42)+')',x,y+(R(x>>2,y+72)<.3?1:0),2,1);for(let y=0;y<h;y+=2)for(const x of[0,w-2])if(R(y>>1,x+80)<.62)spR(q,'rgba(255,252,244,'+(R(y>>1,x+81)<.4?.75:.38)+')',x+(R(y>>2,x+82)<.3?1:0),y,1,2);if(o.nr)spPix(q,o.nr,Math.round(w/2),Math.round(h/2-5),'#c8382c',2,'c')})}
// one block: its faces cut to its size (sizes in steps, so that blocks share pictures)
function qryBlock(K,s0,s1,t0,t1,h0,h1,sd,o){o=o||{};const u=v=>Math.max(12,Math.round(v/6)*6),w=u(s1-s0),d=u(t1-t0),h=Math.max(8,Math.round((h1-h0)/4)*4),k=sd%5,f=(a,i,e)=>qryFace(a,h,k*3+i,Object.assign({dr:o.dr==null?.55:o.dr,st:o.st==null?.6:o.st,b:o.b,beds:o.beds,sw:o.sw},e));
 whBox(K,s0,s1,t0,t1,h0,h1,'#ddd6ca','#bdb5a8',{top:qryTop(w,d,k,{sw:o.sw}),s0:f(d,1),s1:f(d,2),nt:f(w,0),pt:f(w,0,o.nr?{nr:o.nr,nz:o.nz,nc:o.nc}:null)});return K}
// a heap of broken stone at the foot of something: n lumps in a box
function qryRubble(K,s0,s1,t0,t1,n,sd,z=1){for(let i=0;i<n;i++){const r=k=>pvHash(i,k,sd+8230),R=(3+r(1)*r(1)*9)*z,s=s0+r(2)*(s1-s0),t=t0+r(3)*(t1-t0);spLump(K,s,t,R,R*(.6+r(4)*.5),sd+i*1.7,['#c9c2b5','#d8d1c5','#b9b1a4','#e2dcd1'][i%4],[[0,1],[.5,.92],[1,.5]])}return K}
// what stands in the pit and never breaks: v.o.x says which (its size from QRYROCK), or by its variant. look 'cliff': a piece of the hill they cut round, split in blocks; 'stack': sawn blocks ready to go
function qryRockSize(v){const i=Math.max(0,Math.min(QRYROCK.length-1,parseInt(v.o&&v.o.tx||'',10)|0));return QRYROCK[i]}
function qryRock(v){const[,,w,d,H,look]=qryRockSize(v),K=pvpKit(v,0),sd=Math.round(qryR(v.x,v.y,3)*900),R=(i,k)=>pvHash(i,k,sd+8240),a=w/2,b=d/2;
 if(look=='stack'){// two or three beds of sawn blocks on battens, the top one short; numbers, a chain over the front
  const n=H>115?3:2,bh=(H-n*4)/n;let h=0;for(let l=0;l<n;l++){for(const t of[-b+10,0,b-10])K.box(-a+4,a-4,t-3,t+3,h,h+4,'#a07a4c','#7a5a36');K.layer();const m=l==n-1?1:w>140?2:1+(l%2),k=l*3,ins=l*3+R(l,1)*4,cut=l==n-1&&n>2?.34:0;for(let i=0;i<m;i++){const s0=-a+ins+(2*a-2*ins)*i/m+(i?1.5:0),s1=-a+ins+(2*a-2*ins)*(i+1)/m-(i<m-1?1.5:0),x1=cut?s0+(s1-s0)*(1-cut):s1;qryBlock(K,s0,x1,-b+k,b-k,h+4,h+4+bh,sd+l*7+i,{dr:.75,sw:1,beds:1,st:.25,nr:l==0||m==1?['C 14','B 7','7 / 40','OK','A 2'][(sd+l+i)%5]:'',nz:2})}K.layer();h+=4+bh}
  for(const s of[-a*.55,a*.5]){let z=2;for(;z<h-4;z+=6)K.box(s-1.6,s+1.6,b-.4,b+1.6,z,z+4.4,'#5c5f66','#3e4046')}}
 else{// layer on layer of blocks as the joints ran, each row a little further in, some of the top ones gone
  const n=Math.max(3,Math.round(H/42)),lh=H/n;for(let l=0;l<n;l++){const ins=l*(3.5+R(l,2)*4),m=w>150?3:2,top=l==n-1,gone=top?Math.floor(R(l,9)*m):-1;for(let r=0;r<2;r++){let s=-a+ins;const W_=2*a-2*ins;for(let i=0;i<m;i++){const e=i==m-1?a-ins:-a+ins+W_*(i+1)/m+(R(l*7+i,r)-.5)*22,t0=r?-1:-b+ins*.8+R(l*5+i,r+3)*5,t1=r?b-ins*.8-R(l*5+i,r+5)*7:1,dn=(i==gone&&r==(l%2)?lh*.55:0)+R(l*3+i,r+7)*(top?9:1.5);qryBlock(K,s+.6,e-.6,t0,t1,l*lh,(l+1)*lh-dn,sd+l*11+i*3+r,{dr:l%2==0?.35:.12,st:1.5,beds:1,b:2.5+R(l*9+i,r)*1.5});s=e}}K.layer()}
  if(w>140)for(const[s,t]of[[a*.3,-b*.2]]){for(let i=0;i<9;i++){const g=i*2.4;K.rod([s+Math.cos(g)*2,t+Math.sin(g)*2,H-6],[s+Math.cos(g)*8,t+Math.sin(g)*6,H+3+i%3*3],1.6,['#8f9a4e','#a9ad5c','#6f7a3c'][i%3])}}}
 K.layer();qryRubble(K,-a+4,a-4,b-1,b+7,Math.round(w/17),sd);return K.done(H+4)}
// ---- gravel: a cone of it, a radius at every height that wanders a little, grains all over ----
function qryHeapPut(K,R0,D,H,sd,C,o){o=o||{};const{W3}=K.Fr,n=52,prof=o.prof||[[0,1.04],[.06,.985],[.15,.89],[.26,.775],[.38,.65],[.50,.53],[.62,.41],[.74,.29],[.85,.18],[.94,.08],[1,.02]],m=prof.length,r=(i,k)=>pvHash(((i%n)+n)%n,k,sd+8250),wb=i=>{const a=i/n*6.28319;return 1+.055*Math.sin(a*3+sd)+.04*Math.sin(a*5+sd*2.3)+.03*Math.sin(a*9+sd*.7)},pt=(i,j)=>{const a=i/n*6.28319,k=prof[j][1]*(1+(wb(i)-1)*(1-prof[j][0]*.6))*(1+(pvHash(((i%n)+n)%n,j,sd+8251)-.5)*.035);return[Math.cos(a)*R0*k,Math.sin(a)*D*k,prof[j][0]*H]},lit=a=>.70+.36*Math.max(0,.5-Math.cos(a)*.5+Math.sin(a)*.16),all=[];
 for(let j=0;j+1<m;j++)for(let i=0;i<n;i++){const A=pt(i,j),B=pt(i+1,j),E=pt(i+1,j+1),F=pt(i,j+1),a=(i+.5)/n*6.28319;K.F.push({P:[A,B,E,F].map(p=>W3(...p)),n:K.Fr.V3(Math.cos(a)*.62,Math.sin(a)*.62,.48),nl:1,col:pcSh(C[1],lit(a)*(.97+pvHash(i>>1,j,sd+8252)*.06))})}
 for(let i=0;i<n;i++)all.push(pt(i,0));K.S.push({P:all.map(p=>W3(p[0],p[1],0)),lo:0});K.S.push({P:all.map(p=>W3(p[0]*.5,p[1]*.5,H*.5)),lo:0});K.S.push({P:all.map(p=>W3(p[0]*.08,p[1]*.08,H)),lo:0});
 // what hides people behind it: the heap in three steps
 for(const[k,h0,h1]of[[.96,0,.2],[.72,.2,.5],[.4,.5,.96]]){const Q=all.map(p=>W3(p[0]*k,p[1]*k,h0*H)),T=all.map(p=>W3(p[0]*k*.72,p[1]*k*.72,h1*H));K.hide(all.map(p=>W3(p[0]*k,p[1]*k,0)),h0*H,h1*H,Q.concat(T))}
 K.layer();const N=o.n||Math.round((R0+D)*5.2),at=h=>{for(let j=1;j<m;j++)if(h<=prof[j][0]){const a=prof[j-1],b=prof[j],u=(h-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*u}return .02};
 for(let i=0;i<N;i++){const a=i*2.39996+sd,h=Math.pow(pvHash(i,3,sd+8253),1.35)*.98,k=at(h)*1.008*(1+(wb(a/6.28319*n%n)-1)*(1-h*.6)),x=Math.cos(a)*R0*k,y=Math.sin(a)*D*k,z=h*H+.5,e=.9+pvHash(i,4,sd+8254)*2;K.F.push({P:[W3(x-e,y,z),W3(x+e,y,z),W3(x+e*.8,y,z+e*1.2),W3(x-e*.8,y,z+e*1.2)],n:K.Fr.V3(Math.cos(a)*.6,Math.sin(a)*.6,.52),nl:1,col:pcSh(C[i%C.length],lit(a)*(i%3?1.02:.8))})}return K}
const QRYGV={grey:['#cfc7b6','#bdb4a2','#a79e8d','#ddd6c8','#948b7b'],sand:['#e6d6ae','#d8c698','#c4b07f','#f0e4c4','#b59f6d'],white:['#f0ebdf','#e2dccf','#cfc8ba','#fbf8f0','#bdb5a6'],dark:['#8d877d','#7b756c','#69645c','#a19b90','#5a564f']};
// a heap of the works (var under .34: grey chips, under .67: sand, then white dust); text: how wide (120 unless said)
function qryHeap(v){const r=qryV(v),w=parseInt(v.o&&v.o.tx||'',10)||120,K=pvpKit(v,0),C=r<.34?QRYGV.grey:r<.67?QRYGV.sand:QRYGV.white;qryHeapPut(K,w/2,w*.40,w*.48,Math.round(r*90)+w,C);return K.done(w*.48)}
// the hill in the middle of the pit: bigger than any other, a little yellow paint shows, and a pipe that smokes now and then (the foreman's machine lies under it: bosses/doug.js)
function qryHill(v){const K=pvpKit(v,0),[,,w,d]=QRYHILL,H=118,C=QRYGV.grey;qryHeapPut(K,w/2-8,d/2-6,H,77,C,{n:1500,prof:[[0,1.05],[.10,.97],[.26,.84],[.44,.68],[.62,.50],[.78,.33],[.90,.19],[.97,.09],[1,.03]]});
 K.box(-78,-58,20,38,30,43,'#e8b424','#c08c14').box(-76,-60,38,39.4,33,38,'#2a2622','#2a2622');K.box(66,92,18,30,24,30,'#e8b424','#b98612').layer();K.rod([44,-6,74],[45,-7,120],7,'#4a4640').rod([45,-7,118],[52,-9,127],7.4,'#5c564e');K.cylAt(-24,34,3,44,45,'#fff4c8','#e8c040',8);return K.done(128)}
// a car-sized block, sawn, lying where the crane put it (var: its number); text: its words
function qryCube(v){const r=qryV(v),K=pvpKit(v,0),w=62+r*26,d=44+((r*7)%1)*14,h=38+((r*13)%1)*16,sd=Math.round(r*500);for(const s of[-w*.32,w*.32])K.box(s-4,s+4,-d/2+2,d/2-2,0,4,'#a07a4c','#7a5a36');K.layer();qryBlock(K,-w/2,w/2,-d/2,d/2,4,4+h,sd,{dr:.8,sw:1,beds:1,st:.2,nr:v.o&&v.o.tx||['C 9','NR 40','B 12','OK','TOO BIG'][sd%5]});return K.done(h+4)}

// ================= the works =================
const QRYY={y:'#e8b22a',yd:'#b98414',or:'#d8742a',gr:'#8a8f94',gd:'#5f646a',dk:'#2c2a2e',cr:'#d8d2c2',crd:'#b4ad9c',ru:'#9a5a34',wh:'#efebe0',rd:'#c23a2c',st:'#9aa2a8'};
const qrySteel=(w,h,c,sd,o)=>{o=o||{};return qryTx(['stl',w,h,c,sd,o.rib||0,o.t||'',o.haz||0,o.ru==null?1:o.ru].join(),w,h,q=>{spR(q,c,0,0,w,h);const d=pcSh(c,.8),l=pcSh(c,1.14),R=(i,k)=>pvHash(i,k,sd+8260);spR(q,l,0,0,w,1);spR(q,d,0,h-1,w,1);
  if(o.rib)for(let x=o.rib;x<w-2;x+=o.rib){spR(q,d,x,0,1,h);spR(q,l,x+1,0,1,h)}else for(let x=22;x<w-6;x+=30){spR(q,d,x,1,1,h-2);spR(q,l,x+1,1,1,h-2)}
  for(let x=4;x<w;x+=8)for(const y of[2,h-4])spR(q,d,x,y,1,1);if(o.haz)for(let x=-h;x<w+8;x+=12){q.fillStyle='#2a2622';q.beginPath();q.moveTo(x,h);q.lineTo(x+6,h);q.lineTo(x+6+o.haz,h-o.haz);q.lineTo(x+o.haz,h-o.haz);q.fill()}
  for(let i=0;i<w*h/520*(o.ru==null?1:o.ru);i++){const x=Math.floor(R(i,1)*w),y=Math.floor(R(i,2)*h*.7),z=3+R(i,3)*h*.4;for(let k=0;k<z;k++)spR(q,'rgba(150,84,44,'+(.5*(1-k/z)).toFixed(2)+')',x+(k>3&&R(i,k)<.3?1:0),y+k,1+(R(i,4)<.4&&k<3?1:0),1)}
  for(let i=0;i<w*h/160;i++)spR(q,'rgba(236,226,200,.34)',Math.floor(R(i,11)*w),Math.floor(h-1-R(i,12)*R(i,12)*h*.6),2,1);
  if(o.t){const z=o.z||2;spPix(q,o.t,Math.round(w/2),Math.round((o.ty==null?h/2:o.ty)-2.5*z),o.tc||'#2a2622',z,'c')}})};
// a hand rail along points [s, t] at height h
function qryRail(K,P,h,col='#e0b030',H=17){for(let i=0;i<P.length;i++){const p=P[i];K.rod([p[0],p[1],h],[p[0],p[1],h+H],1.8,col);if(i){const o=P[i-1];K.rod([o[0],o[1],h+H],[p[0],p[1],h+H],2,col).rod([o[0],o[1],h+H*.52],[p[0],p[1],h+H*.52],1.3,pcSh(col,.86))}}return K}
// ---- the stone crusher: its mouth is in the ground south of it (two toothed rollers, drawn alive by s5-quarry-4.js); here the housing behind it, its two cheeks, the flywheel, the chute the cubes come out of ----
// its middle: the middle of the mouth's north edge; the housing reaches 128 north, 122 to either side
function qryCrusher(v){const K=pvpKit(v,0),Y=QRYY,b=(s0,s1,t0,t1,h0,h1,c,e)=>whBox(K,s0,s1,t0,t1,h0,h1,pcSh(c,1.08),c,{pt:qrySteel(Math.round(s1-s0),Math.round(h1-h0),c,Math.round(s0+h0+300),e),s0:qrySteel(Math.round(t1-t0),Math.round(h1-h0),pcSh(c,.96),7),s1:qrySteel(Math.round(t1-t0),Math.round(h1-h0),pcSh(c,.96),9),nt:qrySteel(Math.round(s1-s0),Math.round(h1-h0),pcSh(c,.9),11)});
 // feet and frame
 b(-122,122,-124,-4,0,20,Y.gd,{ru:2});K.layer();
 // the two cheeks beside the mouth, striped
 for(const s of[-1,1])b(s<0?-74:58,s<0?-58:74,-4,60,0,34,Y.y,{haz:34,ru:0});
 // the housing: a big body, shoulders, the feed hood leaning over the mouth
 b(-96,96,-112,-20,20,86,Y.or,{rib:16});K.layer();b(-70,70,-104,-34,86,122,Y.or,{t:'GRANNY',z:4,tc:'#fff2d8',ty:18});
 b(-58,58,-20,-2,34,78,Y.dk,{ru:0});for(let i=0;i<9;i++)K.box(-52+i*12,-44+i*12,-2.5,1,36+(i%2)*3,48,'#c9ccd0','#8a8f96');
 K.layer();whBox(K,-62,62,-6,8,78,96,'#e8b22a','#e8b22a',{pt:qrySteel(124,18,Y.y,3,{haz:18,ru:0})});
 // flywheel and belt guard on the west, motor and exhaust on the east
 K.layer();{const s=-99,F=K.Fr;for(const[r,c,o]of[[37,'#4a4d52',0],[31,'#c23a2c',.6],[24,'#8a8f94',1.2],[7,'#2c2a2e',2]]){const P=[];for(let i=0;i<22;i++){const a=i/22*6.28319;P.push(F.W3(s-6-o,-66+Math.cos(a)*r,58+Math.sin(a)*r))}K.F.push({P,n:F.V3(-1,0,0),col:c})}for(let i=0;i<22;i++){const a=i/22*6.28319,e=(i+1)/22*6.28319,m=(a+e)/2;K.F.push({P:[F.W3(s-6,-66+Math.cos(a)*37,58+Math.sin(a)*37),F.W3(s-6,-66+Math.cos(e)*37,58+Math.sin(e)*37),F.W3(s+4,-66+Math.cos(e)*37,58+Math.sin(e)*37),F.W3(s+4,-66+Math.cos(a)*37,58+Math.sin(a)*37)],n:F.V3(0,Math.cos(m),Math.sin(m)),col:'#5c6066'})}}
 b(98,122,-108,-60,20,62,'#4f7a58',{rib:8});K.rod([110,-96,62],[110,-96,112],7,'#5c5a56').rod([110,-96,110],[118,-96,118],7.4,'#6e6a64');
 // the chute on the east side where the cubes come out
 K.layer();b(98,120,-50,-8,20,46,Y.gr,{});for(const t of[-48,-10])K.box(120,146,t-2,t+2,4,16,'#9aa2a8','#6c7278');K.F.push({P:[K.Fr.W3(120,-48,20),K.Fr.W3(120,-10,20),K.Fr.W3(148,-10,3),K.Fr.W3(148,-48,3)],n:K.Fr.V3(.5,0,.86),col:'#b4babf'});K.box(121,122.5,-46,-12,20,40,'#1c1a1e','#1c1a1e');
 // on the housing's shoulders: bolts, hydraulic arms, a hatch, warning plates; on top a fan and its motor
 K.layer();for(const s of[-84,84]){K.rod([s,-92,88],[s*.86,-52,118],5,'#c9ccd0').rod([s,-100,86],[s*.94,-78,100],8,'#4a4d52')}for(let i=0;i<8;i++)for(const t of[-108,-26])K.box(-90+i*25.4,-87+i*25.4,t,t+3,86,88,'#f0b070','#b98414');
 K.box(-46,-10,-92,-60,122,128,'#c8682a','#a8541e').box(-42,-38,-78,-74,128,131,'#5c6066','#44474c');K.layer();K.cylAt(28,-72,22,122,130,'#4a4d52','#33353a',18);K.layer();K.cylAt(28,-72,19,130,130.6,'#26242a','#26242a',18);K.layer();for(let i=0;i<6;i++){const a=i*1.047;K.rod([28,-72,131],[28+Math.cos(a)*18,-72+Math.sin(a)*18,131],3.4,'#9aa2a8')}K.cylAt(28,-72,4,131,134,'#e8b22a','#b98414',8);
 // the platform on top, its rail, the ladder, two lamps
 qryRail(K,[[-66,-38],[-66,-100],[66,-100],[66,-38]],122);for(let z=22;z<120;z+=8)K.box(80,94,-20,-18.6,z,z+2,'#e0b030','#b98414');for(const s of[79.5,93])K.box(s,s+1.6,-20,-18.4,20,134,'#e0b030','#b98414');
 K.layer();for(const s of[-50,50]){K.rod([s,-36,122],[s,-30,140],2.4,'#4a4d52');K.box(s-7,s+7,-32,-24,138,149,'#4a4d52','#33353a').box(s-5,s+5,-24,-23,140,147,'#fff6cf','#fff6cf')}
 const M=K.done(142);return tpLit(M,K,[[-50,-22,144,'#fff0b8',.7],[50,-22,144,'#fff0b8',.7]])}
// ---- a silo: a steel drum on four legs with a cone below it, a ladder with its cage, words round it ----
const qrySiloTx=(w,h,t,c)=>qryTx('silo|'+[w,h,t,c].join(),w,h,q=>{for(let x=0;x<w;x+=1){const u=x/w,k=.78+.34*Math.sin(u*3.14159*2+.5)*.5+.1;spR(q,pcSh(c,k),x,0,1,h)}for(let y=0;y<h;y+=26){spR(q,'rgba(70,64,58,.4)',0,y,w,1);spR(q,'rgba(255,255,250,.35)',0,y+1,w,1)}for(let i=0;i<w*h/420;i++){const x=Math.floor(pvHash(i,1,8271)*w),y=Math.floor(pvHash(i,2,8271)*h),l=4+pvHash(i,3,8271)*22;for(let k=0;k<l;k++)spR(q,'rgba(150,88,48,'+(.34*(1-k/l)).toFixed(2)+')',x,y+k,1,1)}for(let i=0;i<w*h/90;i++)spR(q,'rgba(244,238,222,.4)',Math.floor(pvHash(i,4,8271)*w),Math.floor(pvHash(i,5,8271)*h),2,1);if(t)for(const cx of[w*.25,w*.75]){spPix(q,t,Math.round(cx),Math.round(h*.4),'#b83428',4,'c')}});
function qryRound(K,s,t,r,h0,h1,tx,n=22){const{W3,V3}=K.Fr,w=tx.width/n;for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,m=(a+b)/2,A=W3(s+Math.cos(a)*r,t+Math.sin(a)*r,h1),B=W3(s+Math.cos(b)*r,t+Math.sin(b)*r,h1),u=((n*1.25-i)%n)|0,T=qryTx('rd|'+[tx.width,tx.height,tx._qk||(tx._qk=Math.random().toString(36).slice(2)),u].join(),Math.ceil(w),tx.height,(q)=>q.drawImage(tx,-u*w,0));K.F.push({P:[W3(s+Math.cos(a)*r,t+Math.sin(a)*r,h0),W3(s+Math.cos(b)*r,t+Math.sin(b)*r,h0),B,A],n:V3(Math.cos(m),Math.sin(m),0),tex:T,O:B,Ua:pvvMul([A[0]-B[0],A[1]-B[1],0],1/T.width),Va:[0,0,-(h1-h0)/T.height],bare:1})}
 const O=h=>Array.from({length:n},(_,i)=>W3(s+Math.cos(i/n*6.28319)*r,t+Math.sin(i/n*6.28319)*r,h));K.S.push({P:O(h1),lo:h0});K.RX.push({P:O(h1),h0,h1,a:3.14*r*r});return K}
function qrySilo(v){const K=pvpKit(v,0),r=54,H=236,t=(v.o&&v.o.tx||'SAND').toUpperCase().slice(0,7),F=K.Fr;for(const[s,q]of[[-1,-1],[1,-1],[-1,1],[1,1]]){K.box(s*38-6,s*38+6,q*38-6,q*38+6,0,4,'#a8a59f','#8a8780');K.box(s*38-3.4,s*38+3.4,q*38-3.4,q*38+3.4,4,72,'#9aa2a8','#6c7278')}
 for(const q of[-1,1]){K.rod([-38,q*38,8],[38,q*38,62],2.4,'#7c838a').rod([38,q*38,8],[-38,q*38,62],2.4,'#7c838a')}K.layer();twCone(K,0,0,9,40,r-2,76,18,['#a9adaf']);K.cylAt(0,0,10,30,42,'#5c6066','#4a4d52',10);K.layer();
 K.cylAt(0,0,r+1.6,72,79,'#c23a2c','#9c2c20',22);K.layer();qryRound(K,0,0,r,79,H-18,qrySiloTx(340,142,t,'#dcd7ca'));K.layer();twCone(K,0,0,r+1,H-18,16,H,20,['#e6e1d4']);K.cylAt(0,0,17,H,H+7,'#b9b3a4','#8f897c',12);
 // the ladder up its front, in its cage
 K.layer();for(let z=4;z<H-16;z+=9)K.box(-5,5,r+2,r+3.4,z,z+1.8,'#e0b030','#b98414');for(const s of[-6,5])K.box(s,s+1.4,r+2,r+3.6,0,H-8,'#e0b030','#b98414');for(let z=84;z<H-20;z+=26)K.rod([-6,r+3,z],[0,r+12,z],1.3,'#e0b030').rod([0,r+12,z],[6,r+3,z],1.3,'#e0b030');
 qryRail(K,Array.from({length:9},(_,i)=>[Math.cos(i*.785)*20,Math.sin(i*.785)*20]),H+4,'#e0b030',14);return K.done(H+20)}
// ---- the mixing tower: hoppers on top, the drum's house, a bay a truck backs into, the chute hanging over it ----
// (in two pieces: what stands on the ground, and the house on top, which one sees through while somebody is under it)
function qryTower(v,top){const K=pvpKit(v,0),Y=QRYY,cor=(w,h,c,o)=>qrySteel(Math.round(w),Math.round(h),c,Math.round(w+h),Object.assign({rib:7},o));
 if(!top){for(const[s,t]of[[-70,-52],[70,-52],[-70,40],[70,40]]){K.box(s-9,s+9,t-9,t+9,0,6,'#a8a59f','#8a8780');K.box(s-5,s+5,t-5,t+5,6,112,'#c23a2c','#94281c')}K.rod([-70,-52,14],[70,-52,104],3,'#94281c').rod([70,-52,14],[-70,-52,104],3,'#94281c');for(const s of[-70,70])K.rod([s,-52,14],[s,40,104],3,'#94281c');K.box(88,98,34,36,0,112,'#e0b030','#b98414');for(let z=6;z<112;z+=9)K.box(84,96,53,54.4,z,z+1.8,'#e0b030','#b98414');for(const s of[83,95.6])K.box(s,s+1.4,53,54.6,0,112,'#e0b030','#b98414');return K.done(112)}
 twCone(K,0,-6,8,84,30,112,14,['#8a8f94']);K.cylAt(0,-6,8,62,86,'#4a4d52','#33353a',10);K.layer();
 whBox(K,-82,82,-64,52,112,186,'#cfc8b8',Y.cr,{pt:cor(164,74,'#d8d2c2',{t:'HARD STUFF',z:3,tc:'#c23a2c',ty:18}),s0:cor(116,74,'#cdc6b5'),s1:cor(116,74,'#cdc6b5'),nt:cor(164,74,'#c2bba9')});
 for(const[s,w]of[[-52,30],[22,30]]){K.box(s,s+w,52,53.4,130,156,'#2c3a44','#2c3a44').box(s+2,s+w/2-1,53.4,54,132,154,'#8fb8c8','#8fb8c8').box(s+w/2+1,s+w-2,53.4,54,132,154,'#7aa6b8','#7aa6b8')}
 // (its roof: gratings, a hatch, pipes)
 K.layer();for(let i=0;i<9;i++)K.box(-78+i*18,-66+i*18,-60,-46,186,187,'#a8a294','#a8a294');K.box(-20,20,14,44,186,192,'#b9b2a1','#9c9585');K.rod([-76,20,190],[76,20,190],4,'#8a8f94').rod([-60,46,190],[-60,-58,190],3,'#8a8f94');
 for(const s of[-40,40]){K.layer();twCone(K,s,-10,16,186,34,212,14,['#c9c2b2']);K.layer();K.cylAt(s,-10,34.5,212,240,'#e2dccd','#d8d2c2',18);K.layer();K.cylAt(s,-10,29,240,241,'#b7a888','#b7a888',18);K.layer();for(let i=0;i<40;i++){const a=i*2.4,q=26*Math.sqrt(i/40);K.box(s+Math.cos(a)*q-1.5,s+Math.cos(a)*q+1.5,-10+Math.sin(a)*q-1,-10+Math.sin(a)*q+1,241,242.4,i%2?'#d9cba6':'#8f8264','#8f8264')}}
 K.layer();qryRail(K,[[-80,50],[80,50]],186);qryRail(K,[[-80,-62],[-80,50]],186);qryRail(K,[[80,-62],[80,50]],186);for(let z=114;z<186;z+=9)K.box(84,96,53,54.4,z,z+1.8,'#e0b030','#b98414');for(const s of[83,95.6])K.box(s,s+1.4,53,54.6,112,200,'#e0b030','#b98414');return biOver(K.done(242),62,{B:[[-82,-64,82,52,112,186]].map(b=>[v.x+b[0],v.y+b[1],v.x+b[2],v.y+b[3],b[4],b[5]]),mn:.34,mz:.6})}
// ---- the kiln: a long steel drum, lying a little downhill on three piers, that turns; hot at its west end ----
// (its skin is painted by its turn: s5-quarry-4.js moves the pictures of its rings; here it stands still)
const QRYKL={L:620,r:40,h0:128,h1:108};
function qryKiln(v){const K=pvpKit(v,0),G=QRYKL,L=G.L/2;for(const s of[-L*.72,0,L*.72]){const hp=G.h0+(G.h1-G.h0)*(s/G.L+.5)-52;whBox(K,s-26,s+26,-34,34,0,hp,'#c9c4b8','#a8a59f',{pt:qryFace(52,52,4,{dr:0,st:.8,b:3}),s0:qryFace(68,52,5,{dr:0,st:.8,b:3}),s1:qryFace(68,52,6,{dr:0,st:.8,b:3}),nt:qryFace(52,52,4,{dr:0,b:3})});K.layer();for(const t of[-22,22])K.box(s-13,s+13,t-7,t+7,hp-2,hp+14,'#5c6066','#44474c');K.layer()}
 return K.done(G.h0-36)}
// the drum itself, over people's heads: rings, a girth gear, rust; what turns on it is drawn alive (QRYKD, s5-quarry-4.js)
const QRYKD={n:26,at:(u,a,r)=>{const G=QRYKL;return[-G.L/2+G.L*u,Math.cos(a)*r,G.h0+(G.h1-G.h0)*u+Math.sin(a)*r]}};
function qryDrum(v){const G=QRYKL,K=pvpKit(v,0),{W3,V3}=K.Fr,n=QRYKD.n,C='#a9754a',seg=16,q=(u0,u1,r,c,i)=>{const a=i/n*6.283,b=(i+1)/n*6.283,m=(a+b)/2;K.F.push({P:[QRYKD.at(u0,a,r),QRYKD.at(u1,a,r),QRYKD.at(u1,b,r),QRYKD.at(u0,b,r)].map(p=>W3(...p)),n:V3(0,Math.cos(m),Math.sin(m)),nl:1,col:pcSh(c,.62+.5*Math.max(0,Math.sin(m)*.86-Math.cos(m)*.05+.06))})};
 for(let s=0;s<seg;s++)for(let i=0;i<n;i++)q(s/seg,(s+1)/seg,G.r,qryMix(C,'#7d8288',.15+.7*pvHash(s,3,8481)*(s/seg)),i);K.layer();for(const[u,w,r]of[[.14,.012,4],[.5,.012,4],[.86,.012,4],[.68,.016,8]]){for(let i=0;i<n;i++)q(u-w,u+w,G.r+r,r>6?'#5c6066':'#8a8f96',i);for(const sg of[-1,1])K.F.push({P:Array.from({length:n},(_,i)=>W3(...QRYKD.at(u+sg*w,i/n*6.283,G.r+r))),n:V3(sg,0,0),col:'#4a4d52'})}
 const M=K.done(G.h0+G.r+12);return biOver(M,G.h1-G.r-10,{B:[-.4,-.2,0,.2,.4].map(u=>[v.x+(u-.1)*G.L,v.y-G.r,v.x+(u+.1)*G.L,v.y+G.r,60,140]),mn:.34,mz:.6})}
// the kiln's two ends: the burner's hood in the west with the fire in its port, the gear's house and the feed pipe in the east
function qryKilnEnd(v){const K=pvpKit(v,0),w=qryV(v)<.5,Y=QRYY;if(w){whBox(K,-40,34,-54,54,0,150,'#b9704a','#a85e3a',{pt:qrySteel(74,150,'#b0643e',5,{ru:2}),s0:qrySteel(108,150,'#a85e3a',6,{ru:2,t:'HOT',z:5,tc:'#fff0c8',ty:52}),s1:qrySteel(108,150,'#a85e3a',7),nt:qrySteel(74,150,'#98522f',8)});K.layer();K.box(-10,20,54,56,54,92,'#3a2018','#3a2018').box(-7,17,56,56.6,57,89,'#ffb03a','#ffb03a').box(-3,13,56.6,57,61,82,'#fff0a8','#fff0a8');K.rod([-40,0,70],[-92,0,52],13,'#5c6066').rod([-88,0,53],[-104,0,48],19,'#44474c');K.cylAt(-6,-20,17,150,262,'#7a4a34','#8f5a40',14);K.cylAt(-6,-20,19,254,264,'#c23a2c','#efebe0',14)}
 else{whBox(K,-30,46,-50,50,0,132,'#cfc8b8',Y.cr,{pt:qrySteel(76,132,'#d0c9b8',5,{rib:7}),s0:qrySteel(100,132,'#c4bdac',6,{rib:7}),s1:qrySteel(100,132,'#c4bdac',7,{rib:7}),nt:qrySteel(76,132,'#b9b2a1',8,{rib:7})});K.layer();K.box(-8,22,50,51.4,0,62,'#5a6a72','#5a6a72').box(-4,18,51.4,52,30,54,'#8fb8c8','#8fb8c8');twCone(K,4,-10,14,132,30,160,14,['#a9adaf']);K.layer();qryRail(K,[[-28,48],[44,48],[44,-48]],132)}
 const M=K.done(w?264:178);return w?tpLit(M,K,[[5,58,72,'#ffb040',1.3]]):M}
// ---- belts over people's heads: a lattice bridge from (s −L/2, h0) up to (s L/2, h1) on trestles, a rubber belt with stones on it; text: length,h0,h1 ----
function qryHigh(v){const p=(v.o&&v.o.tx||'600,70,220').split(/[ ,]+/).map(Number),L=p[0]||600,h0=p[1]||70,h1=p[2]||220,K=pvpKit(v,0),n=Math.max(3,Math.round(L/44)),at=u=>h0+(h1-h0)*u,S=u=>-L/2+L*u,C='#6f8a9a',C2='#566e7c',w=17;
 // trestles: pairs of legs, never where the bridge is too low
 const m=Math.max(1,Math.round(L/210));for(let i=0;i<=m;i++){const u=(i+.5)/(m+1),s=S(u),h=at(u)-14;if(h<30)continue;for(const t of[-1,1]){K.box(s-7,s+7,t*30-6,t*30+6,0,4,'#a8a59f','#8a8780');K.rod([s,t*30,4],[s,t*13,h],4.4,C2)}for(let z=26;z<h-14;z+=40)K.rod([s,-30+z/h*17,z],[s,30-z/h*17,z],2.2,C2);for(let z=8;z+36<h;z+=36){const a=30-z/h*17,b=30-(z+36)/h*17;K.rod([s,-a,z],[s,b,z+36],1.8,C2)}}
 K.layer();for(let i=0;i<n;i++){const u=i/n,e=(i+1)/n;for(const t of[-w,w]){K.rod([S(u),t,at(u)-12],[S(e),t,at(e)-12],2.6,C).rod([S(u),t,at(u)+3],[S(e),t,at(e)+3],2.8,C).rod([S(u),t,at(u)-12],[S(e),t,at(e)+3],1.6,C2);K.rod([S(u),t,at(u)-12],[S(u),t,at(u)+3],1.6,C2)}}
 K.layer();const{W3}=K.Fr;for(let i=0;i<n*2;i++){const u=i/n/2,e=(i+1)/n/2;K.F.push({P:[W3(S(u),-w+2,at(u)+1),W3(S(e),-w+2,at(e)+1),W3(S(e),w-2,at(e)+1),W3(S(u),w-2,at(u)+1)],n:[0,0,1],col:i%2?'#34333a':'#2d2c33',nl:1})}K.layer();
 for(let i=0;i<L/7;i++){const u=(i+.5)/(L/7),r=k=>pvHash(i,k,Math.round(v.x)+8281),z=2+r(1)*3.4,t=(r(2)-.5)*20;K.box(S(u)-z,S(u)+z,t-z*.8,t+z*.8,at(u)+1.5,at(u)+2+z*1.3,['#ded7ca','#cbc3b5','#b9b1a3'][i%3],['#b9b1a3','#a39b8d','#918a7d'][i%3])}
 K.layer();for(const u of[0,1]){const s=S(u);K.rod([s,-w-2,at(u)-4],[s,w+2,at(u)-4],15,'#5c6066')}K.box(S(1)-6,S(1)+18,-w-3,w+3,at(1)-10,at(1)+22,'#e8b22a','#b98414');
 K.S.push({A:W3(S(0),0,at(0)-4),B:W3(S(1),0,at(1)-4),w:w*2});K.hide([[-L/2,-w],[L/2,-w],[L/2,w],[-L/2,w]].map(q=>W3(q[0],q[1],0)),Math.min(h0,h1)-14,Math.max(h0,h1)+4,[...[0,1].flatMap(u=>[-w,w].flatMap(t=>[W3(S(u),t,at(u)-14),W3(S(u),t,at(u)+4)]))]);const M=K.done(Math.max(h0,h1)+24);M.over=1;return M}
// a piece whose middle hangs over lower ground belongs to the level of its foot: M.lvAt=[x, y]
{const p0=lvlOfPiece.PP;lvlOfPiece.PP=m=>m.v3&&m.v3.lvAt||p0(m)}
// ---- the derrick that holds the nose: a mast on a stone foot, stayed by ropes, and a long boom out over the pit. Its tip is over QRYNOSE; the hook, the chain and the nose are drawn alive (s5-quarry-4.js) ----
const QRYDR={h:330,tip:300,foot:34};
function qryDerrick(v,top){const K=pvpKit({x:v.x,y:v.y,a:0},0),Y=QRYY.y,D='#b98414',tx=QRYNOSE[0]-v.x,ty=QRYNOSE[1]-v.y,H=QRYDR.h,lat=(A,B,w,n,c)=>{const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d),u=d.map(x=>x/l),h=Math.hypot(u[0],u[1])>.2?[-u[1],u[0],0]:[1,0,0],hl=Math.hypot(...h),a=h.map(x=>x/hl),b=[u[1]*a[2]-u[2]*a[1],u[2]*a[0]-u[0]*a[2],u[0]*a[1]-u[1]*a[0]],at=(t,i)=>{const k=w*(t<.12?.35+t*5.4:t>.88?.35+(1-t)*5.4:1),p=i&1?1:-1,q=i&2?1:-1;return[0,1,2].map(j=>A[j]+d[j]*t+a[j]*p*k+b[j]*q*k)};for(const i of[0,1,3,2])K.rod(at(0,i),at(1,i),2.8,c);for(let s=0;s<n;s++)for(const[i,j]of[[0,1],[1,3],[3,2],[2,0]])K.rod(at(s/n,s%2?i:j),at((s+1)/n,s%2?j:i),1.6,pcSh(c,.8))};
 if(!top){K.box(-32,32,-30,30,0,24,'#c9c4b8','#a8a59f').box(-26,26,-24,24,24,QRYDR.foot,'#5c6066','#44474c');K.layer();
 // the machine house with its drum of cable, its glass, its smoke pipe
 K.box(-24,24,-58,-24,8,58,Y,D).box(-20,20,-24.4,-23.6,26,50,'#33424c','#33424c');K.rod([14,-50,58],[14,-50,82],5,'#5c5a56');K.layer();K.cylAt(0,0,13,34,46,'#5c6066','#44474c',14);K.layer();lat([0,0,46],[0,0,96],9,2,Y);return K.done(96)}
 lat([0,0,90],[0,0,H],9,12,Y);K.layer();lat([0,8,44],[tx,ty,QRYDR.tip],8,18,Y);K.layer();for(const f of[-1,1]){K.rod([f*3,0,H],[tx*.98+f*3,ty*.98,QRYDR.tip+5],1.3,'#3a3a40');K.rod([f*3,0,H],[tx*.5+f*3,ty*.5+4,(QRYDR.tip+44)/2+4],1.1,'#3a3a40')}
 K.box(tx-9,tx+9,ty-7,ty+7,QRYDR.tip-8,QRYDR.tip+7,'#5c6066','#44474c');K.cylAt(0,0,7,H,H+7,'#c23a2c','#8a241a',10);
 const M=biOver(K.done(H+8),62,{});M.ovf=()=>1;M.lvAt=[v.x,v.y];return M}
// ================= the big dump truck: front to the east when it isn't turned; var under .5: an empty bed, else a load of stone; text: its number =================
const QRYTK={L:226,W:112};
function qryTruckKit(v,o){o=o||{};const K=pvpKit(v,0),C=o.c||QRYY.y,D=pcSh(C,.76),Dk=pcSh(C,.58),k='#2c2a2e',nr=String(o.nr||'07'),F=K.Fr,ld=o.load,sg=[-1,1];
 // wheels: two in front, four behind, as high as a chest
 for(const t of sg){whWheel(K,62,t*34,t*54,25,25,t,'#26242a','#d8b84a',18);whWheel(K,-52,t*30,t*56,27,27,t,'#26242a','#d8b84a',18);for(const[s,R]of[[62,25],[-52,27]])for(let i=0;i<18;i++){const a=i/18*6.28319;K.rod([s+Math.cos(a)*R,t*(s>0?35:31),R+Math.sin(a)*R],[s+Math.cos(a)*R,t*(s>0?53:55),R+Math.sin(a)*R],2.2,'#3a373e')}}
 K.layer();K.box(-88,90,-24,24,20,38,D,Dk).box(-70,-34,-30,30,18,34,k,k).box(44,80,-32,32,18,32,k,k);
 // nose: grille, lamps, bumper, ladder
 K.layer();const fr=qryTx('tkf|'+C+nr,88,44,(q,w,h)=>{spR(q,C,0,0,w,h);spR(q,pcSh(C,1.15),0,0,w,2);spR(q,k,22,8,44,26);for(let y=10;y<33;y+=4)spR(q,'#6a6e74',23,y,42,1.6);for(const x of[4,72]){spR(q,k,x,12,13,13);spR(q,'#fff6d0',x+1.5,13.5,10,10);spR(q,'#ffffff',x+3,15,4,4)}spPix(q,nr,44,36,k,1,'c');for(let x=0;x<w;x+=1)if(pvHash(x,3,8290)<.5)spR(q,'rgba(226,212,176,.55)',x,h-3-pvHash(x,4,8290)*5,1,8)});
 whBox(K,40,100,-44,44,32,62,pcSh(C,1.1),C,{s1:fr,pt:qrySteel(60,30,C,21,{ru:.4}),nt:qrySteel(60,30,C,22,{ru:.4})});K.box(100,106,-50,50,24,34,k,'#1f1d22');for(const t of[-40,34])for(let z=24;z<62;z+=8)K.box(100.5,103,t,t+8,z,z+2,'#d8dce0','#8a8f96');
 // the deck and its rail; the cab on the left
 K.layer();K.box(36,102,-52,52,62,66,pcSh(C,1.06),D);const wn=(w,h,n)=>qryTx('tkw|'+[w,h,n,C].join(),w,h,q=>{spR(q,C,0,0,w,h);spR(q,k,3,4,w-6,h*.58);spR(q,'#8ec4d6',5,6,w-10,h*.58-4);spR(q,'rgba(255,255,255,.55)',7,7,6,h*.3);if(n)spR(q,k,w/2-1,4,2,h*.58);spR(q,D,2,h-6,w-4,1);spR(q,'rgba(226,212,176,.5)',0,h-4,w,4)});
 whBox(K,50,88,-48,-8,66,100,pcSh(C,1.12),C,{s1:wn(40,34,1),s0:wn(40,34),pt:wn(38,34),nt:wn(38,34)});K.box(46,92,-52,-4,100,103,pcSh(C,1.1),D);K.layer();qryRail(K,[[52,2],[100,2],[100,50],[44,50]],66,'#d8dce0',14);K.box(52,72,14,40,66,80,'#5f646a','#44474c');K.rod([48,44,66],[48,44,104],5,'#6e6a64');K.box(84,90,-28,-22,103,109,'#ff9a2a','#e87414');
 // the bed: a scoop open to the sky, ribs outside, its roof over the cab
 K.layer();const pr=[[-112,96],[-116,70],[-62,50],[34,62],[40,104],[-60,104]],rib=qryTx('tkr|'+C+nr,156,54,(q,w,h)=>{spR(q,C,0,0,w,h);for(let x=6;x<w;x+=20){spR(q,pcSh(C,1.16),x,0,5,h);spR(q,Dk,x+5,0,2,h)}spR(q,pcSh(C,1.2),0,0,w,4);spR(q,Dk,0,4,w,1);spPix(q,nr,w/2,16,k,4,'c');for(let i=0;i<150;i++){const x=pvHash(i,1,8291)*w,y=h-pvHash(i,2,8291)*pvHash(i,3,8291)*h;spR(q,'rgba(222,206,168,.6)',Math.round(x),Math.round(y),2,1)}for(let i=0;i<14;i++){const x=pvHash(i,4,8291)*w,y=pvHash(i,5,8291)*30,l=6+pvHash(i,6,8291)*16;for(let z=0;z<l;z++)spR(q,'rgba(150,84,44,'+(.6*(1-z/l)).toFixed(2)+')',Math.round(x),Math.round(y+z),1,1)}});
 // floor, front wall
 K.F.push({P:[F.W3(-114,-48,72),F.W3(-114,48,72),F.W3(-62,48,56),F.W3(-62,-48,56)],n:F.V3(-.3,0,.95),col:'#8f8a80'},{P:[F.W3(-62,-48,56),F.W3(-62,48,56),F.W3(32,48,66),F.W3(32,-48,66)],n:F.V3(-.1,0,.99),col:'#a39e93'},{P:[F.W3(30,-48,64),F.W3(30,48,64),F.W3(38,48,104),F.W3(38,-48,104)],n:F.V3(-1,0,.1),col:pcSh(C,.8)},{P:[F.W3(34,48,62),F.W3(34,-48,62),F.W3(40,-48,104),F.W3(40,48,104)],n:F.V3(1,0,-.1),col:pcSh(C,.86)});
 if(ld){K.layer();for(let i=0;i<30;i++){const r=q=>pvHash(i,q,8292+(o.sd||0)),R=9+r(1)*9,s=-92+r(2)*112,t=(r(3)-.5)*(92-R*2);spLump(K,s,t,R,R*1.3+20*(1-Math.abs(s+36)/70)*(1-Math.abs(t)/50)+(s<-60?22:14),i*3.1,['#d9d2c5','#c7bfb1','#e6e0d5','#b5ad9f'][i%4],[[0,1],[.55,.95],[.85,.7],[1,.35]]);const f=K.F;for(let j=f.length-1;j>=0&&!f[j]._q;j--){f[j]._q=1;f[j].P=f[j].P.map(p=>[p[0],p[1],p[2]+54])}}}
 K.layer();for(const t of sg){const a=t<0?-52:47,b=a+5,poly=[[-112,98],[-117,70],[-62,48],[36,61],[42,106],[-60,106]];twExtr(K,poly,a,b,C,C,'t')}
 for(const t of sg)for(let i=0;i<7;i++){const s=-98+i*21;K.box(s,s+5,t<0?-55.4:52,t<0?-52:55.4,i<2?72-i*8:52+i*1.4,104,pcSh(C,1.1),D)}
 for(const t of sg)K.box(-112,44,t<0?-56:50,t<0?-50:56,103,108,pcSh(C,1.18),D);
 // (its number on the ribs)
 for(const t of sg){const T=qryTx('tkn|'+nr+C,46,24,q=>{spR(q,C,0,0,46,24);spPix(q,nr,23,2,k,4,'c')}),z=t<0?-56:56;K.F.push({P:[F.W3(-24,z,96),F.W3(22,z,96),F.W3(22,z,72),F.W3(-24,z,72)].reverse(),n:F.V3(0,t,0),tex:T,O:t>0?F.W3(-24,z,96):F.W3(22,z,96),Ua:pvvMul(F.V3(t,0,0),1),Va:[0,0,-1]})}
 K.layer();K.box(38,104,-54,54,104,109,pcSh(C,1.12),D);for(const t of[-30,0,30])K.box(40,102,t-2,t+2,109,111,C,D);K.box(100,105,-54,54,100,112,pcSh(C,1.2),D);return K}
function qryTruck(v){const M=qryTruckKit(v,{nr:v.o&&v.o.tx||'07',load:qryV(v)>=.5,c:v.o&&v.o.c||QRYY.y}).done(112);return M}

// ================= the pieces =================
qryReg('qryrock','Granite that never breaks (words: its number in QRYROCK)',qryRock,v=>{const[,,w,d]=qryRockSize(v);return[-w/2-3,-d/2,w/2+3,d/2+8]},{w:170,h:190,txt:2,dt:'0'});
qryReg('qryhill','The hill of gravel in the middle of the pit',qryHill,[-QRYHILL[2]/2+8,-QRYHILL[3]/2+6,QRYHILL[2]/2-8,QRYHILL[3]/2-6],{w:330,h:300});
qryReg('qryheap','Heap (var: grey chips, sand, white dust; words: how wide)',qryHeap,v=>{const w=parseInt(v.o.tx||'',10)||120;return[-w*.47,-w*.385,w*.47,w*.38]},{w:130,h:120,txt:3,dt:'120'});
qryReg('qrycube','Block of sawn granite on battens (your words on it)',qryCube,[-38,-26,38,26],{w:90,h:90,txt:8,dt:''});
qryReg('qrycrush','Stone crusher (its mouth in the ground to the south)',qryCrusher,[[-122,-124,122,-4],[-74,-4,-58,60],[58,-4,74,60]],{w:260,h:300});
qryReg('qrysilo','Silo on four legs (your words round it)',qrySilo,[-46,-46,46,46],{w:120,h:330,txt:7,dt:'SAND'});
qryReg('qrymixt','Mixing tower: its upper part (over people; put it where its legs are)',v=>qryTower(v,1),null,{w:180,h:340});
qryReg('qrymix','Mixing tower: its legs (one walks under it)',v=>qryTower(v),[[-80,-62,-60,-42],[60,-62,80,-42],[-80,30,-60,50],[60,30,80,50]],{w:180,h:340});
qryReg('qrykiln','Rotary kiln: its three piers (the drum turns above them)',qryKiln,[-1,0,1].map(i=>[i*QRYKL.L*.36-26,-34,i*QRYKL.L*.36+26,34]),{w:620,h:150});
qryReg('qrydrum','Rotary kiln: its drum (over people; put it where its piers are)',qryDrum,null,{w:640,h:200});
qryReg('qrykend','End of the kiln (var under .5: the burner, else the gear)',qryKilnEnd,v=>qryV(v)<.5?[-40,-54,34,54]:[-30,-50,46,50],{w:110,h:260});
qryReg('qryhigh','Belt high over the ground (words: length, height at its west end, at its east end)',qryHigh,v=>{const p=(v.o.tx||'600,70,220').split(/[ ,]+/).map(Number),L=p[0]||600,m=Math.max(1,Math.round(L/210)),B=[];for(let i=0;i<=m;i++){const u=(i+.5)/(m+1),s=-L/2+L*u;if((p[1]||70)+((p[2]||220)-(p[1]||70))*u-14<30)continue;B.push([s-7,-36,s+7,-24],[s-7,24,s+7,36])}return B},{w:600,h:240,txt:14,dt:'600,70,220'});
qryReg('qryderr','Derrick: its foot and machine house (its boom is a piece of its own)',v=>qryDerrick(v),[-32,-58,32,30],{w:80,h:420});
qryReg('qryderrt','Derrick: mast and long boom, over people (put it where its foot is; the tip hangs over the place where the nose falls)',v=>qryDerrick(v,1),null,{w:80,h:420});
qryReg('qrydump','Dump truck, as high as a house (var .5 and up: loaded; its number)',qryTruck,[-112,-52,106,52],{w:230,h:180,txt:3,dt:'07',pc:[['#e8b22a','Yellow'],['#d8742a','Orange'],['#c9ccc8','White']]});
