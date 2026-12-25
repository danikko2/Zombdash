//# world/raid-doors.js — doors that open, close, lock and seal while a map is played (raids) (Dec 25, 2026)
//# Eight pieces (props of a map file, x and y the middle of the opening on the wall's line, a quarter turn at a time): rdoor (steel, 96 wide), rblast and rblast2 (two halves with teeth, 160 and 224), rshut and rshut2
//# (roller shutters, 128 and 192), rglass and rglass2 (laboratory glass, 96 and 160: it breaks), rcell (bars, 64). The wall has a GAP as wide as the door; the piece brings its own posts, lintel (its text is the sign on it)
//# and lamps: red locked, amber opens when one comes or presses, green open. They stand open on every map until somebody shuts them (raid/raid.js does, by the plan). While a map is played:
//#   raidDoors()            all of this map (HS.RDO), or []        raidDoor(id | piece | door)   one of them: {o, id, K, w, hz, x, y, k 0 shut … 1 open, to, lock, seal, T}
//#   raidOpen(d, s) raidShut(d, s)   sets it going (s: seconds, 0 at once)       raidLock(d, 1 | 0)   its lamp, and whether it opens for anybody
//#   raidDoorsTick(dt)      moves them: solid exactly where the leaf is; nobody is ever cut: who stands in it holds it a moment, then is pushed clear
//#   raidDoorSmash(d, dir)  a boss goes through it: it is out of its frame for good
const RAIDDK={
 rdoor:{w:96,T:.55,m:'side',n:'Steel door (raid)'},
 rblast:{w:160,T:1.15,m:'two',n:'Blast door, two halves (raid)'},
 rblast2:{w:224,T:1.5,m:'two',n:'Blast door, wide (raid)'},
 rshut:{w:128,T:1.25,m:'up',n:'Roller shutter (raid)'},
 rshut2:{w:192,T:1.5,m:'up',n:'Roller shutter, wide (raid)'},
 rglass:{w:96,T:.42,m:'side',gl:1,n:'Laboratory glass door (raid)'},
 rglass2:{w:160,T:.5,m:'two',gl:1,n:'Laboratory glass door, wide (raid)'},
 rcell:{w:64,T:.6,m:'side',bars:1,n:'Cell door, bars (raid)'}},RAIDDH=82,RAIDDT=103;   // the opening's height, the lintel's top
const RAIDCL={r:'#ff3b2a',a:'#ffb02e',g:'#4dff7a',x:'#3a3d44'};
// a piece of this map that shows another state now: its kept pictures are thrown away
const raidPcNew=m=>{if(!m)return;m._pcs=null;m._phF=null;m._ph=null;m._do=null;m._sol=null;m._dim=null};
// ---------- the doors of the map that is played ----------
function raidDoors(){if(typeof HS=='undefined'||!HS||!HS.CM)return[];if(HS.RDO)return HS.RDO;const L=HS.RDO=[];L.by=new Map();L.ob=new Map();
 for(const o of CMOB||[]){const K=!o.dc&&!o.fx&&!o.veh&&RAIDDK[o.k];if(!K)continue;const hz=Math.abs(Math.cos((o.r||0)*Math.PI/180))>.5,wt=raidWallT(o,K,hz),D={o,id:o.id,K,w:K.w,hz,x:o.x,y:o.y,wt,k:1,to:1,T:K.T,lock:0,seal:0,dl:0,ht:0,B:[],brk:0,smash:0,pc:null};L.push(D);L.by.set(o.id,D);L.ob.set(o,D)}
 const V=HS.PV;if(V)for(const q of V.PP){const D=q.src&&L.ob.get(q.src);if(D)D.pc=q}return L}
