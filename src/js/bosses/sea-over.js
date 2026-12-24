//# bosses/sea-over.js — the ocean fight (bosses/sea.js): over the side and back: somebody thrown through the air, in the water, swimming to the boat, climbing her side, held in Gill's jaws: where they are, what they may do, how they are drawn (Dec 24, 2026)
// ---------- man overboard ----------
// The owner: "he can knock the boat slightly to where he throws you off of it, and you got to quickly swim back to the boat and get on it before he gets you out of the water."
//   p.thr {t, T, a, b: [x, y, h] from where to where in the world of the boat, top: how high over that line, end: 'sea' | 'deck', sp: how he turns over}   in the air
//   p.ov  {x, y: where on the sea, t, in: [x, y] what his stick says, cl: null | seconds of climbing, u, v: where on her side}                         in the water
//   p.grb {t}                                                                                                                                          in Gill's jaws (SEAK.snatch says where)
//   p.hh  how high over her deck he is drawn (null: he stands on it); p.ga: which way his head points in Gill's jaws; p.hid: not to be seen (under water)
const seaAir=(p,x,y,h)=>{p.x=x;p.y=y-SEAF;p.hh=h},seaBack0=p=>{p.thr=p.ov=p.grb=null;p.hh=p.ga=null;p.hid=0};
// through the air to a place [x, y] of the world in T seconds
function seaHurl(p,to,T,top,end,from){const a=from||[p.x,p.y+SEAF,p.hh==null?0:p.hh];p.fl_=null;p.ov=null;p.grb=null;p.ga=null;p.hop=0;p.thr={t:0,T,a,b:[to[0],to[1],end=='sea'?-SEAFB:0],top,end,sp:(Math.random()<.5?-1:1)*rnd(4,6)};if(SEA.helm===p)SEA.helm=null;p.inv=Math.max(p.inv||0,T+.3);sfx('swoosh',p.x,p.y)}
// over the side: du which way on the deck
function seaOver(p,du){const f=seaFeet(p),l=Math.hypot(du[0],du[1])||1,c=du[0]/l,s=du[1]/l;let r=0;while(r<520&&seaIn(f[0]+c*r,f[1]+s*r,0))r+=8;seaHurl(p,seaW(f[0]+c*(r+SEAC.ovX),f[1]+s*(r+SEAC.ovX)),.72,54,'sea')}
// how far a place of the sea is from her side (deck coordinates of it, the nearest place of her side)
function seaSideOf(x,y){const o=seaO(x,y),q=seaD(o[0],o[1]),u=cl(q[0],-206,196),h=seaHw(seaT(u)),dv=Math.max(0,Math.abs(q[1])-h),du=q[0]-u;return{d:Math.hypot(du,dv),u,v:q[1],s:q[1]>=0?1:-1,q,in:Math.abs(q[0])<SEAL/2-4&&Math.abs(q[1])<h}}
function seaOverUpd(dt){const E=SEA,C=SEAC;for(const p of PL){if(p.dead){if(p.thr||p.ov||p.grb)seaBack0(p);continue}
  if(p.thr){const q=p.thr;q.t+=dt;const u=Math.min(1,q.t/q.T);seaAir(p,seaMix(q.a[0],q.b[0],u),seaMix(q.a[1],q.b[1],u),seaMix(q.a[2],q.b[2],u)+4*q.top*u*(1-u));p.fk=0;if(u>=1){p.thr=null;
    if(q.end=='sea'){const s=seaS(q.b[0],q.b[1]);p.ov={x:s[0],y:s[1],t:0,in:[0,0],cl:null,n:0};p.hh=-SEAFB;p.rl=0;seaSplash(s[0],s[1],LMX?14:34,200,40);sfx('seasplash',p.x,p.y,.7);E.ovN=(E.ovN||0)+1}
    else{p.hh=null;const f=seaD(q.b[0],q.b[1]),k=seaKeep(f[0],f[1],9);seaPut(p,k[0],k[1]);p.inv=Math.max(p.inv||0,p.dn?p.inv:.9);seaKnock(k[0],k[1],14);sfx('seaslam',p.x,p.y,.35);seaFling(p,k[0]-f[0]||rnd(-1,1),rnd(-1,1),16)}}continue}
  const o=p.ov;if(!o)continue;o.t+=dt;p.rl=0;p.fk=0;
  if(o.cl!=null){// up her side
   o.cl+=dt;const k=Math.min(1,o.cl/C.ovC),w=seaW(o.u,o.v*(1+.05)-Math.sign(o.v)*Math.max(0,k-.6)*66),h=seaMix(-SEAFB,0,seaIO(k/.7));seaAir(p,w[0],w[1],h);p.inv=Math.max(p.inv||0,.25);if(k>=1){p.ov=null;p.hh=null;const f=seaKeep(o.u,o.v-Math.sign(o.v)*24,9);seaPut(p,f[0],f[1]);p.inv=1;E.bkN=(E.bkN||0)+1;FT.push({x:p.x,y:p.y-36,t:'BACK ABOARD!',c:'#9be860',l:1.2});sfx('seahook',p.x,p.y)}continue}
  const m=Math.hypot(o.in[0],o.in[1]),v=C.ovV*Math.min(1,m)*(.82+.18*Math.sin(o.t*9)),c=m>.1?o.in[0]/m:0,s=m>.1?o.in[1]/m:0;o.vx=(o.vx||0)+(c*v-(o.vx||0))*Math.min(1,dt*5);o.vy=(o.vy||0)+(s*v-(o.vy||0))*Math.min(1,dt*5);o.x+=o.vx*dt;o.y+=o.vy*dt;seaFloPart(o,dt);if(m>.1)p.a=Math.atan2(s,c);p.mv=m>.1?1:0;
  const q=seaSideOf(o.x,o.y);// (she pushes him along, never over him)
  if(q.in||q.d<9){const h=seaHw(seaT(q.u))+10,w=seaS(...seaW(q.u,q.s*h));o.x+=(w[0]-o.x)*Math.min(1,dt*14);o.y+=(w[1]-o.y)*Math.min(1,dt*14)}
  if(o.t>.35&&q.d<24&&(m<.1||o.in[0]*(E.sx-o.x)+o.in[1]*(E.sy-o.y)>-20)){o.cl=0;o.u=cl(q.u,-168,150);o.v=q.s*seaHw(seaT(o.u));sfx('seaclimb',p.x,p.y,.8)}
  const w=seaO(o.x,o.y);seaAir(p,w[0],w[1],-SEAFB+Math.sin(o.t*4.2)*2.5);if((o.f=(o.f||0)-dt)<=0){o.f=.09;seaFoam(o.x+rnd(-9,9),o.y+rnd(-5,7),7+m*4,.7+m*.6,1)}if(m>.5&&(o.sn=(o.sn||0)-dt)<=0){o.sn=.34;sfx('seaclimb',p.x,p.y,.22);seaDrop(o.x+c*12,o.y+s*12,-SEAFB+4,rnd(-30,30),rnd(-30,30),rnd(40,90),3,1)}}}
