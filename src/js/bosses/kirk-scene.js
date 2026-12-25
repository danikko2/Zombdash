//# bosses/kirk-scene.js — the campaign's last map without waves (FNL): the road under the mountain, the quiet walk through Pearly Gates, Kirk's arrival, the bars on the screen, a life lost, his end (Dec 24, 2026)
// ---------- The owner, Dec 24, 2026: "we start the final battle by coming out of a long under ground road to find we are in a seemingly perfect neighborhood … There will not be a 20 wave zombie match on this level. So the players can walk around the map for a little
// until the person who has been orchestrating the whole outbreak reveals himself 'Kirk' he is a Demi god and wanted the virus to eliminate all humans so that after there body's rot away they could build a utopia for Demi gods such as himself." ----------
// Only in the campaign (fnlOK). Free Play and the Workshop have the same place as an ordinary map with waves.
// ================= what is said =================
const KRKLN={
 in:[['You.','You should be DEAD.'],['Look at it. No noise. No litter.','No PEOPLE.'],['The virus was MINE.','My finest work.'],['The humans die. The bodies rot.','The rain washes the streets.'],['Then WE move in. The demigods.','A world without you in it.'],['Billions of you, GONE.','And some WEED walks in here?'],['No human gets this far.','NOT ONE!']],
 fu:['If you want something','cleaned up properly…'],go:['…you do it YOURSELF.'],sh:['Again?','You people are WEEDS.'],
 b2:['You BLED me.','On my own marble.'],b3:['Forty years of planning!','FORTY!'],b4:['Then NOBODY','gets to live here.'],
 granite:[['My own granite…'],['I picked that stone','MYSELF.'],['Who puts a PILLAR','there?!']],grab:[['Got you, little weed.'],['Come up and','see the view.']],sun:[['Let there be LIGHT.'],['Burn. All of it.']],spent:[['Hh… one moment.'],['Even the sun','has to set.']],
 house:[['I KNOW you are in there.'],['Hide, then.','I will take the HOUSE.'],['You are TRESPASSING!']],dead:[['Up! Earn your keep!'],['RISE!','Tear them apart!'],['The ground is full','of your friends.']],again:[['Still here?'],['Weeds.','Always coming back.'],['I can do this','for centuries.']],
 e1:['No… no, no.','Not by HUMANS.'],e2:['Twelve thrones. I laid the table','every single night.'],e3:['They never wrote back.','Not one of them.'],e4:['Nobody was ever coming, Kirk.'],e5:['Then I will wait.','I have… the… time…']};
// what a survivor thinks aloud on the walk: a place, how near, the words; once each
const FNLTH=[[2048,760,120,['No sirens. No dead.','…I don’t like it.']],[2048,1090,90,['A ribbon. For whom?']],[2048,2130,130,['The candles are burning.']],[1400,1000,110,['Three steps.','Two are ticked off.']],[1400,730,70,['Somebody thinks','a lot of himself.']],[2850,1760,130,['Two dozen chairs. Not one','was ever sat on.']],[1210,2120,120,['That swing has never','been used.']],[3500,1240,170,['They dropped everything','and ran.']],[3500,1450,120,['Phase 2 of 40.','How many people is that?']],[2048,3200,140,['Locked. From the inside.']],[460,3150,190,['Clean water. Warm.','Nobody in it.']],[440,1340,150,['The mail is for','somebody called Theseus.']],[1210,1700,100,['Birds. I hear birds.','I don’t see any.']],[2660,960,120,['The table is laid','in every house.']]];
// ================= the start =================
const FNLM=5,FNLR='5t',fnlMap=m=>m===FNLM&&!(typeof ccRep=='function'&&ccRep(m)),fnlOK=()=>GMD=='c'&&mapId===FNLM&&!cmIs(mapId)&&!TUT&&!CPR&&!(typeof PTX!='undefined'&&PTX)&&!(typeof DYNLAB!='undefined'&&DYNLAB)&&!(typeof TRX!='undefined'&&TRX),fnlOn=()=>!!FNL;
// (the tunnel once: whoever has been through it starts at its end the next time this evening)
let FNLSEEN=0;const fnlRoad=()=>!FNLSEEN&&typeof BIMX!='undefined'&&!!BIMX[FNLR];
function fnlBuild(){if(fnlRoad()){escLevel(bimDocX(FNLR));bnPlace()/* (the other levels have no benches) */}else build()}
function fnlStart(){OPF=0;RXC=0;bxSet('');PRE=0;wave=16;toSp=0;bossQ=-1;mode='play';ui.innerHTML='';banner=0;nzn='';ep=[];pd=[];fr=[];rg=[];DR=[];FT=[];nq=[];ET=0;P=PL[0];duck(1);
 FNL={ph:HS.CM===GTSRD?'road':'walk',t:0,bar:1,lost:0,z:null,K:[],L:[],R:[],M:null,G:[],bo:[],sky:null,skyN:'day',th:new Set(),seen:0,sun:null,fb:1};for(const p of PL){p.cash+=KRKE.scr;p.bo=null;p.rdy=0;try{amFill(p)}catch(e){}}fnlQuiet();
 if(FNL.ph=='walk')fnlArrive()}
