//# bosses/sea-scene.js — the ocean fight (bosses/sea.js) from end to end: the quiet crossing, the omen, how he comes up, the fight's weather, a lost life, his end, the last stretch to the Island; George on board, gulls, crates, the swimming dead; the hooks into the game (Dec 23, 2026)
// ---------- what is said ----------
// George, who raised him. One line of these at a time in a bubble over his head; a warning cuts the small talk short (seaCall)
const SEALN={c1:[['No land. No dead people.','I could get used to this.']],c2:[['Would somebody take the wheel?','I get seasick up here.']],c3:[['You steer, I’ll sit in the bath.','It’s where I think.']],c4:[['Gill loved the sea, you know.','On television.']],c5:[['He’ll have found something','to eat out here by now.']],
 o1:[['Where are the gulls going?']],o2:[['That’s not a school of fish.','That’s … one fish.']],o3:[['Nobody move.']],r1:[['Gill?! …','Look how BIG you’ve gotten!']],r2:[['He only wants a cuddle.','Don’t let him.']],ag:[['He’s still here! Of course he is.','Where would he go?']],
 claw:[['HAND! Mind the hand!'],['He wants to pet the boat!','DON’T LET HIM PET THE BOAT!'],['Other foot! Under the OTHER hand!']],bite:[['He’s going to bite!','Steer her out from under him!'],['TEETH! Hard over!'],['He was a biter as a baby, too!']],wave:[['He’s gone out for a run-up …','WAVE! Turn her nose into it!'],['Another one! Bow first!'],['Nose into it! NOSE!']],waveok:[['Ha! Like cutting cake!'],['That’s seamanship, that is.']],wavebad:[['Not SIDEWAYS! Nobody','takes a wave SIDEWAYS!'],['I told you! The NOSE!']],
 under:[['He’s right under us!','Full speed, get away from there!'],['Don’t look down. DRIVE!']],charge:[['He’s taking a run at us!','Get out of his way!'],['Here comes the sail again!']],jet:[['He’s gargling! Get behind','the wheelhouse!'],['Mouthwash! Take cover!']],tail:[['TAIL! Get out from under it!'],['Mind the back end of him!']],whirl:[['He’s pulled the PLUG!','Full speed! Away from it!']],
 miss:[['Ha! Missed! That’s my boy.']],open:[['He’s stuck! Tickle him!'],['NOW! Let him have it!'],['Go on! He can take it!']],m2:[['Gill! What did we say','about splashing?!']],m3:[['He’s overtired.','This is how he gets.']],am:[['Shells! They were under the soap.'],['Found some more in the tub!'],['Dry as a bone. Mostly.']],cr:[['Something’s floating there!','Get us alongside!']],zz:[['Swimmers! They want aboard!'],['More of them! In the WATER?!']],
 e1:[['Gill! GILL! That’s ENOUGH now.']],e2:[['Bath time’s over, boy.']],e3:[['Eleven years …','He always hated it','when the water ran out.']],x1:[['He left us his duck.']],x2:[['Gulls! Where there’s gulls','there’s garbage!']],x3:[['LAND! There she is!','It doesn’t even smell!']]};