// the boat waits for whoever is in the water, while nobody has the wheel
const seaWaits=()=>PL.some(p=>!p.dead&&(p.ov||p.thr&&p.thr.end=='sea'));
// ----- drawn -----
// at a height of his own: the picture of him moved (and grown a little) to where the 2.5D view shows that place; in the water only head and shoulders, his arms going round
function seaHigh(p,f){const q=seaPr(p.x,p.y+SEAF,p.hh),k=Math.min(1.35,Math.max(.9,q[2])),o=p.ov&&p.ov.cl==null?p.ov:null,r=p.thr?(p.thr.end=='sea'?1:.5)*p.thr.t*p.thr.sp:p.ga!=null?p.ga+1.571:0;X.save();X.translate(q[0],q[1]);X.scale(k,k);
 if(o){const m=Math.min(1,Math.hypot(o.vx||0,o.vy||0)/60),t=o.t*(m>.2?9:4);X.strokeStyle='rgba(220,238,232,.75)';X.lineWidth=1.8;for(const[a,b,c]of[[15,6,0],[23,9,1]]){X.globalAlpha=c?.45:.9;X.beginPath();X.ellipse(0,1,a+Math.sin(t+c)*2,b,0,0,7);X.stroke()}X.globalAlpha=1;
  // (the arms: one forward, one back)
  const c=Math.cos(p.a),s=Math.sin(p.a),arm=e=>{const u=Math.sin(t+(e>0?0:3.14)),x=-s*e*9,y=c*e*5-4,fx=x+c*(6+u*13)*(.4+.6*m)-s*e*(m>.2?2:12),fy=y+s*(6+u*13)*.7*(.4+.6*m)+c*e*3-(u>0?5:0);X.strokeStyle='#16111c';X.lineWidth=7;X.lineCap='round';X.beginPath();X.moveTo(x,y);X.lineTo(fx,fy);X.stroke();X.strokeStyle=m>.2||u>0?'#d9a47c':'#c08a64';X.lineWidth=4;X.beginPath();X.moveTo(x,y);X.lineTo(fx,fy);X.stroke();X.lineCap='butt'};arm(-1);
  X.beginPath();X.rect(-40,-80,80,81);X.clip();X.translate(0,20);X.translate(-p.x,-(p.y+SEAF));f();X.restore();X.save();X.translate(q[0],q[1]);X.scale(k,k);arm(1);X.restore();return}
 if(p.ov){const u=p.ov.cl/SEAC.ovC;if(u<.7){X.beginPath();X.rect(-40,-90,80,90-16*(1-u/.7)+2);X.clip()}}
 if(r){X.translate(0,p.ga!=null?0:-24);X.rotate(r);X.translate(0,p.ga!=null?0:24)}X.translate(-p.x,-(p.y+SEAF));try{f()}finally{X.restore()}}
