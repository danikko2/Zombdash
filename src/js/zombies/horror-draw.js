//# zombies/horror-draw.js — how the secret base's zombies (types 51 to 55) look: their figures, and what is drawn over the light so that it shows in the dark: sleepers' z's, rings of noise, lines of light, the glint of a knife, bubbles (Dec 25, 2026)
// ---------- bubbles without a name ----------
function hrrBubble(x,y,L,a){X.save();X.globalAlpha=a;X.font='16px VT323, ui-monospace, monospace';const tw=Math.max(...L.map(s=>X.measureText(s).width))+14,th=L.length*15+10,bx=Math.round(x-tw/2),by=Math.round(y-th-12);
 X.fillStyle='#16111c';X.fillRect(bx-2,by-2,tw+4,th+4);X.fillStyle='#f4f1e6';X.fillRect(bx,by,tw,th);X.fillStyle='#16111c';X.beginPath();X.moveTo(x-5,by+th+1);X.lineTo(x+5,by+th+1);X.lineTo(x,by+th+8);X.fill();X.fillStyle='#f4f1e6';X.beginPath();X.moveTo(x-3,by+th-1);X.lineTo(x+3,by+th-1);X.lineTo(x,by+th+5);X.fill();
 X.textAlign='center';X.textBaseline='alphabetic';X.fillStyle='#16111c';L.forEach((s,i)=>X.fillText(s,x,by+15+i*15));X.restore()}
