//# bosses/kirk-fight.js — the last battle: Kirk's four bars, what he does when, how he moves, what can be hit, the marks on the ground, a life lost (Dec 24, 2026). His moves one by one: bosses/kirk-moves.js; the quiet before, his arrival and his end: bosses/kirk-scene.js
// ---------- The owner, Dec 24, 2026: "a very very intense fight … he is a Demi god … He is furious that you have made it this far and he decides if he want them eliminated he will have to do it himself. So he uses his Demi god
// power such as flight and supper strength and a magical mace … he also can break through building in the neighborhood and if her breaks enough of a building it falls and he can throw cars and other objects in the map. I want him to feel
// extremely hard to beat like he is the pinnacle of every skill you had to learn throughout the game." ----------
// FNL = null, or the campaign's last map while it runs: {ph: 'road' the tunnel | 'walk' | 'come' his arrival | 'fight' | 'again' after a lost life | 'end' | 'won', t seconds in it, z: Kirk, bar 1-4, …}
// Kirk (in zs, type 15, ci 7, krk 1): z.gx, z.gy, z.h where he is (bosses/kirk-draw.js); z.A = {k: his move, s: its step, t: seconds in that step, …}, null between two; z.stn stunned, z.mace whether he has it.
// Things on their way that hurt by themselves: E.K cracks, E.L strikes of lightning, E.R things rolling, E.M the thrown mace, HS.WRK.F things in the air (their end does it)
var FNL=null;
const krkT=()=>performance.now()/1000,krkBoss=()=>zs.find(z=>z.krk&&z.hp>0)||null,krkFeet=p=>[p.x,p.y+16],krkE=u=>{u=cl(u,0,1);return u*u*(3-2*u)},krkAlive=()=>PL.filter(alive);
// where he may go at all, and where a player may be thrown: inside the walls
const KRKIN=[70,590,4016,3270],krkIn=(x,y,m=0)=>[cl(x,KRKIN[0]+m,KRKIN[2]-m),cl(y,KRKIN[1]+m,KRKIN[3]-m)];
// how long a warning is: shorter with every bar; longer for a target who walks slower than Dave (the slowest could not get out of anything otherwise; nobody gets less than the number says)
const krkFoot=p=>115*(p&&p.sp||1.15),krkSlow=p=>cl(KRKE.fT/krkFoot(p),1,1.65),krkWarn=(k,Q)=>KRKE[k]*Math.pow(KRKE.wk,(FNL&&FNL.bar||1)-1)*(Q?krkSlow(Q):1);
function krkMake(x,y,h){const k=(S.df?KRKE.hH:1)*BMP(),z={x,y,gx:x,gy:y,h:h||0,t:15,ci:7,krk:1,hp:1,k:0,kx:0,ky:0,spm:1,ph:2,h2:1,bn:'KIRK',fa:Math.PI/2,cd:1,ab:1,tr:[],hr:KRKE.hr,q:0,gp:1.4,stn:0,mace:0,wh:0,scn:1,k0:k,pose:{k:'hang'}};krkBar(z,1);krkAt(z);zs.push(z);return z}
// a bar's health; less of it when a life was lost in it
function krkBar(z,b,lost=0){z.mh=z.h2=KRKE.hp*KRKB('h',b)*z.k0;z.hp=z.mh*Math.max(.5,1-KRKE.lK*lost);z.bar=b}
// ================= damage to the players =================
// (whoever has many hearts loses more of them to a blow, though not as much more as he has: with 5 hearts exactly the number, with 10 about 1.4 ×)
const krkHurt=(p,dm,a)=>hitP(p,Math.round(dm*Math.pow(Math.max(1,(p.mx||5)/5),KRKE.mxK)*2)/2,a);
// everybody whose feet are within r of x, y (the ground seen at a slant: ky): dm, pushed away
function krkHit(x,y,r,dm,o={}){let n=0;for(const p of PL){if(!alive(p)||o.not&&o.not.has(p))continue;const f=krkFeet(p),d=Math.hypot(f[0]-x,(f[1]-y)*(o.ky||1.2));if(d>=r)continue;if(o.not)o.not.add(p);const a=o.a==null?Math.atan2(f[1]-y,f[0]-x):o.a;if(p.inv<=0){krkHurt(p,dm,a);n++;FNL&&(FNL.hits=(FNL.hits||0)+1)}geoPush(p,a,o.push==null?40:o.push)}
 // the dead in the way are nobody's friends
 if(o.dead!==0)for(const q of zs.slice())if(!q.krk&&!q.krkc&&q.hp>0&&!(q.ri>0)&&!ZT[q.t].boss&&Math.hypot(q.x-x,(q.y+14-y)*1.2)<r){const P0=P;P=PL[0];q.npay=1;hurt(q,30,(q.x-x)*6,(q.y-y)*6);P=P0}return n}
