//# bosses/doug-show.js — what the foreman's fight sounds like: TINY's engine, her tools, steel and granite, the lunch whistle; and its two tunes: doug1 (a work song), doug2 (overtime). All made here, no files (Dec 25, 2026)
Object.assign(SF,{
 // ----- her engine: one beat of it at a time (dugWork plays them), one that misses, starting, dying, all of it at once -----
 dugputt:(t,d)=>{osc('sine',82,34,t,.13,.46,d,.004);osc('triangle',176,74,t,.1,.2,d,.004);noise(t,.07,.16,d,'bandpass',640,300,1.4,.004);noise(t,.09,.26,d,'lowpass',420,110,.9,.004);noise(t+.02,.05,.05,d,'bandpass',1500,900,2);return .14},
 dugputt2:(t,d)=>{osc('sine',66,26,t,.16,.5,d,.004);osc('triangle',150,56,t,.12,.22,d,.004);noise(t,.05,.4,d,'bandpass',1300,420,1.2,.002);noise(t+.03,.16,.24,d,'lowpass',620,120,.8,.004);return .2},
 dugstart:(t,d)=>{for(let i=0;i<4;i++){const u=t+i*.13;vox('sawtooth',58+i*3,44,u,.12,.16,d,420,18,6,.01);noise(u,.1,.12,d,'bandpass',700,380,2)}osc('sine',44,88,t+.52,.7,.42,d,.05);vox('sawtooth',52,96,t+.5,.9,.24,d,620,14,6,.06);noise(t+.5,.8,.2,d,'lowpass',420,170,.8,.05);return 1.5},
 dugrev:(t,d)=>{vox('sawtooth',58,150,t,1.0,.26,d,760,16,8,.1);osc('sine',50,104,t,.95,.4,d,.08);noise(t,1.0,.2,d,'lowpass',380,900,.8,.12);return 1.15},
 dugstall:(t,d)=>{noise(t,.12,.42,d,'highpass',1700,800,.7,.002);noise(t,.9,.42,d,'lowpass',1000,80,.8,.003);osc('sine',80,24,t,.8,.49,d,.003);for(const[f,a]of[[212,.14],[347,.1],[581,.07],[905,.04]])osc('triangle',f,f*.98,t+.02,.9,(a)*0.7,d,.003);vox('sawtooth',104,26,t+.25,1.5,.14,d,480,11,9,.05);noise(t+.7,1.1,.084,d,'highpass',2600,4200,.7,.25);return 2},
 dugdown:(t,d)=>{vox('sawtooth',150,22,t,2.3,.13,d,620,7,5,.05);osc('sine',96,20,t,2.2,.26,d,.05);for(let i=0;i<9;i++)noise(t+i*.13+i*i*.017,.05,.16*(1-i/12),d,'bandpass',1400-i*70,500,2.5);return 2.5},
 // ----- driving, the arm -----
 dugtrack:(t,d)=>{vox('sawtooth',rnd(470,540),rnd(360,420),t,.16,.035,d,1500,17,24,.02);noise(t+.05,.05,.24,d,'bandpass',rnd(1100,1700),600,2.2);noise(t+.14,.05,.16,d,'bandpass',rnd(800,1200),500,2.2);osc('triangle',170,120,t+.05,.08,.12,d);return .24},
 dughyd:(t,d)=>{const f=rnd(150,185);vox('sawtooth',f,f*1.35,t,.36,.055,d,1050,5,4,.06);noise(t,.36,.05,d,'bandpass',2100,2900,2.5,.08);return .4},
 dugbeep:(t,d)=>{osc('square',1180,1180,t,.13,.075,d,.004);osc('sine',1180,1180,t,.14,.12,d,.004);return .16},
 dughorn:(t,d)=>{for(const[f,a]of[[233,.13],[294,.12],[349,.1]]){osc('sawtooth',f,f*.985,t,.85,a,d,.03);osc('square',f*.5,f*.49,t,.85,a*.35,d,.03)}noise(t,.8,.05,d,'lowpass',900,0,1,.05);return .95},
 dugwarn:(t,d)=>{osc(P25,622,622,t,.12,.12,d,.004);osc(P25,831,831,t+.14,.2,.13,d,.004);vox('sawtooth',90,130,t,.4,.1,d,700,6,4,.05);return .42},
 dugswing:(t,d)=>{noise(t,.42,.55,d,'bandpass',220,1250,1.1,.1);osc('sine',96,46,t+.04,.34,.34,d,.05);vox('sawtooth',210,150,t,.22,.04,d,1300,20,16,.03);return .48},
 dugsweep:(t,d)=>{noise(t,1.15,.5,d,'bandpass',260,980,1,.3);noise(t+.35,.8,.3,d,'bandpass',900,300,1.1,.2);osc('sine',62,92,t,1.1,.3,d,.25);vox('sawtooth',118,150,t,1.1,.05,d,900,9,6,.2);return 1.3},
 duggroan:(t,d)=>{vox('sawtooth',84,51,t,1.1,.24,d,560,6,7,.1);vox('sawtooth',239,166,t+.08,.9,.06,d,1500,13,22,.12);noise(t,1,.07,d,'bandpass',640,320,2.4,.15);return 1.2},
 dugpull:(t,d)=>{noise(t,.32,.34,d,'bandpass',420,1300,1.3,.06);osc('sine',62,124,t,.26,.34,d,.03);noise(t+.24,.16,.3,d,'lowpass',900,260);return .42},
 // ----- on the rock -----
 dugslam:(t,d)=>{noise(t,.09,.36,d,'bandpass',2200,700,.8,.002);noise(t,.95,.576,d,'lowpass',900,64,.8,.003);osc('sine',74,21,t,.8,.612,d,.003);for(let i=0;i<5;i++)noise(t+.16+i*.09+Math.random()*.05,.05,.101,d,'bandpass',rnd(700,1700),500,3);return 1},
 dugdig:(t,d)=>{for(let i=0;i<11;i++)noise(t+i*.095+Math.random()*.03,.1,.34,d,'bandpass',rnd(420,1500),rnd(260,520),2.6,.008);noise(t,1.15,.3,d,'lowpass',320,150,.8,.08);vox('sawtooth',72,104,t,1.1,.13,d,520,12,6,.08);return 1.25},
 dugcrack:(t,d)=>{noise(t,.06,.6,d,'highpass',1500,900,.7,.002);noise(t,.4,.5,d,'bandpass',1300,240,.8,.003);osc('triangle',240,64,t,.18,.36,d,.002);for(let i=0;i<4;i++)noise(t+.12+i*.06,.05,.2,d,'bandpass',rnd(500,1500),0,3);return .5},
 dughammer:(t,d)=>{for(let i=0;i<20;i++){const u=t+i*.05;noise(u,.032,.36,d,'bandpass',1500,480,1.1,.002);osc('sine',138,58,u,.045,.36,d,.002);if(i%3==0)osc('triangle',rnd(1500,1800),1400,u,.07,.035,d,.002)}noise(t,1.05,.3,d,'lowpass',520,130,.8,.02);return 1.1},
 dugpeck:(t,d)=>{noise(t,.07,.55,d,'bandpass',1900,520,.9,.002);osc('sine',150,38,t,.24,.62,d,.002);noise(t,.32,.4,d,'lowpass',760,100,.8,.003);osc('triangle',1660,1600,t,.3,.06,d,.002);osc('triangle',2480,2420,t,.18,.03,d,.002);return .4},
 dugthrow:(t,d)=>{noise(t,.4,.46,d,'bandpass',330,1900,1.1,.05);osc('sine',130,58,t,.26,.38,d,.01);noise(t+.02,.08,.26,d,'bandpass',900,400,2);return .45},
 // ----- steel -----
 dugclang:(t,d)=>{for(const[f,a,l]of[[131,.24,1.5],[247,.2,1.3],[415,.13,1.0],[698,.08,.8],[1109,.05,.5],[1720,.03,.35]])osc('sine',f*1.004,f,t,l,a,d,.002);osc('square',176,170,t,.16,.12,d,.002);noise(t,.05,.6,d,'highpass',2200,1400,.7,.001);noise(t,.3,.3,d,'lowpass',900,140,.8,.002);return 1.6},
 dugcrash:(t,d)=>{noise(t,.9,.637,d,'lowpass',1700,90,.8,.002);osc('sine',90,24,t,.7,.595,d,.002);for(let i=0;i<9;i++){const u=t+i*.055+Math.random()*.04;osc('triangle',rnd(240,900),rnd(180,600),u,.2,.068,d,.002);noise(u,.05,.255,d,'bandpass',rnd(900,2600),0,2.6)}for(let i=0;i<6;i++)osc('sine',rnd(2200,4200),rnd(2000,3800),t+.1+i*.05+Math.random()*.04,.12,.034,d,.002);return 1.2},
 dugtink:(t,d)=>{osc('triangle',rnd(1700,2300),rnd(1000,1300),t,.09,.08,d,.001);noise(t,.03,.18,d,'highpass',3200,0,.8,.001);return .1},
 dughit:(t,d)=>{osc('square',260,96,t,.09,.12,d,.002);noise(t,.09,.34,d,'bandpass',1000,360,1.2,.002);osc('sine',120,52,t,.1,.3,d,.002);return .12},
 dughat:(t,d)=>{osc('sine',1568,1560,t,.32,.13,d,.002);osc('sine',2637,2620,t,.22,.07,d,.002);noise(t,.03,.18,d,'bandpass',2400,1200,1.5,.001);return .35},
 dugchain:(t,d)=>{for(let i=0;i<8;i++){const u=t+i*.055+Math.random()*.02;noise(u,.035,.528,d,'bandpass',rnd(1700,3200),1100,3.2,.002);osc('triangle',rnd(900,1500),rnd(700,1000),u,.05,.077,d,.002)}return .55},
 dugwhoosh:(t,d)=>{noise(t,.7,.42,d,'bandpass',190,720,1.3,.3);noise(t+.3,.45,.26,d,'bandpass',720,200,1.3,.05);osc('sine',52,78,t,.6,.28,d,.25);return .8},
 dugtruck:(t,d)=>{osc('sine',980,190,t,1.25,.1,d,.1);osc('triangle',490,95,t,1.25,.08,d,.1);noise(t,1.25,.2,d,'bandpass',500,1800,1,.7);return 1.35},
 dugsteam:(t,d)=>{noise(t,.8,.2,d,'highpass',2100,3600,.7,.06);noise(t,.6,.09,d,'bandpass',1200,2400,2,.05);return .85},
 dugdoor:(t,d)=>{vox('sawtooth',240,430,t,.55,.055,d,1800,19,30,.05);vox('sawtooth',362,620,t+.1,.4,.03,d,2200,23,34,.05);osc('triangle',150,90,t+.55,.16,.22,d,.002);noise(t+.55,.07,.3,d,'bandpass',1200,500,1.6,.002);return .8},
 dugtick:(t,d)=>{osc('triangle',2100,1900,t,.05,.06,d,.001);noise(t,.012,.12,d,'highpass',3000);return .06},
 // ----- twelve o'clock: a steam whistle, three pipes, that sinks at its end -----
 dugwhistle:(t,d)=>{for(const[f,a]of[[587,.1],[740,.09],[880,.08]]){osc('triangle',f*.9,f,t,.16,a*.8,d,.05);osc('triangle',f,f*1.004,t+.14,1.7,a*1.7,d,.05);osc('sine',f*2,f*2.01,t+.14,1.6,a*.35,d,.06);osc('triangle',f,f*.7,t+1.5,.8,a*.8,d,.03)}noise(t,2.1,.13,d,'highpass',1900,2600,.7,.08);noise(t,2.2,.08,d,'bandpass',880,820,5,.1);return 2.4}});
