//# world/s1-farm-2.js — Corn taller than a man (Jones Farm, map 22; any 2.5D map whose file has the paths jnfcorn / jnfmown): the fields, who gets through them, how they look, sway, shake and are cut (Dec 23, 2026)
//# The owner: "make it so that the crops are really tall … there's some areas you can go through, but they're really hard to see in … openings that the players are gonna want to stay to, but zombies can go through the corn areas."
// ---------- what is in the map file ----------
// Closed paths `jnfcorn` are fields (option k: deep, thin, shut), paths `jnfmown` (a line with a width) and closed paths `jnfclear` are what was mown out of them. They are laid over each other in the
// map's own order, the later one wins. Three kinds of corn:
//   deep  green, dense: only the dead get through it. Players are held at its edge, shots thin out in it, zombies push through and come out anywhere, the stalks shaking over them.
//   thin  dry and yellow, sown wide: anybody can walk into it, slowly; inside you see only a few steps (jnfVeil), the dead lose you a little, and a trail of bent stalks stays behind you.
//   shut  as deep, but nobody gets in: the edge of the map, fields behind fences.
// JNFC: the numbers. c: size of a cell (px) of the field as the rules know it; r: from row to row, u: from plant pair to plant pair in a row, H: how tall, each for deep, thin, shut; the rest where it is used
const JNFC={c:8,r:[0,32,36,32],u:[0,28,33,28],H:[0,118,98,118],
 // players at the edge of deep corn: how near their feet come (side, up and down); how fast it pushes somebody out who landed in it (px/s)
 rx:9,ry:5,out:230,
 // walking speed in it (×): players in thin corn, the dead in any, mini-bosses
 vp:.72,vz:.82,vb:.92,
 // shots: every shot gets between b0 and b1 px into the corn (deep; × bt in thin); a rocket this far
 b0:70,b1:260,bt:2.2,brk:120,
 // nobody aims through more than this much corn (px); how far somebody hides in it (px): further off, the dead walk a little beside the way to you (radians)
 los:64,lose:150,err:.55,
 // the wind: px at the top; shaking where somebody pushes through: px, how fast it dies down (s), how long stalks stay bent in thin corn (s)
 wind:5,shake:10,sd:.5,bend:15,bd:7,
 // how far (px) before the edge one sees the eyes of somebody who is about to step out
 eye:110,
 // the view from inside: how far you see clearly, where it is closed, how dark
 v0:86,v1:230,vd:.86,
 // the corn over yourself (0: not drawn … 1)
 me:.34};
const JNFK={deep:1,thin:2,shut:3};
const jnfT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000;
const jnfSay=(w,e)=>{if(jnfErr.length<20)jnfErr.push(w+': '+(e&&e.message||e))};
const jnfN=(a,b=0,k=0)=>pvHash(Math.round(a*7.3),Math.round(b*5.1),k+9201);
const jnfCorn=()=>typeof HS!='undefined'&&HS?HS.JC||null:null;

// ================= the field as the rules know it =================
// C: one byte a cell of JNFC.c px: 0 open ground, 1 deep, 2 thin, 3 shut; 9: cut down in this run
function jnfField(d){const L=(d.paths||[]).filter(p=>p.p=='jnfcorn'||p.p=='jnfmown'||p.p=='jnfclear');if(!L.some(p=>p.p=='jnfcorn'))return null;
 const c=JNFC.c,gw=Math.ceil(d.w*d.tile/c),gh=Math.ceil(d.h*d.tile/c),C=new Uint8Array(gw*gh),U=new Uint8Array(gw*gh),T=new Uint8Array(gw*gh);
 for(const e of cmDrawList(d).map(q=>q.o||q).filter(o=>o&&L.includes(o)))jnfLay({C,U,T,gw,gh},e);
 return{C,U,T,gw,gh,cut:0}}
// (U: was corn before anything was mown out of it; T: what a lane or a clearing left there, JNFLG)
const JNFLG={stub:1,grass:2,flat:3,none:0};
function jnfLay({C,U,T,gw,gh},o){const c=JNFC.c,P=cmPathSm(o);if(P.length<2)return;const tg=o.p=='jnfcorn'?0:JNFLG[po(o,'s','stub')]||0;if(o.p=='jnfmown'){const R=(+o.w||120)/2;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],x0=Math.max(0,Math.floor((Math.min(a[0],b[0])-R)/c)),x1=Math.min(gw-1,Math.floor((Math.max(a[0],b[0])+R)/c)),y0=Math.max(0,Math.floor((Math.min(a[1],b[1])-R)/c)),y1=Math.min(gh-1,Math.floor((Math.max(a[1],b[1])+R)/c));
   for(let j=y0;j<=y1;j++)for(let k=x0;k<=x1;k++)if(U[j*gw+k]&&svSegD(k*c+c/2,j*c+c/2,a[0],a[1],b[0],b[1])<R){C[j*gw+k]=0;T[j*gw+k]=tg}}return}
 const v=o.p=='jnfclear'?0:JNFK[po(o,'k','deep')]||1,B=cmPolyBB(P),j0=Math.max(0,Math.floor(B.y0/c)),j1=Math.min(gh-1,Math.floor(B.y1/c));
 for(let j=j0;j<=j1;j++){const y=j*c+c/2,X_=[];for(let i=0,k=P.length-1;i<P.length;k=i++){const a=P[i],b=P[k];if((a[1]>y)!=(b[1]>y))X_.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}X_.sort((a,b)=>a-b);
  for(let k=0;k+1<X_.length;k+=2){const a=Math.max(0,Math.ceil(X_[k]/c-.5)),b=Math.min(gw-1,Math.floor(X_[k+1]/c-.5));for(let i=a;i<=b;i++){const q=j*gw+i;if(v)U[q]=1;C[q]=v;T[q]=U[q]?tg:0}}}}