// the benches are open as long as it is quiet
const fnlQuietEnd=()=>{for(const p of PL){p.bo=null;p.rdy=0}};
function fnlQuiet(){BRK={t:1e9,T:1e9,k:3}}
function fnlArrive(){const E=FNL;E.ph='walk';E.t=0;E.wt=0;FNLSEEN=1;music('muzak');if(HS.LT){HS.LT.t='paradise'}PL.forEach((p,i)=>{if(p.dead)return;p.x=2048+[0,-34,34,0][i%4];p.y=640+[0,0,0,34][i%4];p.a=Math.PI/2});const S_=wrkS();if(S_){S_.cb.push(krkBroke);wrkOnFall=fnlFell}}
// ================= every frame (game/update.js, in place of the waves) =================
function fnlUpd(dt){const E=FNL;E.t+=dt;if(E.nm>0)E.nm-=dt;toSp=0;bossQ=-1;for(const p of PL){const v=p.krv||(p.krv=[0,0]),k=Math.min(1,dt*6);if(p.krx!=null){v[0]+=((p.x-p.krx)/Math.max(dt,.004)-v[0])*k;v[1]+=((p.y-p.kry)/Math.max(dt,.004)-v[1])*k;if(Math.hypot(v[0],v[1])>400)v[0]=v[1]=0}p.krx=p.x;p.kry=p.y}
 if(SCENE)geoZoom(dt);else krkBackOff(E,dt);if(E.fb>0&&E.ph!='won')E.fb=Math.max(0,E.fb-dt/.8);if(E.fl>0)E.fl=Math.max(0,E.fl-dt*2.6);for(const b of E.bo)b.t+=dt;E.bo=E.bo.filter(b=>b.t<b.T);
 if(E.sky){const s=E.sky;s[2]+=dt/(s[3]||2);gtsSky(s[0],s[1],krkE(s[2]));if(s[2]>=1)E.sky=null}if(E.ph=='fight'&&!E.sky&&/storm|night/.test(E.skyN)){E.tn=(E.tn==null?3:E.tn)-dt;if(E.tn<=0){E.tn=4+Math.random()*7;E.fl=.22;sfx('thunder',null,null,.55)}}
 if(E.say&&(E.say.t+=dt)>E.say.T)E.say=null;if(E.fw>0)E.fw=Math.max(0,E.fw-dt/1.7);
 const F={road:fnlRoadUpd,walk:fnlWalk,come:fnlCome,fight:fnlFight,again:fnlAgain,end:fnlEnd}[E.ph];if(F)F(E,dt)}
// a phone sees a little more of the place while he is about (KRKE.pz)
function krkBackOff(E,dt){const on=E.ph=='fight'||E.ph=='again',small=(drawW.z?drawW.H0:H)<520,to=on&&small&&!MPn?KRKE.pz:1;E.v=E.v||{z:1};E.v.z+=(to-E.v.z)*Math.min(1,dt*2);if(Math.abs(E.v.z-1)<.004&&to==1)E.v.z=1;
 // the picture leans towards him (one player): more of it while he is up to something big far off. Never so far that the player leaves the middle of the screen
 if(MPn||!P||P.dead){E.v.cam=null;return}const z=E.z,A=z&&z.A,big=A&&(A.k=='roof'&&A.s<3||A.k=='turn'),w=(drawW.z?drawW.W0:W)/E.v.z,h=(drawW.z?drawW.H0:H)/E.v.z,see=on&&z&&!z.gone&&z.hp>0,k=big?.6:KRKE.cam,L=E.ld||(E.ld=[0,0]),dx=see?cl((z.gx-P.x)*k,-w*(big?.34:.17),w*(big?.34:.17)):0,dy=see?cl((z.y-P.y)*k,-h*(big?.3:.15),h*(big?.3:.15)):0,u=Math.min(1,dt*(big?2.6:1.3)),T=E.ldT||(E.ldT=[0,0]);/* (a small step of his does not move the picture) */if(Math.hypot(dx-T[0],dy-T[1])>24||!see)T[0]=dx,T[1]=dy;L[0]+=(T[0]-L[0])*u;L[1]+=(T[1]-L[1])*u;E.v.cam=Math.hypot(L[0],L[1])>.6?{x:P.x+L[0],y:P.y+L[1]}:null}
const krkSafe=()=>{for(const p of PL)if(!p.dead){p.inv=Math.max(p.inv||0,.58);p.eat=null}},krkCam=(x,y,k,dt)=>{if(!SCENE)return;if(MPn>2&&FNL&&FNL.ph=='come'&&FNL.sg<7)y+=44;/* (four low pictures: or everybody's feet are cut off) */const c=SCENE.cam;c.x+=(x-c.x)*Math.min(1,dt*k);c.y+=(y-c.y)*Math.min(1,dt*k)},krkScn=()=>{const z=FNL&&FNL.v?FNL.v.z:1;const c=FNL&&FNL.v&&FNL.v.cam||P;return{z,z0:z,fz:1,cam:{x:c.x,y:c.y},bar:0}};
// ----- the road under the mountain (src/maps/gates-road.json): it comes down behind them; far ahead somebody plays music -----
const FNLRT=[[800,470,110,['So much for the base.']],[800,800,90,['No guards. No dead.','Only lamps.']],[800,1160,240,['Is that… MUSIC?']],[800,1790,90,['Does a sign like that','work on zombies?']],[800,2080,80,['It means me.']],[800,2560,90,['I am NOT','wiping my feet.']],[800,2850,90,['Daylight!']]],FNLOUT=2960;
const fnlThink=(E,L,T)=>{for(const p of L)for(let i=0;i<T.length;i++){const q=T[i];if(E.th.has(q)||E.say||Math.hypot(p.x-q[0],p.y-q[1])>q[2])continue;E.th.add(q);E.say={p,L:q[3],t:0,T:3.4};return}};
function fnlRoadUpd(E,dt){const L=krkAlive();if(!E.rb){E.rb=1;music(null);sfx('krkhouse',null,null,1);E.dst=0}
 if(E.t<6){const u=1-E.t/6;shk=Math.max(shk,.34*u*u);if((E.dst-=dt)<=0){E.dst=.05+.1*(1-u);const x=660+Math.random()*280,y=(P.y||330)-240+Math.random()*420;for(let i=0;i<3;i++)pt.push({x:x+rnd(-5,5),y,vx:rnd(-12,12),vy:40+Math.random()*60,l:.6,c:i%2?'#8a7a6c':'#5d504c'});if(Math.random()<.5)sk.push({x:660+Math.random()*280,y:240+Math.random()*60,vx:rnd(-8,8),vy:10+Math.random()*24,l:2.4,m:2.4})}}else if(Math.random()<dt*.09){shk=Math.max(shk,.2);sfx('thunder',null,null,.25)}
 fnlThink(E,L,FNLRT);if(!E.mz&&L.some(p=>p.y>1080)){E.mz=1;music('muzak')}
 // out into the light, everybody together
 if(L.length&&L.every(p=>p.y>FNLOUT)&&!PL.some(p=>p.dn&&!p.dead)){E.out=(E.out||0)+dt;if(E.out>.5){build();zs=[];nq=[];ep=[];bs=[];pt=[];sk=[];DR=[];pd=[];fr=[];rg=[];E.K=[];E.L=[];E.R=[];E.out=0;E.fb=0;E.fw=1;fnlQuiet();fnlArrive()}}else E.out=0}
