//# campaign/garage-rush.js — Zombville General's parking garage: starting the generator also opens the street gate, and the dead who stood behind it run in
// ---------- the street gate (campaign/garage.js, GART; its look: world/s3-garage.js pgGate) ----------
// The owner, Dec 23, 2026: "When you turn the power on the generator, I want that gate to open, and a bunch of zombies to start coming in. Forcing the player to need to have to get to the
// elevator quick." So the power reaches the gate's motor too: a klaxon, the grille rolls up, those who stood against it duck under it, and more come down the ramp behind them until the elevator
// has shut its doors. How fast they run is worked out from how far everybody still has to go (rushPace), so that going straight to the elevator is enough and staying anywhere is not.
// GAR.rs is its state, from the moment the generator runs (garPower) as long as the garage lasts:
//   t  seconds since the power came on          on  the gate has started to move          k  how far it is up (0–1)
//   d  who still stands behind it (pgDead: 1 there, 0 gone)          q  those coming down the ramp: {x, t seconds left, ph}; world/s3-garage.js draws them as dark shapes          out  who came through last (the camera)
//   n  how many have come through          nx  seconds until the next one sets out          kl  klaxon
// A zombie of it carries z.gr (its own pace, about 1) and, once GART.pay of them have come, z.npay: it gives and counts for nothing (hurt, game/combat.js), so that nobody stays down here to earn.
const RUSHT={ramp:1.1,duck:.34,step:.16,side:104,way:.85};   // seconds from the top of the ramp to the gate; how far up it is when the first duck under it; seconds between the first ones; how far to each side of its middle they come through (px); how straight a player walks
const rushGate=()=>GART.rush!='off'&&GAR&&GAR.src&&GAR.src.gate||null;
const rushAlive=()=>zs.reduce((n,z)=>n+(z.gr&&z.hp>0?1:0),0),rushMost=()=>(+GART.mx||0)+(+GART.mxp||0)*Math.max(0,PL.length-1);
// a kind for the horde: mostly Walkers, some Runners, now and then a Brute (nothing that shoots, splits or dashes: there are many of them, and it is dark)
function rushType(){const r=Math.random();return r<.70?0:r<.93?1:2}
function rushIn(x){const R=GAR.rs,G=GAR.src.gate,w0=wave;wave=1;let z;try{z=mk(rushType(),x,G.y+16)}finally{wave=w0}z.gr=.93+Math.random()*.14;z.ph=Math.random()*9;z.vt=rnd(.2,5);if(R.n>=(+GART.pay||0))z.npay=1;push(z,Math.min(ZT[z.t].r,22));zs.push(z);R.n++;R.out.push({x,t:0,ph:z.ph});if(R.out.length>14)R.out.shift();return z}
// how fast they run now. The rule: whoever heads straight for the elevator gets in with the dead at their heels, whoever stays is caught. So while everybody is far away they go as fast as it takes
// for the first of them to be at the elevator GART.ld seconds after the player with the longest way left, were he to walk there now (RUSHT.way: how straight a player goes; both ways measured
// as the crow flies: on this map each is about 1.07 times that), never under rv nor over rx; near somebody at rn, and in between it eases over 120 px. All of it in parts of the slowest
// player's own speed (115 px a second × sp: updP), a little more on Hard
function rushPace(){const E=GAR,L=PL.filter(p=>alive(p)),Z=zs.filter(z=>z.gr&&z.hp>0);if(!L.length||!Z.length)return;const v=Math.min(...L.map(p=>115*(p.sp||1))),pv=v*(S.df?1.12:DSP()),r=elG(E.e0).inr,cx=r[0]+r[2]/2,cy=r[1]+r[3],D=q=>Math.hypot(q.x-cx,q.y-cy)*1.07,
  far=cl(Math.min(...Z.map(D))/Math.max(.5,Math.max(...L.map(D))/(v*RUSHT.way)+1+(+GART.ld||0)),pv*GART.rv,pv*Math.max(GART.rv,GART.rx)),near=pv*GART.rn,b0=(S.df?1.5:1)*DSP(),lo=+GART.rj||0;
 for(const z of Z){let d=1e9;for(const p of L)d=Math.min(d,Math.hypot(p.x-z.x,p.y-z.y));z.spm=(near+(far-near)*cl((d-lo)/120,0,1))*z.gr/(ZT[z.t].sp*b0)}}
