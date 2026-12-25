// A simulated player for Dr. Quill (bosses/quill*.js, the last boss of Day Zero): stands in the laboratory with real lives and real ammunition, fights her to the end and says how it went, for measuring how hard she is after numbers were changed.
// Not a person: a script that sees every mark after its reaction time, overlooks one now and then, and takes the direction in which the least hits it. Compare builds with it, don't take its word for how the fight feels.
//   node tools/bots/quill.js [STYLE] [SURVIVOR] [GUN] [SEED] [MAX SECONDS] [PLAYERS]
//   STYLE: good (0.3 s to see a mark, overlooks 1 in 16, stands so that she runs into a cold tank), slow (0.6 s, overlooks 1 in 4, does not know what the tanks are for until she says so at the end), run (never shoots: can everything be escaped?), still (stands and shoots)
//   or try: every attack by itself, 40 times from random places in every bar it belongs to, the player sees each mark after 0.35 s and never overlooks one: whether it can be escaped at all (hits of 40)
//   SURVIVOR: its number in CH (0 Dave, 4 Tim, the slowest); GUN: its number in WP (0 the pistol, 3 the rifle, 6, 7 …)
//   BOTHTML=other.html measures another build; BOTLOG=1 a line for every hit; BOTSET='{"hp":2000}' other numbers (QLLE); BOTDIF=0|1|2 the difficulty; BOTBAR=3 begins with that bar and ends with it; BOTN, BOTONLY='ring roll' for try
const H = require('../lib/headless'), path = require('path'); const [, , style = 'good', ci = '0', gun = '6', seed = '1', maxS = '1200', np = '1'] = process.argv, V = process.env;
let s = +seed * 7919 + 17; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const T = `
boot();S.lm='off';S.ac.un=[0,1,2,3,4,5,6,7];S.ac.tut=1;S.ac.cp=CORD.length;S.ac.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>v|1<<m,0));
Object.assign(QLLE,${V.BOTSET || '{}'});S.dlc=${V.BOTDIF || 1};
const NP=${+np},GUN=${+gun},STY='${style}',SLOW=STY=='slow',TRY=STY=='try',MISS=SLOW?.25:STY=='run'||TRY?0:.0625,BAR0=${+(V.BOTBAR || 0)},LOG=${V.BOTLOG ? 1 : 0};
mapId=28;S.mp=28;setGM('c');mapOK=()=>true;sel=${+ci};drawW=draw=function(){};if(NP>1){const G=n=>({name:'P'+n,xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:CORD.length});S.prof=[G(2),G(3),G(4)];LBY={s:[{inp:'km',ac:S.ac,ci:sel,v:0,rdy:1},...S.prof.slice(0,NP-1).map((a,i)=>({inp:i,ac:a,ci:i+1,v:1,rdy:1}))]};startMP()}else start();
MSE.on=0;banner=0;tick(3);const inp0=inp;void inp0;
// into the room (first time, and after every lost life)
const enter=()=>{let g=0;PL.forEach((p,i)=>{p.x=2650+i*18;p.y=3560+(i%2)*24});while(g++<900&&(!QLL||QLL.ph=='wait'))tick(1);if(QLL&&QLL.ph=='come'){for(let i=0;i<70;i++)tick(1);qllDev();while(QLL&&QLL.ph!='fight'&&g++<2000)tick(1)}};
raidDevTo('ante');for(let i=0;i<40;i++){for(const p of PL)p.inv=1;tick(1)}enter();
for(const p of PL){p.own=[...new Set([p.cur,GUN])];p.cur=GUN;p.am=p.am||{};for(const k in AMI)p.am[k]=AMI[k].max;p.mag=p.mag||{};p.hp=p.mx;p.inv=0}
for(let b=1;b<BAR0;b++){QLL.z.iv=0;qllDev();tick(2);qllDev();tick(2)}
const B=PL.map(()=>({r:TRY?.35:(SLOW?.55:.26)+.12*Math.random(),t:0}));let CLK=0;
// ---------- what is dangerous where and when: [id, kind, f(x, y, seconds from now): 0 … 1] ----------
const oid=new WeakMap();let on=0;const id=o=>{if(!oid.has(o))oid.set(o,++on);return oid.get(o)},ang=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))),gr=(d,R)=>d<R-9?1:d<R?.3:0;
const haz=p=>{const E=QLL,z=E.z,A=z.A,C=QLLE,L=[],f=qllFeet(p);if(E.ph!='fight')return L;const add=(k,n,F)=>L.push([k,n,F]);
 // needles coming: from x, y at T seconds from now along a, v fast, l far
 const ray=(x,y,a,v,l,T,R)=>{const c=Math.cos(a),q=Math.sin(a);return(X_,Y_,t)=>{const dx=X_-x,dy=Y_-y,u=dx*c+dy*q;if(u<-R||u>l+R)return 0;const e=Math.abs(-dx*q+dy*c);if(e>R)return 0;return Math.abs(t-T-u/v)<R/v+.05?(e<R-7?1:.4):0}};
 if(A&&!(z.frz>0)){const k=A.k+id(A)+'.'+A.n;
  if(A.k=='syr'&&A.s==1)for(let i=-1;i<=1;i++)add(k,'syr',ray(z.gx,z.gy,A.a+(i+A.of)*C.syA*Math.PI/180,C.syV,1200,A.w-A.t,C.syR+15));
  if(A.k=='fan'&&(A.s==1||A.s==2&&A.n<C.fn2)){const n=C.fnN+(A.n%2?1:0),m=(C.fnN-1)/2+(A.n%2?.5:0),T=A.s==1?A.w-A.t:A.nx-A.t;for(let i=0;i<n;i++)add(k,'fan',ray(z.gx,z.gy,A.a+(i-m)*C.fnA*Math.PI/180,C.fnV,560,T,C.ndR+15))}
  if(A.k=='ring'&&(A.s==1||A.s==2&&A.n<QLLB_('rg',E.bar))){const T=A.s==1?A.w-A.t:A.nx-A.t,w=C.rgB*Math.PI/360,G=A.g.slice();add(k,'ring',(x,y,t)=>{const dx=x-z.gx,dy=y-z.gy,d=Math.hypot(dx,dy);if(d>C.rgL+14)return 0;if(Math.abs(t-T-Math.max(0,d-30)/C.rgV)>.14)return 0;const a=Math.atan2(dy,dx),e=Math.min(...G.map(g=>ang(a,g)))-w+(C.ndR+10)/Math.max(d,40);return e>0?1:e>-.06?.35:0})}
  if((A.k=='lunge'||A.k=='crawl')&&(A.s==1||A.s==2)&&A.R){const cr=A.k=='crawl',v=cr?C.crV:C.luV,R=(cr?C.crR+6:C.luR+8)+12,l=A.s==1?A.L:Math.max(0,A.L-A.go),T=A.s==1?A.w-A.t+(cr?.2:0):0,F=ray(z.gx,z.gy,A.a,v,l+20,T,R);add(k,A.k,(x,y,t)=>F(x,y,t)||(A.s==1&&t<T&&Math.hypot(x-z.gx,y-z.gy)<R?.5:0))}
  if(A.k=='roll'&&(A.s==1||A.s==2)&&A.R){const P_=A.s==1?A.R.P:[[z.gx,z.gy],...A.R.P.slice(A.i+1)],T=A.s==1?A.w-A.t:0,S_=[];let l=0;for(let i=1;i<P_.length;i++){const d=Math.hypot(P_[i][0]-P_[i-1][0],P_[i][1]-P_[i-1][1]);S_.push([P_[i-1],P_[i],l,d]);l+=d}const R=C.roR+8+13;add(k,'roll',(x,y,t)=>{const m=(t-T)*C.roV;if(m<-20||m>l+30)return 0;for(const[a,b,s0,d]of S_)if(m>=s0-24&&m<=s0+d+24){const u=cl((m-s0)/Math.max(d,1),0,1),e=Math.hypot(a[0]+(b[0]-a[0])*u-x,(a[1]+(b[1]-a[1])*u-y)*1.15);if(e<R+16)return e<R?1:.35}return 0})}
  if(A.k=='slam'&&A.g&&(A.s==1||A.s==2&&!A.hd)){const T=A.s==1?A.w-A.t+.09:.09-A.t;add(k,'slam',(x,y,t)=>Math.abs(t-T)<.14&&gr(Math.hypot(x-A.g[0],(y-A.g[1])*1.15),C.slR+14)||A.s==1&&Math.hypot(x-A.g[0],y-A.g[1])<C.slR*.8?.4:0)}
  if(A.k=='sweep'&&(A.s==1||A.s==2)){const T=A.s==1?A.w-A.t:-A.t,W_=C.swA*Math.PI/180;add(k,'sweep',(x,y,t)=>{const dx=x-z.gx,dy=(y-z.gy)/.92,r=Math.hypot(dx,dy);if(r>C.swR+18)return 0;let u=Math.atan2(dy,dx)-A.a0;u=((u*A.d)%6.2832+6.2832)%6.2832;if(u>W_+.2&&u<6.1)return 0;const e=cl(u/W_,0,1),q=e<.5?Math.sqrt(e/2):1-Math.sqrt((1-e)/2),h=T+q*C.swT;return Math.abs(t-h)<.17?1:t<h&&r<C.swR?.12:0})}
  if(A.k=='throw'&&A.g&&(A.s==2||A.s==3)){const T=A.s==2?A.w-A.t+C.tkF:C.tkF-A.t;add(k,'throw',(x,y,t)=>Math.abs(t-T)<.16&&gr(Math.hypot(x-A.g[0],(y-A.g[1])*1.15),C.tkR+16)||(A.s==3||A.t/A.w>.72)&&Math.hypot(x-A.g[0],y-A.g[1])<C.tkR?.4:0)}}
 if(E.J&&(!E.J.on||E.J.z<C.nzT)){const J=E.J,T=J.on?-J.z:J.T-J.t;add('J'+id(J),'noz',(x,y,t)=>t>T-.06&&t<T+C.nzT+.04&&(qllNozAt(J.p,x,y)||qllNozAt(J.p,x+7,y)&&qllNozAt(J.p,x,y+7))?1:0)}
 for(const c of E.C)if(!(c.z>C.ltT)){const T=c.T-c.t,R=C.ltR+7;add('c'+id(c),'light',(x,y,t)=>{if(t<T-.05||t>T+C.ltV+C.ltT+.04)return 0;const d=svSegD(x,y-2,c.x0,c.y0,c.x1,c.y1);return d<R?1:d<R+9?.3:0})}
 for(const g of E.G)if(!g.on){const T=g.T-g.t;add('g'+Math.round((CLK-g.t)*4),'rain',(x,y,t)=>Math.abs(t-T)<.13?gr(Math.hypot(x-g.x,(y-g.y)*1.2),g.r+15):0)}
 // in the air already: what comes near
 {const M=new Map();for(const n of E.N){const dx=f[0]-n.x,dy=f[1]-n.y,u=dx*n.c+dy*n.s;if(u<-30||u>n.v*1.7+60||Math.abs(-dx*n.s+dy*n.c)>150)continue;const k='n'+Math.round((CLK-n.t)*6)+n.k;let q=M.get(k);if(!q)M.set(k,q=[]);q.push(ray(n.x,n.y,n.a,n.v,n.l,n.w,(n.k=='s'?C.syR:C.ndR)+15))}for(const[k,q]of M)add(k,'needle',(x,y,t)=>{for(const h of q){const v=h(x,y,t);if(v)return v}return 0})}
 // they hum: every one flies to where she stood
 if(E.hum){const H_=E.hum,T=H_.T-H_.t,q=[];for(const s of E.S)if(s.hm){const a=Math.atan2(H_.y-s.y,H_.x-s.x),dx=f[0]-s.x,dy=f[1]-s.y;if(Math.abs(-dx*Math.sin(a)+dy*Math.cos(a))<170)q.push(ray(s.x,s.y,a,C.hmV,Math.hypot(H_.x-s.x,H_.y-s.y),T,C.ndR+15))}add('h'+id(H_),'call',(x,y,t)=>{let v=0;for(const h of q)v=Math.max(v,h(x,y,t));return v})}
 // what stands in the floor, what grows from the walls, she herself
 {const S_=E.S.filter(s=>!s.wl&&s.k=='q'&&Math.hypot(s.x-f[0],s.y-f[1])<210);if(S_.length)add('st','stuck',(x,y,t)=>{for(const s of S_)if(Math.hypot(x-s.x,(y-s.y)*1.2)<C.stR+9)return .55;return 0})}
 if(E.th>20||E.thT>20){const t0=Math.max(E.th,Math.min(E.thT,E.th+26))+8;add('th','thicket',(x,y)=>x<QLA.x0+t0||x>QLA.x1-t0||y<QLA.y0+t0||y>QLA.y1-t0?.7:0)}
 if(z.f>1&&!z.ball)add('tc','touch',(x,y,t)=>t<.7&&Math.hypot(x-z.gx,(y-z.gy)*1.2)<(z.f==3?48:24)+16?.8:0);
 for(const d of zs)if(!d.qll&&!d.qlc&&d.hp>0&&!(d.ri>0)&&Math.hypot(d.x-p.x,d.y-p.y)<220)add('z'+id(d),'dead',(x,y,t)=>{const a=Math.atan2(p.y-d.y,p.x-d.x),v=70*Math.min(t,.8),X_=d.x+Math.cos(a)*v,Y_=d.y+Math.sin(a)*v;return Math.hypot(X_-x,Y_+14-y)<32?.6:0});return L};
const free=(x,y)=>x>QLA.x0+12&&x<QLA.x1-12&&y>QLA.y0+34&&y<QLA.y1-4&&!wlAt(x,y-16).some(w=>x>w[0]-7&&x<w[0]+w[2]+7&&y-16>w[1]-9&&y-16<w[1]+w[3]+7);
// where to stand so that she runs into a cold tank: before it, seen from her
const trap=(p,b)=>{const E=QLL,z=E.z;let q=null,bd=1e9;for(const k of E.K){if(k.st>1)continue;const a=Math.atan2(z.gy-k.y,z.gx-k.x);for(const r of[125,165])for(const o of[0,.3,-.3]){const x=k.x+Math.cos(a+o)*r,y=k.y+Math.sin(a+o)*r*.9;if(!free(x,y))continue;const d=Math.hypot(x-p.x,y-p.y-16)+Math.abs(o)*60+(Math.hypot(x-z.gx,y-z.gy)<130?400:0)+(b.tk===k?-120:0);if(d<bd){bd=d;q=[x,y,k]}}}if(q)b.tk=q[2];return q};
let FR=0;const spd=p=>{const q=B[PL.indexOf(p)];return q.v||112};
inp=function(p){const b=B[PL.indexOf(p)],E=QLL;let mx=0,my=0,fire=false;if(!E||!alive(p)||!E.z)return{mx,my,fire};const z=E.z,A=z.A,f=qllFeet(p);
 // the gun
 if(STY!='run'&&!TRY){let t=z,ok_=E.ph=='fight'&&!z.gone&&z.hp>0&&!(z.iv>.1)&&(!z.ball||SLOW);const n=zs.filter(q=>q.hp>0&&!q.qll&&!q.qlc&&!(q.ri>0)&&Math.hypot(q.x-p.x,q.y-p.y)<(ok_&&!(z.frz>0)?110:240)).sort((a,c)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(c.x-p.x,c.y-p.y))[0];if(n&&!(z.frz>0)){t=n;ok_=1}b.az=(b.az||0)+((Math.random()-.5)*.24-(b.az||0))*.12;p.a=Math.atan2(t.y-p.y,t.x-p.x)+b.az;fire=ok_&&Math.hypot(t.x-p.x,t.y-p.y)<560;if(!amSt(p,p.cur)&&(p.am[AMT[p.cur]]||0)<1&&!(p.mag&&p.mag[p.cur]>0)){const o=p.own.find(i=>amSt(p,i)||(p.am[AMT[i]]||0)>0);if(o!=null)p.cur=o}else if(p.cur!=GUN&&(amSt(p,GUN)||(p.am[AMT[GUN]]||0)>5))p.cur=GUN}
 if(STY=='still'||E.ph=='come'||E.ph=='end')return{mx,my,fire};
 if(b.lx!=null&&b.mv){const d=Math.hypot(p.x-b.lx,p.y-b.ly)/.016;if(d>30&&d<260)b.v=(b.v||112)*.95+d*.05}b.lx=p.x;b.ly=p.y;
 if((FR+PL.indexOf(p))%2&&b.ld)return{mx:b.ld[0]*50,my:b.ld[1]*50,fire};
 // what he has seen of it
 const H_=haz(p).filter(h=>{const k=h[0],w=/^(st|th|tc|z)/.test(k);let e=(b.m||(b.m=new Map())).get(k);if(!e)b.m.set(k,e={t:w?-9:CLK,no:!w&&Math.random()<MISS*(k[0]=='n'?.5:1)});return !e.no&&CLK-e.t>=b.r*(k[0]=='n'?.6:1)});if(b.m&&b.m.size>400)b.m.clear();
 const dr=DR.filter(d=>d.k=='hp'&&p.hp<p.mx||d.k=='am'&&STY!='run').map(d=>[d,Math.hypot(d.x-p.x,d.y-p.y)]).sort((a,c)=>a[1]-c[1])[0];
 // the good one leads her: before she runs he stands before a tank
 const lure=(STY=='good'||E.last)&&!(z.frz>0)&&(!A||/lunge|roll|crawl/.test(A.k)&&A.s<2)&&(E.last||!(p.hp<p.mx*.3))?trap(p,b):null,near=STY=='good'&&A&&A.k=='throw'&&A.s==2&&A.t/A.w<.7;
 const v=spd(p),dirs=[[0,0]];for(let i=0;i<16;i++)dirs.push([Math.cos(i/16*6.283),Math.sin(i/16*6.283)]);let best=null,bs=1e9;
 for(const d of dirs){let x=f[0],y=f[1],s=0,stop=0;for(let t=.06;t<=1.5;t+=.06){const nx=x+d[0]*v*.06,ny=y+d[1]*v*.06;if(!stop&&(d[0]||d[1])){if(free(nx,ny))x=nx,y=ny;else{if(free(nx,y))x=nx;else if(free(x,ny))y=ny;else stop=1;s+=.36}}for(const h of H_){const q=h[2](x,y,t);if(q)s+=q*(16-5*t)}}
  if(E.ph=='fight'){const e=Math.hypot(x-z.gx,y-z.gy),w=z.frz>0?z.f==3?120:100:near?120:z.open?160:230;s+=lure?Math.hypot(x-lure[0],y-lure[1])*.02:Math.abs(e-w)*.012;s+=Math.max(0,150-Math.min(x-QLA.x0-E.th,QLA.x1-E.th-x,y-QLA.y0-E.th-20,QLA.y1-E.th-y))*.02;if(dr&&dr[1]<460&&!(z.frz>0))s+=Math.hypot(x-dr[0].x,y-16-dr[0].y)*(p.hp<p.mx*.5&&dr[0].k=='hp'?.05:.012)}
  if(b.ld&&d[0]===b.ld[0]&&d[1]===b.ld[1])s-=.25;if(s<bs){bs=s;best=d}}b.ld=best;b.mv=!!(best[0]||best[1]);return{mx:best[0]*50,my:best[1]*50,fire}};
// ---------- what hit whom ----------
const KB={},AT={},LOGS=[],L_=t=>LOGS.push(t);const why=()=>{const st=(new Error().stack||'').split('\\n').slice(2,12).join(' '),A=QLL.z.A;return/qllNeedles/.test(st)?(QLL.N.some(n=>n.k=='s')?'syr':QLL.N.some(n=>n.k=='b')?'call':QLL.N.length?'needles':'stuck'):/qllHaz/.test(st)?(QLL.J&&QLL.J.on?'noz':QLL.C.some(c=>c.t>c.T)?'light':(QLL.G||[]).length?'rain':'thicket'):/qllSlam|qllHit|sweep/.test(st)&&A?A.k:/qllTankLands/.test(st)?'throw':/qllUpdZ/.test(st)?'touch':'dead'};
{const h0=hitP;hitP=function(q,dm,a){const h=q.hp,r=h0.apply(this,arguments),d=h-q.hp;if(d>0&&QLL&&QLL.ph=='fight'&&PL.includes(q)){const w=why();KB[w]=(KB[w]||0)+d;(AT[w]||(AT[w]=[0,0]))[1]++;if(LOG)L_('  '+CLK.toFixed(1)+' s, bar '+QLL.bar+': '+w+' -'+d.toFixed(1)+' ('+q.hp.toFixed(1)+' left) me '+qllFeet(q).map(v=>v.toFixed(0))+' her '+QLL.z.gx.toFixed(0)+','+QLL.z.gy.toFixed(0)+' '+(QLL.z.A?QLL.z.A.k+' '+QLL.z.A.s+' '+QLL.z.A.t.toFixed(2)+(QLL.z.A.n!=null?' n'+QLL.z.A.n:''):''))}return r}}
if(TRY){const z=QLL.z,p=P,R=[],MV={1:['syr','lunge','noz','light','pat'],2:['ring','fan','call','roll'],3:['slam','sweep','crawl','throw','rain','ring','call']},only='${V.BOTONLY || ''}'.split(' ').filter(Boolean);
 for(const b of[1,2,3])for(const k of MV[b]){if(only.length&&!only.includes(k))continue;let hit=0,n=0,dmg=0;for(let i=0;i<${+(V.BOTN || 40)};i++){let q=null,e=null;for(let j=0;j<300&&!q;j++){const x=2720+Math.random()*1000,y=3190+Math.random()*700;if(free(x,y)&&svOK(x,y-16))q=[x,y]}
   if(QLL.bar!=b||z.f!=b){QLL.bar=b;z.f=b;qllBar(z,b);z.hd=null}QLL.ph='fight';QLL.last=0;QLL.th=QLL.thT=b==3?[QLLE.th1,QLLE.th2,QLLE.th3][i%3]:0;z.hp=z.mh*(b==3?[.9,.5,.25][i%3]:i%2?.9:.4);zs=zs.filter(d=>d===z||d.qlc);QLL.N=[];QLL.S=[];QLL.C=[];QLL.G=[];QLL.J=null;QLL.F=[];QLL.hum=null;QLL.arm=null;if(QLL.hold)qllDropTank(QLL);for(const t of QLL.K)if(t.st)qllTankSet(t,0);for(const t of QLL.B)if(t.t&&t.t.gone&&i%2)qllPutBack(t.t,0);DR=[];
   {const B_=qllLim(z);for(let j=0;j<200&&!e;j++){const a=Math.random()*6.283,r=170+Math.random()*150,x=cl(q[0]+Math.cos(a)*r,B_[0],B_[2]),y=cl(q[1]+Math.sin(a)*r,B_[1],B_[3]);if(Math.hypot(x-q[0],y-q[1])>140&&!qllObs(z,z.f==1?12:z.f==2?24:56).some(o=>qllInBox(x,y,o)))e=[x,y]}}if(!e)continue;if(b==3){q[0]=cl(q[0],2740,3700);q[1]=cl(q[1],3230,3850)}
   p.x=q[0];p.y=q[1]-16;p.dn=0;p.dead=0;p.hp=p.mx=99;p.inv=0;p.qlx=null;z.gx=e[0];z.gy=e[1];z.A=null;z.frz=0;z.fr=0;z.ball=0;z.h=0;z.gp=99;z.iv=0;z.open=0;z.op=z.opT=0;qllAt_(z);B[0].m=null;if(k=='call'){for(let j=0;j<46;j++){const x=2700+Math.random()*1040,y=3170+Math.random()*760;if(Math.hypot(x-q[0],y-q[1])>50)qllStick(x,y,Math.random()*6.3,'q',1,0)}}if(k=='pat'){for(const c of QLL.P)if(c.st>1){const t=qllPiece(c.id);if(t)wrkSwap(t,0);c.st=0;qllPatient(c,[2,4,3][i%3])}QLL.paC=0}
   for(let j=0;j<30;j++){tick(1);CLK+=.016;FR++;z.gp=99}p.hp=99;n++;const h0=p.hp;qllDo(z,k,p);let g=0;while(g++<1500&&(z.A&&z.A.k==k||QLL.C.length||QLL.J||QLL.G.length||QLL.N.length)){z.gp=99;tick(1);CLK+=.016;FR++;if(p.dn||p.dead||mode!='play')break}if(p.hp<h0){hit++;dmg+=h0-p.hp}if(mode!='play')break}
  R.push(('bar '+b+' '+k).padEnd(12)+(hit+'/'+n).padStart(6)+'  lost '+dmg.toFixed(0))}console.log('RES try '+CH[${+ci}].n+' speed '+(B[0].v||0).toFixed(0)+'\\n'+R.join('\\n')+(LOG?'\\n'+LOGS.join('\\n'):''));throw 0}
const L0=LIVES,tb=[0,0,0,0],tries=[];let out='time up',tf=0,la=null,dry=0,cold=0;
while(tf<${+maxS}){if(!QLL){out='gone';break}if(/end|over/.test(QLL.ph)){out='WON';break}if(mode=='lifeo'){tries.push('bar '+QLL.bar+' at '+tf.toFixed(0)+' s');lifeCont();tick(2);for(const b of B)b.m=null;enter();continue}if(mode!='play'){out='LOST';break}if(QLL.ph=='wait'){enter();continue}
 if(BAR0&&QLL.bar>BAR0){out='BAR DOWN';break}
 if(QLL.ph=='fight'){tf+=.016;tb[QLL.bar]+=.016;if(QLL.z.frz>0)cold+=.016;const A=QLL.z.A;if(A!==la){if(A)(AT[A.k]=AT[A.k]||[0,0])[0]++;la=A}for(const p of PL)if(!amSt(p,p.cur)&&(p.am[AMT[p.cur]]||0)<1)dry+=.016/PL.length}CLK+=.016;FR++;tick(1)}
console.log('RES '+[STY,CH[${+ci}].n,NP+'p',WP[GUN].n,'seed ${+seed}',out,'lives lost '+(tries.length+(out=='LOST'?1:0))+' of '+L0,'fight '+tf.toFixed(0)+' s ('+tb.slice(1).map(t=>t.toFixed(0)).join('/')+')','frozen '+(QLL&&QLL.frozen||0)+' times, '+cold.toFixed(0)+' s','hurt by '+Object.entries(KB).sort((a,b)=>b[1]-a[1]).map(q=>q[0]+' '+q[1].toFixed(0)).join(', '),'used/hits '+Object.entries(AT).map(q=>q[0]+' '+q[1].join('/')).join(', '),'no ammo '+dry.toFixed(0)+' s','speed '+(B[0].v||0).toFixed(0),tries.join('; ')].join(' | ')+(LOG?'\\n'+LOGS.join('\\n'):''));
if(ERRS.length)console.log('RES errors '+ERRS.slice(0,3).join(' || '));
`;
const L = console.log; console.log = (...a) => { const t = a.join(' '); if (t.startsWith('RES')) L(t); }; console.warn = (...a) => { const t = a.join(' '); if (/quill|wreck/.test(t)) L('WARN ' + t.slice(0, 500)); }; { let n = 0; console.error = (...a) => { if (n++ < 3) L('ERROR ' + a.map(e => e && e.stack || e).join(' ').slice(0, 700)); }; }
try { H.runSuite(T, { width: 1600, height: 900, html: V.BOTHTML || path.join(H.ROOT, 'index.html') }); } catch (e) { if (e !== 0) L('CRASH ' + e.stack.split('\n').slice(0, 6).join('\n')); }
process.exit(0);
