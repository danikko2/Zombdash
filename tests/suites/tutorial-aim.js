// The tutorial's zoomed-in view: the mouse crosshair is drawn where the mouse is, at any window size (Dec 21: it was drawn off the
// screen, because the zoom was worked out from the smaller view while the zoomed world was being drawn).
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
let fails = 0;
for (const [w, h] of [[1280, 800], [1920, 1080], [900, 480]]) fails += H.runSuite(`
boot();
{S.dev=0;S.tut=0;S.ac.tut=0;tutAgain();mapId=0;sel=0;TUTF=1;start();if(!TUT)tutStart();const z=tutZ();ok(TUT&&z>1,'(the tutorial runs, zoomed in '+z.toFixed(2)+' at '+W+'x'+H+')');
 tick(1);draw();   // the first frame places the camera
 P.inp='any';MSE.on=1;const f0=retDraw1;let C_=null;retDraw1=function(x,y){C_=[(x-cam.x)*z,(y-cam.y)*z];return f0.apply(this,arguments)};
 for(const[fx,fy]of[[.2,.3],[.85,.25],[.5,.5],[.7,.8]]){mouse.x=W*fx;mouse.y=H*fy;const W0=W,mx=mouse.x,my=mouse.y;tick(1);C_=null;draw();ok(C_&&Math.abs(C_[0]-mx)<3&&Math.abs(C_[1]-my)<3&&W==W0,'mouse at '+mx.toFixed(0)+','+my.toFixed(0)+': crosshair at '+(C_?C_.map(v=>v.toFixed(0)).join():'not drawn'));
  const want=Math.atan2(my-(P.y-cam.y)*z,mx-(P.x-cam.x)*z);ok(Math.abs(Math.atan2(Math.sin(P.a-want),Math.cos(P.a-want)))<.05,'and the survivor faces it (off by '+(Math.atan2(Math.sin(P.a-want),Math.cos(P.a-want))*57.3).toFixed(1)+' degrees)')}
 TUT.ph=4;TUT.k=.5;{const z2=tutZ();ok(z2>1&&z2<z,'(pulling back, zoom '+z2.toFixed(2)+')');let D=null;retDraw1=function(x,y){D=[(x-cam.x)*z2,(y-cam.y)*z2]};mouse.x=W*.3;mouse.y=H*.6;draw();ok(D&&Math.abs(D[0]-W*.3)<3&&Math.abs(D[1]-H*.6)<3,'right while the camera pulls back too')}
 retDraw1=f0}
`, { html, width: w, height: h }).length;
console.log('TOTAL fails', fails);
