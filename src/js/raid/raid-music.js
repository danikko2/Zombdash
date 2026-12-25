//# raid/raid-music.js — the raid's own music: a quiet pulse for walking (raidw), one for a room that is held (raidh), one for the way out (raidx) (Dec 25, 2026)
// All three in D, written for the game's own sequencer (audio/sound.js MUS), so that one can follow the other without a break.
MUS.raidw={bpm:92,ch:[
{i:'bass',v:.26,s:'D2 - - . . . . . D2 - . . . . . . D2 - - . . . . . F2 - . . E2 - . . D2 - - . . . . . D2 - . . . . . . A#1 - - . . . . . C2 - . . C#2 - . .'},
{i:'ghost',v:.05,s:'D4 - - - - - - - - - - - - - - - . . . . . . . . . . . . . . . . F4 - - - - - - - E4 - - - - - - - . . . . . . . . . . . . . . . .'},
{i:'arp',v:.022,s:'. . . . . . . . . . . . D5 . . . . . . . . . . . . . . . A5 . . . . . . . . . . . . . . . D5 . . . . . . . . . . . . . . . G#5 . . .'},
{i:'d',v:.34,s:'k . . . . . . . . . h . . . . . k . . . . . . . . . . . h . . . k . . . . . . . . . h . . . . . k . . . . . . . . . t . . . h .'}]};
MUS.raidh={bpm:138,ch:[
{i:'bass',v:.3,s:'D2 D2 . D2 D3 . D2 . D2 D2 . D2 F2 . E2 . D2 D2 . D2 D3 . D2 . D2 D2 . D2 G#2 . A2 . A#1 A#1 . A#1 A#2 . A#1 . A#1 A#1 . A#1 D2 . C2 . D2 D2 . D2 D3 . D2 . C2 C2 . C2 C#2 . C#3 .'},
{i:'lead',v:.075,s:'D4 - - - - - - - F4 - E4 - - - - - D4 - - - - - - - G#4 - A4 - - - - - A#4 - - - A4 - - - F4 - - - E4 - - - D4 - - - . . . . C#4 - - - . . . .'},
{i:'arp',v:.034,s:'D5 . A4 . D5 . A4 . D5 . A4 . F5 . A4 . D5 . A4 . D5 . A4 . D5 . A4 . G#5 . A4 . D5 . A#4 . D5 . A#4 . D5 . A#4 . F5 . A#4 . D5 . A4 . D5 . A4 . C5 . G4 . C#5 . A4 .'},
{i:'d',v:.55,s:'k . h . s . h . k k h . s . h . k . h . s . h . k k h . s . h h k . h . s . h . k k h . s . h . k . h . s . h . k k h . s s h s'}]};
MUS.raidx={bpm:172,ch:[
{i:'bass',v:.32,s:'D2 D2 D3 D2 D2 D3 D2 D2 D2 D2 D3 D2 F2 F2 E2 E2 D2 D2 D3 D2 D2 D3 D2 D2 A#1 A#1 A#2 A#1 C2 C2 C#2 C#2 D2 D2 D3 D2 D2 D3 D2 D2 D2 D2 D3 D2 G2 G2 G#2 G#2 A2 A2 A3 A2 A2 A3 A2 A2 A2 G2 F2 E2 D2 C2 A#1 C#2'},
{i:'lead',v:.11,s:'D5 - - A4 - - F5 - - - E5 - D5 - C#5 - D5 - - A4 - - G5 - - - F5 - E5 - C#5 - D5 - - F5 - - A5 - - - G5 - F5 - E5 - A5 - - - G#5 - - - A5 - - - C#6 - - -'},
{i:'arp',v:.045,s:'D5 F5 A5 D5 F5 A5 D5 F5 D5 F5 A5 D5 F5 A5 E5 A5 D5 F5 A5 D5 F5 A5 D5 F5 A#4 D5 F5 A#4 C5 E5 G5 C#5 D5 F5 A5 D5 F5 A5 D5 F5 D5 G5 A#5 D5 G5 A#5 D5 G#5 A4 C#5 E5 A4 C#5 E5 A4 C#5 E5 A4 C#5 E5 G5 E5 C#5 A4'},
{i:'d',v:.62,s:'k . h k s . h k k . h k s . h h k . h k s . h k k . h k s . s h k . h k s . h k k . h k s . h h k . s . k . s . k s k s s s s s'}]};
for(const k of['raidw','raidh','raidx'])for(const ch of MUS[k].ch)Object.assign(ch,pn(ch.s));