const SEAWR={claw:1,bite:1,wave:1,under:1,charge:1,jet:1,tail:1,whirl:1,zz:1,o1:2,o2:2,o3:2,r1:3,r2:2,ag:3,m2:3,m3:3,e1:3,e2:3,e3:3,x1:3,x2:3,x3:3,wavebad:1,waveok:1};   // (how much a line matters: it cuts one that matters less or as much)
function seaCall(k,l){const E=SEA,L=SEALN[k];if(!E||!L)return;const p=SEAWR[k]||0,c=E.say;if(c&&c.t<c.l*.8&&p<c.p)return;if(!p&&c&&c.t<c.l)return;const n=E.ln||(E.ln={}),i=n[k]=(n[k]==null?-1:n[k])+1;if(p==1&&i>=L.length&&i%2&&k!='whirl')return;const t=L[i%L.length];E.say={k,L:t,t:0,l:l||1.5+t.join(' ').length*.045,p}}
const seaVH=()=>drawW.z?drawW.H0:H,seaTo=(ph)=>{SEA.ph=ph;SEA.pt=0;SEA.sg=0};
// ----- the picture closes in for a scene (black bars, hands off): SCENE as in George's fight -----
const seaScene=()=>{SCENE=geoScn();SCENE.z=SCENE.z0=SEA.z||1;SCENE.cam.x=SEA.cam.x;SCENE.cam.y=SEA.cam.y;for(const p of PL){p.mv=0}},seaDry=()=>{for(const p of PL)if(!p.dead){p.inv=Math.max(p.inv||0,.58);p.eat=null}};
// ----- from the port's last fade -----
function seaStart(){const G=GEO;G.ph='sea';G.t=0;KN=null;for(const p of PL){p.ab=0;p.slk=1;p.inv=0;if(p.dn&&!p.dead){p.dn=0;p.rv=0}if(!p.dead)p.hp=p.mx}try{seaBuild()}catch(e){seaSay('build',e);geoWin();return}G.fb=1;SCENE=null;seaTo('calm');SEA.fi_=1;banner=0;music('seacalm');zs=[];toSp=0;bossQ=-1;BRK=null;nzn=''}
// ================= every frame: what happens when =================
function seaTick(dt){const E=SEA,G=E.G,t=E.pt,C=SEAC,any=PL.some(alive);if(SCENE)SCENE.bar=cl((SCENE.bar||0)+(SCENE.out?-dt*2.6:dt*2.4),0,1);if(E.fi_){GEO.fb=Math.max(0,(GEO.fb||0)-dt/1.4);if(GEO.fb<=0)E.fi_=0}
 E.hT=E.helm?(E.hT||0)+dt:0;E.noH=E.helm?0:(E.noH||0)+dt;
 if(E.ph=='calm'){E.wT=.10;const at=(s,k)=>{if(t>=s&&t-dt<s)seaCall(k)};at(1.4,'c1');at(6.4,E.helm?'c3':'c2');at(11.5,'c4');at(17,E.helm?'c5':'c2');E.gst=null;if(t>C.ca0&&(E.hU||0)>5||t>C.ca1)seaTo('omen');if(E.helm)E.hU=(E.hU||0)+dt;return}
 // ---- something is down there ----
 if(E.ph=='omen'){E.wT=.2;const at=(s,f)=>{if(t>=s&&t-dt<s)f()};at(.02,()=>{E.gGo=1;music(null);sfx('seagull',SEAC0[0]+100,SEAC0[1]-200)});at(.9,()=>seaCall('o1'));for(const s of[2,3,3.8,4.4,4.9,5.3,5.65,5.95,6.2,6.4])at(s,()=>sfx('seaping',null,null,.9));at(2.4,()=>sfx('searumble',SEAC0[0],SEAC0[1],.7));at(4.6,()=>seaCall('o2'));
  // the shadow: longer than the picture is wide, from below left to above right, under the boat
  {const u=(t-2.2)/5,a=-.62;E.om=u>0&&u<1?{x:E.sx+Math.cos(a)*(u-.5)*3300,y:E.sy+Math.sin(a)*(u-.5)*3300,a,k:Math.min(1,u*5,(1-u)*5)}:null;if(E.om)shk=Math.max(shk,.05+.05*Math.sin(u*3.14));if(u>.36&&u<.66)E.b.hw+=dt*46}
  // and then two eyes open, straight below
  E.ey=t>7.1?{x:E.sx,y:E.sy-150,k:t<8.7?seaIO((t-7.1)/.35)*(t>7.9&&t<8.02?.1:1):seaIO((9.05-t)/.35)}:null;at(7.1,()=>{sfx('gillfar',SEAC0[0],SEAC0[1]);seaCall('o3')});if(t>9.2){E.ey=E.om=null;seaTo('rise')}return}
 // ---- he comes up ----
 if(E.ph=='rise'){seaDry();if(!E.sg){E.sg=1;seaScene();music(null);const g=seaGill(-1.57);g.dep=1;seaGo(g,'rise');E.gst={a:E.b.a,v:34}}return}
 if(E.ph=='again'){seaDry();if(!E.sg){E.sg=1;const g=seaGill(-1.57);g.dep=1;seaGo(g,'back');seaCall('ag')}return}
 if(E.ph=='fight'){E.am=(E.am||0)+dt;E.gGo=1;E.gst=E.wh?{a:Math.atan2(E.sy-E.wh.y,E.sx-E.wh.x),v:C.gv*1.3}:null;if(!G||!G.Z.face&&!G.dead&&E.pt>1&&G.on&&!zs.some(z=>z.sea)){/* gone some other way (a test, a cheat): as if he had been beaten */seaBeat();return}if(G.md>=2||E.pt>20)E.wT=Math.max(E.wT,G.md==1?.26:G.md==2?.6:1);seaCrewTick(dt);seaTub(dt);return}
 if(E.ph=='end'){seaDry();return}
 if(E.ph=='cross'){seaDry();E.wT=0;const at=(s,f)=>{if(t>=s&&t-dt<s)f()};E.dn=seaIO(t/6);E.sho=seaIO((t-9)/7);E.gst={a:-.35,v:C.gv*2};at(.4,()=>music('seacalm'));at(1.6,()=>{E.duck&&(E.duck.go=1)});at(3.6,()=>seaCall('x1'));at(5.4,()=>{E.gGo=0;seaGulls(6);sfx('seagull',SEAC0[0]+100,SEAC0[1]-160)});at(8,()=>seaCall('x2'));at(12.4,()=>{seaCall('x3',3.4);sfx('seahorn',SEAC0[0],SEAC0[1])});if(t>16.4){GEO.fb=Math.min(1,(GEO.fb||0)+dt/1.6);if(GEO.fb>=1&&!GEO.won2){GEO.won2=1;geoWin()}}}}
