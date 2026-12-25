//# world/s5-cinder-5.js — Cinder Crown (map 26), fifth part: the pieces: the standing columns (the points of the crown), the research station, bridges, crystals, vents, signs (Dec 25, 2026)
// ================= the points of the crown =================
// a group of basalt columns that stands by itself: seven to nine of them, the tallest in the middle
const CDRCB={h:[116,150]};
function cdrColM(v){const K=pvpKit(v,0),h=(a,b)=>pvHash(Math.round(v.x)+a*7,Math.round(v.y)+b*13,8401),a=11.4,dx=a*1.5,dy=a*1.7320508,vr=v.o&&v.o.vr!=null?+v.o.vr:h(0,1),Hm=CDRCB.h[0]+(CDRCB.h[1]-CDRCB.h[0])*vr,L=[];
 for(const[i,j]of[[0,0],[1,-.5],[-1,-.5],[1,.5],[-1,.5],[0,1],[0,-1],[2,0],[-2,0]]){const far=Math.abs(i)+Math.abs(j)*1.1;if(far>1.8&&h(i+4,j*2+3)<.3)continue;L.push({s:i*dx,t:j*dy,z:Math.round(Hm*(far<.5?1:far<1.4?.62+.34*h(i+3,j*2+5):.18+.42*h(i+6,j*2+9)))})}
 // far ones first; each: six sides, joints, cracks, its top with ash on it
 L.sort((p,q)=>p.t-q.t||p.z-q.z);const top=cdrColTop();for(const c of L){const V=CDRHV.map(([x,y])=>[c.s+x*a,c.t+y*a]);
  for(let s=0;s<6;s++){const A=V[s],B=V[(s+1)%6],N=CDRHN[s],col=['#3a3540','#3f3a45','#4a4450','#6b6370','#7a7280','#665e6c'][s],tone=1+(h(c.s+s,c.t)-.5)*.14,W3=K.Fr.W3;const tx=cdrColSide(s,Math.floor(h(c.s,s)*3));K.F.push({P:[W3(A[0],A[1],0),W3(B[0],B[1],0),W3(B[0],B[1],c.z),W3(A[0],A[1],c.z)],n:K.Fr.V3(N[0],N[1],0),col:pcSh(col,tone),tex:tx,O:W3(A[0],A[1],c.z),Ua:pvvMul([B[0]-A[0],B[1]-A[1],0],1/tx.width),Va:[0,0,-150/tx.height]})}
  K.F.push({P:V.map(p=>K.Fr.W3(p[0],p[1],c.z)),n:[0,0,1],col:'#8a818d',tex:top,O:K.Fr.W3(c.s-a,c.t-a,c.z),Ua:pvvMul(K.Fr.V3(2*a,0,0),1/top.width),Va:pvvMul(K.Fr.V3(0,2*a,0),1/top.height)});
  K.S.push({P:V.map(p=>K.Fr.W3(p[0],p[1],c.z)),lo:0});K.BX.push({P:[[c.s-a*.8,c.t-a*.86],[c.s+a*.8,c.t-a*.86],[c.s+a*.8,c.t+a*.86],[c.s-a*.8,c.t+a*.86]].map(p=>K.Fr.W3(p[0],p[1],0)),h0:0,h1:c.z,a:4*a*a*.6});K.layer()}
 return K.done(Hm)}
const cdrColSide=(s,k)=>cdrTx('colside|'+s+'|'+k,12,150,(q,w,h)=>{const C=[['#37323d','#3d3843'],['#3e3944','#454049'],['#48424e','#514b57'],['#645c69','#6d6572'],['#746c7a','#7e7684'],['#5f5765','#68606e']][s];for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)spR(q,pvHash(x+k*40,y,8405+s)<.5?C[0]:C[1],x,y,2,2);for(let i=0;i<5;i++){const y=Math.floor((i+.2+pvHash(i,k,8411)*.7)*h/5);spR(q,'#231e29',0,y,w,1);spR(q,pcSh(C[1],1.22),0,y+1,w,1)}spR(q,'#1f1a25',0,0,1,h);spR(q,pcSh(C[1],1.12),1,0,1,h);spR(q,'#1f1a25',w-1,0,1,h);const G=q.createLinearGradient(0,h*.45,0,h);G.addColorStop(0,'rgba(18,10,18,0)');G.addColorStop(1,'rgba(18,10,18,.42)');q.fillStyle=G;q.fillRect(0,0,w,h)});
const cdrColTop=()=>cdrTx('coltop',22,22,(q,w)=>{for(let y=0;y<w;y+=2)for(let x=0;x<w;x+=2){const u=pvHash(x,y,8407);spR(q,u<.3?'#8d8490':u<.8?'#989099':'#a49ca6',x,y,2,2)}q.strokeStyle='#4b444f';q.lineWidth=1;q.beginPath();cdrHexTo(q,11,11,10.6);q.stroke();q.strokeStyle='rgba(210,200,214,.5)';q.beginPath();cdrHexTo(q,11,11.4,9);q.stroke()});
s5Own('volcano',{cdrcol:[cdrColM,0,{c:[0,0,30],s:1}]});
spReg('cdrcol',{n:'Standing basalt columns (cover)',cat:'island',m:v=>cdrColM(v),d:0,w:86,h:150,c:0});
let CDRCOL=[];CDRMKS.push((K,d)=>{CDRCOL=(d.obj||[]).filter(o=>o.k=='cdrcol').map(o=>({x:o.x,y:o.y,r:34,h:Math.round(CDRCB.h[0]+(CDRCB.h[1]-CDRCB.h[0])*(o.vr!=null?+o.vr:.5)),o}))});
