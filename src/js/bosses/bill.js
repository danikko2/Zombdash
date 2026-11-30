//# bosses/bill.js — Bill, Dave's House's survivor boss: dodge rolls, shooting from cover, and his lines
// ---------- Bill (2): shotgun, 300 health, 74 px/s (SVS[2], unchanged) ----------
// On Dave's House he waits in the neighbor's garage (world/hideout.js) and walks out of it at wave 20. On any map:
// - Dodge rolls (in place of his old dashes): when a player's bullet is on course to pass within BLC.rr px of him in the next
//   BLC.la s, he tries to roll out of its way. It's a try, not a sure thing: BLC.dc is the chance each time (missing it, he
//   can't try again for BLC.mc s), and after a roll BLC.cd s (plus up to BLC.cv more) pass before the next. A roll lasts BLC.rt s
//   and covers BLC.rd px, sideways to the bullet, onto open floor he can see. He can be hit while rolling: no invulnerability.
// - Cover: every BLC.ci s he looks for a corner near the player: a spot that sees the player (to shoot from), with a spot a step
//   away that the player can't see (to duck behind), one he can walk to in a straight line. He goes behind it, waits, steps out,
//   shoots, ducks back; after BLC.pn peeks, or when the player moves so the corner stops working, he finds another. A corner that
//   turns out not to work (a peek that never sees the player, or one he can't get to) sends him on for BLC.na s without looking for
//   cover, so he closes in. With no corner about (open ground) or a player closer than BLC.cl, he strafes and shoots as before.
// - Lines, as speech bubbles (no voice): coming out of the garage, a taunt every BLC.t0–BLC.t1 s and once at half health, and
//   his own when he's beaten (KN.ln).
// - Out of the garage (a long way from Dave's house), he jogs over at BLC.fv × his speed until he first sees the player.
// All the numbers are in GAME BALANCE (tab Speed & reach, "Bill").
const BLC={dc:.55,mc:.5,cd:1.8,cv:.8,rt:.42,rd:88,la:.45,rr:24,ci:.7,c0:190,c1:380,cp:290,cm:520,cl:110,h0:.6,h1:1.1,pk:1.6,pn:3,na:2.5,mv:1.25,fv:1.6,fd:700,t0:10,t1:16};
const BLL={out:['I’m killing all these','infected scum'],tn:[['You’re one of them','aren’t you!'],['I ain’t going down','without a fight!']],df:['Sorry I don’t know what came over me.','If you ever need a hand I’ve got you.']};
// open floor for him to stand on (no wall within 14 px, inside the map, somewhere the walk grid reaches)
function blOK(x,y){if(x<20||y<20||x>WW-20||y>WH-20)return 0;if(typeof fdBad=='function'&&fdBad(x,y))return 0;return!wlAt(x,y).some(w=>x>w[0]-14&&x<w[0]+w[2]+14&&y>w[1]-14&&y<w[1]+w[3]+14)}
// coming out of the garage (hdExit), or arriving anywhere else (svBill's first frame)
function blOut(z){if(z.ci!=2||z.bo)return;z.bo=1;svSay(z,BLL.out,3.2);z.bt=BLC.t0*.7}
// a player's bullet on course to hit him soon: the first one found, or null
function blThreat(z){const C=BLC;for(const b of bs){if(z.bi&&z.bi.has(b))continue;const v=Math.hypot(b.vx,b.vy);if(!(v>40))continue;const rx=z.x-b.x,ry=z.y-6-b.y;
 if(rx*rx+ry*ry>560*560)continue;const al=(rx*b.vx+ry*b.vy)/v;if(al<=0||al/v>C.la)continue;const pe=(rx*b.vy-ry*b.vx)/v;if(Math.abs(pe)<C.rr)return{b,v,pe}}return null}
// which way to roll: sideways to the bullet, the side he's already on first, onto open floor he can see
function blRollA(z,T){const ux=T.b.vx/T.v,uy=T.b.vy/T.v,s=T.pe>=0?1:-1;for(const k of[s,-s]){const a=Math.atan2(-ux*k,uy*k),ex=z.x+Math.cos(a)*BLC.rd,ey=z.y+Math.sin(a)*BLC.rd;if(blOK(ex,ey)&&los(z,{x:ex,y:ey}))return a}return null}
// a corner near the player: c sees the player, h (a step away) doesn't; he can get to it in a straight line
function blCover(z,Q){const C=BLC;let best=null,bs_=1e9;
 for(let ri=0;ri<3;ri++){const r=C.c0+(C.c1-C.c0)*ri/2;for(let i=0;i<16;i++){const a=i/16*6.283+ri*.2,c={x:Q.x+Math.cos(a)*r,y:Q.y+Math.sin(a)*r},dz=Math.hypot(c.x-z.x,c.y-z.y);
  if(dz>C.cm||!blOK(c.x,c.y)||!los(c,Q))continue;let h=null;
  for(let j=0;j<8&&!h;j++){const b=j/8*6.283;for(const s of[34,54]){const q={x:c.x+Math.cos(b)*s,y:c.y+Math.sin(b)*s};if(blOK(q.x,q.y)&&!los(q,Q)&&los(c,q)){h=q;break}}}
  if(!h)continue;const hd=Math.hypot(h.x-c.x,h.y-c.y),c8={x:c.x+(h.x-c.x)/hd*8,y:c.y+(h.y-c.y)/hd*8};if(!los(c8,Q)||!(los(z,h)||los(z,c)))continue;const sc=dz+Math.abs(r-C.cp)*.5;if(sc<bs_){bs_=sc;best={c,h,st:0,t:0,n:0}}}}
 return best}
