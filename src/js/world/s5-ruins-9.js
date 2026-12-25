//# world/s5-ruins-9.js — Temple of Nobody (map 24), ninth part: the dead push out through the leaves; the sounds of the night (insects and frogs that fall silent when a wave begins, the river, the falls, drops in the halls, a far drum of stone);
//# bats in the temple; the numbers of all this in Game Balance (Dec 25, 2026)
//# Names start with rui / RUI, as in world/s5-ruins.js.

// ================= out of the leaves =================
// Places all along the thickets where one can stand: whoever comes there comes through the leaves, in leafT seconds. leaf: how many of those who crawl out do it here (Game Balance)
Object.assign(RUIWT,{leaf:.62,leafT:.95,reach:46});
RUIMK.push((V,d)=>{const L=[],wet=(x,y)=>(V.RUD||[]).some(S=>cmPolyIn(S.P,x,y))||(V.RUW||[]).some(f=>cmPolyIn(f.P,x,y)),J=(d.paths||[]).filter(o=>o.p=='lfljungle').map(o=>{const P=cmPathSm(o);return{P,b:cmPolyBB(P)}});
 for(const{P}of J){let A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1;let run=50;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!l)continue;run+=l;if(run<104)continue;const nx=(b[1]-a[1])/l*sg,ny=-(b[0]-a[0])/l*sg,x=(a[0]+b[0])/2+nx*24,y=(a[1]+b[1])/2+ny*24;if(x<50||y<60||x>WW-50||y>WH-40||wet(x,y)||J.some(q=>x>q.b.x0&&x<q.b.x1&&y>q.b.y0&&y<q.b.y1&&cmPolyIn(q.P,x,y))||zsWall(x,y,12))continue;run=0;L.push({x,y:y-(HS.FT?CMFTY:0),k:2,n:[nx,ny]})}}V.RUWL=L;V.RLF=[]});
{const z0=zsPick;zsPick=function(t){const r=z0.apply(this,arguments),V=ruiIs()?HS.PV:null;if(!V||!V.RUWL||!r||!r[2]||r[4]||!(Math.random()<RUIWT.leaf)||ZT[t].r>22)return r;const F=zsF(),A=PL.filter(alive),nr=Math.max(RUIWT.min*.8,(+ZSPN.near||0)*.7),fr=(+ZSPN.far||700)*1.15,L=[];for(const q of V.RUWL){if(A.some(p=>Math.hypot(p.x-q.x,p.y-q.y)<RUIWT.min*.8))continue;const w=zsW(F,q.x,q.y);if(w>=nr&&w<=fr&&!ruiShut(q.x,q.y))L.push(q)}if(!L.length)return r;const q=L[Math.random()*L.length|0];return[q.x,q.y,2,0,q]}}
{const r0=zRise;zRise=function(z){const V=ruiIs()?HS.PV:null,q=V&&(V.RUWL||[]).find(q=>Math.abs(q.x-z.x)<8&&Math.abs(q.y-z.y)<8);if(!q)return r0.apply(this,arguments);z.ri=z.rT=RUIWT.leafT;z.rw=q;z.sf=1;sfx('ruileaf',z.x,z.y,.5,.7);for(let i=0;i<10;i++)ruiLeaf(V,z.x-q.n[0]*30,z.y-q.n[1]*26)}}
const ruiLeaf=(V,x,y)=>{if(V.RLF.length<160)V.RLF.push({x:x+(Math.random()-.5)*46,y:y+(Math.random()-.5)*26,h:16+Math.random()*42,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*24,vh:20+Math.random()*50,t:0,p:Math.random()*6,c:['#4f7a3a','#6f9a4a','#8fb35a','#3d5f30','#a8a050'][Math.random()*5|0]})};
{const d0=ruiRiseDr;ruiRiseDr=function(z){if(z.rw.k!=2)return d0.apply(this,arguments);const u=ruiCl(1-z.ri/z.rT,0,1),e=1-ruiSm(u),q=z.rw,R=RUIWT.reach;X.save();try{X.globalAlpha*=ruiCl(u*3.4,0,1);X.translate(-q.n[0]*R*e+Math.sin(u*34)*e*2,-q.n[1]*R*e);z._rd=1;zDr(z)}finally{z._rd=0;X.restore()}}}
RUITK.push(dt=>{const V=HS.PV;for(const z of zs)if(z.ri>0&&z.rw&&z.rw.k==2&&Math.random()<dt*16)ruiLeaf(V,z.x-z.rw.n[0]*RUIWT.reach*z.ri/z.rT,z.y-z.rw.n[1]*RUIWT.reach*z.ri/z.rT);if(V.RLF.length){for(const l of V.RLF){l.t+=dt;l.vh-=130*dt;if(l.vh<-34)l.vh=-34;l.h+=l.vh*dt;l.x+=(l.vx+Math.sin(l.t*7+l.p)*26)*dt;l.y+=l.vy*dt;if(l.h<0){l.h=0;l.vx=l.vy=0}}V.RLF=V.RLF.filter(l=>l.t<2.4)}});
RUIAIR.push(V=>{for(const l of V.RLF||[]){if(!ruiOnS(l.x,l.y,60))continue;X.globalAlpha=Math.min(1,(2.4-l.t)*1.6);X.fillStyle=l.c;const w=2+Math.abs(Math.sin(l.t*8+l.p))*4;X.fillRect(Math.round(l.x-w/2),Math.round(l.y+HS.FT*CMFTY-l.h),Math.round(w),2)}X.globalAlpha=1});