const raidDoor=d=>d==null?null:typeof d=='string'?raidDoors().by.get(d)||null:d.K?d:raidDoors().ob.get(d)||null;
// how thick the wall is that the door stands in (its neighbours at both ends of the opening)
function raidWallT(o,K,hz){const W=(typeof PVMD!='undefined'&&PVMD&&PVMD.walls)||(HS&&HS.PV&&HS.PV.W||[]).map(w=>w.w).filter(Boolean),h=K.w/2;let t=0;for(const w of W){if(!w||!(w.w>0))continue;const s=CMWI[w.s];if(s&&s.walk)continue;
  if(hz){if(w.y<=o.y&&w.y+w.h>=o.y&&(Math.abs(w.x+w.w-(o.x-h))<9||Math.abs(w.x-(o.x+h))<9))t=Math.max(t,Math.min(w.h,w.w,24))}else if(w.x<=o.x&&w.x+w.w>=o.x&&(Math.abs(w.y+w.h-(o.y-h))<9||Math.abs(w.y-(o.y+h))<9))t=Math.max(t,Math.min(w.w,w.h,24))}return t||16}
// ---------- moving ----------
function raidDoorSet(D,k){D.k=k;raidDoorBox(D);raidPcNew(D.pc);if(D.li)raidDoorLit(D)}
function raidOpen(d,s){const D=raidDoor(d);if(!D||D.smash)return;if(s===0){D.to=1;D.dl=0;raidDoorSet(D,1);raidDoorGrid(D);return}if(D.to===1)return;D.to=1;D.dl=.12;D.T=s||D.K.T;raidPcNew(D.pc);sfx(D.K.m=='up'?'rdroll':D.K.gl?'rdglass':D.K.bars?'rdcell':D.K.w>100?'rdblast':'rdoor',D.x,D.y,1)}
function raidShut(d,s){const D=raidDoor(d);if(!D||D.smash||D.brk)return;if(s===0){D.to=0;D.dl=0;raidDoorSet(D,0);raidDoorGrid(D);return}if(D.to===0)return;D.to=0;D.dl=.12;D.ht=0;D.T=s||D.K.T;raidPcNew(D.pc);sfx(D.K.m=='up'?'rdroll':D.K.gl?'rdglass':D.K.bars?'rdcell':D.K.w>100?'rdblast':'rdoor',D.x,D.y,1)}
function raidLock(d,v){const D=raidDoor(d);if(!D||D.lock===(v?1:0))return;D.lock=v?1:0;raidPcNew(D.pc);if(!v)sfx('rdunl',D.x,D.y,.8)}
const raidLamp=D=>D.smash?'x':D.to===1?'g':D.lock||D.seal?'r':'a';
// the solid part of it: the leaf as it stands (the feet of a wall: world/feet-collision.js). On the grid zombies walk by it is shut below the middle and open above it
function raidDoorBox(D){const old=D.B;D.B=[];if(!D.smash&&!D.brk&&D.k<.999){const h=D.w/2,s=D.w*(1-D.k),fl=D.K.bars?2:1,L=D.K.m=='up'?(D.k<.74?[[-h,h]]:[]):D.K.m=='two'?[[-h,-h+s/2],[h-s/2,h]]:[[h-s,h]],e=2;
  for(const[a,b]of L){if(b-a<1)continue;const t=D.wt/2,q=raidDoorAx(D),A=a<=-h+.1?a-e:a,Z=b>=h-.1?b+e:b;let r;if(D.hz){const x0=q>0?D.x+A:D.x-Z;r=[x0,D.y-t-11,Z-A,Math.max(4,D.wt+4),fl];r.b0=[x0,D.y-t,Z-A,D.wt]}else{const y0=q>0?D.y+A:D.y-Z;r=[D.x-t,y0-14,D.wt,Z-A+14,fl];r.b0=[D.x-t,y0,D.wt,Z-A]}if(!(HS&&HS.FT)){r[0]=r.b0[0];r[1]=r.b0[1];r[2]=r.b0[2];r[3]=r.b0[3]}r.rdo=D;if(D.K.gl)r.po=raidGlassPo(D);D.B.push(r)}}
 if(old.length||D.B.length){for(const b of old){const i=WL.indexOf(b);if(i>=0)WL.splice(i,1)}for(const b of D.B)WL.push(b);wlAt.B=null}}
