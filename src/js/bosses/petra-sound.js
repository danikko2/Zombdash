//# bosses/petra-sound.js — the temple guardian's sounds (stone, keys, string, light) and her two tunes; whoever shoots at closed stone plays the first of them note by note (Dec 25, 2026)
// Made by code like all of them (audio/sound.js: osc, noise, vox); checked with node tools/sound-check.js ptr
// PTRTU: the tune the shots play (ptrring): the first bars of ptr1; it goes on where it was while shots follow each other, and starts anew after a pause
const PTRTU=[587,587,698,587,440,587,659,698,659,587,440,466,466,587,698,784,698,587,523,523,659,784,880,784,659,523,587,587,698,587,880,784,698,1175,1047,880,698,784,880],PTRTN={i:0,t:-9};
// a struck stone: a tone and two of its partials that do not fit it, gone at once
const ptrStone=(f,t,v,d,l=.3)=>{osc('sine',f,f*.998,t,l,v,d,.002);osc('sine',f*2.76,f*2.74,t,l*.42,v*.42,d,.001);osc('sine',f*5.4,f*5.36,t,l*.2,v*.2,d,.001);noise(t,.018,v*1.1,d,'bandpass',Math.min(7000,f*4),0,2,.001)},
 ptrRocks=(t,d,n,s,v,lo=260,hi=1500)=>{for(let i=0;i<n;i++)noise(t+i*s+Math.random()*s,.05+Math.random()*.06,v*(1-i/n*.7),d,'bandpass',rnd(lo,hi),rnd(lo*.6,lo*1.4),3.2)},
 // stone dragged over stone: rough, in small jerks
 ptrGrate=(t,d,l,v,f0,f1)=>{const n=Math.ceil(l/.055);for(let i=0;i<n;i++){const u=i/n;noise(t+i*.055,.07,v*1.9*(.45+Math.random()*.55)*Math.sin(Math.PI*Math.min(1,.12+u)),d,'bandpass',(f0+(f1-f0)*u)*rnd(.85,1.2),0,2.4,.012)}noise(t,l,v*.5,d,'lowpass',f0*.7,f1*.5,.8,l*.2)};
