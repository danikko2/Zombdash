// Zombie looks (chars/zombie-looks.js, chars/zombie-parts.js): zombies built from parts and baked once.
// Checks that looks are dealt by seed (the same seed, the same zombies), vary inside a wave, bake into complete frames
// in every direction, leave the zombie's game numbers alone, and that the old sprites still work when switched back.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
setGM('f');mapId=0;sel=0;start();BRK=null;
{
 // dealing: Walkers get a look, other types don't
 const z=mk(0,P.x+80,P.y),r=mk(3,P.x+80,P.y);
 ok(z.lk!=null&&ZLLOOK[z.lk],'a new Walker gets a look ('+z.lk+')');
 ok(r.lk==null,'types without looks yet (type 3) keep the old sprite');
 // the same seed and wave give the same list; another seed another one
 ZLSEED=12345;ZLW=null;const a=zlWave(0).looks.slice();ZLW=null;const b=zlWave(0).looks.slice();ZLSEED=999;ZLW=null;const c=zlWave(0).looks.slice();
 ok(a.join()==b.join(),'the same seed gives the same looks (every player sees the same zombies)');
 ok(a.join()!=c.join(),'another run seed gives other looks');
 ok(new Set(a).size==a.length&&a.length==ZLN,'a wave deals '+ZLN+' different looks');
 // the deck: no look twice in a row, every look used before any repeats
 ZLSEED=12345;ZLW=null;const seen=[];for(let i=0;i<ZLN;i++)seen.push(zlDeal(0));
 ok(new Set(seen).size==ZLN,'the first '+ZLN+' Walkers of a wave all look different');
 // game numbers untouched
 const z2=mk(0,0,0),hp0=ZT[0].hp*zHpK(wave)*(S.df?1.8:1)*ZMP();ok(Math.abs(z2.hp-hp0)<1e-9&&ZT[0].r==8&&Object.keys(z2).sort().join()=='hp,k,kx,ky,lk,m0,spm,t,x,y','a look adds only z.lk: no health, size or speed change');
 // baking: every direction and frame has a figure standing on the feet row
 const L=ZLLOOK[a[0]],E=zlBake(L);let empty=0,feet=0;
 for(let r=0;r<ZLD5.length;r++)for(let c=0;c<ZLCOLS;c++){let n=0,low=0;for(let y=0;y<ZLCH;y++)for(let x=0;x<ZLBW;x++){const i=((r*ZLCH+y)*E.buf.w+c*ZLBW+x)*4;if(E.buf.d[i+3]){n++;if(y>=41)low++}}if(n<300)empty++;if(!low)feet++}
 ok(!empty,'every baked frame (5 directions x '+ZLCOLS+') has a whole figure');
 ok(!feet,'every frame stands on the ground row');
 // no gaps between head and torso or torso and legs: the middle column is solid from the chin to the belt
 let gap=0;for(let r=0;r<ZLD5.length;r++)for(let c=0;c<ZLCOLS;c++)for(let y=15;y<=30;y++){let any=0;for(let x=12+ZLBP;x<=20+ZLBP;x++){const i=((r*ZLCH+y)*E.buf.w+c*ZLBW+x)*4;if(E.buf.d[i+3])any=1}if(!any)gap++}
 ok(!gap,'no see-through gap between head, torso and legs in any frame');
 // bake time
 const t0=Date.now();for(let i=0;i<3;i++)zlBake(ZLLOOK[a[i+1]]);const ms=(Date.now()-t0)/3;
 ok(ms<120,'a look bakes in '+ms.toFixed(1)+' ms (headless)');
 // every atlas body stands the same height in all 5 directions (Dec 8: the hoodie and blonde bodies grew and shrank)
 {const bad=[];for(const id in ZLP.body){if(/^crawl_/.test(id))continue;const B=ZLP.body[id];const tops=ZLD5.map(dk=>B[dk].rows.findIndex(r=>/[^.]/.test(r)));if(Math.max(...tops)-Math.min(...tops)>0)bad.push(id+':'+tops)}
  ok(!bad.length,'every atlas body has its head at the same height in every direction '+bad.join(' '))}
 // garments: every choice is a ramp or the body itself, a recolour changes only that garment, the sleeves follow theirs
 {const bad=[];for(const o in ZLOUT){const O=ZLOUT[o];if(!O.garb)continue;for(const g in O.garb){if(!(ZLRAMP.garb[O.body]||{})[g])bad.push(o+' '+g+' not marked');for(const c of O.garb[g])if(c!=O.body&&!(g=='hair'?ZLRAMP.hair:ZLRAMP.cloth)[c])bad.push(o+' '+g+' '+c)}}
  ok(!bad.length,'every garment colour choice exists '+bad.join(', '));
  const L0={t:0,skin:'walker',sex:'m',body:'walker_m_b',sleeve:1,hair:'walker_m_b',topC:'walker_m_b',top2C:'white',bot:'jeans',botC:'walker_m_b',shoe:'walker_m_b',belt:'brown',arms:'both',mouth:'open',slg:'flannel',garb:{hat:'walker_m_b',flannel:'walker_m_b',vest:'walker_m_b'}};
  const L1=Object.assign({},L0,{garb:{hat:'navy',flannel:'walker_m_b',vest:'walker_m_b'}}),M0=zlMap(L0),M1=zlMap(L1),GB=ZLRAMP.garb.walker_m_b;
  const ch=Object.keys(M0).filter(k=>String(M0[k])!=String(M1[k]));
  ok(ch.length&&ch.every(k=>k in GB.hat)&&Object.keys(GB.hat).every(k=>ch.includes(k)),'a navy hat recolours the hat and nothing else');
  const nh=zlHsl(M1[Object.keys(GB.hat)[0]]),nv=zlHsl(ZLRAMP.cloth.navy[1]);ok(Math.abs(nh[0]-nv[0])<.02,'the hat takes the navy hue');
  ok(zlKey(L0)!=zlKey(L1),'garment colours are part of the look key');
  const f0=zlFrame(L0,'S','idle',0,2),f1=zlFrame(Object.assign({},L0,{garb:{hat:'walker_m_b',flannel:'navy',vest:'walker_m_b'}}),'S','idle',0,2);let dif=0;for(let i=0;i<f0.d.length;i+=4)if(f0.d[i]!=f1.d[i])dif++;
  ok(dif>60,'a navy flannel changes the front view, sleeves too ('+dif+' px)');
  ok(Object.keys(ZLRAMP.garb.walker_f_c).join()=='hair'&&Object.keys(ZLOUT.f_c.garb).join()=='hair','the nurse scrubs never change colour, only her hair')}
 // the Runner: a look of its own type (red skin, the same outfits), running, game numbers untouched
 {const sv=ZLTYPE[1];delete ZLTYPE[1];const r0=mk(1,0,0);ZLTYPE[1]=sv;const r1=mk(1,0,0);
  ok(r1.lk!=null&&ZLLOOK[r1.lk].skin=='runner'&&ZLLOOK[r1.lk].t==1,'a new Runner gets a red-skinned look');
  ok(Object.keys(r1).filter(k=>k!='lk').sort().join()==Object.keys(r0).sort().join()&&r1.hp==r0.hp&&ZT[1].r==7&&ZT[1].sp==95,'a Runner look adds only z.lk: no health, size or speed change');
  const RL=Object.assign({},ZLLOOK[r1.lk]),WL=Object.assign({},RL,{t:0,skin:'walker'});
  const fr=(L,f)=>zlFrame(L,'E','walk',f,8),same=(A,B)=>{for(let i=0;i<A.d.length;i++)if(A.d[i]!=B.d[i])return false;return true};
  let diff=0;for(let f=0;f<8;f++)if(!same(fr(RL,f),fr(WL,f)))diff++;ok(diff==8,'every run frame differs from the walk');
  const skinOf=L=>{const b=zlFrame(L,'S','idle',0,2);let n=0;for(let i=0;i<b.d.length;i+=4)if(b.d[i+3]&&b.d[i]>b.d[i+1]+50)n++;return n};
  ok(skinOf(RL)>skinOf(WL)+40,'the Runner is red (red pixels '+skinOf(RL)+' vs '+skinOf(WL)+')');
  // the lean: in the side view the head is ahead of where the walker's is, the waist is not
  const top=b=>{for(let y=0;y<46;y++)for(let x=31;x>=0;x--)if(b.d[(y*32+x)*4+3])return x;return -1};
  ok(top(fr(RL,0))>top(fr(WL,0)),'the Runner leans into the run');
  ok(zlKey(RL)!=zlKey(WL),'Runner and Walker looks are baked apart')}
 // dead bodies: a kill leaves the body in its own look, aged by game time, capped, cleared by a new game
 {ZLDEAD.L=[];const z=mk(0,P.x+60,P.y);zs.push(z);zlGet(z.lk,performance.now());const k0=kills;hurt(z,1e9,200,0);
  ok(kills==k0+1&&ZLDEAD.L.length==1&&ZLDEAD.L[0].lk==z.lk,'a killed Walker leaves its body, in its own look');
  ok(ZLDEAD.L[0].way=='front'||ZLDEAD.L[0].way=='stumble'||(ZLDEAD.L[0].dx>0.3&&ZLDEAD.L[0].sd==1),'it falls back, away from the hit (or collapses or stumbles forward on purpose)');
  ok(ZLBLOOD.D.length>=ZLBLOOD.kill,'the kill sprays blood ('+ZLBLOOD.D.length+' drops)');for(let i=0;i<120;i++)zlBloodUpd(1/60);ok(ZLBLOOD.D.length==0&&ZLBLOOD.S.length>=ZLBLOOD.kill,'the drops land as splats on the ground');
  const b=mk(3,P.x+60,P.y);zs.push(b);hurt(b,1e9,0,0);ok(ZLDEAD.L.length==1,'a type without looks (type 3) leaves no body');
  const t0=ZLDEAD.now;upd(1/60);ok(Math.abs(ZLDEAD.now-t0-1/60)<1e-9,'bodies age with the game clock');
  zlDeadDraw();ok(ZLDEAD.L.length==1,'a fresh body stays');
  ZLDEAD.now+=ZLDEAD.L[0].dur+ZLDEAD.life+ZLDEAD.brk*.5;zlDeadDraw();ok(ZLDEAD.L.length==1&&ZLDEAD.L[0].dust,'after '+ZLDEAD.life+' s it breaks down into the ground');ZLDEAD.now+=ZLDEAD.brk;zlDeadDraw();ok(ZLDEAD.L.length==0,'and is gone');
  for(let i=0;i<ZLDEAD.max+10;i++)ZLDEAD.L.push({x:P.x,y:P.y,lk:z.lk,row:0,fl:1,ph:0,way:'tip',dur:.3,sl:0,t0:ZLDEAD.now});zlDeadDraw();
  ok(ZLDEAD.L.filter(c=>c.go!=null).length==10&&ZLDEAD.L[0].go!=null&&ZLDEAD.L[ZLDEAD.L.length-1].go==null,'over '+ZLDEAD.max+' bodies the oldest start breaking down');
  ZLDEAD.now+=ZLDEAD.brk+.1;zlDeadDraw();ok(ZLDEAD.L.length==ZLDEAD.max,'and go, leaving '+ZLDEAD.max);
  ZLDEAD.L=[];ZLBLOOD.D=[];{const w=mk(0,P.x+300,P.y);w.hp=1e9;zs.push(w);zlGet(w.lk,performance.now());hurt(w,1,100,0);ok(ZLBLOOD.D.length==ZLBLOOD.hit&&w.hp>0&&!ZLDEAD.L.length,'a hit that does not kill sprays a little blood');
  // (how far each one flies is partly chance: the mean of a dozen)
  const kb=d=>{let s=0,pr='';for(let i=0;i<12;i++){const w=mk(0,P.x+300,P.y);w.hp=1;zs.push(w);zlGet(w.lk,performance.now());const b={px:w.x-d,py:w.y,g:2,zh:w,d:9};bs.push(b);hurt(w,1e9,200,0);bs.splice(bs.indexOf(b),1);const L=ZLDEAD.L[ZLDEAD.L.length-1];s+=L.kb||0;pr=L.prof}return[s/12,pr]},n=kb(40),f=kb(400);
  ok(n[1]=='shotgun'&&n[0]>20,'a shotgun kill close up throws the body back ('+Math.round(n[0])+' px)');ok(f[0]<n[0]*.75,'from far away it is thrown less ('+Math.round(f[0])+' px)')}
 // hit reactions and the distance fade (Dec 8)
 {let ok1=true;for(const k in ZLIMP){const I=ZLIMP[k];let prev=zdFall(I,0);for(let d=0;d<=1500;d+=5){const v=zdFall(I,d);if(v>prev+1e-9||prev-v>.06)ok1=false;prev=v}}ok(ok1,'strength fades smoothly with distance for every profile (no hard line)');
  ok(Object.values(ZLIMP).every(I=>I.slide===0),'no profile slides after landing');
  const w=mk(0,P.x+200,P.y);w.hp=1e9;zs.push(w);zlGet(w.lk,performance.now());const sv=ZLHIT.mode;
  const shot=(m,g,dist)=>{ZLHIT.mode=m;w.kx=w.ky=0;w._hr=null;const b={px:w.x-dist,py:w.y,g,zh:w,d:1};bs.push(b);hurt(w,1,120,0);bs.splice(bs.indexOf(b),1);return w.kx};
  const k0=shot(0,2,30);ok(!w._hr,'hit reactions off: nothing');const k1=shot(1,2,30);ok(w._hr&&Math.abs(k1-k0)<1e-6,'animation only: a reaction, no extra push');
  const k2=shot(2,2,30);ok(k2>k1+20,'animation and push: a close shotgun pushes it back ('+Math.round(k2-k1)+' px/s more)');
  const kp=shot(2,0,30);ok(kp-k1<k2-k1,'a pistol pushes less than a shotgun');const kf=shot(2,2,600);ok(kf-k1<(k2-k1)*.5,'a far shotgun pushes less than a close one');
  const kn=shot(1,2,20),kfar=shot(1,2,300);ok(kfar<kn*.3,'the game knock-back of a far shotgun is a fraction of a close one ('+Math.round(kfar)+' vs '+Math.round(kn)+')');
  const sf=ZLHIT.kbFade;ZLHIT.kbFade=0;const k00=shot(1,2,300);ZLHIT.kbFade=sf;ok(Math.abs(k00-120)<1e-6,'with the fade off the game knock-back is as before');
  ZLHIT.mode=sv;zs.splice(zs.indexOf(w),1)}
 // real bullets (the game clears b.px after a bullet's first frame): a close shotgun kill throws much farther than a far one
 {const P0=[P.x,P.y],dv0=S.dev,dt0=Object.assign({},S.dt);let sp=null;for(const [ox,oy] of [[170,150],[170,0],[0,120],[-170,0],[300,-100]]){let c=true;for(let t=0;t<=260;t+=8)if(zsWall(P.x+ox+t,P.y+oy-8,4))c=false;if(c){sp=[ox,oy];break}}
  if(sp){P.x+=sp[0];P.y+=sp[1];const zsv=zs;const kill=d=>{let K=0,n=0;for(let r=0;r<6;r++){ZLDEAD.L=[];zs=[];bs.length=0;const z=mk(0,P.x+d,P.y-8);z.hp=.5;z.sp=0;z.spm=0;zs.push(z);zlGet(z.lk,performance.now());
    for(let i=0;i<6;i++){const a=(Math.random()-.5)*.1;bs.push({px:P.x,py:P.y-8,x:P.x+14,y:P.y-8,vx:Math.cos(a)*900,vy:Math.sin(a)*900,l:.7,d:3,o:P,g:2})}
    for(let f=0;f<40&&!ZLDEAD.L.length;f++)upd(1/60);const c=ZLDEAD.L[0];if(c&&c.I){K+=c.kb;n++}}return n?K/n:NaN};
   const kc=kill(25),kf=kill(220);ok(kc>kf*2.5,'real shotgun bullets: close kill thrown '+Math.round(kc)+' px, far kill '+Math.round(kf)+' px');zs=zsv;bs.length=0;ZLDEAD.L=[];P.x=P0[0];P.y=P0[1];S.dev=dv0;S.dt=dt0}
  else ok(true,'(no open ground on this map for the real-bullet check)')}
 // a running Runner killed by a light gun carries on forward; a standing one drops where it is; a shotgun still throws it back
 {const one=(t,moving,g,near)=>{ZLDEAD.L=[];const z=mk(t,P.x+200,P.y);zs.push(z);zlGet(z.lk,performance.now());if(moving){z._mvx=-(ZT[t].sp*z.spm)/60;z._mvy=0}
   const o=near?[z.x-30,z.y]:[P.x,P.y],b={px:o[0],py:o[1],sx:o[0],sy:o[1],g,zh:z,d:1,o:P};bs.push(b);z.hp=.5;hurt(z,1,135,0);bs.splice(bs.indexOf(b),1);return ZLDEAD.L[0]};
  const a=one(1,1,0),bb=one(1,0,0),c=one(1,1,2,1);
  ok(a&&a.dx<0&&a.kb>12,'a running Runner shot with a pistol stumbles on forward ('+Math.round(a.kb)+' px)');
  ok(bb&&bb.kb<a.kb*.5,'a standing Runner drops where it is');
  ok(c&&c.dx>0,'a close shotgun still throws a running Runner back');ZLDEAD.L=[]}
 {const dv=S.dev;S.dev=1;S.dt=Object.assign(S.dt||{},{zold:1});ZLDEAD.L=[];const z3=mk(0,P.x+60,P.y);zs.push(z3);zlGet(z3.lk,performance.now());hurt(z3,1e9,0,0);ok(ZLDEAD.L.length==0,'with the old zombie looks there are no bodies');S.dt.zold=0;S.dev=dv}}
 // big bodies: Brutes and Splitters wear the big outfits, Splitters blue with red eyes; their legs are their own (waddle)
 {const br=mk(2,P.x+90,P.y),sp=mk(4,P.x+90,P.y);const LB=ZLLOOK[br.lk],LS=ZLLOOK[sp.lk];
  ok(LB&&ZLOUT[LB.out].big&&LS&&ZLOUT[LS.out].big,'Brutes and Splitters get big outfits ('+LB.out+', '+LS.out+')');
  ok(/^split_/.test(LS.body)&&/^big_/.test(LB.body),'Splitters wear their blue-skinned versions, Brutes the drawn ones');
  const f0=zlFrame(LB,'S','walk',0,8),f2=zlFrame(LB,'S','walk',2,8);let d=0;for(let i=0;i<f0.d.length;i++)if(f0.d[i]!=f2.d[i])d++;ok(d>40,'a Brute waddles (walk frames differ)');
  let low=0;for(let x=0;x<32;x++)for(let y=40;y<46;y++)if(f0.d[(y*32+x)*4+3])low=1;ok(low,'its own drawn feet reach the ground');
  ok(ZT[2].hp==8&&ZT[2].sp==38&&ZT[4].hp==6.5,'Brute and Splitter game numbers unchanged')}
 // Splitlings: crawler outfits, a crawl (hands reach in turn), a blood trail while crawling, and a flat death
 {const sl=mk(5,P.x+90,P.y),L5=ZLLOOK[sl.lk];ok(L5&&/^crawl_/.test(L5.body),'a Splitling gets a crawler look ('+(L5&&L5.body)+')');
  const c0=zlFrame(L5,'E','walk',0,8),c2=zlFrame(L5,'E','walk',2,8);let d=0;for(let i=0;i<c0.d.length;i++)if(c0.d[i]!=c2.d[i])d++;ok(d>10,'it crawls (frames differ: '+d+')');
  ok(ZT[5].hp==2&&ZT[5].sp==80,'Splitling game numbers unchanged');
  ZLBLOOD.S.length=0;zs.push(sl);zlGet(sl.lk,performance.now());for(let i=0;i<40;i++){sl.x+=1.3;zlFr(sl,ZT[5])}const n=ZLBLOOD.S.length;ok(n>=4,'it leaves a blood trail as it crawls ('+n+' smears)');
  const tr=ZLTRAIL.on;ZLTRAIL.on=0;ZLBLOOD.S.length=0;for(let i=0;i<40;i++){sl.x+=1.3;zlFr(sl,ZT[5])}ok(ZLBLOOD.S.length==0,'the trail can be switched off');ZLTRAIL.on=tr;
  ZLDEAD.L=[];sl._mvx=0;sl._mvy=0;hurt(sl,1e9,-1,0);const c=ZLDEAD.L[0];ok(c&&c.crawl&&c.airH==0,'a killed Splitling dies flat, never flying');
  if(c){const h0=c.part.rows.filter(r=>/[^.]/.test(r)).length;zdCompose(c,zdPose(c,c.dur+1));let top=99;const D=ZLDS.buf.d;for(let i=3;i<D.length;i+=4)if(D[i]){top=Math.floor(i/4/ZLDW);break}ok(c.bb[2]>=ZLDGY-2&&c.bb[2]-top<h0*.7,'its body lies pressed flat on the ground ('+(c.bb[2]-top)+' of '+h0+' rows)')}ZLDEAD.L=[];zs.splice(zs.indexOf(sl),1)}
 // the switch back to the old sprites
 S.dev=1;S.dt={zold:1};ok(zlFr(z,ZT[0])==null,'"Old zombie looks" draws the old sprite');S.dt={};S.dev=0;
}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