// the work song: a stomp in A, half blues, half chain gang. An anvil on every other beat
MUS.doug1={bpm:138,ch:[
{i:'bass',v:.35,s:'A1 . A1 A2 . A1 C2 . D2 . D#2 D2 . C2 A1 G1 A1 . A1 A2 . A1 C2 . E2 . D#2 D2 . C2 D2 D#2 A1 . A1 A2 . A1 C2 . D2 . D#2 D2 . C2 A1 G1 A1 . A1 A2 . A1 E2 . G2 . E2 D2 . C2 A1 . D2 . D2 D3 . D2 F2 . G2 . G#2 G2 . F2 D2 C2 A1 . A1 A2 . A1 C2 . D2 . D#2 D2 . C2 A1 G1 F1 . F1 F2 . F1 A1 . C2 . D2 C2 . A1 F1 F#1 E1 . E1 E2 . E1 G#1 . B1 . D2 B1 . G#1 E1 G1'},
{i:'lead',v:.13,s:'A4 - - C5 - D5 - - D#5 D5 C5 A4 - - - - . . . . E5 - D5 - C5 - A4 - G4 - A4 - A4 - - C5 - D5 - - E5 - G5 - E5 - D5 - D#5 - D5 - C5 - - - A4 - - - - - . . D5 - - F5 - G5 - - G#5 G5 F5 D5 - - - - . . . . A5 - G5 - E5 - D5 - C5 - D5 - C5 - - - A4 - C5 - F5 - - - E5 - C5 - B4 - - - E5 - D5 - B4 - G#4 - E4 - - -'},
{i:'arp',v:.06,s:'. . A3 . E4 . . A3 . . A3 . E4 . G4 . . . A3 . E4 . . A3 . . A3 . E4 . G4 . . . A3 . E4 . . A3 . . A3 . E4 . G4 . . . A3 . E4 . . A3 . . A3 . E4 . G4 . . . D4 . A4 . . D4 . . D4 . A4 . C5 . . . A3 . E4 . . A3 . . A3 . E4 . G4 . . . F3 . C4 . . F3 . . F3 . C4 . A4 . . . E3 . B3 . . E3 . . G#3 . B3 . D4 .'},
{i:'ghost',v:.09,s:'A3 - - - - - - - - - - - - - - - C4 - - - - - - - - - - - - - - - A3 - - - - - - - - - - - - - - - E4 - - - - - - - - - - - - - - - D4 - - - - - - - - - - - - - - - C4 - - - - - - - - - - - - - - - A3 - - - - - - - - - - - - - - - G#3 - - - - - - - B3 - - - - - - -'},
{i:'arp',v:.10,s:'. . . . E6 . . . . . . . E6 . . .'},
{i:'d',v:.62,s:'k . h . s . h k . k h . s . h h k . h . s . h k . k h . s h k s'}]};
// overtime: E minor, no pause for breath, a siren over it
MUS.doug2={bpm:170,ch:[
{i:'bass',v:.35,s:'E2 E2 . E2 E3 . E2 G2 . E2 A#2 A2 . G2 E2 D2 E2 E2 . E2 E3 . E2 G2 . E2 B2 A#2 . A2 G2 F#2 E2 E2 . E2 E3 . E2 G2 . E2 A#2 A2 . G2 E2 D2 C2 C2 . C2 C3 . C2 E2 . D2 D2 D3 . D2 F#2 D#2 E2 E2 . E2 E3 . E2 G2 . E2 A#2 A2 . G2 E2 D2 G2 G2 . G2 G3 . G2 A#2 . G2 D3 C3 . A#2 G2 F2 A1 A1 . A1 A2 . A1 C2 . A1 E2 D#2 . D2 C2 A1 B1 B1 . B1 B2 . B1 D#2 . F#2 F#2 A2 . B2 A2 D#2'},
{i:'lead',v:.13,s:'E5 - - G5 - A5 - - A#5 A5 G5 E5 - - D5 - E5 - - G5 - B5 - - D6 - B5 - A#5 - A5 - E5 - - G5 - A5 - - A#5 A5 G5 E5 - - D5 - C5 - E5 - G5 - C6 - D6 - C6 - A5 - F#5 - B5 - - - A#5 - B5 - A5 - - - G5 - E5 - D6 - - - A#5 - G5 - F5 - G5 - A#5 - D6 - C6 - - - A5 - E5 - D#5 - E5 - A5 - C6 - B5 - D#5 - F#5 - A5 - B5 - A5 - F#5 - D#5 -'},
{i:'arp',v:.055,s:'E4 B4 E4 G4 B4 E4 B4 G4 E4 B4 E4 G4 B4 G4 E4 D4 E4 B4 E4 G4 B4 E4 B4 G4 E4 B4 E4 G4 B4 G4 E4 D4 E4 B4 E4 G4 B4 E4 B4 G4 E4 B4 E4 G4 B4 G4 E4 D4 C4 G4 C4 E4 G4 C4 G4 E4 D4 A4 D4 F#4 A4 F#4 D4 D#4 E4 B4 E4 G4 B4 E4 B4 G4 E4 B4 E4 G4 B4 G4 E4 D4 G4 D5 G4 A#4 D5 G4 D5 A#4 G4 D5 G4 A#4 D5 A#4 G4 F4 A3 E4 A3 C4 E4 A3 E4 C4 A3 E4 A3 C4 E4 C4 A3 B3 B3 F#4 B3 D#4 F#4 B3 F#4 D#4 B3 F#4 B3 D#4 A4 F#4 D#4 B3'},
{i:'ghost',v:.10,s:'E5 - - - - - - - - - - - - - - - A#4 - - - - - - - - - - - - - - - E5 - - - - - - - - - - - - - - - C5 - - - - - - - D5 - - - - - - - E5 - - - - - - - - - - - - - - - G5 - - - - - - - - - - - - - - - E5 - - - - - - - - - - - - - - - D#5 - - - - - - - F#5 - - - - - - -'},
{i:'d',v:.66,s:'k h k h s . h k k . k h s . h h k h k h s . h k k . k k s s h s'}]};
for(const k of['doug1','doug2'])for(const ch of MUS[k].ch)Object.assign(ch,pn(ch.s));