// ================= his scenes, as things he does (SEAK, bosses/sea-fight.js) =================
SEAK.rise={b(G,A){A.own=1;A.stay=1;G.wet=0;G.bk=0;const r=seaExt(-1.57)+300;G.x=SEAC0[0];G.y=SEAC0[1]-r;const H=G.hd;H.x=G.x;H.y=G.y+96;H.h=-440;H.yaw=1.5708;H.pit=.12;H.lid=1;H.jaw=.04;H.ear=.05;H.brow=0},
 u(G,A,dt){const E=SEA,k=SEAC.sc,t=A.t*k,H=G.hd,W_=seaS(G.x,G.y+70);G.drift=0;const at=(s,f)=>{if(t>=s&&t-dt*k<s)f()};
  // the water stands up; the boat leans away from it
  const vh=seaVH()/(E.z||1);E.look=t<7.4?{x:0,y:-vh*seaMix(.10,.27,seaIO(t/1.6))}:null;E.zk=t<7.4?seaMix(1,.92,seaIO(t/2)):1;
  at(.05,()=>sfx('searumble',G.x,G.y,1));if(t<4.2){shk=Math.max(shk,.05+.14*seaIO(t/2.5));const r=70+130*seaIO(t/2),n=LMX?2:5;for(let i=0;i<n;i++){const a=Math.random()*6.283,q=Math.sqrt(Math.random())*r;seaFoam(W_[0]+Math.cos(a)*q,W_[1]+Math.sin(a)*q,18,1.1,1)}if(Math.random()<dt*(LMX?20:60)){const a=Math.random()*6.283;seaDrop(W_[0]+Math.cos(a)*r*.7,W_[1]+Math.sin(a)*r*.6,-40,rnd(-30,30),rnd(-30,30),rnd(60,190)*(.4+t*.2),4,2)}{const q=seaD(G.x,G.y);E.b.kr+=(Math.sign(q[1]||1)*.10-E.b.kr)*dt*2}}
  // the comb first, like a sail; a rubber duck; and then all the rest of him
  const u=seaIO((t-1.3)/3.0),u2=seaIO((t-3.9)/.9);H.h=seaMix(-440,128,Math.pow(u,1.15))+Math.sin(t*1.6)*4;H.x=G.x+Math.sin(t*.9)*5*u;H.y=G.y+96+u2*34;H.pit=seaMix(.12,-.52,seaIO((t-2.8)/1.6));if(t>1.2&&t<4.6)G.wet=2.6;
  at(1.5,()=>{seaSplash(W_[0],W_[1],LMX?40:90,240,120);sfx('seaup',G.x,G.y,1)});at(2.5,()=>{seaSplash(W_[0],W_[1],LMX?50:140,300,170);sfx('seaburst',G.x,G.y,.8)});at(3.3,()=>sfx('gillbreath',G.x,G.y));
  // his eyes open, he sees them. The duck squeaks
  H.lid=t<3.75?1:t<4.05?seaMix(1,.1,(t-3.75)/.3):t>4.7&&t<4.82?1:.12;H.ear=.05+.6*seaIO((t-4)/.6);H.brow=.1+.5*seaIO((t-5)/.4);H.ex=Math.sin(t*2.2)*.25*(t<5?1:0);at(4.62,()=>{sfx('seaduck',G.x,G.y,1);A.dk=1});
  // the bellow
  const r=seaIO((t-5.0)/.35)*(1-seaIO((t-6.7)/.4));H.jaw=.05+.95*r;H.pit-=.36*r;H.h+=26*r;H.rol=Math.sin(t*27)*.03*r;at(4.95,()=>sfx('gillbreath',G.x,G.y,.8));at(5.2,()=>{sfx('gillroar',G.x,G.y,1);sfx('gillbig',G.x,G.y,1);seaFlash(.8);E.nm=2.7;for(let i=0;i<(LMX?40:120);i++){const q=seaS(G.x+rnd(-60,60),G.y+210);seaDrop(q[0],q[1],H.h+60,rnd(-240,240),rnd(120,430),rnd(-40,150),Math.random()<.4?5:3,2)}for(const p of PL)if(alive(p)){const f=seaD(SEAC0[0],SEAC0[1]+1);seaFling(p,f[0],f[1],16)}});if(r>.3){shk=Math.max(shk,.34);E.b.kr*=.9}
  at(6.5,()=>seaCall('r1'));if(t>7.3&&SCENE)SCENE.out=1;for(const q of SEAPK)H['_'+q]=0;H._yaw=0;if(t>7.9){SCENE=null;E.look=null;E.zk=1;A.own=0;A.stay=0;G.dep=0;G.gp=1.4;seaTo('fight');music('seaboss');banner=0;seaCall('r2');E.crT=11;return 1}return 0},e(){}};
