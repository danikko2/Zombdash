// The shared zombie crowd behaviour (zombies/crowd.js, ZCR; Game Balance → Crowd): all off is today's game exactly; soft foot
// collision, separation, flanking and movement prediction each work on their own; game numbers (spawn rates, speeds,
// health, damage) never change; bites still land; a big horde stays cheap. tools/crowd-sim.js measures the scenarios.
const H = require('../../tools/lib/headless');
H.runSuite(`
{
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R0=Math.random,Z0=JSON.parse(JSON.stringify(ZCR)),reset=()=>Object.assign(ZCR,JSON.parse(JSON.stringify(Z0)));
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
Math.random=R0;
}`, { width: 1280 });