const hrrSay2=(x,y,s)=>{if(s&&s.l>0)hrrBubble(x,y,s.L,Math.min(1,s.l/.3,(s.m-s.l)/.15+.2))};
const hrrOn=(x,y,m)=>x>cam.x-m&&x<cam.x+W+m&&y>cam.y-m&&y<cam.y+H+m;
// ---------- on the ground, under everybody ----------
function hrrGround(){const now=performance.now()/1000;
 for(const f of GSDF){if(!hrrOn(f.x,f.y,20))continue;const u=1-f.t/f.T;X.save();X.globalAlpha=.34*u*(hrrPh()?1.4:1);X.translate(f.x,f.y);X.rotate(f.a);X.fillStyle='#17151a';X.fillRect(-4,-1.5,5,3);X.fillRect(2,-1.5,3,3);X.restore()}
 for(const r of NSHR){const u=r.t/r.T,R=r.r*Math.pow(u,.7);if(!hrrOn(r.x,r.y,R))continue;X.save();X.globalAlpha=(r.k=='step'?.3:.42)*(1-u);X.strokeStyle='#bcd0ff';X.lineWidth=r.k=='step'?1.5:2.5;X.beginPath();X.ellipse(r.x,r.y,R,R*.86,0,0,7);X.stroke();X.restore()}
 // where the shields will push
 for(const L of RIOL){if(L.st!='push'&&L.st!='bat')continue;const N=HRRN.rio,w=Math.min(L.per||1,L.M.length)*N.gap/2+12,r=L.st=='push'?N.pl:N.bl,u=Math.min(1,L.t/(L.st=='push'?N.pw:N.bw));if(L.hit)continue;X.save();X.translate(L.x,L.y+12);X.rotate(L.a);X.globalAlpha=.1+.2*u;X.fillStyle='#ff5a3a';X.fillRect(8,-w,r,w*2);X.globalAlpha=.5*u;X.strokeStyle='#ffb070';X.lineWidth=2;X.strokeRect(8,-w,r*u,w*2);X.restore()}
 for(const z of zs){if(!z.hrr||!(z.hp>0))continue;
  if(z.ri_&&!z.ri_.L&&(z.ri_.st=='push'||z.ri_.st=='bat')&&!z.ri_.hit){const N=HRRN.rio,A=z.ri_,r=A.st=='push'?N.pl:N.bl,u=Math.min(1,A.t/(A.st=='push'?N.pw:N.bw));X.save();X.globalAlpha=.1+.2*u;X.fillStyle='#ff5a3a';X.beginPath();X.moveTo(z.x,z.y+10);X.arc(z.x,z.y+10,r,z.ha-1,z.ha+1);X.closePath();X.fill();X.restore()}
  if(z.ns&&z.ns.st=='h'&&!z.ns.hit){const N=HRRN.nsh,u=Math.min(1,z.ns.t/N.wind),x=z.x+Math.cos(z.ha)*18,y=z.y+14+Math.sin(z.ha)*18;X.save();X.globalAlpha=.14+.2*u;X.fillStyle='#ff4a2a';X.beginPath();X.ellipse(x,y,N.reach,N.reach*.8,0,0,7);X.fill();X.globalAlpha=.7;X.strokeStyle='#ff8a5a';X.lineWidth=2;X.beginPath();X.ellipse(x,y,N.reach*u,N.reach*.8*u,0,0,7);X.stroke();X.restore()}
  if(z.mi&&z.mi.st=='reach'&&!z.mi.hit){const N=HRRN.mim,u=Math.min(1,z.mi.t/N.wind);X.save();X.translate(z.x,z.y+12);X.rotate(z.ha);X.globalAlpha=.1+.25*u;X.fillStyle='#ff4a2a';X.fillRect(0,-13,N.arm*(.3+.7*u),26);X.restore()}}}
{const h0=zHoles;zHoles=function(){const r=h0.apply(this,arguments);try{if(mode!='menu')hrrGround()}catch(e){hrrSay('ground',e)}return r}}
// ---------- the figures (plain ones, until their own sheets are there) ----------
const hrrBox=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(Math.round(x),Math.round(y),w,h)};
const HRRP={
 nsh(z,d0){d0(z);const y=z.y-24;hrrBox(z.x-8,y,16,5,'#2c3566');hrrBox(z.x-7,y+1,14,2,'#5a6ab0');for(let i=0;i<4;i++)hrrBox(z.x-9,z.y-12+i*6,18,2,i%2?'#e8e4f4':'#6a78b8')},
 rio(z,d0){const A=z.ri_,back=Math.sin(z.ha)<-.3;const sh=()=>{if(!(A.sh>0)||A.sg)return;const x=z.x+Math.cos(z.ha)*11,y=z.y+Math.sin(z.ha)*7,w=8+Math.abs(Math.sin(z.ha))*16;X.save();X.globalAlpha=.5;hrrBox(x-w/2,y-24,w,40,'#bfe0f4');X.globalAlpha=1;X.strokeStyle='#1c2430';X.lineWidth=1.5;X.strokeRect(Math.round(x-w/2),Math.round(y-24),w,40);X.fillStyle='#e8f6ff';for(let i=0;i<A.cr*3;i++)X.fillRect(x-w/2+(i*7+3)%w,y-20+i*8%34,2,5);X.restore()};if(back)sh();d0(z);hrrBox(z.x-7,z.y-30,14,8,A.sg?'#7a2020':'#20262e');if(!back)sh()},
 mdc(z,d0){const c=Math.cos(z.ha);d0(z);hrrBox(z.x-Math.sign(c||1)*9-5,z.y-16,10,14,'#c02a2a');hrrBox(z.x-Math.sign(c||1)*9-3,z.y-13,6,3,z.md.st=='chg'?'#8fe6ff':'#ffd84a')},
 mim(z,d0){const A=z.mi,u=A.st=='unf'?Math.min(1,A.t/HRRN.mim.unf):A.st=='sit'||A.st=='hello'?0:1;X.save();if(u>0){X.translate(z.x,z.y+18);X.scale(1+.1*u,1+.9*u);X.translate(-z.x,-z.y-18)}
  if(!mimStill(z))d0(z);X.restore()},
 gsd(z,d0){const A=z.gd,N=HRRN.gsd,v=z.hv_>8?N.a1:N.a0,k=hrrPh()?N.ph:1;X.save();X.globalAlpha=A.see>0?(Math.random()<.25?.35:.95):v*k*1.6;d0(z);X.restore()}};