// after a lost life: up at once, a bellow, and on with it
SEAK.back={b(G,A){G.dep=1;A.stay=0},u(G,A,dt,P){G.dep=0;if(!A.sp&&G.hd.h>-120){A.sp=1;const q=seaS(G.hd.x,G.hd.y+40);seaSplash(q[0],q[1],LMX?40:120,300,150);sfx('seaburst',G.x,G.y,.8);G.wet=2.4}P.w=3.8;if(A.t>1.1&&A.t<1.9){P.jaw=1;P.pit=-.86;P.ear=1;shk=Math.max(shk,.2);if(!A.r){A.r=1;sfx('gillroar',G.hd.x,G.hd.y)}}if(A.t>2.2){seaTo('fight');G.gp=1;SEA.crT=12;music('seaboss');return 1}return 0}};
// ----- beaten: the plug is out, and he goes the way of all bath water -----
function seaBeat(){const E=SEA,G=E.G,T=ZT[15],F=G.Z.face;if(G.dead)return;G.dead=1;G.hp=0;const A=G.A;if(A&&SEAK[A.k]&&SEAK[A.k].e)try{SEAK[A.k].e(G,A)}catch(e){seaSay('beat',e)}G.A=null;G.op=null;G.drift=null;E.wv=null;E.wh=null;E.flow=null;G.glow=1;for(const z of zs)if(z.hp>0&&!z.sea){z.hp=0;try{svPop(z)}catch(e){}}kills++;P.k=(P.k||0)+1;try{pKill(F||{x:G.hd.x,y:G.hd.y,t:15,ci:29},T);zCash(T);gainXP(25)}catch(e){}
 for(const z of zs)if(z.sea)z.hp=0;G.Z={};ep=[];nq=[];E.CR=[];for(const p of PL){p.slk=1;if(p.dn&&!p.dead){p.dn=0;p.rv=0;p.hp=Math.max(1,Math.ceil(p.mx*.34));p.inv=2}}seaTo('end');seaScene();music(null);E.gst={a:E.b.a,v:20};E.cT=null;const H=G.hd;if(H.h<-60||G.dep>.5||!isFinite(H.x)){const r=seaExt(-1.57)+300;G.fi=-1.57;G.x=SEAC0[0];G.y=SEAC0[1]-r;H.x=G.x;H.y=G.y+90;H.h=-60}G.dep=0;seaGo(G,'end');sv()}
SEAK.end={b(G,A){A.own=1;A.stay=1;A.f=seaFrom(G.hd);A.x=G.hd.x;A.y=G.hd.y;sfx('gillroar',A.x,A.y,.8);sfx('gillyelp',A.x,A.y);seaFlash(1);shk=.6},
 u(G,A,dt){const E=SEA,k=SEAC.sc,t=A.t*k,H=G.hd,vh=seaVH()/(E.z||1);const at=(s,f)=>{if(t>=s&&t-dt*k<s)f()};G.drift=0;E.look={x:cl((G.x-SEAC0[0])*.45,-260,260),y:cl((G.y-SEAC0[1])*.42,-vh*.27,vh*.1)};E.wT=t<2.5?E.wx:.12;
  // he drifts to where one sees him best
  const r=seaExt(-1.57)+250,hx=SEAC0[0],hy=SEAC0[1]-r;A.x+=(hx-A.x)*Math.min(1,dt*1.3);A.y+=(hy-A.y)*Math.min(1,dt*1.3);G.x=A.x;G.y=A.y-80;for(const h of G.H)if(h&&h!==A.h)seaHandOff(G,h,dt);
  const sk_=seaIO((t-3.4)/4.4),sp=Math.pow(Math.max(0,t-3.2),2.1)*.36,ra=26*(1-sk_)*seaIO((t-3)/1.5);H.x=A.x+Math.cos(sp)*ra;H.y=A.y+Math.sin(sp)*ra*.7;
  if(t<3.2){const u=seaIO(t/.7),rl=Math.sin(t*7)*.12*(1-seaIO((t-1.4)/1.4));seaBlend(H,A.f,{h:96,yaw:1.5708,pit:-.7+.3*seaIO((t-1.6)/1.2),rol:rl,jaw:t<1.3?.9:.25,ear:t<1.3?1:.15,brow:-.35,lid:t<1.3?.2:.45,ex:Math.sin(t*3)*.3,ey:0},u);H.x=seaMix(A.f.x,H.x,u);H.y=seaMix(A.f.y,H.y,u)}
  else{H.yaw=1.5708+sp;H.h=96-sk_*540;H.pit=-.4-.35*seaIO((t-3.4)/1.5);H.rol=Math.sin(t*3)*.12;H.jaw=.2+.25*Math.abs(Math.sin(t*4));H.lid=.3;H.ear=.2;H.brow=-.4}
  for(const q of SEAPK)H['_'+q]=0;H._yaw=0;at(.9,()=>seaCall('e1'));at(2.6,()=>{sfx('seaplug',A.x,A.y,1);FT.push({x:A.x,y:A.y-60,t:'POP!',c:'#ffe27a',l:1.2});const q=seaS(A.x,A.y);E.wh={x:q[0],y:q[1],r:30,R:330,k:0,t:0,s:1,end:1}});at(3.5,()=>seaCall('e2',3));
  if(E.wh){const w=E.wh,q=seaS(A.x,A.y);w.x=q[0];w.y=q[1];w.k=t<8.2?Math.min(1,w.k+dt/1.4):Math.max(0,w.k-dt*.9);w.r=w.R*(.3+.7*seaIO(w.k));if((A.sn=(A.sn||0)-dt)<=0&&t<8){A.sn=.8;sfx('seadrain',A.x,A.y,.5+.5*sk_)}if(w.k<=0)E.wh=null}
  // one hand stays up to the last, and waves
  if(t>4.6&&!A.h&&!A.hd_){A.hd_=1;A.h=G.H[0]={i:0,x:A.x+90,y:A.y+20,h:-190,ex:A.x+60,ey:A.y-20,eh:-190,yaw:1.57,pit:-1.3,rol:0,cu:.1,sp:1.1,on:1,wet:1.4}}
  if(A.h){const h=A.h,u=seaIO((t-4.6)/1.1),d=seaIO((t-7.1)/1.3),wv=Math.sin(t*8)*.42*(1-d),an=.5-sp*.5,R=seaMix(120,16,d);h.ex=A.x+Math.cos(an)*R;h.ey=A.y+Math.sin(an)*R*.6;h.eh=-160;h.x=h.ex+wv*40;h.y=h.ey+34;h.h=seaMix(-170,120,u)-d*330;h.yaw=1.5708+wv*.6;h.pit=-1.15;h.rol=wv;h.cu=.08+.1*Math.abs(wv);for(const q of['_x','_y','_h','_pit','_cu','_yaw','_rol'])h[q]=0;if(h.h<-185&&d>.5){G.H[0]=null;A.h=null}}
  at(8.45,()=>{sfx('seaglug',A.x,A.y,1);const q=seaS(A.x,A.y);seaSplash(q[0],q[1],LMX?30:70,240,80);G.on=0});at(9.3,()=>{const q=seaS(A.x,A.y+20);E.duck={x:q[0],y:q[1],t:0};seaSplash(q[0],q[1],10,120,26);sfx('seaduck',A.x,A.y,1)});at(9.9,()=>seaCall('e3',4.6));if(t>9)E.dn=Math.min(.35,(t-9)*.12);
  if(t>12.6&&SCENE)SCENE.out=1;if(t>13.2){SCENE=null;E.look=null;E.G=null;seaTo('cross');return 1}return 0}};