// ================= what one hears =================
// quiet: how loud insects and frogs are (1), how far they go down when a wave begins, how many seconds they need until they dare again; drum: seconds between two strokes of the far drum (0: never); owl, frog: seconds between two calls
const RUISN={quiet:.05,back:26,drum:46,owl:34,frog:2.2};
AMBS.ruinight=(c,out)=>{lflNoise(c,out,'bandpass',4300,14,.075,[[23,.055],[.31,.02]]);lflNoise(c,out,'bandpass',6100,18,.05,[[31,.04],[.19,.024]]);lflNoise(c,out,'bandpass',2650,20,.034,[[13,.03],[.11,.02]])};
AMBS.ruiriver=(c,out)=>{lflNoise(c,out,'bandpass',900,.9,.13,[[1.7,.03],[.5,.03]],[[.9,240],[2.7,120]]);lflNoise(c,out,'lowpass',300,.5,.1,[[.13,.03]])};
AMBS.ruifalls=(c,out)=>{lflNoise(c,out,'bandpass',1300,.5,.2,[[5.1,.02]],[[.7,160]]);lflNoise(c,out,'lowpass',420,.4,.22,[[.21,.04]])};
AMBS.ruihallw=(c,out)=>{lflNoise(c,out,'lowpass',240,1.2,.12,[[.17,.05]]);lflNoise(c,out,'bandpass',620,5,.03,[[.43,.02]],[[.27,140]])};
Object.assign(SF,{ruileaf:(t,d)=>{for(let i=0;i<5;i++)noise(t+i*.07+Math.random()*.03,.12,.16,d,'bandpass',2400+Math.random()*2200,900,1.4,.01);return .6},ruibat:(t,d)=>{for(let i=0;i<4;i++)osc('sine',5200+Math.random()*1400,3600,t+i*.09+Math.random()*.03,.03,.02,d,.004);noise(t,.5,.05,d,'bandpass',900,600,2,.05);return .7}});
RUIMK.push((V,d)=>{const S=[],add=(x,y,s,r,v,q)=>S.push({x,y,q,v,a:{s,r,v}}),L=k=>(d.paths||[]).filter(o=>o.p==k);for(const o of L('lfljungle')){const b=cmPolyBB(cmPathSm(o));if((b.x1-b.x0)*(b.y1-b.y0)>3e4)add((b.x0+b.x1)/2,(b.y0+b.y1)/2,'ruinight',620,.62,1)}for(const f of V.RUW)if(f.kd=='river')cmAlong(f.P,520,(x,y)=>add(x,y,'ruiriver',300,.34));else if(f.rf)add((f.bb.x0+f.bb.x1)/2,(f.bb.y0+f.bb.y1)/2,'ruihallw',460,.5);for(const D of V.RUD)if(D.k=='cliff'){for(let x=1300;x<4000;x+=520)add(x,(D.bb[1]+D.bb[3])/2,'ruiriver',420,.44);for(const f of D.F)add((f.a[0]+f.b[0])/2,f.a[1]+40,'ruifalls',f.k=='glow'?240:520,f.k=='glow'?.26:.6)}V.LFSO=S;
 // where frogs sit: at the edge of water, on the pads of lilies
 V.RFG=(V.RG||[]).filter(g=>g.k=='ruilily'&&!g.rf).map(g=>[g.x,g.y]);for(const f of V.RUW)if(f.kd=='river')cmAlong(f.P,300,(x,y)=>V.RFG.push([x,y]));V.RQT=1;V.RFT=3;V.ROT=12;V.RDT=20;V.RBR=null});