// what grows at a spot of the ground (0 none, 1 deep, 2 thin, 3 shut; cut corn is 0)
function jnfAt(x,y){const F=jnfCorn();if(!F)return 0;const c=JNFC.c,i=x/c|0,j=y/c|0;if(x<0||y<0||i>=F.gw||j>=F.gh)return 0;const v=F.C[j*F.gw+i];return v>3?0:v}
// somebody's place in it: their feet
const jnfIn=q=>jnfAt(q.x,q.y+16);
// how many px of corn lie between two spots
function jnfBetween(ax,ay,bx,by){const F=jnfCorn();if(!F)return 0;const d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d/JNFC.c);let k=0;for(let i=0;i<n;i++)if(jnfAt(ax+(bx-ax)*(i+.5)/n,ay+(by-ay)*(i+.5)/n))k++;return k*d/Math.max(1,n)}

// ================= the plants =================
// Two plants a unit, the units of a row spread evenly over each stretch of corn, so a field ends where the rules say it ends. Rows run from west to east. Arrays, one entry a unit:
// X, Y where it stands; K its kind; H how tall (× of the kind's height; lower along a field's north edge, or the lane behind it would be lost); V which picture; A how hard it shakes, B, D how far it is bent (px, sideways
// and down); G cut; E 1: nothing stands before it, it shows from top to bottom. S: units stand in eights (JNFG: how they stand in one, by S's tens), 1 to 8 its place in it (0: on its own); eight that stand still are
// one picture; Q (at the first of an eight): something is going on in it, draw them one by one. L: the rows from north to south, [y, first unit, one past the last]
// Z 1: a stray that came up beside its field; N: how far it always leans (px)
const JNFV=6,JNFGV=6,JNFGN=8,JNFG=Array.from({length:JNFGV},(_,g)=>Array.from({length:JNFGN},(_,i)=>i).map(i=>{const r=k=>jnfN(g*7+i*3+1,k,61);return{v:r(1)*JNFV|0,x:(r(2)-.5)*7,y:(r(3)-.5)*5,h:.94+r(4)*.12}}));
function jnfPlants(F){const c=JNFC.c,L=[],at=(q,i)=>{const k=F.C[q*F.gw+i];return k>3?0:k};
 for(const KD of[[1,3],[2]]){const R=JNFC.r[KD[0]],U=JNFC.u[KD[0]];
  for(let j=0;j*R<F.gh*c;j++){const y=j*R+20,q=Math.min(F.gh-1,y/c|0),A=[],B=[];let i=0;while(i<F.gw){const k=at(q,i);if(!KD.includes(k)){i++;continue}let e=i;while(e<F.gw&&at(q,e)===k)e++;const a=i*c,b=e*c,n=Math.max(1,Math.round((b-a)/U)),w=(b-a)/n,f0=n>=JNFGN+2?1+(jnfN(a,j,7)*((n-2)%JNFGN+1)|0):1e9,ol=!i||!at(q,i-1),or=e>=F.gw||!at(q,e);
    for(let m=0;m<n;m++){const g4=m>=f0&&m-f0<Math.floor((n-1-f0)/JNFGN)*JNFGN?(m-f0)%JNFGN+1:0,gv=g4?jnfN(a+Math.floor((m-f0)/JNFGN)*9,j,8)*JNFGV|0:0,J=g4?JNFG[gv][g4-1]:{v:jnfN(m+a,j,6)*JNFV|0,x:m&&m<n-1?(jnfN(m,j,3)-.5)*7:0,y:(jnfN(m+a,j,4)-.5)*5,h:.94+jnfN(m+a,j,5)*.12},x=a+(m+.5)*w,dn=jnfUp(F,x,y,R),
      // a field ends raggedly: the last one of a row stands a little out or in, some lower, leaning out
      en=!m&&ol?-1:m==n-1&&or?1:0,r1=en?jnfN(x,y,71):0,t=(dn<1?.6:dn<2?.76:dn<3?.9:1)*(en?.78+jnfN(x,y,72)*.26:1),ln=en?en*(3+r1*13):0;
     A.push([x+J.x+en*(r1*15-9),y+J.y+(en?(jnfN(x,y,73)-.5)*9:0),k,t*J.h,J.v,g4&&!en?gv*10+g4:0,t,x,w,ln]);
     // the field ends before the next row: one more row right at its edge
     const xi=Math.min(F.gw-1,x/c|0);let g=q;while(g<F.gh&&at(g,xi)===k&&(g-q)*c<R+16)g++;const ed=g*c-y;if(ed<R+4&&ed>15&&jnfN(x,y,74)>.09)B.push([x+J.x*.6+en*(r1*15-9),y+ed-9+(jnfN(x,y,75)-.45)*13,k,t*J.h*(.74+jnfN(x,y,76)*.3),(J.v+3)%JNFV,0,t,x,w,ln+(jnfN(x,y,77)-.5)*16])}i=e}
   // an eight stands level only if all of it is as high
   for(let m=0;m<A.length;m++)if(A[m][5]%10==1){const Q=A.slice(m,m+JNFGN);if(Q.length<JNFGN||Q.some(p=>p[6]!==Q[0][6]))for(const p of Q)p[5]=0}
   if(A.length)L.push([y,A]);if(B.length){B.sort((p,q)=>p[1]-q[1]);let k=0;while(k<B.length){let e=k;while(e<B.length&&B[e][1]-B[k][1]<9)e++;const Q=B.slice(k,e).sort((p,q)=>p[0]-q[0]);L.push([Q.reduce((v,p)=>v+p[1],0)/Q.length,Q]);k=e}}}}
 jnfStrays(F,L);L.sort((p,q)=>p[0]-q[0]);const N=L.reduce((n,r)=>n+r[1].length,0),X=new Float32Array(N),Y=new Float32Array(N),K=new Uint8Array(N),H_=new Float32Array(N),V=new Uint8Array(N),S=new Uint8Array(N),T=new Float32Array(N),W_=new Float32Array(N),N_=new Float32Array(N),Z_=new Uint8Array(N);let n=0;
 F.L=L.map(([y,A])=>{const a=n;for(const p of A){X[n]=p[0];Y[n]=p[1];K[n]=p[2];H_[n]=p[3];V[n]=p[4];S[n]=p[5];T[n]=p[6];W_[n]=p[8];N_[n]=p[9]||0;Z_[n]=p[10]||0;n++}return[y,a,n]});
 Object.assign(F,{X,Y,K,H:H_,V,S,U4:T,W:W_,N,L0:N_,Z:Z_,A:new Float32Array(N),B:new Float32Array(N),D:new Float32Array(N),G:new Uint8Array(N),E:new Uint8Array(N),Q:new Uint8Array(N),live:new Set(),fall:[],ck:new Map()});
 for(let i=0;i<N;i++)F.E[i]=jnfBare(F,i);return F}