// ----- a lost life: the fight again from its beginning, on a boat that has been bailed out -----
function seaLife(){const E=SEA;LIVES--;LLB=3;zs=[];nq=[];ep=[];bs=[];pd=[];fr=[];rg=[];ckClear();KN=null;RH=null;bossQ=-1;toSp=0;pend=0;BRK=null;SCENE=null;SVB=0;E.G=null;E.wv=E.wh=E.flow=E.pull=E.say=E.ey=E.om=null;E.CR=[];E.DU=null;E.helm=null;E.look=null;E.zk=1;E.wT=.15;E.wx=Math.min(E.wx,.35);E.am=0;const b=E.b;b.kp=b.kr=b.kh=0;PL.forEach((p,i)=>{p.dead=0;p.dn=0;p.rv=0;p.hp=p.mx;p.inv=2.4;p.eat=null;p.bn=0;p.dd=0;p.ab=0;p.slk=1;p.fl_=null;p.bo=null;seaPut(p,...[[-20,-30],[-20,30],[-84,-20],[-84,20]][i%4])});P=PL[0];E.gGo=1;seaTo('again');music('seaboss')}
{const l0=lifeLost;lifeLost=function(){if(seaOn()){seaLife();return}return l0.apply(this,arguments)}}

// ================= the weather =================
function seaFlash(k){SEA.fl=Math.max(SEA.fl||0,k);SEA.ft=0;sfx('seathunder',null,null,k)}
function seaWeather(dt){const E=SEA,w=E.wT==null?.1:E.wT;E.wx+=cl(w-E.wx,-dt*.15,dt*.12);const st=seaIO((E.wx-.14)/.62),dn=E.dn||0,sh=E.sho||0,W_=E.W;W_.calm=(1-st)*(1-dn);W_.storm=st*(1-dn);W_.dawn=dn*(1-sh*.8);W_.shoal=dn*sh*.8;E.rain=cl((E.wx-.34)*2.1,0,1);
 if(E.wx>.74&&E.ph=='fight'){E.li=(E.li==null?3:E.li)-dt;if(E.li<=0){E.li=rnd(5,12);seaFlash(.75+Math.random()*.25)}}E.ft=(E.ft||0)+dt;E.fl=Math.max(0,(E.fl||0)-dt*2.6);const L=HS.LT;if(L){const a=Math.round((.55+st*.32-dn*.38)*20)/20;if(L.a!==a)L.a=a}
 for(const s of AMB.S)if(s.sea)s.a.v=s.sea==1?.30+E.wx*.34:s.sea==2?(.16+.30*(E.b.eng||0))*(E.ph=='end'?.4:1):s.sea==3?E.wx*.42:E.rain*.34}
const seaAmb=()=>{AMB.m=HS.CM;AMB.S=[['seawater',1],['seaeng',2],['seawind',3],['searain',4]].map(([s,k])=>({x:SEAC0[0],y:SEAC0[1],sea:k,a:{s,r:99999,v:0}}))};