Object.assign(SF,{
 // the insects stop
 ptrhush:(t,d)=>{for(let i=0;i<11;i++)osc('sine',rnd(3700,4300),rnd(3700,4300),t+i*.075,.05,.05*(1-i/12),d,.01);noise(t+.7,2.2,.12,d,'lowpass',260,70,.8,.9);osc('sine',62,48,t+.9,1.9,.14,d,.7);return 3},
 // she walks; her keys; the pole on the floor
 ptrstep:(t,d)=>{osc('sine',86,33,t,.26,.62,d,.003);noise(t,.2,.5,d,'lowpass',460,110,.8,.003);noise(t+.01,.05,.2,d,'bandpass',1500,700,2.4);ptrRocks(t+.05,d,2,.05,.12);return .4},
 ptrkeys:(t,d)=>{const n=6+Math.random()*4|0;for(let i=0;i<n;i++){const f=rnd(2700,6200),s=t+i*.034+Math.random()*.03;osc('sine',f,f*.995,s,rnd(.06,.2),.075,d,.001);osc('triangle',f*.5,f*.5,s,.04,.03,d,.001)}return .55},
 ptrknock:(t,d)=>{osc('triangle',210,118,t,.13,.5,d,.002);osc('sine',74,38,t,.4,.5,d,.004);noise(t,.05,.4,d,'bandpass',1300,600,1.8);noise(t+.02,.5,.13,d,'lowpass',300,90,.7,.01);return .6},
 // a shot on closed stone: the next note of her tune
 ptrring:(t,d)=>{const n=AU.c?AU.c.currentTime:0;if(n-PTRTN.t>1.1)PTRTN.i=0;PTRTN.t=n;ptrStone(PTRTU[PTRTN.i++%PTRTU.length]*(Math.random()<.08?1.5:1),t,.30,d,.26);return .32},
 ptrset:(t,d)=>{osc('triangle',150,84,t,.12,.4,d,.002);noise(t,.06,.35,d,'bandpass',900,500,2);ptrStone(440,t+.05,.13,d,.4);ptrStone(587,t+.12,.13,d,.5);return .7},
 // she lowers her head, scrapes the ground, runs; stone breaks
 ptrbrace:(t,d)=>{ptrGrate(t,d,.55,.5,300,460);vox('sawtooth',62,88,t,.7,.30,d,420,17,7,.12);return .8},
 ptrscrape:(t,d)=>{ptrGrate(t,d,.28,.62,700,420);osc('sine',120,60,t,.2,.2,d,.01);return .4},
 ptrcharge:(t,d)=>{vox('sawtooth',74,116,t,.8,.32,d,620,21,10,.08);noise(t,1.0,.42,d,'lowpass',220,620,.8,.25);osc('sine',44,66,t,.9,.4,d,.1);return 1.1},
 ptrcrash:(t,d)=>{noise(t,.07,.4,d,'highpass',1900,900,.7,.001);osc('sine',104,24,t,1.0,.5,d,.003);noise(t,1.5,.38,d,'lowpass',1500,70,.7,.004);ptrRocks(t+.06,d,15,.07,.42);ptrStone(196,t,.22,d,.9);return 1.9},
 ptrtrip:(t,d)=>{for(const[s,v]of[[0,.5],[.13,.4],[.24,.55]]){osc('sine',110,46,t+s,.16,v,d,.003);noise(t+s,.09,v,d,'bandpass',620,300,1.6)}noise(t+.34,.8,.42,d,'lowpass',800,80,.7,.004);osc('sine',80,26,t+.34,.7,.5,d,.004);ptrRocks(t+.38,d,7,.06,.3);return 1.3},
 ptrdaze:(t,d)=>{for(let i=0;i<5;i++){const f=[784,659,784,587,698][i];osc('sine',f,f*.98,t+i*.17,.3,.10,d,.02)}vox('triangle',220,172,t,1.5,.18,d,900,5.2,16,.15);noise(t+.1,1.4,.10,d,'highpass',3600,2400,.7,.4);return 1.7},
 ptrgrind:(t,d)=>{ptrGrate(t,d,1.05,.72,430,610);osc('sine',58,72,t,1,.13,d,.3);return 1.25},
 // the block: swung, lifted, brought down; the floor jumps
 ptrswing:(t,d)=>{noise(t,.44,.62,d,'bandpass',190,1050,1,.12);noise(t+.12,.36,.4,d,'lowpass',420,140,.8,.06);osc('sine',96,46,t+.04,.36,.34,d,.06);return .55},
 ptrlift:(t,d)=>{ptrGrate(t,d,.35,.4,360,520);noise(t+.2,.6,.34,d,'bandpass',240,900,1.1,.3);osc('sine',60,120,t+.1,.7,.26,d,.2);return .95},
 ptrslam:(t,d)=>{osc('sine',112,21,t,1.05,.52,d,.002);noise(t,.06,.42,d,'highpass',1500,700,.7,.001);noise(t,1.0,.42,d,'lowpass',1000,55,.7,.003);ptrRocks(t+.05,d,8,.06,.32);return 1.4},
 ptrthud:(t,d)=>{osc('sine',116,40,t,.26,.5,d,.003);noise(t,.16,.42,d,'lowpass',620,150,.8,.003);noise(t+.01,.04,.24,d,'bandpass',1200,700,2);return .36},
 ptrslab:(t,d)=>{osc('triangle',250,122,t,.08,.36,d,.002);noise(t,.05,.42,d,'bandpass',1050,560,3);noise(t+.16,.05,.3,d,'bandpass',760,420,3);return .28},
 ptrtock:(t,d)=>{osc('triangle',440,262,t,.17,.52,d,.002);osc('sine',130,52,t,.24,.42,d,.003);noise(t,.04,.42,d,'bandpass',1700,900,2);return .34},
 ptrroll:(t,d)=>{noise(t,.2,.5,d,'lowpass',230,170,1,.04);osc('sine',58,46,t,.18,.28,d,.03);if(Math.random()<.5)noise(t+.05,.04,.2,d,'bandpass',700,400,3);return .26},
 // the light: it gathers, opens, hums, goes out
 ptrgaze:(t,d)=>{for(const[f,g]of[[147,294],[220,440],[349,698]])osc('sine',f,g,t,2.7,.085,d,1.4);vox('sawtooth',73,147,t,2.8,.13,d,700,6,5,1.6);noise(t+.6,2.2,.09,d,'bandpass',1600,5200,1.2,1.6);return 3},
 ptrbeam:(t,d)=>{noise(t,.3,.4,d,'highpass',2200,4200,.7,.004);for(const f of[294,440,587,880])osc('triangle',f*.5,f,t,.16,.11,d,.01),osc('sine',f,f,t+.12,1.1,.08,d,.03);osc('sine',90,60,t,.7,.3,d,.01);return 1.4},
 ptrbeamon:(t,d)=>{vox('sawtooth',147,149,t,.85,.10,d,1100,9,5,.14);osc('sine',294,296,t,.85,.07,d,.14);noise(t,.8,.05,d,'bandpass',4200,3800,1.4,.2);return .95},
 ptrbeamoff:(t,d)=>{for(const f of[587,440,294])osc('sine',f,f*.42,t,.9,.10,d,.01);noise(t,.7,.16,d,'bandpass',3600,500,1,.01);return 1.1},
 ptrflare:(t,d)=>{osc('sine',740,1480,t,.22,.13,d,.03);osc('sine',1110,2220,t+.03,.22,.08,d,.03);noise(t,.3,.16,d,'highpass',4200,6200,.8,.05);osc('sine',92,70,t,.4,.24,d,.02);return .5},
 ptrwinddown:(t,d)=>{osc('sine',392,49,t,1.9,.20,d,.02);osc('triangle',196,41,t,1.7,.14,d,.02);noise(t+.2,1.8,.14,d,'lowpass',500,60,.8,.3);return 2.1},
 // closing time: the switch, and what hummed goes down
 ptrswitch:(t,d)=>{noise(t,.028,.6,d,'bandpass',2100,1500,1.6,.001);osc('square',170,92,t,.045,.30,d,.001);noise(t+.07,.02,.3,d,'bandpass',2900,2200,2);osc('sine',117,31,t+.06,1.1,.22,d,.02);osc('sine',234,58,t+.06,.8,.09,d,.02);return 1.3},
 // the broom's right end
 ptrsweep:(t,d)=>{noise(t,.38,.36,d,'highpass',1900,3400,.7,.10);noise(t+.02,.36,.44,d,'bandpass',760,1500,.9,.12);return .46},
 // the small guards; roots; the string; rubble; posts out of the ground
 ptrtok:(t,d)=>{osc('triangle',560,372,t,.06,.34,d,.001);noise(t,.03,.3,d,'bandpass',1500,1000,2.6);osc('sine',150,84,t,.08,.24,d,.002);return .14},
 ptrroot:(t,d)=>{for(let i=0;i<7;i++)vox('sawtooth',rnd(70,150),rnd(46,90),t+i*.07,.1,.20,d,640,30,18,.01);noise(t,.5,.34,d,'bandpass',420,900,1.2,.08);ptrRocks(t+.05,d,5,.07,.24,700,2400);return .75},
 ptrtwang:(t,d)=>{noise(t,.03,.5,d,'highpass',2600,1800,.8,.001);vox('sawtooth',392,196,t+.01,.75,.26,d,2200,19,38,.003);osc('triangle',196,98,t+.01,.6,.22,d,.003);noise(t+.12,.5,.2,d,'bandpass',500,1500,1,.2);return .95},
 ptrcrumble:(t,d)=>{ptrRocks(t,d,9,.045,.42,320,1900);osc('sine',120,52,t,.22,.28,d,.004);return .6},
 ptrgate:(t,d)=>{ptrGrate(t,d,1.05,.74,330,500);osc('sine',52,66,t,1.1,.16,d,.3);for(let i=0;i<4;i++){const s=t+1.02+i*.055;osc('triangle',190,96,s,.12,.34,d,.002);noise(s,.06,.36,d,'bandpass',900,500,2)}for(let i=0;i<7;i++)osc('sine',rnd(1700,2900),0,t+1.28+i*.04,.12,.045,d,.001);return 1.75},
 // a layer of her armor bursts; under it the spirals light up, from her feet to her head
 ptrburst:(t,d)=>{noise(t,.10,.4,d,'highpass',1600,800,.7,.001);osc('sine',132,26,t,1.2,.45,d,.002);noise(t,1.7,.33,d,'lowpass',2200,80,.7,.004);ptrRocks(t+.05,d,18,.07,.38,320,2100);for(const f of[147,220,311])ptrStone(f,t+.02,.16,d,1.1);return 2.1},
 ptrwake:(t,d)=>{[294,349,392,440,523,587,698,880,1175].forEach((f,i)=>ptrStone(f,t+i*.13,.17,d,.9));for(const f of[147,220,294])osc('sine',f,f,t+.3,1.9,.07,d,1);noise(t+.8,1.4,.07,d,'highpass',4200,6400,.8,.9);return 2.5},
 // her voice in the armor: hollow, strict; and without it
 ptrvoice:(t,d)=>{for(const[s,f,l]of[[0,122,.13],[.15,138,.12],[.29,116,.2]]){vox('sawtooth',f,f*.9,t+s,l,.24,d,760,7,3,.02);vox('square',f*.5,f*.47,t+s,l,.10,d,420,5,2,.02)}noise(t,.5,.05,d,'lowpass',400,200,1,.05);return .6},
 ptrpetra:(t,d)=>{for(const[s,f,l]of[[0,330,.07],[.09,392,.07],[.18,349,.06],[.27,294,.12]])vox('triangle',f,f*.93,t+s,l,.26,d,2100,8,6,.012),vox('sawtooth',f,f*.93,t+s,l,.05,d,2600,8,6,.012);return .45}});
