//# world/kit-desert.js — The desert: five kinds of ground (desert sand, red desert, hardpan, dry lake bed, track ballast) and its plants and rocks as 3D pieces: saguaro, prickly pear, barrel cactus, yucca, Joshua tree, sagebrush, tumbleweed, sandstone boulders (Dec 23, 2026, for Section 4: the Old West, the Military Base, the desert city)
//# Its functions and constants start with dsr / DSR.
// ---------- ground ----------
// soft noise over the whole map (0 to 1), c px from one hill to the next
function dsrN(x,y,c,k){const i=Math.floor(x/c),j=Math.floor(y/c),u=x/c-i,v=y/c-j,s=u*u*(3-2*u),t=v*v*(3-2*v),a=cmH(i,j,k),b=cmH(i+1,j,k),d=cmH(i,j+1,k),e=cmH(i+1,j+1,k);return(a+(b-a)*s)*(1-t)+(d+(e-d)*s)*t}
// one tile of it: cells of 8 px, each in one of the tones by that noise, so that the ground drifts from one to the next instead of repeating tile by tile
function dsrCells(g,x,y,T,c,k){for(let j=0;j<32;j+=8)for(let i=0;i<32;i+=8){const n=dsrN(x+i,y+j,c,k)*.70+dsrN(x+i,y+j,c*.27,k+1)*.24+cmH(x+i,y+j,k+2)*.06;g.fillStyle=T[Math.max(0,Math.min(T.length-1,Math.floor((n-.16)/.68*T.length)))];g.fillRect(x+i,y+j,8,8)}}
// a pebble with its shade
function dsrPeb(g,x,y,tx,ty,n,C,k){for(let i=0;i<n;i++){const u=x+1+Math.floor(cmH(tx,ty,k+i*3.7)*27),v=y+1+Math.floor(cmH(ty+5,tx,k+i*5.3)*27),w=2+Math.floor(cmH(tx+i,ty,k+9)*2.4);g.fillStyle='rgba(60,40,24,.28)';g.fillRect(u,v+1,w+1,2);g.fillStyle=C[i%C.length];g.fillRect(u,v,w,2)}}
function dsrTuft(g,x,y,tx,ty,p,C,k){if(cmH(tx,ty,k)>p)return;const u=x+4+Math.floor(cmH(tx,ty,k+1)*20),v=y+8+Math.floor(cmH(tx,ty,k+2)*18);g.fillStyle=C;for(const[a,h]of[[0,4],[2,6],[4,5],[6,3]])g.fillRect(u+a,v-h,1,h)}
for(const t of[
{id:'desert',n:'Desert sand',cat:'ground',mc:'#caa875',f(g,x,y,tx,ty){dsrCells(g,x,y,['#bb9862','#c3a06b','#caa875','#d1b080','#d8b98b'],230,301);cmSpeck(g,x,y,tx,ty,3,['#ab8a59','#e2c89d','#b8965f'],2,1,305);if(cmH(tx,ty,309)<.34)dsrPeb(g,x,y,tx,ty,1+Math.floor(cmH(tx,ty,310)*3),['#a5835a','#b9a07a','#8f7450'],311);dsrTuft(g,x,y,tx,ty,.05,'#8d8650',316)}},
{id:'desert_red',n:'Red desert',cat:'ground',mc:'#b9754f',f(g,x,y,tx,ty){dsrCells(g,x,y,['#a4633f','#af6c47','#b9754f','#c28058','#cb8c64'],230,321);cmSpeck(g,x,y,tx,ty,3,['#955638','#d79c74','#a05f3e'],2,1,325);if(cmH(tx,ty,329)<.36)dsrPeb(g,x,y,tx,ty,1+Math.floor(cmH(tx,ty,330)*3),['#8a4c32','#c98f6c','#7a4530'],331);dsrTuft(g,x,y,tx,ty,.05,'#87793f',336)}},
{id:'desert_hard',n:'Desert hardpan',cat:'ground',mc:'#bfae90',f(g,x,y,tx,ty){dsrCells(g,x,y,['#af9d7f','#b7a588','#bfae90','#c7b79a','#cebfa4'],260,341);dsrPeb(g,x,y,tx,ty,2+Math.floor(cmH(tx,ty,350)*4),['#9c8a6e','#d6c8ad','#8b7a60','#a89678'],351);dsrTuft(g,x,y,tx,ty,.035,'#8a8558',356)}},
// the dry lake: pale mud cracked into plates; a crack runs from the middle of a tile to the place on its edge where the next tile's crack meets it
{id:'playa',n:'Dry lake bed (cracked)',cat:'ground',mc:'#ddd2b6',f(g,x,y,tx,ty){dsrCells(g,x,y,['#d0c4a4','#d7cbad','#ddd2b6','#e3d9bf','#e9e0c9'],300,361);const cx=x+8+cmH(tx,ty,365)*16,cy=y+8+cmH(tx,ty,366)*16,E=[[x,y+4+cmH(tx-1,ty,367)*24,cmH(tx-1,ty,368)],[x+32,y+4+cmH(tx,ty,367)*24,cmH(tx,ty,368)],[x+4+cmH(tx,ty-1,369)*24,y,cmH(tx,ty-1,370)],[x+4+cmH(tx,ty,369)*24,y+32,cmH(tx,ty,370)]];g.lineWidth=1;
 for(const[a,b,p]of E){if(p<.22)continue;g.strokeStyle=p<.6?'rgba(150,132,98,.42)':'rgba(136,118,86,.60)';g.beginPath();g.moveTo(cx,cy);g.lineTo((cx+a)/2+(p-.6)*7,(cy+b)/2-(p-.6)*7);g.lineTo(a,b);g.stroke()}}},
{id:'ballast',n:'Track ballast (crushed stone)',cat:'ground',mc:'#7b766d',f(g,x,y,tx,ty){dsrCells(g,x,y,['#625e57','#68645c','#6d6961'],200,371);const C=['#7a756c','#8a857b','#98938a','#6f6a62','#a6a197','#827c70'];for(let j=0;j<8;j++)for(let i=0;i<8;i++){const h=cmH(tx*8+i,ty*8+j,375);if(h<.16)continue;g.fillStyle=C[Math.floor(h*37)%6];g.fillRect(x+i*4+(j%2),y+j*4,h<.5?3:2,h<.7?3:2)}}},
])cmAddTer(t);

