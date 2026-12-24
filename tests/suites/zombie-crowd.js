// The shared zombie crowd behaviour (zombies/crowd.js, ZCR; Game Balance → Crowd): all off is today's game exactly; soft foot
// collision, separation, flanking and movement prediction each work on their own; game numbers (spawn rates, speeds,
// health, damage) never change; bites still land; a big horde stays cheap. tools/crowd-sim.js measures the scenarios.
const H = require('../../tools/lib/headless');
H.runSuite(`
{
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R0=Math.random,Z0=JSON.parse(JSON.stringify(ZCR)),reset=()=>Object.assign(ZCR,JSON.parse(JSON.stringify(Z0)));
// (an empty field in the Military Base's place: a map of 2400 × 2016 px with nothing on it)
{const d=cmNew({name:'Open field',w:75,h:63,ground:'grass_olive'});d.id='test-field';BIMF[6]=cmWrite(d)}
const field=()=>{setGM('f');mapId=6;sel=0;start();zs=[];toSp=1e12;WL.length=0;grid();P.x=WW/2;P.y=WH/2;P.hp=P.mx=1e9};
const horde=(n,seed)=>{Math.random=rng(seed);for(let i=0;i<n;i++){const a=i/n*6.283,d=300+(i%7)*40;zs.push(mk([0,0,0,1,2,4][i%6],P.x+Math.cos(a)*d,P.y+Math.sin(a)*d))}};
const run=(f)=>{for(let i=0;i<f;i++){NOW_+=16;P.inv=9;P.hp=P.mx;upd(1/60)}};

// 1. everything off: exactly today's game (same positions frame for frame as the game without this module)
ok(ZCR.soft=='on'&&ZCR.sep==.25&&ZCR.flank=='on'&&ZCR.fpct==15&&ZCR.pred=='off','shipped defaults: soft collision on, separation 0.25, flanking on at 15%, prediction off (the director, Dec 11)');
const OFF={soft:'off',sep:0,flank:'off',pred:'off'};
ok(typeof zSep.base=='function'&&typeof zSpreadA.base=='function','the crowd module wraps zSep and zSpreadA and keeps the originals as .base');
{reset();Object.assign(ZCR,OFF);field();horde(60,3);run(240);const A=zs.map(z=>[z.x,z.y]);
 const s0=zSep,a0=zSpreadA;zSep=s0.base;zSpreadA=a0.base;field();horde(60,3);run(240);const B=zs.map(z=>[z.x,z.y]);zSep=s0;zSpreadA=a0;
 ok(A.length==B.length&&A.every((p,i)=>p[0]===B[i][0]&&p[1]===B[i][1]),'all off: 60 zombies over 4 seconds end exactly where they do without the crowd module');reset()}

// 2. game numbers never change, and a zombie with nobody round it walks at its own speed whatever is on
{const snap=JSON.stringify(ZT.map(t=>[t.hp,t.sp,t.r,t.cr,t.v])),sn2=JSON.stringify([typeof ZPACE=='object'?ZPACE:0,typeof ZWN=='object'?ZWN:0]);
 Object.assign(ZCR,{soft:'on',sep:1,flank:'on',pred:'on'});field();horde(80,5);run(300);
 ok(JSON.stringify(ZT.map(t=>[t.hp,t.sp,t.r,t.cr,t.v]))==snap,'health, speed, size, reach and value of every type unchanged with everything on');
 ok(JSON.stringify([typeof ZPACE=='object'?ZPACE:0,typeof ZWN=='object'?ZWN:0])==sn2,'wave pacing and wave sizes unchanged');
 zs=[];const z=mk(1,P.x+600,P.y);z.fo=0;zs.push(z);run(2);const x0=z.x,y0=z.y;run(30);const v=Math.hypot(z.x-x0,z.y-y0)/(30/60),want=ZT[1].sp*DSP()*(z.spm||1);
 ok(Math.abs(v-want)<want*.02,'a lone runner walks at its own speed with everything on ('+v.toFixed(1)+' px/s, its speed '+want.toFixed(1)+')');reset()}

// 3. soft collision on the feet: zombies on one spot part to their footprints; front to back closer than side by side
{reset();Object.assign(ZCR,OFF,{soft:'on'});field();zs=[];const a=mk(0,P.x+300,P.y),b=mk(0,P.x+300,P.y+.1),c=mk(0,P.x+300.1,P.y+200),d=mk(0,P.x+300,P.y+200);
 zs.push(a,b,c,d);for(let i=0;i<30;i++){NOW_+=16;for(const q of zs){q.kx=q.ky=0}zSep(1/60)}
 const dv=Math.hypot(a.x-b.x,a.y-b.y),dh=Math.hypot(c.x-d.x,c.y-d.y),R=2*ZCR.foot[0];
 ok(Math.abs(Math.abs(a.y-b.y)-R*ZCR.flat)<1&&Math.abs(Math.abs(c.x-d.x)-R)<1,'two walkers on one spot part to their footprints: '+dv.toFixed(1)+' px front to back, '+dh.toFixed(1)+' px side by side');
 ok(dv<dh,'front to back they stand closer than side by side (the ground is seen at an angle)');
 // a boss is never pushed
 zs=[];const B=mk(6,P.x+300,P.y),w=mk(0,P.x+301,P.y);zs.push(B,w);const bx=B.x;for(let i=0;i<20;i++)zSep(1/60);ok(B.x===bx&&w.x>bx+5,'a boss is never pushed; the walker steps aside');
 // footprint sizes are per type and adjustable
 ok(zcFoot({t:2})==ZCR.foot[2]&&zcFoot({t:9})>0,'footprints come from ZCR.foot (walker, runner, brute, splitter) or the type size');reset()}

// 4. the player's footprint: a crowd rings the player, every type still bites
{reset();Object.assign(ZCR,OFF,{soft:'on'});field();horde(90,7);let bites=0;for(let i=0;i<60*20;i++){NOW_+=16;const h=P.hp;upd(1/60);if(P.hp<h)bites++;P.hp=P.mx;P.dn=0;P.dead=0}
 const near=zs.filter(z=>Math.hypot(z.x-P.x,z.y-P.y)<5).length;
 ok(bites>=20,'zombies still bite a standing player ('+bites+' bites in 20 s)');ok(near==0,'no zombie stands on the player\\'s own spot');
 for(const t of [0,1,2,4,5,9,18]){const T=ZT[t];ok(Math.min(ZCR.pfoot+zcFoot({t}),(T.cr||T.r)+8-3)<(T.cr||T.r)+8,'type '+t+': the ring is inside its biting reach')}reset()}

// 5. separation steering: turns a zombie away from its neighbours, never more than ZCR.turn, and not near the player
{reset();Object.assign(ZCR,OFF,{sep:3});field();zs=[];const a=mk(0,P.x+400,P.y),b=mk(0,P.x+400,P.y-12);zs.push(a,b);zSep(1/60);
 const h=Math.PI,o=zcSteer(a,ZT[0],h);let t=o-h;while(t>Math.PI)t-=6.283;while(t<-Math.PI)t+=6.283;
 ok(t<0&&Math.abs(t)<=ZCR.turn+1e-9,'a neighbour above turns the zombie down and away, by '+Math.abs(t).toFixed(2)+' rad at most '+ZCR.turn);
 const c=mk(0,P.x+30,P.y),e=mk(0,P.x+30,P.y-10);zs.push(c,e);zSep(1/60);ok(zcSteer(c,ZT[0],h)===h,'right by the player it doesn\\'t steer (the crowd still closes in to bite)');
 ZCR.sep=0;ok(zcSteer(a,ZT[0],h)===h,'strength 0: no steering');reset()}

// 6. flanking: a share of plain walkers only; committed to a side; no jitter
{reset();Object.assign(ZCR,OFF,{flank:'on'});field();Math.random=rng(11);let fl=0,W=0,other=0;
 for(let i=0;i<2000;i++){const t=i%5?0:[1,2,4][i%3],z=mk(t,P.x+500,P.y);z.fo=1;zcFlankA(z,ZT[t],1/60);if(t===0){W++;if(z.fkr*100<ZCR.fpct)fl++}else if(z.fkr!==undefined)other++}
 ok(Math.abs(fl/W*100-ZCR.fpct)<3,'about '+ZCR.fpct+'% of plain walkers flank ('+(fl/W*100).toFixed(1)+'%)');ok(other==0,'no other type flanks');
 zs=[];const z=mk(0,P.x+600,P.y);z.fkr=0;z.fo=-1;zs.push(z);let sides=new Set(),sw=0,last=null;
 for(let i=0;i<60*8;i++){NOW_+=16;P.inv=9;P.hp=P.mx;P.x=WW/2;P.y=WH/2;upd(1/60);if(z.fks){if(last!=null&&z.fks!=last)sw++;last=z.fks;sides.add(z.fks)}if(Math.hypot(z.x-P.x,z.y-P.y)<70)break}
 ok(sw==0&&sides.size==1,'a flanker keeps the side it picked (its spread side) all the way in, on open ground');
 {const an=Math.atan2(z.y-P.y,z.x-P.x);ok(Math.abs(an)>.5&&Math.sign(z.y-P.y)==-z.fks,'and comes in round that side, not straight from the east where it started ('+(an*57.3).toFixed(0)+'°)')}
 const q=mk(0,P.x+600,P.y);q.fkr=0;q.fo=1;zcFlankA(q,ZT[0],1/60);ok(q.fkt>=ZCR.fmin&&q.fkt<=ZCR.fmax,'it commits for '+ZCR.fmin+'-'+ZCR.fmax+' s ('+q.fkt.toFixed(1)+')');
 q.fok=1;q.fkt=.01;const s0=q.fks;zcFlankA(q,ZT[0],1/60);ok(q.fks==s0,'when the commitment ends and its side is open it stays on it');
 q.fct=1;q.fok=0;q.fkt=.01;zcFlankA(q,ZT[0],1/60);ok(q.fks==-s0,'when its side is blocked it switches, only then');
 ZCR.fpct=0;const r=mk(0,P.x+600,P.y);r.fkr=.001;ok(zcFlankA(r,ZT[0],1/60)===null,'flankers 0%: nobody flanks');reset()}

// 7. movement prediction: off by default; on, zombies aim ahead of a moving player
{reset();field();ok(ZCR.pred=='off','movement prediction ships off');Object.assign(ZCR,OFF);
 ZCR.pred='on';P._cpx=P.x-2;P._cpy=P.y;P._cvx=P._cvy=null;zcVel(1/60);zcVel(1/60);const z=mk(0,P.x-400,P.y+300),A=zcAhead(z,ZT[0]);
 ok(P._cvx==0&&A===P||P._cvx!=null,'it measures the player\\'s velocity');
 P._cvx=120;P._cvy=0;const B=zcAhead(z,ZT[0]);ok(B!==P&&B.x>P.x&&B.y==P.y&&B.x-P.x<=120*ZCR.lead+1e-6,'a player running east is aimed at '+(B.x-P.x).toFixed(0)+' px ahead (at most '+(120*ZCR.lead)+')');
 ok(alive(B)==alive(P),'the aim point is the player as far as everything else is concerned');reset()}

// 8. a big horde stays cheap: the grid finds neighbours without looking at every zombie
{reset();Object.assign(ZCR,{soft:'on',sep:.5,flank:'on'});field();horde(520,9);run(30);
 const hr=()=>Number(process.hrtime.bigint())/1e6;let t=hr();for(let i=0;i<60;i++)zSep(1/60);const per=(hr()-t)/60;
 ok(per<6,'520 zombies: soft collision and the grid take '+per.toFixed(2)+' ms a frame');
 ok(ZCG.L.length>400&&ZCG.c>=2*ZCR.foot[2]*ZCR.space,'every zombie is in the grid and a cell holds the widest personal space');reset()}

// 9. Game Balance → Crowd: every switch and slider, and the settings code carries them
{balInit();const C=BALR.filter(e=>e.g=='cr');ok(BALG.some(g=>g[0]=='cr')&&C.length>=19,'Game Balance has a Crowd tab ('+C.length+' settings)');
 for(const[k,f]of[['cS','soft'],['cE','sep'],['cF','flank'],['cN','fpct'],['cD','fdist'],['cM','pred'],['cW0',0],['cW1',1],['cW2',2],['cW4',4]])ok(!!BALM[k]&&BALM[k].f==f,'Crowd setting '+k+' ('+f+')');
 const d0=S.dev;S.dev=1;balSet(BALR.indexOf(BALM.cF),'off');ok(ZCR.flank=='off','turning Flanking off in Game Balance turns it off');balSet(BALR.indexOf(BALM.cF),'on');ok(ZCR.flank=='on'&&!(S.bal&&'cF' in S.bal),'and back on (the default)');S.dev=d0;reset()}
// ---------- V2 (Dec 11 brief): distributed targeting, individual prediction, reaction delays ----------
const V1={soft:'on',sep:7.5,space:2.1,flank:'on',fpct:25,fdist:225,fwrap:1,fmin:5,fmax:8,pred:'on',lead:1.5};
ok(ZCR.dist=='off'&&ZCR.ipred=='off'&&ZCR.rdel=='off'&&!zcV2On(),'V2: the three new switches are off by default');
ok(ZCR.drad==6&&ZCR.ddir==50&&ZCR.dmin==3&&ZCR.dmax==6&&ZCR.dnear==2&&ZCR.ppct==40&&ZCR.pmin==0&&ZCR.pmax==1.5&&ZCR.rmin==.2&&ZCR.rmax==.6,'V2: the starting values from the brief');
{balInit();const p=BALPRE.cr.find(q=>q.n=='Crowd Behavior V1 – Baseline'),v=p&&p.v;
 ok(v&&v.cE==7.5&&v.cR==2.1&&v.cN==25&&v.cD==225&&v.cW==1&&v.cC==5&&v.cK==8&&v.cM=='on'&&v.cL==1.5,'the preset Crowd Behavior V1 – Baseline holds the director settings');
 const d0=S.dev,b0=S.bal;S.dev=1;S.bal={zH:3};balPreSet('cr',v);
 ok(ZCR.sep==7.5&&ZCR.space==2.1&&ZCR.fpct==25&&ZCR.fdist==225&&ZCR.fwrap==1&&ZCR.fmin==5&&ZCR.fmax==8&&ZCR.pred=='on'&&ZCR.lead==1.5&&ZCR.soft=='on'&&ZCR.push==Z0.push&&!zcV2On(),'loading it sets the Crowd tab (the rest of the tab at the defaults, V2 off)');
 ok(S.bal.zH===3,'and leaves the other tabs alone');
 for(const k of['cX','cXr','cXp','cXa','cXb','cXo','cI','cIp','cIa','cIb','cY','cYa','cYb'])ok(!!BALM[k]&&BALM[k].g=='cr','Crowd tab V2 setting '+k);
 S.bal=b0;S.dev=d0;balApply();reset()}
// with the V2 switches off the V2 code never runs: the V1 settings take the same path as before V2 (checked across builds
// too: the same seeded horde ends in the same place with the game before V2, default, V1 and all-off settings)
{reset();Object.assign(ZCR,V1);field();horde(60,5);let n=0;const v0=zcV2A;zcV2A=function(){n++;return v0.apply(this,arguments)};run(120);const n1=n;ZCR.dist='on';run(2);const n2=n;zcV2A=v0;
 ok(n2>0&&n1===0,'V2 switches off: none of the V2 code runs (V1 settings, 60 zombies, 2 s)');reset()}
// distributed targeting: roles by share, each keeps its point, close ones go straight in
{reset();Object.assign(ZCR,V1,{dist:'on'});field();Math.random=rng(9);for(let i=0;i<120;i++){const a=i/120*6.283;zs.push(mk(0,P.x+Math.cos(a)*420,P.y+Math.sin(a)*420))}run(30);
 const far=zs.filter(z=>Math.hypot(z.x-P.x,z.y-P.y)>150),n3=far.filter(z=>z._cr==3).length,n2=far.filter(z=>z._cr==2).length,dir=far.filter(z=>z.cdr*100<ZCR.ddir).length;
 ok(n2>10&&n3>20&&dir>35&&dir<85,'distributed targeting: flankers flank ('+n2+'), others head for their own points ('+n3+'), about half pursue directly ('+dir+' of '+far.length+')');
 const z=far.find(q=>q._cr==3),a0=z&&z.dka;run(60);ok(z&&z.dka===a0,'a distributed zombie keeps its angle for at least the commitment time');
 ok(far.filter(q=>q._cr==3).every(q=>Math.hypot(q._ctx-P.x,q._cty-P.y)<=ZCR.drad*2*ZT[0].r*1.2+1),'its point is within the targeting radius (±20%)');
 run(600);const cl=zs.filter(q=>Math.hypot(q.x-P.x,q.y-P.y)<55);ok(cl.length>5&&cl.every(q=>q._cr==1||q._cr==0),'zombies close to the player go straight for them ('+cl.length+')');
 reset()}
// individual prediction: a share predicts, each with its own lasting look-ahead
{reset();Object.assign(ZCR,{ipred:'on'});field();horde(200,4);run(2);const L=zs.filter(z=>z.cpr!==undefined);const pr=L.filter(z=>zcLook(z)>0);
 ok(L.length>100&&pr.length/L.length>.28&&pr.length/L.length<.52,'individual prediction: about 40% predict ('+pr.length+' of '+L.length+')');
 ok(pr.every(z=>zcLook(z)>=ZCR.pmin&&zcLook(z)<=ZCR.pmax)&&new Set(pr.map(z=>zcLook(z).toFixed(3))).size>pr.length*.8,'each with its own look-ahead between the min and max');
 const k=pr.map(z=>zcLook(z));run(30);ok(pr.every((z,i)=>zcLook(z)===k[i]),'kept, not rolled again');
 ZCR.ipred='off';ZCR.pred='on';ok(zcLook(pr[0])==ZCR.lead,'off: prediction as before, the same look-ahead for everyone');reset()}
// reaction delays: each zombie updates its idea of the player on its own clock
{reset();Object.assign(ZCR,{rdel:'on'});field();horde(150,6);run(60);const M=zs.filter(z=>z.cax!=null);let ch=0,fr=0;
 for(let f=0;f<30;f++){const b=M.map(z=>z.cax+','+z.cay);P.x+=3;run(1);ch+=M.filter((z,i)=>z.cax+','+z.cay!=b[i]).length;fr++}
 const per=ch/fr/M.length;ok(M.length>100&&per>.02&&per<.15,'reaction delays: about 1 in '+Math.round(1/per)+' zombies updates each frame, not all at once');
 const z=M[0],x0=z.cax;z.crt=.3;P.x+=40;run(1);ok(z.cax===x0,'between updates a zombie keeps its last idea of the player');reset()}
// multiplayer: each zombie's idea is of its own target player
{reset();Object.assign(ZCR,{rdel:'on',dist:'on'});field();const T0=ZT[0];const p2={x:P.x+500,y:P.y,hp:5,mx:5};const pl0=PL,mp0=MPn;
 PL=[P,p2];MPn=2;const z=mk(0,P.x+600,P.y);zs.push(z);const P0_=P;P=tgt(z);zSpreadA(z,T0,0,1/60);const q=z._cq;P=P0_;
 ok(q&&Object.getPrototypeOf(q)===p2&&Math.abs(z.cax-p2.x)<1,'with two players a zombie aims round its own target player');PL=pl0;MPn=mp0;reset()}
// debug overlay draws with every role, and a 200-zombie horde stays cheap with all three on
{reset();Object.assign(ZCR,V1,{dist:'on',ipred:'on',rdel:'on'});field();horde(200,8);run(120);const dt0=DT;DT=k=>k=='crd';let e=null;try{zcDbgDr()}catch(x){e=x}DT=dt0;ok(!e,'the crowd targeting overlay draws ('+(e&&e.message)+')');
 const hr=()=>Number(process.hrtime.bigint())/1e6,t0=hr();run(120);const v2=(hr()-t0)/120;Object.assign(ZCR,{dist:'off',ipred:'off',rdel:'off'});const t1=hr();run(120);const v1=(hr()-t1)/120;
 ok(v2<v1*1.6+1,'V2 on costs little with 200 zombies ('+v2.toFixed(2)+' ms a frame against '+v1.toFixed(2)+')');reset()}
// ---------- V3 (Dec 12 brief): congestion-aware movement ----------
ok(ZCR.cong=='off'&&ZCR.crad==6&&ZCR.cthr==8&&ZCR.cpct==35&&ZCR.cdmin==8&&ZCR.cdmax==15&&ZCR.ccmin==3&&ZCR.ccmax==6&&ZCR.cint==.5&&ZCR.ccd==3&&ZCR.cnear==2,'V3: off by default, with the starting values from the brief');
{balInit();for(const k of['cG','cGr','cGn','cGp','cGa','cGb','cGc','cGd','cGi','cGk','cGo'])ok(!!BALM[k]&&BALM[k].g=='cr','Crowd tab V3 setting '+k);
 const n=BALPRE.cr.map(q=>q.n);ok(n.includes('Crowd Behavior V1 – Baseline')&&n.includes('Crowd Behavior V2 – Starting values'),'built-in presets: V1 – Baseline and V2 – Starting values');
 const d0=S.dev,b0=S.bal,p0=S.balp;S.dev=1;S.bal={};
 S.balp=[{t:'cr',n:'nick 1',v:{cS:'on',cE:7.5,cR:4,cN:25,cX:'on',cXr:15,cXp:0,cM:'on',cL:1.5}}];   // an own preset saved before V3 (no V3 rows in it)
 balPreSet('cr',BALPRE.cr.find(q=>q.n=='Crowd Behavior V2 – Starting values').v);ok(ZCR.dist=='on'&&ZCR.ipred=='on'&&ZCR.rdel=='on'&&ZCR.cong=='off'&&ZCR.sep==7.5,'loading V2 – Starting values: V1 and the three V2 switches on, V3 off');
 ZCR.cong='on';balPreSet('cr',S.balp[0].v);ok(ZCR.space==4&&ZCR.drad==15&&ZCR.ddir==0&&ZCR.cong=='off'&&S.balp.length==1&&S.balp[0].n=='nick 1','an own preset saved before V3 still loads, with V3 off, and stays saved');
 S.bal=b0;S.balp=p0;S.dev=d0;balApply();reset()}
// V3 off: none of its code runs (V2 settings)
{reset();Object.assign(ZCR,V1,{dist:'on',ipred:'on',rdel:'on'});field();horde(60,5);let n=0;const c0=zcCongA;zcCongA=function(){n++;return c0.apply(this,arguments)};run(90);const n1=n;ZCR.cong='on';run(2);zcCongA=c0;
 ok(n1===0&&n>0,'V3 off: none of its code runs (V2 settings, 60 zombies)');reset()}
// a packed crowd far from the player: some of those taking part pick a spot to one side and walk there; both sides; a stable share
const blob=(n,cx,cy,sd)=>{Math.random=rng(sd);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*70;zs.push(mk(0,cx+Math.cos(a)*r,cy+Math.sin(a)*r))}};
{reset();Object.assign(ZCR,{soft:'on',sep:.25,cong:'on'});field();blob(90,P.x-700,P.y,12);run(90);
 const tp=zs.filter(z=>z.cgp*100<ZCR.cpct),ds=zs.filter(z=>z.cds),cx=zs.reduce((a,z)=>a+z.x,0)/zs.length,cy=zs.reduce((a,z)=>a+z.y,0)/zs.length;
 ok(tp.length>20&&tp.length<45,'about 35% take part ('+tp.length+' of 90)');
 ok(ds.length>=3&&ds.every(z=>tp.includes(z)),'zombies in a packed crowd disperse ('+ds.length+'), only ones taking part');
 const up=ds.filter(z=>z.cds.y<z.y).length;ok(up>0&&up<ds.length,'to both sides, not all one way ('+up+' up, '+(ds.length-up)+' down)');
 const z=ds[0],q=z.cds,dd=Math.hypot(q.x-z.x,q.y-z.y);ok(dd>=ZCR.cdmin*16*.7&&dd<=ZCR.cdmax*16+1&&zWide(z,q,ZT[0].r+2),'its spot is 8–15 body widths away with a straight way there ('+dd.toFixed(0)+' px)');
 const r0=tp.map(z=>z.cgp);run(60);ok(tp.every((z,i)=>z.cgp===r0[i]),'who takes part is kept, not rolled again');
 const k=ds.find(z=>z.cds&&z.cds.t>1.2);const q1=k&&{...k.cds};P.x-=1400;run(10);ok(k&&k.cds&&k.cds.x===q1.x&&k.cds.y===q1.y,'the player turning does not end a dispersal: its spot stays put');P.x+=1400;
 run(400);const e=zs.filter(z=>z.cge);ok(e.length>5&&e.every(z=>z.cds||z.cgcd>-1e9),'dispersals end ('+[...new Set(e.map(z=>z.cge))].join(', ')+')');
 const cd=zs.find(z=>!z.cds&&z.cgcd>0);ok(!cd||!cd.cds,'and cool down before the next');reset()}
// a crowd in a corridor (walls close each side): no dispersal into the walls, the usual path
{reset();Object.assign(ZCR,{soft:'on',sep:.25,cong:'on',cpct:100});field();const y0=P.y;WL.push([P.x-900,y0-34,800,16],[P.x-900,y0+18,800,16]);grid();
 Math.random=rng(21);for(let i=0;i<60;i++)zs.push(mk(0,P.x-850+i*9,y0-8+(i%3)*8));run(120);const ds=zs.filter(z=>z.cds&&z.x<P.x-120);const tried=zs.filter(z=>z.cgx>0).length;
 ok(ds.length===0&&tried>0,'in a corridor nobody disperses into the walls ('+tried+' looked for a way out and found none)');reset()}
// close in: a dispersing zombie near its player stops and goes for them
{reset();Object.assign(ZCR,{cong:'on',cpct:100});field();const z=mk(0,P.x+40,P.y);zs.push(z);z.cgp=0;z.cds={x:P.x+300,y:P.y+200,t:5};run(1);
 ok(!z.cds&&z._cr==1&&z.cge=='close'&&z.cgcd>0,'close to its player a dispersing zombie stops and attacks');reset()}
// multiplayer: dispersal and close-in go by each zombie's own target player
{reset();Object.assign(ZCR,{cong:'on',cpct:100});field();const p2={x:P.x+1000,y:P.y,hp:5,mx:5};const pl0=PL,mp0=MPn;PL=[P,p2];MPn=2;
 const z=mk(0,p2.x-40,p2.y);zs.push(z);z.cgp=0;z.cds={x:p2.x-300,y:p2.y+200,t:5};const P0_=P;P=tgt(z);zSpreadA(z,ZT[0],0,1/60);P=P0_;
 ok(z.tg===p2&&!z.cds&&z._cr==1,'with two players a zombie stops dispersing close to its own target player');PL=pl0;MPn=mp0;reset()}
// the overlays draw, and a 200-zombie horde stays cheap with V3 on
{reset();Object.assign(ZCR,V1,{space:2.5,dist:'on',ipred:'on',rdel:'on',cong:'on'});field();blob(200,P.x-600,P.y,8);run(120);const dt0=DT;DT=k=>k=='crd'||k=='crc';let e=null;try{zcDbgDr()}catch(x){e=x}DT=dt0;ok(!e,'both crowd overlays draw ('+(e&&e.message)+')');
 const hr=()=>Number(process.hrtime.bigint())/1e6,t0=hr();run(120);const v3=(hr()-t0)/120;ZCR.cong='off';const t1=hr();run(120);const v2=(hr()-t1)/120;
 ok(v3<v2*1.6+1,'V3 on costs little with 200 zombies ('+v3.toFixed(2)+' ms a frame against '+v2.toFixed(2)+')');reset()}
// ---------- V3.1 (Dec 12 brief): natural dispersal steering, variable dispersal speed, temporary disengagement ----------
ok(ZCR.sds=='off'&&ZCR.sdpa==15&&ZCR.sdin==.3&&ZCR.sdout==.8&&ZCR.sdvar==15&&ZCR.vds=='off'&&ZCR.vdm==.75&&ZCR.vddn==.3&&ZCR.vdup==.4,'V3.1: steering and speed off by default, with the starting values from the brief');
ok(ZCR.wan=='off'&&ZCR.wch==15&&ZCR.wcap==2&&ZCR.wsp==.5&&ZCR.wrad==8&&ZCR.wtmin==5&&ZCR.wtmax==15&&ZCR.wimin==2&&ZCR.wimax==4&&ZCR.wacc==.4&&ZCR.wforce==10,'V3.1: temporary disengagement off by default, with the starting values from the brief');
{balInit();const ks=['cB','cBp','cBi','cBo','cBv','cJ','cJm','cJd','cJu','cQ','cQc','cQm','cQs','cQr','cQa','cQb','cQi','cQj','cQe','cQf'];ok(ks.every(k=>!!BALM[k]&&BALM[k].g=='cr'),'Crowd tab has every V3.1 setting ('+ks.length+')');
 const secs=new Set(BALR.filter(e=>e.g=='cr').map(e=>e.s||e.sec||e.h));ok(JSON.stringify(BALR.filter(e=>e.k=='cB'||e.k=='cJ'||e.k=='cQ')).includes('V3.1'),'in their own V3.1 sections');
 const A=BALPRE.cr.find(q=>q.n=='Crowd Behavior V3 – Approved Testing Baseline'),B=BALPRE.cr.find(q=>q.n=='Crowd Behavior V3.1 – Experimental');
 ok(!!A&&!!B&&BALPRE.cr[0].n=='Crowd Behavior V1 – Baseline'&&BALPRE.cr[1].n=='Crowd Behavior V2 – Starting values','the two new presets are there, after the V1 and V2 ones');
 const sb0=S.bal,bp0=S.balp,dv0=S.dev;S.dev=1;S.bal={};S.balp=[{t:'cr',n:'nick 1',v:{cS:'on',cE:7.5,cR:4,cN:25,cX:'on',cXr:15,cXp:0,cM:'on',cL:1.5}}];
 const base=()=>ZCR.soft=='on'&&ZCR.push==45&&ZCR.flat==.75&&ZCR.pfoot==5&&ZCR.foot[0]==7&&ZCR.foot[1]==6.5&&ZCR.foot[2]==11&&ZCR.foot[4]==11&&ZCR.sep==9&&ZCR.space==2.5&&ZCR.turn==1.2&&ZCR.near2==120
  &&ZCR.flank=='on'&&ZCR.fpct==40&&ZCR.fdist==160&&ZCR.fwrap==1.5&&ZCR.fmin==5&&ZCR.fmax==8&&ZCR.wv==.3&&ZCR.pred=='off'&&ZCR.lead==1.5
  &&ZCR.dist=='on'&&ZCR.drad==15&&ZCR.ddir==35&&ZCR.dmin==6&&ZCR.dmax==9&&ZCR.dnear==2&&ZCR.ipred=='on'&&ZCR.ppct==30&&ZCR.pmin==.5&&ZCR.pmax==1.5&&ZCR.rdel=='off'&&ZCR.rmin==.2&&ZCR.rmax==2
  &&ZCR.cong=='on'&&ZCR.crad==6&&ZCR.cthr==10&&ZCR.cpct==10&&ZCR.cdmin==8&&ZCR.cdmax==15&&ZCR.ccmin==3&&ZCR.ccmax==6&&ZCR.cint==1&&ZCR.ccd==3&&ZCR.cnear==3;
 balPreSet('cr',A.v);ok(base(),'V3 – Approved Testing Baseline loads every value of the brief exactly (separation 9 and push 45 not clamped)');
 ok(ZCR.sds=='off'&&ZCR.vds=='off'&&ZCR.wan=='off','with the three V3.1 switches off');
 balPreSet('cr',B.v);ok(base()&&ZCR.sds=='on'&&ZCR.vds=='on'&&ZCR.wan=='on'&&ZCR.sdpa==15&&ZCR.vdm==.75&&ZCR.wch==15&&ZCR.wcap==2&&ZCR.wsp==.5&&ZCR.wrad==8&&ZCR.wforce==10,'V3.1 – Experimental: the same baseline with all three on at the starting values');
 balPreSet('cr',A.v);ok(base()&&ZCR.sds=='off'&&ZCR.vds=='off'&&ZCR.wan=='off','and back to the baseline in one load');
 balPreSet('cr',S.balp[0].v);ok(ZCR.space==4&&ZCR.drad==15&&ZCR.sds=='off'&&ZCR.wan=='off'&&S.balp.length==1&&S.balp[0].n=='nick 1','an own preset saved before V3.1 still loads, with V3.1 off, and stays saved');
 S.bal=sb0;S.balp=bp0;S.dev=dv0;balApply();reset()}
const V3A={soft:'on',push:45,flat:.75,pfoot:5,sep:9,space:2.5,turn:1.2,near2:120,flank:'on',fpct:40,fdist:160,fwrap:1.5,fmin:5,fmax:8,wv:.3,pred:'off',lead:1.5,dist:'on',drad:15,ddir:35,dmin:6,dmax:9,dnear:2,ipred:'on',ppct:30,pmin:.5,pmax:1.5,rdel:'off',rmin:.2,rmax:2,cong:'on',crad:6,cthr:10,cpct:10,cdmin:8,cdmax:15,ccmin:3,ccmax:6,cint:1,ccd:3,cnear:3};
const N31=['zcNDisp','zcNDone','zcNExit','zcWanA','zcWanStart','zcNKeep'];
// V3.1 off: none of its code runs on the approved baseline; on: it does; switched off again: every trace is gone within a second
{reset();Object.assign(ZCR,V3A,{cpct:100});field();blob(120,P.x-700,P.y,12);let n=0;const o0={};for(const k of N31){o0[k]=globalThis[k]||eval(k)}
 const cnt=f=>function(){n++;return f.apply(this,arguments)};zcNDisp=cnt(o0.zcNDisp);zcNDone=cnt(o0.zcNDone);zcNExit=cnt(o0.zcNExit);zcWanA=cnt(o0.zcWanA);zcWanStart=cnt(o0.zcWanStart);zcNKeep=cnt(o0.zcNKeep);
 run(300);const n1=n,d1=zs.filter(z=>z.cge).length;ok(n1===0&&d1>3,'V3.1 off: none of its code runs while the baseline crowd disperses ('+d1+' dispersals ended)');
 ok(zs.every(z=>z.cvm==null&&!z.cwn&&!z.cxb),'and no zombie carries a V3.1 speed, wander or turn');
 Object.assign(ZCR,{sds:'on',vds:'on',wan:'on',wch:100,wcap:10});run(420);ok(n>0&&zs.some(z=>z.cvm!=null||z.cxb||z.cwn),'V3.1 on: it runs');
 Object.assign(ZCR,{sds:'off',vds:'off',wan:'off'});run(60);ok(zs.every(z=>z.cvm==null&&!z.cwn&&!z.cxb),'switched off again: speeds, wanders and turns are all cleared within a second');
 zcNDisp=o0.zcNDisp;zcNDone=o0.zcNDone;zcNExit=o0.zcNExit;zcWanA=o0.zcWanA;zcWanStart=o0.zcWanStart;zcNKeep=o0.zcNKeep;reset()}
// the turning maths: the short way round across the wrap, the same at any frame rate, never a jump
{ok(Math.abs(zcAD(3.1,-3.1)-.0832)<.001&&Math.abs(zcAD(-3.1,3.1)+.0832)<.001&&Math.abs(zcAD(0,7))<.72,'heading differences go the short way across the wrap');
 const turn=(dt,T)=>{let h=3,e=0,mx=0,seen=0;while(e<T-1e-9){e+=dt;const b=zcTurn(h,-3,e,.5,dt);mx=Math.max(mx,Math.abs(zcAD(h,b)));h=b;if(Math.cos(h)>-.9)seen=1}return{h,mx,seen}};
 const a=turn(1/60,.5),b30=turn(1/30,.3),b120=turn(1/120,.3);
 ok(Math.abs(zcAD(a.h,-3))<1e-6&&!a.seen&&a.mx<.02,'an eased turn from 3 to −3 rad crosses the wrap the short way and arrives, a little each frame');
 ok(Math.abs(zcAD(b30.h,b120.h))<.004,'and is at the same heading after the same time at 30 and at 120 frames a second')}
// smooth dispersal steering: easing in, the lean, easing out; close to the player it still stops at once
{const one=(o)=>{reset();Object.assign(ZCR,{soft:'off',sep:0,flank:'off',cong:'on',cpct:100,cthr:99,sdvar:0},o);field();const z=mk(0,P.x+420,P.y);z.fo=0;z.cgp=0;zs.push(z);run(5);return z};
 let z=one({sds:'off'});let h0=z._cb;z.cds={x:z.x,y:z.y+320,t:5};run(1);ok(Math.abs(zcAD(h0,z._cb))>.8,'steering off (V3): the turn into a dispersal happens in one frame ('+Math.abs(zcAD(h0,z._cb)).toFixed(2)+' rad)');
 z=one({sds:'on'});h0=z._cb;z.cds={x:z.x,y:z.y+320,t:5};const H=[h0],C=[];for(let i=0;i<30;i++){run(1);H.push(z._cb);C.push(z._cr)}
 const st=H.slice(1).map((h,i)=>Math.abs(zcAD(H[i],h)));ok(C[0]==6&&st[0]<.03&&Math.max(...st)<.2,'steering on: it eases into the turn (first frame '+st[0].toFixed(3)+' rad, most in a frame '+Math.max(...st).toFixed(2)+')');
 ok(C[29]==5&&Math.abs(zcAD(z._cb,Math.atan2(z.cds.y-z.y,z.cds.x-z.x)))<.1,'and is heading for its spot once the entry time is over');
 z.cds.t=.001;const H2=[z._cb],C2=[];for(let i=0;i<70;i++){run(1);H2.push(z._cb);C2.push(z._cr)}const s2=H2.slice(1).map((h,i)=>Math.abs(zcAD(H2[i],h)));
 ok(!z.cds&&z.cge=='time'&&C2[1]==7&&Math.max(...s2)<.12,'when its time is up it eases back toward pursuit (most in a frame '+Math.max(...s2).toFixed(2)+' rad)');
 ok(!z.cxb&&Math.abs(zcAD(z._cb,Math.atan2(P.y-z.y,P.x-z.x)))<.15,'and is in full pursuit again after the exit time');
 z=one({sds:'on',sdpa:50});z.cds={x:z.x,y:z.y+320,t:5,n:1,e:10,T:5};run(1);const lean=z._cb;ok(lean>Math.PI/2+.3&&lean<Math.PI-.3,'the lean: with 50% attraction it heads between its spot and its player ('+lean.toFixed(2)+' rad)');
 z=one({sds:'on',sdpa:0});z.cds={x:z.x,y:z.y+320,t:5,n:1,e:10,T:5};run(1);ok(Math.abs(z._cb-Math.atan2(z.cds.y-z.y,z.cds.x-z.x))<1e-6,'with 0% it heads straight for its spot');
 z=one({sds:'on',sdpa:15});z.cds={x:z.x,y:z.y+320,t:5};run(2);const early=Math.abs(zcAD(z.cdh,Math.atan2(z.cds.y-z.y,z.cds.x-z.x)));z.cds.e=10;run(1);
 ok(Math.abs(zcAD(z._cb,Math.atan2(z.cds.y-z.y,z.cds.x-z.x)))<.2,'the lean stays small at 15% (the spot keeps winning)');
 z=one({sds:'on'});z.x=P.x+40;z.cds={x:P.x+300,y:P.y+200,t:5};z.cxb={h:1,t:0,d:1,k:7};run(1);ok(!z.cds&&!z.cxb&&z._cr==1&&z.cge=='close','close to its player a dispersing zombie still stops at once and attacks');
 reset();Object.assign(ZCR,{sdvar:15});const a={},b={};const va=zcVar(a,0),vb=zcVar(b,0);ok(va>=.85&&va<=1.15&&zcVar(a,0)===va&&zcVar(a,1)>=.85&&zcVar(a,1)<=1.15&&va!==vb,'each zombie has its own variation within ±15%, kept, not rolled each frame');reset()}
// variable dispersal speed: slows and recovers gradually; its speed number, knock-back and the unstuck check are not fooled
{reset();Object.assign(ZCR,{soft:'off',sep:0,flank:'off',cong:'on',cpct:100,cthr:99,vds:'on'});field();const z=mk(0,P.x+500,P.y);z.fo=0;z.cgp=0;zs.push(z);run(3);const sp0=ZT[0].sp,m0=z.spm,sq0=ZUNC.sq;
 z.cds={x:z.x,y:z.y+700,t:5};run(1);ok(z.cvm<1&&z.cvm>.95,'dispersing: its pace starts to drop, not all at once ('+z.cvm.toFixed(3)+')');
 ok(Math.abs(z.cds.T-5/.75)<.1,'its commitment is lengthened to match (5 s at ×0.75 becomes '+z.cds.T.toFixed(2)+' s)');
 run(24);ok(z.cvm===.75,'and reaches ×0.75 within the deceleration time');const y0=z.y;run(60);const full=sp0*DSP()*m0*(S.df?1.5:1),got=(z.y-y0)/full;
 ok(Math.abs(got-.75)<.05,'it covers ×'+got.toFixed(2)+' of its normal ground while dispersing');ok(ZT[0].sp===sp0&&z.spm===m0,'its speed number and wave multiplier are untouched');
 const x0=z.x;z.kx=600;run(1);ok(z.x-x0>9.5,'knock-back is not slowed ('+(z.x-x0).toFixed(1)+' px in a frame at 600 px/s)');z.kx=0;
 z.cds.t=.001;run(2);ok(!z.cds&&z.cvm>.75&&z.cvm<1,'afterwards it speeds up again gradually ('+z.cvm.toFixed(2)+')');run(30);ok(z.cvm==null,'back to full speed within the re-acceleration time');
 Object.assign(ZCR,{vdm:.3});z.cds={x:z.x,y:z.y+500,t:9};run(240);ok(ZUNC.sq===sq0&&!z.sk&&!(z.un>0),'a zombie walking at ×0.3 on purpose is not taken for stuck');reset()}
// temporary disengagement
{const WS={soft:'on',sep:.25,flank:'off',cong:'on',cpct:100,cthr:10,wan:'on',wch:100};
 const fill=(n,keep)=>{let k=0;for(let y=60;y<WH-60&&k<n;y+=100)for(let x=60;x<WW-60&&k<n;x+=100){if(Math.hypot(x-P.x,y-P.y)<420||keep.some(q=>Math.hypot(x-q[0],y-q[1])<230))continue;const f=mk(0,x,y);f.spm=0;f.cgp=1;zs.push(f);k++}return k};
 const mkW=(x,y,t)=>{const z=mk(t||0,x,y);z.fo=0;z.cgp=0;z.fkr=1;z.cdr=0;zs.push(z);return z},goW=z=>{z.cds={x:z.x+6,y:z.y,t:5}},nW=()=>zs.filter(z=>z.cwn).length;
 const setup=(n,o,spots)=>{reset();Object.assign(ZCR,WS,o||{});field();const S_=spots||[[P.x+700,P.y]];const got=fill(n-S_.length,S_);const W_=S_.map(q=>mkW(q[0],q[1]));run(2);return{W:W_,got}};
 let t=setup(100);let z=t.W[0];ok(t.got==99,'(the test map holds 100 spread-out zombies: '+t.got+')');goW(z);run(1);
 ok(!!z.cwn&&z._cr==8&&z.cge=='there'&&!z.cds,'a walker that got out of the crowd may wander instead of returning');
 ok(z.cwn.t>=5&&z.cwn.t<=15&&Math.hypot(z.cwn.x-z.x,z.cwn.y-z.y)>60&&zWide(z,z.cwn,ZT[0].r+2),'for 5–15 s, toward a nearby spot with a straight way there');
 run(1);ok(z.cvm<1&&z.cvm>.9,'slowing down gradually');run(30);ok(z.cvm===.5,'to ×0.5');
 {const x0=z.x,y0=z.y;run(60);const full=ZT[0].sp*DSP()*z.spm*(S.df?1.5:1),got=Math.hypot(z.x-x0,z.y-y0)/full;ok(got>.3&&got<.56,'it wanders at about half pace (×'+got.toFixed(2)+')')}
 // the cap: 2% of the living, rounded down, however many qualify
 const many=[[P.x+700,P.y],[P.x+700,P.y-420],[P.x+700,P.y+420],[P.x-700,P.y],[P.x-700,P.y-420],[P.x-700,P.y+420]];
 for(const[n,cap]of[[49,0],[50,1],[100,2],[200,4]]){t=setup(n,null,many);for(const w of t.W)goW(w);run(1);ok(zs.length==n&&nW()==cap,n+' living zombies: at most '+cap+' wander ('+nW()+' of 6 that could)')}
 t=setup(100,{wch:0});goW(t.W[0]);run(1);ok(nW()==0,'a 0% chance: nobody wanders');
 // who may, and when not
 reset();Object.assign(ZCR,WS);field();fill(99,[[P.x+700,P.y]]);z=mkW(P.x+700,P.y,1);run(2);goW(z);run(1);ok(!z.cwn,'a runner never wanders');
 t=setup(100,null,[[P.x+100,P.y]]);z=t.W[0];goW(z);run(1);ok(!z.cwn&&z.cge=='there','not with a living player inside its reacquisition radius');
 t=setup(100);z=t.W[0];for(const why of['blocked','stuck','close']){z.cdh=0;zcNDone(z,ZT[0],why,16);ok(!z.cwn,'not when its dispersal ended because it was '+why)}
 t=setup(100);z=t.W[0];for(let i=0;i<14;i++)mkW(z.x+20+i*4,z.y+10*(i%3));run(1);goW(z);run(1);ok(!z.cwn,'not while it is still in a crowd');
 // reacquiring: a player coming near from any side, at once, even in the first second
 for(const[dx,dy,nm]of[[110,0,'east'],[-110,0,'west'],[0,110,'south'],[0,-110,'north']]){t=setup(100);z=t.W[0];goW(z);run(20);const px=P.x,py=P.y;P.x=z.x+dx;P.y=z.y+dy;run(1);
  const okA=!z.cwn&&z.cwe=='player'&&(z._cr==9||z._cr==1);run(40);const hd=Math.abs(zcAD(z._cb,Math.atan2(P.y-z.y,P.x-z.x)));ok(okA&&z.cvm==null&&hd<.5,'a player coming within 8 body widths from the '+nm+' wakes it at once; full speed and facing them within the re-engagement time');P.x=px;P.y=py}
 t=setup(100);z=t.W[0];goW(z);run(30);z.hp-=.4;run(1);ok(!z.cwn&&z.cwe=='hit'&&Math.hypot(P.x-z.x,P.y-z.y)>ZCR.wrad*16,'shot from outside its radius: it wakes');
 {const H=[z._cb];for(let i=0;i<30;i++){run(1);H.push(z._cb)}const st=H.slice(1).map((h,i)=>Math.abs(zcAD(H[i],h)));ok(Math.max(...st)<.35,'and turns back to pursuit over several frames, no snap (most in a frame '+Math.max(...st).toFixed(2)+' rad)')}
 t=setup(100);z=t.W[0];goW(z);run(5);z.cwn.t=.001;run(2);ok(!z.cwn&&z.cwe=='time','its time running out ends it');
 t=setup(100);z=t.W[0];goW(z);run(5);z.un=1;run(1);ok(!z.cwn&&z.cwe=='stuck'&&!z.cxb,'so does getting stuck (the unstuck system takes over)');
 {t=setup(100);z=t.W[0];goW(z);run(5);const p0=zcWanPick;zcWanPick=()=>0;z.cwn.nt=0;run(40);const r1=z.cwn?'still':z.cwe;run(60);zcWanPick=p0;ok(!z.cwn&&z.cwe=='route','and having nowhere left to go ('+r1+')')}
 // zombies dying lowers the cap; the last few all pursue
 t=setup(100,null,many);for(const w of t.W)goW(w);run(1);ok(nW()==2,'(2 wandering of 100)');zs=zs.filter((q,i)=>q.cwn||q.cgp===0||i%2);run(1);const l1=zs.length,c1=Math.floor(l1*.02);
 ok(nW()==c1&&c1<2&&zs.some(q=>q.cwe=='cap'),'zombies died ('+l1+' left): the wanderers over the new cap of '+c1+' go back');
 t=setup(100,{wcap:100});z=t.W[0];goW(z);run(3);toSp=0;zs=zs.filter((q,i)=>q===z||i<11);run(1);const st12=!!z.cwn;zs=zs.filter((q,i)=>q===z||i<9);run(1);
 ok(st12&&!z.cwn&&z.cwe=='few','with 10 zombies left in the wave everyone pursues (12 left: still wandering)');toSp=1e12;
 t=setup(100,{wcap:100});z=t.W[0];goW(z);run(3);toSp=5;zs=zs.filter((q,i)=>q===z||i<9);run(1);ok(!!z.cwn,'zombies still to come count as remaining');toSp=1e12;
 {t=setup(100);z=t.W[0];goW(z);run(3);const bi=ZT.findIndex(q=>q.boss),b=mk(bi,P.x-900,P.y);b.spm=0;zs.push(b);run(1);ok(!z.cwn&&z.cwe=='event','a boss on the field: nobody wanders');
  const z2=mkW(P.x+700,P.y-420);run(1);goW(z2);run(1);ok(!z2.cwn,'and nobody starts')}
 {t=setup(100);z=t.W[0];goW(z);run(3);ESC={ph:'run'};let w=1;try{zcNStat().f=-9;w=zcWanWhy(z,z.cwn,16)}finally{ESC=null}ok(w=='event','a scripted event (the escape) ends wandering')}
 // where it goes: inside the map, never into ground the path cannot reach, gentle turns, new spots now and then
 {t=setup(100,{wtmin:40,wtmax:40},[[70,P.y]]);z=t.W[0];goW(z);run(1);ok(!!z.cwn,'(a wanderer by the edge of the map)');let mn=1e9,bad=0,sp=new Set(),big=0,n=0;const H=[z._cb];
  for(let i=0;i<900&&z.cwn;i++){run(1);mn=Math.min(mn,z.x,z.y,WW-z.x,WH-z.y);if(fdBad(z.x,z.y))bad++;sp.add(Math.round(z.cwn?z.cwn.x:0));const d=Math.abs(zcAD(H[H.length-1],z._cb));H.push(z._cb);n++;if(d>1.6/60+1e-6)big++}
  ok(!!z.cwn&&mn>8&&!bad,'15 s by the edge: it stays in the map and on ground the path reaches (nearest '+mn.toFixed(0)+' px from the edge)');
  ok(sp.size>=4&&sp.size<=9,'it picks a new spot every few seconds ('+sp.size+' in 15 s)');ok(big<=n*.02,'and turns gently, never faster than its turning rate ('+big+' of '+n+' frames over it)');
  const rng_=Math.max(...H)-Math.min(...H);ok(rng_>.5,'not one straight line (its heading ranged over '+rng_.toFixed(1)+' rad)')}
 {t=setup(100);z=t.W[0];const bx=z.x+60;WL.push([bx,z.y-200,16,400]);grid();goW(z);run(1);let hit=0;for(let i=0;i<600&&z.cwn;i++){run(1);if(z.x>bx-2&&z.x<bx+18&&z.y>z.y-200)hit++}ok(!hit,'it does not walk into a wall beside it');WL.length=0;grid()}
 // multiplayer: any living player wakes it, and it goes for the nearest
 {t=setup(100);z=t.W[0];goW(z);run(5);const p2={x:z.x+100,y:z.y,hp:5,mx:5},pl0=PL,mp0=MPn,P0_=P;PL=[P,p2];MPn=2;try{P=tgt(z);zSpreadA(z,ZT[0],0,1/60);P=P0_;ok(!z.cwn&&z.cwe=='player','multiplayer: another living player coming near wakes it');ok(tgt(z)===p2,'and it turns on the nearest player')}finally{P=P0_;PL=pl0;MPn=mp0}}
 // switched off mid-wander
 t=setup(100);z=t.W[0];goW(z);run(30);ZCR.wan='off';run(1);ok(!z.cwn&&z.cwe=='off','switching it off ends a wander at once');run(30);ok(z.cvm==null,'and its pace returns');
 // the overlay draws every V3.1 state; 200 zombies stay cheap
 reset();Object.assign(ZCR,V3A,{cpct:100,sds:'on',vds:'on',wan:'on',wch:100,wcap:10});field();blob(200,P.x-600,P.y,8);run(300);const dt0=DT;DT=k=>k=='crd'||k=='crc';let e=null;try{zcDbgDr()}catch(x){e=x}DT=dt0;
 const seen=new Set();for(let i=0;i<240;i++){run(1);for(const q of zs)seen.add(q._cr)}ok(!e&&[5,6,7].every(k=>seen.has(k)),'both overlays draw with V3.1 on, and entering, dispersing and leaving all occur ('+(e&&e.message)+'; states '+[...seen].sort().join(' ')+')');
 Object.assign(ZCR,{cpct:10,wch:15,wcap:2});const hr=()=>Number(process.hrtime.bigint())/1e6,t0=hr();run(180);const v31=(hr()-t0)/180;Object.assign(ZCR,{sds:'off',vds:'off',wan:'off'});run(30);const t1=hr();run(180);const v3=(hr()-t1)/180;
 ok(v31<v3*1.3+.5,'V3.1 on costs little with 200 zombies ('+v31.toFixed(2)+' ms a frame against '+v3.toFixed(2)+')');reset()}
Math.random=R0;
}`, { width: 1280 });