// (how white the picture is for whoever looks at it: the daylight at the end of the tunnel)
const fnlWhite=E=>E.ph=='road'?Math.pow(cl(((P?P.y:0)-2420)/(FNLOUT-2420),0,1),2.2):E.fw||0;
function fnlRoadGlow(){X.save();X.globalCompositeOperation='lighter';const G=X.createRadialGradient(800,3190,40,800,3190,760);G.addColorStop(0,'rgba(255,246,214,.95)');G.addColorStop(.35,'rgba(255,238,190,.5)');G.addColorStop(1,'rgba(255,230,170,0)');X.fillStyle=G;X.fillRect(640,2430,320,770);X.restore()}
// ----- the quiet walk -----
const FNLST=[2048,1850];
function fnlWalk(E,dt){E.wt+=dt;const L=krkAlive();
 fnlThink(E,L,FNLTH);
 // the first through the ribbon tears it
 if(!E.rib){const S_=wrkS(),t=S_&&S_.T.find(q=>q.k=='gtsrib');if(!t)E.rib=1;else if(L.some(p=>Math.abs(p.x-t.x)<84&&p.y+16>t.y-8&&p.y+16<t.y+30)){E.rib=1;wrkSwap(t,.7);sfx('whiss',t.x,t.y,1);wrkBits(14,t.x-70,t.y-4,t.x+70,t.y+4,40,Math.PI/2,90,['#c22c35','#e85a62','#a81f28'],'rag')}}
 // a shadow goes over the place, twice
 if(E.sh){E.sh.t+=dt;E.sh.x+=E.sh.vx*dt;E.sh.y+=E.sh.vy*dt;if(E.sh.t>3)E.sh=null}for(const[i,T]of[[1,KRKE.wkT*.28],[2,KRKE.wkT*.66]])if(E.wt>T&&(E.shN||0)<i){E.shN=i;const p=L[0]||P,a=i==1?.5:2.7;E.sh={x:p.x-Math.cos(a)*900,y:p.y-Math.sin(a)*600,vx:Math.cos(a)*880,vy:Math.sin(a)*590,t:0,a};setTimeout(()=>{if(FNL)sfx('swoosh',p.x,p.y,1)},700)}
 if(E.shN>=2&&E.wt>KRKE.wkT-6&&!E.mq){E.mq=1;music(null)}
 if(E.wt>KRKE.wkT||E.pull)fnlComeStart(E)}
