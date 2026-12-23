// Zombville General's parking garage (campaign/garage.js, world/s3-garage.js, src/maps/hospital-garage.json): where a campaign run on map 18 starts. The owner, Dec 22, 2026: no waves, almost
// pitch black, a couple of red emergency lights, find the generator, which turns on the elevator, ride up to the main floor, "and then that's when the actual game starts"; two zombies hidden in
// the generator room and a couple wandering that come once a light falls on them or someone walks near. Played here step by step with the real game.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const H = require('../../tools/lib/headless');
const out = H.runSuite(`
boot();S.ac.name='Tester';S.lm='off';const A=S.ac;A.un=[0,1,2,3];A.cp=CORD.length;A.tut=1;S.tut=1;A.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>m==18?v:v|1<<m,0));A.slt={};
const GM_='builtin-hospital-garage',UP_='builtin-hospital',WP_=(x,y)=>{P.x=x;P.y=y},run=(n,f)=>{for(let i=0;i<n;i++){if(f)f(i);tick(1)}},live=()=>{for(const p of PL){p.hp=p.mx;p.inv=1}},go=()=>{setGM('c');mapId=18;S.mp=18;sel=0;start()},still=()=>{for(const z of zs)z.gw=99;for(const p of PL)p.hp=p.mx};
const inCar=(p,o)=>p.x>o.x&&p.x<o.x+o.w&&p.y>o.y&&p.y<o.y+o.h+8;
// ---------- a campaign run on map 18 starts in the garage ----------
go();ok(GAR&&GAR.ph=='find'&&HS.CM==GM_&&mode=='play'&&wave===0&&mapId===18,'a new campaign run on Zombville General starts in the parking garage, wave 0');
ok(HS.LT&&HS.LT.t=='pitch'&&cmLtP('pitch')&&HS.LT.a==1,'it is pitch black');
ok(PL.length==1&&Math.hypot(P.x-HS.px,P.y-HS.py)<12&&!BN.length&&P.hlo==1&&hlBeam(P)&&hlBeam(P).r==GART.r,'the player at the way in, a flashlight on; no workbench');
ok(zs.filter(z=>z.gz=='h').length==2&&zs.filter(z=>z.gz=='w').length==2&&zs.length==4,'two zombies in hiding, two wandering ('+zs.map(z=>z.gz+z.t).join(' ')+')');
ok(zs.every(z=>!ZT[z.t].boss&&!ZT[z.t].sv&&!ZC[z.t].rg),'ordinary ones');
ok(zs.filter(z=>z.gz=='h').every(z=>z.x>GAR.rm.x&&z.x<GAR.rm.x+GAR.rm.w&&z.y>GAR.rm.y&&z.y<GAR.rm.y+GAR.rm.h)&&zs.filter(z=>z.gz=='w').every(z=>Math.hypot(z.x-P.x,z.y-P.y)>400),'the hidden ones in the generator room, the others far from the player');
const own0=JSON.stringify(P.own),cash0=P.cash,mg0=JSON.stringify(P.mg);
{const w0=zs.filter(z=>z.gz=='w').map(z=>[z.x,z.y]),h0=zs.filter(z=>z.gz=='h').map(z=>[z.x,z.y]);run(Math.ceil(20/.016),()=>{for(const p of PL)p.hp=p.mx});const w1=zs.filter(z=>z.gz=='w'),h1=zs.filter(z=>z.gz=='h');
 ok(wave===0&&zs.length==4&&toSp===0&&!BRK&&mode=='play'&&zs.every(z=>z.gz),'20 seconds on: no wave has started, nothing has spawned, none has noticed');
 ok(w1.length==2&&w1.some((z,i)=>Math.hypot(z.x-w0[i][0],z.y-w0[i][1])>20)&&h1.every((z,i)=>Math.hypot(z.x-h0[i][0],z.y-h0[i][1])<3),'the wanderers walk about, the hidden ones stand still')}
// ---------- what a wanderer notices ----------
{const one=(px,py,a,on,x,y)=>{zs=[];P.x=px;P.y=py;P.a=a;P.hlo=on;P.fk=0;const z=garMk(x,y,'w');z.gw=99;z.gf=a;return z},sees=(z,n,f)=>{run(n||30,()=>{still();if(f)f()});return z.gz!='w'};
 // (tick turns the player to the mouse: the aim is set again every frame)
 const aim=a=>()=>{P.a=a};
 let z=one(700,392,0,1,980,392);ok(sees(z,30,aim(0)),'the light on it from 280 px: it notices');
 ok(z.gz=='t'||!z.gz,'it turns round first');const d0=Math.hypot(z.x-P.x,z.y-P.y);run(140,()=>{for(const p of PL)p.hp=p.mx;P.a=0});ok(!z.gz&&Math.hypot(z.x-P.x,z.y-P.y)<d0-40,'then it comes ('+Math.round(d0)+' → '+Math.round(Math.hypot(z.x-P.x,z.y-P.y))+' px)');
 z=one(700,392,0,0,980,392);ok(!sees(z,60,aim(0)),'the light off: it does not');
 z=one(700,392,Math.PI,1,980,392);ok(!sees(z,60,aim(Math.PI)),'the light pointing the other way: it does not');
 z=one(700,392,0,1,700+GART.r+60,392);ok(!sees(z,60,aim(0)),'too far for the light: it does not');
 z=one(862,1040,Math.PI/2,1,862,1206);ok(!sees(z,60,aim(Math.PI/2)),'a pillar between: the light does not reach it');
 z=one(700,392,0,0,700+GART.near-20,392);ok(sees(z,6,aim(Math.PI)),'someone '+(GART.near-20)+' px away in the dark: it notices');
 z=one(700,392,0,0,700+GART.near+30,392);ok(!sees(z,60,aim(Math.PI)),'... '+(GART.near+30)+' px away it does not');
 z=one(540,590,0,0,540,690);ok(!sees(z,60,aim(Math.PI)),'a wall between, 100 px: it does not');
 z=one(700,392,Math.PI,0,980,392);ok(sees(z,4,()=>{P.a=Math.PI;P.fk=.05}),'a shot close by: it notices');
 z=one(700,392,Math.PI,0,1100,392);z.hp-=1;ok(sees(z,4,aim(Math.PI)),'hit, it comes, wherever the shot came from')}
// ---------- the ones in hiding ----------
go();{const h=GAR.hid.slice();WP_(GAR.rm.x-90,GAR.rm.y+340);P.hlo=0;run(90,()=>{live();P.a=Math.PI});ok(h.every(z=>z.gz=='h'),'outside the generator room: they stay hidden');
 WP_(GAR.rm.x+GAR.rm.w/2,GAR.rm.y+420);run(Math.ceil((GART.wk0+.1)/.016),()=>{live();P.a=0});ok(h.filter(z=>z.gz!='h').length==1,'someone walks in: the first comes after '+GART.wk0+' s');run(Math.ceil((GART.wk1+.1)/.016),live);ok(h.every(z=>z.gz!='h'),'... the second '+GART.wk1+' s later')}
go();{const h=GAR.hid.slice();garPower();run(Math.ceil((GART.wk0+GART.wk1+.2)/.016),live);ok(h.every(z=>z.gz!='h'),'the generator starting brings them out too')}
// ---------- the generator ----------
go();{const g=GAR.g;zs=[];WP_(700,400);keys.e=1;run(60,live);keys.e=0;ok(GAR.hp===0,'holding E anywhere else does nothing');
 WP_(g.x,g.y);keys.e=1;run(60,live);const h=GAR.hp;keys.e=0;ok(h>.3&&h<.45&&GAR.ph=='find','holding it for a second: '+Math.round(h*100)+' %');run(120,live);ok(GAR.hp===0,'let go, it runs down again');
 keys.e=1;let t=0;for(;t<400&&GAR.ph=='find';t++){live();tick(1)}keys.e=0;ok(GAR&&GAR.ph=='go'&&Math.abs(t*.016-GART.hold)<.2,'holding E at its panel starts the generator ('+(t*.016).toFixed(1)+' s)');ok(AMB.S.some(s=>s.a&&s.a.s=='hum'&&Math.hypot(s.x-GAR.go.x,s.y-GAR.go.y)<9),'and it hums')}
{const e=GAR.e0;ok(!GAR.el&&escElevK(e)==null,'the elevator has no light yet');run(200,live);ok(GAR.el===e&&GAR.fl=='B'&&GAR.k==0&&WL.some(w=>w[5]=='elev'&&w[0]>=e.x-1&&w[0]<e.x+e.w),'then it has, its doors still shut');
 ok(HS.LT.a<1&&HS.LT.a>.94,'the dark a trace less deep');const c=escCarC();WP_(c.x,c.y+GART.open+60);run(60,live);ok(!GAR.op&&GAR.k===0,'shut while nobody is near');WP_(c.x,c.y+90);run(100,live);ok(GAR.op&&GAR.k==1&&!WL.some(w=>w[5]=='elev'&&cmBox0(w)[0]>=e.x-1&&cmBox0(w)[0]<e.x+e.w),'they open for someone who comes near');
 // walked in with the keys, as a player does
 // (one has followed them to the doors: it is pushed back as they shut, so that no head looks in over the edge of the lit car)
 let ph=[],zd=null,hi=0;const rr=elG(e).inr,edge=rr[1]+rr[3]+14;for(let i=0;i<Math.ceil(14/.016)&&GAR;i++){live();keys.w=GAR.ph=='go'&&P.y>c.y?1:0;if(GAR.ph=='in'&&!zd){zs=[zd=mk(0,c.x+8,e.y+e.h+4)];zd.ri=0;zd.rT=0;zd.gz=0}tick(1);if(GAR&&GAR.ph=='ride'&&zs.includes(zd))hi=Math.max(hi,edge-(zd.y-37));if(GAR&&ph[ph.length-1]!=GAR.ph)ph.push(GAR.ph)}keys.w=0;ok(ph.join()=='go,in,ride,arrive,out','walked into the car: '+ph.join(', '));ok(zd&&zd.hp>0&&hi<=0,'a zombie at the doors is pushed back as they shut, clear of the lit car ('+hi.toFixed(1)+')')}
ok(!GAR&&HS.CM==UP_&&wave===1&&mode=='play'&&banner>0,'up on the main floor wave 1 starts');
ok(GARD&&elvIs(GARD.el,HS.CX.A.find(q=>q.o&&q.o.a=='elev'&&po(q.o,'st','shut')=='esc').o)&&inCar(P,GARD.el),'standing in the car they rode up in ('+Math.round(P.x)+','+Math.round(P.y)+')');
ok(JSON.stringify(P.own)==own0&&P.cash==cash0&&JSON.stringify(P.mg)==mg0&&P.hlo==0,'with the same guns, ammo and Scrap, the flashlight gone');ok(BN.length>=3,'the workbenches are there ('+BN.length+')');
{let first=0;for(let i=0;i<Math.ceil((GART.calm+6)/.016)&&!first;i++){live();tick(1);if(zs.length)first=i*.016}ok(first>=GART.calm-1.2,'the first zombie a few seconds later ('+first.toFixed(1)+' s)')}
{const o=GARD.el;run(60,live);ok(GARD&&GARD.k==1&&!escLeft(),'the doors stay open while someone stands in them');P.y=o.y+o.h+120;run(Math.ceil(2/.016),live);ok(!GARD&&WL.some(w=>w[5]=='elev'&&cmBox0(w)[0]>=o.x-1&&cmBox0(w)[0]<o.x+o.w)&&elOpenK(o)===0&&!elEsc(o),'then they shut: a dark, solid car again until the roof escape')
 function escLeft(){return WL.some(w=>w[5]=='elev'&&cmBox0(w)[0]>=o.x-1&&cmBox0(w)[0]<o.x+o.w)}}
{const w=wave;P.hp=0;P.inv=0;over();ok(mode=='lifeo','killed upstairs');lifeCont();ok(HS.CM==UP_&&!GAR&&wave===w,'continue: the main floor and its wave, not the garage')}
// ---------- lives down here ----------
go();{const L0=LIVES;zs[0].gz=0;WP_(1500,1400);GAR.hp=.5;P.hp=0;P.inv=0;over();ok(mode=='lifeo'&&/GARAGE/.test(ui.innerHTML)&&/garage gate/.test(ui.innerHTML),'killed in the dark: the screen says where you continue');lifeCont();
 ok(mode=='play'&&GAR&&GAR.ph=='find'&&LIVES==L0-1&&HS.CM==GM_&&Math.hypot(P.x-HS.px,P.y-HS.py)<40&&zs.length==4&&zs.every(z=>z.gz)&&GAR.hp===0&&GAR.hid.length==2&&P.hlo==1,'a life gone, the garage from its start again');
 garPower();run(200,live);zs=zs.slice(0,2);WP_(1500,1400);P.hp=0;P.inv=0;over();lifeCont();ok(GAR&&GAR.ph=='go'&&GAR.pw>0&&LIVES==L0-2&&Math.hypot(P.x-GAR.g.x,P.y-GAR.g.y)<40&&zs.length==2&&zs.every(z=>z.gz=='w'),'with the power on: by the generator, which still runs, only those left wandering');
 LIVES=1;P.hp=0;P.inv=0;over();ok(mode=='over'&&/GARAGE/.test(ui.innerHTML)&&!/NaN|undefined/.test(ui.innerHTML),'the last life: the run is over');go();ok(GAR&&GAR.ph=='find'&&GAR.pw===0&&LIVES==L0&&zs.length==4,'a new try starts the garage afresh')}
// ---------- leaving, pausing ----------
{pauseMenu();ok(mode=='pause'&&/GARAGE/.test(ui.innerHTML),'paused');resume();ok(mode=='play'&&GAR.ph=='find','and on');pauseMenu();rxGo('m');ok(mode=='menu','left for the main menu');setGM('f');mapId=0;S.mp=0;start();ok(!GAR&&HS.CM=='builtin-suburb'&&wave===1&&P.hlo==0,'the next run is an ordinary one')}
// ---------- who starts upstairs as ever ----------
setGM('f');mapId=18;S.mp=18;start();ok(!GAR&&HS.CM==UP_&&wave===1,'Free Play');
{setGM('c');mapId=18;S.mp=18;start();const cp={v:1,t:1,an:S.ac.name,gm:'c',m:18,ci:0,d:DIF(),w:3,k:40,L:2,IW,BB:[],LB:0,p:{cash:120,hp:P.mx,mx:P.mx,ar:0,own:[0],cur:0,mg:P.mg,am:P.am,amx:P.amx,paid:{}}};localStorage[CPK]=JSON.stringify(cp);cpResume();ok(!GAR&&HS.CM==UP_&&wave===3&&P.cash==120&&LIVES==2,'a kept run, at its wave');cpClear()}
{const s0=GART.on;GART.on='off';go();ok(!GAR&&HS.CM==UP_&&wave===1,'with the switch in Game Balance off');GART.on=s0}
{setGM('c');mapId=1;S.mp=1;start();ok(!GAR&&HS.CM=='builtin-warehouse','the other campaign maps')}
{const T0=typeof PTX!='undefined'?PTX:null;setGM('c');mapId=18;S.mp=18;PTX={m:18};ok(!garOK(),'a test run from the Workshop');PTX={m:18,gar:18};ok(garOK(),'(but its TEST GARAGE starts here)');PTX=T0}
// ---------- on one screen together ----------
{const mk_=n=>({name:n,xp:0,lv:1,sp:0,sk:{},pts:0,un:[0],cp:CORD.length,tut:1,bm:[0,1,2].map(()=>CORD.reduce((v,m)=>v|1<<m,0))}),B=[mk_('B'),mk_('C')];S.prof=B;setGM('c');LBY={s:[{inp:'km',ac:S.ac,ci:0,v:0,rdy:1},{inp:0,ac:B[0],ci:0,v:1,rdy:1},{inp:1,ac:B[1],ci:0,v:2,rdy:1}]};mapId=18;S.mp=18;startMP();
 ok(GAR&&PL.length==3&&HS.CM==GM_&&wave===0&&PL.every(p=>hlBeam(p))&&new Set(PL.map(p=>Math.round(p.x)+','+Math.round(p.y))).size==3,'three players start in the garage, each with a light of their own');
 zs=[];{const z=garMk(980,392,'w');z.gw=99;PL[0].x=300;PL[0].y=1500;PL[2].x=300;PL[2].y=1560;PL[1].x=700;PL[1].y=392;run(20,()=>{live();PL[1].a=0;z.gw=99});ok(z.gz!='w','the second player\\'s light wakes one as well')}zs=[];
 GP.length=0;GP.push({i:0,b:Array.from({length:17},(_,i)=>i==0?1:0),a:[0,0,0,0]});ok(garHeld(PL[1])&&!garHeld(PL[2]),'A on their own controller starts it');GP.length=0;
 garPower();run(130,live);const c=escCarC(),far=PL[2];PL[0].x=PL[1].x=c.x;PL[0].y=c.y;PL[1].y=c.y+6;run(200,()=>{live();PL[0].x=c.x-12;PL[0].y=c.y;PL[1].x=c.x+12;PL[1].y=c.y});ok(GAR.ph=='go'&&GAR.k==1,'two of the three in the car: it waits');
 far.dn=1;far.hp=0;run(20,()=>{for(const p of PL)if(p!==far){p.hp=p.mx;p.inv=1}far.dn=1;far.bl=30});const ph=GAR.ph;ok(ph=='in'||ph=='ride','the third down: it leaves with those who stand (as the roof escape does)');for(let i=0;i<900&&GAR;i++){for(const p of PL)if(!p.dn){p.hp=p.mx;p.inv=1}tick(1)}
 ok(!GAR&&HS.CM==UP_&&wave===1&&PL.filter(p=>!p.dead).every(p=>inCar(p,GARD.el)),'up in the car together, wave 1');MPn=0;LBY=null;S.prof=[]}
// ---------- Game Balance: every number, and that it counts ----------
{balInit();const L=Object.keys(BALM).filter(k=>BALM[k].g=='gar'),F=new Set(L.map(k=>BALM[k].f));ok(Object.keys(GART).every(k=>F.has(k))&&L.every(k=>BALM[k].o===GART&&BALM[k].lab)&&L.length==Object.keys(GART).length,'every number of it is in Game Balance ('+L.length+')');
 const k0=Object.assign({},GART);GART.hide=3;GART.wand=5;GART.dark=.5;GART.r=300;GART.me=.5;go();ok(GAR.hid.length==3&&zs.filter(z=>z.gz=='w').length==5&&HS.LT.a==.5&&hlBeam(P).r==300,'three hidden, five wandering, half as dark, a shorter light: as set');GART.hold=.5;GART.ride=5;zs=[];WP_(GAR.g.x,GAR.g.y);keys.e=1;let t=0;for(;t<300&&GAR.ph=='find';t++){live();tick(1)}keys.e=0;ok(Math.abs(t*.016-.5)<.1,'half a second to start the generator');
 const c=GAR.e0;run(130,live);WP_(c.x+c.w/2,c.y+c.h+80);run(90,live);const q=escCarC();WP_(q.x,q.y);t=0;for(let i=0;i<1200&&GAR&&GAR.ph!='arrive';i++){live();if(GAR.ph=='ride')t++;tick(1)}ok(Math.abs(t*.016-5)<.15,'a ride of five seconds ('+(t*.016).toFixed(1)+')');Object.assign(GART,k0)}
// ---------- the level: open everywhere, no dead ends, room for people ----------
go();{zs=[];const D=cmRead(JSON.stringify(BIMX['18g'])).doc,free=(x,y)=>x>0&&y>0&&x<WW&&y<WH&&!bl[Math.floor(y/gs)*gw+Math.floor(x/gs)],F=new Int32Array(gw*gh),reach=(x,y)=>{const j=Math.floor(y/gs),i=Math.floor(x/gs);for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)if(F[(j+v)*gw+i+u]>=0)return true;return false};
 bfs(F,HS.px,HS.py);const far=[];for(const[n,x,y]of[['the generator',GAR.g.x,GAR.g.y],['the elevators',1462,1290],['the stairwell',1120,240],['the booth',510,390],['the ambulance',1400,460],['the collapse',2240,400],['the collapse from the south',2600,800],['the flooded ramp',600,1950],['south of it',600,2440],['the morgue',1500,2420],['the overflow',2420,1310],['the car they lived in',830,1470],['the west aisle',232,1500],['the south-west corner',300,2400]].concat((HS.CZ.p||[]).map((p,i)=>['hiding place '+(i+1),p[0],p[1]])))if(!reach(x,y))far.push(n);ok(!far.length,'everywhere can be walked to '+far.join(', '));
 let n=0,un=0;for(let k=0;k<gw*gh;k++)if(!bl[k]){n++;if(F[k]<0){const x=(k%gw+.5)*gs,y=(Math.floor(k/gw)+.5)*gs;if(x>120&&x<3080&&y>176&&y<2568)un++}}ok(un<n*.02,'no pockets: '+un+' of '+n+' free cells are cut off');
 // the way from the gate to the generator, and on to the elevators, in seconds of walking
 const pathLen=(x,y)=>{const k=Math.floor(y/gs)*gw+Math.floor(x/gs);for(let r=0;r<4;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(F[k+v*gw+u]>=0)return F[k+v*gw+u]*gs;return -1};const a=pathLen(GAR.g.x,GAR.g.y);bfs(F,GAR.g.x,GAR.g.y+10);const b=pathLen(1462,1290),v=P.sp||150;ok(a>2600&&a<6500&&b>1300,'a walk of '+Math.round(a)+' px to the generator, '+Math.round(b)+' back to the elevators');
 // two doors: with either one shut the room can still be left, and so for the lobby from any side
 const door=[[2560,2300,24,80],[2904,1976,72,24]];for(const q of door){const s=[];for(let y=q[1];y<q[1]+q[3];y+=4)for(let x=q[0];x<q[0]+q[2];x+=4){const k=Math.floor(y/gs)*gw+Math.floor(x/gs);if(!bl[k]){bl[k]=1;s.push(k)}}bfs(F,GAR.g.x,GAR.g.y+10);const k=pathLen(HS.px,HS.py);for(const e of s)bl[e]=0;ok(s.length>4&&k>0,'the generator room has another way out than its door at '+q[0]+','+q[1])}
 // the aisles: 120 px of open floor all along each (counted across, the widest open stretch)
 const wide=(x,y,dx,dy)=>{let m=0,c=0;for(let u=-120;u<=120;u+=8)if(free(x+dx*u,y+dy*u)){c+=8;m=Math.max(m,c)}else c=0;return m},nar=[];for(const[x0,y0,x1,y1]of[[640,392,2200,392],[400,880,2800,880],[400,1368,2800,1368],[400,1856,2800,1856],[860,2344,2500,2344],[1120,300,1120,2440],[1920,300,1920,2440],[2968,800,2968,1930],[232,720,232,2440]]){const L=Math.hypot(x1-x0,y1-y0);for(let s=0;s<=L;s+=24){const x=x0+(x1-x0)*s/L,y=y0+(y1-y0)*s/L,w=wide(x,y,y0==y1?0:1,y0==y1?1:0);if(w<72)nar.push(Math.round(x)+','+Math.round(y)+':'+w)}}ok(!nar.length,'the aisles are open all along '+nar.slice(0,6).join(' '));
 // the elevator stands where it is upstairs; the bank is the same
 const up=cmRead(JSON.stringify(BIMF[18])).doc,E=d=>d.areas.filter(a=>a.a=='elev').sort((p,q)=>p.x-q.x),a1=E(D),a2=E(up),i1=a1.findIndex(a=>(a.o||{}).st=='esc'),i2=a2.findIndex(a=>(a.o||{}).st=='esc'),r=(d,a)=>[(a.x+a.w/2)/(d.w*d.tile),(a.y+a.h/2)/(d.h*d.tile)];ok(a1.length==4&&a2.length==4&&i1==1&&i2==1&&a1.every((a,i)=>a.w==a2[i].w&&a.h==a2[i].h),'four elevators, the second one works, as upstairs');{const p=r(D,a1[i1]),q=r(up,a2[i2]);ok(Math.abs(p[0]-q[0])<.02&&Math.abs(p[1]-q[1])<.03,'at the same place on the map ('+p.map(v=>Math.round(v*100)).join('/')+' % and '+q.map(v=>Math.round(v*100)).join('/')+' %)')}
 const bc=D.obj.filter(o=>o.k=='pgbeac');ok(bc.length>=2&&bc.length<=4,'a couple of red emergency lights ('+bc.length+')');ok(D.obj.filter(o=>o.k=='pgtube').length>=20&&D.obj.filter(o=>o.k=='pgtube'&&(o.vr??.5)>=.15).length<=16,'most of the lamps stay dead when the power is back');
 ok(!D.obj.some(o=>o.k=='craftbench')&&D.pv&&D.ft,'no workbench placed; the 2.5D view, collision at the feet')}
// ---------- the car: you see who rides in it ----------
{go();zs=[];garPower();GAR.pw=20;GAR.el=GAR.e0;GAR.fl='B';const c=escCarC(),V=HS.PV,e=V.EL.find(q=>q.o===GAR.e0),PP=k=>V.PP.filter(m=>m.src&&m.src.k==k),sg=PP('pgelev')[0],rf=PP('pgcab').filter(m=>m.v3.pgcap&&Math.abs(m.mx-c.x)<9)[0];
 ok(e&&sg&&rf&&PP('pgcab').filter(m=>m.v3.pgcap).length==4&&V.PP.some(m=>m.v3.cab!=null),'the four cars have roofs over their shafts, the one that works an inside');
 const at=(x,y,k)=>{P.x=x;P.y=y;GAR.k=k;for(let i=0;i<60;i++){AT_+=16;NOW_+=16;pvElevFade(e)}return[pvElevFade(e),sg.v3.ovf(),rf.v3.ovf()]};let a=at(c.x,c.y+160,0);ok(a[0]==1&&a[1]==1&&a[2]==1,'nobody in it, shut: its front, the sign and the roof are solid');a=at(c.x,c.y+160,1);ok(a[0]==1&&a[2]<.5,'its doors open: you look in from above too');a=at(c.x,c.y,0);ok(a[0]<.25&&a[1]==0&&a[2]==0,'a player in it, its doors shut: the front, the sign and the roof make way ('+a.map(v=>v.toFixed(2)).join()+')');
 cam.x=c.x-W/2;cam.y=c.y-H/2;pvFrame(V,'lo');const T=pgCarTop(elG(e.o).inr);ok(T&&T[0]<e.o.x+8&&T[1]>e.o.x+88&&T[2]<e.o.y-30,'the ride shows the whole car, up to the top of its back wall');sg.v3.lit.concat(sg.v3.lamps||[]);ok(sg.v3.lit.every(f=>f()==null),'the lit letters off meanwhile')}
// ---------- its light and its shadows ----------
{go();zs=[];WP_(700,392);P.a=0;const S_=[];pgLights(S_);ok(S_.filter(s=>s.dr&&s.who===P).length==1&&S_.some(s=>s.r==GART.mr),'a beam and a faint light round the player');P.hlo=0;const S2=[];pgLights(S2);ok(!S2.some(s=>s.who===P)&&S2.some(s=>s.r==GART.mr),'switched off: only the faint light');P.hlo=1;
 const T=HS.LT.L.filter(s=>s.f=='gar');pgLights(T.slice());ok(T.length>20&&T.every(s=>s.i===0),'without power every lamp is dark');GAR.pw=.001;GAR.ph='go';GAR.pw=20;pgLights(T.slice());const on=T.filter(s=>s.i>0).length;ok(on>=6&&on<=14,'with it '+on+' of '+T.length+' come on');
 GAR.pw=1.2;pgLights(T.slice());const a=T.filter(s=>pgTubeOn(s.o)<1.2).length;ok(a>0&&a<on,'one after another, those by the generator first ('+a+' in the first second)');ok(pgCross([[0,0],[10,0],[10,10],[0,10]],-10,5,20,5).map(v=>Math.round(v*30)).join()=='10,20'&&!pgCross([[0,0],[10,0],[10,10],[0,10]],-10,15,20,15),'a shadow falls behind what stands in the light');
 ok(HS.LT.L.O.R.length>0&&pgFronts(HS.PV).length==3,'the shut elevator doors stop the light (the pried ones do not)')}
// ---------- its sounds ----------
{const n=()=>{const N=new Proxy(function(){},{get:(t,k)=>k=='gain'||k=='frequency'||k=='Q'||k=='detune'||k=='pan'?N:k=='value'?0:()=>N,set:()=>true,apply:()=>N});return N},c0=AU.c,N=['gdrip','gfar','gcrank','gcough','gcatch','grelay','gtube','grattle','galarm'],bad=[];AU.c=n();for(const k of N){try{const l=SF[k](0,n());if(!(l>0&&l<4))bad.push(k+' '+l)}catch(e){bad.push(k+': '+e.message)}}AU.c=c0;ok(!bad.length,'its '+N.length+' sounds play '+bad.join('; '))}
`, { width: 1280, height: 800 });
// ---------- the map file is what its script writes (until the owner publishes the garage from the Workshop: then its revision goes up and the script leaves it alone) ----------
{
  const J = JSON.parse(fs.readFileSync(path.join(H.ROOT, 'src/maps/hospital-garage.json'), 'utf8')); let t = '';
  if ((J.revision || 1) > 1) console.log('PASS the garage was published from the Workshop (revision ' + J.revision + '): its script leaves it alone');
  else { try { t = execFileSync(process.execPath, [path.join(H.ROOT, 'tools/gen/section3-garage.js'), '--dry'], { encoding: 'utf8' }) } catch (e) { t = String(e.stdout || e.message) } console.log((/nothing to do/.test(t) ? 'PASS ' : 'FAIL ') + 'tools/gen/section3-garage.js writes the map file as it is' + (/nothing to do/.test(t) ? '' : ': ' + t.trim().slice(0, 200))) }
}