// ================= George aboard =================
// At the wheel while nobody else is (he holds her on a slow circle); else in his bathtub at the stern, where the ammunition is
const SEAGW=[[84,0],[56,0],[24,0],[-8,40],[-66,64]],SEATU=[-108,65];
function seaMan(dt){const E=SEA,M=E.M||(E.M={u:84,v:0,at:0,to:0,st:'wheel',a:0,p:geoRig(),h:0}),want=E.helm?1:E.noH>2.2?0:M.want||0;M.want=want;const b=E.b,G=E.G;
 if(M.st=='tub'){if(!want){M.st='go';M.at=4;M.u=SEAGW[4][0];M.v=SEAGW[4][1];M.h=0}else{const H=G&&G.on&&G.hd.h>-200?G.hd:null,q=H?[H.x,H.y]:seaW(200,0),w=seaW(...SEATU);M.a=Math.atan2(q[1]-w[1],q[0]-w[0])}M.p.mv=0;return}
 const go=want?SEAGW.length-1:0;if(M.st=='wheel'){if(want){M.st='go'}else{M.a=b.a;M.u=SEAGW[0][0];M.v=SEAGW[0][1];M.p.mv=0;return}}
 // on his way: from one place to the next
 const n=M.at+(go>M.at?1:go<M.at?-1:0),q=SEAGW[n],dx=q[0]-M.u,dy=q[1]-M.v,d=Math.hypot(dx,dy),s=128*dt;M.p.mv=1;if(d>1)M.a=b.a+Math.atan2(dy,dx);if(d<=s){M.u=q[0];M.v=q[1];M.at=n;if(n==go){M.p.mv=0;if(want){M.st='tub';M.u=SEATU[0];M.v=SEATU[1];M.h=10;sfx('seatub',...seaW(...SEATU),.6)}else M.st='wheel'}}else{M.u+=dx/d*s;M.v+=dy/d*s}}
const seaManAt=()=>{const M=SEA.M;return M?seaW(M.u,M.v):seaW(84,0)};
SEAACT.push(act=>{const M=SEA.M;if(!M||M.st=='tub')return;const[x,y]=seaW(M.u,M.v);act({x,y,ff:0},0,()=>{const o=SEA.mo||(SEA.mo={ff:0});o.x=x;o.y=y;seaLift(o,()=>geoMan(X,M,x,y+2))})});
// (in the tub: drawn right after it, cut off at its rim)
function seaTubMan(V){const M=SEA.M;if(!M||M.st!='tub')return;const p=V.pr(SEATU[0]+(SEA.am_>0?Math.sin(SEA.t*18)*2:0),SEATU[1],20);geoMan(X,M,p[0],p[1]+9,11)}
// ammunition out of the tub, when somebody runs low or has been waiting for long
function seaTub(dt){const E=SEA,C=SEAC;E.am_=Math.max(0,(E.am_||0)-dt);if(E.am<C.amT*.5||DR.filter(d=>d.k=='am').length>=2+(MPn>2?1:0))return;const T=[],low=PL.some(p=>alive(p)&&(p.own||[]).some(i=>{if(amSt(p,i))return 0;const k=AMT[i];if(!k)return 0;T.push(k);return(p.am[k]||0)<AMI[k].max*.25}));if(!T.length||!(low||E.am>C.amT*1.6))return;E.am=0;E.am_=1;const q=seaW(-52,rnd(24,52)),a=T[Math.random()*T.length|0];DR.push({x:q[0],y:q[1],k:'am',a,l:18,ph:Math.random()*6});sfx('seatub',q[0],q[1]);seaCall('am')}

// ================= gulls =================
function seaGulls(n){const E=SEA;E.GU=Array.from({length:n},(_,i)=>({a:i/n*6.283,r:rnd(170,460),h:rnd(170,360),v:rnd(.16,.3)*(i%4?1:-1),ph:Math.random()*6,x:0,y:0,go:0}))}
function seaGullUpd(dt){const E=SEA;if(!E.GU)seaGulls(LMX?4:7);for(const g of E.GU){g.a+=g.v*dt;g.ph+=dt*(3+Math.sin(g.a*3)*2);if(E.gGo)g.go+=dt;g.x=SEAC0[0]+Math.cos(g.a)*g.r*1.25+g.go*g.go*170;g.y=SEAC0[1]+Math.sin(g.a)*g.r*.8-g.go*g.go*110;g.d=g.go>0?-.57:g.a+(g.v>0?1.57:-1.57)}if(E.gGo)E.GU=E.GU.filter(g=>g.go<4);if(E.GU.length&&!E.gGo&&Math.random()<dt*.22)sfx('seagull',SEAC0[0]+rnd(-300,300),SEAC0[1]-200,.45)}