// at the statue: E pulls the cloth
const fnlNear=p=>!!FNL&&FNL.ph=='walk'&&alive(p)&&Math.hypot(p.x-FNLST[0],(p.y+16-FNLST[1])*1.05)<116;
function fnlUse(p){if(!fnlNear(p))return 0;const E=FNL;E.pull=1;return 1}
{const g0=gbUse;gbUse=function(p){return fnlUse(p)?1:g0.apply(this,arguments)}}
{const n0=gbNear;gbNear=function(p){const g=n0.apply(this,arguments);return g||(fnlNear(p)?{open:0,fnl:1}:g)}}
// ================= his arrival =================
function fnlComeStart(E){E.ph='come';E.t=0;E.sg=0;E.s0=0;E.say=null;E.sh=null;E.sk=0;BRK=null;bxSet('');for(const p of PL){p.bo=null;p.rdy=0}music(null);SCENE=krkScn();E.far=PL.some(p=>!p.dead&&Math.hypot(p.x-FNLST[0],p.y-FNLST[1])>520);if(E.far)E.fd=1;E.st=wrkS()&&wrkS().T.find(t=>t.k=='gtsstat');sfx('whiss',null,null,1)}
const krkPress=()=>{try{return !!(mouse.d||keys.e||keys.enter||keys[' ']||R||GP.some(q=>q.b&&(q.b[0]||q.b[7])))}catch(e){return false}};
function fnlLine(){PL.forEach((p,i)=>{if(p.dead)return;p.x=FNLST[0]+[-30,30,-84,84][i%4];p.y=FNLST[1]+226+[0,0,20,20][i%4];p.a=-Math.PI/2;p.eat=null;p.dn&&(p.dn=0,p.rv=0,p.hp=Math.max(1,p.hp))})}
function fnlTo(E,sg){E.sg=sg;E.s0=E.t}
function fnlCome(E,dt){const t=E.t-E.s0,k=KRKE.sc,z=E.z,[X0,Y0]=FNLST;krkSafe();
 // who has heard it before holds a button and gets on with it
 if(E.t>1&&E.sg<6){E.sk=krkPress()?E.sk+dt:0;if(E.dvS){E.dvS=0;E.sk=1}if(E.sk>.7){E.sk=0;E.fd=0;E.fb=Math.max(E.fb,.6);fnlLine();if(!E.z){const q=E.z=krkMake(X0,Y0+96,40);q.gone=0}fnlVar(.4);E.sky=['day','storm',0,.8];E.skyN='storm';E.z.h=60;E.z.gx=X0;E.z.gy=Y0+92;SCENE.cam.x=X0;SCENE.cam.y=Y0+20;fnlTo(E,6);return}}
 if(E.sg==0){// everybody is brought before the statue; the wind gets up
  if(E.fd){E.fb=Math.min(1,E.fb+dt*(1/.8+2.6));if(E.fb>=.99){E.fd=0;fnlLine();SCENE.cam.x=X0;SCENE.cam.y=Y0+60}return}
  if(!E.ln){E.ln=1;if(!E.far)E.c0=PL.map(p=>[p,p.x,p.y])}if(E.c0){const u=krkE(t/1.2);E.c0.forEach(([p,x,y],i)=>{if(p.dead)return;const tx=X0+[-30,30,-84,84][i%4],ty=Y0+226;p.x=x+(tx-x)*u;p.y=y+(ty-y)*u;p.a=-Math.PI/2})}
  krkCam(X0,Y0+20,3,dt);if(Math.random()<dt*20)wrkBits(1,X0-300,Y0-200,X0+300,Y0+260,30,.3,200,['#e58ba6','#ffffff','#6fae4a'],'leaf');
  if(t>1.5/k){fnlTo(E,1);const s=E.st;if(s&&(s.o.vr||0)<.3){fnlVar(.4);sfx('whiss',X0,Y0,1);sfx('swoosh',X0,Y0,1);wrkBits(46,X0-46,Y0-60,X0+46,Y0+20,190,.2,330,['#f3efe8','#e2dccf','#d8d0c2','#ffffff'],'rag')}}return}
 if(E.sg==1){// a shadow on the marble grows
  krkCam(X0,Y0-10,3,dt);const z_=E.z||(E.z=krkMake(X0,Y0+96,980));z_.gone=t<.9/k;z_.h=t<.9/k?980:Math.max(74,980*(1-krkE((t-.9/k)/1.7)));z_.sha=cl(t/1.2,0,1);z_.pose={k:t<2.1/k?'fly':'slow',a:Math.PI/2,u:cl((t-2.1/k)/.6,0,.99)};z_.fa=Math.PI/2;krkAt(z_);if(!E.w1&&t>.6){E.w1=1;sfx('swoosh',X0,Y0,1);sfx('thunder',null,null,.4)}if(t>2.8/k){fnlTo(E,2);E.li=0;E.nm=0}return}
 if(E.sg==2){// what he has to say
  krkCam(X0,Y0+36,3,dt);const i=Math.floor(t/(3.1/k)),u=(t%(3.1/k))/(3.1/k);z.h+=cl((i<1?60:i<3?22:0)-z.h,-60*dt,60*dt);if(i>=KRKLN.in.length){fnlTo(E,3);return}if(E.li<=i){krkSay(z,KRKLN.in[i],3.1/k-.25);E.li=i+1;if(i==0){sfx('clank',z.x,z.y,.4)}}
  // he strolls about while he talks
  const w=i>=3?Math.sin((t-9.3/k)*.55)*74:0;if(i>=3){const nx=X0+w,d=nx-z.gx;z.wl=(z.wl||0)+Math.abs(d);z.gx=nx;z.fa=Math.abs(d)>.2?(d>0?.35:Math.PI-.35):Math.PI/2;z.pose=Math.abs(d)>dt*14?{k:'walk',a:z.fa,s:z.wl}:{k:'fold'}}else z.pose=z.h>2?{k:'hang'}:{k:'fold'};if(i==6)z.pose={k:'stand'};void u;krkAt(z);return}
 if(E.sg==3){// the sky turns
  krkCam(X0,Y0,3,dt);if(!E.w3){E.w3=1;E.sky=['day','storm',0,2.2];E.skyN='storm';krkSay(z,KRKLN.fu,2.4);sfx('thunder',null,null,1)}z.gx+=(X0-z.gx)*Math.min(1,dt*4);z.pose={k:'stand'};z.fa=Math.PI/2;krkAt(z);shk=Math.max(shk,.06*Math.min(1,t));if(t>2.4/k)fnlTo(E,4);return}
 if(E.sg==4){z.h=Math.min(70,z.h+dt*60);z.pose={k:'raise'};z.mace=0;krkAt(z);if(Math.random()<dt*5)krkSky1(z);if(t>1.1/k){fnlTo(E,6)}return}
 if(E.sg==6){// the mace comes down like lightning into his hand; the statue goes, and the way back
  if(!E.w6){E.w6=1;z.h=66;z.gx=X0;z.gy=Y0+92;z.pose={k:'raise'};z.mace=1;krkAt(z);krkSay(z,KRKLN.go,2.2);for(let i=0;i<4;i++)E.bo.push({x0:z.x+rnd(-140,140),y0:SCENE.cam.y-520,x1:z.x+17,y1:z.y-96,t:-i*.09,T:.55,w:8,r:190,sd:i*77+3});E.fl=1;shk=1;sfx('krkfall',null,null,1);if(E.skyN!='storm'){E.sky=['day','storm',0,.7];E.skyN='storm'}}
  z.pose={k:'raise'};krkAt(z);krkCam(X0,Y0+10,4,dt);if(t>1.3/k&&!E.w7){E.w7=1;fnlVar(.9);sfx('prtbang',X0,Y0,1);sfx('boom',X0,Y0,1);shk=1;E.fl=.7;wrkBits(60,X0-40,Y0-40,X0+40,Y0+10,170,null,420,['#d9ae4c','#f4dc92','#a87f2e'],'chunk');wrkDust(X0,Y0,10,90,'#d8cdb8',50,140);rg.push({x:X0,y:Y0,l:.7,m:.7,r:260,c:'#ffd86a'});for(const p of PL)if(!p.dead)geoPush(p,Math.PI/2,40)}
  if(t>2.0/k&&!E.w8){E.w8=1;fnlShut();sfx('krkhouse',null,null,.8);shk=.8}if(t>2.6/k){fnlTo(E,7);E.nm=2.6}return}
 // his name; then it is on
 z.pose={k:'hang'};krkAt(z);if(t>.9)krkCam(P.x,P.y,7,dt);if(t>1.5){SCENE.out=1}if(t>2.4/k){SCENE=null;fnlFightOn(E,1)}}