// every frame while the power is on and nobody has left yet (garUpd)
function garRush(dt){const E=GAR,G=rushGate();if(!G)return;const R=E.rs||(E.rs={t:0,on:0,k:0,d:pgDead.map(()=>1),q:[],out:[],n:0,nx:0,kl:0,c:0});R.t+=dt;if(!R.on){if(R.t<(+GART.gd||0))return;R.on=1;R.t0=R.t;E.ct=0;sfx('gmotor',null,null,.7);music('boss')}
 const k0=R.k;R.k=Math.min(1,R.k+dt/Math.max(.2,+GART.gt||0));if(k0<1&&R.k>=1)sfx('gclang',null,null,.6);
 // the klaxon while it opens, then now and again; the roar as they see the way open
 R.kl-=dt;if(R.kl<=0&&E.ph=='go'){R.kl=R.k<1?.95:rnd(5,8);sfx('gklax',null,null,R.k<1?.55:.26)}if(!R.ro&&R.k>=RUSHT.duck){R.ro=1;sfx('ghorde',null,null,1);shk=Math.max(shk,.25)}
 for(const o of R.out)o.t+=dt;for(const o of R.q)o.t-=dt;
 for(let i=R.q.length-1;i>=0;i--)if(R.q[i].t<=0){rushIn(R.q[i].x);R.q.splice(i,1)}
 if(E.ph=='go'&&R.k>=RUSHT.duck){R.nx-=dt;let g=0;while(R.nx<=0&&g++<8){const i=R.d.findIndex(v=>v),first=R.n+R.q.length<(+GART.n0||0);R.nx+=first?RUSHT.step:Math.max(.05,+GART.ev||0)*(.6+Math.random()*.8);if(rushAlive()+R.q.length>=rushMost())break;
   if(i>=0){R.d[i]=0;rushIn(G.x+(pgDead[i][0]-.5)*PGG.w*.86)}else R.q.push({x:G.x+(Math.random()*2-1)*RUSHT.side,t:RUSHT.ramp,ph:Math.random()*9})}if(R.nx<0)R.nx=0}
 rushPace()}
// a life lost with the gate open (garLife): it stays open, they come again from the street, a moment later
function rushAgain(){const R=GAR&&GAR.rs;if(!R||!R.on)return;R.q=[];R.out=[];R.d=R.d.map(()=>0);R.k=1;R.n=0;R.nx=1.2;R.t0=R.t;music('boss')}
// ---------- the screen: what the card says; the gate's camera in the corner while it opens ----------
const rushCard=()=>{const R=GAR&&GAR.rs;return R&&R.on?R:null};
// its picture: what a camera on the ceiling across from the gate sees, small and grainy, green; drawn once a frame for every view
let RUSHC=null;
function rushCamPic(R){const w=240,h=136;if(!RUSHC){RUSHC=document.createElement('canvas');RUSHC.width=w;RUSHC.height=h}const C=RUSHC,now=typeof last=='number'?last:0;if(C._t===now)return C;C._t=now;const q=C.getContext('2d'),u=R.t-R.t0,T=pgRampTx(R),gx=24,gw_=w-48,gy=26,gh_=66,by=gy+gh_;q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';
 // the wall, the drum, the floor with the light that falls in
 q.fillStyle='#1b2420';q.fillRect(0,0,w,h);q.fillStyle='#27322c';q.fillRect(gx-12,gy-15,gw_+24,16);q.fillStyle='#121815';q.fillRect(0,by,w,h-by);const L=q.createLinearGradient(0,by,0,h);L.addColorStop(0,'rgba(176,206,255,'+(.10+.34*R.k).toFixed(3)+')');L.addColorStop(1,'rgba(176,206,255,.03)');q.fillStyle=L;q.beginPath();q.moveTo(gx,by);q.lineTo(gx+gw_,by);q.lineTo(w+14,h);q.lineTo(-14,h);q.fill();
 q.drawImage(T,gx,gy,gw_,gh_);
 // the grille still down, its bar
 const e=gh_*(1-R.k);if(e>1){q.save();q.beginPath();q.rect(gx,gy,gw_,e);q.clip();q.fillStyle='#0c100e';for(let y=gy-(gh_-e)%5;y<gy+e;y+=5)q.fillRect(gx,y,gw_,1.3);for(let x=gx+3;x<gx+gw_;x+=8)q.fillRect(x,gy,1.2,e);q.restore();q.fillStyle='#8f9a72';q.fillRect(gx,gy+e-3,gw_,3)}
 q.fillStyle='#3a4840';q.fillRect(gx-7,gy-2,7,gh_+2);q.fillRect(gx+gw_,gy-2,7,gh_+2);
 // those who are through run past under the camera
 for(const o of[...R.out].sort((a,b)=>b.t-a.t).reverse()){const v=o.t/.85;if(v>=1)continue;const x=w/2+(o.x-GAR.src.gate.x)/PGG.w*gw_*(1+v*.8),s=.8+v*1.25;pgShape(q,x,by+4+v*v*(h-by+52),s,u*5,o.ph)}
 // green, lines, grain, a roll of noise as the picture comes and goes
 q.globalCompositeOperation='color';q.fillStyle='#4fae74';q.fillRect(0,0,w,h);q.globalCompositeOperation='source-over';q.fillStyle='rgba(4,10,6,.30)';for(let y=0;y<h;y+=2)q.fillRect(0,y,w,1);const bad=u<.45?1-u/.45:u>GART.cam-.35?1-(GART.cam-u)/.35:0,n=22+260*Math.max(0,bad);for(let i=0;i<n;i++){q.fillStyle=i%3?'rgba(190,240,206,.20)':'rgba(2,6,4,.34)';q.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*(bad>0?38:5),1)}
 if(bad>.2){q.fillStyle='rgba(150,210,170,'+(bad*.5).toFixed(2)+')';q.fillRect(0,0,w,h)}const y=(u*46)%(h+40)-20;q.fillStyle='rgba(200,255,220,.06)';q.fillRect(0,y,w,16);return C}