// a blow on the ground: noise, dust, a jolt; breaks what stands there
function krkSlam(x,y,r,o={}){shk=Math.max(shk,o.shk||.55);sfx('slam',x,y,1);sfx('seaslam',x,y,.8);rg.push({x,y,l:.45,m:.45,r:r*1.15,c:'#ffd86a'});if(HS.WRK){wrkDust(x,y,LMX?4:9,r*.9,'#c8baa2',20,150);wrkBump(x,y,r*(o.k||.72),null,320,{cut:r*.8})}for(let i=0;i<(LMX?14:30);i++){const a=Math.random()*6.283,v=80+Math.random()*260;pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-40,l:.35+Math.random()*.4,c:i%3?'#8a7a68':'#ffd86a'})}krkCrater(x,y,r*.7)}
function krkCrater(x,y,r){const sd=Math.random()*1e4|0;wrkGround(g=>{g.fillStyle='rgba(26,18,20,.42)';g.beginPath();for(let i=0;i<=18;i++){const a=i/18*6.283,q=r*(.8+wrkH(i%18,sd,61)*.34);i?g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.72):g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.72)}g.fill();g.strokeStyle='rgba(20,12,16,.62)';g.lineCap='round';for(let i=0;i<9;i++){const a=i/9*6.283+wrkH(i,sd,62)*.5;let X_=x+Math.cos(a)*r*.4,Y_=y+Math.sin(a)*r*.3,b=a;g.lineWidth=3.2;for(let j=0;j<4;j++){b=a+(wrkH(i*5+j,sd,63)-.5)*1.1;const l=r*(.16+wrkH(i*5+j,sd,64)*.2),nx=X_+Math.cos(b)*l,ny=Y_+Math.sin(b)*l*.75;g.beginPath();g.moveTo(X_,Y_);g.lineTo(nx,ny);g.stroke();g.lineWidth*=.72;X_=nx;Y_=ny}}})}
// fire: a car that goes up
function krkBlast(x,y,r,dm){sfx('boom',x,y,1);shk=Math.max(shk,.5);rg.push({x,y,l:.4,m:.4,r:r*1.2,c:'#ff9a2e'});for(let i=0;i<(LMX?18:44);i++){const a=Math.random()*6.283,v=50+Math.random()*300;pt.push({x,y:y-8,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-50,l:.3+Math.random()*.5,c:['#ff9a2e','#ffd84a','#ff5a1a','#4a3a34'][i%4]})}for(let i=0;i<5;i++)sk.push({x:x+rnd(-20,20),y:y+rnd(-14,8),vx:rnd(-14,14),vy:-30-Math.random()*20,l:1.6,m:1.6});if(HS.WRK){wrkDust(x,y,5,r*.8,'#4a4240',26,60);wrkBump(x,y,r*.55,null,320,{cut:r*.7})}wrkGround(g=>{const G=g.createRadialGradient(x,y,4,x,y,r*.8);G.addColorStop(0,'rgba(12,8,10,.72)');G.addColorStop(.6,'rgba(20,14,14,.4)');G.addColorStop(1,'rgba(20,14,14,0)');g.fillStyle=G;g.beginPath();g.ellipse(x,y,r*.8,r*.6,0,0,7);g.fill()});if(dm)krkHit(x,y,r,dm,{push:46})}
// ================= how he moves =================
// towards a point on the ground, at most v px a second; h: the height he wants. → how far it still is
function krkGo(z,x,y,v,dt,h,vh=260){const dx=x-z.gx,dy=y-z.gy,d=Math.hypot(dx,dy),l=Math.min(d,v*dt);if(d>.01){z.gx+=dx/d*l;z.gy+=dy/d*l}if(h!=null)z.h+=cl(h-z.h,-vh*dt,vh*dt);z.spd=l/Math.max(dt,.001);return d-l}
// between two moves: round his target at some distance, never still, never nearer than he likes; over the roofs when a house is in the way
function krkStalk(z,Q,dt,b){const C=KRKE,f=krkFeet(Q),a0=Math.atan2(z.gy-f[1],z.gx-f[0]);if(z.sd==null||(z.sdT=(z.sdT||0)-dt)<=0){z.sd=Math.random()<.5?-1:1;z.sdT=1.4+Math.random()*2;z.nrk=.85+Math.random()*.4}const d=Math.hypot(z.gx-f[0],z.gy-f[1]),v=KRKB('v',b)*DSP(),far=d>C.nr*1.9,a=a0+z.sd*(far?.1:.55),q=krkIn(f[0]+Math.cos(a)*C.nr*z.nrk,f[1]+Math.sin(a)*C.nr*z.nrk*.82,20),over=wrkHouse(z.gx,z.gy,30)||wrkHouse(q[0],q[1],20);krkGo(z,q[0],q[1],far?v*2.6:v,dt,(over?150:30)+Math.sin(krkT()*2.4)*5,over?340:150);z.fa=krkTrn(z.fa,Math.atan2(f[1]-z.gy,f[0]-z.gx),dt*7);const mv=z.spd>v*1.6;z.pose=mv?{k:'fly',a:Math.atan2(q[1]-z.gy,q[0]-z.gx)}:{k:'hang'}}
// ================= every frame =================
function krkUpd(z,Q,dt){const E=FNL;z.wh=Math.max(0,(z.wh||0)-dt);if(z.arc&&(z.arc.a-=dt*4.5)<=0)z.arc=null;z.kx=z.ky=0;z.hr=KRKE.hr;if(z.trail){for(const q of z.trail)q[3]-=dt*4.5;z.trail=z.trail.filter(q=>q[3]>0)}
 if(!E||E.ph!='fight'){krkAt(z);return}const b=E.bar,C=KRKE;z.scT=(z.scT||0)-dt;E.sunC=(E.sunC||0)-dt;E.deC=(E.deC==null?6:E.deC)-dt;
 // whoever holds out indoors: he counts
 let hid=null;for(const p of krkAlive()){const h=wrkHouse(p.x,p.y+14,-4);p.ind=h&&h.st<2?(p.ind||0)+dt:0;if(p.ind>C.hsT)hid=h}
 if(z.stn>0){z.stn-=dt;z.pose={k:'kneel'};z.h=Math.max(0,z.h-dt*500);if(z.stn<=0){z.stn=0;z.A=null;z.gp=.5;sfx('swoosh',z.x,z.y,.7)}krkAt(z);return}
 const A=z.A;if(A){A.t+=dt;const F=KRKA[A.k];try{F?F(z,A,dt,Q,b):krkGap(z)}catch(e){krkErr('move '+A.k,e);krkGap(z)}krkAt(z);return}
 // between two moves
 krkStalk(z,Q,dt,b);z.gp-=dt;if(z.gp<=0){const k=hid&&E.lastH!==hid?'house':E.nx&&KRKA[E.nx]?E.nx:krkNext(z,Q,b);E.nx=null;if(k=='house')E.lastH=hid;krkDo(z,k,Q,k=='house'?{hs:hid}:{})}krkAt(z)}
