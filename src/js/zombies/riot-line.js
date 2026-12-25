//# zombies/riot-line.js — the Riot Line (type 52): guards with helmets, batons and long clear shields, side by side and in step; a sergeant with a whistle behind them holds them together (Dec 25, 2026)
// A line is one thing that walks: RIOL = [{M: its guards in their order from left to right, sg: the sergeant or null, x, y, a (its middle, the way it looks), st: 'wait' | 'march' | 'push' | 'bat', …}].
// It turns slowly (one gets round it), folds into ranks where it is too narrow and opens out again, and comes apart into single, faster guards once the sergeant is down.
// z.ri_ = {L: its line or null, sh, shm (what the shield still takes, and took at the start), sg: 1 the sergeant, st, t, …}
// Shields: whatever comes from the front rings off and wears the shield down (three stages of cracks, then it bursts); an explosion hardly hurts, it pushes them. From behind and the sides they are ordinary.
hrrRow('rio','Riot Guard','#39424f','rgrunt',{});
let RIOL=[];
const RIOSAY=[['HOLD THE LINE!'],['MOVE ALONG!','NOTHING TO SEE!'],['STAY BEHIND','THE YELLOW LINE!'],['ORDERLY!','ORDERLY!']];
HRRM.rio={
 init(z){const N=HRRN.rio,k=z.hp/ZT[z.t].hp;z.ri_={L:null,sh:N.sh*k,shm:N.sh*k,sg:0,st:'go',t:0,cd:rnd(.3,1),cr:0}},
 upd(z,T,dt){const A=z.ri_;A.t+=dt;A.cd-=dt;if(A.rk>0)A.rk-=dt;if(A.off>0){A.off-=dt;hrrStep(z,T,0,0,dt,null,null,{free:1});return}if(A.L)rioKeep(z,T,A,dt);else rioSolo(z,T,A,dt)},
 hurt(z,d,kx,ky){const A=z.ri_,N=HRRN.rio;if(typeof ARSTHRU!='undefined'&&ARSTHRU){if(A.sh>0&&!A.sg)rioCrack(z,A.sh+1,z.x+Math.cos(z.ha)*13,z.y+Math.sin(z.ha)*13);return d}   // the rail cannon goes through it, and it is gone
  if(!(A.sh>0)||A.sg)return MBDK=='boom'&&!A.sg?d*.6:d;
  if(MBDK=='boom'){rioCrack(z,d*N.bx,z.x-kx*.2,z.y-ky*.2);return d*N.bz}
  // an arc goes through it; from the side and from behind there is no shield
  const G=hrrGun(),f=G=='arc'?null:hrrFrom(z,kx,ky);if(f==null||Math.abs(hrrA(f-z.ha))>N.arc*Math.PI/360)return d;if(G=='cold')return false;
  rioCrack(z,G=='mace'?A.sh+1:d*(z.ich>.25?N.cold:1),z.x+Math.cos(z.ha)*13,z.y+Math.sin(z.ha)*13);return false},
 hit(z,d,kx,ky){const L=z.ri_.L;if(L&&L.st=='wait')L.st='march',L.t=0},
 die(z){const A=z.ri_,L=A.L;if(A.sh>0&&!A.sg&&!z.icn&&typeof HRRB!='undefined'){HRRB.push({k:'rsh',an:'s'+A.cr,x:z.x+Math.cos(z.ha)*16,y:z.y+14+Math.sin(z.ha)*10,a:rnd(.7,2.4)*(Math.random()<.5?-1:1),t:0,vx:Math.cos(z.ha)*40,vy:Math.sin(z.ha)*40});sfx('rring',z.x,z.y,1)}if(L){if(A.sg&&L.sg===z)rioFall(L);else{L.M=L.M.filter(w=>w!==z);if(L.all)L.all=L.all.filter(w=>w!==z)}}}
};
function rioCrack(z,d,x,y){const A=z.ri_;A.sh-=d;A.rk=.12;const c=A.sh<=0?3:A.sh<A.shm*.33?2:A.sh<A.shm*.68?1:0;
 for(let i=0;i<3;i++)pt.push({x,y:y-14+rnd(-10,8),vx:rnd(-90,90),vy:rnd(-110,20),l:.22,c:Math.random()<.5?'#fff4c0':'#bfe6ff'});
 if(c>A.cr){A.cr=c;sfx(c==3?'rburst':'rcrack',z.x,z.y,1)}else sfx('rring',z.x,z.y,.55,.04);
 if(A.sh<=0){A.sh=0;A.off=.55;for(let i=0;i<16;i++)pt.push({x:z.x+Math.cos(z.ha)*12,y:z.y+Math.sin(z.ha)*8-12,vx:rnd(-150,150),vy:rnd(-150,40),l:rnd(.3,.6),c:i%3?'#cfeaff':'#ffffff'});FT.push({x:z.x,y:z.y-44,t:'SHIELD DOWN',c:'#9af0ff',l:.8})}}