// ================= her tunes =================
// ptr1: her heavy step (three, three, two), and over it a small tune that walks very straight. ptr2, without the armor: the same tune, higher, with a clock in it
MUS.ptr1={bpm:134,ch:[
{i:'bass',v:.34,s:'D2 . . D3 . . D2 . D2 . . D3 . . F2 . D2 . . D3 . . D2 . D2 . A2 . G2 . F2 . A#1 . . A#2 . . A#1 . A#1 . . A#2 . . D2 . C2 . . C3 . . C2 . C2 . G2 . F2 . E2 . D2 . . D3 . . D2 . D2 . . D3 . . F2 . D2 . . D3 . . D2 . F2 . . G2 . . A2 . D#2 . . D#3 . . D#2 . D#2 . . G2 . . A#2 . A1 . . A2 . . A1 . A1 . C#2 . E2 . G2 .'},
{i:'lead',v:.12,s:'D5 . D5 . F5 - D5 . A4 - - - D5 . E5 . F5 - - - E5 . D5 . A4 - - - - - . . A#4 . A#4 . D5 - F5 . G5 - F5 - D5 - . . C5 . C5 . E5 - G5 . A5 - G5 - E5 - C5 . D5 . D5 . F5 - D5 . A5 - - - G5 . F5 . D6 - - - C6 . A5 . F5 - G5 - A5 - . . A#5 - - A5 - - G5 - D#5 - - G5 - - A#5 - A5 - - - G5 - E5 - C#5 - E5 - A5 - - -'},
{i:'arp',v:.05,s:'D4 A4 F5 A4 D5 A4 F5 A4 D4 A4 F5 A4 D5 A4 F5 A4 D4 A4 F5 A4 D5 A4 F5 A4 D4 A4 F5 A4 D5 A4 F5 A4 A#3 F4 D5 F4 A#4 F4 D5 F4 A#3 F4 D5 F4 A#4 F4 D5 F4 C4 G4 E5 G4 C5 G4 E5 G4 C4 G4 E5 G4 C5 G4 E5 G4 D4 A4 F5 A4 D5 A4 F5 A4 D4 A4 F5 A4 D5 A4 F5 A4 D4 A4 F5 A4 D5 A4 F5 A4 D4 A4 F5 A4 D5 A4 F5 A4 D#4 A#4 G5 A#4 D#5 A#4 G5 A#4 D#4 A#4 G5 A#4 D#5 A#4 G5 A#4 A3 E4 C#5 E4 A4 E4 C#5 E4 A3 E4 C#5 E4 A4 E4 G5 E4'},
{i:'ghost',v:.10,s:'D4 - - - - - - - - - - - - - - - F4 - - - - - - - - - - - - - - - D4 - - - - - - - F4 - - - - - - - E4 - - - - - - - - - - - - - - - A4 - - - - - - - - - - - - - - - D4 - - - - - - - F4 - - - - - - - G4 - - - - - - - - - - - - - - - E4 - - - - - - - C#4 - - - - - - -'},
{i:'d',v:.66,s:'k . . t . . k . s . . t . t k . k . . t . . k . s . t t s . t t'}]};
MUS.ptr2={bpm:160,ch:[
{i:'bass',v:.34,s:'E2 . E2 E3 . E2 E2 . E2 . E2 E3 . G2 F2 . E2 . E2 E3 . E2 E2 . B1 . B1 B2 . A2 G2 . C2 . C2 C3 . C2 C2 . C2 . C2 C3 . E2 G2 . D2 . D2 D3 . D2 D2 . D2 . F#2 A2 . C3 A2 . E2 . E2 E3 . E2 E2 . E2 . E2 E3 . G2 F2 . A1 . A1 A2 . A1 A1 . A1 . C2 E2 . G2 E2 . F2 . F2 F3 . F2 F2 . F2 . A2 C3 . A2 F2 . B1 . B1 B2 . B1 B1 . D#2 . D#2 F#2 . A2 B2 .'},
{i:'lead',v:.125,s:'E5 . E5 . G5 - E5 . B4 - - - E5 . F#5 . G5 - - - F#5 . E5 . B5 - - - A5 . G5 . C6 - - - B5 . G5 . E5 - G5 - C6 - B5 - A5 - - - F#5 . D5 . F#5 - A5 - D6 - C6 - B5 . B5 . G5 - E5 . B5 . B5 . G5 - E5 . C6 - A5 - E5 - A5 - C6 - - - B5 - A5 - F5 . F5 . A5 - C6 . F6 - - - E6 . C6 . B5 - - - A5 - F#5 - D#5 - F#5 - A5 - B5 -'},
{i:'arp',v:.052,s:'E4 B4 G5 B4 E5 B4 G5 B4 E4 B4 G5 B4 E5 B4 G5 B4 E4 B4 G5 B4 E5 B4 G5 B4 B3 F#4 D5 F#4 B4 F#4 D5 F#4 C4 G4 E5 G4 C5 G4 E5 G4 C4 G4 E5 G4 C5 G4 E5 G4 D4 A4 F#5 A4 D5 A4 F#5 A4 D4 A4 F#5 A4 D5 A4 F#5 A4 E4 B4 G5 B4 E5 B4 G5 B4 E4 B4 G5 B4 E5 B4 G5 B4 A3 E4 C5 E4 A4 E4 C5 E4 A3 E4 C5 E4 A4 E4 C5 E4 F4 C5 A5 C5 F5 C5 A5 C5 F4 C5 A5 C5 F5 C5 A5 C5 B3 F#4 D#5 F#4 B4 F#4 D#5 F#4 B3 F#4 D#5 F#4 A4 B4 D#5 F#5'},
{i:'ghost',v:.105,s:'E4 - - - - - - - G4 - - - - - - - B4 - - - - - - - F#4 - - - - - - - G4 - - - - - - - E4 - - - - - - - F#4 - - - - - - - A4 - - - - - - - E4 - - - - - - - B4 - - - - - - - A4 - - - - - - - C5 - - - - - - - A4 - - - - - - - F4 - - - - - - - F#4 - - - - - - - D#4 - - - - - - -'},
{i:'d',v:.66,s:'k h k h s h k h k h k h s h s h k h k h s h k h k h s h s s t t'}]};
for(const k of['ptr1','ptr2'])for(const ch of MUS[k].ch)Object.assign(ch,pn(ch.s));