function fnlFightOn(E,b){E.ph='fight';E.t=0;const z=E.z;z.scn=1;z.iv=0;z.gp=.8;z.A=null;z.stn=0;z.mace=1;z.gone=0;E.am=0;E.hpT=KRKE.hT*.5;music(b>2?'kirk2':'kirk1');krkGive(1,0)}
// the statue, the ribbon, the tunnel: the same piece in another state
function fnlVar(v){const S_=wrkS(),t=S_&&S_.T.find(q=>q.k=='gtsstat');if(t)wrkSwap(t,v)}
function fnlShut(){const S_=wrkS(),t=S_&&S_.T.find(q=>q.k=='gtsport');if(!t||(t.o.vr||0)>.5)return;wrkSwap(t,.7);wrkDust(2048,540,12,110,'#8a7a6c',40,120)}
// ================= the fight =================
function fnlFight(E,dt){const z=E.z;if(!z||!zs.includes(z)){/* gone some other way (a cheat, a test) */if(z){z.hp=1;zs.push(z)}krkBeaten(z||krkMake(2048,2000,0));return}krkHaz(E,dt);krkSupply(E,dt)}
// a house that comes down
function fnlFell(h,w){const E=FNL;if(!E)return;if(w=='fall'){/* (whoever stands on the doorstep is out; he is only pushed away) */for(const p of krkAlive())if(p.x>h.x0-16&&p.x<h.x1+16&&p.y+14>h.y0-14&&p.y+14<h.y1+24&&!wrkHouse(p.x,p.y+14,1))geoPush(p,Math.atan2(p.y+14-h.cy,p.x-h.cx),40);for(const p of krkAlive())if(wrkHouse(p.x,p.y+14,1)===h){p.inv=0;krkHurt(p,KRKE.hsD,null);E.hits=(E.hits||0)+1;geoPush(p,Math.atan2(p.y-h.cy,p.x-h.cx),30)}for(const q of zs)if(!q.krk&&!q.krkc&&q.hp>0&&q.x>h.x0&&q.x<h.x1&&q.y>h.y0&&q.y<h.y1){q.npay=1;q.hp=0;try{svPop(q)}catch(e){}}}if(w=='down'){E.houses=(E.houses||0)+1;for(const p of PL)if(!p.dead)for(let i=0;i<4;i++)push(p,10);if(Math.random()<.6)krkBox(...krkIn(h.cx+rnd(-60,60),h.y1+40,20),Math.random()<.3?'hp':'am')}}
// ================= a life lost: his bar is full again, everybody stands somewhere clear =================
function fnlLife(){const E=FNL,z=E.z;LIVES--;LLB=3;zs=zs.filter(q=>q===z);nq=[];ep=[];bs=[];pd=[];fr=[];rg=[];pend=0;BRK=null;E.K=[];E.L=[];E.R=[];E.M=null;E.G=[];E.sun=null;E.lost=(E.lost||0)+1;E.lives=(E.lives||0)+1;if(HS.WRK)HS.WRK.F=[];if(z){krkClearHold(z);z.grbd=null;z.A=null;z.stn=0;z.trail=null;z.mace=1;z.gone=0;z.iv=9;krkBar(z,E.bar,E.lost);z.q=0}const c=z?[z.gx,z.gy]:FNLST;let q=null;for(let i=0;i<30&&!q;i++){const e=svPt(c[0],c[1],300,520);if(e&&!wrkHouse(e.x,e.y)&&e.y>620&&e.y<3240)q=e}q=q||{x:2048,y:2300};PL.forEach((p,i)=>{p.dead=0;p.dn=0;p.rv=0;p.krg=0;p.hp=p.mx;p.inv=3.4;p.eat=null;p.bn=0;p.dd=0;p.slk=1;p.x=q.x+[0,28,-28,0][i%4];p.y=q.y+[0,0,0,26][i%4];for(let n=0;n<4;n++)push(p,9)});P=PL[0];E.ph='again';E.t=0;E.sky=[E.skyN,E.skyN,0,1];krkGive(2,0);music(E.bar>2?'kirk2':'kirk1')}
{const l0=lifeLost;lifeLost=function(){if(FNL&&FNL.z&&/fight|again|come/.test(FNL.ph)){fnlLife();return}return l0.apply(this,arguments)}}
function fnlAgain(E,dt){const z=E.z,f=krkFeet(krkAlive()[0]||P);krkGo(z,z.gx+(z.gx-f[0])*.4,z.gy+(z.gy-f[1])*.3,120,dt,70);[z.gx,z.gy]=krkIn(z.gx,z.gy,30);z.fa=Math.atan2(f[1]-z.gy,f[0]-z.gx);z.pose={k:'hang'};if(!E.ag){E.ag=1;krkSay(z,krkPickL(KRKLN.again),2.2)}krkAt(z);if(E.t>2.3){E.ag=0;E.ph='fight';E.t=0;z.iv=0;z.gp=.6}}
const fnlBack=()=>FNL&&FNL.ph=='road'?'BACK TO THE ROAD':'KIRK’S BAR '+(FNL?FNL.bar:1)+' STARTS OVER',fnlAgainT=()=>'to fight on (bar '+(FNL?FNL.bar:1)+' of 4 starts over)';
// ================= beaten =================
function krkBeaten(z){const E=FNL,T=ZT[15];if(E.ph=='end')return;for(const q of zs)if(q!==z&&q.hp>0){q.npay=1;q.hp=0;try{svPop(q)}catch(e){}}E.K=[];E.L=[];E.R=[];E.G=[];E.M=null;E.sun=null;ep=[];nq=[];krkClearHold(z);z.grbd=null;for(const p of PL){p.krg=0;p.slk=1;if(p.dn){p.dn=0;p.rv=0;p.hp=Math.max(1,Math.ceil(p.mx*.34));p.inv=2}}kills++;P.k=(P.k||0)+1;try{pKill(z,T);zCash(T);gainXP(100)}catch(e){}
 z.hp=1;z.iv=1e9;z.A=null;z.stn=0;z.trail=null;z.mace=1;z.gone=0;E.ph='end';E.t=0;E.sg=0;E.s0=0;SCENE=krkScn();music(null);FT.push({x:z.x,y:z.y-90,t:'THE LAST BAR IS GONE',c:'#9be860',l:2.4});sfx('thunder',null,null,1);E.fl=.6;shk=.8}
