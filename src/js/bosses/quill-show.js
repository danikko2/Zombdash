//# bosses/quill-show.js — Dr. Quill's sounds and her tunes: a polite waltz in D minor (qll1), the same waltz rolling (qll2), the same with no way to stop (qll3), what it was before anything went wrong, a music box, in the cold and at the end (qllq, qlle). All made here, no files (Dec 25, 2026)
// ================= two instruments of her own: a music box, and strings that are plucked =================
{const n0=note;note=function(ins,n,t,dur,v){if(ins!='qlbox'&&ins!='qlpiz')return n0.apply(this,arguments);const c=AU.c,f=mf(midi(n)),g=c.createGain(),box=ins=='qlbox',L=box?1.5:.24;g.connect(AU.duck);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.0006,t+L);
 for(const[k,a,l]of box?[[1,1,L],[3.01,.24,L*.5],[5.42,.12,L*.22]]:[[1,1,L],[2,.3,L*.6]]){const o=c.createOscillator(),h=c.createGain();o.type=box||k>1?'sine':'triangle';o.frequency.value=f*k;h.gain.setValueAtTime(a,t);h.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(h);h.connect(g);o.start(t);o.stop(t+l+.05)}}}
// ================= sounds =================
{const dry=(t,d,n,sp,v,f)=>{for(let i=0;i<n;i++)noise(t+i*sp*rnd(.8,1.25),.018,v*rnd(.6,1),d,'bandpass',f*rnd(.75,1.35),0,5,.001)},ice=(t,d,n,sp,v)=>{for(let i=0;i<n;i++)osc('sine',rnd(1900,5200),0,t+i*sp*rnd(.5,1.4),rnd(.12,.5),v*rnd(.4,1),d,.001)};
Object.assign(SF,{
 // ----- her room: the pen, its cap, the chair, sensible heels, the drawer -----
 qlpen1:(t,d)=>{noise(t,.06,.22,d,'bandpass',3300,2300,2.2,.01);noise(t+.075,.05,.18,d,'bandpass',2500,3600,2.2,.01);if(Math.random()<.4)noise(t+.15,.03,.2,d,'bandpass',4200,0,3,.002);return .22},
 qlcap:(t,d)=>{noise(t,.012,.4,d,'highpass',3200);osc('sine',2300,1500,t,.03,.16,d,.001);noise(t+.07,.014,.42,d,'bandpass',2200,0,3);return .14},
 qlchair:(t,d)=>{noise(t,.24,.34,d,'bandpass',620,470,5,.03);vox('sawtooth',190,150,t+.02,.2,.10,d,900,24,18,.04);noise(t+.25,.03,.3,d,'lowpass',900,300);return .34},
 qlheel:(t,d)=>{osc('sine',240,110,t,.05,.3,d,.001);noise(t,.016,.3,d,'bandpass',2100,0,2);noise(t+.055,.012,.14,d,'bandpass',1500,0,2);return .12},
 qldrawer:(t,d)=>{noise(t,.24,.34,d,'bandpass',420,760,1.6,.05);noise(t+.24,.05,.5,d,'lowpass',1300,300);osc('triangle',210,120,t+.24,.09,.26,d,.002);dry(t+.27,d,4,.022,.3,3400);return .45},
 qlsit:(t,d)=>{noise(t,.3,.26,d,'lowpass',1400,300,.8,.05);osc('sine',130,58,t+.2,.16,.34,d,.01);noise(t+.45,.5,.09,d,'bandpass',900,500,1.6,.14);return 1},
 qltock:(t,d)=>{osc('sine',196,150,t,.5,.4,d,.002);osc('triangle',392,300,t,.16,.2,d,.001);noise(t,.03,.42,d,'bandpass',1300,0,2);osc('sine',98,96,t+.01,1.3,.24,d,.004);return 1.4},
 // ----- the serum: it shines, it goes in, the heart, what comes through her coat -----
 qlglow:(t,d)=>{for(const[f,s,v]of[[587,0,.10],[831,.12,.08],[1175,.24,.07],[1661,.36,.045]])osc('sine',f,f*1.01,t+s,1.5-s,v,d,.3);osc('sine',147,196,t,1.3,.16,d,.4);noise(t+.1,1.1,.05,d,'bandpass',4200,6400,3,.4);return 1.6},
 qlprick:(t,d)=>{noise(t,.02,.42,d,'highpass',4600);osc('sine',2900,1700,t,.05,.16,d,.001);noise(t+.05,.10,.16,d,'bandpass',2300,5200,2.4,.02);return .2},
 qlheart:(t,d)=>{osc('sine',84,40,t,.17,.62,d,.006);osc('sine',74,36,t+.24,.2,.5,d,.006);noise(t,.05,.16,d,'lowpass',300);return .5},
 qlpop1:(t,d)=>{noise(t,.05,.34,d,'bandpass',1000,3400,1.6,.002);osc('sine',420,95,t,.06,.34,d,.001);osc(P12,1700,2300,t+.02,.05,.05,d,.002);return .13},
 qlpop:(t,d)=>{osc('sine',210,620,t,.07,.4,d,.002);noise(t+.02,.12,.4,d,'bandpass',900,2400,1,.004);dry(t+.06,d,7,.02,.3,2700);return .3},
 qlname:(t,d)=>{for(const[f,s]of[[587,0],[698,.13],[831,.26]])for(const[k,a,l]of[[1,.17,2],[3.01,.05,.8],[5.4,.03,.3]])osc('sine',f*k,0,t+s,l,a,d,.002);osc('sine',73,72,t+.26,2.1,.4,d,.02);vox('sawtooth',147,146,t+.26,1.8,.07,d,700,4,2,.3);dry(t+.5,d,16,.03,.16,3200);return 2.5},
 // ----- syringes, the big needle -----
 qldraw:(t,d)=>{osc('sine',330,1050,t,.32,.13,d,.05);noise(t,.32,.2,d,'bandpass',700,2600,3,.08);noise(t+.33,.02,.3,d,'highpass',3000);return .4},
 qlthrow:(t,d)=>{for(let i=0;i<3;i++){noise(t+i*.035,.10,.32,d,'bandpass',1500+i*320,4400,1.6,.008);osc('sine',2300+i*240,3300,t+i*.035,.06,.05,d,.004)}return .24},
 qldash:(t,d)=>{noise(t,.42,.5,d,'bandpass',420,2500,1,.07);osc('sawtooth',90,210,t,.3,.12,d,.05);osc('sine',150,70,t,.2,.3,d,.01);return .5},
 qlstuck:(t,d)=>{osc('sine',160,60,t,.16,.5,d,.002);noise(t,.05,.5,d,'bandpass',1700,700,1.4);for(const[f,v]of[[740,.18],[1110,.1],[1870,.05]])vox('triangle',f,f*.98,t+.02,.75,v,d,5200,17,f*.03,.004);return .9},
 qltug:(t,d)=>{vox('sawtooth',240,330,t,.13,.12,d,1100,30,16,.03);noise(t,.12,.16,d,'bandpass',900,1500,4,.03);return .18},
 // ----- her laboratory: buttons, valves, steam, the surgeon's light, the bell -----
 qlbutton:(t,d)=>{noise(t,.03,.5,d,'lowpass',1500,400);osc('triangle',170,90,t,.09,.42,d,.002);osc(P25,880,880,t+.11,.09,.09,d,.004);osc(P25,1320,1320,t+.21,.14,.08,d,.004);return .4},
 qlvalve:(t,d)=>{noise(t,.8,.2,d,'bandpass',900,3800,2.4,.3);vox('triangle',140,310,t,.8,.14,d,900,13,9,.2);dry(t,d,8,.09,.2,1500);return .9},
 qlsteam:(t,d)=>{noise(t,.9,.42,d,'highpass',1700,3000,.7,.02);noise(t,.7,.42,d,'bandpass',700,350,.8,.01);osc('sine',95,45,t,.24,.4,d,.004);return 1},
 qllamp:(t,d)=>{noise(t,.03,.5,d,'bandpass',900,0,2);osc('triangle',130,120,t,.12,.34,d,.002);osc('sawtooth',100,100,t+.1,.8,.05,d,.1);osc('sine',1200,1200,t+.12,.7,.035,d,.2);return 1},
 qlpen:(t,d)=>{for(let i=0;i<4;i++)vox('sine',1300+i*60,1750+i*40,t+i*.13,.11,.06,d,6000,30,60,.02);noise(t,.55,.10,d,'bandpass',2700,3500,3,.05);return .6},
 qlzap:(t,d)=>{osc('sawtooth',1500,240,t,.34,.15,d,.002);osc('sine',2600,700,t,.2,.12,d,.001);noise(t,.55,.32,d,'highpass',3200,5200,.8,.004);osc('sine',120,60,t,.2,.28,d,.003);return .6},
 qlbell:(t,d)=>{for(const[f,v,l]of[[2093,.2,1.3],[4210,.09,.7],[6300,.04,.3]]){osc('sine',f,f*.998,t,l,v,d,.001);osc('sine',f,f*.998,t+.17,l*1.1,v*.9,d,.001)}noise(t,.012,.24,d,'highpass',5000);return 1.6},
 // ----- the quills: how they stand up, fly, stick, hum and come back -----
 qlrattle1:(t,d)=>{dry(t,d,7,.021,.95,2600);return .2},
 qlrattle:(t,d)=>{dry(t,d,30,.019,1.05,2500);dry(t+.05,d,20,.026,.8,1500);return .75},
 qlumb:(t,d)=>{noise(t,.16,.62,d,'lowpass',1500,260,.8,.012);osc('sine',150,52,t,.2,.6,d,.006);noise(t+.13,.02,.5,d,'bandpass',2600,0,2.4);osc('triangle',760,520,t+.13,.07,.16,d,.001);dry(t+.15,d,10,.016,.28,3200);return .45},
 qlring:(t,d)=>{noise(t,.34,.42,d,'bandpass',1500,6200,.9,.006);for(let i=0;i<9;i++)osc('sine',rnd(1700,3900),0,t+i*.008,rnd(.12,.34),.05,d,.001);osc('sine',220,80,t,.16,.42,d,.003);return .45},
 qlfan:(t,d)=>{for(let i=0;i<5;i++)noise(t+i*.022,.11,.3,d,'bandpass',1300+i*260,5200,1.4,.005);osc('sine',200,90,t,.13,.34,d,.003);return .3},
 qlstick:(t,d)=>{noise(t,.026,.5,d,'bandpass',2300,900,2.4,.001);osc('sine',560,170,t,.05,.34,d,.001);vox('triangle',910,890,t+.01,.16,.06,d,4000,34,40,.004);return .2},
 qltick:(t,d)=>{osc('sine',3300,2500,t,.05,.16,d,.001);noise(t,.012,.3,d,'highpass',4200);return .08},
 qlhum:(t,d)=>{for(const[f,v]of[[147,.13],[220,.11],[294,.09],[415,.06],[587,.05]])vox('sawtooth',f*.97,f*1.05,t,1.3,v,d,1700,21,f*.02,.7);osc('sine',1175,1240,t+.3,1,.05,d,.6);return 1.4},
 qlwhoosh:(t,d)=>{noise(t,.75,.5,d,'bandpass',700,4600,1,.14);for(let i=0;i<14;i++)osc('sine',rnd(1500,3600),0,t+rnd(0,.5),.12,.04,d,.003);osc('sine',90,190,t,.5,.24,d,.1);return .9},
 // ----- the ball -----
 qlcurl:(t,d)=>{noise(t,.3,.36,d,'lowpass',2200,500,.8,.03);dry(t+.08,d,18,.014,.34,2100);osc('sine',420,120,t,.34,.26,d,.02);return .45},
 qlbounce:(t,d)=>{osc('sine',130,46,t,.2,.62,d,.002);noise(t,.09,.52,d,'bandpass',1200,500,1);dry(t+.02,d,12,.012,.4,2800);osc(P12,240,560,t+.02,.12,.07,d,.004);return .32},
 qlflop:(t,d)=>{noise(t,.18,.46,d,'lowpass',1100,240,.8,.01);osc('sine',120,48,t,.2,.5,d,.004);osc('sine',900,330,t+.1,.55,.09,d,.02);dry(t+.12,d,9,.03,.26,2600);return .75},
 // ----- what grows -----
 qlgrow:(t,d)=>{dry(t,d,12,.03,.3,1100);vox('sawtooth',70,96,t,.5,.13,d,420,16,10,.12);return .6},
 qlgrow2:(t,d)=>{vox('sawtooth',52,118,t,1.4,.30,d,640,11,9,.2);osc('sine',40,92,t,1.4,.44,d,.2);for(let i=0;i<26;i++)noise(t+i*.05*rnd(.8,1.2),.03,.12+.3*i/26,d,'bandpass',rnd(700,2800),0,4,.001);noise(t+.2,1.2,.2,d,'bandpass',380,1500,1,.5);return 1.7},
 // ----- the big one: hands, arms, the running, what she tears loose, her voice -----
 qlreach:(t,d)=>{vox('sawtooth',74,132,t,.5,.17,d,520,8,6,.12);noise(t,.46,.24,d,'bandpass',420,1200,1.4,.16);dry(t+.1,d,8,.04,.2,2000);return .6},
 qlslam:(t,d)=>{osc('sine',118,28,t,.5,.95,d,.002);noise(t,.22,.72,d,'lowpass',1200,150,.8,.002);noise(t,.05,.42,d,'bandpass',2300,900,1.4);dry(t+.04,d,14,.024,.34,1800);return .7},
 qlsweep:(t,d)=>{noise(t,.55,.62,d,'bandpass',260,1700,.9,.12);osc('sine',70,150,t,.42,.34,d,.08);dry(t+.12,d,16,.018,.3,2500);return .7},
 qlstep:(t,d)=>{osc('sine',96,42,t,.13,.5,d,.003);noise(t,.05,.34,d,'lowpass',900,260);dry(t+.01,d,4,.013,.24,2400);return .2},
 qlgrowl:(t,d)=>{vox('sawtooth',98,142,t,.8,.24,d,640,19,12,.12);vox('sawtooth',196,262,t+.04,.75,.09,d,1500,7,8,.2);noise(t,.7,.1,d,'bandpass',700,1300,2,.2);return .95},
 // (she is sorry about it: three voices that fall, over a very low one)
 qlroar:(t,d)=>{for(const[f,g,v]of[[523,349,.12],[415,262,.13],[311,208,.12]])vox('sawtooth',f,g,t,1.25,v,d,1500,6,f*.022,.09);vox('sawtooth',88,52,t,1.3,.26,d,480,13,9,.05);osc('sine',62,34,t,1,.42,d,.03);noise(t,.9,.12,d,'bandpass',1300,600,1,.06);return 1.5},
 qlcrash:(t,d)=>{osc('sine',96,24,t,.8,.8,d,.002);noise(t,.5,.66,d,'lowpass',1500,110,.8,.002);for(let i=0;i<12;i++)noise(t+i*.03*rnd(.7,1.4),.07,.36*(1-i/15),d,'bandpass',rnd(500,3000),0,3,.001);dry(t+.05,d,20,.02,.3,2300);return 1},
 // ----- the cold: the tank, ice that grows, ice that cracks, all of it at once -----
 qltank:(t,d)=>{for(const[f,v,l]of[[311,.26,1],[523,.18,.8],[884,.1,.5],[1490,.05,.3]])osc('sine',f,f*.994,t,l,v,d,.002);osc('sine',120,50,t,.2,.6,d,.002);noise(t,.06,.5,d,'bandpass',1500,700,1.4);noise(t+.06,.9,.17,d,'highpass',3000,4600,.7,.1);return 1.1},
 qlfreeze:(t,d)=>{noise(t,.9,.42,d,'highpass',5200,1500,.8,.02);ice(t,d,26,.03,.10);for(const[f,s]of[[1175,0],[1480,.09],[1760,.18],[2349,.27]])osc('sine',f,f*1.004,t+s,1.3,.10,d,.004);osc('sine',180,44,t,.5,.46,d,.004);return 1.7},
 qlcrack:(t,d)=>{for(const s of[0,.045,.10,.13]){noise(t+s*rnd(.8,1.3),.022,.6,d,'bandpass',rnd(1700,3600),0,2.2,.001);osc('sine',rnd(2200,3900),0,t+s,.08,.09,d,.001)}osc('triangle',330,140,t,.07,.24,d,.001);return .25},
 qlburst:(t,d)=>{noise(t,.4,.62,d,'highpass',2100,4200,.7,.002);ice(t,d,22,.02,.13);osc('sine',150,46,t,.3,.6,d,.002);noise(t,.12,.5,d,'bandpass',900,400,1);return .8},
 qlburst2:(t,d)=>{noise(t,.5,.66,d,'bandpass',600,5200,.7,.003);osc('sine',190,40,t,.45,.8,d,.002);dry(t+.03,d,34,.012,.4,2700);return .7},
 qlshatter:(t,d)=>{osc('sine',130,26,t,1.1,.66,d,.003);noise(t,1.1,.46,d,'highpass',1800,5600,.6,.003);for(let k=0;k<3;k++)ice(t+k*.16,d,24,.022,.12-.03*k);for(const[f,s]of[[2349,.5],[2960,.72],[3520,.98],[4699,1.3]])osc('sine',f,f*.999,t+s,1.5,.05,d,.002);noise(t+.5,1.6,.08,d,'highpass',5600,7600,.6,.3);return 2.9},
 // ----- the lamps of the room -----
 qlclunk:(t,d)=>{noise(t,.03,.6,d,'lowpass',1900,420);osc('triangle',142,70,t,.13,.5,d,.001);osc('sawtooth',100,58,t+.02,.18,.07,d,.004);return .25},
 qlpower:(t,d)=>{osc('sawtooth',196,24,t,1.5,.16,d,.01);osc('sine',146,20,t,1.6,.5,d,.01);noise(t,.05,.5,d,'bandpass',800,300,1);noise(t,1.2,.12,d,'lowpass',900,80,1,.02);return 1.8},
 qlalarm:(t,d)=>{for(let i=0;i<2;i++){vox('sawtooth',370,466,t+i*.62,.5,.17,d,1800,3,3,.04);osc(P25,185,233,t+i*.62,.5,.10,d,.04)}return 1.3}})}
