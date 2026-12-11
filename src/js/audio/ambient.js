//# audio/ambient.js — sounds that loop where something stands (the School polish, Dec 11: the standby generator's hum). A prop whose OB
//# entry has amb: {s: sound, r: reach in px, v: loudness} makes its sound while a player is within reach: louder the nearer, panned
//# to its side, faded in and out smoothly (never cut on or off), silent outside play. One loop per sound, from the nearest source.
const AMB={S:[],N:{}};
// the sources on the map just built (custom-maps.js calls it with the map's things)
function ambScan(obj){AMB.S=[];AMB.m=typeof HS!='undefined'?HS.CM:null;for(const o of obj||[]){const B=!o.veh&&o.k&&typeof OB!='undefined'?OB[o.k]:null;if(B&&B.amb)AMB.S.push({x:o.x,y:o.y,a:B.amb})}}
// the loops' sounds: build(c, out) connects a running sound into out
const AMBS={
 // an engine hum: a low buzz (60 Hz and its harmonics through a low-pass), a rumble of filtered noise, a slow wobble
 hum(c,out){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=260;f.Q.value=.7;f.connect(out);
  for(const[fr,ty,v]of[[60,'sawtooth',.5],[120,'sine',.35],[180,'triangle',.12]]){const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=fr;g.gain.value=v;o.connect(g);g.connect(f);o.start()}
  if(AU.nb){const n=c.createBufferSource(),nf=c.createBiquadFilter(),ng=c.createGain();n.buffer=AU.nb;n.loop=true;nf.type='lowpass';nf.frequency.value=320;ng.gain.value=.35;n.connect(nf);nf.connect(ng);ng.connect(out);n.start()}
  const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.7;lg.gain.value=.08;l.connect(lg);lg.connect(out.gain);l.start()}};
// every frame (main-loop.js): each sound's loudness and side from the nearest player and source
function ambTick(){const c=AU.c;if(!c||c.state!='running')return;const live=typeof mode!='undefined'&&mode=='play'&&AMB.S.length&&S.sv>0&&typeof HS!='undefined'&&HS.CM===AMB.m,t=c.currentTime,want={};
 if(live){for(const s of AMB.S){let bd=1e9,dx=0;for(const p of(typeof PL!='undefined'&&PL.length?PL:[P])){if(!p||p.dead)continue;const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<bd){bd=d;dx=s.x-p.x}}
  const k=Math.max(0,1-bd/s.a.r),v=s.a.v*k*k,w=want[s.a.s];if(!w||v>w.v)want[s.a.s]={v,pan:Math.max(-.8,Math.min(.8,dx/(s.a.r*.8)))}}}
 for(const n in want)if(!AMB.N[n]&&AMBS[n]&&want[n].v>0){const g=c.createGain();g.gain.value=0;let out=g;if(c.createStereoPanner){const p=c.createStereoPanner();g.connect(p);p.connect(AU.sf);AMB.N[n]={g,p}}else{g.connect(AU.sf);AMB.N[n]={g}}const lv=c.createGain();lv.gain.value=1;lv.connect(g);AMBS[n](c,lv)}
 for(const n in AMB.N){const N=AMB.N[n],w=want[n];N.g.gain.setTargetAtTime(w?w.v:0,t,.35);if(N.p&&w)N.p.pan.setTargetAtTime(w.pan,t,.2)}}