RUITK.push(dt=>{const V=HS.PV,p=PL.find(q=>!q.dead),S=RUISN;if(!p)return;const wave=mode=='play'&&!BRK;if(wave&&V.RBR!==0)V.RQ0=0;V.RBR=wave?0:1;
 // a wave begins: silence, at once; after a while the first of them dare again
 V.RQ0=(V.RQ0||0)+dt;const to=(wave?V.RQ0<S.back?S.quiet:.45:1)*ruiHush();V.RQT+=(to-V.RQT)*Math.min(1,dt*(to<V.RQT?3:.5));for(const s of V.LFSO||[])if(s.q)s.a.v=s.v*V.RQT;if(mode!='play')return;
 V.RFT-=dt;if(V.RFT<=0){V.RFT=S.frog*(.5+Math.random());if(V.RQT>.3&&V.RFG.length){const N=V.RFG.filter(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<620);if(N.length){const q=N[Math.random()*N.length|0];sfx(Math.random()<.3?'ruipeep':'ruifrog',q[0],q[1],.5*V.RQT,.2)}}}
 V.ROT-=dt;if(V.ROT<=0){V.ROT=S.owl*(.6+Math.random());if(V.RQT>.3){const a=Math.random()*6.28;sfx('ruiowl',p.x+Math.cos(a)*420,p.y+Math.sin(a)*320,.5,2)}}
 if(S.drum>0){V.RDT-=dt;if(V.RDT<=0){V.RDT=S.drum*(.7+Math.random()*.6);sfx('ruidrum',2048+(p.x-2048)*.6,1000+(p.y-1000)*.6,.7,3)}}});

// ================= bats =================
// They hang under the temple's roof until somebody comes in; then all of them are off through the holes, once in every wave
RUIMK.push((V,d)=>{V.RBT={L:[],n:0,w:-1};void d});
const ruiBatPic=f=>ruiTx('bat|'+f,18,10,q=>{const c='#0c0f16';q.fillStyle=c;q.fillRect(8,4,2,4);q.fillRect(7,3,1,2);q.fillRect(10,3,1,2);for(const s of[-1,1])for(let i=1;i<8;i++){const y=f?4-i*.45:4+i*.42;q.fillRect(s>0?9+i:8-i,Math.round(y),1,i%3==2?2:3)}});
RUITK.push(dt=>{const V=HS.PV,B=V.RBT;if(!B||!V.RRF)return;if(B.w!==wave&&mode=='play'){const r=V.RRF.find(r=>PL.some(p=>!p.dead&&r.F.in(p.x,p.y+10,-20)));if(r){B.w=wave;const H_=(V.RMS||[]).filter(m=>m.rf===r);if(H_.length)for(let i=0;i<26;i++){const m=H_[i%H_.length],b=r.bb;B.L.push({x:b[0]+60+Math.random()*(b[2]-b[0]-120),y:b[1]+60+Math.random()*(b[3]-b[1]-120),h:84,m,t:-Math.random()*.9,p:Math.random()*6,a:Math.random()*6.28})}sfx('ruibat',(r.bb[0]+r.bb[2])/2,(r.bb[1]+r.bb[3])/2,.8,.5)}}
 for(const b of B.L){b.t+=dt;if(b.t<0)continue;const dx=b.m.x-b.x,dy=b.m.y-b.y,l=Math.hypot(dx,dy)||1;if(!b.out&&l<34)b.out=1;const s=b.out?0:210;b.x+=(dx/l*s+Math.sin(b.t*9+b.p)*90+(b.out?Math.cos(b.a)*170:0))*dt;b.y+=(dy/l*s+Math.cos(b.t*7+b.p)*70+(b.out?Math.sin(b.a)*130:0))*dt;b.h+=(b.out?120:Math.sin(b.t*6+b.p)*26)*dt}if(B.L.length)B.L=B.L.filter(b=>b.h<460&&b.t<6)});