// ---------- plants and rocks ----------
const dsrH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+2203),dsrV=v=>{const o=v.o||{},r=o.vr??o.var;return r!=null&&r!==''&&!isNaN(+r)?+r:dsrH(v,1)};
// a second kit in another place or turned another way, put into K (its current layer)
function dsrIn(K,v,s,t,a,fn){const p=K.Fr.W3(s,t,0),k=pvpKit({x:p[0],y:p[1],a:v.a+a},0);fn(k);for(const q of['F','S','BX','RX','HX'])K[q].push(...k[q]);return K}
// the light on a ribbed body: n ribs round it
const dsrRib=n=>m=>Math.cos(m*n+.9)>0?1.16:.86;   // (n ribs on a body of 2n sides)
const DSRG=['#74a55c','#82a862','#6a9a66'];
// a saguaro (var under .3: a young one; then with two arms; over .72: a big one with three and flowers on its crown)
function dsrSaguaro(v){const r=dsrV(v),C=DSRG[Math.floor(dsrH(v,2)*3)],K=pvpKit(v,0),old=r>.72,yg=r<.3,H=yg?58+r*110:old?134+(r-.72)*90:104+r*26,w=yg?6.2:old?9.6:8.2,o={c:dsrRib(9)};
 const body=(s,t,h0,h1,w,n)=>mnLoft(K,[[h0,w*.84,w*.84,s,t],[h0+(h1-h0)*.14,w*.95,w*.95,s,t],[h0+(h1-h0)*.5,w*1.04,w*1.04,s,t],[h1-w*1.5,w*.98,w*.98,s,t],[h1-w*.62,w*.76,w*.76,s,t],[h1-w*.16,w*.40,w*.40,s,t],[h1,w*.1,w*.1,s,t]],n,C,o),
  arm=(sd,h,up,k,t)=>{const a=w*.60*k,s0=w*.72,X=s0+a*2.5;mnLoft(K,[[h-a*.7,a*.5,a*.7,sd*s0,t*.4],[h-a*.5,a*.98,a*.9,sd*(s0+a*.8),t*.6],[h+a*.3,a*1.12,a,sd*(s0+a*1.7),t*.9],[h+a*1.5,a*1.02,a,sd*X,t],[h+up*.55,a,a,sd*X,t],[h+up-a*1.3,a*.96,a*.96,sd*X,t],[h+up-a*.5,a*.7,a*.7,sd*X,t],[h+up,a*.1,a*.1,sd*X,t]],14,C,{c:dsrRib(7)})};
 const back=dsrH(v,3)<.5?1:-1;if(!yg){arm(-back,H*.36+dsrH(v,4)*9,H*.36,1,-1);arm(back,H*.47+dsrH(v,5)*8,H*.30,.94,1)}if(old)arm(-back,H*.62,H*.22,.72,2);
 K.layer();body(0,0,0,H,w,18);if(old||r>.6)for(let i=0;i<5;i++){const a=i*1.257+r*9,q=w*.52;K.box(Math.cos(a)*q-1.3,Math.cos(a)*q+1.3,Math.sin(a)*q-1.3,Math.sin(a)*q+1.3,H-w*.42,H-w*.42+2.6,'#f6efe0','#e2c86a')}
 K.layer();for(let i=0;i<3;i++){const a=i*2.1+r*5;spLump(K,Math.cos(a)*w*1.25,Math.sin(a)*w*1.1,2.6,2.2,r*7+i,'#a5835a',[[0,1],[1,.5]])}return K.done(H)}