// a plant that came up on its own beside a field: lower the farther off, leaning away from it
function jnfStrays(F,L){const c=JNFC.c,{gw,gh,C}=F,G=new Map();for(let j=2;j<gh-4;j++)for(let i=4;i<gw-4;i++){if(C[j*gw+i])continue;const r=jnfN(i,j,78);if(r>.05)continue;let d=0,sx=0,k=0;for(let q=1;q<5&&!d;q++)for(const[a,b]of[[q,0],[-q,0],[0,q],[0,-q]]){const v=j+b>=0&&j+b<gh?C[(j+b)*gw+i+a]:0;if(v&&v<4){d=q;sx-=Math.sign(a);k=v}}if(!d||k==3||r>.05*[0,.8,.5,.26,.13][d])continue;const x=i*c+4+(jnfN(j,i,79)-.5)*6,y=j*c+4+(jnfN(j,i,80)-.5)*6;if(wlAt(x,y-8).some(w=>x>w[0]-20&&x<w[0]+w[2]+20&&y>w[1]-10&&y<w[1]+w[3]+30))continue;const b=Math.floor(y/28)*28+17,h=(.86-d*.11)*(.62+jnfN(i,j,81)*.42);if(!G.has(b))G.set(b,[]);G.get(b).push([x,y,k,h,jnfN(i,j,82)*JNFV|0,0,1,x,JNFC.u[k],sx*(5+jnfN(i,j,83)*16)+(jnfN(i,j,84)-.5)*12,1])}
 for(const[y,A]of G){A.sort((p,q)=>p[0]-q[0]);L.push([y,A])}}
// does a unit show down to the ground: is there no corn right before it (a row south, a little to both sides)
function jnfBare(F,i){const x=F.X[i],y=F.Y[i],R=JNFC.r[F.K[i]];for(const d of[-16,0,16])if(!jnfAtF(F,x+d,y+R*.7)||!jnfAtF(F,x+d,y+R*1.2))return 1;return 0}
function jnfAtF(F,x,y){const c=JNFC.c,i=x/c|0,j=y/c|0;if(x<0||y<0||i>=F.gw||j>=F.gh)return 1;const v=F.C[j*F.gw+i];return v>3?0:v}
// how many rows of corn stand north of a spot before open ground (3: that many or more)
function jnfUp(F,x,y,R){for(let n=0;n<3;n++)if(!jnfAtF(F,x,y-(n+1)*Math.min(R,30)))return n;return 3}
// the first row at or below y; the units of a row from x0 to x1: [first, one past the last]
function jnfRow(F,y){let lo=0,hi=F.L.length;while(lo<hi){const m=(lo+hi)>>1;if(F.L[m][0]<y)lo=m+1;else hi=m}return lo}
function jnfSpan(F,r,x0,x1){const X=F.X,[,a,b]=F.L[r];let lo=a,hi=b;while(lo<hi){const m=(lo+hi)>>1;if(X[m]<x0)lo=m+1;else hi=m}const s=lo;hi=b;while(lo<hi){const m=(lo+hi)>>1;if(X[m]<=x1)lo=m+1;else hi=m}return[s,lo]}

// ================= their pictures =================
// A unit is painted from a small model of two plants (stalk, leaves that arch and droop, an ear, a tassel) as seen from one height; JNFQ heights, from half above to nearly level (the top of a big screen). Drawn, it is
// only leaned and stretched a little, so nothing jumps while the camera moves. Near the bottom of the screen one looks down on it (JNFLO): there it is three pictures one over the other (JNFLH: how high, × of the
// plant), each moved out by its height. All pictures lie on a few sheets.
const JNFLO=.25,JNFQ=(()=>{const L=[];for(let k=.27;k<1.5;k*=1.19)L.push(k);return L})(),JNFLH=[.28,.58,.86],JNFW=84,JNFS={P:[],M:new Map(),x:0,y:0,h:0};
const JNFCOL={1:{L:['#28521f','#356828','#467d31','#5d943b','#7aab48'],dk:'#12200d',st:['#56742e','#83a04a'],ear:['#8fa347','#c9c36c'],tas:['#c4a45c','#ecd291'],old:['#806231','#a98a48']},
 2:{L:['#6a6630','#827c38','#9c9342','#b8ac52','#d3c872'],dk:'#2c240f',st:['#8a7a3a','#c2ae5e'],ear:['#c4aa5c','#f0d88c'],tas:['#b0935a','#e2c98c'],old:['#7a5f2c','#a0823e']}};
