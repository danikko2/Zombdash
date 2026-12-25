//# world/s5-cinder-5.js — Cinder Crown (map 26), fifth part: the pieces: the standing columns (the points of the crown), the research station, bridges, crystals, vents, signs (Dec 25, 2026)
// ================= columns as pieces =================
// L: [{s, t, z, z0?}…] columns of side a at (s, t) of the kit K, from z0 (0) up to z: solid for the eye (they hide people, throw shadows) and drawn by cdrPrisms
function cdrPrismKit(K,L,a){for(const c of L){const V=CDRHV.map(([x,y])=>K.Fr.W3(c.s+x*a,c.t+y*a,c.z));K.S.push({P:V,lo:c.z0||0});K.BX.push({P:[[c.s-a*.8,c.t-a*.86],[c.s+a*.8,c.t-a*.86],[c.s+a*.8,c.t+a*.86],[c.s-a*.8,c.t+a*.86]].map(p=>K.Fr.W3(p[0],p[1],0)),h0:c.z0||0,h1:c.z,a:4*a*a*.6});K.F.push({P:V,n:[0,0,1],col:'#888'},{P:CDRHV.map(([x,y])=>K.Fr.W3(c.s+x*a,c.t+y*a,c.z0||0)),n:[0,0,-1],col:'#888'})}return K}
const CDRPC=['#332e39','#3a3540','#453f4b','#635b68','#746c7a','#5e5663'],cdrTopTones=['#8d8490','#989099','#a49ca6'];
// the columns L (each with its middle x, y on the ground) as one sees them: sides, joints, cracks, tops with ash. o.t: colours of the tops; o.c: of the sides
function cdrPrisms(g,c,pr,L,a,o={}){const Q=L.slice().sort((p,q)=>((q.x-c.x)**2+(q.y-c.y)**2)-((p.x-c.x)**2+(p.y-c.y)**2)),C=o.c||CDRPC,T=o.t||cdrTopTones;for(const e of Q){const z0=e.z0||0,U=CDRHV.map(([x,y])=>pr(e.x+x*a,e.y+y*a,e.z)),D=CDRHV.map(([x,y])=>pr(e.x+x*a,e.y+y*a,z0)),h=k=>cdrH(Math.round(e.x),Math.round(e.y),k+8420),J=[];
  for(let s=0;s<6;s++){const n=(s+1)%6,N=CDRHN[s];if((c.x-e.x-N[0]*a*.866)*N[0]+(c.y-e.y-N[1]*a*.866)*N[1]<=0)continue;const q=[U[s],U[n],D[n],D[s]];g.fillStyle=pcSh(C[s],.94+h(s)*.12);g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();g.fillStyle='rgba(18,10,20,.26)';const m=(p,r,k)=>[p[0]+(r[0]-p[0])*k,p[1]+(r[1]-p[1])*k],A=m(U[s],D[s],.55),B=m(U[n],D[n],.55);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(D[n][0],D[n][1]);g.lineTo(D[s][0],D[s][1]);g.closePath();g.fill();J.push([U[s],D[s]],[U[n],D[n]]);const k=Math.max(2,Math.round((e.z-z0)/34));for(let i=1;i<k;i++){const v=(i+(h(i*7+3)-.5)*.6)/k;J.push([m(U[s],D[s],v),m(U[n],D[n],v),1])}}
  g.lineWidth=1;g.strokeStyle='rgba(20,14,24,.72)';g.beginPath();for(const j of J){g.moveTo(j[0][0],j[0][1]);g.lineTo(j[1][0],j[1][1])}g.stroke();g.strokeStyle='rgba(190,178,200,.24)';g.beginPath();for(const j of J)if(j[2]){g.moveTo(j[0][0],j[0][1]+1);g.lineTo(j[1][0],j[1][1]+1)}g.stroke();
  g.fillStyle=T[Math.floor(h(11)*T.length)];g.beginPath();U.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();const M=pr(e.x,e.y,e.z),k=(U[2][0]-U[5][0])/(2*a);g.fillStyle='rgba(60,50,66,.30)';for(let i=0;i<5;i++)g.fillRect(Math.round(M[0]+(h(20+i)-.5)*a*1.2*k),Math.round(M[1]+(h(30+i)-.5)*a*1.1*k),2,2);g.fillStyle='rgba(228,220,232,.34)';for(let i=0;i<4;i++)g.fillRect(Math.round(M[0]+(h(40+i)-.5)*a*1.2*k),Math.round(M[1]+(h(50+i)-.5)*a*1.1*k),3,1);
  g.strokeStyle='rgba(226,216,232,.62)';g.lineWidth=1.1;g.stroke()}}
// a model of nothing but columns
function cdrPrismModel(v,L,a,H_,o){const K=pvpKit(v,0);cdrPrismKit(K,L,a);const M=K.done(H_),E=L.map(c=>{const p=K.Fr.W3(c.s,c.t,0);return{x:p[0],y:p[1],z:c.z,z0:c.z0||0}});M.draw=(g,c,Z,pr)=>cdrPrisms(g,c,pr,E,a,o);return M}
// ================= the points of the crown =================
// a group of basalt columns that stands by itself: seven to nine of them, the tallest in the middle
const CDRCB={h:[118,150]};
function cdrColM(v){const h=(a,b)=>cdrH(Math.round(v.x)+a*7,Math.round(v.y)+b*13,8401),a=11.6,dx=a*1.5,dy=a*1.7320508,vr=v.o&&v.o.vr!=null?+v.o.vr:h(0,1),Hm=CDRCB.h[0]+(CDRCB.h[1]-CDRCB.h[0])*vr,L=[];
 for(const[i,j]of[[0,0],[1,-.5],[-1,-.5],[1,.5],[-1,.5],[0,1],[0,-1],[2,0],[-2,0]]){const far=Math.abs(i)+Math.abs(j)*1.1;if(far>1.8&&h(i+4,j*2+3)<.3)continue;L.push({s:i*dx,t:j*dy,z:Math.round(Hm*(far<.5?1:far<1.4?.60+.36*h(i+3,j*2+5):.18+.42*h(i+6,j*2+9)))})}
 return cdrPrismModel(v,L,a,Hm)}
s5Own('volcano',{cdrcol:[cdrColM,0,{c:[0,0,30],s:1}]});
spReg('cdrcol',{n:'Standing basalt columns (cover)',cat:'island',m:v=>cdrColM(v),d:0,w:86,h:150,c:0});
let CDRCOL=[];CDRMKS.push((K,d)=>{CDRCOL=(d.obj||[]).filter(o=>o.k=='cdrcol').map(o=>({x:o.x,y:o.y,r:34,h:Math.round(CDRCB.h[0]+(CDRCB.h[1]-CDRCB.h[0])*(o.vr!=null?+o.vr:.5)),o}))});
