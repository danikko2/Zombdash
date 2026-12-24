//# world/doors.js — open wooden doors in a doorway, for any map (the School polish, Dec 11): wall styles 'sdoor' (one door) and
//# 'sdoor2' (double doors). Not solid, like every doorway style, so walking and the zombies' paths don't change. Flat maps: a
//# threshold (the 'door' and 'french' pictures). The 2.5D view: the doors stand up, swung right open, flat against the wall
//# beside the opening: a building's outside doors open outward, others to the side the camera sees when there is room there (no wall, lockers,
//# board or counter in the way), else to the other side; each door is as see-through as the wall it lies against. A double doorway
//# has a metal post (a mullion) in its middle (drawn only: big zombies still fit through).
cmAddWall({id:'sdoor',n:'Wooden door (open)',fl:0,walk:1,f:(g,x,y,w,h,c)=>CMWI.door.f(g,x,y,w,h,c)});
cmAddWall({id:'sdoor2',n:'Double wooden doors (open)',fl:0,walk:1,f:(g,x,y,w,h,c)=>CMWI.french.f(g,x,y,w,h,c)});
const SDA=0,SDH=80,SDT={};   // SDA: how far off the wall an open door stands (15° read as a tilted card in the 2.5D view: flat it is, like the French doors)
// a door's picture (30×80): a metal frame, wooden panel, a narrow window, a kick plate, three hinges on the hinge edge (hl: on the
// left), a push bar (bar) or a lever handle on the other edge
function sdTex(hl,bar){const k=(hl?'L':'R')+(bar?'b':'');if(SDT[k])return SDT[k];const c=document.createElement('canvas');c.width=30;c.height=80;const q=c.getContext('2d'),R=(col,x,y,w,h)=>{q.fillStyle=col;q.fillRect(hl?x:30-x-w,y,w,h)};
 R('#16111c',0,0,30,80);R('#9aa0a8',1,1,28,78);R('#8a5430',3,3,24,74);q.globalAlpha=.35;for(const x of[6,11,15,20,24])R(x%2?'#6a3c20':'#a86a3e',x,4,1,72);q.globalAlpha=1;
 R('#16111c',15,8,8,26);R('#5a7a90',16,9,6,24);R('rgba(255,255,255,.35)',16,9,2,10);   // the window, toward the handle side
 R('#b8bcc4',3,66,24,10);R('#8a9098',3,66,24,1);   // kick plate
 for(const y of[7,38,70])R('#3a3a40',1,y,2,4);   // hinges
 if(bar){R('#2a2a30',5,40,22,3);R('#c8ccd4',5,40,22,1.5);R('#2a2a30',5,37,2,6);R('#2a2a30',25,37,2,6)}else{R('#2a2a30',23,38,3,5);R('#d8c070',21,40,6,2)}
 return SDT[k]=c}