// what comes after what in the four bars; a move that cannot work now is passed over
const KRKR=[null,['cleave','ram','car','dive','ram','cleave','car','cleave','dive'],['mace','ram','storm','car','roll','cleave','dive','mace','dead','car'],['crack','grab','ram','sun','car','storm','cleave','dive','roll','mace','dead','crack'],['ram','cleave','mace','crack','car','sun','dive','grab','storm','ram','dead','roll','crack']];
function krkNext(z,Q,b){const L=KRKR[b];for(let i=0;i<L.length;i++){const k=L[(z.q+i)%L.length];if(!krkCan(z,k,Q))continue;z.q=(z.q+i+1)%L.length;return k}return 'ram'}
function krkCan(z,k,Q){const E=FNL,f=krkFeet(Q);if(k=='sun')return E.sunC<=0&&!!krkSunAt(z);if(k=='car'||k=='roll')return !!krkPick(z,Q,k=='roll');if(k=='dead')return E.deC<=0&&zs.filter(q=>!q.krk&&!q.krkc).length<KRKE.deM*.5;if(k=='grab')return Math.hypot(z.gx-f[0],z.gy-f[1])<KRKE.gbL*1.6&&!wrkHouse(f[0],f[1]);if(k=='storm'||k=='crack')return !wrkHouse(f[0],f[1]);return true}
function krkDo(z,k,Q,o){z.A=Object.assign({k,s:0,t:0,n:0},o||{});z.pose=null;FNL.done=(FNL.done||0)+1;if(FNL.log)FNL.log.push(k)}
// on to the next step of a move
const krkStep=(A,s)=>{A.s=s;A.t=0};
function krkGap(z){const b=FNL?FNL.bar:1;z.A=null;z.open=0;z.gp=KRKB('g',b)*(.85+Math.random()*.3)/Math.max(.5,DSP());if(z.hold)krkDropHold(z)}
function krkStun(z,s){z.A=null;z.open=0;z.stn=s;z.trail=null;if(z.hold)krkDropHold(z);sfx('krkroar',z.x,z.y,.9);shk=Math.max(shk,.6)}
// ================= bars, supplies =================
// a bar gone (hurt, below): he does not fall yet. What he does then is the next bar's opening: bosses/kirk-moves.js 'turn'
function krkBarOut(z){const E=FNL,C=KRKE;if(E.bar>=4){krkBeaten(z);return}E.bar++;E.lost=0;E.K=[];E.L=[];krkClearHold(z);E.M=null;z.mace=1;z.stn=0;z.trail=null;krkBar(z,E.bar);z.iv=99;z.A={k:'turn',s:0,t:0,n:0,b:E.bar};z.q=0;for(const q of zs)if(!q.krk&&q.hp>0&&!q.krkc){q.npay=1;q.hp=0;try{svPop(q)}catch(e){}}for(const p of PL)if(!p.dead){if(p.dn){p.dn=0;p.rv=0;p.inv=2}if(C.hB>0&&p.hp<p.mx){p.hp=p.mx;FT.push({x:p.x,y:p.y-44,t:'ALL HEARTS BACK',c:'#ff8a9a',l:1.8})}}krkGive(2,C.hB>0?0:1);E.sky=[E.skyN||'gold',['','gold','storm','red','night'][E.bar],0];E.skyN=E.sky[1];if(E.bar==3)music('kirk2')}
// ammunition and hearts fall out of what he breaks: near somebody who needs them
function krkGive(am,hp){for(let i=0;i<am+hp;i++){const L=krkAlive(),p=L[i%Math.max(1,L.length)];if(!p)return;for(let n=0;n<24;n++){const a=Math.random()*6.283,r=70+Math.random()*110,q=krkIn(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,20);if(!svOK(q[0],q[1])&&n<23)continue;krkBox(q[0],q[1],i<am?'am':'hp');break}}}
function krkBox(x,y,k){const T=[];if(k=='am')for(const p of PL)if(alive(p))for(const i of p.own||[]){if(amSt(p,i))continue;const t=AMT[i];if(t)T.push(t,...((p.am[t]||0)<AMI[t].max*.3?[t,t]:[]))}if(k=='am'&&!T.length)return;DR.push({x,y,k,a:T[Math.random()*T.length|0],l:18,ph:Math.random()*6});sfx('coin',x,y,.4)}
function krkSupply(E,dt){const C=KRKE;E.am=(E.am||0)+dt;E.hpT=(E.hpT||0)+dt;const n=DR.filter(d=>d.k=='am').length,low=krkAlive().some(p=>(p.own||[]).some(i=>!amSt(p,i)&&AMT[i]&&(p.am[AMT[i]]||0)<AMI[AMT[i]].max*.35));if(E.am>C.amT&&low&&n<2){E.am=0;krkGive(1,0)}if(E.hpT>C.hT&&krkAlive().some(p=>p.hp<=Math.max(1,p.mx*.35))&&!DR.some(d=>d.k=='hp')){E.hpT=0;krkGive(0,1)}}
// (what he breaks: a box of ammunition now and then)
function krkBroke(t){const E=FNL;if(!E||E.ph!='fight')return;if(DR.filter(d=>d.k=='am').length<3&&Math.random()<KRKE.amP*(t.veh?3:1)){E.am=0;krkBox(...krkIn(t.x+rnd(-20,20),t.y+rnd(-8,14),20),'am')}}
// ================= what is on its way =================
function krkHaz(E,dt){const C=KRKE;
 // cracks run out from where he struck; one hits whoever it passes
 for(const c of E.K){c.t+=dt;if(c.t<0)continue;const l0=c.l;c.l=Math.min(c.L,c.l+C.ckV*dt);const ca=Math.cos(c.a),sa=Math.sin(c.a)*.82;for(const p of PL){if(!alive(p)||c.hit.has(p))continue;const f=krkFeet(p),dx=f[0]-c.x,dy=f[1]-c.y,q=Math.hypot(ca,sa),u=(dx*ca+dy*sa)/q,v=Math.abs(-dx*sa+dy*ca)/q;if(u>l0-14&&u<c.l+8&&v<C.ckR+7){c.hit.add(p);if(p.inv<=0){krkHurt(p,C.ckD,Math.atan2(dy,dx)+Math.PI/2*(Math.random()<.5?1:-1));E.hits=(E.hits||0)+1}}}
  if(c.l<c.L&&(c.br=(c.br||0)-dt)<=0){c.br=.05;const x=c.x+ca*c.l,y=c.y+sa*c.l;wrkBump(x,y,11,c.a,220,{cut:26});if(Math.random()<.6)pt.push({x,y,vx:rnd(-60,60),vy:-rnd(40,120),l:.4,c:Math.random()<.5?'#ffd86a':'#8a7a68'})}}
 for(const c of E.K)if(!c.dn&&c.l>=c.L){c.dn=1;c.z=0;krkCrackScar(c)}for(const c of E.K)if(c.dn)c.z+=dt;E.K=E.K.filter(c=>!c.dn||c.z<.5);
 // lightning
 for(const s of E.L){s.t+=dt;if(!s.on&&s.t>=s.T){s.on=1;s.z=0;sfx('kzap',s.x,s.y,.8,.03);shk=Math.max(shk,.16);krkHit(s.x,s.y,C.stR,C.stD,{push:22,ky:1.25});for(let i=0;i<(LMX?5:12);i++){const a=Math.random()*6.283,v=60+Math.random()*200;pt.push({x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-50,l:.35,c:i%2?'#ffe9a0':'#ffffff'})}wrkBump(s.x,s.y,20,null,200,{cut:24});wrkGround(g=>{g.fillStyle='rgba(16,10,14,.5)';g.beginPath();g.ellipse(s.x,s.y,17,11,0,0,7);g.fill()})}if(s.on)s.z+=dt}E.L=E.L.filter(s=>!s.on||s.z<.34);
 // things rolling down the street
 for(const r of E.R){r.t+=dt;const v=C.roV*dt;r.l+=v;r.F.x+=Math.cos(r.a)*v;r.F.y+=Math.sin(r.a)*v;r.F.dir=r.a;r.F.tum+=dt*7.4;r.F.h=20+Math.abs(Math.sin(r.F.tum))*18;if((r.b=(r.b||0)-dt)<=0){r.b=.16;sfx('prtbang',r.F.x,r.F.y,.5,.05);shk=Math.max(shk,.12);wrkDust(r.F.x,r.F.y,1,24,'#b8ab98',10,40)}krkHit(r.F.x,r.F.y,C.roR,C.roD,{not:r.hit,push:70,a:r.a+(Math.random()<.5?1:-1)*.9});const q=wrkBump(r.F.x,r.F.y,C.roR*.7,r.a,330,{cut:44}),e=krkIn(r.F.x,r.F.y);if(q.hard||r.l>=C.roL||e[0]!=r.F.x||e[1]!=r.F.y){r.dn=1;r.F.veh?krkBlast(r.F.x,r.F.y,C.caR*.9,C.caD):(krkSlam(r.F.x,r.F.y,60),wrkBreakF(r.F))}}E.R=E.R.filter(r=>!r.dn);
 // the mace on its way out, hanging there, coming back to him
 const M=E.M,z=E.z;if(M){M.t+=dt;M.r+=dt*19;if(M.st==0||M.st==2){let d=C.mcV*dt;if(M.st==2){const tx=z.gx-M.x,ty=z.gy-6-M.y,l=Math.hypot(tx,ty);M.a=Math.atan2(ty,tx);if(l<=d+8){E.M=null;z.mace=1;sfx('khit',z.x,z.y,.7);z.pose={k:'hang',ma:-.4}}}if(E.M){M.x+=Math.cos(M.a)*d;M.y+=Math.sin(M.a)*d;M.l+=d;const q=wrkBump(M.x,M.y,15,M.a,280,{cut:26});if(M.st==0&&(M.l>=C.mcL||q.hard||krkIn(M.x,M.y,10)[0]!=M.x||krkIn(M.x,M.y,10)[1]!=M.y)){M.st=1;M.t=0;M.hit=new Set();if(q.hard){sfx('clank',M.x,M.y,1);for(let i=0;i<10;i++)pt.push({x:M.x,y:M.y,vx:rnd(-160,160),vy:rnd(-160,60),l:.4,c:'#ffe9a0'})}}}}
   else if(M.t>=C.mcB){M.st=2;M.t=0;M.hit=new Set();sfx('swoosh',M.x,M.y)}if(E.M)krkHit(M.x,M.y,C.mcR,C.mcD,{not:M.hit,push:44,ky:1})}}
