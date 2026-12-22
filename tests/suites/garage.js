// Zombville General's parking garage (campaign/garage.js, world/s3-garage.js, src/maps/hospital-garage.json): where a campaign run on map 18 starts. The owner, Dec 22, 2026: no waves, almost
// pitch black, a couple of red emergency lights, find the generator, which turns on the elevator, ride up to the main floor, "and then that's when the actual game starts"; two zombies hidden in
// the generator room and a couple wandering that come once a light falls on them or someone walks near. Played here step by step with the real game.
require('../../tools/lib/headless').runSuite(`
boot();S.ac.name='Tester';S.lm='off';const A=S.ac;A.un=[0,1,2,3];A.cp=CORD.length;A.tut=1;S.tut=1;A.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>m==18?v:v|1<<m,0));A.slt={};
const GM_='builtin-hospital-garage',WP_=(x,y)=>{P.x=x;P.y=y},run=(n,f)=>{for(let i=0;i<n;i++){if(f)f(i);tick(1)}},live=()=>{for(const p of PL)p.hp=p.mx},go=()=>{setGM('c');mapId=18;S.mp=18;sel=0;start()};
// ---------- a campaign run on map 18 starts in the garage ----------
go();ok(GAR&&GAR.ph=='find'&&HS.CM==GM_&&mode=='play'&&wave===0&&mapId===18,'a new campaign run on Zombville General starts in the parking garage, wave 0');
ok(HS.LT&&HS.LT.t=='pitch'&&cmLtP('pitch'),'it is pitch black');
ok(PL.length==1&&Math.hypot(P.x-HS.px,P.y-HS.py)<12&&!BN.length,'the player at the way in; no workbench');
ok(zs.filter(z=>z.gz=='h').length==2&&zs.filter(z=>z.gz=='w').length==2&&zs.length==4,'two zombies in hiding, two wandering ('+zs.map(z=>z.gz+z.t).join(' ')+')');
ok(zs.every(z=>!ZT[z.t].boss&&!ZT[z.t].sv&&!ZC[z.t].rg),'ordinary ones');
const own0=JSON.stringify(P.own),cash0=P.cash,mg0=JSON.stringify(P.mg);
run(Math.ceil(20/.016),live);ok(wave===0&&zs.length==4&&toSp===0&&!BRK&&mode=='play'&&zs.every(z=>z.gz),'20 seconds on: no wave has started, nothing has spawned, none has noticed');
// ---------- the generator ----------
{const g=GAR.g;WP_(g.x,g.y);keys.e=1;let t=0;for(;t<400&&GAR.ph=='find';t++){live();P.inv=1;tick(1)}keys.e=0;ok(GAR&&GAR.ph=='go'&&Math.abs(t*.016-GART.hold)<.2,'holding E at its panel starts the generator ('+(t*.016).toFixed(1)+' s)')}
{const e=GAR.e0;run(200,()=>{live();P.inv=1});ok(GAR.el===e&&GAR.fl=='B'&&GAR.k==0&&WL.some(w=>w[5]=='elev'&&w[0]>=e.x-1&&w[0]<e.x+e.w),'then the elevator has light, its doors still shut');
 const c=escCarC();zs=[];WP_(c.x,c.y+90);run(100,live);ok(GAR.op&&GAR.k==1,'they open for someone who comes near');
 WP_(c.x,c.y);let ph=[],mn=1e9;for(let i=0;i<Math.ceil(12/.016)&&GAR;i++){live();tick(1);if(GAR&&ph[ph.length-1]!=GAR.ph)ph.push(GAR.ph)}
 ok(ph.join()=='go,in,ride,arrive,out'||ph.join()=='in,ride,arrive,out','everyone in the car: '+ph.join(', '))}
ok(!GAR&&HS.CM=='builtin-hospital'&&wave===1&&mode=='play'&&banner>0,'up on the main floor wave 1 starts');
ok(GARD&&elvIs(GARD.el,HS.CX.A.find(q=>q.o&&q.o.a=='elev'&&po(q.o,'st','shut')=='esc').o)&&P.x>GARD.el.x&&P.x<GARD.el.x+GARD.el.w&&P.y>GARD.el.y&&P.y<GARD.el.y+GARD.el.h+8,'standing in the car they rode up in ('+Math.round(P.x)+','+Math.round(P.y)+')');
ok(JSON.stringify(P.own)==own0&&P.cash==cash0,'with the same guns and Scrap');
`, { width: 1280, height: 800 });