// which way its own s runs on the map: +1 east or south
const raidDoorAx=D=>{const a=((Math.round((D.o.r||0)/90)%4)+4)%4;return a==0||a==1?1:-1};
function raidDoorGrid(D){if(typeof tmGrid!='function')return;const h=D.w/2+4;tmGrid([D.hz?[D.x-h,D.y-26,h*2,44]:[D.x-22,D.y-h-14,44,h*2+20]])}
// who stands where the leaf wants to go
function raidDoorIn(D,k){const h=D.w/2,s=D.w*(1-k),q=raidDoorAx(D),L=D.K.m=='up'?(k<.76?[[-h,h]]:[]):D.K.m=='two'?[[-h,-h+s/2],[h-s/2,h]]:[[h-s,h]],out=[];if(!L.length||k>=.999)return out;
 for(const e of PL.concat(zs)){if(!e||e.dead||e.hp!=null&&e.hp<=0||e.alt>4||e.und)continue;const r=e.pi!=null||e.t==null?9:Math.min(ZT[e.t]&&ZT[e.t].r||10,30),u=(D.hz?e.x-D.x:e.y+8-D.y)*q,v=D.hz?e.y+7-D.y:e.x-D.x;if(Math.abs(v)<D.wt/2+r-1&&L.some(([a,b])=>u>a-r+2&&u<b+r-2))out.push([e,v,r])}return out}
function raidDoorTick(D,dt){if(D.dl>0){D.dl-=dt;return}const k0=D.k,st=dt/Math.max(.05,D.T);if(D.to===1){D.k=Math.min(1,D.k+st)}
 else{const k1=Math.max(0,D.k-st),I=raidDoorIn(D,k1);if(I.length){D.ht+=dt;if(D.ht>RAIDN.hold)for(const[e,v,r]of I){const sd=D.in!=null&&(e.pi!=null||e.t==null)?D.in:v>=0?1:-1,go=Math.min(260*dt,D.wt/2+r+2-v*sd);if(D.hz)e.y+=sd*go;else e.x+=sd*go}if(D.ht<2.4)return}D.k=k1}
 raidDoorBox(D);raidPcNew(D.pc);if(D.li)raidDoorLit(D);if((k0<.5)!==(D.k<.5)||D.k===0||D.k===1)raidDoorGrid(D);
 if(D.k===D.to){D.ht=0;const big=D.w>100;sfx(D.to?'rdend':'rdthud',D.x,D.y,big?1.2:.8);if(!D.to){if(big&&PL.some(p=>Math.hypot(p.x-D.x,p.y-D.y)<420))shk=Math.max(shk,.16);const n=big?14:7;for(let i=0;i<n;i++){const u=(Math.random()-.5)*D.w,s=Math.random()<.5?-1:1;pt.push({x:D.hz?D.x+u:D.x+s*10,y:D.hz?D.y+s*8:D.y+u,vx:D.hz?rnd(-14,14):s*rnd(20,60),vy:D.hz?s*rnd(16,46):rnd(-14,14),l:rnd(.3,.6),c:i%2?'#8d877c':'#b9b2a4'})}for(const e of PL.concat(zs))if(e&&!e.dead&&!(e.alt>4)&&Math.hypot(e.x-D.x,e.y-D.y)<D.w)push(e,e.t==null||e.pi!=null?9:Math.min(ZT[e.t].r,22))}}}