function fnlEnd(E,dt){const t=E.t-E.s0,k=KRKE.sc,z=E.z;krkSafe();if(E.sg<2)for(const p of PL)if(!p.dead)p.a=Math.atan2(z.gy-p.y-16,z.gx-p.x);
 if(E.sg==0){// he falls out of the air, the mace out of his hand: it breaks
  krkCam(z.gx,z.gy-20,4,dt);z.h=Math.max(0,z.h-dt*(160+t*500));z.pose=z.h>0?{k:'sink'}:{k:'kneel'};z.mace=t<.7?1:0;krkAt(z);if(z.h<=0&&!E.e1&&t>.7){E.e1=1;krkSlam(z.gx,z.gy,70,{k:.6,shk:.8});sfx('clank',z.x,z.y,1);sfx('encShatter',z.x,z.y,1);wrkBits(20,z.gx-10,z.gy-10,z.gx+30,z.gy+10,60,null,260,['#6f4a2a','#a5764a','#7b8290','#a9b0be','#d9ae4c'],'chunk');E.fl=.5;E.sky=[E.skyN,'gold',0,5];E.skyN='gold'}if(t>2.2/k)fnlTo(E,1);return}
 if(E.sg==1){// what he says last; what he hears last
  krkCam(z.gx,z.gy-6,3,dt);z.pose={k:'kneel'};krkAt(z);const L=[KRKLN.e1,KRKLN.e2,KRKLN.e3,KRKLN.e4,KRKLN.e5],i=Math.floor(t/(3/k));if((E.li2==null?-1:E.li2)<i&&i<L.length){E.li2=i;if(i==3)E.say={p:krkAlive()[0]||P,L:L[i],t:0,T:2.8/k};else krkSay(z,L[i],2.8/k)}if(i>=4)z.gold=cl((t-12/k)/(2.6/k),0,1);if(i==4&&!E.e2){E.e2=1;sfx('kcharge',z.x,z.y,1)}if(E.t>2){E.sk=krkPress()?(E.sk||0)+dt:0;if(E.sk>.7){fnlTo(E,2);z.gold=1;return}}if(t>15.2/k)fnlTo(E,2);return}
 if(E.sg==2){// gold from head to foot. A crack. Then he is only pieces
  z.gold=1;z.sl=null;z.pose={k:'kneel'};krkAt(z);if(t>1.1&&!E.e3){E.e3=1;sfx('encCrack',z.x,z.y,1)}if(t>2&&!E.e4){E.e4=1;z.gone=1;z.hp=0;zs=zs.filter(q=>q!==z);sfx('krkgold',z.x,z.y,1);shk=.5;wrkBits(70,z.gx-20,z.gy-6,z.gx+20,z.gy+8,84,null,230,['#d9ae4c','#f4dc92','#a87f2e','#fff3c4'],'chunk');wrkDust(z.gx,z.gy,6,60,'#f4dc92',40,70);E.sky=['gold','day',0,5];E.skyN='day'}if(t>4.2/k)fnlTo(E,3);return}
 // quiet. The sun, the sprinklers, what is left of the place
 if(!E.e5){E.e5=1;music('dawn');E.c1=[SCENE.cam.x,SCENE.cam.y]}const u=krkE(t/(7/k));SCENE.cam.x=E.c1[0]+(FNLST[0]-E.c1[0])*u;SCENE.cam.y=E.c1[1]+(FNLST[1]+60-E.c1[1])*u;if(t>2&&t<2.1)E.ov=t;E.fin=t;if(t>7.6/k)E.fb=Math.min(1,(E.fb||0)+dt*(1/1.6+1/.8));if(E.fb>=1&&!E.won){E.won=1;fnlWin()}}