// ================= crates adrift =================
// a crate comes by now and then: steer her near and it is hooked aboard (ammunition, sometimes a heart)
function seaCrates(dt){const E=SEA,C=SEAC,L=E.CT||(E.CT=[]),b=E.b;if(E.ph=='fight'){E.ct=(E.ct==null?C.spT*.45:E.ct)-dt;if(E.ct<=0&&L.length<2){E.ct=C.spT*(.8+Math.random()*.4)/(MPn>2?1.5:1);const a=b.a+rnd(-1.1,1.1),r=rnd(430,560);L.push({x:E.sx+Math.cos(a)*r,y:E.sy+Math.sin(a)*r,a:Math.random()*6.28,k:Math.random()<C.spH?'hp':'am',t:0,ph:Math.random()*6});if(!E.crS){E.crS=1;seaCall('cr')}}}
 for(const c of L){c.t+=dt;c.a+=dt*.12;const o=seaO(c.x,c.y),q=seaD(o[0],o[1]),u=cl(q[0],-190,190),h=seaHw(seaT(u)),d=Math.hypot(q[0]-u,Math.max(0,Math.abs(q[1])-h));if(c.hk!=null){c.hk+=dt;const s=seaW(cl(u,-150,10),Math.sign(q[1]||1)*46),w=seaS(s[0],s[1]);c.f=c.f||[c.x,c.y];const k=seaIO(c.hk/.6);c.x=seaMix(c.f[0],w[0],k);c.y=seaMix(c.f[1],w[1],k);c.h=Math.sin(k*3.14)*70+k*SEAFB;if(k>=1){c.off=1;const T=[];for(const p of PL)if(alive(p))for(const i of p.own||[])if(!amSt(p,i)&&AMT[i])T.push(AMT[i]);const kd=c.k=='am'&&!T.length?'hp':c.k;DR.push({x:s[0],y:s[1],k:kd,a:T[Math.random()*T.length|0]||'pa',l:20,ph:0});seaSplinter(s[0],s[1],10);sfx('seahook',s[0],s[1])}}
  else if(d<C.spR-h*0&&d<C.spR*.62){c.hk=0;sfx('seahook',o[0],o[1],.7)}if(Math.hypot(c.x-E.sx,c.y-E.sy)>1250||c.t>70)c.off=1}E.CT=L.filter(c=>!c.off)}