// is he on the side of her that looks at us? (then he is before her, else behind)
const seaFore=(p,V)=>{const q=seaD(p.x,p.y+SEAF),u=cl(q[0],-206,196),h=seaHw(seaT(u));return q[1]>=0?V.e[1]>h:V.e[1]<-h};
// lay 0: before the boat is drawn (behind her), 1: after her (before her, in the air, in his jaws)
function seaOverDraw(V,lay){for(const p of PL){if(p.dead||p.hh==null||p.hid||p.ov&&p.ov.cl!=null)continue;const l=p.ov&&!seaFore(p,V)?0:1;if(l!==lay)continue;seaPlayer(p);
  // (what of Gill is over him covers him)
  if(lay&&!p.ov)seaCover(p)}}
SEAACT.push(act=>{for(const p of PL)if(!p.dead&&p.ov&&p.ov.cl!=null){const w=seaW(p.ov.u,p.ov.v*1.04);act({x:w[0],y:w[1],ff:0},0,()=>seaPlayer(p))}});
function seaCover(p){if(!SEAGX.f||!hwCan())return;const q=seaPr(p.x,p.y+SEAF,p.hh),R=SEARS,k=1/(1-(p.hh+14)/PVZ),b=[q[0]-46,q[1]-66,q[0]+46,q[1]+46].map((v,i)=>Math.floor((v-(i%2?R.y0:R.x0))/R.q));if(b[2]<R.bx0||b[0]>R.bx1||b[3]<R.by0||b[1]>R.by1)return;seaBlit('v',seaRasDone('v',{kw:0,ln:seaU32(6,12,15),wa:[0,0,0],foam:0,t:SEA.t,mk:seaMkIm,box:b,test:(i,j,z)=>z>k}))}