// one plant's leaves and stalk as polygons in its own space: [x, y, h] points, a colour, a depth (y)
function jnfPlant(sd,k,x0,y0){const r=i=>jnfN(sd*13+i,sd*7-i,51+k),C=JNFCOL[k],F=[],H=JNFC.H[k],bow=(r(1)-.5)*7,thin=k==2,sx=h=>x0+bow*(h/H)*(h/H);
 F.push({st:1,P:[0,.25,.5,.75,.93].map(t=>[sx(H*t),y0,H*t]),w:thin?2.4:3.4,c:C.st,y:y0,h:0});
 // leaves: they alternate from side to side in one plane, that plane more along the row than across it; the two lowest are dead and hang down
 const pl=(r(2)-.5)*2.1,n=thin?7:10;for(let i=0;i<n;i++){const side=i%2?1:-1,low=i<2,h0=low?H*(.17+.07*i):H*(.27+.61*(i-2)/(n-3))+(r(10+i)-.5)*5,az=pl+(side<0?Math.PI:0)+(r(30+i)-.5)*.9,L=(low?20:thin?25:28)*(i>n-3?.74:1)*(.85+r(50+i)*.3),up=(low?4:14)*(.7+r(70+i)*.6),dr=(low?h0*.85:thin?27:23)*(.7+r(90+i)*.6),W0=(low?3.6:thin?4.8:6.4)*(i>n-3?.78:1),ca=Math.cos(az),sa=Math.sin(az)*.8;
  const old=low||thin&&r(110+i)<.25||!thin&&r(110+i)<.05,m=7,A=[],B=[],Mi=[];for(let s=0;s<=m;s++){const t=s/m,rr=L*(t-.12*t*t),z=Math.max(1,h0+2*up*t-(up+dr)*t*t),w=W0*Math.min(1,.3+t*5)*Math.pow(1-t,.75)*.5+.25,px=sx(h0)+ca*rr,py=y0+sa*rr;A.push([px-sa*w,py+ca*w*.9,z+w*.5]);B.push([px+sa*w,py-ca*w*.9,z-w*.35]);Mi.push([px,py,z+.4])}
  // lit from the west: leaves that point there and the upper ones are lighter
  const q=Math.max(0,Math.min(4,Math.round(1.3-ca*1.1+(h0/H)*2+(r(130+i)-.5)*1.3)));F.push({A,B,Mi,c:old?C.old[r(150+i)<.5?0:1]:C.L[q],c2:old?C.old[1]:C.L[Math.min(4,q+1)],y:y0+sa*L*.4+h0*.02,h:h0})}
 for(let i=0;i<(r(3)<.7?1:2);i++){const s=(r(5+i)<.5?-1:1),h=H*(.42+i*.1+r(7+i)*.06);F.push({ear:1,x:sx(h)+s*3.4,y:y0+2.5,h,s,c:C.ear,g:r(9+i)<.4})}
 {const Q=[],n=thin?5:7;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*1.9+(r(170+i)-.5)*.3;Q.push([Math.sin(a)*7.5,(r(180+i)-.5)*7,H*.92+13*Math.cos(a)*(.75+r(190+i)*.4)])}F.push({tas:1,x:sx(H),y:y0,h:H*.89,Q,c:C.tas})}
 return F}
const jnfModel=(()=>{const M=new Map();return(k,v)=>{const id=k*100+v;let F=M.get(id);if(!F){F=[];for(let i=0;i<2;i++)F.push(...jnfPlant(v*17+i*5+k*101,k,-JNFC.u[k]/2+JNFC.u[k]*(i+.5)/2+(jnfN(v,i,32)-.5)*5,(jnfN(v,i,33)-.5)*7));M.set(id,F)}return F}})();
// paint one unit (kind k, picture v) as seen with a foreshortening of q (a point h up is drawn q·h higher); part 1 to 3: only what grows in that third of it, seen from above
function jnfPaint(g,k,v,q,part,hk){const C=JNFCOL[k],H=JNFC.H[k],h0=part?JNFLH[part-1]*H:0,of=h=>h<.43*H?1:h<.74*H?2:3,F=jnfModel(k,v).filter(f=>!part||(f.st?0:of(f.tas?H:f.h+(f.A?8:0))==part)),pr=p=>[p[0]*(1+p[2]*.0004),p[1]*(part?1.5:.92)-(p[2]*hk-h0)*q],path=L=>{g.beginPath();L.forEach((p,i)=>{const s=pr(p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])})};g.lineJoin='round';g.lineCap='round';
 // from the back to the front, and from below up the more one looks down on it
 const key=f=>(f.st?-30:f.ear?16:f.tas?40:0)+f.y*1.2+f.h*(part?.6:.05+.12*Math.max(0,.8-q));F.sort((a,b)=>key(a)-key(b));
 for(const f of F){if(f.st){path(f.P);g.strokeStyle=C.dk;g.lineWidth=f.w+2;g.stroke();path(f.P);g.strokeStyle=f.c[0];g.lineWidth=f.w;g.stroke();path(f.P.map(p=>[p[0]-.8,p[1],p[2]]));g.strokeStyle=f.c[1];g.lineWidth=1;g.stroke()}
  else if(f.A){path(f.A.concat(f.B.slice().reverse()));g.closePath();g.strokeStyle=C.dk;g.lineWidth=1.7;g.stroke();g.fillStyle=f.c;g.fill();path(f.A.concat(f.Mi.slice().reverse()));g.closePath();g.fillStyle=f.c2;g.fill()}
  else if(f.ear){const s=pr([f.x,f.y,f.h]),t=pr([f.x+f.s*3.4,f.y,f.h+15]);g.beginPath();g.moveTo(s[0],s[1]);g.lineTo(t[0],t[1]);g.strokeStyle=C.dk;g.lineWidth=7;g.stroke();g.strokeStyle=f.c[0];g.lineWidth=5;g.stroke();g.beginPath();g.moveTo(s[0]-.9,s[1]-1);g.lineTo(t[0]-.9,t[1]);g.strokeStyle=f.g?'#f2cf4a':f.c[1];g.lineWidth=2;g.stroke();g.fillStyle='#5a2e18';g.fillRect(t[0]-1,t[1]-3,2,3)}
  else if(f.tas){for(const w of[2.6,1.2]){g.beginPath();for(const p of f.Q){const s=pr([f.x,f.y,f.h]),t=pr([f.x+p[0],f.y+p[1],p[2]]);g.moveTo(s[0],s[1]);g.lineTo(t[0],t[1])}g.strokeStyle=w>2?C.dk:f.c[0];g.lineWidth=w;g.stroke()}g.fillStyle=f.c[1];for(const p of f.Q){const t=pr([f.x+p[0]*.8,f.y+p[1]*.8,f.h+(p[2]-f.h)*.8]);g.fillRect(t[0]-.7,t[1]-.7,1.6,1.6)}}}}