// ================= her tunes. n/len, in sixteenths; three beats a bar =================
{const S_=s=>s.replace(/\|/g,' ').trim().split(/\s+/).map(q=>{const[n,l]=q.split('/'),k=+(l||1);return[n,...Array(k-1).fill(n=='.'?'.':'-')].join(' ')}).join(' '),
 // chords, one a bar: what is plucked on the second and third beat, and the bass under it
 CH={Dm:['D','F4','A4','D5'],E7:['E','G#4','B4','D5'],A7:['A','G4','A4','C#5'],Bb:['A#','F4','A#4','D5'],Em:['E','G4','A#4','D5'],D7:['D','F#4','A4','C5'],Gm:['G','G4','A#4','D5'],DA:['A','F4','A4','D5'],F:['F','F4','A4','C5'],AC:['C#','E4','A4','G4'],Eb:['D#','G4','A#4','D#5'],D:['D','F#4','A4','D5'],G:['G','G4','B4','D5'],A:['A','E4','A4','C#5'],Bm:['B','F#4','B4','D5'],GA:['A','G4','B4','D5']},
 oc=n=>({D:2,E:2,A:1,'A#':1,G:2,F:2,'C#':2,'D#':2,B:1})[n],
 bass=(L,f)=>L.map(k=>{const n=CH[k][0],o=oc(n);return f(n+o,n+(o+1))}).join(' '),
 pah=(L,i,f)=>L.map(k=>f(CH[k][i])).join(' '),rep=(s,n)=>Array(n).fill(s).join(' ');
 // sixteen bars that mean well, sixteen in which it takes over
 const A='D5/4 F5/4 A5/4 | G#5/6 A5/2 F5/4 | E5/4 F5/4 G5/4 | F5/6 E5/2 D5/4 | A#4/4 D5/4 F5/4 | E5/6 F5/2 D5/4 | C#5/4 E5/4 A5/4 | A4/8 ./4 | D5/4 F5/4 A5/4 | C6/6 A5/2 F#5/4 | A#5/4 A5/4 G5/4 | D5/4 G5/4 A#5/4 | A5/6 G#5/2 A5/2 F5/2 | E5/4 C#5/4 A4/4 | D5/8 ./4 | ./4 A4/2 B4/2 C#5/2 E5/2',
  B='D6/6 C6/2 A#5/4 | A5/6 G5/2 F5/4 | G5/4 A#5/4 D6/4 | C#6/8 A5/4 | F5/2 G5/2 A5/2 F5/2 D5/4 | E5/2 F5/2 G5/2 E5/2 C#5/4 | D5/2 F5/2 A5/2 D6/2 A5/2 F5/2 | G#5/4 B5/4 D6/4 | D#6/6 D6/2 A#5/4 | G5/4 A#5/4 D#6/4 | D6/6 A5/2 F5/4 | D5/4 F5/4 A5/4 | G5/4 E5/4 A#4/4 | A4/4 C#5/4 E5/4 | D5/8 A4/4 | D5/2 ./2 A5/2 ./2 C#5/2 E5/2',
  ca=['Dm','E7','A7','Dm','Bb','Em','A7','A7','Dm','D7','Gm','Gm','DA','A7','Dm','A7'],cb=['Bb','F','Gm','A7','Dm','AC','Dm','E7','Eb','Eb','DA','Dm','Em','A7','Dm','A7'],c1=[...ca,...cb],c2=[...cb,...ca],
  dn=s=>s.replace(/([A-G]#?)(\d)/g,(_,n,o)=>n+(o-1)),up=s=>s.replace(/([A-G]#?)(\d)/g,(_,n,o)=>n+(+o+1));
 const oom=(a,b)=>`${a}/3 ./1 ${b}/2 ${a}/2 ${b}/2 ${a}/2`,p23=n=>`./4 ${n}/2 ./2 ${n}/2 ./2`,roll=(a,b)=>`${a}/1 ${a}/1 ${b}/1 ${a}/1 ${a}/1 ${b}/1 ${a}/1 ${a}/1 ${b}/1 ${a}/1 ${b}/1 ${b}/1`,run=(L)=>L.map(k=>{const[,a,b,c]=CH[k];return`${a} ${b} ${c} ${b} ${a} ${b} ${c} ${b} ${a} ${b} ${c} ${b}`}).join(' '),heavy=(a,b)=>`${a}/2 ${a}/1 ${a}/1 ${b}/2 ${a}/2 ${b}/1 ${b}/1 ${a}/2`,hold=(L,i)=>L.map(k=>CH[k][i]+'/12').join(' ');
 // 1: the waltz as she would have it: plucked, quick, in good order; it has teeth all the same
 MUS.qll1={bpm:188,ch:[{i:'bass',v:.34,s:S_(bass(c1,oom))},{i:'lead',v:.115,s:S_(A+' '+B)},...[1,2,3].map(i=>({i:'qlpiz',v:.095,s:S_(pah(c1,i,p23))})),{i:'qlbox',v:.05,s:S_(rep('./192',1)+' '+B)},{i:'d',v:.56,s:S_(rep('k/2 h/2 s/2 h/2 h/2 h/1 h/1',15)+' k/2 h/2 s/2 s/2 s/1 s/1 s/1 s/1 '+rep('k/2 h/2 s/2 h/1 k/1 s/2 h/1 h/1',15)+' k/2 s/2 s/2 s/2 t/2 t/2')}]};
 // 2: the same, rolling: four times three where there were three times four
 MUS.qll2={bpm:212,ch:[{i:'bass',v:.34,s:S_(bass(c2,roll))},{i:'lead',v:.12,s:S_(B+' '+A)},{i:'arp',v:.05,s:S_(run(c2))},{i:'ghost',v:.085,s:S_(hold(c2,2))},{i:'qlpiz',v:.07,s:S_(pah(c2,3,n=>`${n}/3 ${n}/3 ${n}/3 ${n}/3`))},{i:'d',v:.6,s:S_(rep('k h h s h h k h k s h h',31)+' k s s k s s s s s t t t')}]};
 // 3: it goes on by itself: the tune is down in the bass now, over it a choir, and very high and small the box plays on, two bars behind
 MUS.qll3={bpm:176,ch:[{i:'bass',v:.35,s:S_(bass(c1,heavy))},{i:'lead',v:.13,s:S_(dn(A)+' '+dn(B))},{i:'lead',v:.06,s:S_(A+' '+B)},...[1,3].map(i=>({i:'ghost',v:.085,s:S_(hold(c1,i))})),{i:'qlbox',v:.075,s:S_('./24 '+up(A)+' '+up(B).split('|').slice(0,14).join('|'))},{i:'d',v:.66,s:S_(rep('k/1 k/1 h/2 s/2 k/2 s/1 h/1 k/1 h/1',31)+' k s s s k s s s t t t t')}]};
 // in the cold, and at the end: what the tune was before
 const Q='D5/4 F#5/4 A5/4 | G5/6 A5/2 F#5/4 | E5/4 F#5/4 G5/4 | F#5/6 E5/2 D5/4 | B4/4 D5/4 F#5/4 | E5/6 F#5/2 D5/4 | C#5/4 E5/4 A5/4 | A4/8 ./4 | D5/4 F#5/4 A5/4 | D6/6 A5/2 F#5/4 | B5/4 A5/4 G5/4 | D5/4 G5/4 B5/4 | A5/6 G5/2 F#5/4 | E5/4 C#5/4 E5/4 | D5/12 | ./12',cq=['D','A','A','D','Bm','G','A','A','D','D','G','G','D','GA','D','D'];
 MUS.qllq={bpm:104,ch:[{i:'qlbox',v:.17,s:S_(Q)},{i:'ghost',v:.05,s:S_(hold(cq,2))},{i:'bass',v:.16,s:S_(bass(cq,(a,b)=>b+'/10 ./2'))}]};
 MUS.qlle={bpm:84,ch:[{i:'qlbox',v:.19,s:S_(Q)},...[1,3].map(i=>({i:'ghost',v:.045,s:S_(hold(cq,i))})),{i:'bass',v:.17,s:S_(bass(cq,(a,b)=>b+'/10 ./2'))}]};
 for(const k of['qll1','qll2','qll3','qllq','qlle'])for(const ch of MUS[k].ch)Object.assign(ch,pn(ch.s))}
