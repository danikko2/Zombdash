// The character system (src/js/chars/): Dave's screen-resolution body, the walk, turning, the arms on the gun, the picture,
// shadow and muzzle from one pose, the fallback to the old drawing, and entering every map with the new art on.
const path = require('path'), { spawnSync } = require('child_process');
const H = require('../../tools/lib/headless'), PNG = require('../../tools/lib/png');
const ROOT = H.ROOT, html = process.argv[2] || path.join(ROOT, 'index.html');
const pre = []; const pass = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) pre.push(m) };
// the art tool's own checks (frame bounds, empty/duplicate frames, anchors, hands on the grip, barrel along the aim)
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'dave'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check dave: ' + (r.stdout || '').trim().split('\n').pop()) }
// the real atlas pixels go into the headless game (its fake canvas can't decode PNGs)
const atlas = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'dave.png'));
global.__daveAtlas = { w: atlas.w, h: atlas.h, d: atlas.d };
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'bill'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check bill: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'bill.png')); global.__billAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'susie'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check susie: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'susie.png')); global.__susieAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'tim'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check tim: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'tim.png')); global.__timAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'robot'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check robot: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'robot.png')); global.__robotAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'penny'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check penny: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'penny.png')); global.__pennyAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'rebecca'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check rebecca: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'rebecca.png')); global.__rebeccaAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'leah'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check leah: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'leah.png')); global.__leahAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'bret'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check bret: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'bret.png')); global.__bretAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'cassie'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check cassie: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'cassie.png')); global.__cassieAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'darren'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check darren: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'darren.png')); global.__darrenAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'jack'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check jack: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'jack.png')); global.__jackAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'sora'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check sora: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'sora.png')); global.__soraAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'steve.png')); global.__steveAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'charles.png')); global.__charlesAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'kirk.png')); global.__kirkAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'abigail.png')); global.__abigailAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'ray.png')); global.__rayAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'scoops.png')); global.__scoopsAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'buck.png')); global.__buckAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'ken.png')); global.__kenAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'mac.png')); global.__macAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'rusty.png')); global.__rustyAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'watts.png')); global.__wattsAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'heather'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check heather: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'heather.png')); global.__heatherAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'john'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check john: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'john.png')); global.__johnAtlas = { w: b.w, h: b.h, d: b.d } }
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check', 'mayor'], { cwd: ROOT, encoding: 'utf8' }); pass(r.status === 0, 'tools/chars.js check mayor: ' + (r.stdout || '').trim().split('\n').pop()) }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'mayor.png')); global.__mayorAtlas = { w: b.w, h: b.h, d: b.d } }
{ const b = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'dave.png')); global.__daveAtlas = { w: b.w, h: b.h, d: b.d } }
const errs = H.runSuite(`
boot();CRDEF.dave.px=globalThis.__daveAtlas;
const J=CRDEF.dave.j;
ok(J.cell[0]==32&&J.cell[1]==46&&J.dirs==8&&J.idle==2&&J.walk==8,'Dave: 8 directions, 2 idle and 8 walk frames of 32x46');
// the body at screen resolution: about 41 px tall (V17's height on screen, legs 2 px longer since Dec 6), feet on the old foot line
{let y0=99,y1=-1;const A=CRDEF.dave.px;for(let y=0;y<46;y++)for(let x=0;x<32;x++)if(A.d[(y*A.w+x)*4+3]){y0=Math.min(y0,y);y1=Math.max(y1,y)}
 ok(y1-y0+1==43,'Dave stands '+(y1-y0+1)+' px tall at 1:1 (V17 height plus 2 px of leg, Dec 6)');ok(y1==J.anchor[1]-1,'his feet are on the anchor row')}
setGM('f');mapId=0;S.mp=0;sel=0;start();BRK=null;zs=[];toSp=1e9;
ok(crOn(P)&&crDef(P)===CRDEF.dave,'Dave in Free Play uses the new art');
// walking is driven by distance: a step against a wall (no movement) doesn't move the legs
{const s=crS(P);P.a=0;s.dir=0;s.ph=0;P.mv=1;crTick(P,P.x,P.y,.016);ok(s.ph==0,'blocked: the legs stay still');
 crTick(P,P.x-27,P.y,.016);ok(near(s.ph,.5,1e-9),'27 px forward is half a cycle (54 px a cycle, V16 cadence)');
 crTick(P,P.x+13.5,P.y,.016);ok(near(s.ph,.25,1e-9),'walking backwards while aiming forward plays the cycle backwards')}
// facing: follows the aim with a margin, turning through the sectors in between
{const s=crS(P);s.dir=0;s.turn=0;P.mv=0;P.a=Math.PI/8+.05;crTick(P,P.x,P.y,.016);ok(s.dir==0,'just past a sector edge: still facing east (no flicker)');
 P.a=Math.PI;for(let i=0;i<3;i++)crTick(P,P.x,P.y,.016);ok(s.dir!=0&&s.dir!=4,'a half turn passes through the sectors between ('+s.dir+')');
 for(let i=0;i<20;i++)crTick(P,P.x,P.y,.016);ok(s.dir==4,'and ends facing west')}
// one pose for everything: hands on the grip, the muzzle at the barrel tip of the drawn gun, deterministic
{let worst=0,tipOff=0;for(let i=0;i<64;i++){P.a=i*Math.PI/32;const s=crS(P);s.dir=((Math.round(P.a/(Math.PI/4))%8)+8)%8;
 const Q=crSnap(P),Q2=crSnap(P);for(const A of Q.arms)worst=Math.max(worst,Math.hypot(A.H[0]-Q.G[0],A.H[1]-Q.G[1]));
 if(JSON.stringify(Q.T)!=JSON.stringify(Q2.T))tipOff=99;const m=muzzle(),fx=Math.round(P.x)-CRAX,fy=Math.round(P.y+18)-CRAY;tipOff=Math.max(tipOff,Math.hypot(m.x-fx-Q.T[0],m.y-fy-Q.T[1]))}
 ok(worst<=1,'both hands stay on the grip at every aim (worst '+worst.toFixed(2)+' px)');ok(tipOff<1e-9,'the muzzle (bullet origin) is the drawn barrel tip')}
// the barrel tip is a gun pixel: the drawn picture has a dark gun pixel within a pixel of it
{P.a=0.3;crS(P).dir=0;const r=crPic(P),b=r.c.b,T=r.P0.T;let hit=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=Math.floor(T[0])+dx,y=Math.floor(T[1])+dy,i=(y*b.w+x)*4;if(b.d[i+3]&&b.d[i]+b.d[i+1]+b.d[i+2]<420)hit=1}ok(hit,'the barrel tip is on the drawn gun')}
// shoulder hold: listed long guns sit with the butt at the shooting shoulder; F9 (CRSH) switches back; others stay at the hip
{const c0=P.cur,s=crS(P);P.a=0;s.dir=0;P.cur=3;CRSH=1;const A=crSnap(P);CRSH=0;const B=crSnap(P);CRSH=1;
 ok(A.sh&&!B.sh&&A.G[1]<B.G[1],'shoulder hold raises the rifle to the shoulder; F9 switches it back');
 P.cur=4;const Ro=crSnap(P);ok(Ro.hold=='over'&&Ro.T[1]<A.T[1]+1,'the rocket launcher rests on the shoulder');P.cur=8;const M=crSnap(P);ok(M.hold=='hip'&&M.G[1]>B.G[1],'the minigun is held low at the hip');P.cur=0;const X=crSnap(P);ok(!X.sh&&X.hold=='extend','the pistol is held out in both hands, not shouldered');P.cur=c0}
// test switch: the weapon cycle key steps through every weapon, only while switched on
{const c0=P.cur,m0=mode,d0=S.dev,t0=S.dt;S.dev=1;S.dt={gcyc:1};mode='play';dtCyc(1);const a=P.cur;dtCyc(-1);
 ok(a==(c0+1)%WP.length&&P.cur==c0,'G steps to the next weapon and Shift+G back');S.dt={};ok(!dtCyc(1)&&P.cur==c0,'the weapon cycle key does nothing unless switched on');S.dev=d0;S.dt=t0;mode=m0}
// layering: aiming north the gun and hands are behind the head; aiming south they are in front of the chest
{const s=crS(P);P.a=-Math.PI/2;s.dir=6;const N=crSnap(P);ok(N.gunD<0&&N.arms.every(A=>A.depth<0),'facing away: gun and arms behind the body (no hands on the hair)');
 P.a=Math.PI/2;s.dir=2;const So=crSnap(P);ok(So.gunD>0&&So.arms.every(A=>A.depth>0),'facing the camera: gun and arms in front');
 P.a=0;s.dir=0;const E=crSnap(P);ok(E.arms[0].depth<0&&E.arms[1].depth>0,'in profile: the far arm behind, the near arm in front')}
// elbows never rise above the shoulders (no arm across the face)
{let bad=0;for(let i=0;i<16;i++){P.a=i*Math.PI/8;const s=crS(P);s.dir=((Math.round(P.a/(Math.PI/4))%8)+8)%8;for(const A of crSnap(P).arms)if(A.E[1]<A.S[1]-1)bad++}ok(!bad,'elbows stay below the shoulders ('+bad+' high)')}
// the picture is repainted only when the pose changes
{P.a=0;crS(P).dir=0;const c=crPic(P).c,k=c.key;crPic(P);ok(c.key==k,'same pose, same picture');P.a=.5;crPic(P);ok(c.key!=k,'new aim, new picture')}
// draw, shadow and the update loop run without errors, and the old art comes back with F8 or another gun
{drawP();csP({L:1,a:.3,u:[0,1]});secs(2);ok(!ERRS.length,'drawing and shadow: no errors '+ERRS.join('|'));
 CRX=0;ok(!crOn(P),'F8 switch off: the old sprite');CRX=1;
 ok(WP.every((w,i)=>CRG[i]&&CRGC[CRG[i].cls]),'every gun has a grip setup ('+WP.length+')');
 {const g0=gunOnly;gunOnly=()=>({bb:[0,0,32,10],getContext:()=>({getImageData:()=>{const d=new Uint8ClampedArray(32*10*4);for(let i=0;i<320;i++){const x=i%32,y=i/32|0;if(y>2&&y<8||x<10){d[i*4]=x*7;d[i*4+1]=y*20;d[i*4+2]=90;d[i*4+3]=255}}return{data:d}}})});P.cur=3;ok(crOn(P),'a rifle uses the new art too (from its old picture, shrunk to '+crGunPx(3,0).b.w+'x'+crGunPx(3,0).b.h+')');gunOnly=g0}
 P.cur=1;ok(!crOn(P)||crGunPx(1,0),'a gun whose picture cannot be read keeps the old drawing');P.cur=3;{const Q=crSnap(P);const sup=Q.arms.find(A=>A.side==-1),sh=Q.arms.find(A=>A.side==1);ok(Math.hypot(sh.H[0]-Q.G[0],sh.H[1]-Q.G[1])<1e-9&&Math.hypot(sup.H[0]-Q.G[0],sup.H[1]-Q.G[1])>2,'a rifle: shooting hand on the grip, support hand forward on the fore-end')}
 P.rl=.5;{const Q=crSnap(P);ok(Q.key.split('|')[7]!='-1','reloading changes the pose')}P.rl=0;
 P.fk=.05;{const a=crSnap(P);P.fk=0;const b=crSnap(P);ok(Math.hypot(a.G[0]-b.G[0],a.G[1]-b.G[1])>1,'firing kicks the gun back')}
 P.cur=0;
 P.v=2;ok(crOn(P),'colour variants use the new art');{const A=crImg(CRDEF.dave,2),B=crImg(CRDEF.dave,0);let n=0;for(let i=0;i<A.d.length;i+=4)if(A.d[i]!=B.d[i]||A.d[i+1]!=B.d[i+1])n++;ok(n>500,'variant 2 recolours the jacket ('+n+' pixels)')}P.v=0;
 {P.dn=1;P.rt=5;let e=null;try{drawDown()}catch(x){e=x.message}ok(!e&&crDown(),'downed: the new body lies on the ground '+(e||''));P.dn=0}
 P.ex=['hl'];P.hlo=1;{const h=hlPos(P);ok(h&&Math.abs(h.x-P.x)<12&&h.y<P.y,'the headlamp lens sits on the new head ('+(h&&(h.x-P.x).toFixed(1))+')')}P.ex=[];
 const P2=mkP(1,S.ac,'any',0);ok(!crOn(P2),'other survivors keep their old sprite')}
// every map: enter, walk and shoot with the new Dave (the V10 map-entry crash must never come back)
{let bad=[];const mo=mapOK;mapOK=()=>true;for(let m=0;m<MP.length;m++){try{setGM('f');mapId=m;S.mp=m;start();BRK=null;zs=[];toSp=1e9;keys.d=1;secs(.5);delete keys.d;mouse.d=1;MSE.on=1;secs(.3);mouse.d=0;drawW&&drawW();if(!crOn(P))bad.push(m+':off')}catch(e){bad.push(m+':'+e.message)}}mapOK=mo;
 ok(!bad.length,'all '+MP.length+' maps: entered, walked and shot as the new Dave '+bad.join(' '));ok(!ERRS.length,'no game errors: '+ERRS.slice(0,3).join(' | '))}
// Bill (survivor 2): his own atlas, played and as Dave's House's boss
{CRDEF.bill.px=globalThis.__billAtlas;const B=CRDEF.bill,J2=B.j;
 ok(J2.cell[0]==32&&J2.cell[1]==46&&J2.dirs==8&&J2.idle==2&&J2.walk==8,'Bill: the same layout as Dave');
 {let red=0,top=99;const A=B.px;for(let y=0;y<46*8;y++)for(let x=0;x<320;x++){const i=(y*A.w+x)*4;const yy=y%46,xx=x%32;if(A.d[i+3]&&yy>=17&&yy<=33&&(yy>=23||xx<10||xx>22)&&A.d[i]>90&&A.d[i+1]<A.d[i]*.5)red++}ok(red<6,'his drawn arms are out of the atlas ('+red+' sleeve pixels left)')}
 const ci0=P.ci;P.ci=2;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Bill uses his new art');
 {const {c}=crPic(P);let sl=0;const m=B.arm.m;for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&Math.abs(c.b.d[i]-m[0])+Math.abs(c.b.d[i+1]-m[1])+Math.abs(c.b.d[i+2]-m[2])<60)sl++;ok(sl>4,'the rig draws his plaid sleeves on the gun ('+sl+' px)')}
 P.ci=ci0;P._cr=null;P._crc=null;
 const z={x:P.x+200,y:P.y,t:15,ci:2,hp:50,mh:50,k:0,kx:0,ky:0,spm:1,ph:2,bn:'BILL',fa:Math.PI,cd:1.6,ab:2.2,tr:[]};zs.push(z);
 for(let i=0;i<20;i++)svUpd(z,ZT[15],1/60);ok(crBossOn(2)&&CRBP[2].z===z,'Bill the boss is drawn by the character system');
 const s0=CRBP[2]._cr;ok(s0&&s0.dir==4,'he faces where he aims (west, at the player)');
 CRX=0;ok(!crBossOn(2),'F8 (old art) puts the old boss sprite back');CRX=1;
 zs.splice(zs.indexOf(z),1);ok(!crBossOn(2),'a Bill no longer in play (run restarted) is not drawn by it');
 const z2=Object.assign({},z,{tr:[],fa:0});zs.push(z2);for(let i=0;i<20;i++)svUpd(z2,ZT[15],1/60);ok(CRBP[2].z===z2,'a new Bill takes over even while the old one still has health');zs.splice(zs.indexOf(z2),1);zs.push(z);
 z.hp=0;ok(!crBossOn(2),'a beaten Bill is no longer drawn by it');zs.splice(zs.indexOf(z),1)}
// Susie (survivor 3): an armless atlas (sundress, big bun), played and as a boss (force-field bubble)
{CRDEF.susie.px=globalThis.__susieAtlas;const B=CRDEF.susie,J3=B.j;
 ok(J3.cell[0]==32&&J3.cell[1]==46&&J3.dirs==8&&J3.idle==2&&J3.walk==8,'Susie: the same layout as Dave');
 ok(J3.dir.every(D=>D.shoulderY==26&&Math.abs(D.cx-16)<=1),'her shoulders are below her big head (row 26) and every direction stands on the anchor');
 const ci0=P.ci;P.ci=3;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Susie uses her new art');
 {const near=(d,i,m)=>Math.abs(d[i]-m[0])+Math.abs(d[i+1]-m[1])+Math.abs(d[i+2]-m[2])<30;const m=B.arm.m,{c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&near(c.b.d,i,m))pic++;
  const A=B.px;for(let y=0;y<46;y++)for(let x=0;x<32;x++){const i=((2*46+y)*A.w+x)*4;if(A.d[i+3]&&near(A.d,i,m))at++}
  ok(pic>at+4,'the rig draws her bare arms on the gun ('+(pic-at)+' more skin px than the atlas)')}
 {const c0=P.cur;P.cur=0;P.a=-Math.PI/2;P._cr=null;for(let i=0;i<40;i++)crTick(P,P.x,P.y,1/60);const up=crGunBehind(crSnap(P));
  P.a=Math.PI/2;P._cr=null;for(let i=0;i<40;i++)crTick(P,P.x,P.y,1/60);const dn=crGunBehind(crSnap(P));P.cur=c0;
  ok(up&&!dn,'aimed away her pistol (and its flash) is under her body; aimed at the camera it is over it')}
 P.ci=ci0;P._cr=null;P._crc=null;
 const z={x:P.x+200,y:P.y,t:15,ci:3,hp:50,mh:50,k:0,kx:0,ky:0,spm:1,ph:2,bn:'SUSIE',fa:Math.PI,cd:1.6,ab:2.2,tr:[]};zs.push(z);
 for(let i=0;i<20;i++)svUpd(z,ZT[15],1/60);ok(crBossOn(3)&&CRBP[3].z===z,'Susie the boss is drawn by the character system');
 const s0=CRBP[3]._cr;ok(s0&&s0.dir==4,'she faces where she aims (west, at the player)');
 {const n=ep.length;svShot(z,Math.PI,330,1.3);const b=ep[n],T=crBossTip(z);ok(b&&b.x==T.x&&b.y==T.y,'her shots start at her barrel tip, not her head');
  const fy=z.y+64*SVK/1.6*.45;ok(b&&b.y>fy-CRAY+CRDEF.susie.head,'the barrel tip is below her head rows');ep.length=n}
 CRX=0;{const n=ep.length;svShot(z,Math.PI,330,1.3);ok(ep[n].y==z.y-6,'with the old art the shot starts where it always did');ep.length=n}
 ok(CRX==0&&!crBossOn(3),'F8 (old art) puts her old boss sprite back');CRX=1;
 z.hp=0;ok(!crBossOn(3),'a beaten Susie is no longer drawn by it');zs.splice(zs.indexOf(z),1)}
// Tim (survivor 4): an armless atlas (great helm, tabard), armoured arms; as a boss his great sword goes in his hands
{CRDEF.tim.px=globalThis.__timAtlas;const B=CRDEF.tim,J4=B.j;
 ok(J4.cell[0]==40&&J4.cell[1]==50&&J4.dirs==8&&J4.idle==2&&J4.walk==8,'Tim: 8 directions, 2 standing and 8 walking frames, in a 40 x 50 cell (45 tall, Dec 14)');
 ok(J4.dir.every(D=>D.shoulderY==25&&Math.abs(D.cx-20)<=1.5),'his shoulders are under his helm (row 25) and every direction stands on the anchor');
 {const c0=P.ci,u0=P.cur;P.ci=4;P.cur=0;P.a=Math.PI;P._cr=null;for(let i=0;i<40;i++)crTick(P,P.x,P.y,1/60);const S0=crSnap(P);P.ci=c0;P.cur=u0;P._cr=null;P._crc=null;
  ok(S0.hold=='extend'&&S0.G[1]>=S0.oy+B.head+2,'aimed west his pistol is held below his helm (which covers held things down to its chin), not inside it')}
 const ci0=P.ci;P.ci=4;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Tim uses his new art');
 {const near=(d,i,m)=>Math.abs(d[i]-m[0])+Math.abs(d[i+1]-m[1])+Math.abs(d[i+2]-m[2])<12;const m=B.arm.m,{c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&near(c.b.d,i,m))pic++;
  const A=B.px;for(let y=0;y<46;y++)for(let x=0;x<32;x++){const i=((2*46+y)*A.w+x)*4;if(A.d[i+3]&&near(A.d,i,m))at++}
  ok(pic>at+4,'the rig draws his armoured arms on the gun ('+(pic-at)+' more steel px than the atlas)')}
 P.ci=ci0;P._cr=null;P._crc=null;
 const z={x:P.x+200,y:P.y,t:15,ci:4,hp:50,mh:50,k:0,kx:0,ky:0,spm:1,ph:2,bn:'TIM',fa:Math.PI,cd:1.6,ab:9,tr:[]};zs.push(z);
 for(let i=0;i<20;i++)svUpd(z,ZT[15],1/60);ok(crBossOn(4)&&CRBP[4].z===z,'Tim the boss is drawn by the character system');
 {const n=ep.length;svShot(z,Math.PI,330,1.3);const b=ep[n],T=crBossTip(z);ok(b&&b.x==T.x&&b.y==T.y,'his shots start at his barrel tip');ep.length=n}
 {const bp=CRBP[4],fy=z.y+40;svBody(4,z.x,fy,-1,0,1,Math.PI,{});const k1=crPic(bp).P0.key;ok(!bp.ng&&CRSWD==null,'with his gun out nothing is put away');
  svBody(4,z.x,fy,-1,0,1,Math.PI,{gun:false});const {P0}=crPic(bp);ok(bp.ng&&P0.key!=k1,'sword out: his gun is put away (its own picture)');
  ok(CRSWD&&CRSWD[0]==Math.round(z.x)-CRAX+P0.G[0]&&CRSWD[1]==Math.round(fy)-CRAY+P0.G[1],'the sword goes where his hands are');
  ok(CRSWD[2]===B&&P0.sw,'the sword is painted in his picture, held in his hands');
  {const dd=Q=>Math.hypot(Q.arms[0].H[0]-Q.arms[1].H[0],Q.arms[0].H[1]-Q.arms[1].H[1]);
   z.cs=1;svBody(4,z.x,fy,-1,0,1,Math.PI,{gun:false});const U=crPic(bp).P0;ok(bp.sw=='up'&&dd(U)<=2.5,'winding up: a high guard, both hands side by side on the handle ('+dd(U).toFixed(1)+' px apart)');
   ok(U.sw.G[1]<U.oy+U.J.dir[U.dir].shoulderY+1,'the high guard holds the handle at or above his shoulders');
   z.cs=3;z._swt=1;svBody(4,z.x,fy,-1,0,1,Math.PI,{gun:false});const W=crPic(bp).P0;ok(bp.sw=='low'&&W.sw.G[1]>W.oy+W.J.dir[W.dir].chestY+2,'after the swing: the sword carried low at his side');z._swt=-1;
   ok(Math.sin(W.sw.ks*Math.PI/32)>.3,'its point down toward the ground');z.cs=0}
  {const F=CRSWA[4],U=CRSWU[4],q={x:0,y:0,cs:1};const px=P.x,py=P.y,pd=P.dead;P.x=0;P.y=0;P.dead=0;const pl=typeof PL!='undefined'?PL:null;if(pl)PL=[P];
   U(q,1/60);q.cs=2;q.x=-100;const seen=[];for(let i=0;i<30;i++){q.x+=440/60;U(q,1/60);seen.push(F(q))}
   const first=seen.findIndex(v=>v!=='up');ok(first>0&&Math.abs(-100+440/60*(first+1))<20,'he holds the high guard through the dash until he passes the player');
   ok(seen.some(v=>v&&typeof v=='object')&&seen[seen.length-1]=='low','then swings down to the low carry');
   const r={x:0,y:300,cs:1};U(r,1/60);r.cs=2;for(let i=0;i<20;i++){r.x+=7;U(r,1/60)}ok(F(r)=='up','a dash that passes nobody keeps the guard');r.cs=3;U(r,1/60);ok(typeof F(r)=='object','and swings when the dash ends');
   P.x=px;P.y=py;P.dead=pd;if(pl)PL=pl}
  {const a0=bp.a;z.cs=1;bp.a=-Math.PI/2;for(let i=0;i<40;i++)crTick(bp,bp.x,bp.y,1/60);svBody(4,z.x,fy,-1,0,1,-Math.PI/2,{gun:false});const Q=crPic(bp).P0;
   ok(Q.sw&&Q.sw.back,'facing away the sword is behind him (never through his helm)');z.cs=0;bp.a=a0;for(let i=0;i<40;i++)crTick(bp,bp.x,bp.y,1/60)}
  svBody(4,z.x,fy,-1,0,1,Math.PI,{gun:false});svSword(z.x,fy-30,0,1);ok(CRSWD==null,'the sword uses that place once');
  {const r=crGunRot(CRSWORD,48);let n=0;for(let i=3;i<r.b.d.length;i+=4)if(r.b.d[i])n++;ok(n>150&&r.b.w==2*CRSWORD.R+1,'the pixel-art sword turns to any angle ('+n+' px raised)')}
  svBody(4,z.x,fy,-1,0,1,Math.PI,{});ok(!CRBP[4].ng,'putting the sword away brings the gun back')}
 CRX=0;ok(!crBossOn(4),'F8 (old art) puts his old boss sprite back');CRX=1;
 z.hp=0;ok(!crBossOn(4),'a beaten Tim is no longer drawn by it');zs.splice(zs.indexOf(z),1)}
// Robot (survivor 1): an armless atlas (boxy helmet, cyan visor), jointed steel arms; his laser pistol; as a boss his
// telescoping punch comes from his shoulders and goes behind him when he punches away from the camera
{CRDEF.robot.px=globalThis.__robotAtlas;const B=CRDEF.robot,J1=B.j;
 ok(J1.cell[0]==32&&J1.cell[1]==46&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Robot: the same layout as Dave');
 ok(J1.dir.every(D=>D.shoulderY==20&&Math.abs(D.cx-16)<=1),'his shoulders are at row 20 and every direction stands on the anchor');
 const ci0=P.ci,u0=P.cur;P.ci=1;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Robot uses his new art');
 ok(CLV()&&CLV().g=='#50dcff','his pistol still fires laser bolts');
 {const near=(d,i,m)=>Math.abs(d[i]-m[0])+Math.abs(d[i+1]-m[1])+Math.abs(d[i+2]-m[2])<6;const m=B.arm.m,{c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&near(c.b.d,i,m))pic++;
  const A=B.px;for(let y=0;y<46;y++)for(let x=0;x<32;x++){const i=((2*46+y)*A.w+x)*4;if(A.d[i+3]&&near(A.d,i,m))at++}
  ok(pic>at+4,'the rig draws his steel arms on the gun ('+(pic-at)+' more arm px than the atlas)')}
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null;
 const z={x:P.x+200,y:P.y,t:15,ci:1,hp:50,mh:50,k:0,kx:0,ky:0,spm:1,ph:2,bn:'ROBOT',fa:Math.PI,cd:1.6,ab:9,tr:[]};zs.push(z);
 for(let i=0;i<20;i++)svUpd(z,ZT[15],1/60);ok(crBossOn(1)&&CRBP[1].z===z,'Robot the boss is drawn by the character system');
 {const n=ep.length;svShot(z,Math.PI,330,1.3);const b=ep[n],T=crBossTip(z);ok(b&&b.x==T.x&&b.y==T.y,'his shots start at his barrel tip');ep.length=n}
 {const h=64*SVK/1.6,fy=z.y+h*.45,sp=svPunch,sb=svBody,seen=[];svPunch=function(){seen.push('p');return sp.apply(this,arguments)};svBody=function(){seen.push('b');return sb.apply(this,arguments)};
  try{ok(svPunchAt(z,fy,0,1,h)[1]==fy-23,'the punch comes from his shoulders (23 px above his feet), not his chin');
   z.ps=2;z.ext=.5;z.rch=200;z.fa=0;svDraw(z);ok(seen.join('')=='bp','punching sideways the arm is drawn over him');
   z.fa=-Math.PI/2;seen.length=0;svDraw(z);ok(seen.join('')=='pb','punching away from the camera it is drawn behind him');
   ok(SVPC[1].arm=='#'+B.jacket.map(v=>v.toString(16).padStart(2,'0')).join(''),'the arm is the colour of his plating');
   CRX=0;ok(svPunchAt(z,fy,0,1,h)[1]==fy-h*.58,'the old sprite keeps its old punch');CRX=1}
  finally{svPunch=sp;svBody=sb;z.ps=0;z.ext=0;z.fa=Math.PI}}
 CRX=0;ok(!crBossOn(1),'F8 (old art) puts his old boss sprite back');CRX=1;
 z.hp=0;ok(!crBossOn(1),'a beaten Robot is no longer drawn by it');zs.splice(zs.indexOf(z),1)}
// Penny (survivor 15, Hometown Market's boss): an armless atlas in a 44 px wide cell (her ponytail), green shirt-sleeved arms
{CRDEF.penny.px=globalThis.__pennyAtlas;const B=CRDEF.penny,J1=B.j;
 ok(J1.cell[0]==44&&J1.cell[1]==46&&J1.anchor[0]==22&&J1.anchor[1]==44&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Penny: Dave layout in a wider cell, feet on its middle');
 ok(J1.dir.every(D=>D.shoulderY==27&&Math.abs(D.cx-22)<=1.5),'her shoulders are at row 27 and every direction stands on the anchor');
 {let edge=0;const A=B.px;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<46;y++)for(const x of[0,43]){if(A.d[((d*46+y)*A.w+c*44+x)*4+3])edge++}ok(edge==0,'her ponytail fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=15;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Penny uses her new art');
 {const near=(d,i,m)=>Math.abs(d[i]-m[0])+Math.abs(d[i+1]-m[1])+Math.abs(d[i+2]-m[2])<6;const m=B.arm.m,{c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&near(c.b.d,i,m))pic++;
  const A=B.px;for(let y=0;y<46;y++)for(let x=0;x<44;x++){const i=((2*46+y)*A.w+x)*4;if(A.d[i+3]&&near(A.d,i,m))at++}
  ok(pic>at+4,'the rig draws her arms on the gun ('+(pic-at)+' more arm px than the atlas)')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null;
 const z={x:P.x+200,y:P.y,t:15,ci:15,hp:50,mh:50,k:0,kx:0,ky:0,spm:1,ph:2,bn:'PENNY',fa:Math.PI,cd:1.6,ab:9,sk:9,tr:[]};zs.push(z);
 for(let i=0;i<20;i++)svUpd(z,ZT[15],1/60);ok(crBossOn(15)&&CRBP[15].z===z,'Penny the boss is drawn by the character system');
 {const n=ep.length;svShot(z,Math.PI,330,1.3);const b=ep[n],T=crBossTip(z);ok(b&&b.x==T.x&&b.y==T.y,'her shots start at her barrel tip');ep.length=n}
 CRX=0;ok(!crBossOn(15),'F8 (old art) puts her old boss sprite back');CRX=1;
 z.hp=0;ok(!crBossOn(15),'a beaten Penny is no longer drawn by it');zs.splice(zs.indexOf(z),1)}
// The Mayor (survivor 16, Main Street's boss): an armless atlas that came with 7 rows (North-West is North-East mirrored);
// as a boss: drawn by the rig in his second phase, and up on City Hall's roof (crStill) during the car chase
{CRDEF.mayor.px=globalThis.__mayorAtlas;const B=CRDEF.mayor,J1=B.j,A=B.px;
 ok(J1.cell[0]==32&&J1.cell[1]==52&&J1.anchor[1]==50&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'the Mayor: Dave layout in a taller cell, feet 2 rows from its bottom');
 ok(J1.dir.every(D=>D.shoulderY==26&&Math.abs(D.cx-16)<=1),'his shoulders are at row 26 and every direction stands on the anchor');
 {const top=(I,W,H,d)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(I.d[((d*H+y)*I.w+x)*4+3])return y;return H};let m=0,dv=0;for(let d=0;d<8;d++){m+=50-top(A,32,52,d);dv+=44-top(globalThis.__daveAtlas||{d:[],w:0},32,46,d)}
  ok(m/8>dv/8+1&&m/8<dv/8+4,'he stands a little taller than Dave ('+(m/8).toFixed(1)+' px against '+(dv/8).toFixed(1)+')')}
 {let same=0,all=0;for(let c=0;c<10;c++)for(let y=0;y<52;y++)for(let x=0;x<32;x++){const i=((5*52+y)*A.w+c*32+x)*4,j=((7*52+y)*A.w+c*32+31-x)*4;all++;if(A.d[i+3]==A.d[j+3]&&A.d[i]==A.d[j]&&A.d[i+1]==A.d[j+1]&&A.d[i+2]==A.d[j+2])same++}
  ok(same==all,'his North-West row is his North-East row mirrored')}
 const ci0=P.ci,u0=P.cur;P.ci=16;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing the Mayor uses his new art');
 {const near=(d,i,m)=>Math.abs(d[i]-m[0])+Math.abs(d[i+1]-m[1])+Math.abs(d[i+2]-m[2])<6;const m=B.arm.m,{c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&near(c.b.d,i,m))pic++;
  for(let y=0;y<52;y++)for(let x=0;x<32;x++){const i=((2*52+y)*A.w+x)*4;if(A.d[i+3]&&near(A.d,i,m))at++}
  ok(pic>at+4,'the rig draws his suit sleeves on the gun ('+(pic-at)+' more arm px than the atlas)')}
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null;
 const z={x:P.x+200,y:P.y,t:15,ci:16,hp:50,mh:50,k:0,kx:0,ky:0,spm:1,ph:2,bn:'THE MAYOR',fa:Math.PI,cd:1.6,ab:9,tr:[]};zs.push(z);
 for(let i=0;i<20;i++)svUpd(z,ZT[15],1/60);ok(crBossOn(16)&&CRBP[16].z===z,'the Mayor on foot is drawn by the character system');
 {const n=ep.length;svShot(z,Math.PI,330,1.3);const b=ep[n],T=crBossTip(z);ok(b&&b.x==T.x&&b.y==T.y,'his shots start at his barrel tip');ep.length=n}
 z.tk=1;ok(!crBossOn(16),'in his police car the rig does not draw his body');z.tk=0;
 {const di=X.drawImage;let n=0;X.drawImage=function(){n++;return di.apply(this,arguments)};let r;try{r=crStill(16,'roof',P.x,P.y-80,0)}finally{X.drawImage=di}
  ok(r===true,'on City Hall roof he is drawn by the rig too');CRX=0;ok(crStill(16,'roof',P.x,P.y-80,0)===false,'F8 (old art) puts his old roof sprite back');CRX=1}
 z.hp=0;ok(!crBossOn(16),'a beaten Mayor is no longer drawn by it');zs.splice(zs.indexOf(z),1)}
// how fast each survivor's legs move: Dave's 54 px per walk cycle is the reference and stays; ChatGPT's walk rows step more
// often than Dave's, so the others walk further per cycle (slower legs); each is a Game Balance setting (Walk)
{ok(CRCYC[0]==54,'Dave still takes 54 px per walk cycle');
 const slow=['bill','susie','tim','robot','penny','mayor'].filter(k=>!(CRCYC[CRDEF[k].ci]>CRCYC[0]));ok(slow.length==0,'the others move their legs slower than at Dave\\'s cycle'+(slow.length?' (not: '+slow.join(', ')+')':''));
 balInit();const ids=Object.keys(CRDEF).map(k=>'wk'+CRDEF[k].ci).filter(id=>!BALM[id]);ok(ids.length==0,'every survivor has a step length slider in Game Balance'+(ids.length?' (missing: '+ids.join(', ')+')':''));
 {const mis=Object.keys(CRDEF).map(k=>'br'+CRDEF[k].ci).filter(id=>!BALM[id]);ok(mis.length==0,'every survivor has a brightness slider in Game Balance'+(mis.length?' (missing: '+mis.join(', ')+')':''));
  const fD={ci:0,px:{w:1,h:1,d:new Uint8ClampedArray([100,80,60,255])}},o0=CRBR[0];ok(crImg(fD,0)===fD.px,'brightness 100 leaves the atlas as it is');
  CRBR[0]=50;const h=crImg(fD,0);ok(h.d[0]==50&&h.d[1]==40&&h.d[2]==30&&h.d[3]==255,'brightness 50 halves the atlas colours');ok(crBrC([100,80,60],crBr(fD)).join()=='50,40,30','and the arm and hand colours');
  ok(fD.px.d[0]==100,'the original atlas is kept');CRBR[0]=o0}
 const p={ci:3,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0},q={ci:0,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};
 for(let i=0;i<20;i++){for(const r of[p,q]){r.x+=2;crTick(r,r.x-2,r.y,1/60)}}ok(Math.abs(crS(p).ph*CRCYC[3]-crS(q).ph*54)<1e-6,'the walk cycle length sets how fast the legs move')}
// Rebecca (survivor 20, a starting survivor): an armless atlas with 9 columns (2 standing, 7 walking) in a 44 x 50 cell
{CRDEF.rebecca.px=globalThis.__rebeccaAtlas;const B=CRDEF.rebecca,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Rebecca: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==29&&Math.abs(D.cx-22)<=3),'her shoulders are at row 29 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'her curls fit inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=20;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Rebecca uses her new art');
 {const near=(d,i,m)=>Math.abs(d[i]-m[0])+Math.abs(d[i+1]-m[1])+Math.abs(d[i+2]-m[2])<6;const m=B.arm.fm,{c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&near(c.b.d,i,m))pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((2*50+y)*A.w+x)*4;if(A.d[i+3]&&near(A.d,i,m))at++}
  ok(pic>at+2,'the rig draws her bare forearms on the gun ('+(pic-at)+' more arm px than the atlas)')}
 {const p={ci:20,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking she steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Bret (survivor 22, a starting survivor): an armless atlas with 9 columns (2 standing, 7 walking) in a 44 x 50 cell; rolled sleeves
{CRDEF.bret.px=globalThis.__bretAtlas;const B=CRDEF.bret,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Bret: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==25&&Math.abs(D.cx-22)<=3),'his shoulders are at row 25 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'his hair fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=22;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Bret uses his new art');
 {const near=(d,i,m)=>Math.abs(d[i]-m[0])+Math.abs(d[i+1]-m[1])+Math.abs(d[i+2]-m[2])<6;const m=B.arm.fore.m,{c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&near(c.b.d,i,m))pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((2*50+y)*A.w+x)*4;if(A.d[i+3]&&near(A.d,i,m))at++}
  ok(pic>at+2,'the rig draws his bare forearms below the rolled sleeves ('+(pic-at)+' more arm px than the atlas)')}
 {const p={ci:22,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Darren (survivor 24, a starting survivor): an armless atlas with 10 columns (2 standing, 8 walking; his third: lighter boots, legs apart), 44 x 50 cell
{CRDEF.darren.px=globalThis.__darrenAtlas;const B=CRDEF.darren,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Darren: 8 directions, 2 standing and 8 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==21&&Math.abs(D.cx-22)<=3),'his shoulders are at row 21 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=24;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Darren uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his arms in hoodie sleeves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:24,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking he steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Jack (survivor 25, a starting survivor): an armless atlas whose 10th column copies the 4th, so 9 used (2 standing, 7 walking), 44 x 50 cell
{CRDEF.jack.px=globalThis.__jackAtlas;const B=CRDEF.jack,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Jack: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==24&&Math.abs(D.cx-22)<=3),'his shoulders are at row 24 (legs 2 rows longer, Dec 15) and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=25;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Jack uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his arms in hoodie sleeves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:25,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Sora (survivor 26, a starting survivor): an armless atlas whose 10th column copies the 4th, so 9 used (2 standing, 7 walking), 44 x 50 cell
{CRDEF.sora.px=globalThis.__soraAtlas;const B=CRDEF.sora,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Sora: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==27&&Math.abs(D.cx-22)<=3),'her shoulders are at row 27 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=26;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Sora uses her new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds her bare arms and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:26,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking she steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Steve (survivor 6, the alien): an armless atlas, 10 columns (2 standing, 8 walking), 44 x 50 cell
{CRDEF.steve.px=globalThis.__steveAtlas;const B=CRDEF.steve,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Steve: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==26&&Math.abs(D.cx-22)<=3),'his shoulders are at row 26 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=6;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Steve uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his suit sleeves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:6,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking he steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Abigail (survivor 10): an armless atlas, 9 columns (2 standing, 7 walking), 44 x 50 cell
{CRDEF.abigail.px=globalThis.__abigailAtlas;const B=CRDEF.abigail,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Abigail: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==31&&Math.abs(D.cx-22)<=3),'her shoulders are at row 31 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'she fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=10;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Abigail uses her new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds her sleeves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:10,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking she steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Officer Ray (survivor 9): an armless atlas whose 10th column stands again, so 9 used (2 standing, 7 walking), 44 x 50 cell
{CRDEF.ray.px=globalThis.__rayAtlas;const B=CRDEF.ray,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Officer Ray: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==27&&Math.abs(D.cx-22)<=3),'his shoulders are at row 27 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=9;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Officer Ray uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his sleeves and forearms and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:9,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Dr. Watts (survivor 19): an armless atlas whose rows start with his back (converter rowOrder), 9 columns (2 standing, 7 walking), 44 x 52 cell
{CRDEF.watts.px=globalThis.__wattsAtlas;const B=CRDEF.watts,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==52&&J1.anchor[0]==22&&J1.anchor[1]==50&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Dr. Watts: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==32&&Math.abs(D.cx-22)<=3),'his shoulders are at row 32 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<52;y++)for(const x of[0,43]){if(A.d[((d*52+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*52)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=19;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Dr. Watts uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<52;y++)for(let x=0;x<44;x++){const i=((0*52+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his coat sleeves and gloves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:19,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Buck (survivor 18): an armless atlas on black (converter bg black) whose rows start with his front (rowOrder), 9 columns (2 standing, 7 walking), 44 x 50 cell
{CRDEF.buck.px=globalThis.__buckAtlas;const B=CRDEF.buck,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Buck: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==24&&Math.abs(D.cx-22)<=3),'his shoulders are at row 24 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=18;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Buck uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his jersey sleeves and arm sleeves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:18,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Ken (survivor 17): an armless atlas on black (bg black, rowOrder, cropW), 9 columns (2 standing, 7 walking), 44 x 50 cell
{CRDEF.ken.px=globalThis.__kenAtlas;const B=CRDEF.ken,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Ken: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==23&&Math.abs(D.cx-22)<=3),'his shoulders are at row 23 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=17;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Ken uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his leather sleeves and gloves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:17,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Charles (survivor 5, the bigfoot): an armless atlas on black (bg black, rowOrder), 10 columns (2 standing, 8 walking), 44 x 50 cell
{CRDEF.charles.px=globalThis.__charlesAtlas;const B=CRDEF.charles,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Charles: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==24&&Math.abs(D.cx-22)<=3),'his shoulders are at row 24 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=5;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Charles uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+10,'aiming sideways, the rig adds his furry arms and the gun (over his wide body, so fewer new pixels; '+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:5,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking he steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Kirk (survivor 7): an armless atlas on black (bg black, rowOrder), 10 columns (2 standing, 8 walking), 44 x 50 cell
{CRDEF.kirk.px=globalThis.__kirkAtlas;const B=CRDEF.kirk,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Kirk: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==25&&Math.abs(D.cx-22)<=3),'his shoulders are at row 25 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=7;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Kirk uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+10,'aiming sideways, the rig adds his sleeves and the gun (black over his black tunic, so fewer new pixels; '+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:7,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking he steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Scoops (survivor 13): an armless atlas, 9 columns (2 standing, 7 walking) and a cut-off tenth (cropW), 44 x 50 cell
{CRDEF.scoops.px=globalThis.__scoopsAtlas;const B=CRDEF.scoops,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Scoops: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==26&&Math.abs(D.cx-22)<=3),'his shoulders are at row 26 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=13;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Scoops uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+12,'aiming sideways, the rig adds his short sleeves and forearms and the gun (partly over his white shirt; '+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:13,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Chief Mac (survivor 14): an armless atlas on black whose front-left and back-right are mirrors (skipRows, fill), 9 columns (2 standing, 7 walking), 44 x 50 cell
{CRDEF.mac.px=globalThis.__macAtlas;const B=CRDEF.mac,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Chief Mac: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==29&&Math.abs(D.cx-22)<=3),'his shoulders are at row 29 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=14;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Chief Mac uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his coat sleeves and gloves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:14,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Charles (survivor 5, the bigfoot): an armless atlas on black (bg black, rowOrder), 10 columns (2 standing, 8 walking), 44 x 50 cell
{CRDEF.charles.px=globalThis.__charlesAtlas;const B=CRDEF.charles,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Charles: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==24&&Math.abs(D.cx-22)<=3),'his shoulders are at row 24 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=5;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Charles uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+10,'aiming sideways, the rig adds his furry arms and the gun (over his wide body, so fewer new pixels; '+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:5,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking he steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Kirk (survivor 7): an armless atlas on black (bg black, rowOrder), 10 columns (2 standing, 8 walking), 44 x 50 cell
{CRDEF.kirk.px=globalThis.__kirkAtlas;const B=CRDEF.kirk,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Kirk: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==25&&Math.abs(D.cx-22)<=3),'his shoulders are at row 25 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=7;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Kirk uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+10,'aiming sideways, the rig adds his sleeves and the gun (black over his black tunic, so fewer new pixels; '+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:7,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking he steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Scoops (survivor 13): an armless atlas, 9 columns (2 standing, 7 walking) and a cut-off tenth (cropW), 44 x 50 cell
{CRDEF.scoops.px=globalThis.__scoopsAtlas;const B=CRDEF.scoops,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Scoops: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==26&&Math.abs(D.cx-22)<=3),'his shoulders are at row 26 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=13;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Scoops uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+12,'aiming sideways, the rig adds his short sleeves and forearms and the gun (partly over his white shirt; '+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:13,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Rusty (survivor 12): an armless atlas on black with four views standing in for eight (rowOrder), 9 columns (2 standing, 7 walking), 44 x 50 cell
{CRDEF.rusty.px=globalThis.__rustyAtlas;const B=CRDEF.rusty,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Rusty: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==25&&Math.abs(D.cx-22)<=3),'his shoulders are at row 25 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=12;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Rusty uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his coverall sleeves and hands and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:12,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Charles (survivor 5, the bigfoot): an armless atlas on black (bg black, rowOrder), 10 columns (2 standing, 8 walking), 44 x 50 cell
{CRDEF.charles.px=globalThis.__charlesAtlas;const B=CRDEF.charles,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Charles: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==24&&Math.abs(D.cx-22)<=3),'his shoulders are at row 24 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=5;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Charles uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+10,'aiming sideways, the rig adds his furry arms and the gun (over his wide body, so fewer new pixels; '+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:5,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking he steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Kirk (survivor 7): an armless atlas on black (bg black, rowOrder), 10 columns (2 standing, 8 walking), 44 x 50 cell
{CRDEF.kirk.px=globalThis.__kirkAtlas;const B=CRDEF.kirk,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Kirk: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==25&&Math.abs(D.cx-22)<=3),'his shoulders are at row 25 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=7;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Kirk uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+10,'aiming sideways, the rig adds his sleeves and the gun (black over his black tunic, so fewer new pixels; '+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:7,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking he steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Scoops (survivor 13): an armless atlas, 9 columns (2 standing, 7 walking) and a cut-off tenth (cropW), 44 x 50 cell
{CRDEF.scoops.px=globalThis.__scoopsAtlas;const B=CRDEF.scoops,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Scoops: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==26&&Math.abs(D.cx-22)<=3),'his shoulders are at row 26 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=13;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Scoops uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+12,'aiming sideways, the rig adds his short sleeves and forearms and the gun (partly over his white shirt; '+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:13,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking he steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera his gun goes behind him');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Heather (survivor 27, a starting survivor): an armless atlas whose 10th column repeats the 9th, so 9 used (2 standing, 7 walking), 44 x 50 cell
{CRDEF.heather.px=globalThis.__heatherAtlas;const B=CRDEF.heather,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==7,'Heather: 8 directions, 2 standing and 7 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==28&&Math.abs(D.cx-22)<=3),'her shoulders are at row 28 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<9;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'he fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=27;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Heather uses her new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds her jacket sleeves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:27,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*7|0)}ok(seen.size==7,'walking she steps through all 7 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Leah (survivor 21, a starting survivor): an armless atlas with 10 columns (2 standing, 8 walking) in a 44 x 50 cell
{CRDEF.leah.px=globalThis.__leahAtlas;const B=CRDEF.leah,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Leah: 8 directions, 2 standing and 8 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==28&&Math.abs(D.cx-22)<=3),'her shoulders are at row 28 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'her buns fit inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=21;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Leah uses her new art');
 {const near=(d,i,m)=>Math.abs(d[i]-m[0])+Math.abs(d[i+1]-m[1])+Math.abs(d[i+2]-m[2])<6;const m=B.arm.fm,{c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&near(c.b.d,i,m))pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((2*50+y)*A.w+x)*4;if(A.d[i+3]&&near(A.d,i,m))at++}
  ok(pic>at+2,'the rig draws her black sleeves on the gun ('+(pic-at)+' more arm px than the atlas)')}
 {const p={ci:21,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking she steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// John (survivor 28, a starting survivor): an armless atlas with 10 columns (2 standing, 8 walking) in a 44 x 50 cell
{CRDEF.john.px=globalThis.__johnAtlas;const B=CRDEF.john,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'John: 8 directions, 2 standing and 8 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==27&&Math.abs(D.cx-22)<=3),'his shoulders are at row 27 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'his hair fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=28;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing John uses his new art');
 {P.a=0;P._cr=null;P._crc=null;const {c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3])pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3])at++}
  ok(pic>at+20,'aiming sideways, the rig adds his arms in hoodie sleeves and the gun ('+(pic-at)+' more px than the armless frame)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:28,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking he steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// Cassie (survivor 23, a starting survivor): an armless atlas (see-through background, flattened) with 10 columns (2 standing, 8 walking) in a 44 x 50 cell; short sleeves
{CRDEF.cassie.px=globalThis.__cassieAtlas;const B=CRDEF.cassie,J1=B.j,A=B.px;
 ok(J1.cell[0]==44&&J1.cell[1]==50&&J1.anchor[0]==22&&J1.anchor[1]==48&&J1.dirs==8&&J1.idle==2&&J1.walk==8,'Cassie: 8 directions, 2 standing and 8 walking frames, feet on the anchor');
 ok(J1.dir.every(D=>D.shoulderY==26&&Math.abs(D.cx-22)<=3),'her shoulders are at row 26 and every direction stands near the anchor');
 {let edge=0;for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let y=0;y<50;y++)for(const x of[0,43]){if(A.d[((d*50+y)*A.w+c*44+x)*4+3])edge++}for(let c=0;c<10;c++)for(let d=0;d<8;d++)for(let x=0;x<44;x++)if(A.d[((d*50)*A.w+c*44+x)*4+3])edge++;ok(edge==0,'her bun fits inside the cell')}
 const ci0=P.ci,u0=P.cur;P.ci=23;P.cur=0;P.a=Math.PI/2;P._cr=null;P._crc=null;ok(crOn(P)&&crDef(P)===B,'playing Cassie uses her new art');
 {const near=(d,i,m)=>Math.abs(d[i]-m[0])+Math.abs(d[i+1]-m[1])+Math.abs(d[i+2]-m[2])<6;P.a=0;P._cr=null;P._crc=null;const m=B.arm.fore.m,{c}=crPic(P);let pic=0,at=0;
  for(let i=0;i<c.b.d.length;i+=4)if(c.b.d[i+3]&&near(c.b.d,i,m))pic++;
  for(let y=0;y<50;y++)for(let x=0;x<44;x++){const i=((0*50+y)*A.w+x)*4;if(A.d[i+3]&&near(A.d,i,m))at++}
  ok(pic>at+2,'aiming sideways, the rig draws her bare forearms below the short sleeves ('+(pic-at)+' more arm px than the atlas)')}
 P.a=Math.PI/2;P._cr=null;P._crc=null;
 {const p={ci:23,v:0,x:0,y:0,a:0,cur:0,mv:1,fk:0,rl:0,inv:0};const seen=new Set();for(let i=0;i<200;i++){p.x+=2;crTick(p,p.x-2,p.y,1/60);seen.add(crS(p).ph*8|0)}ok(seen.size==8,'walking she steps through all 8 walk frames')}
 P.a=-Math.PI/2;P._cr=null;P._crc=null;ok(crGunBehind(crSnap(P)),'aimed away from the camera her gun goes behind her');
 P.ci=ci0;P.cur=u0;P._cr=null;P._crc=null}
// balance guardrails the art work must not touch
ok(ZWN.b==22&&ZPACE.s0==.5&&ZT[0].sp==65&&ZT[2].hp==8&&ZT[4].hp==6.5,'balance unchanged (waves 22, 0.5 s spawns, Walker 65, Brute 8, Splitter 6.5)');
`, { html });
console.log('TOTAL fails', pre.length + errs.length);