// ================= the swimming dead =================
// They come from far off, only heads and arms over the water, reach her side and climb aboard. z.swm: in the water (z.ri keeps the game's own walking off them); z.brd: aboard, carried by the deck (seaCarry)
function seaCrew(n){const E=SEA,b=E.b;for(let i=0;i<n;i++){if(zs.filter(z=>z.hp>0&&!z.sea).length>=SEAC.crM)return;const a=rnd(0,6.283),r=rnd(560,700),t=[0,0,0,1,1,E.G&&E.G.md>1?2:0][Math.random()*6|0],z=mk(t,0,0);z.swm={x:E.sx+Math.cos(a)*r*1.3,y:E.sy+Math.sin(a)*r,s:0,t:0,ph:Math.random()*6};z.ri=1;z.rT=1;z.npay=0;zs.push(z)}}
function seaCrewTick(dt){const E=SEA,C=SEAC,G=E.G;E.crT=(E.crT==null?12:E.crT)-dt;if(E.crT<=0){E.crT=rnd(19,26)-(G.md-1)*2;const n=Math.round(C['cr'+G.md]+C.crP*Math.max(0,MPn-1));if(n>0&&zs.filter(z=>z.hp>0&&!z.sea).length<3){seaCrew(n);seaCall('zz')}}}
function seaSwim(dt){const E=SEA,b=E.b;for(const z of zs){const w=z.swm;if(!w||z.hp<=0)continue;w.t+=dt;z.ri=1;
  if(w.s==0){const o=seaO(w.x,w.y),q=seaD(o[0],o[1]),u=cl(q[0],-165,150),hw=seaHw(seaT(u)),dx=E.sx-w.x,dy=E.sy-w.y;const tg=seaW(u,Math.sign(q[1]||1)*(hw+6)),gx=tg[0]-o[0],gy=tg[1]-o[1],l=Math.hypot(gx,gy)||1,v=SEAC.crV*(1+.25*Math.sin(w.t*5+w.ph));w.x+=gx/l*v*dt+(b.vx*.72)*dt*(Math.hypot(dx,dy)<420?1:.35);w.y+=gy/l*v*dt+(b.vy*.72)*dt*(Math.hypot(dx,dy)<420?1:.35);w.a=Math.atan2(gy,gx);if((w.f=(w.f||0)-dt)<=0){w.f=.22;seaFoam(w.x,w.y+4,9,.7,1)}
   const p=seaPr(o[0],o[1],-SEAFB+Math.sin(w.t*4+w.ph)*3);z.x=p[0];z.y=p[1]-4;if(l<16){w.s=1;w.t=0;w.u=u;w.v=Math.sign(q[1]||1)*(hw+4);sfx('seaclimb',z.x,z.y,.6)}if(Math.hypot(dx,dy)>1500)z.hp=0}
  else{const k=Math.min(1,w.t/1.0),p=seaW(w.u,w.v*(1-k*.0)-Math.sign(w.v)*Math.max(0,k-.6)*50),h=seaMix(-SEAFB,0,seaIO(k/.7)),q=seaPr(p[0],p[1],h);z.x=q[0];z.y=q[1]-SEAF+(1-Math.min(1,k/.7))*6;w.k=k;if(k>=1){delete z.swm;z.ri=0;z.brd=1;const f=seaKeep(w.u,w.v-Math.sign(w.v)*22,9),g=seaW(f[0],f[1]);z.x=g[0];z.y=g[1]-SEAF;zvoice(z)}}}}
{const r0=zRiseUpd;zRiseUpd=function(z){if(z.swm)return;return r0.apply(this,arguments)}}
// in the water: the head and the arms, a ring of foam where the rest of it is
function seaSwimDr(z){const w=z.swm,cut=w.s?w.k<.7?z.y+18-10*(1-w.k):1e9:z.y+5;X.save();X.beginPath();X.rect(z.x-40,z.y-80,80,cut-z.y+80);X.clip();const r=z.ri;z.ri=0;z._rd=1;try{zDr(z)}finally{z._rd=0;z.ri=r;X.restore()}if(!w.s){X.strokeStyle='rgba(220,238,232,.75)';X.lineWidth=1.6;X.beginPath();X.ellipse(z.x,z.y+5,13+Math.sin(w.t*5)*2,4.6,0,0,7);X.stroke();X.strokeStyle='rgba(220,238,232,.35)';X.beginPath();X.ellipse(z.x,z.y+6,20+Math.sin(w.t*5+1)*3,7,0,0,7);X.stroke()}}
SEAACT.push(act=>{for(const z of zs)if(z.swm&&z.swm.s&&z.hp>0){const p=seaW(z.swm.u,z.swm.v);act({x:p[0],y:p[1],ff:0},0,()=>seaSwimDr(z))}});
// their way on the deck: round the wheelhouse, in through its doors (corner to corner; worked out for each a few times a second)
const SEAND=[[26,-46],[26,46],[132,-46],[132,46],[30,0],[56,0],[67,47],[67,20]],SEANB=(()=>{const f=(a,b)=>{for(let i=1;i<24;i++){const t=i/24,u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t,q=seaKeep(u,v,6);if(Math.abs(q[0]-u)+Math.abs(q[1]-v)>1.5)return 0}return 1};return{f}})();
function seaWay(u,v,tu,tv){if(SEANB.f([u,v],[tu,tv]))return[tu,tv];const N=SEAND,n=N.length;if(!SEANB.g)SEANB.g=N.map(a=>N.map(b=>a===b?0:SEANB.f(a,b)?Math.hypot(a[0]-b[0],a[1]-b[1]):1e6));const d=N.map(a=>SEANB.f(a,[tu,tv])?Math.hypot(a[0]-tu,a[1]-tv):1e6);for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(SEANB.g[i][j]+d[j]<d[i])d[i]=SEANB.g[i][j]+d[j];let b=null,bd=1e5;for(let i=0;i<n;i++){if(d[i]>=1e6||!SEANB.f([u,v],N[i]))continue;const e=Math.hypot(N[i][0]-u,N[i][1]-v)+d[i];if(e<bd){bd=e;b=N[i]}}return b||[tu,tv]}
{const d0=dirTo;dirTo=function(z){if(!seaOn()||!z.brd)return d0.apply(this,arguments);if(!(z.wy_>SEA.t)||!z.wp_){const f=seaFeet(P),a=seaD(z.x,z.y+(z.ff||SEAF));z.wp_=seaWay(a[0],a[1],f[0],f[1]);z.wy_=SEA.t+.22;z.wl_=SEANB.f([a[0],a[1]],f)}const q=z.wl_?[P.x,P.y+SEAF]:seaW(z.wp_[0],z.wp_[1]);return Math.atan2(q[1]-z.y-(z.ff||SEAF),q[0]-z.x)}}
// they see through nothing here: what looks for a wall between them asks the map, which has none

// ================= hooks =================
// test mode's key for boss introductions (U): a step on each time: out of the port, to the omen, up with him, to his end, across
{const d0=encDev;encDev=function(){const ok=typeof DT=='function'&&DT('encu')&&mode=='play'&&GMD=='c';if(ok&&GEO&&GEO.ph=='sail'&&!seaOn()){GEO.won=1;seaStart();return 1}if(!ok||!seaOn())return d0.apply(this,arguments);const E=SEA,G=E.G;if(E.ph=='calm'){seaTo('omen');E.pt=6.6;E.gGo=1;music(null)}else if(E.ph=='omen'){E.ey=E.om=null;seaTo('rise')}else if(E.ph=='rise'){if(G&&G.A)G.A.t=Math.max(G.A.t,6.6/SEAC.sc)}else if(E.ph=='fight'){if(G)seaBeat()}else if(E.ph=='end'){if(G&&G.A)G.A.t=Math.max(G.A.t,9.2/SEAC.sc)}else if(E.ph=='cross')E.pt=Math.max(E.pt,16.4);return 1}}
