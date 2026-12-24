//# bosses/kirk-show.js — the last battle's sounds and its four tunes: the walk's piped-in music (muzak), the fight in two gears (kirk1, kirk2), the morning after (dawn). All made here, no files (Dec 24, 2026)
Object.assign(SF,{
 // the mace comes down out of the sky; a big bell when he runs his head into granite; the mace hums
 krkfall:(t,d)=>{noise(t,.10,.42,d,'highpass',2400,900,.6,.002);noise(t+.02,2.6,.34,d,'lowpass',900,60,.7,.01);osc('sine',96,24,t,1.4,.42,d,.004);for(const[f,a,l]of[[392,.10,2.2],[587,.065,1.8],[988,.04,1.2],[1568,.026,.7]])osc('sine',f,f*.997,t+.03,l,a,d,.004);return 2.9},
 krkbell:(t,d)=>{for(const[f,a,l]of[[146,.32,2.6],[293,.20,2.0],[349,.12,1.5],[587,.08,1.1],[880,.05,.7],[1310,.03,.4]])osc('sine',f,f*.996,t,l,a,d,.003);noise(t,.07,.42,d,'bandpass',1700,600,1.6);osc('triangle',210,70,t,.18,.34,d,.002);return 2.8},
 krkhum:(t,d)=>{vox('sawtooth',98,196,t,.9,.16,d,900,9,4,.5);osc('sine',196,392,t,.95,.16,d,.6);osc('sine',294,588,t+.1,.8,.08,d,.5);return 1.1},
 krkswing:(t,d)=>{noise(t,.26,.5,d,'bandpass',420,1900,1.1,.05);osc('sine',150,60,t+.02,.24,.3,d,.03);return .35},
 // he goes up, he comes down; a roof comes off; a house goes
 krkup:(t,d)=>{noise(t,.7,.5,d,'bandpass',300,2600,.9,.03);osc('sine',70,240,t,.5,.4,d,.02);return .9},
 krkroof:(t,d)=>{for(let i=0;i<14;i++)noise(t+i*.055+Math.random()*.03,.08,.4,d,'bandpass',rnd(300,1500),rnd(200,600),3.5);vox('sawtooth',90,46,t,1.1,.28,d,520,24,16,.05);noise(t,1.2,.4,d,'lowpass',700,140,.8,.05);return 1.5},
 krkhouse:(t,d)=>{noise(t,3.2,.40,d,'lowpass',620,60,.7,.05);osc('sine',62,22,t,2.2,.42,d,.02);for(let i=0;i<22;i++)noise(t+.1+i*.09+Math.random()*.08,.10,.34*(1-i/26),d,'bandpass',rnd(220,1900),rnd(160,600),3);noise(t+.6,2.4,.22,d,'highpass',2600,1200,.6,.3);return 3.6},
 // the sky burns: a choir that is no choir
 krksun:(t,d)=>{for(const f of[220,277,330,440])vox('sawtooth',f*.98,f*1.02,t,2.8,.07,d,1500,5.5,f*.012,1.4);osc('sine',110,220,t,2.9,.2,d,1.6);noise(t+.4,2.6,.12,d,'bandpass',900,3800,1.2,1.8);return 3.2},
 krkburn:(t,d)=>{noise(t,1.3,.7,d,'bandpass',900,2600,.6,.02);noise(t,1.4,.5,d,'lowpass',500,120,.8,.02);osc('sine',90,40,t,1.1,.5,d,.02);return 1.6},
 // his voice when it hurts; gold that cracks
 krkroar:(t,d)=>{vox('sawtooth',150,82,t,1.1,.30,d,1100,9,14,.05);vox('sawtooth',226,120,t+.02,1,.16,d,1700,11,20,.06);vox('square',75,42,t,1.1,.16,d,500,7,6,.05);noise(t,.9,.12,d,'bandpass',900,400,1,.05);return 1.3},
 krkgold:(t,d)=>{for(let i=0;i<16;i++){const s=t+i*.05+Math.random()*.05,f=rnd(1100,3600);osc('sine',f,f*.99,s,rnd(.2,.7),.09,d,.002)}noise(t,.2,.4,d,'highpass',3000,1600,.8);osc('triangle',420,160,t,.2,.3,d);return 1.6}});