// the picture on its sheet: {cv, x, y, w, h, ox, oy, q}; a new sheet when the last is full. i: which of JNFQ, or −1 to −3 for the three parts seen from above; v from 100 on: a four (JNFG). Deep and shut look the same
function jnfPic(k,v,i){k=k==2?2:1;const ky=k*10000+v*50+i+5,S=JNFS;let p=S.M.get(ky);if(p)return p;const lo=i<0,q=lo?.14:JNFQ[i],H=JNFC.H[k],four=v>=100,w=JNFW+(four?JNFC.u[k]*(JNFGN-1)+8:0),up=lo?48:Math.ceil(q*(H+14))+12,h=lo?92:up+24;
 if(!S.P.length||S.x+w>1024){S.x=0;S.y+=S.h;S.h=0}if(!S.P.length||S.y+h>1024){const c=document.createElement('canvas');c.width=1024;c.height=1024;S.P.push(c);S.x=S.y=S.h=0}
 const cv=S.P[S.P.length-1],g=cv.getContext('2d');p={cv,x:S.x,y:S.y,w,h,ox:w/2,oy:up,q};S.x+=w;S.h=Math.max(S.h,h);S.M.set(ky,p);
 g.save();try{g.beginPath();g.rect(p.x,p.y,w,h);g.clip();g.translate(p.x+p.ox,p.y+p.oy);if(four)for(const m of[0,7,1,6,2,5,3,4]){const J=JNFG[v-100][m];g.save();g.translate((m-(JNFGN-1)/2)*JNFC.u[k]+J.x,J.y);jnfPaint(g,k,J.v,q,lo?-i:0,J.h);g.restore()}else jnfPaint(g,k,v,q,lo?-i:0,1)}catch(e){jnfSay('plant',e)}finally{g.restore()}jnfTrim(p,g);return p}
function jnfTrim(p,g){try{const D=g.getImageData(p.x,p.y,p.w,p.h).data,w=p.w,h=p.h;let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>12){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return;x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(w-1,x1+1);y1=Math.min(h-1,y1+1);p.x+=x0;p.y+=y0;p.ox-=x0;p.oy-=y0;p.w=x1-x0+1;p.h=y1-y0+1}catch(e){}}
const jnfQi=q=>{let i=0;while(i<JNFQ.length-1&&JNFQ[i+1]*.917<q)i++;return i};

// ================= drawing =================
const jnfSway=(x,y,t)=>JNFC.wind*((Math.sin(x*.0105+y*.006-t*1.25)+.55*Math.sin(x*.023-y*.011-t*2.3))*(.55+.45*Math.sin(x*.0021-t*.31+y*.0013))+.18*Math.sin(t*5.1+x*.09+y*.05));
// units a..b of a row, seen from c; M: the transform the canvas has; full: every one from top to bottom (else only what shows over the row before it). Units on their own, or four at a time where nothing goes on among them
function jnfDrawUnits(g,F,a,b,c,M,t,full){if(a>=b)return;const X=F.X,S=F.S,cx=c.x;let mid=a,hi=b;while(mid<hi){const m=(mid+hi)>>1;if(X[m]<cx)mid=m+1;else hi=m}
 const low=(c.y-F.Y[a])*JNFS0<=JNFLO,one=low?jnfLow:jnfUnit,four=(i,e)=>S[i]%10==1&&i+JNFGN<=e&&!F.Q[i];
 if(low){// seen from above: the stalks as one stroke, then the three storeys
  g.setTransform(M);g.lineCap='round';for(const w of[5,2.6]){g.beginPath();for(let i=a;i<b;i++){if(F.G[i])continue;const x=X[i],y=F.Y[i],H=JNFC.H[F.K[i]]*F.H[i]*.84,l=(x-cx)*JNFS0+(jnfSway(x,y,t)+F.B[i]+F.L0[i])/100,q=(c.y-y)*JNFS0;for(const d of[-7,7]){g.moveTo(x+d,y);g.lineTo(x+d+l*H,y-q*H)}}g.lineWidth=w;g.strokeStyle=w>4?'#12200d':F.K[a]==2?'#8a7a3a':'#56742e';g.stroke()}}
 // (from both sides toward the middle: the nearer one is in front)
 const E=F.E,bare=i=>{for(let k=0;k<JNFGN;k++)if(E[i+k])return 1;return 0},sh4=i=>!low||n||full||bare(i),sh1=i=>!F.G[i]&&(!low||n||full||E[i]);let n=0;
 for(;n<(low?3:1);n++){let i=a;for(;i<mid;){if(four(i,b)){if(sh4(i))one(g,F,i,c,M,t,full,n,1);i+=JNFGN;continue}if(sh1(i))one(g,F,i,c,M,t,full,n,0);i++}
  const e=i;for(i=b-1;i>=e;){if(S[i]%10==JNFGN&&i-JNFGN+1>=e&&four(i-JNFGN+1,b)){if(sh4(i-JNFGN+1))one(g,F,i-JNFGN+1,c,M,t,full,n,1);i-=JNFGN;continue}if(sh1(i))one(g,F,i,c,M,t,full,n,0);i--}}}