// ---------- the line ----------
function rioLine(L){L.t=L.t||0;L.st=L.st||'wait';L.cd=L.cd??1;L.ph=0;L.per=0;L.wh=rnd(.5,2);for(const z of L.M)z.ri_.L=L;if(L.sg)L.sg.ri_.L=L;RIOL.push(L);return L}
// without the sergeant (or with only one of them left) everybody is on his own
function rioFall(L){RIOL=RIOL.filter(q=>q!==L);for(const z of(L.all||L.M).concat(L.sg?[L.sg]:[])){z.ri_.L=null;z.ri_.cd=rnd(.4,1.2);if(z.hp>0){z.ri_.off=rnd(.3,.8);hrrMk(z,'?!','#ffd84a',.9)}}}
// how much room there is to the left and to the right of (x, y), across a (up to m px)
function rioRoom(x,y,a,m){const f=s=>{const dx=Math.cos(a+s*Math.PI/2),dy=Math.sin(a+s*Math.PI/2);let d=0;for(;d<m;d+=8){const X_=x+dx*(d+8),Y_=y+dy*(d+8);if(X_<8||Y_<8||X_>WW-8||Y_>WH-8||wlAt(X_,Y_).some(w=>w[4]!=2&&X_>w[0]-4&&X_<w[0]+w[2]+4&&Y_>w[1]-4&&Y_<w[1]+w[3]+4))break}return d};return[f(-1),f(1)]}
function rioTick(dt){for(const L of RIOL.slice()){const N=HRRN.rio;{const all=(L.all||(L.all=L.M.slice())).filter(z=>z.hp>0&&(zs.includes(z)||nq.includes(z))&&z.ri_.L===L),M=all.filter(z=>!(z.ice>0));L.all=all;if(M.length!=L.M.length||M.some(z=>!L.M.includes(z))){L.M=M;L.per=0}if(!M.length&&all.length)continue}if(L.sg&&!(L.sg.hp>0&&(zs.includes(L.sg)||nq.includes(L.sg))))L.sg=null;
  if(!L.M.length||L.had&&!L.sg||L.M.length<2&&!L.sg){rioFall(L);continue}if(L.sg)L.had=1;if(L.M.some(z=>z.ri>0))continue;
  L.t+=dt;L.cd-=dt;const q=hrrNear(L.x,L.y);if(!q){continue}const d=Math.hypot(q.x-L.x,q.y-L.y),sees=d<760&&(los(L,q)||L.M.some(z=>los(z,q)));L.un=sees?0:(L.un||0)+dt;
  if(L.st=='wait'){if(sees&&d<620){L.st='march';L.t=0;sfx('rwhistle',L.x,L.y,1);L.say={L:RIOSAY[0],l:1.8,m:1.8}}}
  const F=MPn?q.fd:fd,want=sees?Math.atan2(q.y-L.y,q.x-L.x):hrrAs(q,F,()=>dirTo(L));
  if(L.st!='push'&&L.st!='bat')L.a=hrrTurn(L.a,L.st=='wait'?L.a:want,N.turn*Math.PI/180*dt*(L.un>1.5?2:1));
  if(L.st=='march'){const go=L.go=sees&&d<70?want:hrrAs(q,F,()=>dirTo(L)),off=Math.abs(hrrA(go-L.a)),lag=Math.max(0,...L.M.map(z=>Math.hypot(z.x-(z.ri_.sx??z.x),z.y-(z.ri_.sy??z.y))));let v=hrrV(L.M[0],N.line)*(L.un>2?1.45:1)*(off>1.2?0:off>.7?.4:1)*(lag>46?.25:1);
   if(sees&&d<N.pr*.8&&off<.5)v=0;L.x+=Math.cos(go)*v*dt;L.y+=Math.sin(go)*v*dt;push(L,13);L.ph+=v*dt;L.v=v;
   L.wh-=dt;if(L.sg&&L.wh<=0){L.wh0=L.wh=rnd(2.4,3.4);sfx('rwhistle',L.sg.x,L.sg.y,.55)}if(L.v>10){L.sp=(L.sp||0)-dt*v;if(L.sp<=0){L.sp=21;sfx('rstep',L.x,L.y,.8,.05)}}
   // somebody before the shields: they draw back, then push
   if(L.cd<=0&&rioFront(L,q,N.pr)){L.st='push';L.t=0;L.hit=0;sfx('rdraw',L.x,L.y,1);if(!L.say)L.say={L:RIOSAY[1+Math.random()*(RIOSAY.length-1)|0],l:1.3,m:1.3}}}
  else if(L.st=='push'){if(!L.hit&&L.t>=N.pw){L.hit=1;sfx('rslam',L.x,L.y,1);shk=Math.max(shk,.2);for(const p of PL)if(alive(p)&&rioFront(L,p,N.pl))hrrHit(rioOne(L),p,N.pd,L.a,N.pk);for(const w of zs)if(w.hp>0&&!(w.ri_&&w.ri_.L===L)&&!ZT[w.t].boss&&rioFront(L,w,N.pl)){w.kx+=Math.cos(L.a)*320;w.ky+=Math.sin(L.a)*320}}
   if(L.t>=N.pw+.28){L.st='bat';L.t=0;L.hit=0}}
  else if(L.st=='bat'){if(!L.hit&&L.t>=N.bw){L.hit=1;sfx('rbat',L.x,L.y,1);for(const p of PL)if(alive(p)&&rioFront(L,p,N.bl))hrrHit(rioOne(L),p,N.bd,L.a,40)}if(L.t>=N.bw+.4){L.st='march';L.t=0;L.cd=N.cd}}
  if(L.say&&(L.say.l-=dt)<=0)L.say=null;
  // places: as many side by side as there is room for, the others behind them
  {const g=N.gap,n=L.M.length,m=n*g/2+20,A0=L.go??L.a,al=Math.abs(hrrA(A0-L.a))<.8;let[l,r]=rioRoom(L.x,L.y,L.a,m);if(L.st=='march'&&al)for(const f of[34,68]){const x=L.x+Math.cos(A0)*f,y=L.y+Math.sin(A0)*f;if(zsWall(x,y,3))break;const q=rioRoom(x,y,L.a,m),o=-(x-L.x)*Math.sin(L.a)+(y-L.y)*Math.cos(L.a);l=Math.min(l,q[0]-o);r=Math.min(r,q[1]+o)}l=Math.max(0,l);r=Math.max(0,r);
   const per=Math.max(1,Math.min(n,Math.floor((Math.min(l,n*g/2)+Math.min(r,n*g/2)+6)/g)));if(per!==L.per){L.pt=(L.pt||0)+dt;if(!L.per||L.pt>(per<L.per?.08:.45)){L.per=per;L.pt=0;rioSort(L)}}else L.pt=0;
   const P_=L.per,w=P_*g/2,of=l<w&&r>w?Math.min(w-l,r-w):r<w&&l>w?-Math.min(w-r,l-w):0,fx=Math.cos(L.a),fy=Math.sin(L.a),dr=L.st=='push'?(L.t<N.pw?-9*Math.min(1,L.t/N.pw*2):16):0;
   L.M.forEach((z,i)=>{const k=i/P_|0,cnt=Math.min(P_,n-k*P_),o=((i%P_)-(cnt-1)/2)*g+of,b=k*27-dr;z.ri_.sx=L.x-fy*o-fx*b;z.ri_.sy=L.y+fx*o-fy*b;z.ri_.rk_=k});
   if(L.sg){const b=(Math.ceil(n/P_)-1)*27+40;L.sg.ri_.sx=L.x-fx*b-fy*of;L.sg.ri_.sy=L.y-fy*b+fx*of}}}}
