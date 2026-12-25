//# raid/raid-escape.js — the way out against the clock (Dec 25, 2026)
// X of the plan (docs/map-format.md, "Raids"): way = the line one runs along, points from the start to the last door. The clock follows the slowest survivor at the table: way ÷ his speed × RAIDN.xK (by difficulty) + RAIDN.xAdd,
// unless the plan names T. Everything that happens is tied to how far along the way somebody is (s: a share of it, 0 to 1, or px when over 1): what falls (always marked first), what breaks away, gates that shut slowly, what the voice says.
// Behind them the lava comes up through the floor. Too late, or caught by it: a life, and back to the beginning of the run.
function raidXWay(X_){const L=[];let d=0;X_.way.forEach((p,i)=>{if(i)d+=Math.hypot(p[0]-X_.way[i-1][0],p[1]-X_.way[i-1][1]);L.push([p[0],p[1],d])});return{L,len:d}}
// a place on the way, d px along it
function raidXPt(W_,d){const L=W_.L;d=cl(d,0,W_.len);for(let i=1;i<L.length;i++)if(L[i][2]>=d||i==L.length-1){const a=L[i-1],b=L[i],u=(d-a[2])/Math.max(1,b[2]-a[2]);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.atan2(b[1]-a[1],b[0]-a[0])]}return[L[0][0],L[0][1],0]}
// how far along somebody is: the nearest place on the line, looked for near where he was (the way may cross itself)
function raidXAt(W_,x,y,near){let b=near||0,bd=1e9;const L=W_.L;for(let i=1;i<L.length;i++){const a=L[i-1],c=L[i];if(near!=null&&(c[2]<near-420||a[2]>near+520))continue;const dx=c[0]-a[0],dy=c[1]-a[1],l=Math.max(1,dx*dx+dy*dy),u=cl(((x-a[0])*dx+(y-a[1])*dy)/l,0,1),d=Math.hypot(a[0]+dx*u-x,a[1]+dy*u-y),s=a[2]+(c[2]-a[2])*u;if(near!=null&&(s<near-420||s>near+520))continue;if(d<bd){bd=d;b=s}}return b}
const raidXs=(W_,s)=>s>1?s:s*W_.len;
const raidSlow=()=>Math.min(...PL.map(p=>115*(p.sp||1)));
function raidXTime(R,D,W_){const T=typeof D.T=='function'?+D.T(raidSlow(),W_.len,DIF()):D.T!=null&&D.T!='way'?raidD(D.T):W_.len/raidSlow()*raidD(D.k||RAIDN.xK)+RAIDN.xAdd;return Math.max(20,T)}
function raidXGo(R,dev){const D=R.D0.X;if(!D||R.x||!D.way||D.way.length<2)return;R.xd=1;const W_=raidXWay(D);R.x={D,W:W_,T:raidXTime(R,D,W_),t:0,p:0,say:new Set(),F:[],G:[],B:[],lava:0,n:0};R.now=null;raidXSet(R);if(dev){const q=W_.L[0];raidDevGo(q[0],q[1])}else raidXFit(R);for(const p of PL)p.xp=0;R.cp={id:'x',at:[W_.L[0].slice(0,2)]};R.svs=1;raidEv('escape',Math.round(R.x.T));music(raidMusic(R));shk=Math.max(shk,.6);sfx('rcpulse',null,null,1.2);if(typeof D.go=='function')raidCall(D.go,R)}
// everything as the run begins: which doors stand open, which are shut for good, nothing has fallen yet
function raidXSet(R){const E=R.x,D=E.D;E.t=0;E.p=0;E.lava=0;E.F=(D.fall||[]).map(f=>({D:f,s:raidXs(E.W,f.s),st:0,t:0}));E.B=(D.crumble||[]).map(f=>({D:f,s:raidXs(E.W,f.s),st:0,t:0}));E.G=(D.gates||[]).map(f=>({D:f,s:raidXs(E.W,f.s),st:0}));for(const id in R.D){const e=R.D[id];if(!e.d||e.d.smash)continue;e.sl=0;e.d.seal=0;if((D.open||[]).includes(id)||(D.gates||[]).some(g=>g.d===id)){e.d.lock=0;raidOpen(e.d,0);R.op.add(id)}else if((D.shut||[]).includes(id)){e.d.to=1;raidShut(e.d,0);e.d.lock=1}}zs=zs.filter(z=>z.keep);nq=[]}
// whoever could not walk to the way's first point from where he stands (a door fell shut on the wrong side of him) stands there now
function raidXFit(R){const q=R.x.W.L[0],F=new Int16Array(gw*gh);bfs(F,q[0],q[1]);PL.forEach((p,i)=>{if(p.dead)return;const d=F[cl(p.y/gs|0,0,gh-1)*gw+cl(p.x/gs|0,0,gw-1)];if(d<0||d*gs>900){const s=raidSpot(null,q[0],q[1],10,60)||q;p.x=s[0];p.y=s[1];push(p,9)}})}
function raidXUpd(R,dt){const E=R.x,D=E.D,L=PL.filter(alive);E.t+=dt;if(!L.length)return;for(const p of L)p.xp=raidXAt(E.W,p.x,p.y+6,p.xp||0);E.p=Math.max(...L.map(p=>p.xp));const last=Math.min(...L.map(p=>p.xp)),v=raidSlow();
 if(Math.random()<dt*1.1)shk=Math.max(shk,.08+.16*Math.random());
 for(const q of D.say||[]){const s=raidXs(E.W,q[0]);if(E.p>=s&&!E.say.has(q)){E.say.add(q);raidSay(q[1],1)}}
 // gates that shut slowly: always reachable for the slowest, if he does not stop
 for(const g of E.G){const e=R.D[g.D.d];if(!e||!e.d||g.st)continue;const at=raidXAt(E.W,e.d.x,e.d.y,null);if(E.p>=g.s){g.st=1;raidShut(e.d,g.D.T||Math.max(2.5,(at-last)/v*(g.D.k||1.35)+.8))}}
 // what falls: a mark first
 for(const f of E.F){if(f.st==0&&E.p>=f.s){f.st=1;f.t=0}if(f.st==1){f.t+=dt;if(f.t>=RAIDN.xMark){f.st=2;f.t=0;raidXHit(R,f)}}else if(f.st==2)f.t+=dt}
 for(const f of E.B){if(f.st==0&&last>=f.s){f.st=1;f.t=0}if(f.st==1){f.t+=dt;if(f.t>=(f.D.T||1)){f.st=2;f.t=0;sfx('prtbang',f.D.r[0],f.D.r[1],1);shk=Math.max(shk,.25)}}if(f.st==2)for(const p of L)if(p.x>f.D.r[0]&&p.x<f.D.r[2]&&p.y+12>f.D.r[1]&&p.y+12<f.D.r[3])raidXBurn(p)}
 // the lava behind them
 const u=E.t/E.T;E.lava=Math.max(E.lava,Math.min(E.W.len,(u*RAIDN.xLava-.06)*E.W.len));for(const p of L)if(p.xp<E.lava-20)raidXBurn(p);
 // those who run too
 const S_=D.run;if(S_){E.rs=(E.rs||1)-dt;if(E.rs<=0&&zs.length<(S_.max||16)){E.rs=S_.gap||1.6;const q=raidXPt(E.W,Math.min(E.W.len,E.p+(Math.random()<.35?520:-420))),s=raidSpot(null,q[0],q[1],12,70);if(s&&!PL.some(p=>Math.hypot(p.x-s[0],p.y-s[1])<200)){const z=mk(raidT(mbMix(S_.mix||{0:5,1:4})??0),s[0],s[1]);z.rz='x';z.spm*=S_.sp||1.25;z.npay=1;zs.push(z)}}}
 if(typeof D.upd=='function')raidCall(D.upd,R,dt);
 // through the last door
 const e=E.W.L[E.W.L.length-1];if(L.every(p=>p.xp>E.W.len-(D.r||60)&&Math.hypot(p.x-e[0],p.y-e[1])<(D.r||60)+120)){R.x=null;raidFlag(D.flag||'out');raidEv('out',+(E.T-E.t).toFixed(1));if(D.done)typeof D.done=='function'?raidCall(D.done,R):raidSay(D.done,1);return}
 if(E.t>=E.T)for(const p of L){p.hp=0;P=p;if(ded())pend=1}P=PL[0]}