// a prickly pear: flat pads growing out of each other, red fruit on their rims
function dsrPear(v){const r=dsrV(v),C=['#82ac60','#8cb268','#78a262'][Math.floor(dsrH(v,2)*3)],K=pvpKit(v,0),pad=(s,t,h,q,a,k)=>dsrIn(K,v,s,t,a,k2=>{mnLoft(k2,[[h,q*.24,1.7],[h+q*.42,q*.78,2.7],[h+q*1.02,q,3],[h+q*1.62,q*.80,2.6],[h+q*1.98,q*.42,1.9],[h+q*2.1,q*.1,.8]],12,pcSh(C,k||1),{});if(q>5)for(let i=0;i<3;i++){const u=(i-1)*q*.52,z=h+q*(1.98-Math.abs(i-1)*.30);k2.box(u-1.1,u+1.1,-1.1,1.1,z,z+3,'#d8485a','#a82c40')}
   for(let i=0;i<5;i++){const u=((i*37)%10/10-.45)*q*1.3,z=h+q*(.5+(i*29%10)/9);for(const f of[-1,1])k2.F.push({P:[k2.Fr.W3(u-.5,f*3.1,z),k2.Fr.W3(u+.5,f*3.1,z),k2.Fr.W3(u+.5,f*3.1,z+1),k2.Fr.W3(u-.5,f*3.1,z+1)],n:k2.Fr.V3(0,f,0),nl:1,col:'#e9e2b8'})}});
 pad(-9,-4,0,8.5,.5,.9);pad(10,-3,0,8,-.6,.92);K.layer();pad(0,1,0,9.4,.1);pad(-5,2,16,6.6,-.5,1.05);pad(6,0,17,6.2,.6,1.06);if(r>.4)pad(-12,-3,15,5.8,.9,1.02);if(r>.7)pad(1,1,28,5,.2,1.1);return K.done(38)}
// barrel cacti: one, or a family of three
function dsrBarrel(v){const r=dsrV(v),K=pvpKit(v,0),one=(s,t,w,h)=>{mnLoft(K,[[0,w*.72,w*.72,s,t],[h*.28,w,w,s,t],[h*.62,w*.98,w*.98,s,t],[h*.88,w*.66,w*.66,s,t],[h,w*.28,w*.28,s,t]],20,'#86a85a',{c:dsrRib(10),cap:'#d8b84a'});for(let i=0;i<4;i++){const a=i*1.57+.4;K.box(s+Math.cos(a)*w*.3-1,s+Math.cos(a)*w*.3+1,t+Math.sin(a)*w*.3-1,t+Math.sin(a)*w*.3+1,h-1,h+2,'#f0c83a','#c8962a')}};
 if(r>.5){one(-8,-5,6.4,12);one(7,-4,5.4,10);K.layer()}one(0,2,8.6,17);return K.done(19)}