const rioOne=L=>L.M[0]||L.sg||{x:L.x,y:L.y,t:hrrT.rio};
// guards keep the order they stand in across the line
function rioSort(L){const c=-Math.sin(L.a),s=Math.cos(L.a);L.M.sort((a,b)=>(a.x*c+a.y*s)-(b.x*c+b.y*s))}
// is somebody before the shields of the front rank, not further than r
function rioFront(L,p,r){const dx=p.x-L.x,dy=p.y-L.y,f=dx*Math.cos(L.a)+dy*Math.sin(L.a),s=-dx*Math.sin(L.a)+dy*Math.cos(L.a);return f>-6&&f<r&&Math.abs(s)<Math.min(L.per||1,L.M.length)*HRRN.rio.gap/2+14&&los(L,p)}
// in the line: to his place, looking the way the line looks
function rioKeep(z,T,A,dt){const L=A.L,N=HRRN.rio;if(A.sx==null){hrrStep(z,T,0,0,dt,null,null,{free:1});return}const dx=A.sx-z.x,dy=A.sy-z.y,d=Math.hypot(dx,dy),v=Math.min(hrrV(z,N.line)*2.1,d*7);
 let a=Math.atan2(dy,dx);if(d>90&&!los(z,{x:A.sx,y:A.sy}))a=hrrAs({x:A.sx,y:A.sy},null,()=>dirTo(z));hrrStep(z,T,a,d>2.5?v:0,dt,{x:A.sx,y:A.sy},null,d<80?{free:1}:null);z.ha=hrrTurn(z.ha,L.a,dt*6)}