function rushCam(){const R=rushCard();if(!R||!(+GART.cam>0)||R.t-R.t0>GART.cam||GAR.ph!='go'||typeof document=='undefined'||typeof pgRampTx!='function')return;const G=GAR.src.gate;if(G.x>cam.x-60&&G.x<cam.x+W+60&&G.y>cam.y-20&&G.y<cam.y+H+80)return;let C;   // (who has the gate itself in view needs no camera)
 try{C=rushCamPic(R)}catch(e){return}const k=W<560||H<420?.62:W<900?.8:1.12,w=Math.round(240*k),h=Math.round(136*k),x=W-14-w,y=typeof BNMB=='number'&&BNMB>60&&BNMB<H*.6?Math.round(BNMB+4):H<420?120:180;   // (under the little map, clear of the card and of the arrow)

 X.globalAlpha=1;X.fillStyle='rgba(5,9,7,.92)';X.fillRect(x-4,y-4,w+8,h+(k<.7?18:22));const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=true;X.drawImage(C,x,y,w,h);X.imageSmoothingEnabled=sm;X.strokeStyle='#5d7a66';X.lineWidth=1;X.strokeRect(x-3.5,y-3.5,w+7,h+(k<.7?17:21));
 X.textAlign='left';X.textBaseline='middle';X.font=(k<.7?6:8)+'px '+ESCPX;X.fillStyle='#a8e0b8';X.fillText('CAM 2  STREET GATE',x+3,y+h+(k<.7?7:9));if(performance.now()%900<560){X.fillStyle='#ff4a3a';X.beginPath();X.arc(x+w-8,y+h+(k<.7?7:9),k<.7?2.5:3.5,0,7);X.fill()}}
// ---------- its sounds ----------
Object.assign(SF,{
 // the gate's motor: a hum under load, the chain, the slats going into the drum
 gmotor:(t,d)=>{osc('sawtooth',50,58,t,2.6,.12,d,.12);osc('square',100,113,t+.05,2.5,.03,d,.1);for(let i=0;i<21;i++){const u=t+.08+i*.12;noise(u,.05,.13,d,'bandpass',1300+(i%3)*420,800,3,.001);osc('triangle',240+(i%2)*46,180,u,.05,.05,d,.001)}return 2.7},
 gclang:(t,d)=>{noise(t,.18,.4,d,'lowpass',900,180);osc('triangle',196,150,t,.5,.22,d,.002);osc('sine',74,46,t,.3,.4,d,.002);return .6},
 // a warning horn, two tones, as at a loading dock
 gklax:(t,d)=>{for(const[o,f]of[[0,415],[.34,311]]){osc('square',f,f,t+o,.31,.10,d,.012);osc('sawtooth',f*1.005,f*1.005,t+o,.31,.07,d,.012,6)}return .7},
 // many throats at once
 ghorde:(t,d)=>{for(let i=0;i<7;i++)vox('sawtooth',rnd(96,190),rnd(60,96),t+i*.07+Math.random()*.12,1.1+Math.random()*.9,.13,d,520+i*90,5+Math.random()*3,9,.09);noise(t,1.9,.12,d,'bandpass',420,240,1,.25);return 2.4}});
