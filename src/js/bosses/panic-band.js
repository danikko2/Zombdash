//# bosses/panic-band.js — General Panic's band: the march is played by the fight itself, one beat at a time (pncBand), so that music, boots and orders can't drift apart, and it stops when he says HOLD; its sounds (Dec 25, 2026)
// A tune is a set of voices written like the game's own tracks (audio/sound.js pn: a letter a sixteenth, '-' holds, '.' rests), 32 beats long. PNCTN: the parade (march), the General on foot (duel), the last part (panic), arrival and end (roll).
// All of it is ours: a small, too proud march in F minor that knows only four chords.
const PNCTN={
 march:[
 {i:'bass',v:.34,s:'F2 - . . C2 - . . F2 - . . C2 - . . F2 - . . C2 - . . F2 - . G2 G#2 - C2 . A#1 - . . F2 - . . A#1 - . . F2 - . . C2 - . . G2 - . . C2 - D2 - E2 - C2 . F2 - . . C2 - . . F2 - . . C2 - . . C#2 - . . G#2 - . . C#2 - . . G#2 - . . A#1 - . . F2 - . . C2 - . . G2 - . . F2 - . . C2 - . . F2 - F2 - F2 - . .'},
 {i:'lead',v:.13,s:'F4 - . F4 F4 - . F4 G#4 - - - F4 - - . F4 - . F4 F4 - . G4 G#4 - G4 - F4 - C4 . A#4 - . A#4 A#4 - . A#4 C#5 - - - A#4 - - . G4 - . G4 A#4 - . G4 C5 - - - - - . C4 F4 - . F4 F4 - . F4 G#4 - - - C5 - - . C#5 - . C5 A#4 - . G#4 F4 - - - - - . F4 A#4 - G#4 - G4 - F4 - E4 - G4 - C5 - A#4 - G#4 - F4 . G4 - E4 . F4 - F4 - F4 - . .'},
 {i:'lead',v:.07,s:'C4 - . C4 C4 - . C4 F4 - - - C4 - - . C4 - . C4 C4 - . E4 F4 - E4 - C4 - G#3 . F4 - . F4 F4 - . F4 A#4 - - - F4 - - . E4 - . E4 G4 - . E4 G4 - - - - - . . C4 - . C4 C4 - . C4 F4 - - - G#4 - - . G#4 - . G#4 F4 - . F4 C#4 - - - - - . . F4 - F4 - E4 - C4 - C4 - E4 - G4 - E4 - F4 - C4 . C4 - C4 . C4 - C4 - C4 - . .'},
 {i:'arp',v:.05,s:'. . . . . . . . . . . . C6 . G#5 . . . . . . . . . . . . . F5 . C6 . . . . . . . . . . . . . C#6 . A#5 . . . . . . . . . . . . . G5 . E5 . . . . . . . . . . . . . C6 . G#5 . . . . . . . . . . . . . F5 . C#6 . . . . . . . . . . . . . . . . . F5 . . . E5 . . . F5 . F5 . F5 . . .'},
 {i:'d',v:.66,s:'k . h . s . s s k . h . s . h . k . h . s . s s k . h . s s s s k . h . s . s s k . h . s . h . k . h . s . s s k s s s s s s s k . h . s . s s k . h . s . h . k . h . s . s s k . h . s s s s k . h . s . s s k . h . s . h . k . s . k . s . s . s . k . . .'}],
 duel:[
 {i:'bass',v:.34,s:'F2 . F2 F2 F3 . F2 . F2 . F2 F2 G#2 . G2 . F2 . F2 F2 F3 . F2 . D#2 . D#2 D#2 E2 . E2 . C#2 . C#2 C#2 C#3 . C#2 . C#2 . C#2 C#2 F2 . D#2 . C2 . C2 C2 C3 . C2 . C2 . D2 . E2 . G2 . F2 . F2 F2 F3 . F2 . F2 . F2 F2 G#2 . G2 . A#1 . A#1 A#1 A#2 . A#1 . A#1 . C2 . C#2 . D#2 . C#2 . C#2 C#2 C#3 . G#2 . C2 . C2 C2 C3 . G2 . F2 . F2 . F2 F2 F2 F2 C2 . E2 . G2 . B2 .'},
 {i:'lead',v:.125,s:'F5 - - C5 - - F5 - G#5 - - G5 - - F5 - C5 - - - - - G#4 - A#4 - - - B4 - - - C#5 - - G#4 - - C#5 - F5 - - D#5 - - C#5 - C5 - - - E5 - - - G5 - - - . . . . F5 - - C5 - - F5 - G#5 - - G5 - - F5 - A#5 - - F5 - - C#5 - A#4 - C5 - C#5 - D#5 - F5 - - - G#5 - - - G5 - - - E5 - - - F5 - . F5 F5 - . . C5 - E5 - G5 - B5 -'},
 {i:'arp',v:.045,s:'F4 G#4 C5 F4 G#4 C5 F4 G#4 F4 G#4 C5 F4 G#4 C5 F4 G#4 F4 G#4 C5 F4 G#4 C5 F4 G#4 D#4 G4 A#4 D#4 E4 G4 B4 E4 C#4 F4 G#4 C#4 F4 G#4 C#4 F4 C#4 F4 G#4 C#4 F4 G#4 D#4 G4 C4 E4 G4 C4 E4 G4 C4 E4 C4 E4 G4 C4 E4 G4 C5 G4 F4 G#4 C5 F4 G#4 C5 F4 G#4 F4 G#4 C5 F4 G#4 C5 F4 G#4 A#3 C#4 F4 A#3 C#4 F4 A#3 C#4 F4 A#4 G4 C5 G#4 C#5 A#4 D#5 C#4 F4 G#4 C#5 G#4 F4 C#4 F4 C4 E4 G4 C5 G4 E4 C4 E4 F4 . F4 . F4 F4 F4 F4 C5 G4 E4 C4 G4 B4 D5 B4'},
 {i:'d',v:.66,s:'k . h . s . h k k . h . s . h . k . h . s . h k k . s . s . s . k . h . s . h k k . h . s . h . k . h . s . h . k . s . s s s s k . h . s . h k k . h . s . h . k . h . s . h k k . s . s . s . k . h . s . h . k . h . s . h . k . s . k k k k s . s . s s s s'}],
 panic:[
 {i:'bass',v:.36,s:'F2 F2 F3 F2 F2 F3 F2 F2 F2 F2 F3 F2 G#2 G#2 G2 G2 F2 F2 F3 F2 F2 F3 F2 F2 E2 E2 E3 E2 E2 E2 D#2 D#2 C#2 C#2 C#3 C#2 C#2 C#3 C#2 C#2 C2 C2 C3 C2 E2 E2 G2 G2 F2 F2 F3 F2 F2 F3 F2 F2 B1 B1 B2 B1 C2 C2 C3 C2 F#2 F#2 F#3 F#2 F#2 F#3 F#2 F#2 F#2 F#2 F#3 F#2 A2 A2 G#2 G#2 F2 F2 F3 F2 F2 F3 F2 F2 E2 E2 E3 E2 E2 E2 G2 G2 A#1 A#1 A#2 A#1 C2 C2 C3 C2 C#2 C#2 C#3 C#2 D2 D2 D3 D2 E2 E2 E3 E2 E2 E3 E2 E2 C2 C2 E2 E2 G2 G2 B2 B2'},
 {i:'lead',v:.13,s:'F5 - F5 F5 G#5 - F5 - B5 - A#5 - G#5 - G5 - F5 - F5 F5 G#5 - C6 - B5 - G5 - E5 - G5 - G#5 - G#5 G#5 C#6 - G#5 - G5 - E5 - C5 - E5 - F5 - F5 F5 G#5 - F5 - D5 - F5 - E5 - G5 - F#5 - F#5 F#5 A5 - F#5 - C6 - B5 - A5 - G#5 - F5 - F5 F5 G#5 - C6 - B5 - G5 - E5 - G5 - A#5 - A#5 - G5 - C6 - C#6 - G#5 - D6 - A5 - E6 - - - B5 - - - G5 - B5 - D6 - F6 -'},
 {i:'arp',v:.055,s:'F5 C5 G#4 F5 C5 G#4 F5 C5 B4 F5 D5 B4 F5 D5 B4 G4 F5 C5 G#4 F5 C5 G#4 F5 C5 E5 B4 G4 E5 B4 G4 D#5 B4 C#5 G#4 F4 C#5 G#4 F4 C#5 G#4 C5 G4 E4 C5 G4 E4 C5 G4 F5 C5 G#4 F5 C5 G#4 F5 C5 B4 F4 D4 B4 C5 G4 E4 C5 F#5 C#5 A4 F#5 C#5 A4 F#5 C#5 C5 F#5 D#5 C5 F#5 D#5 C5 A4 F5 C5 G#4 F5 C5 G#4 F5 C5 E5 B4 G4 E5 B4 G4 E5 B4 A#4 D5 F5 A#5 C5 E5 G5 C6 C#5 F5 G#5 C#6 D5 F#5 A5 D6 E5 G5 B5 E6 B5 G5 E5 B4 G4 B4 D5 F5 G5 F5 D5 B4'},
 {i:'d',v:.7,s:'k s h k s h k h k s h k s h s s k s h k s h k h k s h k s s s s k s h k s h k h k s h k s h s s k s h k s h k h k s s s s s s s k s h k s h k h k s h k s h s s k s h k s h k h k s h k s s s s k h s h k h s h k h s h k h s h k s s k s s k s k s k s s s s s'}],
 // nothing but drums: he has not said anything yet, or he has said HOLD
 roll:[{i:'d',v:.42,s:'k . . . s . . . k . . . s . s s k . . . s . . . k . s . s s s s'}],
 hold:[{i:'d',v:.34,s:'s s s s s s s s s s s s s s s s'}]};