RUIAIR.push((V,t)=>{const c=pkmEye();for(const b of V.RBT&&V.RBT.L||[]){if(b.t<0)continue;const p=c.pr(b.x,b.y,b.h);if(p[0]<cam.x-20||p[0]>cam.x+W+20||p[1]<cam.y-20||p[1]>cam.y+H+20)continue;const T=ruiBatPic(Math.sin(t*26+b.p*3)>0?1:0),s=1/(1-b.h/PVZ);X.drawImage(T,Math.round(p[0]-9*s),Math.round(p[1]-5*s),18*s,10*s)}});

// ================= Game Balance =================
const RUIBAL=[['The glow',[['gN','How near one of the dead puts a plant out (px)',RUIE,'near',0,400,5],['gF','… and from how far away it shines as ever (px)',RUIE,'far',20,700,5],['gD','Seconds until it is dark',RUIE,'down',.02,4,.02],['gU','Seconds until it is back',RUIE,'up',.05,8,.05],['gS','How strong plants shine (1 = as made)',RUIE,'glow',0,2,.05],['gM','Moonlight (1 = as made)',RUIE,'moon',0,2,.05],['gI','How much darker it is under the temple’s roof',RUIE,'inside',0,.9,.02]]],
 ['Rope bridges',[['bB','What it costs a big one to go down with a bridge (share of its health)',RUIBR,'bite',0,1,.01],['bH','What it costs one of us (hearts)',RUIBR,'hearts',0,5,1],['bF','Seconds a cut bridge takes to swing down',RUIBR,'fall',.2,5,.05],['bR','How near a post one has to be to cut it (px)',RUIBR,'reach',20,160,2]]],
 ['Leaning stones',[['sH','Bullets one takes before it falls',RUILE,'hits',1,60,1],['sW','Seconds of warning',RUILE,'warn',.1,4,.05],['sB','What it costs a big one (share of its health)',RUILE,'boss',0,1,.01],['sP','What it costs one of us (hearts)',RUILE,'hearts',0,5,1]]],
 ['Where the dead come from',[['wS','Share of them that comes out of the water',RUIWT,'share',0,1,.01],['wL','Share of the rest that comes through the leaves',RUIWT,'leaf',0,1,.01],['wT','Seconds one takes to rise from the water',RUIWT,'rise',.3,5,.05],['wM','Never nearer to a player than (px)',RUIWT,'min',80,500,5]]],
 ['Sounds',[['nB','Seconds until the insects dare again after a wave has begun',RUISN,'back',0,120,1],['nD','Seconds between two strokes of the far drum (0 = never)',RUISN,'drum',0,600,2]]]];
if(typeof BALG!='undefined'&&typeof balInit=='function'){if(!BALG.some(g=>g[0]=='rui'))BALG.push(['rui','Temple of Nobody']);if(typeof BALGRP!='undefined'){const g=BALGRP.find(g=>g[0]=='Look & feel');if(g&&!g[1].includes('rui'))g[1].push('rui')}
 const b0=balInit;balInit=function(){b0();if(BALM.ruigN)return;for(const[sub,L]of RUIBAL)for(const[k,lab,o,f,mn,mx,st]of L){const id='rui'+k,e={id,k:id,g:'rui',sub,lab,o,f,mn,mx,st,opt:undefined};BALR.push(e);BALM[id]=e;BALD[id]=o[f];BALO['rui|'+sub+'|'+lab]=id}}}

// ================= memory =================
// So many large things stand here that the pictures kept of them would grow past what other maps need: on this map the keeper lets go of what nobody has seen for a while a little sooner
if(typeof build=='function'&&typeof PVMEM!='undefined'){const mb=PVMEM.mb,b0=build;build=function(){PVMEM.mb=mb;return b0.apply(this,arguments)};RUIMK.push(()=>{PVMEM.mb=Math.round(mb*.5)})}

// ================= what other maps have in the round already =================
// the camp's tripod lamps (their light stays as it is) and the two log seats at its fire, twice as long as the Campground's
{const id='builtin-base',w=(PVVPM[id]||{}).worklight;if(w)s5Own('ruins',{worklight:[w.m,w.d,(CMFTBM[id]||{}).worklight]});if(typeof cgpSeat=='function')s5Own('ruins',{logb:[v=>cgpSeat(v,35),6,{b:[-35,-9,35,8],s:1}]})}
