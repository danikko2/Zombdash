// Deadway Highway (map 8) converted to a map file (src/maps/highway.json) at the owner's request: the same jammed interstate at dusk
// with more lighting (headlights, sirens, hazards, flares, fires), effects, vehicle variety and roadside detail, plus the approved extras:
// tall median light poles (H1), sign gantries over the lanes (H4) and the army roadblock on the right (H2). Reach, campaign, Officer Ray,
// Free Play, the Workshop copy. In the 2.5D view since Dec 22, 2026 (world/s2-highway.js, tools/gen/section2-highway.js).
const ST={};
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
global.ImageData=class{constructor(d,w,h){this.data=d}};
const ctx=new Proxy(ST,{get:(t,k)=>k=='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(Math.max(1,w*h*4)).fill(120)}):k=='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k=='measureText'?()=>({width:30}):(k=='createRadialGradient'||k=='createLinearGradient'||k=='createPattern')?()=>({addColorStop(){}}):(k in t&&typeof t[k]!='function')?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const mkEl=()=>({style:{setProperty(){}},dataset:{},innerHTML:'',className:'',classList:{add(){},remove(){},toggle(){},contains(){return false}},getContext:()=>ctx,addEventListener(){},remove(){},querySelector(){return null},querySelectorAll(){return[]},width:0,height:0});
const els={};const docL={};global.document={hidden:false,getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>mkEl(),addEventListener(e,f){(docL[e]=docL[e]||[]).push(f)},body:mkEl()};
global.innerWidth=1280;global.innerHeight=800;global.addEventListener=()=>{};global.localStorage={};global.requestAnimationFrame=()=>{};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=1}addEventListener(){}};global.NOW_=0;global.performance={now:()=>global.NOW_};
const P_=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
const node=()=>({connect(){},disconnect(){},start(){},stop(){},frequency:P_(),gain:P_(),detune:P_(),Q:P_(),pan:P_(),threshold:P_(),ratio:P_(),type:'',setPeriodicWave(){},buffer:null,loop:false});
global.AT_=0;global.AudioContext=class{constructor(){this.state='running';this.sampleRate=8000;this.destination={}}get currentTime(){return global.AT_}createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}createStereoPanner(){return node()}createDynamicsCompressor(){return node()}createPeriodicWave(){return{}}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}resume(){}};
const ivs=[];global.setInterval=f=>{ivs.push(f)};global.TQ=[];global.setTimeout=(f,ms)=>{TQ.push([global.AT_+(ms||0)/1000,f]);return TQ.length};global.clearTimeout=()=>{};
global.REQ=require;
const test=`;S.ac.name='Tester';S.ac.cp=8;
S.ac.bp=WP.map((_,i)=>i).filter(i=>WP[i].tr>0);S.ac.bpv=1;docL.pointerdown[0]();endIntro();
{ // in a block, so these names never clash with the game's
const tick=n=>{for(let i=0;i<n;i++){AT_+=.016;NOW_+=16;for(const f of ivs)f();for(let q=TQ.length-1;q>=0;q--)if(TQ[q][0]<=AT_){const g=TQ[q][1];TQ.splice(q,1);g()}loop(NOW_)}};
let fails=0,n=0;const ok=(c,m)=>{n++;if(c)console.log('PASS '+m);else{fails++;console.log('FAIL '+m)}};
const inR=(o,x0,y0,x1,y1)=>o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1;

// ---------- the map file loads ----------
const D=(()=>{const r=cmRead(JSON.stringify(BIMF[8]));ok(r.doc&&!r.errors.length&&!r.warnings.length,'highway.json loads with no errors or warnings '+(r.errors||[]).concat(r.warnings||[]).slice(0,3).join('; '));return r.doc})();
{const L=cmLint(D).filter(p=>(p.lv=='err'||p.lv=='warn')&&!/crafting bench/.test(p.m));ok(!L.length,'nothing in the Problems list '+L.map(p=>p.m).slice(0,2).join('; '));
 ok(D.w==88&&D.h==57&&D.ground=='grass_hwy'&&D.lt&&D.lt.t=='dusk'&&!D.lt.st,'88×57 tiles on the highway verge, at dusk');
 ok(D.obj.filter(o=>!o.dc&&!o.fx&&!o.veh).every(o=>cmOB(o.k)),'every prop is a real kit prop')}
const K=k=>D.obj.filter(o=>o.k==k),V=k=>D.obj.filter(o=>o.veh==k),FX=k=>D.obj.filter(o=>o.fx==k),DC=k=>D.obj.filter(o=>o.dc==k),PA=k=>D.paths.filter(p=>p.p==k);
// ---------- what the owner asked for: the same highway at dusk, more lighting, effects, vehicles and roadside detail ----------
ok(D.obj.filter(o=>o.veh).length>=90&&PA('highway').length==3&&V('trailer').length==1&&V('cab').length==1&&V('fire').length==1&&V('amb').length>=2&&V('hmv').length>=2&&V('mtruck').length>=2,'the jam is still there: the queue, the jackknifed semi, the fire crew and ambulances, the army convoy');
ok(FX('headlights').length>=20&&FX('siren').length>=6&&FX('hazard').length>=20&&FX('flare').length>=6&&FX('fire').length>=1&&FX('smoke').length>=2,'lighting and effects: headlights left on, sirens, hazard blinkers, road flares, the burning car and smoke');
ok(['taxi','hatch','ftruck','limo','bus','semi','van','pickup','suv'].every(k=>V(k).length)&&V('pickup').some(o=>o.ov),'vehicle variety: taxis, hatchbacks, food trucks and the rest, a pickup on its roof');
ok(K('foak').length+K('fpine').length>=80&&K('reflpost').length>=20&&K('milemkr').length==2&&K('callbox').length==2&&K('bbwest').length==1&&K('bbarmy').length==1&&PA('guardrail').length>=10,'surroundings: tree lines, reflector posts, mile markers, call boxes, the two billboards, guard rails');
// ---------- wide outside shoulders (owner's request): more than a semi's width beyond the rumble strip ----------
{const H_=PA('highway').filter(p=>p.o&&p.o.lanes==4);ok(H_.length==2&&H_.every(p=>p.o.shr>=80&&p.o.sh==40&&p.w==364)&&PA('guardrail').filter(p=>p.y==302).length>=4&&PA('guardrail').filter(p=>p.y==1058).length>=5,'the outside shoulders are 84 px (the rumble strip, then over 60 px: a semi is 48 wide), the rails moved out with them')}
// ---------- clearings in the jam to run through (owner's request) ----------
{const box=o=>{const S_=HWV(o.veh),a=(o.r||0)*Math.PI/180,c=Math.abs(Math.cos(a)),n=Math.abs(Math.sin(a));const hw=(S_[0]*c+S_[1]*n)/2,hh=(S_[0]*n+S_[1]*c)/2;return[o.x-hw,o.y-hh,o.x+hw,o.y+hh]};
 const strips=(y0,y1)=>{const B=D.obj.filter(o=>o.veh).map(box).filter(b=>b[3]>y0&&b[1]<y1),F=[];let st=null;for(let x=0;x<=2816;x+=4){const occ=B.some(b=>b[0]<x+2&&b[2]>x-2);if(!occ&&st==null)st=x;if((occ||x==2816)&&st!=null){if(x-st>=120)F.push([st,x]);st=null}}return F};
 const W_=strips(390,630),E_=strips(730,970);ok(W_.length>=4&&E_.length>=4,'clear lanes right across both carriageways, at least 120 px wide: westbound '+W_.length+', eastbound '+E_.length)}
// ---------- H1: tall median light poles, some broken or flickering ----------
{const P_=D.obj.filter(o=>/^hwlight/.test(o.k||''));ok(P_.length==6&&P_.every(o=>Math.abs(o.y-688)<4)&&K('hwlight').length&&K('hwlightf').length&&K('hwlightx').length&&K('hwpoledown').length==1,'H1 six poles on the median (lit, failing, dead) and one knocked flat');
 const L=cmLightSrc(D),near=(x,y,r)=>L.filter(s=>Math.hypot(s.x-x,s.y-y)<r);ok(K('hwlight').every(o=>near(o.x,o.y,60).length>=2)&&K('hwlightx').every(o=>!near(o.x,o.y,60).some(s=>s.r>=200))&&K('hwlightf').every(o=>near(o.x,o.y,60).some(s=>s.f=='fault')),'the lit poles light the lanes, the dead one gives none, the failing one stutters')}
// ---------- H4: sign gantries over the lanes ----------
{const G=K('gantry');ok(G.length==2&&OB.gantry.ov&&G.some(o=>/GRAVEYARD/.test(o.tx)&&/\\*QUARANTINE/.test(o.tx))&&G.some(o=>/ZOMBVILLE/.test(o.tx)&&o.vr<.3),'H4 two gantries: the Graveyard exit with a message board, a westbound one with a crooked sign');
 ok(G.every(o=>o.tx.split(/\\s+\\/\\s+/).length==2)&&G[0].tx.includes('1/2 MILE'),'each carries two signs (a slash with spaces splits them; 1/2 stays one sign)')
 ok(OB.gantry.h>=390&&G.some(o=>Math.abs(o.y-1064)<8)&&G.some(o=>Math.abs(o.y-690)<8),'they stand right across the road: each beam runs from one edge of its carriageway to the other, the signs over the lanes')}
// ---------- H2: the army roadblock on the right side ----------
{const R=o=>o.x>2650;ok(PA('sandbags').filter(p=>p.x>2700).length>=6&&PA('wire').filter(p=>p.x>2700).length>=4&&K('sweeplight').filter(R).length==1&&K('floodlight').filter(R).length==1&&K('rcbarr').length==2&&V('hmv').some(R)&&K('mflag').filter(R).length&&DC('deadz').filter(R).length>=4,'H2 the roadblock across the far right: sandbags, wire, a sweeping searchlight, a flood light, a humvee, the flag, ROAD CLOSED barricades, the dead piled in front');
 ok(D.obj.filter(o=>o.veh&&o.x+60>2640&&o.y<672&&o.y>346).length==0,'the westbound jam stops short of it')}
// ---------- the game builds it ----------
mapId=8;S.mp=8;setGM('f');build();
ok(HS.CM==='builtin-highway'&&WW==2816&&WH==1824&&BG.width==WW,'map 8 builds from highway.json through the custom-map loader');
ok(MP[8].n=='Deadway Highway'&&MUN[8]===9,'map number 8 keeps its name and Officer Ray');
{const T=HS.LT;ok(T&&T.t=='dusk'&&T.L.filter(s=>s.cw).length>=40,'dusk lighting with headlight and flood-light beams');
 const sw=T.L.find(s=>s.f=='sweep');let a0=0,a1=0;if(sw){cmLtNow(sw,0,0);a0=sw.ca;cmLtNow(sw,3,0);a1=sw.ca}ok(sw&&Math.abs(a1-a0)>.1&&Math.abs(sw.ca-sw.ca0)<=sw.sa+1e-9,'the searchlight beam sweeps back and forth')}
start();tick(3);
// ---------- the 2.5D view (Dec 22, 2026): everything that stands is a model of its own (world/s2-highway.js) ----------
{const V=HS.PV,PP=V&&V.PP||[],of=k=>PP.filter(p=>p.src&&p.src.k==k),G=of('gantry').filter(p=>p.v3.ov),C=HS.CX;
 ok(V&&HS.FT&&!hwErr.length,'the 2.5D view builds; no model and no path failed '+hwErr.slice(0,3).join('; '));
 // (this was: "the gantries hang over people (top layer ...)", the flat overhead picture; that picture is left out now and the model does it)
 ok(G.length==2&&G.every(p=>p.v3.H>=180)&&of('gantry').length>=6&&C&&!C.O.some(q=>q.o.k=='gantry'),'the gantries stand over the road on posts of their own, their flat overhead pictures left out');
 {const M=G.find(p=>p.src.y>900),x=P.x,y=P.y,cx=cam.x,cy=cam.y;P.x=M.src.x+40;P.y=M.src.y-560;cam.x=P.x-W/2;cam.y=P.y-H/2;const far=M.v3.ovf();let under=1;for(let k=-380;k<0;k+=20){P.x=M.src.x;P.y=M.src.y+k;cam.x=P.x-W/2;cam.y=P.y-H/2;under=Math.min(under,M.v3.ovf())}P.x=x;P.y=y;cam.x=cx;cam.y=cy;ok(far==1&&under<.6,'a sign goes see-through over whoever it hides ('+far+', '+under+')')}
 const near=(x,y)=>PP.some(p=>!p.src&&x>p.x-8&&x<p.x+p.w+8&&y>p.y-14&&y<p.y+p.h+14),up=D.paths.filter(p=>HWPATH[p.p]);
 ok(up.length>=38&&up.every(p=>{const q=cmPathSm(p),i=q.length>>1;return near((q[i][0]+q[i-1][0])/2,(q[i][1]+q[i-1][1])/2)}),'guard rails, the median, sandbags and razor wire stand up ('+up.length+' stretches)');
 const wr=PP.filter(p=>p.src&&p.src.veh&&(p.src.dmg||p.src.burn||p.src.ov));ok(wr.length==15&&wr.every(p=>p.v3&&p.v3.H>10),'the 15 wrecks are models: smashed, burnt out, on its roof');
 ok(PP.filter(p=>p.v3&&p.v3.low).length>=4,'the covered bodies and the fallen light have a shape, low enough to step over');
 ok(!SM.length&&C.T.filter(q=>q.a).length>=2,'smoke and steam rise from the wrecks, over everybody, not as discs under the cars');
 // every light has a vehicle of its own
 const own={};for(const o of D.obj)if(o.fx=='hazard'||o.fx=='siren'||o.fx=='headlights'){const v=D.obj.find(q=>q.veh&&Math.hypot(q.x-o.x,q.y-o.y)<2),k=(v?v.id:'none')+' '+o.fx;own[k]=(own[k]||0)+1}
 ok(!Object.keys(own).some(k=>k.slice(0,4)=='none'||own[k]>1),'hazard lights, sirens and headlights: one of each on its own vehicle '+Object.keys(own).filter(k=>k.slice(0,4)=='none'||own[k]>1).join(', '));
 // nothing in each other
 const rect=o=>{const v=cmVeh(o),c=Math.cos(v.a),n=Math.sin(v.a);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[v.x+a*v.L/2*c-b*v.W/2*n,v.y+a*v.L/2*n+b*v.W/2*c])},
  apart=(A,B)=>[A,B].some(T=>T.some((p,i)=>{const q=T[(i+1)%4],n=[q[1]-p[1],p[0]-q[0]],f=R=>R.map(r=>r[0]*n[0]+r[1]*n[1]),a=f(A),b=f(B);return Math.max(...a)<=Math.min(...b)||Math.max(...b)<=Math.min(...a)})),
  VS=D.obj.filter(o=>o.veh),bad=[];for(let i=0;i<VS.length;i++)for(let j=0;j<i;j++)if(!apart(rect(VS[i]),rect(VS[j]))&&!(VS[i].veh=='cab'&&VS[j].veh=='trailer'||VS[j].veh=='cab'&&VS[i].veh=='trailer'))bad.push(VS[i].id+'/'+VS[j].id);
 ok(!bad.length,'no two vehicles stand in each other (but the truck that folded up on its trailer) '+bad.slice(0,4).join(', '))}
// ---------- the crafting bench: put by hand, its back to the median, a step from the start ----------
{const B=D.obj.filter(o=>o.k=='craftbench');ok(B.length==1&&BN.length==1&&Math.abs(BN[0].x-B[0].x)<2&&B[0].y-24>=690&&B[0].y-24<696&&Math.hypot(B[0].x-HS.px,B[0].y-HS.py)<80,'the crafting bench stands with its back to the median, by the start')}
// ---------- ways through the guard rails (no verge with one way in) ----------
{const free=(x,y,r)=>!wlAt(x,y).some(q=>{const nx=Math.max(q[0],Math.min(x,q[0]+q[2])),ny=Math.max(q[1],Math.min(y,q[1]+q[3]));return(x-nx)**2+(y-ny)**2<r*r}),
 L=y=>D.paths.filter(p=>p.p=='guardrail').map(p=>cmPathSm(p)).filter(q=>q.every(t=>Math.abs(t[1]-y)<1)).map(q=>[q[0][0],q[q.length-1][0]]).sort((a,b)=>a[0]-b[0]),gaps=y=>{const R=L(y),G=[];for(let i=1;i<R.length;i++)G.push([R[i-1][1],R[i][0]]);return G},
 // the widest place in it that people can walk straight through, 30 px to both sides of the rail
 wide=(a,b,y)=>{let m=0,c=0;for(let x=a-20;x<=b+20;x+=2){let f=1;for(let d=-30;d<=30;d+=6)if(!free(x,y+d,9))f=0;c=f?c+2:0;m=Math.max(m,c)}return m?m+16:0},
 N=gaps(302),Z=gaps(1058),wn=N.map(g=>wide(g[0],g[1],302)),wz=Z.map(g=>wide(g[0],g[1],1058));
 ok(N.length==5&&wn.every(w=>w>=70),'five ways to the north verge, each wide enough for the big ones: '+N.map((g,i)=>g[0]+'-'+g[1]+' ('+wn[i]+')').join(', '));
 ok(Z.length==7&&wz.filter(w=>w>=70).length>=6,'six to the south one (the yellow SUV fills its own): '+Z.map((g,i)=>g[0]+'-'+g[1]+' ('+wz[i]+')').join(', '));
 ok([[2404,1768],[2509,1768]].every(q=>free(q[0],q[1],20)),'the ramp is open to both sides at its foot');
 let loop=1;for(let y=770;y<=936;y+=8){let f=0;for(let x=2766;x<=2806;x+=2)if(free(x,y,9))f=1;if(!f)loop=0}ok(loop&&free(2748,765,9)&&free(2748,930,9),'behind the sandbags one opening leads to the other')}
// ---------- Officer Ray slides over what a man can get over, at its height (world/s2-highway.js) ----------
{const T=(x,y,a)=>svVault({x,y,t:15,ci:9},a),car=T(1364,786,-1.5708),rail=T(1500,320,-1.5708),wall=T(1720,650,1.5708),tall=[[1090,850,-1.6],[2566,820,-1.57],[1150,1170,-1],[1739,650,-1.57]].map(q=>T(...q)).filter(j=>j&&j.top>HWSL.max);
 ok(car&&car.top>36&&car.top<42&&rail&&rail.top>28&&rail.top<36&&wall&&wall.top>30&&wall.top<36&&!tall.length,'he can slide over a car ('+(car&&Math.round(car.top))+' high), a guard rail ('+(rail&&Math.round(rail.top))+') and the median ('+(wall&&Math.round(wall.top))+'), not over a trailer, a bus or the fire engine');
 const z={x:1364,y:786,t:15,ci:9,cd:9,ab:9,ab2:9};z.vt=car;let up=0,n=0;for(;z.vt&&n<200;n++){cam.x=z.x-W/2;cam.y=z.y-H/2;svPolUpd(z,P,300,1,0,1/60,()=>0);if(z.vt)up=Math.max(up,z.vt.h)}ok(!z.vt&&z.alt===0&&Math.abs(up-car.top)<.5&&Math.hypot(z.x-car.dx,z.y-car.dy)<1&&n>20,'and he goes up on it, across and down behind it')}
// ---------- reach ----------
{const F=new Int16Array(gw*gh);bfs(F,HS.px,HS.py);
const RCH=(x,y)=>{const i0=Math.floor(x/gs),j0=Math.floor(y/gs);for(let r=0;r<=2;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){const k=j*gw+i;if(k>=0&&k<gw*gh&&!bl[k])return F[k]>=0}return false};
const EDGE=()=>{let e=0,er=0;for(let i=0;i<gw;i++)for(const j of[0,gh-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}for(let j=0;j<gh;j++)for(const i of[0,gw-1]){const k=j*gw+i;if(!bl[k]){e++;if(F[k]>=0)er++}}return[e,er]};
 const pl={'eastbound lanes':[1475,760],'westbound lanes':[1400,560],'north verge':[1400,200],'south verge west':[600,1400],'south verge east':[2600,1500],'exit ramp':[2420,1700],'behind the roadblock':[2790,440],'the crash gap':[1222,680]};
 const no=Object.keys(pl).filter(k=>!RCH(...pl[k]));ok(!no.length,'every part of the highway can be reached: '+(no.length?'not '+no.join(', '):'both carriageways, both verges, the ramp, the roadblock'));
 const[e,er]=EDGE();ok(e>200&&er>=e*.95,'zombies can walk to the player from the open edges ('+er+' of '+e+')')}
// ---------- playtest: campaign waves and Officer Ray ----------
const A=S.ac;const RNG=new Set([11,19]);
const play=(w0,w1,lim)=>{const R={spawned:0,reached:0,stuck:0,waves:0,err:'',sk:{}};try{for(let w=w0;w<=w1;w++){if((mode!='play'||!!BRK))nextWave();let t=0;const seen=new Map();
 while((mode=='play'&&!BRK)&&t<lim){for(const p of PL){p.mx=Math.max(p.mx,20);p.hp=p.mx}tick(1);t++;for(const z of zs){if(ZT[z.t].sv)continue;if(!seen.has(z)){seen.set(z,t);R.spawned++}
  const dz=Math.hypot(z.x-P.x,z.y-P.y);if(z.hp>0&&(dz<80||dz<400&&RNG.has(z.t))){R.reached++;hurt(z,z.hp+1,0,0)}else if(z.hp>0&&t-seen.get(z)>5000){R.stuck++;const k=z.t+'@'+Math.round(dz)+'('+Math.round(z.x)+','+Math.round(z.y)+')';R.sk[k]=(R.sk[k]||0)+1;hurt(z,z.hp+1,0,0)}}}
 if((mode=='play'&&!BRK)){toSp=0;for(let q=0;q<4000&&(mode=='play'&&!BRK);q++){for(const z of zs.slice())if(z.hp>0)hurt(z,z.hp+1,0,0);toSp=0;tick(1)}}R.waves++}}catch(e){R.err=e.stack||e.message}return R};
A.un=[0,MUN[0],MUN[3],MUN[1],MUN[14],MUN[15]];A.cp=5;A.tut=1;delete A.bm;S.lm='off';setGM('c');mapId=8;S.mp=8;sel=0;start();ok(mapId===8&&HS.CM==='builtin-highway','a campaign run starts on Deadway Highway');
{let R=play(1,3,5000);const R1=R;wave=18;zs=[];toSp=0;mode='shop';const R2=play(19,19,5000);R={spawned:R1.spawned+R2.spawned,reached:R1.reached+R2.reached,stuck:R1.stuck+R2.stuck,waves:R1.waves+R2.waves,err:R1.err||R2.err,sk:Object.assign(R1.sk,R2.sk)};
 ok(!R.err&&R.waves==4&&wave==19,'campaign waves 1–3 and 19 play through on the highway '+R.err);
 ok(R.spawned>60&&R.stuck<=Math.max(2,R.spawned*.02),'zombies reach the player ('+R.reached+' of '+R.spawned+' reached; '+R.stuck+' slow ones '+JSON.stringify(R.sk)+')')}
{if((mode!='play'||!!BRK))nextWave();const b=zs.find(q=>ZT[q.t].sv);ok(wave==20&&b&&b.ci==9,'wave 20: Officer Ray');
 let near_=0;for(let f=0;f<3000&&b&&b.hp>0&&!near_;f++){P.mx=Math.max(P.mx,20);P.hp=P.mx;tick(1);if(Math.hypot(b.x-P.x,b.y-P.y)<300)near_=1}ok(near_,'Officer Ray finds the player through the jam');
 b.ph=2;hurt(b,1e9,0,0);tick(Math.ceil(6/.016));ok(bBt(A,DIF(),8)&&A.un.includes(9),'beating him keeps campaign progress: he joins and the highway counts as beaten')}
// ---------- free play, the Workshop, the old code ----------
setGM('f');mapId=8;S.mp=8;start();{const R=play(1,1,4000);ok(!R.err&&wave>=1,'a Free Play run plays '+R.err);if((mode!='play'||!!BRK))nextWave();const row=olRow();ok(row&&row.map===8&&row.mode=='f','the leaderboard board is still map 8');over(1)}
{const h=wsBuiltins();ok(h.includes('wsBuiltin(8,1)')&&h.includes('Deadway Highway'),'the Workshop lists Deadway Highway under Built-in maps')}
await wsBuiltin(8,0);{const e=CML.find(q=>q.doc&&q.doc.name=='Deadway Highway (my copy)'),D2=bimDoc(8);ok(e&&e.doc.obj.length==D2.obj.length&&e.doc.paths.length==D2.paths.length,'EDIT A COPY makes your own copy with every piece')}
{const NK=['hwlight','hwlightf','hwlightx','hwpoledown','gantry','rcbarr','sweeplight','bbwest','bbarmy','milemkr','callbox','reflpost'];ok(NK.every(k=>OB[k]&&EDPN[k])&&CMTI.grass_hwy&&cmFx('headlights'),'the highway pieces are all in the editor');
 ok(typeof mapHighway=='undefined'&&typeof hwAnim=='undefined'&&typeof hwBill=='undefined'&&typeof hwDraw=='function'&&typeof HWV=='function'&&typeof hwCol=='function','the old highway map code is gone; the shared vehicle drawing stays')}
mapId=8;build();ok(HS.CM==='builtin-highway','map 8 is still the built-in Deadway Highway');
console.log('TOTAL fails '+fails+' of '+n);
}
`;
const AF=Object.getPrototypeOf(async function(){}).constructor;
new AF('docL','ivs',code+test)(docL,ivs).catch(e=>{console.log('FAIL crashed: '+(e&&e.stack||e));console.log('TOTAL fails 1');process.exitCode=1});