// a thin leaf from a to b, w wide at its middle
function dsrLeaf(K,a,m,b,w,col){const{W3}=K.Fr,d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d)||1,nx=-d[1]/l*w/2,ny=d[0]/l*w/2,P=[W3(...a),W3(m[0]+nx,m[1]+ny,m[2]),W3(...b),W3(m[0]-nx,m[1]-ny,m[2])];K.F.push({P,n:[0,0,1],nl:1,col});K.S.push({A:W3(...a),B:W3(...b),w:w*.7})}
// a yucca: a round of stiff leaves (var over .55: with its tall stalk of white bells)
function dsrYucca(v){const r=dsrV(v),K=pvpKit(v,0),G=['#5e7a4e','#6f8c58','#7f9b64','#8fa872'],n=26;for(let i=0;i<n;i++){const a=i*2.399+r*6,k=i/n,L=11+9*(1-k),h=8+k*19;dsrLeaf(K,[Math.cos(a)*1.4,Math.sin(a)*1.2,2],[Math.cos(a)*L*.55,Math.sin(a)*L*.5,h*.72],[Math.cos(a)*L,Math.sin(a)*L*.9,h],3,G[(i*7+(k*3|0))%4]);if(i==12)K.layer()}
 K.hide([[-11,-9],[11,-9],[11,9],[-11,9]].map(p=>K.Fr.W3(p[0],p[1],0)),0,20);if(r>.55){K.layer();const H=62+r*22;K.rod([0,0,8],[1,0,H],1.8,'#9aa05e');K.layer();for(let i=0;i<13;i++){const a=i*2.4,z=H-28+i*2.3,q=5.2*(1-i/16);K.box(1+Math.cos(a)*q-1.6,1+Math.cos(a)*q+1.6,Math.sin(a)*q-1.6,Math.sin(a)*q+1.6,z,z+3.6,'#f7f2e2','#d8d0b4')}return K.done(H)}return K.done(27)}
// a Joshua tree: a shaggy trunk that forks, a ball of blades at every end
function dsrJoshua(v){const r=dsrV(v),K=pvpKit(v,0),R=i=>dsrH(v,i+20),B=['#6e573f','#5c4834','#7c654a'],G=['#5f7446','#6f8550','#80965c','#4f643c'],T=[];let id=0;
 const tuft=(p,d,q)=>{for(let i=0;i<20;i++){const a=i*2.399+R(i),e=.25+(i%5)*.34,x=Math.cos(a)*e+d[0]*.5,y=Math.sin(a)*e*.9+d[1]*.5,z=1.25-e*.72,l=Math.hypot(x,y,z),L=q*(.86+R(i+3)*.3),b=[p[0]+x/l*L,p[1]+y/l*L,p[2]+z/l*L];dsrLeaf(K,p,[(p[0]+b[0])/2,(p[1]+b[1])/2,(p[2]+b[2])/2],b,2.6,G[(i+(z>.9?1:0))%4])}},
  br=(p,d,L,w,k)=>{const j=++id,q=[p[0]+d[0]*L,p[1]+d[1]*L,p[2]+d[2]*L];K.rod(p,q,w,B[k%3],w*.86);K.rod([q[0]-d[0]*1.5,q[1]-d[1]*1.5,q[2]-d[2]*1.5],[q[0]-d[0]*5,q[1]-d[1]*5,q[2]-d[2]*5],w*1.16,B[(k+1)%3]);
   if(k>=2||k==1&&R(j)<.35){T.push([q,d]);return}const nb=k==0?3:2,a0=R(j+7)*6.283;for(let i=0;i<nb;i++){const a=a0+i/nb*6.283+(R(j*3+i)-.5)*.6,e=k==0?.95:.8,x=d[0]*.4+Math.cos(a)*e,y=d[1]*.4+Math.sin(a)*e*.8,z=.72+R(j*5+i)*.5,l=Math.hypot(x,y,z);br(q,[x/l,y/l,z/l],L*(k==0?.56:.66),w*.74,k+1)}};
 for(let i=0;i<5;i++){const a=i*1.257;K.rod([0,0,5],[Math.cos(a)*9,Math.sin(a)*8,0],4,B[1])}br([0,0,0],[(R(1)-.5)*.16,(R(2)-.5)*.1,1],46+r*18,9.5,0);K.layer();T.sort((a,b)=>a[0][1]-b[0][1]);for(const[q,d]of T)tuft(q,d,13);let z=0;for(const f of K.F)for(const p of f.P)z=Math.max(z,p[2]);return K.done(z)}