// what a run here pays (Zombie Pts, in place of the waves), and what the result screens show in place of the wave
const fnlBars=()=>!FNL?0:FNL.ph=='won'||FNL.ph=='end'?4:FNL.z?FNL.bar-1:0,fnlPay=win=>(win?4:fnlBars())*KRKE.zp;
function fnlWin(){FNL.ph='won';for(const p of PL)p.slk=1;campRec(7);const ci=7;SCENE=null;CWIN={ci,m:cCampId(),nx:campNx(),esc:3};over(1)}
{const h0=escCwH;escCwH=function(){const C=CWIN;if(!C||C.esc!==3)return h0();const own=(S.ac.un||[]).includes(7),E=FNL||{},n=E.houses||0;return `<h2 style="color:var(--tox)">THE OUTBREAK IS OVER</h2><div class=cwin><canvas data-ch=7 width=84 height=96></canvas><div><b>Kirk waited for his guests to the very end. ${n>=7?'You left him not one house to put them up in.':n?'You left him '+(7-n)+' of his seven houses.':'His houses are all still standing. They are yours now.'}</b><small>${own?'What was left of him has been glued back together: play as Kirk in Free Play. ':''}${C.nx!=null?'Still open: '+MP[C.nx].n+' ('+SEC[secOf(C.nx)].n+').':cBeat(S.ac)>=SORD.length?'You beat the whole campaign. Every map is open in free play.':'Pick your next map on the campaign map.'}</small></div></div>`}}
// ================= the screen =================
function krkPassDraw(s){const F=KRKJ.F.fly2,T=krkTint('#0a0610');if(!F||!T)return;X.save();X.globalAlpha=.34*Math.min(1,s.t*3,(3-s.t)*3);X.translate(s.x,s.y);const f=Math.cos(s.a)<0;X.rotate(f?Math.atan2(-Math.sin(s.a),-Math.cos(s.a)):s.a);X.scale(f?-1.7:1.7,1.2);X.drawImage(T,F[0],F[1],F[2],F[3],-F[4],-F[5]+KRKM,F[2],F[3]);X.restore()}
{const t0=svTalk;svTalk=function(){t0.apply(this,arguments);const E=FNL,s=E&&E.say;if(s&&s.p&&!s.p.dead&&X)try{svBubble(s.p.x,s.p.y-32,s.L,Math.min(1,s.t*4,(s.T-s.t)*3),s.p.ci)}catch(e){}}}
const krkArrow=(x,y,l)=>{const k=tutZ();escArrow(cam.x+(x-cam.x)*k,cam.y+(y-cam.y)*k,l)};
function fnlLeft(){const E=FNL;return E.ph=='road'?'THE ROAD OUT':E.ph=='walk'?'NOBODY HERE':E.ph=='fight'||E.ph=='again'?'BAR '+E.bar+' OF 4':''}
// his four bars: the ones still to come as small blocks, the one now as a long bar
function krkBarsDraw(E){const z=E.z,F='"Press Start 2P", ui-monospace, monospace',s=H<520,bw=Math.min(W-60,s?300:440),bx=Math.round((W-bw)/2),by=H-(s?26:40),u=cl(z.hp/z.mh,0,1);E.hs=E.hs==null?1:E.hs+(u-E.hs)*.08;if(E.hs<u)E.hs=u;hpanel(bx-10,by-(s?24:34),bw+20,s?42:58);X.textAlign='left';X.textBaseline='alphabetic';X.font=(s?9:12)+'px '+F;X.fillStyle='#ffcf40';X.fillText('KIRK',bx,by-(s?8:12));for(let i=0;i<4;i++){const w=s?14:22,x=bx+bw-(4-i)*(w+5)+5,on=i>=E.bar;X.fillStyle='#070a08';X.fillRect(x-1,by-(s?17:24),w+2,s?10:12);X.fillStyle=i<E.bar-1?'#3a2a2a':i==E.bar-1?'#ffd86a':'#c22c35';X.fillRect(x,by-(s?16:23),w,s?8:10);void on}
 X.fillStyle='#070a08';X.fillRect(bx-2,by-2,bw+4,s?14:18);X.fillStyle='#3a1a1c';X.fillRect(bx,by,bw,s?10:14);X.fillStyle='#f4dc92';X.fillRect(bx,by,bw*E.hs,s?10:14);const st=z.stn>0||z.open>1;X.fillStyle=st&&Math.sin(krkT()*18)>0?'#ff8a5a':['','#d9ae4c','#d98a2c','#d0502c','#c22c35'][E.bar];X.fillRect(bx,by,bw*u,s?10:14);X.fillStyle='rgba(255,255,255,.28)';X.fillRect(bx,by,bw*u,s?3:4);if(z.iv>0&&E.ph=='fight'){X.fillStyle='rgba(160,220,255,.4)';X.fillRect(bx,by,bw*u,s?10:14)}}