const JNFS0=(1/(1-JNFC.H[1]/1000)-1)/JNFC.H[1];
// how far the top of unit i is off (px at 100 up): the wind, somebody pushing through, bent
const jnfOff=(F,i,x,y,t)=>jnfSway(x,y,t)+F.B[i]+F.L0[i]+(F.A[i]>.02?F.A[i]*JNFC.shake*Math.sin(t*31+i*1.7):0);
const jnfAnyE=(F,i)=>{for(let k=0;k<JNFGN;k++)if(F.E[i+k])return 1;return 0};
// one unit (or the eight that begin with it: f) leaned and stretched to where it is seen from
function jnfUnit(g,F,i,c,M,t,full,n,f){const k=F.K[i],w=F.W[i],x=f?F.X[i]-JNFG[F.S[i]/10|0][0].x+w*(JNFGN-1)/2:F.X[i],y=f?F.Y[i]-JNFG[F.S[i]/10|0][0].y:F.Y[i],hf=f?F.U4[i]:F.H[i],H=JNFC.H[k]*hf,s=(1/(1-H/1000)-1)/H,q=(c.y-y)*s,P=jnfPic(k,f?100+(F.S[i]/10|0):F.V[i],jnfQi(q)),kx=jnfOff(F,i,x,y,t)/100+(x-c.x)*s;
 // a point of the picture h up stands at (px, py) with py = −P.q·h: moved sideways by kx·h, its height made q·h (hf: how tall this one is; D: how far it is bent down)
 const C_=-(kx*hf)/P.q,D_=q*hf*(1-F.D[i]/100)/P.q,A_=f?w/JNFC.u[k]*1.05:1,bare=f?jnfAnyE(F,i):F.E[i],hs=full||bare||F.D[i]>3?P.h:Math.min(P.h,Math.ceil(P.oy-P.q*(JNFC.H[k]+4)+(JNFC.r[k]*1.13+21)/Math.max(.2,D_)));
 g.setTransform(M.a*A_,M.b*A_,M.a*C_+M.c*D_,M.b*C_+M.d*D_,M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f);g.drawImage(P.cv,P.x,P.y,P.w,hs,-P.ox,-P.oy,P.w,hs);if(!f&&F.A[i]>.25)jnfPale(g,F.A[i],()=>g.drawImage(P.cv,P.x,P.y,P.w,hs,-P.ox,-P.oy,P.w,hs))}
// leaves that are shaken turn their pale undersides up
const jnfPale=(g,a,f)=>{const al=g.globalAlpha,op=g.globalCompositeOperation;g.globalAlpha=al*Math.min(.42,(a-.25)*.5);g.globalCompositeOperation='lighter';f();g.globalCompositeOperation=op;g.globalAlpha=al}
// seen from above: storey n of it
function jnfLow(g,F,i,c,M,t,full,n,f){const k=F.K[i],w=F.W[i],x=f?F.X[i]-JNFG[F.S[i]/10|0][0].x+w*(JNFGN-1)/2:F.X[i],y=f?F.Y[i]-JNFG[F.S[i]/10|0][0].y:F.Y[i],H=JNFC.H[k]*(f?F.U4[i]:F.H[i])*JNFLH[n],P=jnfPic(k,f?100+(F.S[i]/10|0):F.V[i],-1-n),z=1+JNFS0*H,A_=(f?w/JNFC.u[k]:1)*z,l=(x-c.x)*JNFS0+jnfOff(F,i,x,y,t)/100,q=(c.y-y)*JNFS0;
 const dr=()=>g.drawImage(P.cv,P.x,P.y,P.w,P.h,x+l*H-P.ox*A_,y-q*H-P.oy*z,P.w*A_,P.h*z);dr();if(!f&&n&&F.A[i]>.25)jnfPale(g,F.A[i],dr)}
// the rows in view as strips for the queue of the view's pieces (they stand among the walls and pieces in the right order)
const JNFSTR=224;
function jnfItems(L,V,c){const F=jnfCorn();if(!F||V.z)return;const t=jnfT(),x0=cam.x-120,x1=cam.x+W+120,vh=typeof pvViewH=='function'?pvViewH():H,r1=jnfRow(F,cam.y+vh+150);
 for(let r=jnfRow(F,cam.y-24);r<r1;r++){const y=F.L[r][0],[a,b]=jnfSpan(F,r,x0,x1);let i=a;while(i<b){const s=Math.floor(F.X[i]/JNFSTR);let e=i,any=0;while(e<b&&Math.floor(F.X[e]/JNFSTR)===s){if(!F.G[e])any=1;e++}
   if(any){const id=r*64+s;let ck=F.ck.get(id);if(!ck)F.ck.set(id,ck={});const p=i,q=e;L.push({ck,k:'jnf',live:1,nph:1,fp:[[s*JNFSTR,y-3,(s+1)*JNFSTR,y+3]],fy:y+3,mx:(s+.5)*JNFSTR,my:y,d:g=>{const M=g.getTransform(),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;jnfDrawUnits(g,F,p,q,c,M,t,0);g.setTransform(M);g.imageSmoothingEnabled=sm}})}i=e}}}