// sagebrush: a low, round, grey-green bush (nobody trips over it)
function dsrSage(v){const r=dsrV(v),K=pvpKit(v,0),G=r<.72?['#5d6a4c','#73805e','#8a9672','#a3ad88','#b2ba98']:['#6e6038','#86764a','#9d8c5a','#b3a26c','#c0b07c'],k=.8+(r*7%1)*.4,sd=r*11;for(let i=0;i<5;i++){const a=i*1.3+sd;K.rod([Math.cos(a)*2,Math.sin(a)*2,0],[Math.cos(a)*7*k,Math.sin(a)*6*k,8*k],1.3,'#6a563e')}
 K.layer();const lump=(s,t,R_,H,h0,sd2)=>dsrIn(K,v,s,t,0,k2=>{spLump(k2,0,0,R_,H,sd2,(i,j)=>G[Math.min(4,i+((j*5+(sd2|0))%3==0?1:0))],[[.16,.7],[.42,1.04],[.74,.86],[1,.42]])});lump(-7*k,-2,7.5*k,11*k,0,sd+1);lump(7.5*k,-1,7*k,10*k,0,sd+4);K.layer();lump(0,3*k,9*k,14*k,0,sd+7);
 for(let i=0;i<14;i++){const a=i*2.399+sd,q=9*k*Math.sqrt(i/14),z=13*k-q*.45;dsrLeaf(K,[Math.cos(a)*q,3+Math.sin(a)*q*.9,z-2],[Math.cos(a)*(q+1),3+Math.sin(a)*(q+1),z],[Math.cos(a)*(q+2.4),3+Math.sin(a)*(q+2.4),z+3.4],1.6,G[2+i%3])}return K.done(16*k)}
// a tumbleweed that has come to rest: a ball of dry twigs, see-through
function dsrTumble(v){const r=dsrV(v),K=pvpKit(v,0),q=9+r*4,C=['#a8834a','#8f6d3c','#bf9a5e','#775a32'];for(let i=0;i<9;i++){const a=i*.698+r*6,tl=(i%3-1)*.75,P=[];for(let j=0;j<=10;j++){const b=j/10*6.283*.86+i,x=Math.cos(b)*q,z=Math.sin(b)*q,y=z*Math.sin(tl)+((i*31%7)-3)*.8,h=z*Math.cos(tl);P.push([x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),q+h])}for(let j=0;j<10;j++)K.F.push(...pvvRod(K.Fr.W3(...P[j]),K.Fr.W3(...P[j+1]),1.1,C[(i+j)%4]).slice(0,4))}
 K.S.push({P:Array.from({length:12},(_,i)=>K.Fr.W3(Math.cos(i*.5236)*q*.9,Math.sin(i*.5236)*q*.9,q)),lo:0});return K.done(q*2)}