function krkCrackScar(c){const P_=krkCrackP(c);wrkGround(g=>{g.lineCap=g.lineJoin='round';for(const[w,k]of[[6,'rgba(24,16,20,.34)'],[2.2,'rgba(12,6,10,.62)']]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();P_.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}})}
const krkCrackP=c=>{if(c.P)return c.P;const n=Math.ceil(c.L/26),P_=[],ca=Math.cos(c.a),sa=Math.sin(c.a)*.82;for(let i=0;i<=n;i++){const u=i/n*c.L,d=(wrkH(i,c.sd,71)-.5)*18*(i?1:0);P_.push([c.x+ca*u-sa*d,c.y+sa*u+ca*d,u])}return c.P=P_};
// ================= hooks =================
// damage: more while he is stunned or without his mace; a flash; the end of a bar
{const h0=hurt;hurt=function(z,d,kx,ky){if(z&&z.krk&&z.hp>0){if(z.stn>0||z.open>1)d*=KRKE.sx;else if(FNL&&FNL.M)d*=KRKE.mcS;const hp=z.hp,r=h0.call(this,z,d,kx,ky);z.kx=z.ky=0;if(z.hp<hp){z.wh=.07;if(z.grbd)z.grbd.d+=hp-z.hp}return r}return h0.apply(this,arguments)}}
{const p0=svPh;svPh=function(z){if(z.krkc){z.hp=0;if(z.cb)z.cb();return 1}if(!z.krk)return p0(z);z.hp=1;if(FNL&&FNL.ph=='fight'&&!(z.iv>0))krkBarOut(z);return 1}}
{const u0=svUpd;svUpd=function(z,T,dt){if(z.krkc){const k=z.own;if(!k||!k.hold||k.hp<=0)z.hp=0;else{z.x=k.gx;z.y=k.gy-k.h*KRKH-92}z.kx=z.ky=0;return}if(z.krk){if(z.sl&&(z.sl.l-=dt)<=0)z.sl=null;z.iv=Math.max(0,(z.iv||0)-dt);krkUpd(z,P,dt);return}return u0(z,T,dt)}}
// (drawn on the ground among the others while he stands; over the roofs as soon as he is up: krkDrawT)
{const d0=svDraw;svDraw=function(z){if(z.krkc)return;if(z.krk){if(z.h<34)try{krkShadow(X,z);krkArcs(X,z);krkFig(X,z,performance.now());krkHeld(X,z,z.hold)}catch(e){krkErr('figure',e)}return}return d0(z)}}
// ================= the ground: marks, cracks, the sun's shadows =================
const KRKMK=['#ff5a2a','#ffb03a'];
function krkLane(g,x,y,a,l,w,k,t){const c=Math.cos(a),s=Math.sin(a),n=[-s*w,c*w*.86];g.save();g.globalAlpha=.15+.16*k;g.fillStyle=KRKMK[0];g.beginPath();g.moveTo(x+n[0],y+n[1]);g.lineTo(x+c*l+n[0],y+s*l+n[1]);g.lineTo(x+c*l-n[0],y+s*l-n[1]);g.lineTo(x-n[0],y-n[1]);g.closePath();g.fill();g.globalAlpha=.8;g.strokeStyle=KRKMK[1];g.lineWidth=3;g.stroke();g.globalAlpha=.35+.55*k;g.fillStyle='#ffe0a0';for(let u=20+((t*260)%60);u<l-18;u+=60){const X_=x+c*u,Y_=y+s*u,p=(f,q)=>[X_+c*f-s*q,Y_+s*f+c*q],z=Math.min(1,w/30);g.beginPath();g.moveTo(...p(16*z,0));g.lineTo(...p(-10*z,-14*z));g.lineTo(...p(-4*z,0));g.lineTo(...p(-10*z,14*z));g.closePath();g.fill()}g.restore()}
function krkRing(g,x,y,r,k,u){g.save();g.globalAlpha=.14+.16*k;g.fillStyle=KRKMK[0];g.beginPath();g.ellipse(x,y,r,r/1.2,0,0,7);g.fill();g.globalAlpha=.85;g.strokeStyle=KRKMK[1];g.lineWidth=3;g.stroke();if(u!=null){g.globalAlpha=.9;g.strokeStyle='#ffe9a0';g.beginPath();const q=r*cl(u,.05,1);g.ellipse(x,y,q,q/1.2,0,0,7);g.stroke()}g.restore()}
function krkSector(g,x,y,r,a,w,k,u){g.save();g.beginPath();g.moveTo(x,y);for(let i=0;i<=16;i++){const b=a-w+i/16*w*2;g.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r/1.2)}g.closePath();g.globalAlpha=.16+.18*k;g.fillStyle=KRKMK[0];g.fill();g.globalAlpha=.85;g.strokeStyle=KRKMK[1];g.lineWidth=3;g.stroke();g.beginPath();g.moveTo(x,y);const q=r*cl(u,0,1);for(let i=0;i<=16;i++){const b=a-w+i/16*w*2;g.lineTo(x+Math.cos(b)*q,y+Math.sin(b)*q/1.2)}g.closePath();g.globalAlpha=.24;g.fillStyle='#ffe9a0';g.fill();g.restore()}
function krkDrawS(){const E=FNL;if(!E||!X||!X.ellipse)return;const t=krkT(),pu=.5+.5*Math.sin(t*13),z=E.z,A=z&&z.hp>0&&E.ph=='fight'?z.A:null,mk=KRKE.mk>0;
 if(E.sun)krkSunDraw(E.sun,t);
 // cracks: glowing while they run
 for(const c of E.K||[]){if(c.t<0){if(mk){const l=c.L,ca=Math.cos(c.a),sa=Math.sin(c.a)*.82;X.save();X.globalAlpha=.4+.4*pu;X.strokeStyle=KRKMK[0];X.lineWidth=KRKE.ckR*1.5;X.globalAlpha*=.45;X.beginPath();X.moveTo(c.x+ca*30,c.y+sa*30);X.lineTo(c.x+ca*l,c.y+sa*l);X.stroke();X.globalAlpha=.85;X.lineWidth=2;X.strokeStyle=KRKMK[1];X.setLineDash&&X.setLineDash([14,10]);X.lineDashOffset=-t*120;X.stroke();X.setLineDash&&X.setLineDash([]);X.restore()}continue}
  const P_=krkCrackP(c),a=c.dn?1-c.z/.5:1;X.save();X.lineCap=X.lineJoin='round';for(const[w,k]of[[13,'#5a1a08'],[8,'#ff7a1a'],[3,'#fff0b0']]){X.globalAlpha=a;X.strokeStyle=k;X.lineWidth=w;X.beginPath();let on=0;for(const p of P_){if(p[2]>c.l)break;if(p[2]<c.l-330)continue;on?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]);on=1}X.stroke()}X.restore()}
 if(mk)for(const s of E.L||[])if(!s.on&&s.t>0)krkRing(X,s.x,s.y,KRKE.stR,pu,s.t/s.T);
 if(mk)for(const m of E.G||[])krkRing(X,m.x,m.y,m.r,pu,m.t/m.T);
 for(const r of E.R||[]){X.save();X.fillStyle='rgba(10,6,16,.4)';X.beginPath();X.ellipse(r.F.x,r.F.y,46,20,0,0,7);X.fill();X.restore()}
 if(A&&mk){if((A.k=='ram'||A.k=='grab')&&A.s==1&&A.a!=null)krkLane(X,z.gx,z.gy,A.a,A.L,A.k=='grab'?KRKE.gbR+8:KRKE.rmR,cl(A.t/A.w,0,1)*(.6+.4*pu),t);
  if(A.k=='cleave'&&A.s==1)krkSector(X,z.gx,z.gy,KRKE.clR,A.a,KRKE.clA*Math.PI/360,pu,A.t/A.w);
  if(A.k=='dive'&&(A.s==1||A.s==2)){krkRing(X,A.g[0],A.g[1],KRKE.dvR,pu,A.s==1?null:A.t/KRKE.dvL);X.save();X.fillStyle='rgba(8,4,14,.5)';X.beginPath();const q=A.s==1?20:20+30*cl(A.t/KRKE.dvL,0,1);X.ellipse(A.g[0],A.g[1],q,q*.55,0,0,7);X.fill();X.restore()}
  if((A.k=='car'||A.k=='roof')&&A.g&&(A.s==2||A.s==3))krkRing(X,A.g[0],A.g[1],A.k=='roof'?KRKE.rfR:KRKE.caR,pu,A.u);
  if(A.k=='roll'&&A.s==2&&A.a!=null)krkLane(X,z.gx,z.gy,A.a,KRKE.roL,KRKE.roR,cl(A.t/A.w,0,1)*(.6+.4*pu),t);if(A.k=='mace'&&A.s==1&&A.a!=null)krkLane(X,z.gx,z.gy,A.a,KRKE.mcL,KRKE.mcR,cl(A.t/A.w,0,1)*(.6+.4*pu),t);
  if(A.k=='house'&&A.hs){const h=A.hs;X.save();X.globalAlpha=.5+.4*pu;X.strokeStyle=KRKMK[0];X.lineWidth=6;X.strokeRect(h.x0-8,h.y0-8,h.x1-h.x0+16,h.y1-h.y0+16);X.restore()}}
 // where the mace is under way: its shadow
 if(E.M){X.save();X.fillStyle='rgba(10,6,16,.42)';X.beginPath();X.ellipse(E.M.x,E.M.y+4,26,10,0,0,7);X.fill();X.restore()}}
{const d0=wtDrawS;wtDrawS=function(){d0();if(FNL)try{krkDrawS()}catch(e){krkErr('ground',e)}}}
const krkArcs=(g,z)=>{const c=z.arc;if(c&&c.a>0)krkArc(g,z,c.th0,c.th,c.a)};
// ================= over everybody =================
function krkDrawT(){const E=FNL;if(!E||!X||!X.ellipse)return;const z=E.z,now=performance.now();if(z&&z.h>=34&&!z.gone){krkShadow(X,z);if(z.y>cam.y-190&&z.y<cam.y+H+200){krkArcs(X,z);krkFig(X,z,now);krkHeld(X,z,z.hold);krkHeldP(X,z)}}
 const V=HS.PV;if(V&&hwCan())for(const r of E.R||[]){const c={x:cam.x+W/2,y:cam.y+H/2+PVK},pr=(x,y,h)=>{const s=1/(1-h/PVZ);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]};try{wrkPose(X,r.F,c,PVZ,pr)}catch(e){krkErr('roll',e)}}
 if(E.M){const M=E.M;for(let i=3;i>0;i--)krkMaceAt(X,M.x-Math.cos(M.a)*i*12*(M.st==1?0:1)-Math.cos(M.r-i*.5)*36,M.y-16-Math.sin(M.a)*i*12*(M.st==1?0:1)-Math.sin(M.r-i*.5)*36,M.r-i*.5,1,.16);krkMaceAt(X,M.x-Math.cos(M.r)*36,M.y-16-Math.sin(M.r)*36,M.r,1)}
 if(E.sh)krkPassDraw(E.sh)}
{const d0=pvDraw;pvDraw=function(){d0();if(FNL)try{krkDrawT()}catch(e){krkErr('top',e)}}}
// ----- after the dark: what shines -----
function krkGlows(){const E=FNL;if(!E||!X||!X.save||typeof tpGlowPic!='function')return;if(E.ph=='road'){fnlRoadGlow();return}const z=E.z,t=krkT(),n=performance.now();if(z&&!z.gone&&z.hp>0){const p=.75+.25*Math.sin(t*6);if(z.mh_&&z.mace)krkGl(X,z.mh_[0],z.mh_[1],30+E.bar*3,'#ffc24a',.55*p);if(E.bar>=4&&E.ph=='fight')krkGl(X,z.x,z.y,74,'#ff8a2a',.34*p);if(z.A&&z.A.k=='grab'&&z.A.s<=2)krkGl(X,z.x+Math.cos(z.fa)*30,z.y+6,34,'#ffd86a',.7*p)}
 if(E.sun&&E.sun.k<1&&X.fillText)for(const p of krkAlive()){const s=krkSees(z.gx,z.gy,p);X.save();X.font='17px VT323, ui-monospace, monospace';X.textAlign='center';X.lineWidth=4;X.strokeStyle='#070a08';const l=s?'HE SEES YOU':'HIDDEN';X.strokeText(l,p.x,p.y-30);X.fillStyle=s?(Math.sin(t*16)>0?'#ff5a4a':'#ffd0a0'):'#9be860';X.fillText(l,p.x,p.y-30);X.restore()}
 if(E.M)krkGl(X,E.M.x+Math.cos(E.M.r)*36,E.M.y-16+Math.sin(E.M.r)*36,42,'#ffc24a',.7);
 for(const s of E.L||[]){if(!s.on)continue;const a=cl(1-s.z/.34,0,1);krkBolt(X,s.x+s.dx,cam.y-40,s.x,s.y,s.sd+(s.z*30|0),5,a);krkGl(X,s.x,s.y-6,74,'#ffe9a0',a)}
 for(const b of E.bo||[]){const a=cl(1-b.t/b.T,0,1);krkBolt(X,b.x0,b.y0,b.x1,b.y1,b.sd+(b.t*26|0),b.w,a);krkGl(X,b.x1,b.y1,b.r||120,'#ffe9a0',a)}
 if(E.fl>0){X.save();X.globalAlpha=cl(E.fl,0,1)*.8;X.fillStyle='#fff6da';X.fillRect(cam.x-20,cam.y-20,W+40,H+40);X.restore()}void n}
{const t0=svTalk;svTalk=function(){if(FNL)try{krkGlows()}catch(e){krkErr('light',e)}return t0.apply(this,arguments)}}
// his light on the dark ground (world/kit-lighting.js cmLight asks for them)
function krkLights(S_){const E=FNL;if(!E)return;if(E.ph=='road'){for(const[y,r]of[[3120,420],[2960,360],[2800,260]])S_.push({x:800,y,r,c:'#fff3d0',i:1});return}const z=E.z;/* (nobody gets lost in his night) */if(/fight|again/.test(E.ph)&&E.skyN!='day')for(const p of PL)if(!p.dead)S_.push({x:p.x,y:p.y+8,r:118,c:'#d6e0ff',i:.5});if(z&&!z.gone&&z.hp>0){S_.push({x:z.gx,y:z.gy-10,r:170,c:'#ffd08a',i:.9});if(E.M)S_.push({x:E.M.x,y:E.M.y,r:130,c:'#ffc24a',i:.9})}for(const s of E.L||[])if(s.on)S_.push({x:s.x,y:s.y,r:190,c:'#fff0c0',i:cl(1-s.z/.3,0,1)});for(const c of E.K||[])if(c.t>=0)S_.push({x:c.x+Math.cos(c.a)*c.l,y:c.y+Math.sin(c.a)*.82*c.l,r:80,c:'#ff8a2a',i:.8})}