// The dead in the corn, or with corn before them, are drawn among its rows, in their place (not after them, as elsewhere, with the corn over them again): F.fn counts the views drawn, z._jd the one that has them
const jnfFront=(x,fy,q)=>{const n=q*JNFC.H[1];if(jnfAt(x,fy))return 1;for(let d=10;d<n+12;d+=24)if(jnfAt(x-9,fy+d)||jnfAt(x+9,fy+d))return 1;return 0};
function jnfDead(L,V,c){const F=jnfCorn();if(!F||V.z)return;F.fn=(F.fn||0)+1;const vh=typeof pvViewH=='function'?pvViewH():H;for(const z of zs){if(!(z.hp>0)||z._rd||z.alt>60||z.ri>0||z.x<cam.x-90||z.x>cam.x+W+90||z.y<cam.y-60||z.y>cam.y+vh+150)continue;const w=dpWho(z),fy=z.y+w[0],q=Math.max(0,(c.y-fy)*JNFS0);if(!jnfFront(z.x,fy,q))continue;z._jd=F.fn;
  // (where one looks down on the corn, the plants behind them close over them too)
  let u=jnfAt(z.x,fy)?cl(w[1]+14-q*JNFC.H[1],0,34):0;if(u)for(const d of[8,16,24])if(!jnfAt(z.x,fy+d)){u*=(d-8)/24;break}z._ju=u;const y=fy-u;L.push({ck:z._jc||(z._jc={}),k:'jnfz',live:1,nph:1,fp:[[z.x-9,y-3,z.x+9,y]],fy:y,mx:z.x,my:y-2,d:g=>{const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;F.dz=z;try{zDr(z)}finally{F.dz=null;g.imageSmoothingEnabled=sm}}})}}
{const i0=encItems;encItems=function(V,g,c,Z,pr,...v){const L=i0(V,g,c,Z,pr,...v);try{jnfItems(L,V,c);jnfDead(L,V,c)}catch(e){jnfSay('items',e)}return L}}
// somebody drawn at x,y (o: feet below their middle, their height): the corn in front of them goes over them again, only where they are. Where one looks down on the corn, the plants behind them close over them too
function jnfCover(x,y,o,al){const F=jnfCorn();if(!F||!X||!X.getTransform||HS.PV&&HS.PV.z)return;const fy=y+o[0],hw=Math.max(17,o[1]*.42),c={x:cam.x+W/2,y:cam.y+H/2+PVK},q=Math.max(0,(c.y-fy)*.00114),r0=jnfRow(F,fy+(q<.5&&jnfAt(x,fy)?-(.5-q)*70:0)),yb=fy+Math.max(34,q*JNFC.H[1]+22),ln=(x-c.x)*.13;let M=null,t=0;
 for(let r=r0;r<F.L.length&&F.L[r][0]<yb;r++){const[a,b]=jnfSpan(F,r,Math.min(x,x-ln)-hw-28,Math.max(x,x-ln)+hw+28);if(a>=b)continue;
  if(!M){t=jnfT();X.save();X.beginPath();X.rect(x-hw,fy-o[1]-6,hw*2,o[1]+12);X.clip();X.imageSmoothingEnabled=true;if(al<1)X.globalAlpha*=al;M=X.getTransform()}
  jnfDrawUnits(X,F,a,b,c,M,t,1)}
 if(M)X.restore()}
// Whoever is about to step out toward somebody (z._je: 0 far in … 1 at the edge, s1-farm-3.js) shows between the leaves: a dark shape, and two eyes that catch the light
function jnfEyes(z,z0){const e=z._je||0;if(!(e>.04))return;const w=dpWho(z),k=w[1]/48,y=z.y+w[0]-w[1]*.72,t=jnfT(),s=z._jn||(z._jn=1+Math.random()*9),a=X.globalAlpha;
 X.globalAlpha=a*Math.min(.34,e*.42);z0(z);X.globalAlpha=a;if((t*.9+s)%2.9<.12)return;const d=3.5*k,r=1.25*k,b=Math.min(1,e*1.7),op=X.globalCompositeOperation;for(const m of[-1,1]){const x=z.x+m*d;X.globalCompositeOperation='lighter';X.globalAlpha=a*b*.2;X.fillStyle='#ffb347';X.fillRect(x-r*3.4,y-r*3.4,r*6.8,r*6.8);X.fillRect(x-r*2.2,y-r*2.2,r*4.4,r*4.4);X.globalCompositeOperation=op;X.globalAlpha=a*b;X.fillStyle='#fff3c0';X.fillRect(x-r,y-r,r*2,r*2)}X.globalAlpha=a}
{const z0=zDr;zDr=function(z){const F=jnfCorn();if(!F||z._rd||F.dz===z)return z0(z);if(z._jd===F.fn){try{jnfEyes(z,z0)}catch(e){jnfSay('eyes',e)}return}z0(z)}}
if(typeof drawP=='function'){const d0=drawP;drawP=function(){d0();if(jnfCorn()&&P)try{jnfCover(P.x,P.y,dpWho(null),JNFC.me)}catch(e){jnfSay('cover',e)}}}
if(typeof drawDown=='function'){const d0=drawDown;drawDown=function(){d0();if(jnfCorn()&&P)try{jnfCover(P.x,P.y,dpWho(null),JNFC.me)}catch(e){jnfSay('cover',e)}}}