function raidXBurn(p){if(p.inv>0)return;const P0=P;P=p;P.hp-=arm(2);P.inv=.7;P.bn=Math.max(P.bn||0,1.5);sfx('fire',p.x,p.y,.7);if(P.hp<=0&&ded())pend=1;P=P0}
function raidXHit(R,f){const D=f.D,r=D.r||44;sfx('prtbang',D.at[0],D.at[1],1.2);shk=Math.max(shk,.3);for(let i=0;i<16;i++)pt.push({x:D.at[0]+rnd(-r,r)*.7,y:D.at[1]+rnd(-r,r)*.5,vx:rnd(-120,120),vy:-rnd(20,120),l:.6,c:i%2?'#8d877c':'#5a544c'});for(const p of PL)if(alive(p)&&Math.hypot(p.x-D.at[0],(p.y+8-D.at[1])*1.25)<r&&p.inv<=0){const P0=P;P=p;P.hp-=arm(RAIDN.xHurt);P.inv=1;if(P.hp<=0&&ded())pend=1;P=P0}for(const z of zs)if(z.hp>0&&!z.mbo&&Math.hypot(z.x-D.at[0],z.y-D.at[1])<r)hurt(z,z.hp+1,0,0)}
function raidXLife(R){const E=R.x;raidXSet(R);for(const p of PL)p.xp=0;const q=E.W.L[0],a=raidXPt(E.W,30)[2];stgUp(q[0],q[1]);for(const p of PL)p.a=a}
const raidXClock=R=>{const s=Math.max(0,Math.ceil(R.x.T-R.x.t));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function raidXGoal(R){const E=R.x,p=P&&P.xp!=null?P.xp:E.p;return raidXPt(E.W,Math.min(E.W.len,p+260))}
function raidXHud(R,s,LY){const E=R.x,left=Math.max(0,E.T-E.t),t=raidXClock(R),hot=left<20;X.font=(s?22:34)+'px '+ESCPX;X.textAlign='center';X.lineWidth=7;X.strokeStyle='#070a08';const y=Math.round(R.hy+(s?18:26));X.strokeText(t,W/2,y);X.fillStyle=hot&&performance.now()%400<200?'#fff':'#ff6a4a';X.fillText(t,W/2,y);R.hy=y+(s?16:24)}
function raidXDev(R){const E=R.x,q=raidXPt(E.W,Math.min(E.W.len,E.p+E.W.len*.2));raidDevGo(q[0],q[1]);for(const p of PL)p.xp=raidXAt(E.W,p.x,p.y+6,Math.min(E.W.len,E.p+E.W.len*.2))}
function raidXLights(R,S_){const E=R.x;for(let d=Math.max(0,E.lava-260);d<=E.lava;d+=86){const q=raidXPt(E.W,d);if(q[0]>cam.x-240&&q[0]<cam.x+W+240&&q[1]>cam.y-240&&q[1]<cam.y+H+240)S_.push({x:q[0],y:q[1],r:230,c:'#ff7a2a',i:.9,f:'fire',ph:d})}}
// the lava on the floor, the marks of what is about to fall, floor that is gone (under people: hung into the drawing of the ground)
function raidXGround(R){const E=R.x;if(!E)return;const t=performance.now()/1000;X.save();if(E.lava>4){X.lineCap='round';X.lineJoin='round';for(const[w,c]of[[132,'#7a1f0c'],[116,'#d8481a'],[84+Math.sin(t*3)*8,'#ff8a2a'],[40+Math.sin(t*4.3)*10,'#ffd25a']]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();const d0=Math.max(0,E.lava-1500);let q=raidXPt(E.W,d0);X.moveTo(q[0],q[1]);for(let d=d0+40;d<E.lava;d+=40){q=raidXPt(E.W,d);X.lineTo(q[0],q[1])}q=raidXPt(E.W,E.lava);X.lineTo(q[0],q[1]);X.stroke()}}
 for(const f of E.B)if(f.st){const r=f.D.r;X.globalAlpha=f.st==1?.35+.3*Math.sin(t*30):1;X.fillStyle=f.st==1?'#2a1a14':'#d8481a';X.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);X.globalAlpha=1}
 for(const f of E.F)if(f.st==1){const r=f.D.r||44,u=f.t/RAIDN.xMark;X.fillStyle='rgba(10,6,4,'+(.25+.4*u).toFixed(2)+')';X.beginPath();X.ellipse(f.D.at[0],f.D.at[1],r*(.4+.6*u),r*.8*(.4+.6*u),0,0,7);X.fill();X.strokeStyle='rgba(255,90,50,.9)';X.lineWidth=2;X.stroke()}else if(f.st==2){const r=f.D.r||44;X.fillStyle='#4a443c';X.beginPath();X.ellipse(f.D.at[0],f.D.at[1],r,r*.7,0,0,7);X.fill();X.fillStyle='#6a6358';for(let i=0;i<7;i++)X.fillRect(f.D.at[0]+Math.cos(i*2.4)*r*.6-7,f.D.at[1]+Math.sin(i*2.4)*r*.4-8,14,11)}X.restore()}
{const h0=zHoles;zHoles=function(){const r=h0.apply(this,arguments);const R=raidE();if(R&&R.x&&mode!='menu')try{raidXGround(R)}catch(e){raidErr('escape ground',e)}return r}}
