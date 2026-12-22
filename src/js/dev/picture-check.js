//# dev/picture-check.js — the 2.5D picture check (test mode switch "2.5D picture check"): how far the cached pictures are from fresh ones
// The 2.5D view paints each standing thing into a picture of its own and draws that picture until its lean is a pixel old
// (world/perspective-models.js pvCache, pvHonest). Three times the maps "jittered" because a picture was further off than the
// game reckoned (Dec 11 the School, Dec 13 Main Street, Dec 15 the Warehouse: pictures slid as one, stale wall cut-outs). This
// measures it instead of reckoning it: with the switch on, up to PVK_.n pictures a frame (in turn) are painted fresh beside what is
// on the screen and the two compared edge by edge. The frame meter's panel (switch "Frame time readout") shows the result every
// half second: the mean and the worst edge error in px, and how many of the checked pictures were 2 px or more off. Good: mean
// under half a pixel, worst 2. It costs a few ms a frame while on (it reads pictures back), so the frame times beside it are not
// the game's own. PVK_: the running numbers (s: sum of mean errors, c: pictures checked, w: the worst, b: how many 2 px or more off).
DTL.push(['pvc','2.5D picture check','on a 2.5D map, compares the standing pieces on screen with fresh paintings and shows how many pixels they are off in the Frame time readout (turn that on too)']);
const PVK_={n:10,i:0,f:0,s:0,c:0,w:0,b:0,A:null,T:null};
function pvChkFrame(){PVCN.chk=DT('pvc')&&mode=='play'?1:0;PVK_.f=0}
function pvChk(q,g,c,B,paint,e,yb,tp){if(PVK_.f>=PVK_.n||(PVK_.i++%7))return;   // (one picture in seven, so the same ones are not checked every frame)
 try{const x0=Math.floor(B[0])-6,y0=Math.floor(B[1])-6,w=Math.min(700,Math.ceil(B[2]-B[0])+12),h=Math.min(500,Math.ceil(B[3]-B[1])+12);if(w<4||h<4)return;
  if(!PVK_.A){const mk=()=>{const cv=document.createElement('canvas');cv.width=700;cv.height=500;return cv.getContext('2d',{willReadFrequently:true})};PVK_.A=mk();PVK_.T=mk()}
  const ga=PVK_.A,gt=PVK_.T;if(!ga||!gt||!ga.getImageData)return;PVK_.f++;
  for(const[q_,dr]of[[ga,()=>pvCachePut(ga,q,c,e,yb,tp)],[gt,()=>paint(gt)]]){q_.setTransform(1,0,0,1,0,0);q_.clearRect(0,0,w,h);q_.setTransform(1,0,0,1,-x0,-y0);q_.imageSmoothingEnabled=false;q_.save();try{dr()}catch(e){}q_.restore()}
  const r=pvChkCmp(ga.getImageData(0,0,w,h).data,gt.getImageData(0,0,w,h).data,w,h);if(!r)return;PVK_.s+=r.mean;PVK_.c++;if(r.p90>PVK_.w)PVK_.w=r.p90;if(r.p90>=2)PVK_.b++}catch(e){}}
// two pictures compared: in every row and column where both have something, how far apart their first and last solid pixels are.
// mean: the average of those; p90: nine in ten are within this (a thin sliver showing in one and not the other does not count).
// Too little showing (under 60 px, a piece nearly hidden by a wall): null
function pvChkCmp(a,t,w,h){const E=[];let un=0;const on=(d,i)=>d[i*4+3]>100;
 for(let y=0;y<h;y++){let al=-1,ar=-1,tl=-1,tr=-1;for(let x=0;x<w;x++){const i=y*w+x,pa=on(a,i),pt=on(t,i);if(pa){if(al<0)al=x;ar=x}if(pt){if(tl<0)tl=x;tr=x}if(pa||pt)un++}if(al>=0&&tl>=0)E.push(Math.abs(al-tl),Math.abs(ar-tr))}
 for(let x=0;x<w;x++){let at=-1,ab=-1,tt=-1,tb=-1;for(let y=0;y<h;y++){const i=y*w+x,pa=on(a,i),pt=on(t,i);if(pa){if(at<0)at=y;ab=y}if(pt){if(tt<0)tt=y;tb=y}}if(at>=0&&tt>=0)E.push(Math.abs(at-tt),Math.abs(ab-tb))}
 if(un<60||!E.length)return null;E.sort((p,q)=>p-q);return{mean:E.reduce((s,v)=>s+v,0)/E.length,p90:E[Math.floor(E.length*.9)],max:E[E.length-1]}}
// the frame meter's lines: pictures on screen, painted again a frame, the time allowed for it; with the check on, how far off they are
function pvChkText(frames){if(!(HS&&HS.PV)||!frames)return[];const L=[`2.5D   ${(PVCN.np/frames).toFixed(0)} pictures · ${(PVCN.nr/frames).toFixed(1)} new a frame · ${PVCN.bud.toFixed(1)} ms allowed`];PVCN.np=PVCN.nr=0;
 if(DT('pvc')){L.push(PVK_.c?`check  mean ${(PVK_.s/PVK_.c).toFixed(2)} px · worst ${PVK_.w} px · ${PVK_.b} of ${PVK_.c} off 2 px or more`:'check  no pictures to check here');PVK_.s=PVK_.c=PVK_.w=PVK_.b=0}return L}
