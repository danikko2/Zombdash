//# world/vehicle-lights.js — Sirens, hazard blinkers and headlights on the 3D vehicle they belong to, on maps with collision at the feet
// These effects (kit-effects.js) are points on the map. Over a flat car that was right; a 3D car's lamps are up on its corners and its light bar on
// its roof, and lean with the camera, so the lights blinked beside it or under it (Main Street's red car: 50 px behind it). On these maps an effect
// within VLR px of a vehicle is drawn by the vehicle, on its own lamps, right after its picture: M.vl says where they are (whWagon, pvvCar).
const VLR=70,VLK={siren:1,hazard:1,headlights:1,fire:1,blaze:1},VLF={fire:.5,blaze:1};   // (VLF: a fire burns on the vehicle too: drawn when every piece is, so a car against it doesn't cover it, but before the people in front of it; how big at size 1)
// the vehicle an effect belongs to (d: the map being built, o: the effect): the nearest one within reach
function vlOf(d,o){if(!d||!d.ft||!VLK[o.fx])return null;let b=null,bd=VLR;for(const q of d.obj)if(q.veh){const e=Math.hypot(q.x-o.x,q.y-o.y);if(e<bd){bd=e;b=q}}return b}
// once a map: hand each such effect to its vehicle's model (pvh: its own drawing is left out, cmFxAnim)
function vlBind(V){V._vl=1;const C=HS.CX,D={ft:HS.FT,obj:CMOB};if(!C)return;for(const it of C.A){const o=it.o;if(!VLK[o.fx])continue;const q=vlOf(D,o),m=q&&V.PP.find(p=>p.src===q);if(m&&m.v3&&VLF[o.fx]){o.pvh=1;(V.FXF=V.FXF||[]).push({o,m})}else if(m&&m.v3&&m.v3.vl){o.pvh=1;(m.fxl=m.fxl||[]).push(o)}}}
function vlFires(V,g,c,Z,pr,x0,y0,x1,y1){const t=performance.now()/1000;for(const{o,m}of V.FXF){if(o.x<x0-90||o.x>x1+90||o.y<y0-30||o.y>y1+140||o.fx!='fire'&&!po(o,'fl',1)||m.r&&m.r.a>.5)continue;
 const e=typeof dpEye=='function'?dpEye(m.mx,c):c,q=(e===c?pr:dpPr(e,Z))(o.x,o.y,+po(o,'up',0)||0);fxPixFire(g,o,t,q[0],q[1],cl(+o.sc||1,.25,4)*VLF[o.fx])}}
// draw them: c the point the vehicle is seen from, pr its projection
function vlDraw(m,g,c,pr){const v=m.v3.vl,Fr=v.Fr,t=performance.now()/1000,a0=g.globalAlpha;
 const lamp=(s,u,h,n,col,r,on=1)=>{const p=Fr.W3(s,u,h),q=pr(p[0],p[1],p[2]),w=n?Fr.V3(n,0,0):null,see=!w||(c.x-p[0])*w[0]+(c.y-p[1])*w[1]>0;g.fillStyle=col;
  for(const[k,al]of[[1,.06],[.42,.15],[.2,see?.4:0]]){g.globalAlpha=al*on;g.beginPath();g.arc(q[0],q[1],r*k,0,7);g.fill()}if(see){g.globalAlpha=on;g.fillRect(Math.round(q[0])-2,Math.round(q[1])-2,4,3)}};
 for(const o of m.fxl){const s=cl(+o.sc||1,.25,4);
  if(o.fx=='hazard'){if((t*1.3+cmR(o,0,64))%1>=.5)continue;for(const e of[0,1])for(const u of[-1,1])lamp(e?v.L:0,u*(v.W/2-3.5),e?v.hf:v.hr,e?1:-1,'#ffa62a',24*s)}
  else if(o.fx=='headlights'){for(const u of[-1,1]){lamp(v.L,u*(v.W/2-5),v.hf,1,'#fff2cc',22*s);lamp(0,u*(v.W/2-4),v.hr,-1,'#ff3a2a',12*s,.8)}}
  else{const M=po(o,'m','police'),ph=cmR(o,0,63),k=Math.floor(t*6+ph*6)%4,B=v.bar||[v.L*.5,v.W/2-4,m.v3.H],A=M=='police'?[[-1,'#ff2a2a',k<2],[1,'#3a7aff',k>=2]]:M=='amb'?[[-1,'#ff2a2a',k%2==0],[1,'#ff2a2a',k%2==1]]:[[-1,'#ff2a2a',k<2],[1,'#ffffff',Math.floor(t*9+ph*9)%3==0]];
   for(const[u,col,on]of A)if(on)lamp(B[0],u*B[1]*.55,B[2],0,col,46*s)}}
 g.globalAlpha=a0}