// ================= the ground they stand on (painted into the map) =================
const jnfClip=(g,P,f)=>{g.save();g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();try{f()}finally{g.restore()}};
// soil under the corn, dark between the rows
function jnfSoil(g,x0,y0,x1,y1,k){const T=k==2?['#5b4426','#64492a','#6d5130']:['#33251a','#3a2a1c','#412f1f'];for(let y=Math.floor(y0/8)*8;y<y1;y+=8)for(let x=Math.floor(x0/8)*8;x<x1;x+=8){const h=jnfN(x/8,y/8,41);g.fillStyle=T[h*3|0];g.fillRect(x,y,8,8);if(h>.93){g.fillStyle=k==2?'#8a6f3c':'#5a4a28';g.fillRect(x+1,y+3,6,1)}}
 for(let j=Math.floor(y0/32)-1;j*32<y1;j++){g.fillStyle=k==2?'rgba(30,18,8,.28)':'rgba(8,8,4,.4)';g.fillRect(x0,j*32+15,x1-x0,10)}}
// stubble: what is left when the corn is down
function jnfStub(g,x0,y0,x1,y1){const T=['#83683c','#8c7142','#957a49','#9d824f'],nz=(x,y,c,k)=>{const n=448/c,g_=(i,j)=>jnfN((i%n+n)%n,(j%n+n)%n,k),i=Math.floor(x/c),j=Math.floor(y/c),u=x/c-i,v=y/c-j;return(g_(i,j)*(1-u)+g_(i+1,j)*u)*(1-v)+(g_(i,j+1)*(1-u)+g_(i+1,j+1)*u)*v};for(let y=Math.floor(y0/4)*4;y<y1;y+=4)for(let x=Math.floor(x0/4)*4;x<x1;x+=4){g.fillStyle=T[cl((nz(x,y,56,40)*.55+nz(x,y,16,41)*.33+jnfN(x/4,y/4,43)*.12-.2)/.6*4|0,0,3)];g.fillRect(x,y,4,4)}for(let y=Math.floor(y0/8)*8;y<y1;y+=8)for(let x=Math.floor(x0/8)*8;x<x1;x+=8){const q=jnfN(x/8,y/8,44);if(q<.3){g.fillStyle='#c2a764';g.fillRect(x+q*18,y+2+q*9,5,1)}else if(q>.86){g.fillStyle='#6b5230';g.fillRect(x+2,y+4,4,1)}}
 for(let j=Math.floor((y0-20)/32);j*32+20<y1+4;j++)for(let i=Math.floor(x0/14);i*14<x1;i++){const x=i*14+(jnfN(i,j,45)-.5)*5+7,y=j*32+20+(jnfN(i,j,46)-.5)*5,h=5+jnfN(i,j,47)*4;if(jnfN(i,j,48)<.12)continue;g.fillStyle='rgba(40,24,10,.45)';g.fillRect(x,y-1,7,2);g.fillStyle='#4a3518';g.fillRect(x-1.5,y-h-1,4,h+1);g.fillStyle='#d2b872';g.fillRect(x-.5,y-h,2,h);g.fillStyle='#efdc9c';g.fillRect(x-.5,y-h,2,1.4)}}
const jnfGF=(g,P,o)=>{if(jnfOwnG())return;const B=cmPolyBB(P),k=po(o,'k','deep')=='thin'?2:1;jnfClip(g,P,()=>jnfSoil(g,B.x0,B.y0,B.x1,B.y1,k));
 // (the Workshop shows a field from above: rows of tops; in the game they stand up)
 if(!CMGP)jnfClip(g,P,()=>{const C=JNFCOL[k];for(let y=Math.floor(B.y0/28)*28+20;y<B.y1;y+=28)for(let x=Math.floor(B.x0/14)*14;x<B.x1;x+=14){g.fillStyle=C.L[1+(jnfN(x,y,49)*3|0)];g.fillRect(x-7,y-3,14,4);g.fillRect(x-2,y-9,4,16);g.fillStyle=C.tas[1];g.fillRect(x-1,y-2,3,3)}})};
cmAddPath({id:'jnfcorn',n:'Corn field (tall, stands up in the 2.5D view)',cat:'shape',closed:1,sharp:1,fl:2,pri:-114,def:{o:{k:'deep'}},opts:[['k','Who gets through',[['deep','Only the dead (dense, green)'],['thin','Anybody (dry, hard to see in)'],['shut','Nobody (the edge of a map)']]]],f:jnfGF,coll(P,o,out){if(po(o,'k','deep')=='shut')cmPolyBoxes(P,16,2,out)}});
cmAddPath({id:'jnfmown',n:'Lane mown through corn',cat:'path',w:140,wr:[40,400],pri:-113,sharp:1,def:{o:{s:'stub'}},opts:[['s','Ground',[['stub','Stubble'],['grass','Grass'],['none','As it is']]]],f(g,P,o){const w=o.w||140,B=cmPolyBB(P);if(po(o,'s','stub')=='none')return;g.save();g.beginPath();const L=cmOffset(P,w/2).concat(cmOffset(P,-w/2).reverse());jnfClip(g,L,()=>jnfStub(g,B.x0-w,B.y0-w,B.x1+w,B.y1+w));g.restore()}});
cmAddPath({id:'jnfclear',n:'Clearing in corn',cat:'shape',closed:1,pri:-113,sharp:0,def:{o:{s:'stub'}},opts:[['s','Ground',[['stub','Stubble'],['grass','Grass'],['none','As it is']]]],f(g,P,o){if(po(o,'s','stub')=='none')return;const B=cmPolyBB(P);jnfClip(g,P,()=>jnfStub(g,B.x0,B.y0,B.x1,B.y1))},coll(){}});

// ================= made with the map =================
{const b0=cmBuild;cmBuild=function(d){const r=b0.apply(this,arguments);HS.JC=null;try{const F=jnfField(d);if(F&&HS.PV)HS.JC=jnfPlants(F)}catch(e){jnfSay('field',e)}return r}}