function fnlHud(){const E=FNL;if(!E||mode!='play'||!X.fillRect)return;X.save();X.globalAlpha=1;X.lineJoin='round';const s=H<520,PX=ESCPX;if(SCENE&&SCENE.bar>0){const h=Math.round((s?26:54)*geoE(SCENE.bar));X.fillStyle='#000';X.fillRect(0,0,W,h);X.fillRect(0,H-h,W,h)}
 if(E.ph=='road')escCard('THE ROAD UNDER THE MOUNTAIN','The base is gone. The only way is out',E.t);
 if(E.ph=='walk'){escCard('PEARLY GATES',BN.length&&E.wt<30?'Nobody here. Look around; the benches are open':'Nobody here. Look around',E.t);if(fnlNear(P)&&!bnTch()){X.font=(s?15:20)+'px VT323, ui-monospace, monospace';X.textAlign='center';X.lineWidth=4;X.strokeStyle='#070a08';const t=(bnPad(P)?'A':'E')+' · PULL THE CLOTH',y=Math.round(H*.68);X.strokeText(t,W/2,y);X.fillStyle='#ffcf40';X.fillText(t,W/2,y)}}
 if((E.ph=='come'&&E.sg<6||E.ph=='end'&&E.sg==1)&&E.t>1.2){X.font=(s?14:18)+'px VT323, ui-monospace, monospace';X.textAlign='right';X.fillStyle='rgba(233,241,226,.7)';X.fillText(E.sk>0?'SKIPPING …':'hold E, A or fire to skip',W-14,H-(s?9:20))}
 if(E.nm>0){const a=Math.min(1,E.nm*2,(2.6-E.nm)*4),y=H-(s?74:150);X.globalAlpha=Math.max(0,a);X.textAlign='center';X.textBaseline='middle';X.lineWidth=8;X.strokeStyle='#070a08';X.font=(s?20:34)+'px '+PX;X.strokeText('KIRK',W/2,y);X.fillStyle='#ffcf40';X.fillText('KIRK',W/2,y);X.font=(s?16:23)+'px VT323, ui-monospace, monospace';X.lineWidth=5;X.strokeText('demigod, author of the outbreak',W/2,y+(s?20:34));X.fillStyle='#e9f1e2';X.fillText('demigod, author of the outbreak',W/2,y+(s?20:34));X.globalAlpha=1}
 if(E.ph=='fight'||E.ph=='again'){krkBarsDraw(E);const z=E.z,k=tutZ();if(z&&!z.gone&&(z.x<cam.x-10||z.x>cam.x+W/k+10||z.y<cam.y-6||z.y-40>cam.y+H/k))krkArrow(z.gx,Math.max(cam.y-40,z.y),'KIRK');if(E.sun&&E.sun.k<1){X.font=(s?12:20)+'px '+PX;X.textAlign='center';X.textBaseline='middle';X.lineWidth=6;X.strokeStyle='#070a08';const t='GET OUT OF HIS SIGHT!',y=H*.24;X.strokeText(t,W/2,y);X.fillStyle=Math.sin(krkT()*14)>0?'#fff3c4':'#ff8a2a';X.fillText(t,W/2,y);const bw=Math.min(300,W*.5);X.fillStyle='#070a08';X.fillRect(W/2-bw/2-2,y+18,bw+4,10);X.fillStyle='#ffcf40';X.fillRect(W/2-bw/2,y+20,bw*(1-E.sun.k),6)}}
 if(E.ph=='end'&&E.fin>1.2){const a=Math.min(1,(E.fin-1.2)/1.5);X.globalAlpha=a;X.textAlign='center';X.textBaseline='middle';X.font=(s?13:24)+'px '+PX;X.lineWidth=7;X.strokeStyle='#070a08';X.strokeText('NOBODY MOVED IN.',W/2,H*.3);X.fillStyle='#e9f1e2';X.fillText('NOBODY MOVED IN.',W/2,H*.3);if(E.fin>3.6){X.globalAlpha=Math.min(1,(E.fin-3.6)/1.4);X.font=(s?9:14)+'px '+PX;X.lineWidth=5;X.strokeText('NOT THE DEAD. NOT THE GODS.',W/2,H*.3+(s?24:44));X.fillStyle='#ffcf40';X.fillText('NOT THE DEAD. NOT THE GODS.',W/2,H*.3+(s?24:44))}X.globalAlpha=1}
 {const a=fnlWhite(E);if(a>0){X.globalAlpha=a;X.fillStyle='#fff8e6';X.fillRect(0,0,W,H);X.globalAlpha=1}}if(E.fb>0)escFade(E);X.restore();X.textAlign='left';X.textBaseline='alphabetic'}
{const h0=escHud;escHud=function(){h0();if(FNL)try{fnlHud()}catch(e){krkErr('hud',e)}}}
// no waves, no checkpoint: a run of the last battle is not kept for later, and an unfinished one on the old Neighborhood is not offered here
{const s0=cpSave;cpSave=function(){if(FNL)return;return s0.apply(this,arguments)}}
{const r0=rxCan;rxCan=function(){return FNL?0:r0.apply(this,arguments)}}
{const o0=cpOK;cpOK=function(){const c=o0.apply(this,arguments);return c&&c.gm=='c'&&!c.cm&&!c.cr&&fnlMap(c.m)?null:c}}
// another map, or the main menu: it is over
{const m0=encMake;encMake=function(d){if(!d||!GTSIDS.has(d.id))FNL=null;return m0.apply(this,arguments)}}
{const m0=menu;menu=function(){FNL=null;return m0.apply(this,arguments)}}
// ================= test mode (switch "Boss intro key"): U, or the pause screen =================
const fnlDt=()=>typeof DT=='function'&&DT('encu')&&mode=='play'&&!!FNL,FNLNX=[['cleave','SWINGS'],['ram','FLIES THROUGH'],['dive','DIVES'],['car','THROWS A CAR'],['roll','ROLLS A CAR'],['mace','THROWS THE MACE'],['storm','LIGHTNING'],['crack','CRACKS'],['grab','GRABS'],['sun','BURNING SKY'],['roof','THROWS A ROOF'],['rain','RAIN OF CARS'],['dead','CALLS THE DEAD']];
function fnlNext(k){if(!fnlDt()||FNL.ph!='fight'||!KRKA[k])return 0;const E=FNL,z=E.z;E.nx=k;if(k=='sun')E.sunC=0;if(k=='dead')E.deC=0;if(!z.A&&!(z.stn>0))z.gp=Math.min(z.gp,.3);return 1}
{const d0=encDev;encDev=function(){if(!fnlDt())return d0.apply(this,arguments);const E=FNL,z=E.z;if(E.ph=='road'){PL.forEach((p,i)=>{if(!p.dead){p.x=800+[0,-26,26,0][i%4];p.y=FNLOUT+20}});return 1}if(E.ph=='walk'){E.pull=1;return 1}if(E.ph=='come'){if(E.sg<6){E.t=Math.max(E.t,1.1);E.dvS=1}return 1}if(E.ph=='fight'){z.iv=0;if(z.hold)krkClearHold(z);hurt(z,1e9,0,0);return 1}if(E.ph=='end'&&E.sg==1){fnlTo(E,2);z.gold=1;return 1}return 1}}
{const q0=encPause;encPause=function(){const s=q0();if(!s||!FNL||FNL.ph!='fight')return s;return s+'<div class=pzl><span class=cwk>TEST MODE · WHAT KIRK DOES NEXT</span><div class=pzlb>'+FNLNX.map(([k,n])=>`<button data-q=1 class=nb onclick="resume();fnlNext('${k}')">${n}</button>`).join('')+'</div></div>'}}