function raidDoorsTick(dt){const L=HS&&HS.RDO;if(!L)return;for(const D of L)if(D.k!==D.to)raidDoorTick(D,dt)}
// out of its frame: a boss came through, or its glass is broken
function raidDoorSmash(d,dir){const D=raidDoor(d);if(!D||D.smash||D.k>.98&&D.to===1)return;D.smash=1;D.k=D.to=1;raidDoorBox(D);raidDoorGrid(D);raidPcNew(D.pc);if(D.li)raidDoorLit(D);sfx(D.K.gl?'encShatter':'prtbang',D.x,D.y,1.2);shk=Math.max(shk,.35);const C=D.K.gl?['#dff2f8','#b8dae6','#ffffff']:['#8f949c','#5a5e66','#d8a82a'];for(let i=0;i<34;i++){const u=(Math.random()-.5)*D.w,a=(dir==null?Math.random()*6.283:dir+rnd(-.7,.7)),v=rnd(60,260);pt.push({x:D.x+(D.hz?u:0),y:D.y+(D.hz?0:u)-20*Math.random(),vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.3,.8),c:C[i%3]})}}
// laboratory glass: three or four shots and it is gone. While the door is locked it holds (or one would shoot one's way past a task), unless the plan says brk: 1; hard: 1 = it never breaks
const raidGlassPo=D=>D.gp||(D.gp={raid:D,n:0});
{const p0=typeof prHit=='function'?prHit:null;if(p0)prHit=function(o,b){if(o&&o.raid){const D=o.raid;if(D.brk||D.smash)return;if(D.hardGl||(D.lock||D.seal)&&!D.soft){sfx('armor',D.x,D.y,.5);return}o.n+=b&&b.d>0?b.d:1;sfx('glass',D.x,D.y,.6);if(o.n>=(D.gh||6)){D.brk=1;raidDoorSmash(D,b?Math.atan2(b.vy,b.vx):null);if(typeof raidEv=='function')raidEv('glass',D.id)}return}return p0.apply(this,arguments)}}
// ---------- how they look ----------
const RAIDDP={st:'#6f7770',sd:'#4b524d',dk:'#22262a',yl:'#d9a92e',bk:'#17181b',rib:'#59605a',lt:'#9aa39b',gl:'#cfd6d2'};
function raidStripes(q,x,y,w,h,n=9){q.save();q.beginPath();q.rect(x,y,w,h);q.clip();q.fillStyle=RAIDDP.yl;q.fillRect(x,y,w,h);q.fillStyle=RAIDDP.bk;for(let i=-Math.ceil(h/n)-2;i<w/n+2;i+=2){q.beginPath();q.moveTo(x+i*n,y+h);q.lineTo(x+(i+1)*n,y+h);q.lineTo(x+(i+1)*n+h,y);q.lineTo(x+i*n+h,y);q.closePath();q.fill()}q.restore()}
const raidHs=(a,b,c=0)=>{let h=Math.imul(a*374761393+b*668265263+c*2147483647|0,1274126177);h^=h>>>13;h=Math.imul(h,1103515245);return((h^h>>>16)>>>0)/4294967296};
// a steel leaf, front or back, 2 px a unit
function raidLeafTx(w,num,big){return whTx('rdleaf|'+w+'|'+num+'|'+(big||0),w*2,RAIDDH*2,(q)=>{q.scale(2,2);const H=RAIDDH,R=(c,x,y,a,b)=>spR(q,c,x,y,a,b);R(RAIDDP.bk,0,0,w,H);R(RAIDDP.st,1,1,w-2,H-1);R(pcSh(RAIDDP.st,1.18),1,1,w-2,1.5);
  for(let i=0;i<w*.9;i++)R(i%2?'rgba(255,255,240,.05)':'rgba(10,14,12,.07)',raidHs(i,1,w)*w,raidHs(i,2,w)*H,2+raidHs(i,3,w)*12,1);
  // ribs across, a plate in the middle, bolts
  for(const y of[14,30,50]){R(RAIDDP.sd,2,y+4,w-4,1.5);R(RAIDDP.lt,2,y,w-4,1);R(pcSh(RAIDDP.st,1.08),2,y+1,w-4,3)}for(let x=6;x<w-3;x+=13)for(const y of[8,40,60]){R(RAIDDP.sd,x,y,2,2);R(RAIDDP.lt,x,y,1,1)}
  raidStripes(q,1,H-15,w-2,11,8);R(RAIDDP.bk,1,H-4,w-2,3);R('rgba(10,10,12,.35)',1,H-16,w-2,1);
  if(num){q.font='bold 24px "Arial Narrow",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle='rgba(233,232,220,.72)';q.fillText(num,w/2,40);q.fillStyle=RAIDDP.st;for(let i=0;i<26;i++)q.fillRect(w/2-16+raidHs(i,5,w)*32,29+raidHs(i,6,w)*22,1.6,1)}
  for(let i=0;i<9;i++){const x=raidHs(i,7,w)*w,y=raidHs(i,8,w)*46;R('rgba(96,58,34,.35)',x,y,1.6,6+raidHs(i,9,w)*22)}})}
function raidGlassTx(w){return whTx('rdglass|'+w,w*2,RAIDDH*2,q=>{q.scale(2,2);const H=RAIDDH;spR(q,'rgba(176,226,214,.20)',0,0,w,H);q.fillStyle='rgba(255,255,255,.13)';for(const[x,b]of[[w*.12,w*.2],[w*.42,w*.08]]){q.beginPath();q.moveTo(x,H);q.lineTo(x+b,H);q.lineTo(x+b+34,0);q.lineTo(x+34,0);q.fill()}
  spR(q,'rgba(235,248,244,.55)',0,36,w,2.5);spR(q,'rgba(235,248,244,.4)',0,41,w,1.2);for(const[x,y,a,b]of[[0,0,3,H],[w-3,0,3,H],[0,0,w,3],[0,H-7,w,7]]){spR(q,'#8b949c',x,y,a,b);spR(q,'#c3cad0',x,y,a>b?a:1,a>b?1:b)}spR(q,'#e9efec',w-13,44,3,16);spR(q,'#5d656d',w-10,44,1,16)})}
function raidBarsTx(w){return whTx('rdbars|'+w,w*2,RAIDDH*2,q=>{q.scale(2,2);const H=RAIDDH;for(let x=3;x<w;x+=9){spR(q,'#14161a',x-.6,0,4.2,H);spR(q,'#737b82',x,0,3,H);spR(q,'#aab2b8',x,0,1,H)}for(const y of[2,34,H-8]){spR(q,'#14161a',0,y-.6,w,6.2);spR(q,'#666e75',0,y,w,5);spR(q,'#9aa2a8',0,y,w,1)}spR(q,'#14161a',w-17,30,15,18);spR(q,'#5b636a',w-16,31,13,16);spR(q,'#d9b64a',w-11,37,3,3);spR(q,'#14161a',w-10,39,1,4)})}
function raidSlatTx(w){return whTx('rdslat|'+w,w*2,RAIDDH*4,q=>{q.scale(2,2);const H=RAIDDH*2;for(let y=0;y<H;y+=6){spR(q,'#7d8580',0,y,w,6);spR(q,'#a4aca6',0,y,w,1.2);spR(q,'#4e5551',0,y+4.6,w,1.4)}for(let i=0;i<w;i++)spR(q,i%2?'rgba(255,255,250,.05)':'rgba(10,12,12,.08)',raidHs(i,1,w+9)*w,Math.floor(raidHs(i,2,w+9)*H/6)*6+1,3+raidHs(i,3,w+9)*14,3)})}
function raidSignTx(w,h,tx,gl){return whTx('rdsign|'+w+'|'+h+'|'+(tx||'')+'|'+(gl?1:0),w*2,h*2,q=>{q.scale(2,2);const b=gl?'#aab3b6':RAIDDP.sd,l=gl?'#dfe6e6':RAIDDP.st;spR(q,RAIDDP.bk,0,0,w,h);spR(q,b,1,1,w-2,h-2);spR(q,l,1,1,w-2,2);spR(q,pcSh(b,.8),1,h-3,w-2,2);if(!gl){raidStripes(q,1,h-5,w-2,3.4,5)}for(let x=4;x<w-2;x+=(w-8)/Math.max(2,Math.round(w/26)))spR(q,pcSh(b,.65),x,4,1.6,1.6);
  if(tx){const k=Math.min(2,Math.max(1,Math.floor((w-44)/(String(tx).length*4)))),tw=String(tx).length*4*k+8;spR(q,'#101214',w/2-tw/2,(h-5)/2-k*2.5-2.5,tw,k*5+6);spPix(q,tx,w/2,(h-5)/2-k*2.5+.5,gl?'#d8f3ea':'#f1e7c8',k,'c')}})}
// one door as it stands: k open, l its lamp
function raidDoorKit(v,Kd,k,l,smash){if(Kd.look){const M=Kd.look(v,k,l,smash);M.lampAt=M.lampAt||[];return M}const K=pvpKit(v,0),{W3,V3}=K.Fr,hw=Kd.w/2,wt=v.rwt||16,F=wt/2+3,o=v.o||{},H=RAIDDH,gl=!!Kd.gl,col=gl?'#b9c1c4':'#666d68',cs=gl?'#8d969a':'#474d49',P2=2*hw,th=gl?2:Kd.bars?2:4;
 const face=(s0,s1,t,h0,h1,sg,tx,u0,top,x)=>{// a flat picture on the leaf's front (sg 1) or back (-1): u0 where its left edge lies (seen from the front), top its upper edge
   const P=sg>0?[W3(s0,t,h0),W3(s1,t,h0),W3(s1,t,h1),W3(s0,t,h1)]:[W3(s1,t,h0),W3(s0,t,h0),W3(s0,t,h1),W3(s1,t,h1)];return{P,n:V3(0,sg,0),col:RAIDDP.st,tex:tx,bare:1,O:W3(u0,t,top),Ua:V3(.5*sg,0,0),Va:[0,0,-.5],...x}};
 const leaf=()=>{if(smash){// what is left of it: torn edges in the frame, plates on the floor beside it
    if(!gl)for(const s of[-1,1])K.box(s<0?-hw:hw-9,s<0?-hw+9:hw,-3,3,0,s<0?46:30,RAIDDP.lt,RAIDDP.sd);return}
  if(Kd.m=='up'){const h0=k*(H-9);if(h0>=H-1)return;const tx=raidSlatTx(P2);for(const sg of[1,-1])K.F.push(face(-hw,hw,sg*th,h0+6,H,sg,tx,-hw*sg,H+h0));K.box(-hw,hw,-th-1.5,th+1.5,h0,h0+7,'#d9b13a','#a98420',{long:whTx('rdbar|'+P2,P2,7,(q,w,h)=>raidStripes(q,0,0,w,h,7))});K.hide([[-hw,-th],[hw,-th],[hw,th],[-hw,th]].map(p=>W3(p[0],p[1],0)),h0,H);return}
  const parts=Kd.m=='two'?[[-hw-hw*k,-hw*k,-1],[hw*k,hw+hw*k,1]]:[[-hw+P2*k,hw+P2*k,0]];for(const[a,b,sd]of parts){const s0=Math.max(-hw,a),s1=Math.min(hw,b);if(s1-s0<.6)continue;const w=b-a,tx=gl?raidGlassTx(w):Kd.bars?raidBarsTx(w):raidLeafTx(w,sd>=0&&o.tx&&/^[0-9]{1,2}$/.test(o.tx)?o.tx:'',Kd.w>100?1:0);
   const teeth=sd&&!gl&&k<.995;for(const sg of[1,-1]){const f=face(s0,s1,sg*th,0,H,sg,tx,sg>0?a:b,H);if(teeth){// the two halves meet in teeth
      const e=sd<0?s1:s0,Q=[],n=5;for(let i=0;i<=n;i++){const h=H*i/n;Q.push([e+(i%2?5:-5),h])}const E=Q.map(([s,h])=>W3(s,sg*th,h)),A=sd<0?s0:s1,o0=W3(A,sg*th,0),o1=W3(A,sg*th,H);f.P=[o0,...E,o1]}
     K.F.push(f)}
   const ed=(s,n)=>K.F.push({P:n<0?[W3(s,-th,0),W3(s,th,0),W3(s,th,H),W3(s,-th,H)]:[W3(s,th,0),W3(s,-th,0),W3(s,-th,H),W3(s,th,H)],n:V3(n,0,0),col:gl?'#c3cad0':Kd.bars?'#737b82':RAIDDP.lt});if(a>-hw+.5)ed(a+(teeth?-3:0),-1);if(b<hw-.5)ed(b+(teeth?3:0),1);
   if(!gl&&!Kd.bars)K.hide([[s0,-th],[s1,-th],[s1,th],[s0,th]].map(p=>W3(p[0],p[1],0)),0,H)}};
 const post=s=>{const a=s<0?-hw-8:hw,b=a+8,tx=gl?null:whTx('rdpost|'+F,16,H*2,(q,w,h)=>{spR(q,RAIDDP.bk,0,0,w,h);spR(q,RAIDDP.st,1,0,w-2,h);raidStripes(q,3,h-62,w-6,56,8);spR(q,RAIDDP.lt,1,0,1.5,h)});K.box(a,b,-F,F,0,H,col,cs,tx?{long:tx}:null)};
 const V=!!v.o&&Math.abs(Math.sin(v.a))>.5,far=V?(Math.sin(v.a)>0?-1:1):0;if(V){post(far);K.layer();leaf();K.layer();post(-far)}else{leaf();K.layer();post(-1);post(1)}K.layer();
 const sg=raidSignTx(P2+18,RAIDDT-H,o.tx&&!/^[0-9]{1,2}$/.test(o.tx)?o.tx:'',gl);whBox(K,-hw-9,hw+9,-F-1,F+1,H,RAIDDT,gl?'#c9d1d3':'#7b827c',cs,{pt:sg,nt:sg});K.layer();
 // its lamps: one at each end of the lintel, on both sides
 const c=RAIDCL[l]||RAIDCL.x;for(const s of[-hw+5,hw-5])for(const t of[-1,1])K.box(s-3.6,s+3.6,t<0?-F-3.4:F+1,t<0?-F-1:F+3.4,H+8,H+15,pcSh(c,.8),c);
 const M=K.done(RAIDDT+1);M.lampAt=l=='x'?[]:[-hw+5,hw-5].map(s=>{const p=W3(s,F+3,H+11);return[p[0],p[1],p[2],c,15]});return M}
function raidDoorModel(v){const o=v.o||{},Kd=RAIDDK[v.k||o.k];if(!Kd)return null;if(v.flat){const M=raidDoorKit(v,Kd,0,'a',0);M.shadow=()=>{};return M}
 const hz=Math.abs(Math.cos(v.a))>.5;v={...v,rwt:raidWallT(o,Kd,hz)};const C=new Map(),of=()=>{const L=HS&&HS.RDO;return L&&L.ob.get(o)||null},at=()=>{const D=of(),q=D?Math.round(D.k*26):26,l=D?raidLamp(D):'g',sm=D&&D.smash?1:0,key=q+l+sm;let m=C.get(key);if(!m){if(C.size>64)C.clear();m=raidDoorKit(v,Kd,q/26,l,sm);C.set(key,m)}return m};
 const M=Object.assign({},raidDoorKit(v,Kd,.5,'g',0),{shadow:()=>{},shD:null,wm:1,wh:1,pf:null,draw:(g,c,Z,pr)=>at().draw(g,c,Z,pr)});for(const k of['BX','RX','HX'])Object.defineProperty(M,k,{get:()=>at()[k],set(){},enumerable:true,configurable:true});
 Object.defineProperty(M,'live',{get:()=>{const D=of();return!!D&&D.k!==D.to&&!(D.dl>0)}});Object.defineProperty(M,'lamps',{get:()=>at().lampAt});return M}
// a map's own kind of door (a shelf one pushes aside, a rock): raidDoorKind('dzrshelf', {w: the opening, T: seconds, m: 'side' | 'two' | 'up' how its solid part goes, n: name, look: (v, k 0 shut … 1 open, lamp) → pvpKit(v,0)…done(H)}).
// Everything else (state, solid part, plan entry, who opens it) is as with the others. v.rwt is the wall's thickness
function raidDoorKind(k,K){RAIDDK[k]=K;raidDoorReg(k)}
function raidDoorReg(k){const K=RAIDDK[k];spReg(k,{n:K.n,cat:'raid',m:v=>{try{return raidDoorModel({...v,k})}catch(e){raidSay0('door '+k,e);return null}},d:0,w:K.w+24,h:RAIDDT+22,c:0,txt:24,dt:''})}
for(const k in RAIDDK)raidDoorReg(k);
for(const f of RAIDLATER.splice(0))try{f()}catch(e){raidSay0('later',e)}
const raidSaid0=new Set();function raidSay0(k,e){if(raidSaid0.has(k))return;raidSaid0.add(k);try{console.warn('raid: '+k,e&&(e.stack||e.message)||e)}catch(x){}}
// ---------- their sounds ----------
Object.assign(SF,{
 rdoor:(t,d)=>{noise(t,.5,.3,d,'bandpass',900,520,2,.02);osc('sawtooth',62,58,t,.5,.2,d,.02);osc('square',190,170,t,.05,.18,d,.002);return .55},
 rdblast:(t,d)=>{osc('square',120,118,t,.08,.2,d,.002);osc('sawtooth',44,40,t+.1,1.1,.2,d,.06);noise(t+.1,1.1,.16,d,'lowpass',500,320,2,.05);for(let i=0;i<7;i++)osc('triangle',210+(i%2)*30,170,t+.14+i*.14,.05,.07,d,.002);return 1.3},
 rdroll:(t,d)=>{osc('sawtooth',50,56,t,1.2,.17,d,.08);for(let i=0;i<13;i++){noise(t+.05+i*.09,.05,.26,d,'bandpass',1300+(i%3)*420,800,3,.001);osc('triangle',240+(i%2)*46,180,t+.05+i*.09,.05,.05,d,.001)}return 1.3},
 rdglass:(t,d)=>{noise(t,.32,.09,d,'highpass',2400,1500,1,.03);osc('sine',520,660,t,.3,.05,d,.05);return .4},
 rdcell:(t,d)=>{for(let i=0;i<8;i++)osc('triangle',700+(i%3)*140,420,t+i*.05,.05,.17,d,.001);noise(t,.4,.2,d,'bandpass',1800,900,2,.01);return .5},
 rdthud:(t,d)=>{osc('sine',86,38,t,.34,.5,d,.002);noise(t,.16,.34,d,'lowpass',700,160);osc('triangle',240,150,t,.2,.12,d,.002);return .4},
 rdend:(t,d)=>{osc('sine',110,60,t,.16,.26,d,.002);noise(t,.08,.16,d,'lowpass',900,300);return .2},
 rdunl:(t,d)=>{osc('square',880,880,t,.07,.10,d,.002);osc('square',1320,1320,t+.09,.1,.10,d,.002);osc('triangle',180,120,t+.2,.1,.2,d,.002);return .35}});