// what plays while nobody is there: a lounge tune that means well, and is a little wrong in its last bar
MUS.muzak={bpm:96,ch:[
{i:'bass',v:.24,s:'C3 - - . G2 - . . C3 - - . E3 - G2 . A2 - - . E3 - . . A2 - - . C3 - E2 . D3 - - . A2 - . . D3 - - . F3 - A2 . G2 - - . D3 - . . G2 - - . B2 - D3 . C3 - - . G2 - . . C3 - - . E3 - G2 . A2 - - . E3 - . . A2 - - . C3 - E2 . D3 - - . A2 - . . D3 - - . F3 - A2 . G#2 - - . D3 - . . G2 - - . C#3 - G2 .'},
{i:'arp',v:.05,s:'. . E4 . . . G4 . . B4 . . G4 . . . . . E4 . . . G4 . . C5 . . G4 . . . . . F4 . . . A4 . . C5 . . A4 . . . . . F4 . . . B4 . . D5 . . B4 . . . . . E4 . . . G4 . . B4 . . G4 . . . . . E4 . . . A4 . . C5 . . A4 . . . . . F4 . . . A4 . . C5 . . F4 . . . . . F4 . . . B4 . . C#5 . . F4 . . .'},
{i:'ghost',v:.09,s:'E5 - - - - - D5 - C5 - - - G4 - - - A4 - - - C5 - - - - - - - . . . . F5 - - - - - E5 - D5 - - - A4 - - - B4 - - - - - - - - - - - . . . . E5 - - - - - D5 - C5 - - - G5 - - - A5 - - - G5 - E5 - - - - - . . . . F5 - - - E5 - D5 - - - C5 - A4 - - - B4 - - - - - - - C#5 - - - - - . .'},
{i:'d',v:.16,s:'. . h . . . h . . . h . . h . .'}]};
// the fight: D minor, low brass and a choir; then a gear up, E minor, no breath left
MUS.kirk1={bpm:160,ch:[
{i:'bass',v:.33,s:'D2 . D2 D3 . D2 D2 . D2 . D2 D3 . D2 F2 . D2 . D2 D3 . D2 D2 . D2 . D2 D3 . A2 C3 . A#1 . A#1 A#2 . A#1 A#1 . A#1 . A#1 A#2 . A#1 D2 . C2 . C2 C3 . C2 C2 . E2 . E2 E3 . G2 A2 . D2 . D2 D3 . D2 D2 . D2 . D2 D3 . D2 F2 . G2 . G2 G3 . G2 G2 . G2 . G2 A#2 . D3 G2 . A#1 . A#1 A#2 . A#1 A#1 . C2 . C2 C3 . C2 C2 . A1 . A1 A2 . A1 C#2 . E2 . E2 G2 . A2 C#3 .'},
{i:'lead',v:.13,s:'D5 - - - - - A4 - D5 - - - E5 - - - F5 - - - - - E5 - D5 - - - A4 - - - A#4 - - - - - D5 - F5 - - - A5 - - - G5 - - - - - E5 - C5 - - - E5 - - - D5 - - - - - A4 - D5 - - - E5 - - - F5 - - - G5 - - - A5 - - - A#5 - - - A5 - - - F5 - - - G5 - - - E5 - - - A5 - - - - - G5 - E5 - C#5 - A4 - C#5 -'},
{i:'arp',v:.045,s:'D4 F4 A4 D5 A4 F4 D4 F4 A4 D5 A4 F4 D4 F4 A4 F4 D4 F4 A4 D5 A4 F4 D4 F4 A4 D5 A4 F4 D4 F4 A4 F4 A#3 D4 F4 A#4 F4 D4 A#3 D4 F4 A#4 F4 D4 A#3 D4 F4 D4 C4 E4 G4 C5 G4 E4 C4 E4 G4 C5 G4 E4 C4 E4 G4 E4 D4 F4 A4 D5 A4 F4 D4 F4 A4 D5 A4 F4 D4 F4 A4 F4 G3 A#3 D4 G4 D4 A#3 G3 A#3 D4 G4 D4 A#3 G3 A#3 D4 A#3 A#3 D4 F4 A#4 F4 D4 A#3 D4 C4 E4 G4 C5 G4 E4 C4 E4 A3 C#4 E4 A4 E4 C#4 A3 C#4 E4 A4 C#5 A4 E4 C#4 A3 C#4'},
{i:'ghost',v:.10,s:'D4 - - - - - - - - - - - - - - - A4 - - - - - - - - - - - - - - - F4 - - - - - - - - - - - - - - - G4 - - - - - - - - - - - - - - - A4 - - - - - - - - - - - - - - - A#4 - - - - - - - - - - - - - - - F4 - - - - - - - G4 - - - - - - - A4 - - - - - - - - - - - - - - -'},
{i:'d',v:.64,s:'k . h k s . h . k k h . s . h . k . h k s . h . k k h . s . h s k . h k s . h . k k h . s . h . k . h k s . h . k . s . s s t t'}]};
MUS.kirk2={bpm:180,ch:[
{i:'bass',v:.34,s:'E2 E2 E3 E2 E2 E3 E2 E2 E3 E2 E2 E3 E2 E2 G2 F#2 E2 E2 E3 E2 E2 E3 E2 E2 E3 E2 E2 E3 G2 G2 A2 B2 C2 C2 C3 C2 C2 C3 C2 C2 C3 C2 C2 C3 C2 C2 E2 G2 A1 A1 A2 A1 A1 A2 A1 A1 B1 B1 B2 B1 B1 B2 D#2 F#2 E2 E2 E3 E2 E2 E3 E2 E2 E3 E2 E2 E3 E2 E2 G2 F#2 F2 F2 F3 F2 F2 F3 F2 F2 F3 F2 F2 F3 F2 F2 A2 C3 C2 C2 C3 C2 D2 D2 D3 D2 A1 A1 A2 A1 A1 A2 C2 E2 B1 B1 B2 B1 B1 B2 B1 B1 D#2 D#2 F#2 F#2 A2 A2 B2 D#3'},
{i:'lead',v:.13,s:'E5 - B5 - - - A5 - G5 - F#5 - G5 - - - E5 - G5 - B5 - - - A5 - G5 - F#5 - D5 - E5 - G5 - C6 - - - B5 - G5 - E5 - C5 - A5 - - - C6 - B5 - D#5 - F#5 - B5 - - - E5 - B5 - - - A5 - G5 - F#5 - G5 - - - F5 - A5 - C6 - - - A5 - F5 - C5 - F5 - G5 - - - E5 - F#5 - - - A5 - G5 - E5 - D#5 - F#5 - A5 - B5 - D#6 - B5 - F#5 - D#5 -'},
{i:'arp',v:.05,s:'E4 G4 B4 E4 G4 B4 E4 G4 B4 E4 G4 B4 E5 B4 G4 B4 E4 G4 B4 E4 G4 B4 E4 G4 B4 E4 G4 B4 E5 B4 G4 B4 C4 E4 G4 C4 E4 G4 C4 E4 G4 C4 E4 G4 C5 G4 E4 G4 A3 C4 E4 A4 E4 C4 A3 C4 B3 D#4 F#4 B4 F#4 D#4 B3 D#4 E4 G4 B4 E4 G4 B4 E4 G4 B4 E4 G4 B4 E5 B4 G4 B4 F4 A4 C5 F4 A4 C5 F4 A4 C5 F4 A4 C5 F5 C5 A4 C5 C4 E4 G4 C5 D4 F#4 A4 D5 A3 C4 E4 A4 E4 C4 A3 C4 B3 D#4 F#4 B4 D#5 B4 F#4 D#4 B3 D#4 F#4 A4 B4 A4 F#4 D#4'},
{i:'ghost',v:.11,s:'E4 - - - - - - - B4 - - - - - - - E4 - - - - - - - G4 - - - - - - - G4 - - - - - - - E4 - - - - - - - A4 - - - - - - - F#4 - - - - - - - E4 - - - - - - - B4 - - - - - - - A4 - - - - - - - F4 - - - - - - - G4 - - - F#4 - - - A4 - - - - - - - B4 - - - - - - - D#5 - - - - - - -'},
{i:'d',v:.66,s:'k k h k s . h k k k h k s . h s k k h k s . h k k k h k s s h s k k h k s . h k k k h k s . h s k k h k s . h k s . s . s s s s'}]};
// the sun comes up on what is left
MUS.dawn={bpm:72,ch:[
{i:'bass',v:.24,s:'C3 - - - - - - - G2 - - - - - - - A2 - - - - - - - E2 - - - - - - - F2 - - - - - - - C3 - - - - - - - G2 - - - - - - - G2 - - - B2 - - - C3 - - - - - - - G2 - - - - - - - A2 - - - - - - - E3 - - - - - - - F2 - - - - - - - G2 - - - - - - - C3 - - - - - - - - - - - - - - -'},
{i:'arp',v:.06,s:'C4 . E4 . G4 . C5 . G3 . B3 . D4 . G4 . A3 . C4 . E4 . A4 . E3 . G3 . B3 . E4 . F3 . A3 . C4 . F4 . C4 . E4 . G4 . C5 . G3 . B3 . D4 . G4 . G3 . B3 . D4 . F4 . C4 . E4 . G4 . C5 . G3 . B3 . D4 . G4 . A3 . C4 . E4 . A4 . E3 . G3 . B3 . E4 . F3 . A3 . C4 . F4 . G3 . B3 . D4 . G4 . C4 . E4 . G4 . C5 . E5 - - - - - - -'},
{i:'ghost',v:.12,s:'. . . . . . . . . . . . . . . . E5 - - - - - D5 - C5 - - - B4 - - - A4 - - - C5 - - - E5 - - - G5 - - - D5 - - - - - - - . . . . . . . . G5 - - - - - E5 - D5 - - - G4 - - - A4 - - - C5 - - - B4 - - - G4 - - - A4 - - - C5 - - - D5 - - - B4 - - - C5 - - - - - - - - - - - - - - -'}]};
for(const k of['muzak','kirk1','kirk2','dawn'])for(const ch of MUS[k].ch)Object.assign(ch,pn(ch.s));