function mimStill(z){const A=z.mi;if(A.ci==null)A.ci=mimWho();const p=A.p0||(A.p0={ci:A.ci,v:0,x:z.x,y:z.y,a:z.ha,cur:(CH[A.ci]||{}).w||0,mv:0,fk:0,rl:0,inv:0,cb:{down:1}});p.ci=A.ci;p.a=z.ha;if(!crOn(p))return 0;const x=p.x,y=p.y;p.x=z.x;p.y=z.y;p.mv=z.hv_>4?1:0;crTick(p,x,y,1/60);const{c}=crPic(p);if(!c.cv)return 0;X.imageSmoothingEnabled=false;X.drawImage(c.cv,Math.round(z.x)-CRAX,Math.round(z.y+18)-CRAY);return 1}
{const d0=zDr;zDr=function(z){const k=z&&z.hrr&&hrrKey(z.t);if(!k||z.ri>0&&!z._rd)return d0.apply(this,arguments);
 X.save();if(z.hst>0){X.translate((Math.random()-.5)*3,(Math.random()-.5)*2)}if(z.gup>0){const u=1-z.gup/.7;X.translate(z.x,z.y+16);X.scale(1+.2*(1-u),.15+.85*u);X.translate(-z.x,-z.y-16)}
 try{HRRP[k](z,d0)}catch(e){hrrSay('draw '+k,e);d0(z)}X.restore()}}
// ---------- over the light ----------
function hrrOver(){const now=performance.now()/1000;
 for(const z of zs){if(!(z.hp>0)||!hrrOn(z.x,z.y,90))continue;
  if(z.ns){const A=z.ns;if(A.st=='s'){X.save();X.fillStyle='#dfe6ff';X.textAlign='center';X.font='bold 13px VT323, ui-monospace, monospace';for(let i=0;i<3;i++){const u=((now*.42+z.ph+i/3)%1);X.globalAlpha=.75*Math.sin(Math.PI*u);X.font=(9+i*3+u*4|0)+'px VT323, ui-monospace, monospace';X.fillText('z',z.x+7+u*12+Math.sin(u*6+i)*2,z.y-26-u*22)}X.restore()}
   if(A.say)hrrSay2(z.x,z.y-34,A.say)}
  if(z.md&&(z.md.st=='chg')){const A=z.md,u=Math.min(1,A.t/HRRN.mdc.chg);X.save();X.lineCap='round';for(const b of A.tg){X.globalAlpha=.25+.45*u;X.strokeStyle='#6ad8ff';X.lineWidth=5;X.beginPath();X.moveTo(z.x,z.y-10);X.lineTo(b.x,b.y+10);X.stroke();X.globalAlpha=.6+.4*Math.random();X.strokeStyle='#eafcff';X.lineWidth=1.6;X.beginPath();X.moveTo(z.x,z.y-10);for(let i=1;i<6;i++)X.lineTo(z.x+(b.x-z.x)*i/6+rnd(-5,5)*u,z.y-10+(b.y+20-z.y)*i/6+rnd(-5,5)*u);X.lineTo(b.x,b.y+10);X.stroke();X.globalAlpha=.35*u;X.fillStyle='#8fe6ff';X.beginPath();X.ellipse(b.x,b.y+12,18,8,0,0,7);X.fill()}X.restore()}
  if(z.gd&&z.gd.st=='knife'){const u=z.gd.t/HRRN.gsd.wind,x=z.x+Math.cos(z.ha)*9,y=z.y-12;X.save();X.globalCompositeOperation='lighter';X.globalAlpha=Math.sin(Math.PI*Math.min(1,u*1.2));X.fillStyle='#ffffff';X.translate(x,y);X.rotate(now*2);X.fillRect(-9,-.8,18,1.6);X.fillRect(-.8,-9,1.6,18);X.restore()}
  if(z.mi&&z.mi.say)hrrSay2(z.x,z.y-32,z.mi.say)}
 for(const L of RIOL)if(L.say){const o=L.sg||L.M[0];if(o)hrrSay2(o.x,o.y-34,L.say)}}
{const t0=svTalk;svTalk=function(){t0.apply(this,arguments);if(mode!='menu'&&X)try{hrrOver()}catch(e){hrrSay('over',e)}}}