// does the corner still work? he can shoot from it, and (once there) the player still can't see the duck spot
function blCvOK(V,Q){return alive(Q)&&los(V.c,Q)&&Math.hypot(V.c.x-Q.x,V.c.y-Q.y)<470&&(V.st==0||!los(V.h,Q))}
function svBill(z,Q,d,sg,aim,dt,can){const C=BLC,D=SVS[2];if(!z.bo)blOut(z);
 // lines: a taunt now and then, and once when he's down to half health
 z.bt=(z.bt??C.t0)-dt;if(z.bt<=0&&!z.sl){z.bq=((z.bq||0)+1)%2;svSay(z,BLL.tn[z.bq],2.6);z.bt=C.t0+Math.random()*(C.t1-C.t0)}
 if(!z.bh&&z.hp<z.mh*.5){z.bh=1;svSay(z,BLL.tn[1],2.6);z.bq=1;z.bt=Math.max(z.bt,6)}
 // fresh out of the garage he jogs over (BLC.fv × his speed, below) until he first has the player in sight within BLC.fd px
 if(z.hj&&(sg&&d<C.fd||z.cv||!alive(Q)))z.hj=0;
 z.rc=(z.rc||0)-dt;
 // a roll under way
 if(z.rl){const R=z.rl;R.t+=dt;if(R.t>=C.rt){z.rl=null;z.rc=C.cd+Math.random()*C.cv;for(let i=0;i<6;i++)pt.push({x:z.x+rnd(-8,8),y:z.y+18,vx:rnd(-40,40),vy:rnd(-30,-5),l:.35,c:'#b8a88a'})}else return[R.a,C.rd/C.rt,0]}
 // a bullet coming: try to roll out of its way
 if(z.rc<=0){const T=blThreat(z);if(T){(z.bi||(z.bi=new WeakSet())).add(T.b);if(Math.random()<C.dc){const a=blRollA(z,T);if(a!=null){z.rl={t:0,a,f:Math.cos(a)<-.2?-1:Math.cos(a)>.2?1:Math.cos(z.fa)<0?-1:1};z.cv=null;sfx('roll',z.x,z.y,.7);
   for(let i=0;i<5;i++)pt.push({x:z.x+rnd(-6,6),y:z.y+18,vx:-Math.cos(a)*60+rnd(-20,20),vy:rnd(-25,-5),l:.3,c:'#b8a88a'});return[a,C.rd/C.rt,0]}}z.rc=C.mc}}
 // cover: find a corner, duck behind it, step out to shoot, duck back
 if(d<C.cl||!alive(Q))z.cv=null;else{z.cvt=(z.cvt||0)-dt;if(z.cv&&!blCvOK(z.cv,Q))z.cv=null;if(!z.cv&&z.cvt<=0){z.cvt=C.ci;z.cv=blCover(z,Q)}}
 if(z.cv){const V=z.cv,to=(p,v)=>{const dx=p.x-z.x,dy=p.y-z.y,dd=Math.hypot(dx,dy);return dd<1.5?null:[Math.atan2(dy,dx),Math.min(v,dd/dt),0]};V.t+=dt;
  if(V.st==0){const tg=los(z,V.h)?V.h:V.c,m=to(tg,D.sp*C.mv);if(!m&&tg===V.h){V.st=1;V.t=0;V.w=C.h0+Math.random()*(C.h1-C.h0)}else if(V.t>6){z.cv=null;z.cvt=C.na}if(z.cd<=0&&can())svFire(z,aim);return m}
  if(V.st==1){if(V.t>=V.w){V.st=2;V.t=0}return null}
  if(V.st==2){if(los(z,Q))V.sn=1;if(z.cd<=0&&can())svFire(z,aim);if(V.t>=C.pk){V.n++;if(!V.sn){z.cv=null;z.cvt=C.na}else if(V.n>=C.pn){z.cv=null;z.cvt=0}else{V.st=3;V.t=0;V.sn=0}}return to(V.c,D.sp)}
  if(V.st==3){const m=to(V.h,D.sp*C.mv);if(!m){V.st=1;V.t=0;V.w=C.h0+Math.random()*(C.h1-C.h0)}return m}}
 // nowhere to hide: strafe and shoot, as he always did (or, fresh out of the garage, jog over)
 const[a,m]=svKite(z,Q,d,sg,dt);if(z.cd<=0&&can())svFire(z,aim);return[a,D.sp*m*(z.hj?C.fv:1),0]}
// a roll (svDraw): his whole body tumbles once over, round its middle, squashed a little, the gun tucked in
function blDraw(z,fy,fl,k,h){const u=Math.min(1,z.rl.t/BLC.rt),cy=fy-h*.42,r=(z.rl.f||fl)*u*6.283;X.save();X.translate(z.x,cy);X.rotate(r);X.translate(-z.x,-cy);svBody(2,z.x,fy-Math.sin(Math.PI*u)*4,fl,1,k,z.fa,{gun:false,sq:.86});X.restore()}
Object.assign(SF,{
// a dodge roll: a cloth rustle and a thump as he goes over
roll:(t,d)=>{noise(t,.22,.22,d,'bandpass',900,400,1.4,.02);osc('sine',110,60,t+.18,.12,.22,d);noise(t+.18,.07,.18,d,'lowpass',600);return .32}});
