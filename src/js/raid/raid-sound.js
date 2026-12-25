//# raid/raid-sound.js — what one hears in a raid besides guns: air in the pipes, the hum of a reactor that runs, drips, steps and a telephone somewhere far off, the klaxon, blows on a wall (Dec 25, 2026)
// The loops go through the game's own ambient sounds (audio/ambient.js AMB): one source for the air that is always where the players are, one for every reactor; what stands in a room nobody has seen is silent.
AMBS.rair=(c,out)=>{if(!AU.nb)return;const mk=(ty,f,q,v,lf,ld)=>{const n=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();n.buffer=AU.nb;n.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.value=v;l.frequency.value=lf;lg.gain.value=ld;l.connect(lg);lg.connect(g.gain);l.start();n.connect(b);b.connect(g);g.connect(out);n.start()};mk('lowpass',190,.6,.55,.09,.16);mk('bandpass',640,3.5,.05,.13,.03);const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=50;g.gain.value=.10;o.connect(g);g.connect(out);o.start()};
AMBS.rreac=(c,out)=>{const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=520;f.connect(out);for(const[fr,ty,v]of[[55,'sawtooth',.34],[82.5,'sine',.4],[110.6,'triangle',.22],[165,'sine',.12]]){const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=fr;g.gain.value=v;o.connect(g);g.connect(f);o.start()}const l=c.createOscillator(),lg=c.createGain();l.frequency.value=1.4;lg.gain.value=.14;l.connect(lg);lg.connect(out.gain);l.start()};
function raidAmbStart(R){const seen=(x,y)=>{const z=raidZoneAt(x,y)||raidZoneAt(x,y,16);return z||null},A=AMB.S.filter(s=>!s.raid).map(s=>{const z=seen(s.x,s.y);return z?{x:s.x,y:s.y,raid0:s,a:{s:s.a.s,r:s.a.r,get v(){return z.sn||z.pk?s.a.v:0}}}:s});
 const P_=()=>PL.find(p=>!p.dead)||PL[0]||{x:0,y:0};A.push({raid:1,get x(){return P_().x},get y(){return P_().y},a:{s:'rair',r:500,get v(){return raidE()?R.x?.18:.34:0}}});
 for(const h of R.HL)A.push({raid:1,x:h.x,y:h.y,a:{s:'rreac',r:900,get v(){return raidE()?h.st==2?.42:h.st==1?.12+.3*h.k:0:0}}});AMB.S=A;R.amt=6+Math.random()*6}
// far away: only while it is quiet, never the same twice running
const RAIDFAR=[['rdrip',3,.5],['rsteps',2,.42],['rphone',1,.34],['rgroan',1.6,.5]];
function raidAmbUpd(R,dt){for(const p of PL)if(p.rsh){const q=p.rsh;q.t-=dt;p.x+=q.x*dt;p.y+=q.y*dt;q.x*=Math.pow(.02,dt);q.y*=Math.pow(.02,dt);if(!p.dead)push(p,9);if(q.t<=0)p.rsh=null}
 if(R.now||R.boss||R.x||R.vo)return;R.amt-=dt;if(R.amt>0)return;R.amt=9+Math.random()*13;let k=Math.random()*RAIDFAR.reduce((n,q)=>n+(q[0]==R.aml?0:q[1]),0),s=RAIDFAR[0];for(const q of RAIDFAR){if(q[0]==R.aml)continue;k-=q[1];if(k<=0){s=q;break}}R.aml=s[0];const p=PL.find(alive);if(!p)return;const a=Math.random()*6.283;sfx(s[0],p.x+Math.cos(a)*300,p.y+Math.sin(a)*160,s[2])}
// a player is thrown back (a wall that bursts, a slab beside him)
function raidShove(p,a,v){p.rsh={x:Math.cos(a)*v,y:Math.sin(a)*v,t:.5}}
const RAIDECHO=(d,f=900,n=2)=>{const c=AU.c;if(!c||!c.createDelay)return d;const b=c.createBiquadFilter(),g=c.createGain();b.type='lowpass';b.frequency.value=f;g.gain.value=.9;b.connect(g);g.connect(d);let q=g,v=.42;for(let i=0;i<n;i++){const e=c.createDelay(.6),h=c.createGain();e.delayTime.value=.13+.09*i;h.gain.value=v;v*=.6;q.connect(e);e.connect(h);h.connect(d);q=h}return b};
Object.assign(SF,{
 // the klaxon: two notes of a horn on the wall, rough
 rklax:(t,d)=>{for(const[o,f]of[[0,311],[.42,233]]){for(const[m,v]of[[1,.16],[1.007,.12],[2,.05]])osc('sawtooth',f*m,f*m*.985,t+o,.36,v,d,.015);noise(t+o,.34,.04,d,'bandpass',f*4,f*3.6,2,.02)}return .9},
 rknock:(t,d)=>{osc('sine',74,30,t,.42,.6,d,.002);noise(t,.22,.34,d,'lowpass',420,110,.8,.001);noise(t+.1,.5,.14,d,'bandpass',1500,700,.8,.05);osc('triangle',130,60,t,.16,.3,d,.001);return .7},
 rwall:(t,d)=>{osc('sine',96,24,t,.9,.56,d,.002);noise(t,.34,.5,d,'lowpass',1600,200,.7,.001);for(let i=0;i<14;i++)noise(t+.05+Math.random()*.9,.05+Math.random()*.08,.16+Math.random()*.18,d,'bandpass',500+Math.random()*1500,300,1.2,.001);noise(t+.1,1.5,.2,d,'lowpass',500,120,.8,.05);return 1.8},
 rdrip:(t,d)=>{const e=RAIDECHO(d,5200,3);for(let i=0,u=t;i<2+Math.random()*3;i++,u+=.5+Math.random()*.9)osc('sine',1500+Math.random()*500,620,u,.05,.16,e,.001);return 4},
 rsteps:(t,d)=>{const e=RAIDECHO(d,520,2);for(let i=0;i<6;i++)noise(t+i*.52+(i%2)*.04,.09,.5*(1-Math.abs(i-2.5)*.18),e,'lowpass',380,120,1,.002);return 4},
 rphone:(t,d)=>{const e=RAIDECHO(d,1500,2);for(let r=0;r<2;r++)for(let i=0;i<22;i++)osc('triangle',i%2?1180:1420,i%2?1180:1420,t+r*2.6+i*.045,.04,.09,e,.004);return 6},
 rgroan:(t,d)=>{const e=RAIDECHO(d,700,2);osc('sawtooth',58,83,t,1.6,.13,e,.4);osc('sawtooth',61,49,t+1.2,1.4,.10,e,.3);noise(t+.2,2,.05,e,'bandpass',420,240,4,.5);return 4},
 rrumble:(t,d)=>{noise(t,1.6,.5,d,'lowpass',120,60,.8,.3);osc('sine',42,30,t,1.5,.3,d,.25);return 1.8},
 rtick:(t,d)=>{osc('square',980,980,t,.05,.16,d,.001);osc('sine',1960,1960,t,.09,.10,d,.001);return .12},
 // a held room begins: a low blow and what falls after it
 rsting:(t,d)=>{osc('sine',62,31,t,1.5,.6,d,.004);osc('sawtooth',73.4,73.4,t,1.1,.10,d,.01);osc('sawtooth',77.8,77.8,t,1.1,.08,d,.01);noise(t,.5,.18,d,'lowpass',900,150,.7,.002);return 1.6}});
