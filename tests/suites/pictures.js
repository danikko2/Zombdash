// The 2.5D view's cached pictures (world/perspective-models.js): the honest rule of Dec 15 (the Warehouse's light poles, trailers
// and trucks slid and snapped while walking; the same on the other 2.5D maps). A picture is drawn as painted, or moved as one only
// when every part of it is near one height; its error is the most any point can be off; the worst are painted again first within
// the frame's time; walls in front are cut out as it is drawn. And test mode's picture check (dev/picture-check.js).
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
{const tt=h=>h/(1000-h),near_=(a,b,t)=>Math.abs(a-b)<=(t||1e-6);
 // ---- which pictures may be moved as one ----
 const mk=(M,x,y)=>({ck:{v3:M,mx:x,my:y},fp:[[x-20,y-20,x+20,y+20]],mx:x,my:y}),q0=()=>({cx:1000,cy:1500,w:10,h:10}),cN={x:1010,y:1500};
 const sv=PVMD;let LL=null,TRL=null,HS_=null,YT=null;
 try{PVMD={id:'builtin-warehouse',pv:1,obj:[],walls:[]};LL=PVVP.lotlight.m({k:'lotlight',x:500,y:500,a:0,o:{k:'lotlight',x:500,y:500}});
  YT=PVVP.yardtruck.m({k:'yardtruck',x:700,y:500,a:0,o:{k:'yardtruck',x:700,y:500}});
  const D=cmRead(JSON.stringify(BIMF[1])).doc,tv=D.obj.find(o=>o.veh=='trailer');TRL=PVVK.trailer(cmVeh(tv));
  PVMD={id:'builtin-market',pv:1,obj:[],walls:[]};HS_=PVVP.hsign.m({k:'hsign',x:900,y:900,a:0,o:{k:'hsign',x:900,y:900,txt:'DAIRY'}})}finally{PVMD=sv}
 ok(LL&&LL.pf&&LL.pf.z0<1&&LL.pf.z1>140&&TRL&&TRL.pf&&TRL.pf.z0<1&&YT&&YT.pf.z0<1,'a model knows its lowest and highest points: a lot light, a trailer and a yard truck all reach the ground');
 {const it=mk(LL,500,500);pvHonest(it,q0(),cN,1000,LL.H,true);
  ok(it.yb===null&&near_(it.e,10*tt(Math.max(LL.H,LL.zt)),1e-3)&&!it.jmp,'a lot light is drawn as painted (its foot stays on its footing: before, its picture was moved as one because it is mostly head), off by its full height\\'s lean ('+it.e.toFixed(2)+' px after 10 px of camera)')}
 {const it=mk(TRL,300,600);pvHonest(it,q0(),{x:1000,y:1520},1000,TRL.H,true);const it2=mk(YT,700,500);pvHonest(it2,q0(),cN,1000,YT.H,true);
  ok(it.yb===null&&it.e>1.9&&it2.yb===null,'a trailer and a yard truck too (a body that starts above its wheels is not floating)')}
 {const it=mk(HS_,900,900);pvHonest(it,q0(),cN,1000,HS_.H,true);const a=tt(HS_.pf.z0),b=tt(HS_.pf.z1);
  ok(HS_.pf.z0>40&&it.yb&&near_(it.yb.rg,(a+b)/2)&&near_(it.e,10*(b-a)/2,1e-3)&&it.e<10*b*PVHR,'a hanging sign, all of it near one height, is moved as one: exact for a flat thing, off by half its own height range ('+it.e.toFixed(2)+' px)')}
 {const it={ck:{mdl:1,P:[{t:'box',h0:0,h1:62}],mx:0,my:0},fp:[[0,0,30,28]],mx:0,my:0};pvHonest(it,q0(),{x:1003,y:1504},1000,62,false);
  ok(it.yb===null&&near_(it.e,5*tt(62),1e-3),'furniture too: as painted, by how far the camera moved in any direction');
  const j=mk(LL,500,500);pvHonest(j,q0(),{x:1000+PVCO,y:1500},1000,LL.H,true);ok(j.jmp&&j.e==PVCJ,'a jump of the camera (a respawn) paints everything again at once')}
 // ---- which are painted again this frame ----
 {PVCN.v=0;const I=(e,ms,x,y,j)=>({e,jmp:j,mx:x==null?1000:x,my:y==null?1000:y,ck:{_pcs:[{ms}]}}),c={x:1000,y:1000+PVK};
  const a=I(3,1),b=I(2.5,5),d=I(2,1),f=I(1.2,1),S1=pvPick([f,d,b,a],2.5,new Set(),c);
  ok(S1.has(a.ck)&&!S1.has(b.ck)&&S1.has(d.ck)&&!S1.has(f.ck),'the worst first within the time there is, each by what it cost last time; one too dear for what is left waits, a cheaper one goes');
  const S2=pvPick([I(1.5,9)],2,new Set(),c);ok(S2.size==1,'the worst is always painted, however dear');
  const F=[I(5,2),I(5,2),I(5,2),I(5,2),I(5,2),I(5,2)],S3=pvPick(F,2,new Set(),c);ok(S3.size==1+PVCJN&&F.filter(it=>!S3.has(it.ck)).every(it=>it.e<PVCJ),'pieces '+PVCJ+' px off are painted beyond the time, but only '+PVCJN+' a frame: the rest wait a frame, no burst of slow frames');
  const J=[I(PVCJ,3,0,0,1),I(PVCJ,3,0,0,1),I(PVCJ,3,0,0,1),I(PVCJ,3,0,0,1),I(PVCJ,3,0,0,1)],S4=pvPick(J,1,new Set(),c);ok(S4.size==5,'after a jump all of them are');
  const n1=I(1.5,1,1000,1000),n2=I(1.6,1,1000+2*PVCNR,1000),S5=pvPick([n2,n1],1,new Set(),c);ok(S5.has(n1.ck)&&!S5.has(n2.ck),'of two about as far off, the one near the middle of the view goes first');
  const g1=I(1.5,.5,1000,1000),g2=I(1.6,.5,1000+2*PVCNR,1000),S6=pvPick([g2,g1],8,new Set(),c);ok(S6.size==2,'with time for both, both are painted')}
 // ---- the cache itself ----
 {let n=0;const ck={},pt=()=>n++;PVCN.v=0;PVCN.sel.clear();const p0=PVCN.np,r0=PVCN.nr;pvCache(ck,X,{x:0,y:0},[0,0,10,10],'a',pt,0,null,0);const q=ck._pcs[0];
  ok(n==1&&PVCN.np==p0+1&&PVCN.nr==r0+1&&!(q.ms>0),'a picture\\'s first painting is not timed (cold code: ten times slower)');
  pvCache(ck,X,{x:6,y:0},[0,0,10,10],'a',pt,.4,null,.4);ok(n==1&&PVCN.np==p0+2&&PVCN.nr==r0+1,'under a pixel off it is drawn as it is');
  PVCN.sel.add(ck);pvCache(ck,X,{x:12,y:0},[0,0,10,10],'a',pt,1.1,null,1.1);PVCN.sel.clear();ok(n==2&&q.ms>=0&&q.cx==12,'picked, it is painted again for where the camera is now, and what that cost is kept for the next pick');
  ok(PVCMS>=3&&PVCMX>=PVCMS&&typeof pvCachePut=='function'&&typeof PVFK=='number'&&PVCN.hon==1&&PVDIM==.6,'the time for new pictures a frame: '+PVCMS+' to '+PVCMX+' ms, counted in full; fences follow the same rule ('+PVFK+' stretches a frame)')}
 // ---- test mode's picture check ----
 {ok(DTL.some(r=>r[0]=='pvc')&&typeof pvChk=='function'&&typeof pvChkFrame=='function','test mode has a 2.5D picture check switch');
  const w=40,h=30,img=dx=>{const d=new Uint8Array(w*h*4);for(let y=6;y<24;y++)for(let x=8+dx;x<28+dx;x++)d[(y*w+x)*4+3]=255;return d};
  const same=pvChkCmp(img(0),img(0),w,h),off=pvChkCmp(img(0),img(2),w,h),few=pvChkCmp(new Uint8Array(w*h*4),img(0).fill(0),w,h);
  ok(same&&same.mean==0&&same.p90==0&&off&&off.p90==2&&off.mean>0&&off.mean<2&&few===null,'it compares two pictures edge by edge: the same is 0, one moved 2 px sideways is 2 px off at its sides and 0 at its top and bottom, nothing to compare is skipped');
  const hs=HS,dt=S.dt,dv=S.dev;try{HS={PV:{}};S.dev=1;S.dt={pvc:1};PVCN.np=120;PVCN.nr=6;PVK_.s=1.5;PVK_.c=3;PVK_.w=2;PVK_.b=1;const L=pvChkText(2);
   ok(L.length==2&&/60 pictures/.test(L[0])&&/3\\.0 new a frame/.test(L[0])&&/mean 0\\.50 px/.test(L[1])&&/worst 2 px/.test(L[1])&&/1 of 3/.test(L[1])&&PVCN.np==0&&PVK_.c==0,'the frame meter shows the pictures on screen, how many are new a frame, and with the check on how far off they are')}finally{HS=hs;S.dt=dt;S.dev=dv}}
}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