// on his own: straight at the nearest, still behind his shield while he has one
function rioSolo(z,T,A,dt){const N=HRRN.rio,q=P,d=Math.hypot(q.x-z.x,q.y-z.y),aim=Math.atan2(q.y-z.y,q.x-z.x),sh=A.sh>0&&!A.sg;
 if(A.st=='push'||A.st=='bat'){hrrStep(z,T,z.ha,0,dt,null,null,{free:1});const w=A.st=='push'?N.pw:N.bw,r=A.st=='push'?N.pl:N.bl;if(!A.hit&&A.t>=w){A.hit=1;sfx(A.st=='push'?'rslam':'rbat',z.x,z.y,.8);for(const p of PL)if(alive(p)&&Math.hypot(p.x-z.x,p.y-z.y)<r&&Math.abs(hrrA(Math.atan2(p.y-z.y,p.x-z.x)-z.ha))<1&&los(z,p))hrrHit(z,p,A.st=='push'?N.pd:N.bd,z.ha,A.st=='push'?N.pk:40)}
  if(A.t>=w+.3){if(A.st=='push'){A.st='bat';A.t=0;A.hit=0}else{A.st='go';A.cd=N.cd*.8}}return}
 z.ha=hrrTurn(z.ha,aim,dt*(sh?2.3:5));if(!alive(q)){hrrStep(z,T,0,0,dt,null,null,{free:1});return}
 if(d<(sh?N.pr:N.bl-6)&&A.cd<=0&&Math.abs(hrrA(aim-z.ha))<.6&&los(z,q)){A.st=sh?'push':'bat';A.t=0;A.hit=0;sfx('rdraw',z.x,z.y,.8);return}
 const a=zSpreadA(z,T,dirTo(z),dt);hrrStep(z,T,a,d<30?0:hrrV(z,N.solo)*(sh?1:N.bare),dt)}
{const u0=upd;upd=function(dt){if(RIOL.length)try{rioTick(dt||0)}catch(e){hrrSay('line',e)}return u0.apply(this,arguments)}}
{const s0=start;start=function(){RIOL=[];NSHR=[];return s0.apply(this,arguments)}}
// ---------- n of them in one line, looking along a, and a sergeant behind them ----------
HRRSP[52]=(x,y,n,o)=>{const O=o||{},a=O.a??Math.PI/2,m=Math.max(1,Math.min(9,n||3)),N=HRRN.rio,M=[];for(let i=0;i<m;i++){const s=(i-(m-1)/2)*N.gap,z=mk(hrrT.rio,x-Math.sin(a)*s,y+Math.cos(a)*s);push(z,ZT[z.t].r);z.ha=a;M.push(z)}
 let sg=null;if(m>1&&O.sg!==0){sg=mk(hrrT.rio,x-Math.cos(a)*42,y-Math.sin(a)*42);push(sg,ZT[sg.t].r);sg.ha=a;sg.ri_.sg=1;sg.ri_.sh=0;sg.hp*=N.sgh;sg.m0=sg.mh=sg.hp}
 if(m>1)rioLine({M,sg,x,y,a,st:O.wait===0?'march':'wait'});return sg?M.concat([sg]):M};