// the doors of the doorway walls in W (V.W), for pvAfter (perspective-models.js pvFrench calls this for each one)
function sdDoorItem(w,W,roofAt){const hz=w.x1-w.x0>=w.y1-w.y0,a0=hz?w.x0:w.y0,a1=hz?w.x1:w.y1,n2=w.s=='sdoor2',m=(a0+a1)/2,lw=n2?(a1-a0)/2:a1-a0;
 const inP=hz?roofAt(m,w.y1+10,0):roofAt(w.x1+10,m,0),inN=hz?roofAt(m,w.y0-10,0):roofAt(w.x0-10,m,0),outside=!!inP!=!!inN;
 // the wall pieces each side of the opening, on its line (a door takes the see-through of the wall it lies against)
 const nb=W.filter(o=>o!==w&&!o.walk&&(hz?Math.abs(o.y0-w.y0)<1&&Math.abs(o.y1-w.y1)<1&&(Math.abs(o.x1-a0)<1.5||Math.abs(o.x0-a1)<1.5):Math.abs(o.x0-w.x0)<1&&Math.abs(o.x1-w.x1)<1&&(Math.abs(o.y1-a0)<1.5||Math.abs(o.y0-a1)<1.5)));
 const lo=nb.find(o=>hz?Math.abs(o.x1-a0)<1.5:Math.abs(o.y1-a0)<1.5),hi=nb.find(o=>hz?Math.abs(o.x0-a1)<1.5:Math.abs(o.y0-a1)<1.5);
 // is there room on side sd (+1: south/east) for a door hinged at end e (0: a0, 1: a1) folding away from the opening?
 const A=(typeof CMAR!='undefined'&&CMAR||[]).filter(o=>o&&/^(lockers|cubbies|board|counter|kline)$/.test(o.a));
 const room=(sd,e)=>{const pl=sd>0?(hz?w.y1:w.x1):(hz?w.y0:w.x0),u0=e?a1:a0-lw,u1=e?a1+lw:a0,b0=Math.min(pl,pl+sd*(lw*Math.sin(SDA)+3)),b1=Math.max(pl,pl+sd*(lw*Math.sin(SDA)+3));
  const R=hz?[u0+1,b0+.5,u1-1,b1-.5]:[b0+.5,u0+1,b1-.5,u1-1],hit=(x0,y0,x1,y1)=>x0<R[2]&&x1>R[0]&&y0<R[3]&&y1>R[1];
  return !W.some(o=>o!==w&&!o.walk&&hit(o.x0,o.y0,o.x1,o.y1))&&!A.some(o=>hit(o.x,o.y,o.x+o.w,o.y+o.h))};
 const ok=sd=>n2?room(sd,0)&&room(sd,1):room(sd,0)||room(sd,1);
 const pref=outside?[inP?-1:1]:[1,-1];let sd=pref.find(ok);if(sd==null)sd=pref[0];
 const pl=sd>0?(hz?w.y1:w.x1)+.6:(hz?w.y0:w.x0)-.6,ends=n2?[0,1]:[room(sd,1)&&!room(sd,0)?1:0];
 const lv=ends.map(e=>e?[a1,a1+lw]:[a0,a0-lw]),ext=lw*Math.sin(SDA)+2,mx=hz?m:pl+sd*ext/2,my=hz?pl+sd*ext/2:m;
 return{hz,sd,pl,lv,n2,bar:outside,m,w,lo,hi,r:roofAt(hz?m:w.x0,hz?w.y0:m,12)||null,mx,my,fy:hz?Math.max(pl,pl+sd*ext):w.y1,
  fp:[hz?[a0-lw,Math.min(pl,pl+sd*ext),a1+lw,Math.max(pl,pl+sd*ext)]:[Math.min(pl,pl+sd*ext),a0-lw,Math.max(pl,pl+sd*ext),a1+lw]],
  ak(){return'|'+((this.lo&&this.lo.al)||1).toFixed(2)+((this.hi&&this.hi.al)||1).toFixed(2)+((w.al)||1).toFixed(2)},dr:sdDoorDraw}}
function sdDoorDraw(f,g,c,pr){const W_=(u,off)=>f.hz?[u,f.pl+off*f.sd]:[f.pl+off*f.sd,u];
 const lf=f.hz?-f.sd:f.sd,ga=g.globalAlpha;   // seen from the door's side, along +u is to the left when lf > 0
 // the mullion: a metal post in the middle of a double doorway, the wall's thickness, up to the lintel
 if(f.n2){g.globalAlpha=ga*((f.w.al)||1);const w=f.w,x0=f.hz?f.m-1.5:w.x0,x1=f.hz?f.m+1.5:w.x1,y0=f.hz?w.y0:f.m-1.5,y1=f.hz?w.y1:f.m+1.5,fy=c.y>y1?y1:y0,fx=c.x>x1?x1:x0;
  pvPoly(g,[pr(fx,y0,0),pr(fx,y1,0),pr(fx,y1,SDH),pr(fx,y0,SDH)],'#6a7078');pvPoly(g,[pr(x0,fy,0),pr(x1,fy,0),pr(x1,fy,SDH),pr(x0,fy,SDH)],'#9aa0a8')}
 // (FT maps: a door against the outside of a north wall is behind that wall: pvAfter already shows it dimmed through it, so it does not fade with it too)
 const bk=typeof HS!='undefined'&&HS&&HS.FT&&f.hz&&f.sd<0&&c.y>f.pl;
 for(const[hx,ex]of f.lv){const side=ex<hx?f.lo:f.hi;g.globalAlpha=ga*(bk?1:(side&&side.al)||1);
  const d=Math.sign(ex-hx),lw=Math.abs(ex-hx),fx=hx+d*lw*Math.cos(SDA),fo=lw*Math.sin(SDA),H0=W_(hx,0),F0=W_(fx,fo);
  // the door's face (its hinge on the left or the right as seen), its free edge's thickness, its top
  const hl=(d<0)==(lf>0),L=hl?H0:F0,Rr=hl?F0:H0;pvFaceH(g,sdTex(hl,f.bar),[0,0,30,80],L,Rr,0,SDH,pr);
  const e0=W_(fx-d*.4,fo+1.6);pvPoly(g,[pr(F0[0],F0[1],0),pr(e0[0],e0[1],0),pr(e0[0],e0[1],SDH),pr(F0[0],F0[1],SDH)],'#6a3c20');
  const h0=W_(hx,1.6);pvPoly(g,[pr(H0[0],H0[1],SDH),pr(F0[0],F0[1],SDH),pr(e0[0],e0[1],SDH),pr(h0[0],h0[1],SDH)],'#8a9098')}
 g.globalAlpha=ga}
