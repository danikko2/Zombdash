// The Zombdash logo after the studio door, and the recorded lobby music (intro/logo.js, audio/lobby-music.js).
const H = require('../../tools/lib/headless');
H.runSuite(`
const src=[];
{const C=AudioContext.prototype,o=C.createBufferSource;C.decodeAudioData=function(b,f){const q={sampleRate:this.sampleRate,duration:32.9,rec:1};f(q);return Promise.resolve(q)};
C.createBufferSource=function(){const n=o.call(this),s=n.start,p=n.stop;n.start=(t,a)=>{if(n.buffer&&n.buffer.rec&&n.loop){n.t0=t;n.at=a;src.push(n)}s(t,a)};n.stop=t=>{n.end=t;p(t)};return n}}
S.tut=1;S.ac.name='Tester';
const tap=()=>{for(const f of docL.pointerdown)f({})};
const live=()=>src.filter(n=>n.end==null);
ok(mode=='splash','it starts on the studio door');
tick(5);tap();ok(mode=='splash'&&!ZL,'a tap in the first moment does nothing');
secs(2);ok(!AU.trk&&!src.length,'the studio door is silent');
tap();tick(2);ok(ZL&&mode=='intro','a tap after it brings the logo');
ok(src.length==1&&src[0].at===0&&AU.trk=='menu','the logo music starts once, from its first sound');
ok(near(src[0].loopEnd-src[0].loopStart,1084235/48000,1e-9)&&src[0].loopStart>LBM.intro,'it loops by exactly the length of the lobby loop, inside the theme');
ok(src[0].loopEnd<32.9,'the loop ends inside the file');
key('x');ok(ZL.sk==null,'a tap too early in the logo does not skip it');
secs(3);ok(ZL&&mode=='intro'&&near(ZL.t,AT_-src[0].t0,.03),'the logo runs on the clock of the sound');
{const t=ZL.t;AT_+=1;NOW_+=16;loop(NOW_);ok(near(ZL.t,t+1.0,.06),'after a dropped second the picture catches up with the sound')}
while(ZL&&ZL.t<ZLG.menu+.1)tick(1);
ok(mode=='menu'&&ZL,'the menu is built behind the black');
key('Enter');ok(ZL&&ZL.sk==null&&mode=='menu','keys do nothing until the menu is clear');
while(ZL)tick(1);ok(near(AT_-src[0].t0,ZLG.end,.05),'the menu is clear as the theme starts');
ok(src.length==1&&live().length==1,'the same music goes on: no second copy');
options(0);secs(1);menu();hub();secs(30);ok(src.length==1&&live().length==1,'moving around the menus leaves it alone');
{const n=started;secs(2);ok(started==n,'the old menu tune does not play with it')}
music('game');ok(!live().length&&AU.trk=='game','a run stops it');
music('menu');ok(live().length==1&&near(live()[0].at,LBM.intro+LBM.loop,1e-9),'back at the menu: the loop from its start, without the logo');
music('menu');ok(live().length==1,'asked for twice, it plays once');
{src.length=0;music(null);menu();ok(live().length==1,'the lobby music plays in the menu');
S.dt=S.dt||{};setGM('f');mapId=0;S.tut=1;start();secs(1);ok(mode=='play'&&!live().length&&AU.trk=='game','a run starts: the lobby music stops');
const m0=src.length;zs=[];brkStart(0);secs(1);ok(BRK&&AU.trk=='calm'&&src.length==m0,'the break between waves does not play it');
{const n=started;secs(1);ok(started>n,'the old tune plays there')}
pauseMenu();secs(1);ok(mode=='pause'&&AU.trk=='calm'&&src.length==m0,'nor does the pause menu in a break');resume();
brkEnd();pauseMenu();secs(1);ok(mode=='pause'&&AU.trk=='game'&&src.length==m0,'nor the pause menu in a wave');resume();
menu();ok(AU.trk=='menu'&&live().length==1,'back in the menu it plays again')}
music(null);
startIntro();secs(2);src.length=0;tap();secs(1.5);tap();
ok(mode=='menu'&&live().length==1&&near(live()[0].at,LBM.intro+LBM.loop,1e-9),'a tap skips the logo: menu and loop at once');
secs(.6);ok(!ZL,'the black clears quickly after a skip');
music(null);AU.c.state='suspended';startIntro();secs(2);tap();src.length=0;secs(1);ok(ZL&&!ZL.go,'without sound it waits a moment');
secs(8);ok(!ZL&&mode=='menu','then the logo plays without it and the menu opens');AU.c.state='running';
{const c=AU.c,g=AU.out.gain,seen=[];g.cancelScheduledValues=()=>{};g.linearRampToValueAtTime=(v,t)=>seen.push(v);let sus=0;c.suspend=()=>{sus++;c.state='suspended';return Promise.resolve()};
c.state='running';sndAway();ok(AU.away&&seen[0]===0,'leaving the game fades all sound to silence at once');
sndAway();ok(seen.length==1,'told twice (hidden, then closed), it does it once');
document.hidden=true;const re=c.resume;let rs=0;c.resume=function(){rs++;return re.apply(this,arguments)};unlock();ok(AU.away&&!rs,'a late touch as the game closes does not start the sound again');document.hidden=false;c.resume=re;
sndBack();ok(!AU.away&&seen[1]===1,'coming back brings the sound back')}
music(null);S.dev=1;S.dt=S.dt||{};S.dt.oldi=1;startIntro();secs(2);src.length=0;tap();tick(3);ok(!ZL&&mode=='intro','test switch Old opening: the old scene');
endIntro();{const n=started;secs(2);ok(started>n&&!src.length,'and the old menu tune')}
`);