// sandstone lies in layers: n slabs on each other, each a little smaller, broken off along the same corners, a dark joint between them (s, t its middle, R its half width, H its height, sd its
// seed, C the layers' colours; o.m corners, o.k how much smaller the top is, o.f how deep against its width). Also for ledges, cliffs and mesas
function dsrStrata(K,s,t,R,H,sd,C,n,o){o=o||{};const m=o.m||11,{W3,V3}=K.Fr,J=i=>SGH(sd*3.1+i*1.73,sd*5.3-i*2.31),B=Array.from({length:m},(_,i)=>.80+J(i)*.36),q=Math.floor(J(99)*C.length);let h=0;
 for(let l=0;l<n;l++){const dh=l==n-1?H-h:H/n*(.72+J(l+40)*.56),k=1-l/n*(o.k||.42)-(l&&l==n-1?.07:0),cs=s+(J(l+50)-.5)*R*.18,ct=t+(J(l+60)-.5)*R*.12,c=C[(l+q)%C.length],P=B.map((b,i)=>{const a=i/m*6.28319+sd+(J(i+70)-.5)*.34,r=R*k*b*(1+(J(i*3+l*7+80)-.5)*.15);return[cs+Math.cos(a)*r,ct+Math.sin(a)*r*(o.f||.8)]}),sc=(P,f)=>P.map(p=>[cs+(p[0]-cs)*f,ct+(p[1]-ct)*f]),T=sc(P,.93),h1=h+dh,all=[];
  if(l)K.F.push({P:sc(P,1.07).map(p=>W3(...p,h+.1)),n:[0,0,1],nl:1,col:pcSh(C[(l-1+q)%C.length],.66)});
  for(let i=0;i<m;i++){const g=(i+1)%m,a=P[i],b=P[g],ex=b[0]-a[0],ey=b[1]-a[1],L=Math.hypot(ex,ey)||1,N=V3(ey/L*.96,-ex/L*.96,.28),lt=.58+.62*Math.max(0,N[0]*MNLD[0]+N[1]*MNLD[1]+N[2]*MNLD[2]),z=h+dh*.62,mid=[0,1].map(d=>(a[d]*.38+T[i][d]*.62)),mid2=[0,1].map(d=>(b[d]*.38+T[g][d]*.62)),w=.95+J(i+l*11+120)*.13;
   K.F.push({P:[W3(...a,h),W3(...b,h),W3(...mid2,z),W3(...mid,z)],n:N,nl:1,col:pcSh(c,lt*w*.93)},{P:[W3(...mid,z),W3(...mid2,z),W3(...T[g],h1),W3(...T[i],h1)],n:N,nl:1,col:pcSh(c,lt*w*1.05)});all.push(W3(...a,h),W3(...T[i],h1))}
  K.F.push({P:T.map(p=>W3(...p,h1)),n:[0,0,1],nl:1,col:pcSh(c,1.17)},{P:sc(T,.72).map(p=>W3(p[0]-R*.03,p[1]-R*.03,h1)),n:[0,0,1],nl:1,col:pcSh(c,1.24)});K.S.push({P:P.map(p=>W3(...p,h1)),lo:h});K.hide(P.map(p=>W3(...p,0)),h,h1,all);K.layer();h=h1}return h}
const DSRR=[['#a86c4a','#b97b56','#c98d67','#b3734f'],['#b89a6e','#c8ab7f','#d5bb92','#c0a176']];
// a sandstone boulder (var under .34: a small one, under .7: a middle one a person can duck behind, then a big one with two more against it; red or tan)
function dsrBoulder(v){const o=v.o||{},r=dsrV(v),K=pvpKit(v,0),C=DSRR[o.c=='#a8714f'||!o.c&&dsrH(v,5)<.3?0:1],sd=1+r*17,k=r<.34?.42+r*.5:r<.7?.84+(r-.34)*.4:1.1+(r-.7)*.5;
 if(r>=.7)dsrStrata(K,-30*k,-5*k,17*k,19*k,sd+3,C,2);dsrStrata(K,0,0,26*k,(r<.34?26:38)*k,sd,C,r<.34?2:r<.7?3:4);if(r>=.7)dsrStrata(K,25*k,12*k,12*k,11*k,sd+6,C,2);if(r>.3)for(let i=0;i<3;i++){const a=i*2.2+sd;dsrStrata(K,Math.cos(a)*32*k,14*k+Math.abs(Math.sin(a))*9*k,(3+i)*k,(2.4+i)*k,sd+9+i,C,1,{m:7})}return K.done(40*k)}
const DSRC=[['#c4a477','Tan'],['#a8714f','Red']];
spReg('saguaro',{n:'Saguaro cactus (young, with arms, old)',cat:'nature',m:dsrSaguaro,d:8,w:74,h:140,c:[16,12]});
spReg('pricklypear',{n:'Prickly pear cactus',cat:'nature',m:dsrPear,d:7,w:50,h:48,c:[36,14]});
spReg('barrelcac',{n:'Barrel cactus (one, or three)',cat:'nature',m:dsrBarrel,d:9,w:36,h:34,c:[20,14]});
spReg('yucca',{n:'Yucca (some in flower)',cat:'nature',m:dsrYucca,d:5,w:46,h:80});
spReg('joshua',{n:'Joshua tree',cat:'nature',m:dsrJoshua,d:6,w:120,h:160,c:[14,12]});
spReg('sage',{sh:'in',n:'Sagebrush (grey-green, or dry)',cat:'nature',m:dsrSage,d:7,w:40,h:30});
spReg('tumbleweed',{sh:'in',n:'Tumbleweed',cat:'nature',m:dsrTumble,d:10,w:30,h:30});
spReg('sandrock',{n:'Sandstone boulder (small, middle, big)',cat:'nature',m:dsrBoulder,d:24,w:110,h:90,c:[56,34],pc:DSRC});