for(const k in PNCTN)for(const ch of PNCTN[k])Object.assign(ch,pn(ch.s));
// beat n (counted from the tune's own start) of tune k, T seconds long; vol how loud (0 … 1). Called on the beat itself
function pncBand(k,n,T,vol=1){const c=AU.c,L=PNCTN[k];if(!c||c.state!='running'||!L||S.mv<=0||vol<=0)return;const sd=T/4,t0=c.currentTime+.012;for(const ch of L)for(let i=0;i<4;i++){const e=ch.ev[(n*4+i)%ch.len];if(e)for(const[x,l]of e){const t=t0+i*sd;if(ch.i=='d')drum(x,t,ch.v*vol,AU.duck);else note(ch.i,x,t,l*sd,ch.v*vol)}}}
Object.assign(SF,{
 // forty boots on concrete, all at once (loud: how many are about is in the volume)
 pstomp:(t,d)=>{for(let i=0;i<3;i++)noise(t+i*.007,.07,.26,d,'lowpass',540,150);osc('sine',86,40,t,.13,.5,d,.002);noise(t+.012,.04,.14,d,'bandpass',1500,700,1.2);return .16},
 // heels together: a whole company turns on the spot
 pclack:(t,d)=>{for(let i=0;i<4;i++)noise(t+i*.006,.035,.24,d,'bandpass',rnd(1500,2300),900,2.2);osc('triangle',330,170,t,.06,.2,d,.002);return .09},
 // his voice through the megaphone: a word of one, two or three barks (no words: a throat, a cone and a bad temper)
 pbark:(t,d)=>{vox('sawtooth',rnd(196,214),rnd(128,142),t,.30,.24,d,2300,7,10,.015);vox('square',rnd(98,107),68,t,.30,.12,d,1500,5,5,.02);noise(t,.2,.12,d,'bandpass',1700,1200,3,.01);noise(t+.27,.05,.05,d,'highpass',3000);return .34},
 pbark2:(t,d)=>{vox('sawtooth',rnd(250,275),rnd(165,180),t,.42,.27,d,2700,8,14,.012);vox('square',rnd(125,137),84,t,.42,.13,d,1800,6,6,.015);noise(t,.3,.14,d,'bandpass',1900,1300,3,.01);return .46},
 // the microphone on the stand, tapped; it does not like him
 pmic:(t,d)=>{osc('sine',120,80,t,.07,.4,d,.002);noise(t,.03,.2,d,'lowpass',900);osc('sine',120,80,t+.3,.07,.4,d,.002);osc('sine',2100,2740,t+.62,1.1,.10,d,.25);osc('sine',4180,5470,t+.7,.95,.03,d,.3);return 1.8},
 // a medal goes: ping
 pping:(t,d)=>{const f=rnd(2300,3300);osc('sine',f,f*.995,t,.34,.14,d,.001);osc('sine',f*2.42,f*2.4,t,.16,.05,d,.001);noise(t,.02,.22,d,'highpass',4200);return .36},
 // forty of them at once
 pjingle:(t,d)=>{for(let i=0;i<14;i++){const f=rnd(1900,4200);osc('sine',f,f*.99,t+i*.028+Math.random()*.02,.22,.055,d,.001)}return .75},
 // the thick glass: a dull knock; it cracks; it goes
 ptonk:(t,d)=>{osc('triangle',rnd(300,350),210,t,.1,.24,d,.002);noise(t,.03,.16,d,'bandpass',2400,0,3);return .13},
 pcrack:(t,d)=>{noise(t,.05,.5,d,'highpass',2600);for(let i=0;i<6;i++)noise(t+.03+i*.03+Math.random()*.02,.03,.22,d,'highpass',rnd(2800,5200));osc('sine',240,90,t,.14,.3,d);return .3},
 pglass:(t,d)=>{noise(t,.5,.75,d,'highpass',1700,4600);noise(t,.3,.5,d,'lowpass',1400,200);osc('sine',150,42,t,.4,.5,d);for(let i=0;i<20;i++){const f=rnd(2200,5400);osc('sine',f,f*.97,t+.06+i*.05+Math.random()*.05,.14,.06,d,.001)}return 1.5},
 // sabre: out of its scabbard; through the air; stuck in concrete
 pdraw:(t,d)=>{noise(t,.42,.3,d,'bandpass',2200,6200,4,.02);osc('sine',2600,3900,t+.05,.5,.07,d,.05);return .55},
 pcut:(t,d)=>{noise(t,.2,.5,d,'bandpass',800,4200,1.6,.025);osc('sine',1500,700,t,.14,.08,d,.01);return .24},
 pstuck:(t,d)=>{osc('sine',2140,2120,t,.7,.14,d,.001);osc('sine',3310,3290,t,.4,.07,d,.001);noise(t,.06,.5,d,'bandpass',1800,600,1.4);osc('sine',110,50,t,.16,.4,d,.002);return .75},
 // the whistle: a pea in it
 pwhis:(t,d)=>{for(const[u,l]of[[0,.16],[.22,.5]]){const n=Math.round(l/.028);for(let i=0;i<n;i++)osc('square',i%2?2920:2660,i%2?2900:2680,t+u+i*.028,.032,.045,d,.002);noise(t+u,l,.07,d,'bandpass',2900,0,5,.01)}return .8},
 // a volley: twenty rifles that nobody has cleaned
 pvolley:(t,d)=>{for(let i=0;i<5;i++){noise(t+Math.random()*.03,.18,.34,d,'bandpass',rnd(800,1300),260,.8);osc('sine',95,34,t+Math.random()*.02,.16,.32,d,.002)}noise(t+.05,.5,.16,d,'lowpass',620,120);return .6},
 pbolt:(t,d)=>{for(let i=0;i<4;i++){noise(t+Math.random()*.04,.03,.2,d,'bandpass',rnd(1700,2600),0,3);noise(t+.12+Math.random()*.04,.035,.22,d,'bandpass',rnd(1200,1800),0,3)}return .24},
 // a pole goes over, cloth after it
 pflag:(t,d)=>{noise(t,.5,.22,d,'bandpass',420,240,1,.1);osc('triangle',190,120,t+.42,.12,.34,d,.002);noise(t+.43,.05,.22,d,'bandpass',1300,600,2);osc('triangle',210,140,t+.56,.08,.18,d,.002);return .75},
 // a man falls over the way a plank does; a rifle on the floor
 pfall:(t,d)=>{noise(t,.12,.34,d,'lowpass',620,140);osc('sine',92,44,t,.14,.34,d,.002);for(let i=0;i<3;i++)noise(t+.03+i*.05,.02,.12,d,'bandpass',rnd(1600,2600),0,4);return .24},
 // a square of the floor: it glows (a tick), it goes up
 ptick:(t,d)=>{osc('square',980,980,t,.045,.10,d,.002);osc('sine',490,490,t,.05,.12,d,.002);return .07},
 psquare:(t,d)=>{noise(t,.8,.6,d,'lowpass',1700,90);osc('sine',84,24,t,.6,.62,d,.002);noise(t,.12,.32,d,'highpass',1800);for(let i=0;i<5;i++)noise(t+.16+i*.06+Math.random()*.03,.03,.14,d,'bandpass',rnd(900,2200),0,3);return .95},
 // a heavy switch, a row of lamps; the siren of the last part
 plamps:(t,d)=>{osc('square',74,60,t,.1,.3,d,.002);noise(t,.06,.4,d,'bandpass',1200,400,1.4);osc('sawtooth',100,100,t+.08,.5,.05,d,.05);return .65},
 psiren:(t,d)=>{vox('sawtooth',330,660,t,1.3,.12,d,1500,0.5,3,.3);vox('sawtooth',660,330,t+1.3,1.3,.12,d,1500,.5,3,.05);return 2.7},
 pgren:(t,d)=>{osc('triangle',900,1300,t,.05,.16,d,.002);noise(t,.05,.2,d,'highpass',3000);noise(t+.08,.2,.18,d,'bandpass',700,1900,2,.03);return .3}});