// ---------- sounds ----------
Object.assign(SF,{
 rgrunt:(t,d)=>{vox('sawtooth',108,82,t,.26,.2,d,520,10,14,.03);return .3},
 // clear plastic, hit: a dull knock with a hard edge
 rring:(t,d)=>{osc('triangle',rnd(880,1040),rnd(700,800),t,.09,.16,d,.002);osc('sine',rnd(270,320),200,t,.08,.2,d,.002);noise(t,.03,.18,d,'highpass',3200);return .12},
 rcrack:(t,d)=>{noise(t,.05,.4,d,'highpass',2600);noise(t+.05,.09,.22,d,'bandpass',3400,1800,3);osc('triangle',1300,500,t,.12,.18,d,.002);return .2},
 rburst:(t,d)=>{noise(t,.3,.5,d,'highpass',2000,4200);for(let i=0;i<8;i++)osc('sine',rnd(1800,4200),rnd(1500,3600),t+.03+i*.035,.09,.08,d,.002);osc('sine',180,70,t,.18,.3,d);return .5},
 rstep:(t,d)=>{for(let i=0;i<4;i++)noise(t+i*.012,.05,.13,d,'lowpass',620,240);osc('sine',74,46,t,.09,.3,d);noise(t+.02,.03,.08,d,'highpass',2800);return .12},
 rwhistle:(t,d)=>{for(const u of[0,.2]){vox('square',2350,2380,t+u,.15,.06,d,5200,42,160,.01);noise(t+u,.15,.05,d,'bandpass',3000,0,4,.01)}return .4},
 rdraw:(t,d)=>{noise(t,.4,.24,d,'bandpass',300,900,2,.25);for(let i=0;i<3;i++)osc('triangle',rnd(240,300),220,t+.02+i*.05,.06,.12,d);return .45},
 rslam:(t,d)=>{noise(t,.18,.5,d,'lowpass',1300,200);osc('sine',130,46,t,.22,.5,d);for(let i=0;i<3;i++)osc('triangle',rnd(700,950),500,t+i*.01,.12,.14,d,.002);return .28},
 rbat:(t,d)=>{for(let i=0;i<3;i++){noise(t+i*.035,.12,.3,d,'bandpass',500,2200,2,.03);osc('sine',150,60,t+.05+i*.035,.09,.26,d)}return .3}});
