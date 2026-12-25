// A simulated player for the foreman's fight (bosses/doug*.js): goes down to the gravel hill, fights Doug and Tiny with real lives and real ammunition and says how it went, for measuring how hard they are after numbers were changed.
// Not a person: a script that sees every mark after its reaction time, overlooks one now and then, takes the direction in which the least hits it, and stands before a block of granite when she gets ready to ram. Compare builds with it,
// don't take its word for how the fight feels.
//   node tools/bots/doug.js [STYLE] [SURVIVOR] [GUN] [SEED] [MAX SECONDS] [PLAYERS]
//   STYLE: good (0.3 s to see a mark, overlooks 1 in 16, baits her into granite), slow (0.6 s, overlooks 1 in 4, never thinks of the granite), run (never shoots: can everything be escaped?), still (stands and shoots)
//   or try: every attack by itself, 40 times from random places in every mood, the player sees each mark after 0.35 s and never overlooks one: whether it can be escaped at all (hits of 40)
//   SURVIVOR: its number in CH (0 Dave, 4 Tim, the slowest); GUN: its number in WP (0 the pistol, 3 the rifle, 6, 7 …)
//   BOTHTML=other.html measures another build; BOTLOG=1 a line for every hit; BOTSET='{"hp":2000}' other numbers (DUGE); BOTDIF=0|1|2 the difficulty; BOTMOOD=3 begins with that mood and ends with it; BOTONLY="ram slam", BOTN=100 for try
const H = require('../lib/headless'); const [, , style = 'good', ci = '0', gun = '6', seed = '1', maxS = '1200', np = '1'] = process.argv;
let s = +seed * 7919 + 17; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const T = `
boot();S.lm='off';S.ac.un=[0,1,2,3,4,5,6,7];S.ac.tut=1;S.ac.cp=CORD.length;S.ac.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>v|1<<m,0));
Object.assign(DUGE,${process.env.BOTSET || '{}'});if(${+(process.env.BOTDIF || -1)}>=0){S.dlc=${+(process.env.BOTDIF || -1)}}
const NP=${+np},GUN=${+gun},STY='${style}',SLOW=STY=='slow',TRY=STY=='try',MISS=SLOW?.25:STY=='run'||TRY?0:.0625,MD0=${+(process.env.BOTMOOD || 0)},LOG=${process.env.BOTLOG ? 1 : 0};
mapId=25;S.mp=25;setGM('c');sel=${+ci};if(typeof GART!='undefined')GART.on='off';const mo=mapOK;mapOK=()=>true;if(NP>1){const G=n=>({name:'P'+n,xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:CORD.length});S.prof=[G(2),G(3),G(4)];LBY={s:[{inp:'km',ac:S.ac,ci:sel,v:0,rdy:1},...S.prof.slice(0,NP-1).map((a,i)=>({inp:i,ac:a,ci:i+1,v:1,rdy:1}))]};startMP()}else start();mapOK=mo;
MSE.on=0;drawW=function(){};draw=function(){};banner=0;tick(3);wave=19;zs=[];toSp=0;BRK=null;nextWave();tick(3);if(!STG||STG.id!='doug'){console.log('RES no fight: '+(STG&&STG.id));throw 0}
const E0=()=>dugS();let guard=0;PL.forEach((p,i)=>{p.x=2000+i*30;p.y=2190});const inp0=inp;while(E0()&&E0().ph!='fight'&&guard++<6000){if(E0().ph=='come')E0().dvS=1;tick(1)}
for(const p of PL){p.own=[...new Set([p.cur,GUN])];p.cur=GUN;p.am=p.am||{};for(const k in AMI)p.am[k]=AMI[k].max;p.mag=p.mag||{};p.hp=p.mx}
const mood=md=>{const E=E0(),z=E.z,m=E.m;dugSweepUp(E);dugBar(E,md);m.tool=['','bucket','hammer','block'][md];m.hz=md>2?1:0;m.hk=0;m.bk=null;m.sag=0;m.pit=0;m.up=0;m.v=0;m.ld=0;m.eng=1;m.lt=1;z.A=null;z.stn=0;z.iv=0;z.q=0;if(md==3)dugHang(m,1,99)};if(MD0>1)mood(MD0);
const B=PL.map(()=>({r:TRY?.35:(SLOW?.55:.26)+.12*Math.random(),t:0}));let CLK=0;
// ---------- what is dangerous where and when: [id, kind, inside(x, y, seconds from now)] ----------
const lane=(x,y,a,l,w)=>(X_,Y_)=>{const c=Math.cos(a),s=Math.sin(a),dx=X_-x,dy=Y_-y,u=dx*c+dy*s,v=Math.abs(-dx*s+dy*c);return u>-40&&u<l+26&&v<w?[Math.max(0,u),v<w-9?1:.3]:null};
const gr=(d,R)=>d<R-9?1:d<R?.3:0,ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
const oid=new WeakMap();let on=0;const id=o=>{if(!oid.has(o))oid.set(o,++on);return oid.get(o)};
const ramT=(v0,u)=>{const C=DUGE,a=C.rmV*2.6;v0=Math.max(60,v0);const t1=(C.rmV-v0)/a,d1=v0*t1+a*t1*t1/2;return u<d1?(Math.sqrt(v0*v0+2*a*u)-v0)/a:t1+(u-d1)/C.rmV};
const haz=p=>{const E=E0(),L=[];if(!E||!E.z)return L;const z=E.z,m=E.m,A=z.A,C=DUGE,f=dugFeet(p);
 if(A){const k=A.k+id(A)+'.'+(A.n||0),Q=E.tg||p;
  if(A.k=='slam'&&(A.s==1||A.s==2)&&A.g){const T=A.s==1?A.w-A.t+.17:.17-A.t;L.push([k,'slam',(x,y,t)=>Math.abs(t-T)<.13&&gr(Math.hypot(x-A.g[0],y-A.g[1]),C.slR+16)||A.s==1&&Math.hypot(x-A.g[0],y-A.g[1])<C.slR?.3:0])}
  if((A.k=='dig'||A.k=='spit')&&A.g&&(A.s==2||A.s==3&&!A.th)){const T=(A.s==2?A.w-A.t:0)+.17+C.dgF*Math.max(1,dugSlow(Q)*.92);L.push([k,A.k,(x,y,t)=>Math.abs(t-T)<.16?gr(Math.hypot(x-A.g.x,y-A.g.y),C.dgR+16):0])}
  if(A.k=='sweep'&&(A.s==1||A.s==2)&&A.F){const D=C.swT*(A.W/A.F),T=A.s==1?A.w-A.t:-A.t,at=u=>{const k_=u<.25?u*u*2.1:.131+(u-.25)*1.159;return -.2+(A.W+.2)*Math.min(1,k_)};L.push([k,'sweep',(x,y,t)=>{const dx=x-m.x,dy=y-m.y,r=Math.hypot(dx,dy);if(r<C.sw0-8||r>C.sw1+14)return 0;const d=ang(Math.atan2(dy,dx)-A.a0)*A.sd,q=d<-1.2?d+6.283:d,w=48/r+.05,t0=t-T;if(t0<-.1||t0>D+.12)return 0;const a0=at(Math.max(0,(t0-.07)/D)),a1=at(Math.min(1,(t0+.07)/D));return q>a0-w&&q<a1+w?(r<C.sw0+3||r>C.sw1+4?.4:1):0}])}
  if(A.k=='ram'&&A.s==0)L.push([k+'a','near',(x,y,t)=>0]);
  if(A.k=='ram'&&(A.s==1||A.s==2)){const q=lane(m.x+Math.cos(m.h)*130,m.y+Math.sin(m.h)*130,m.h,Math.max(60,(A.L||400)-(A.s==2?A.go:0)),C.rmR+8+13),T=A.s==1?A.w-A.t:0;L.push([k,'ram',(x,y,t)=>{const u=q(x,y);return u&&Math.abs(t-T-ramT(m.v,u[0]))<.2+(u[0]<30?.2:0)?u[1]:0}])}
  if(A.k=='hop'&&A.s<2){const T=A.s==0?9:A.w-A.t+.13;L.push([k,'hop',(x,y,t)=>Math.abs(t-T)<.15||A.s==0&&t>.3?gr(Math.hypot(x-m.x,y-m.y),C.hpR+15)*(A.s?1:.5):0])}
  if(A.k=='star'&&A.s==1&&A.g){const T=A.w-A.t;L.push([k+'c','star',(x,y,t)=>Math.abs(t-T)<.15?gr(Math.hypot(x-A.g[0],y-A.g[1]),44+15):0])}
  if(A.k=='peck'&&A.L)A.L.forEach((e,i)=>{if(e.dn)return;const T=e.t-A.t;L.push([k+'p'+i,'peck',(x,y,t)=>Math.abs(t-T)<.12?gr(Math.hypot(x-e.x,y-e.y),C.pkR+15):0])});
  if(A.k=='truck'){if(A.s==0&&A.F&&!A.F.dn){const T=A.F.T-A.F.t;L.push([k+'f','truck',(x,y,t)=>Math.abs(t-T)<.16?gr(Math.hypot(x-A.F.b[0],y-A.F.b[1]),100+15):0])}
   if(E.truck&&(A.s==1||A.s==2)){const Q_=E.truck,T=A.s==1?Math.max(0,.95-A.t):0,V=C.trV/dugSlow(Q),q=lane(m.x+Math.cos(m.h)*300,m.y+Math.sin(m.h)*300,m.h,420,C.trR+8+18);L.push([k+'l','truck',(x,y,t)=>{const u=q(x,y);return u&&Math.abs(t-T-u[0]/V)<.4?u[1]*(A.s==1?.7:1):0}])}
   if(A.s==3&&A.g2){const T=.95-A.t;L.push([k+'b','truck',(x,y,t)=>Math.abs(t-T)<.16?gr(Math.hypot(x-A.g2.x,y-A.g2.y),C.trB+15):0])}}
  if(A.k=='whirl'&&(A.s==1||A.s==2)&&A.th!=null){const u=A.s==1?A.t/A.w:1,b=m.bk;L.push([k,'whirl',(x,y,t)=>{if(u<.45&&t<(.45-u)*A.w)return 0;const a=A.th+(A.s==1?6.283/C.whP*A.sd*t*.9:A.om*t),R=A.R+(A.s==2&&A.R<C.wh1-2?(C.wh1-C.wh0)/(C.whT*.8)*t:0),X_=m.x+Math.cos(a)*R,Y_=m.y+Math.sin(a)*R;if(dugRockAt(X_,Y_,40))return 0;return gr(Math.hypot(x-X_,y-Y_),C.whR+4+16)}]);
   if(A.mk){const T=Math.max(.05,A.w2-(A.t-A.t2))+.5;L.push([k+'m','whirlfly',(x,y,t)=>Math.abs(t-T)<.45?gr(Math.hypot(x-A.mk.x,y-A.mk.y),C.whB+16)*(Math.abs(t-T)<.2?1:.6):0])}}
  if(A.k=='whirl'&&A.s==3){const T=.5-A.t;L.push([k+'m','whirlfly',(x,y,t)=>Math.abs(t-T)<.14?gr(Math.hypot(x-A.g[0],y-A.g[1]),C.whB+16):0])}
  if(A.k=='cast'&&(A.s==1||A.s==2)){const T=A.s==1?A.w-A.t+.46:.46-A.t;L.push([k,'cast',(x,y,t)=>Math.abs(t-T)<.14?gr(Math.hypot(x-A.g[0],y-A.g[1]),C.caR+16):A.s==1&&Math.hypot(x-A.g[0],y-A.g[1])<C.caR?.25:0])}
  if((A.k=='cast'&&A.s>=3||A.k=='whirl'&&A.s>=4)&&m.bk){const b=m.bk,q=dugAt(m,210,DUGJ.ft,1),l=Math.hypot(q[0]-b[0],q[1]-b[1]),ln=lane(b[0],b[1],Math.atan2(q[1]-b[1],q[0]-b[0]),l,40+4+12);L.push([k+'r','reel',(x,y,t)=>{const u=ln(x,y);return u?u[1]*.8:0}])}}
 for(const F of E.F||[])if(F.g){const T=F.T-F.t;L.push(['F'+id(F),'boulder',(x,y,t)=>Math.abs(t-T)<.16?gr(Math.hypot(x-F.g.x,y-F.g.y),DUGE.dgR+16):0])}
 for(const c of E.K||[]){if(c.dn)continue;const ca=Math.cos(c.a),sa=Math.sin(c.a);L.push(['k'+Math.round((CLK-c.t)*4),'star',(x,y,t)=>{const dx=x-c.x,dy=y-c.y,u=dx*ca+dy*sa,v=Math.abs(-dx*sa+dy*ca);return u>0&&u<c.L+16&&Math.abs(t-Math.max(0,-c.t)-(u-c.l)/C.stV)<.12?gr(v,C.stR+4+10):0}])}
 // her tracks: whoever stands there too long gets the hop, and is pushed about
 L.push(['body','near',(x,y,t)=>Math.hypot(x-m.x,y-m.y)<196?.06+(E.hug||0)*.12:0]);
 for(const d of zs)if(!d.dug&&d.hp>0&&!(d.ri>0)&&Math.hypot(d.x-p.x,d.y-p.y)<220)L.push(['z'+id(d),'dead',(x,y,t)=>{const a=Math.atan2(p.y-d.y,p.x-d.x),v=70*Math.min(t,.8),X_=d.x+Math.cos(a)*v,Y_=d.y+Math.sin(a)*v;return Math.hypot(X_-x,Y_+14-y)<30?.5:0}]);return L};
const free=(x,y)=>{const g=dugIn_(x,y,8);return g[0]===x&&g[1]===y&&!wlAt(x,y-16).some(w=>x>w[0]-8&&x<w[0]+w[2]+8&&y-16>w[1]-8&&y-16<w[1]+w[3]+8)&&!dugOut(E0().m,x,y,9)};
// in front of granite: where one stands so that she runs into it. The best place for him now: near, not too near her, the rock right behind it
const bait=(p,m)=>{const f=dugFeet(p);let b=null,bd=1e9;for(const r of QRYROCK)for(const e of[70,110]){const a=Math.atan2(r[1]-m.y,r[0]-m.x),R=Math.max(r[2],r[3])/2+e,x=r[0]-Math.cos(a)*R,y=r[1]-Math.sin(a)*R,d=Math.hypot(x-m.x,y-m.y);if(d<300||!free(x,y))continue;const q=Math.hypot(x-f[0],y-f[1])+Math.abs(d-380)*.3;if(q<bd){bd=q;b=[x,y]}}return b};
inp=function(p){const b=B[PL.indexOf(p)],E=E0();let mx=0,my=0,fire=false;if(!E||!alive(p)||!E.z)return{mx,my,fire};const z=E.z,m=E.m,A=z.A,f=dugFeet(p),open=z.stn>0||z.wk;
 // the gun: the dead when they are near, her when she is open (steel is a waste, but for one who has not understood)
 if(STY!='run'&&!TRY){const n=zs.filter(q=>q.hp>0&&!q.dug&&!(q.ri>0)&&Math.hypot(q.x-p.x,q.y-p.y)<(z.stn>0?90:open?130:330)).sort((a,c)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(c.x-p.x,c.y-p.y))[0];let t=n||(open||SLOW||STY=='still'?z:null);b.az=(b.az||0)+((Math.random()-.5)*(SLOW?.34:.2)-(b.az||0))*.12;const q=t||z;p.a=Math.atan2(q.y-p.y,q.x-p.x)+b.az;fire=!!t&&Math.hypot(t.x-p.x,t.y-p.y)<600&&(t.dug||los(p,t));if(!amSt(p,p.cur)&&(p.am[AMT[p.cur]]||0)<1&&!(p.mag&&p.mag[p.cur]>0)){const o=p.own.find(i=>amSt(p,i)||(p.am[AMT[i]]||0)>0);if(o!=null)p.cur=o}else if(p.cur!=GUN&&(amSt(p,GUN)||(p.am[AMT[GUN]]||0)>5))p.cur=GUN}
 if(STY=='still')return{mx,my,fire};
 const H_=haz(p).filter(h=>{const k=h[0];let e=(b.m||(b.m=new Map())).get(k);if(!e)b.m.set(k,e={t:/^F|body/.test(k)?-9:CLK,no:!/^F|body/.test(k)&&Math.random()<MISS&&h[1]!='dead'});return !e.no&&CLK-e.t>=b.r});
 if(b.lx!=null&&b.mv){const d=Math.hypot(p.x-b.lx,p.y-b.ly)/.016;if(d>30&&d<260)b.v=(b.v||110)*.95+d*.05}b.lx=p.x;b.ly=p.y;
 const dr=DR.filter(d=>d.k=='hp'&&p.hp<p.mx||d.k=='am').map(d=>[d,Math.hypot(d.x-p.x,d.y-p.y)]).sort((a,c)=>a[1]-c[1])[0],bt=STY=='good'&&!open&&(!A||A.k!='ram'||A.s<1)&&E.md<4?bait(p,m):null;
 const v=b.v||110,dirs=[[0,0]];for(let i=0;i<16;i++)dirs.push([Math.cos(i/16*6.283),Math.sin(i/16*6.283)]);let best=null,bs=1e9;
 for(const d of dirs){let x=f[0],y=f[1],s=0,stop=0;for(let t=.06;t<=1.6;t+=.06){const nx=x+d[0]*v*.06,ny=y+d[1]*v*.06;if(!stop&&(d[0]||d[1])){if(free(nx,ny))x=nx,y=ny;else{if(free(nx,y))x=nx;else if(free(x,ny))y=ny;else stop=1;s+=.2}}for(const h of H_){const q=h[2](x,y,t);if(q)s+=(q===true?1:q)*(16-5*t)}}
  {const e=Math.hypot(x-m.x,y-m.y),w=open?250:320;s+=Math.abs(e-w)*.01;if(z.wk)s+=Math.max(0,Math.hypot(x-z.wk[0],y-z.wk[1])-160)*.004;const c=dugPitB();s+=Math.max(0,90-Math.min(x-c[0],c[2]-x,y-c[1],c[3]-y))*.03;if(bt)s+=Math.hypot(x-bt[0],y-bt[1])*(A&&A.k=='ram'?.03:.008);if(dr&&dr[1]<460&&!(z.stn>0&&(p.am[AMT[GUN]]||9)>5))s+=Math.hypot(x-dr[0].x,y-16-dr[0].y)*(p.hp<p.mx*.5&&dr[0].k=='hp'?.05:.012)}
  if(b.ld&&d[0]===b.ld[0]&&d[1]===b.ld[1])s-=.25;if(s<bs){bs=s;best=d}}b.ld=best;b.mv=!!(best[0]||best[1]);mx=best[0]*50;my=best[1]*50;return{mx,my,fire}};
// ---------- what hit whom ----------
const KB={},AT={},L_=t=>LOGS.push(t);const LOGS=[];{const h0=hitP;hitP=function(q,dm,a){const h=q.hp,r=h0.apply(this,arguments),d=h-q.hp,E=E0();if(d>0&&E&&/fight/.test(E.ph)&&PL.includes(q)){const st=(new Error().stack||'').split('\\n').slice(2,9).join(' '),A=E.z.A,w=/dugLand/.test(st)?'boulder':/dugCracks/.test(st)?'star':/dugTruckBang/.test(st)?'truck':A?A.k:z_?'thud':'?';KB[w]=(KB[w]||0)+d;q._hd=(q._hd||0)+d;(AT[w]||(AT[w]=[0,0]))[1]++;if(LOG)L_('  '+CLK.toFixed(1)+' s, mood '+E.md+': '+w+(A?' step '+A.s:'')+' -'+d.toFixed(1)+' ('+q.hp.toFixed(1)+' left) feet '+dugFeet(q).map(v=>v.toFixed(0))+' her '+E.m.x.toFixed(0)+','+E.m.y.toFixed(0))}return r}}
const z_=1,dead0={n:0};
if(TRY){const p=P,R=[],TK=(${JSON.stringify(process.env.BOTONLY || '')}||'slam dig sweep ram hop star peck spit truck whirl cast').split(' '),IN={slam:[1],dig:[1],star:[2],peck:[2],spit:[2],truck:[2],whirl:[3],cast:[3]};for(const k of TK){const row=[k.padEnd(7)];for(const b of[1,2,3]){if(IN[k]&&!IN[k].includes(b)||k=='sweep'&&b>2){row.push('    -');continue}let hit=0,n=0;const E=E0(),z=E.z,m=E.m;
  for(let i=0;i<${+(process.env.BOTN || 40)};i++){let q=null,g=null;for(let j=0;j<400&&!q;j++){const c=dugPitB(),x=c[0]+30+Math.random()*(c[2]-c[0]-60),y=c[1]+30+Math.random()*(c[3]-c[1]-60);if(dugD(E,x,y)<DUGR+2)continue;const a=Math.random()*6.283,r=k=='hop'?170+Math.random()*40:190+Math.random()*(k=='cast'||k=='dig'||k=='spit'||k=='star'?300:200),u=x+Math.cos(a)*r,v=y+Math.sin(a)*r,o=dugIn_(u,v,20);if(o[0]!==u||o[1]!==v||dugD(E,u,v)<20)continue;g=[x,y];q=[u,v]}if(!q)continue;
   mood(b);zs=[z];DR=[];for(const e of E.B.slice())dugCrush(E,e,1);if(Math.random()<.5)for(let j=0;j<3;j++){const c=dugFree1(E,q[0]+(Math.random()-.5)*300,q[1]+(Math.random()-.5)*300);if(c&&Math.hypot(c[0]-q[0],c[1]-q[1])>60&&Math.hypot(c[0]-g[0],c[1]-g[1])>230)dugRest(E,c[0],c[1],1+j)}
   Object.assign(m,{x:g[0],y:g[1],h:Math.random()*6.283-3.14,wy:0});m.yaw=m.h;p.x=q[0];p.y=q[1]-16;p.dn=0;p.dead=0;p.hp=p.mx=99;p.inv=0;p.dgx=null;p.dgv=[0,0];p.ar=0;E.ph='fight';E.cr=99;E.hug=0;z.hp=z.mh;B[0].m=null;for(let j=0;j<25;j++){z.gp=99;E.cr=99;tick(1);CLK+=.016}if(p.hp<99)p.hp=99;
   if(k=='sweep'&&!dugSwBest(E,p))continue;n++;const h0=p.hp;dugDo(E,z,k);let c=0;while(c++<1100&&(z.A&&z.A.k==k||(E.K||[]).length||(E.F||[]).length)){z.gp=99;E.cr=99;E.hug=Math.min(E.hug,1);tick(1);CLK+=.016;if(p.dn||p.dead||mode!='play')break}
   if(p.hp<h0)hit++;if(mode!='play')break}
  row.push((hit+'/'+n).padStart(6))}R.push(row.join(' '))}console.log('RES try '+CH[${+ci}].n+' speed '+(B[0].v||0).toFixed(0)+'  mood    1      2      3\\n'+R.join('\\n')+(LOG?'\\n'+LOGS.join('\\n'):'')+(DUGERR.length?'\\nERRORS '+DUGERR.map(e=>e.slice(0,300)).join(' | '):''));throw 0}
const tb=[0,0,0,0],tries=[],ST=[0,0,0,0];let out='time up',tf=0,la=null,dry=0,sw=0,opn=0,far=0;
while(tf<${+maxS}){const E=E0();if(!E){out=CWIN?'WON':'gone';break}if(/end|won/.test(E.ph)){out='WON';break}if(mode=='lifeo'){lifeCont();for(const b of B)b.m=null;continue}if(mode!='play'){out=CWIN?'WON':'LOST';break}
 if(MD0&&E.md>MD0){out='MOOD OVER';break}
 if(E.ph=='fight'){tf+=.016;tb[E.md]+=.016;const A=E.z.A;if(A!==la){if(A){(AT[A.k]=AT[A.k]||[0,0])[0]++}la=A}if(E.z.stn>0&&!sw)ST[E.md]++;sw=E.z.stn>0;if(E.z.stn>0||E.z.wk)opn+=.016;for(const p of PL)if(!amSt(p,p.cur)&&(p.am[AMT[p.cur]]||0)<1)dry+=.016/PL.length}
 if((E.lives||0)>tries.length){tries.push('mood '+E.md+' at '+tf.toFixed(0)+' s')}CLK+=.016;const H0=PL.map(p=>{p._hd=0;return p.hp});tick(1);/* (whatever else took a heart: the crew's teeth) */PL.forEach((p,i)=>{const d=H0[i]-p.hp-(p._hd||0);if(d>.01&&E0()&&E0().ph=='fight'){KB.crew=(KB.crew||0)+d;(AT.crew||(AT.crew=[0,0]))[1]++}})}
const E=E0()||{};console.log('RES '+[STY,CH[${+ci}].n,NP+'p',WP[GUN].n,'seed ${+seed}',out,'lives lost '+((E.lives||0)+(out=='LOST'?1:0)),'fight '+tf.toFixed(0)+' s ('+tb.slice(1).map(t=>t.toFixed(0)).join('/')+')','hurt by '+Object.entries(KB).sort((a,b)=>b[1]-a[1]).map(q=>q[0]+' '+q[1].toFixed(0)).join(', '),'used/hits '+Object.entries(AT).map(q=>q[0]+' '+q[1].join('/')).join(', '),'stalled '+ST.slice(1).join('/')+', open '+opn.toFixed(0)+' s, damage by '+Object.entries(E.by||{}).map(q=>q[0]+' '+q[1].toFixed(0)).join(' '),'no ammo '+dry.toFixed(0)+' s','speed '+(B[0].v||0).toFixed(0),tries.join('; ')].join(' | ')+(LOG?'\\n'+LOGS.join('\\n'):''));
if(DUGERR.length)console.log('RES errors '+DUGERR.map(e=>e.slice(0,300)).join(' || '));if(ERRS.length)console.log('RES game errors '+ERRS.slice(0,3).join(' || '));
`;
const L = console.log; console.log = (...a) => { const t = a.join(' '); if (t.startsWith('RES')) L(t); }; console.warn = (...a) => { const t = a.join(' '); if (/doug|stage/.test(t)) L('WARN ' + t.slice(0, 500)); };
try { H.runSuite(T, { width: 1600, height: 900, html: process.env.BOTHTML || require('path').join(H.ROOT, 'index.html') }); } catch (e) { if (e !== 0) L('CRASH ' + e.stack.split('\n').slice(0, 6).join('\n')); }
process.exit(0);
