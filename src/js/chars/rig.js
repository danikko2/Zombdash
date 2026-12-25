//# chars/rig.js — The character system: 8-direction bodies at screen resolution, a distance-driven walk, arms that really hold the gun, one picture per player for sprite, shadow and muzzle
// ---------- characters ----------
// A character with an entry in CRDEF is drawn by this system instead of the old two-direction sprite (PS / drawP):
//  * its body comes from an 8-direction atlas (1 art pixel = 1 screen pixel; made by tools/gen/<id>/), idle + walk frames;
//  * crTick (after the player moves, never while drawing) turns the body toward the aim a sector at a time, advances the
//    walk by the distance really travelled (backwards when backpedalling) and notices hits (a short flinch);
//  * crSnap builds one pose from that state: body frame, shoulders, both arms bent at the elbow to the gun (the grip for the
//    shooting hand; the grip again for a pistol, the fore-end for long guns, the magazine while reloading), the gun at the
//    exact aim (kicked back when it fires, tipped down while reloading), the barrel tip; draw, shadow, muzzle and the
//    headlamp all use the same pose;
//  * crPic paints the pose into a small buffer (chars/pixels.js) — far arm, body, headlamp strap, gun, near arm in depth
//    order — and that one picture is drawn, cast as the shadow (one silhouette, one opacity) and asked for the muzzle.
// Guns: the Pistol is drawn by hand (CRG[0].rows); every other gun uses its old picture without the arm (gunOnly, camo
// included) brought to screen resolution with pxShrink, and is held as its class says (CRGC: pistol, rifle, heavy).
// Colour variants recolour the jacket and sleeves; the Zombie Slayer look (v 9) gets a dark red outline.
// Dual pistols (CH[ci].dw with gun 0: Hank): both arms out, a pistol in each hand; the one that fires kicks and gives the muzzle.
var CRX = 1;                               // 1: new art where a character has it; F8 (test mode only) switches for comparisons
var CRSH = 1;                              // 1: guns use their holds (CRGHOLD); F9 (test mode only) puts them all on the chest hold
const CRB = 80, CRAX = 40, CRAY = 66;       // picture size and where the feet are in it
const CRO = pxC('#241a17'), CRSL = [96, 14, 14];
const CRDEF = {
  dave: {
    dim: .9,
    ci: 0, src: 'data:image/png;base64,{{asset:chars/dave.png}}', j: {{json:assets/chars/dave.json}},
    chest: 1,                              // the grip sits this much below the chest row
    head: 17,                              // cell rows 0-17 are the head (hair to chin): drawn over anything held
    arm: { up: 4.4, lo: 4.2, r: 1.35, m: pxC('#76462b'), l: pxC('#a36537'), fm: pxC('#653e28'), fl: pxC('#8a5532') },
    hand: pxC('#efac73'), handD: pxC('#c98a5a'),
    jacket: [118, 70, 43],                 // the jacket's main colour (colour variants are measured from it)
    lamp: { y: 7, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }   // headlamp strap row; lamp per direction (null: behind the head)
  },
  // Bill (survivor 2): the director's ChatGPT atlas made on Dave's layout, brought to screen size and armless by
  // tools/gen/survivors/make.js bill; red plaid sleeves, an old man's hands, the waxed vest for colour variants; his beard is head
  bill: {
    dim: .9,
    ci: 2, src: 'data:image/png;base64,{{asset:chars/bill.png}}', j: {{json:assets/chars/bill.json}},
    chest: 1, head: 20,
    arm: { up: 4.4, lo: 4.2, r: 1.45, m: pxC('#8e3020'), l: pxC('#a83c2c'), fm: pxC('#7a2a1c'), fl: pxC('#963626') },
    hand: pxC('#dc9f7c'), handD: pxC('#b47c5c'),
    jacket: [90, 55, 32],
    lamp: { y: 8, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Susie (survivor 3): the director's ChatGPT atlas (armless, sundress, big bun) brought to screen size by
  // tools/gen/survivors/make.js susie; a big head (rows 0-23) and short torso, so her shoulders are at row 26; bare arms
  // (sleeveless dress: sleeves and forearms are skin), slimmer and a little shorter than Dave's; the dress for colour variants
  susie: {
    dim: .9,
    ci: 3, src: 'data:image/png;base64,{{asset:chars/susie.png}}', j: {{json:assets/chars/susie.json}},
    chest: 1, head: 23,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#f6af73'), l: pxC('#fcbd82'), fm: pxC('#e9a066'), fl: pxC('#f6af73') },
    hand: pxC('#fcbd82'), handD: pxC('#d08551'),
    jacket: [240, 215, 174],
    lamp: { y: 10, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Tim (survivor 4): the director's armless ChatGPT atlas (great helm with a red plume, red tabard with a yellow cross,
  // plate legs) by tools/gen/survivors/make.js tim; his helm runs to row 23 and his shoulders are at row 24; the whole helm
  // is drawn over held guns and arms (head 23), so a pistol is held 3 px lower than the shoulders (extDrop) to stay
  // visible below the helm's chin when he aims west; steel-grey
  // armoured arms, thicker than Dave's, and steel gauntlets; the tabard for colour variants
  tim: {
    dim: .9,
    ci: 4, src: 'data:image/png;base64,{{asset:chars/tim.png}}', j: {{json:assets/chars/tim.json}},
    chest: 1, head: 24, extDrop: 3,
    arm: { up: 4.4, lo: 4.2, r: 1.7, m: pxC('#7a7374'), l: pxC('#9c9596'), fm: pxC('#625c5d'), fl: pxC('#7a7374') },
    hand: pxC('#8a8384'), handD: pxC('#5d5758'),
    jacket: [151, 46, 41],
    lamp: { y: 12, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Robot (survivor 1): the director's armless ChatGPT atlas (boxy helmet with a cyan visor, chest panel with a cyan and a
  // red light, stubby plated legs) by tools/gen/survivors/make.js robot; head to row 16 (a short neck), shoulders at row 20,
  // a broad body (x1.25 Dave's); jointed steel arms a shade darker than the plating, dark clamp hands; the plating for colour variants
  robot: {
    dim: .9,
    ci: 1, src: 'data:image/png;base64,{{asset:chars/robot.png}}', j: {{json:assets/chars/robot.json}},
    chest: 1, head: 16,
    arm: { up: 4.4, lo: 4.2, r: 1.6, m: pxC('#4e4442'), l: pxC('#645957'), fm: pxC('#3f3836'), fl: pxC('#4e4442') },
    hand: pxC('#8c7f7b'), handD: pxC('#5d5452'),
    jacket: [147, 133, 130],
    lamp: { y: 8, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Penny (survivor 15, Hometown Market's boss): the director's armless ChatGPT atlas (curly ponytail, green headband,
  // red cashier's apron over a green shirt) by tools/gen/survivors/make.js penny, in a 44 px wide cell so the ponytail
  // fits; a big chibi head (rows 0-25) like Susie's, shoulders at row 27; slim green shirt-sleeved arms; the apron for colour variants
  penny: {
    dim: .9,
    ci: 15, src: 'data:image/png;base64,{{asset:chars/penny.png}}', j: {{json:assets/chars/penny.json}},
    chest: 1, head: 25,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#4f583d'), l: pxC('#5e6b4e'), fm: pxC('#3a4930'), fl: pxC('#4f583d') },
    hand: pxC('#fec695'), handD: pxC('#ef9968'),
    jacket: [177, 65, 49],
    lamp: { y: 11, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // The Mayor (survivor 16, Main Street's boss): the director's armless ChatGPT atlas (swept silver hair, dark suit, gold
  // sash and rosette, red tie) by tools/gen/survivors/make.js mayor; it came with 7 rows, so North-West is North-East
  // mirrored (the converter's fill); a 52-row cell so he stands a little taller than Dave (the director asked); head to
  // row 24, shoulders at row 26; suit-sleeved arms a shade lighter than the suit so they read against it; the suit for colour variants
  mayor: {
    dim: 0.74,
    ci: 16, src: 'data:image/png;base64,{{asset:chars/mayor.png}}', j: {{json:assets/chars/mayor.json}},
    chest: 1, head: 24,
    arm: { up: 4.4, lo: 4.2, r: 1.45, m: pxC('#4a3f52'), l: pxC('#5c5066'), fm: pxC('#342b3a'), fl: pxC('#433a4a') },
    hand: pxC('#fec398'), handD: pxC('#e89869'),
    jacket: [59, 49, 66],
    lamp: { y: 11, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Rebecca (survivor 20, a starting survivor): the director's armless ChatGPT atlas (big curly ponytail, gold hoops, olive
  // jacket over a white crop top, jeans) by tools/gen/survivors/make.js rebecca: 9 columns (2 standing, 7 walking), a
  // 44 x 50 cell so the curls fit at full size (about Dave's height); head to row 27, shoulders at row 29; olive jacket
  // sleeves rolled to the elbow (bare forearms); the jacket for colour variants
  rebecca: {
    dim: 0.78,
    ci: 20, src: 'data:image/png;base64,{{asset:chars/rebecca.png}}', j: {{json:assets/chars/rebecca.json}},
    chest: 1, head: 27,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#806125'), l: pxC('#94722e'), fm: pxC('#f0a868'), fl: pxC('#fbb878') },
    hand: pxC('#fbb878'), handD: pxC('#e0965c'),
    jacket: [128, 97, 37],
    lamp: { y: 12, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Leah (survivor 21, a starting survivor): the director's armless ChatGPT atlas (dark curly hair in buns with a blue
  // streak, choker, maroon crop top, ripped black jeans) by tools/gen/survivors/make.js leah: 10 columns (2 standing,
  // 8 walking), a 44 x 50 cell for the buns; head to row 26, shoulders at row 28; black long sleeves as in her portrait
  // (Dec 21: her walking legs are drawn from code, tools/gen/survivors/drawn/leah.js; the rest is his art)
  leah: {
    dim: 0.78,
    ci: 21, src: 'data:image/png;base64,{{asset:chars/leah.png}}', j: {{json:assets/chars/leah.json}},
    chest: 1, head: 23,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#2a2224'), l: pxC('#3b3133'), fm: pxC('#2a2224'), fl: pxC('#3b3133') },
    hand: pxC('#f7be8d'), handD: pxC('#d99a6c'),
    jacket: [110, 32, 40],
    lamp: { y: 10, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Bret (survivor 22, a starting survivor): the director's armless ChatGPT atlas (ginger hair and beard, brown overalls
  // over a cream shirt with rolled sleeves) by tools/gen/survivors/make.js bret: 9 columns (2 standing, 7 walking), a
  // 44 x 50 cell; beard to row 25, shoulders at row 27; thick arms like the Mayor's, shirt sleeves and bare forearms
  bret: {
    dim: 0.76,
    ci: 22, src: 'data:image/png;base64,{{asset:chars/bret.png}}', j: {{json:assets/chars/bret.json}},
    chest: 1, head: 23,
    arm: { up: 4.4, lo: 4.2, r: 1.45, m: pxC('#d4c7ba'), l: pxC('#f0e9dc'), fm: pxC('#b3a79e'), fl: pxC('#d4c7ba'),
      fore: { m: pxC('#f4a868'), l: pxC('#fdc47f'), fm: pxC('#e0965c'), fl: pxC('#f4a868') } },
    hand: pxC('#fdc47f'), handD: pxC('#e0965c'),
    jacket: [164, 89, 27],
    lamp: { y: 9, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Cassie (survivor 23, a starting survivor): the director's armless ChatGPT atlas (curly red hair in a bun, a red bandana,
  // glasses, a dark apron over a red polo, jeans; it came with a see-through background, so the converter flattens it) by
  // tools/gen/survivors/make.js cassie: 10 columns (2 standing, 8 walking), a 44 x 50 cell; chin at row 24, shoulders at
  // row 26; short polo sleeves and bare forearms
  cassie: {
    dim: 0.8,
    ci: 23, src: 'data:image/png;base64,{{asset:chars/cassie.png}}', j: {{json:assets/chars/cassie.json}},
    chest: 1, head: 24,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#872428'), l: pxC('#a3343a'), fm: pxC('#6e2011'), fl: pxC('#872428'),
      fore: { m: pxC('#f9a262'), l: pxC('#fcc289'), fm: pxC('#e08a50'), fl: pxC('#f9a262') } },
    hand: pxC('#fcc289'), handD: pxC('#e0965c'),
    jacket: [135, 36, 40],
    lamp: { y: 12, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Darren (survivor 24, a starting survivor): the director's armless ChatGPT atlas (bald, a dark hoodie with a backpack
  // strap, cargo trousers, boots) by tools/gen/survivors/make.js darren: 10 columns (2 standing, 8 walking; his third
  // atlas, Dec 14: lighter boots, legs apart), a 44 x 50 cell; 45 tall, narrower (wide .9), chin at row 20, shoulders at row 21, on Dave's legs stretched 3 rows; thick arms in hoodie sleeves
  darren: {
    dim: .9,
    ci: 24, src: 'data:image/png;base64,{{asset:chars/darren.png}}', j: {{json:assets/chars/darren.json}},
    chest: 1, head: 20,
    arm: { up: 4.4, lo: 4.2, r: 1.45, m: pxC('#3a3130'), l: pxC('#4b403f'), fm: pxC('#282120'), fl: pxC('#3a3130') },
    hand: pxC('#c57448'), handD: pxC('#a35f3a'),
    jacket: [58, 49, 48],
    lamp: { y: 7, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Jack (survivor 25, a starting survivor): the director's armless ChatGPT atlas (messy brown hair, glasses, a blue hoodie
  // over a striped T-shirt, black trousers) by tools/gen/survivors/make.js jack: 10 columns, the last a copy of the fourth,
  // so 9 used (2 standing, 7 walking), a 44 x 50 cell; chin at row 25, shoulders at row 26; blue hoodie sleeves
  jack: {
    dim: 0.78,
    ci: 25, src: 'data:image/png;base64,{{asset:chars/jack.png}}', j: {{json:assets/chars/jack.json}},
    chest: 1, head: 23,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#42558c'), l: pxC('#50659d'), fm: pxC('#2b345b'), fl: pxC('#3b4c80') },
    hand: pxC('#fdcc89'), handD: pxC('#f8a661'),
    jacket: [66, 85, 140],
    lamp: { y: 12, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Sora (survivor 26, a starting survivor): the director's armless ChatGPT atlas (long dark braids, an olive utility vest
  // over a white crop top, denim shorts) by tools/gen/survivors/make.js sora: 10 columns, the last a copy of the fourth,
  // so 9 used (2 standing, 7 walking), a 44 x 50 cell; chin at row 25, shoulders at row 27; bare arms (a sleeveless vest)
  sora: {
    dim: .82,
    ci: 26, src: 'data:image/png;base64,{{asset:chars/sora.png}}', j: {{json:assets/chars/sora.json}},
    chest: 1, head: 25,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#f2a270'), l: pxC('#f9b17f'), fm: pxC('#e29262'), fl: pxC('#f2a270') },
    hand: pxC('#f9b17f'), handD: pxC('#d08153'),
    jacket: [95, 67, 34],
    lamp: { y: 12, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Horseman (survivor 11): the director's armless ChatGPT atlas (a glowing jack-o'-lantern head, a high-collared black
  // coat trimmed in crimson, a cravat, a crimson cape) by tools/gen/survivors/make.js horseman: 9 columns (2 standing, 7
  // walking), a 44 x 50 cell, 46 tall; the pumpkin's bottom at row 20, shoulders at row 23; black coat sleeves, dark
  // leather gloves (his portrait). His boss rides his horse; this art is him on foot
  horseman: {
    ci: 11, src: 'data:image/png;base64,{{asset:chars/horseman.png}}', j: {{json:assets/chars/horseman.json}},
    chest: 1, head: 20,
    arm: { up: 4.1, lo: 4, r: 1.4, m: pxC('#2d1f26'), l: pxC('#45323a'), fm: pxC('#1c1216'), fl: pxC('#251a1f') },
    hand: pxC('#3d2c2c'), handD: pxC('#251919'),
    jacket: [45, 31, 38],
    lamp: { y: 8, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Rusty (survivor 12): the director's armless ChatGPT atlas (a dirty red and tan cap, grey hair and moustache, navy
  // coveralls) by tools/gen/survivors/make.js rusty: 9 columns (2 standing, 7 walking), four views standing in for eight,
  // a 44 x 50 cell, 45 tall and slim; chin at row 23, shoulders at row 25; navy coverall sleeves, bare hands
  rusty: {
    dim: .9,
    ci: 12, src: 'data:image/png;base64,{{asset:chars/rusty.png}}', j: {{json:assets/chars/rusty.json}},
    chest: 1, head: 23,
    arm: { up: 4.1, lo: 4, r: 1.2, m: pxC('#3b4060'), l: pxC('#4d5170'), fm: pxC('#2c2e44'), fl: pxC('#363a56') },
    hand: pxC('#f08a52'), handD: pxC('#c0643a'),
    jacket: [59, 64, 96],
    lamp: { y: 7, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Chief Mac (survivor 14): the director's armless ChatGPT atlas (a red helmet with a gold FIRE CHIEF badge, a yellow
  // turnout coat with reflective stripes, navy trousers) by tools/gen/survivors/make.js mac: 9 columns (2 standing, 7
  // walking; front-left and back-right mirrored), a 44 x 50 cell, 45 tall; chin at row 27, shoulders at row 29; yellow
  // coat sleeves, dark gloves (his portrait). His boss drives his fire truck; this art is him on foot
  mac: {
    dim: .8,
    ci: 14, src: 'data:image/png;base64,{{asset:chars/mac.png}}', j: {{json:assets/chars/mac.json}},
    chest: 1, head: 27,
    arm: { up: 4, lo: 3.9, r: 1.45, m: pxC('#e79103'), l: pxC('#f6b40e'), fm: pxC('#b06a03'), fl: pxC('#c97b04') },
    hand: pxC('#4a3530'), handD: pxC('#2e211e'),
    jacket: [231, 145, 3],
    lamp: { y: 9, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Scoops (survivor 13): the director's armless ChatGPT atlas (a paper hat with a cone badge, curly blond hair, a
  // moustache, a white shirt, a red bow tie, a striped apron) by tools/gen/survivors/make.js scoops: 9 columns (2
  // standing, 7 walking), a 44 x 50 cell, 45 tall; chin at row 25, shoulders at row 26; white short sleeves, bare
  // forearms (his portrait). His boss drives his truck; this art is him on foot
  scoops: {
    dim: .8,
    ci: 13, src: 'data:image/png;base64,{{asset:chars/scoops.png}}', j: {{json:assets/chars/scoops.json}},
    chest: 1, head: 25,
    arm: { up: 4.1, lo: 4, r: 1.45, m: pxC('#e4dcd9'), l: pxC('#f2ecea'), fm: pxC('#bdb2ae'), fl: pxC('#cfc6c3'),
      fore: { m: pxC('#e7a76f'), l: pxC('#f4bb84'), fm: pxC('#c48550'), fl: pxC('#d6965f') } },
    hand: pxC('#f4bb84'), handD: pxC('#c48550'),
    jacket: [228, 220, 217],
    lamp: { y: 8, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Kirk (survivor 7): the director's armless ChatGPT atlas (long golden hair, a red beard, a black tunic with a gold
  // cross, a red cape) by tools/gen/survivors/make.js kirk: 10 columns (2 standing, 8 walking), a 44 x 50 cell, 46 tall;
  // chin at row 24, shoulders at row 25; black tunic sleeves (his portrait). His boss floats on this art, tilted
  kirk: {
    dim: .8,
    ci: 7, src: 'data:image/png;base64,{{asset:chars/kirk.png}}', j: {{json:assets/chars/kirk.json}},
    chest: 1, head: 24,
    arm: { up: 4.2, lo: 4.1, r: 1.5, m: pxC('#2c2622'), l: pxC('#423a34'), fm: pxC('#151210'), fl: pxC('#1f1a17') },
    hand: pxC('#e7a172'), handD: pxC('#b97850'),
    jacket: [44, 38, 34],
    lamp: { y: 6, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Charles (survivor 5, the bigfoot): the director's armless ChatGPT atlas (shaggy red-brown fur, a pale chest) by
  // tools/gen/survivors/make.js charles: 10 columns (2 standing, 8 walking), a 44 x 50 cell, 47 tall, the tallest; chin at
  // row 22, shoulders at row 24; thick furry arms, tan hands (his portrait)
  charles: {
    ci: 5, src: 'data:image/png;base64,{{asset:chars/charles.png}}', j: {{json:assets/chars/charles.json}},
    chest: 1, head: 22,
    arm: { up: 4.3, lo: 4.2, r: 1.7, m: pxC('#7f3d1c'), l: pxC('#934a26'), fm: pxC('#4e2611'), fl: pxC('#5c2a11') },
    hand: pxC('#e09159'), handD: pxC('#bb7141'),
    jacket: [127, 61, 28],
    lamp: { y: 7, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Ken (survivor 17): the director's armless ChatGPT atlas (red flame welding helmet with a purple visor, orange leather
  // jacket, jeans) by tools/gen/survivors/make.js ken: 9 columns (2 standing, 7 walking; two left-side walking frames
  // copy their neighbours), a 44 x 50 cell, 45 tall; chin (the helmet's bottom) at row 21, shoulders at row 23; orange
  // leather sleeves, dark welding gloves (his portrait)
  ken: {
    ci: 17, src: 'data:image/png;base64,{{asset:chars/ken.png}}', j: {{json:assets/chars/ken.json}},
    chest: 1, head: 21,
    arm: { up: 4.1, lo: 4, r: 1.4, m: pxC('#95491c'), l: pxC('#a95a24'), fm: pxC('#6a3010'), fl: pxC('#7b3a16') },
    hand: pxC('#4c4749'), handD: pxC('#333033'),
    jacket: [149, 73, 28],
    lamp: { y: 7, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Buck (survivor 18): the director's armless ChatGPT atlas (navy helmet with a red and white stripe, red #30 jersey,
  // white trousers) by tools/gen/survivors/make.js buck: 9 columns (2 standing, 7 walking), a 44 x 50 cell, 45 tall; chin
  // (the face mask's bottom) at row 22, shoulders at row 24; red jersey sleeves over black arm sleeves (his portrait)
  buck: {
    dim: .76,
    ci: 18, src: 'data:image/png;base64,{{asset:chars/buck.png}}', j: {{json:assets/chars/buck.json}},
    chest: 1, head: 22,
    arm: { up: 4.2, lo: 4.1, r: 1.45, m: pxC('#a61e1c'), l: pxC('#b7231f'), fm: pxC('#7e1b1b'), fl: pxC('#981717'),
      fore: { m: pxC('#3a3a42'), l: pxC('#4c4c56'), fm: pxC('#2c2c33'), fl: pxC('#3a3a42') } },
    hand: pxC('#e3a574'), handD: pxC('#b97f52'),
    jacket: [166, 30, 28],
    lamp: { y: 9, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // George (survivor 29), a stand-in until the director's own atlas: modelled and painted by tools/gen/survivors/george.js (yellow oilskin hat, red hair, thick round glasses, buck teeth, a lab
  // coat over orange waders, green boots), his walk by drawn/george.js; a 44 x 54 cell, chin at row 27, shoulders at row 30; white coat sleeves, orange rubber gloves
  george: {
    ci: 29, src: 'data:image/png;base64,{{asset:chars/george.png}}', j: {{json:assets/chars/george.json}},
    chest: 1, head: 27,
    arm: { up: 4, lo: 3.9, r: 1.35, m: pxC('#e2ded8'), l: pxC('#fbf8f0'), fm: pxC('#a8a4a8'), fl: pxC('#bcb8bc') },
    hand: pxC('#e27c26'), handD: pxC('#b85a1c'),
    jacket: [226, 222, 216],
    lamp: { y: 9, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },

  // Farmer Jones (survivor 30), a stand-in until the owner's own atlas: modelled and painted by tools/gen/survivors/jones.js (straw hat, grey whiskers, a stalk in his mouth, dungarees over a
  // checked shirt, brown boots), his walk by drawn/jones.js; a 44 x 54 cell, chin at row 27, shoulders at row 30; checked red sleeves, bare hands
  jones: {
    ci: 30, src: 'data:image/png;base64,{{asset:chars/jones.png}}', j: {{json:assets/chars/jones.json}},
    chest: 1, head: 27,
    arm: { up: 4.2, lo: 4.1, r: 1.3, m: pxC('#9a342a'), l: pxC('#d86852'), fm: pxC('#6e221e'), fl: pxC('#8a2e26') },
    hand: pxC('#d8986a'), handD: pxC('#8a4c30'),
    jacket: [154, 52, 42],
    lamp: { y: 9, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },

  // Petra (survivor 31), a stand-in until the owner's own atlas: modelled and painted by tools/gen/survivors/petra.js (silver bun with a pencil through it, round red glasses on a chain, khaki shirt
  // and shorts, long socks, keys at her belt), her walk by drawn/petra.js; a 44 x 54 cell, chin at row 27, shoulders at row 30; short khaki sleeves, bare forearms
  petra: {
    ci: 31, src: 'data:image/png;base64,{{asset:chars/petra.png}}', j: {{json:assets/chars/petra.json}},
    chest: 1, head: 27,
    arm: { up: 4, lo: 3.9, r: 1.3, m: pxC('#977d48'), l: pxC('#bfa268'), fm: pxC('#6b5630'), fl: pxC('#7f683c'),
      fore: { m: pxC('#bd7c54'), l: pxC('#dfa275'), fm: pxC('#8a5236'), fl: pxC('#a86a48') } },
    hand: pxC('#dfa275'), handD: pxC('#8a5236'),
    jacket: [151, 125, 72],
    lamp: { y: 9, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },

  // Dr. Watts (survivor 19): the director's armless ChatGPT atlas (wild brown hair with a white streak, goggles, a
  // blood-spattered lab coat over teal scrubs) by tools/gen/survivors/make.js watts: 9 columns (2 standing, 7 walking), a
  // 44 x 52 cell (his back view's hair spikes), 45 tall; chin at row 30, shoulders at row 32; white coat sleeves, blue
  // surgical gloves (his portrait)
  watts: {
    dim: .8,
    ci: 19, src: 'data:image/png;base64,{{asset:chars/watts.png}}', j: {{json:assets/chars/watts.json}},
    chest: 1, head: 30,
    arm: { up: 4, lo: 3.9, r: 1.4, m: pxC('#dfcfd3'), l: pxC('#ede1e4'), fm: pxC('#b4a1a7'), fl: pxC('#c2b2b8') },
    hand: pxC('#5b86c9'), handD: pxC('#3f64a0'),
    jacket: [223, 207, 211],
    lamp: { y: 12, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Officer Ray (survivor 9): the director's armless ChatGPT atlas (peaked cap with a gold badge, navy uniform, duty
  // belt) by tools/gen/survivors/make.js ray: 10 columns, 9 used (2 standing, 7 walking), a 44 x 50 cell; Dec 21: head, body and slim legs at Jack's
  // and John's size (the director; legs drawn/ray.js), chin at row 23, shoulders at row 25; navy sleeves rolled to the elbow (his portrait), bare forearms
  ray: {
    ci: 9, src: 'data:image/png;base64,{{asset:chars/ray.png}}', j: {{json:assets/chars/ray.json}},
    chest: 1, head: 23,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#3c4059'), l: pxC('#4c5270'), fm: pxC('#2a2b36'), fl: pxC('#3c4059'),
      fore: { m: pxC('#b47e51'), l: pxC('#d59b66'), fm: pxC('#996642'), fl: pxC('#b47e51') } },
    hand: pxC('#d59b66'), handD: pxC('#996642'),
    jacket: [60, 64, 89],
    lamp: { y: 10, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Abigail (survivor 10): the director's armless ChatGPT atlas (long wavy dark hair, a torn, stained sweater dress) by
  // tools/gen/survivors/make.js abigail: 9 columns (2 standing, 7 walking), a 44 x 50 cell, 37 tall (the smallest, the
  // director); chin at row 29, shoulders at row 31; off-white sleeves, pale hands
  abigail: {
    dim: .78,
    ci: 10, src: 'data:image/png;base64,{{asset:chars/abigail.png}}', j: {{json:assets/chars/abigail.json}},
    chest: 1, head: 29,
    arm: { up: 3.3, lo: 3.2, r: 1.2, m: pxC('#d3b7aa'), l: pxC('#e7d4ca'), fm: pxC('#bfa294'), fl: pxC('#d3b7aa') },
    hand: pxC('#f9d3be'), handD: pxC('#d9a088'),
    jacket: [221, 198, 186],
    lamp: { y: 19, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Steve (survivor 6, the alien): the director's armless ChatGPT atlas (a big green head, a grey space suit with a cyan
  // chest panel) by tools/gen/survivors/make.js steve: 10 columns (2 standing, 8 walking), a 44 x 50 cell; chin at row
  // 23, shoulders at row 26; grey suit sleeves and green hands
  steve: {
    dim: .76,
    ci: 6, src: 'data:image/png;base64,{{asset:chars/steve.png}}', j: {{json:assets/chars/steve.json}},
    chest: 1, head: 23,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#7b7883'), l: pxC('#9d98a2'), fm: pxC('#646169'), fl: pxC('#7b7883') },
    hand: pxC('#88b030'), handD: pxC('#68881f'),
    jacket: [123, 120, 131],
    lamp: { y: 9, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Heather (survivor 27, a starting survivor): the director's armless ChatGPT atlas (long wavy blonde hair, a brown
  // jacket over a white top, ripped jeans, boots) by tools/gen/survivors/make.js heather: 10 columns, the last repeating
  // the ninth, so 9 used (2 standing, 7 walking), a 44 x 50 cell; chin at row 26, shoulders at row 28; brown jacket sleeves
  heather: {
    dim: .81,
    ci: 27, src: 'data:image/png;base64,{{asset:chars/heather.png}}', j: {{json:assets/chars/heather.json}},
    chest: 1, head: 26,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#71431d'), l: pxC('#875f35'), fm: pxC('#492811'), fl: pxC('#71431d') },
    hand: pxC('#fbc98c'), handD: pxC('#fbb16b'),
    jacket: [113, 67, 29],
    lamp: { y: 12, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // Hank (survivor 8): the director's eight standing views (Dec 21; wide brown hat, red bandana, vest with a sheriff's star)
  // by tools/gen/survivors/make.js hank, his walk by drawn/hank.js; a 44 x 50 cell, 45 tall with the hat; chin at row 22,
  // shoulders at row 24; tan shirt sleeves as in his portrait. Two pistols (crSnap's 'dual' hold)
  hank: {
    dim: .85,
    ci: 8, src: 'data:image/png;base64,{{asset:chars/hank.png}}', j: {{json:assets/chars/hank.json}},
    chest: 1, head: 21,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#bb955f'), l: pxC('#d6b179'), fm: pxC('#8f6f47'), fl: pxC('#a98658') },
    hand: pxC('#ffb775'), handD: pxC('#cf8a52'),
    jacket: [80, 46, 30],
    lamp: { y: 10, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  },
  // John (survivor 28, a starting survivor): the director's armless ChatGPT atlas (spiky dark hair, red headphones, a blue
  // hoodie over a white T-shirt, dark cargo trousers) by tools/gen/survivors/make.js john: 10 columns (2 standing, 8
  // walking), a 44 x 50 cell; chin at row 23, shoulders at row 27; blue hoodie sleeves
  john: {
    dim: .72,
    ci: 28, src: 'data:image/png;base64,{{asset:chars/john.png}}', j: {{json:assets/chars/john.json}},
    chest: 1, head: 23,
    arm: { up: 3.9, lo: 3.8, r: 1.2, m: pxC('#3a456b'), l: pxC('#475480'), fm: pxC('#222943'), fl: pxC('#2e3758') },
    hand: pxC('#fed58f'), handD: pxC('#f5ad63'),
    jacket: [58, 69, 107],
    lamp: { y: 12, x: [['r', -1], 3, 0, -3, ['l', 1], null, null, null] }
  }
};
// dim: k: the arm, hand and jacket colours times k, as the converter's darken did to the atlas (the director, Dec 14)
for (const k in CRDEF) { const D = CRDEF[k]; if (!D.dim) continue; const f = c => c.map(v => Math.round(v * D.dim)), A = D.arm;
  for (const p of ['m', 'l', 'fm', 'fl']) if (A[p]) A[p] = f(A[p]);
  if (A.fore) for (const p of ['m', 'l', 'fm', 'fl']) if (A.fore[p]) A.fore[p] = f(A.fore[p]);
  if (D.hand) D.hand = f(D.hand); if (D.handD) D.handD = f(D.handD); if (D.jacket) D.jacket = f(D.jacket) }
// How a class of gun is held: reach = grip in front of the chest, drop = how much lower than the chest, lift = how much an
// aim up or down moves the hands, kick = recoil in pixels.
const CRGC = { pistol: { reach: 7, drop: 0, lift: .3, kick: 1.5 }, rifle: { reach: 4, drop: 3, lift: .25, kick: 1.5 }, heavy: { reach: 3, drop: 4, lift: .15, kick: 1 } };
// Grip setups by gun index. g = grip (shooting hand) and f = fore-end (support hand) as fractions of the gun picture
// (left to right, top to bottom); a hand-drawn picture gives p (grip) and t (barrel tip) in pixels.
const CRG = {
  0: { cls: 'pistol', rows: ['.########.', '#aaaaaaaa#', '#bbbbbbbb#', '##cc######', '.#cc#.....', '.####.....'], c: { '#': '#1c1a20', a: '#8e95a1', b: '#4b505b', c: '#2c2a31' }, p: [2.5, 3.5], t: [10, 1.5] },
  1: { cls: 'rifle', g: [.3, .7], f: [.62, .5] }, 2: { cls: 'rifle', g: [.32, .65], f: [.62, .5] }, 3: { cls: 'rifle', g: [.36, .65], f: [.64, .5] },
  4: { cls: 'rifle', g: [.42, .7], f: [.62, .6] }, 5: { cls: 'rifle', g: [.32, .65], f: [.62, .5] }, 6: { cls: 'rifle', g: [.36, .65], f: [.64, .5] },
  7: { cls: 'rifle', g: [.34, .65], f: [.62, .5] }, 8: { cls: 'heavy', g: [.32, .62], f: [.56, .4] }, 9: { cls: 'rifle', g: [.32, .65], f: [.62, .5] },
  10: { cls: 'heavy', g: [.32, .62], f: [.56, .4] }, 11: { cls: 'rifle', g: [.36, .62], f: [.6, .5] }, 12: { cls: 'rifle', g: [.34, .65], f: [.6, .5] },
  13: { cls: 'rifle', g: [.36, .62], f: [.6, .5] }, 14: { cls: 'rifle', g: [.34, .65], f: [.62, .5] }, 15: { cls: 'rifle', g: [.36, .62], f: [.6, .5] },
  16: { cls: 'rifle', g: [.34, .65], f: [.6, .5] }, 17: { cls: 'rifle', g: [.34, .65], f: [.6, .5] }, 18: { cls: 'rifle', g: [.32, .65], f: [.6, .5] }
};
const CRIM = {}, CRGP = {};
function crDef(p) { if (!p) return null; for (const k in CRDEF) if (CRDEF[k].ci === (p.ci || 0)) return CRDEF[k]; return null }
// a picture whose pixels are all the same is not real art (nothing could be read back)
function crFlat(q) { const d = q.d; for (let i = 4; i < d.length; i += 4) if (d[i] != d[0] || d[i + 1] != d[1] || d[i + 2] != d[2] || d[i + 3] != d[3]) return false; return true }
const crLum = c => .3 * c[0] + .59 * c[1] + .11 * c[2];
// colour variant v of a colour: jacket browns take the variant's colour at the same brightness; v 9 only darkens outlines
function crTint(c, v, D) {
  if (!v || v == 9 || typeof VC == 'undefined' || !VC[v]) return c;
  const T = VC[v], k = crLum(c) / crLum(D.jacket) * .92; return [Math.min(255, T[0] * k | 0), Math.min(255, T[1] * k | 0), Math.min(255, T[2] * k | 0)];
}
function crJacket(r, g, b) { return r > g && g > b && r - b > 28 && r < 205 && !(r > 215 && g > 150) }
// brightness (CRBR, Game Balance → Brightness): k for survivor D, a colour times k, and the atlas times k (kept per k and v)
const crBr = D => { const v = typeof CRBR != 'undefined' && CRBR[D.ci] != null ? +CRBR[D.ci] / 100 : 1; return isFinite(v) && v >= 0 ? v : 1 };
const crBrC = (c, k) => k == 1 || !c ? c : [Math.min(255, Math.round(c[0] * k)), Math.min(255, Math.round(c[1] * k)), Math.min(255, Math.round(c[2] * k))];
function crImg(D, v) { const b = crImg0(D, v), k = crBr(D); if (!b || k == 1) return b;
  const key = (v || 0) + '@' + k; D.pb = D.pb || {}; if (D.pb[key]) return D.pb[key];
  const o = { w: b.w, h: b.h, d: new Uint8ClampedArray(b.d) }; for (let i = 0; i < o.d.length; i += 4) if (o.d[i + 3]) { o.d[i] *= k; o.d[i + 1] *= k; o.d[i + 2] *= k }
  return D.pb[key] = o }
function crImg0(D, v) {   // the atlas as a pixel buffer (once it has loaded), recoloured for colour variant v
  v = v || 0; D.pv = D.pv || {};
  if (v && D.pv[v]) return D.pv[v];
  if (!D.px) {
    let im = CRIM[D.j.id]; if (!im) { im = CRIM[D.j.id] = new Image(); im.src = D.src }
    if (!im.complete || !im.naturalWidth || typeof document == 'undefined') return null;
    try { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), q = { w: c.width, h: c.height, d: d.data }; if (crFlat(q)) return null; D.px = q } catch (e) { return null }
  }
  if (!v) return D.px;
  // 'rv': the robot's visor gone red (bosses/encounters.js: angry, and as a boss after his breakout): the cyan of the head rows (the
  // visor; the chest light keeps its colour), each shade to a red of the same brightness
  if (v === 'rv') { const A = D.px, o = { w: A.w, h: A.h, d: new Uint8ClampedArray(A.d) }, ch = D.j.cell[1];
    for (let y = 0; y < A.h; y++) { if (y % ch > 18) continue; for (let x = 0; x < A.w; x++) { const i = (y * A.w + x) * 4; if (!o.d[i + 3]) continue; const r = o.d[i], g = o.d[i + 1], b = o.d[i + 2];
      if (g > r + 50 && b > r + 50) { const l = (g + b) / 2; o.d[i] = Math.min(255, l * 1.02 + 10); o.d[i + 1] = Math.min(255, r * .5 + l * .2); o.d[i + 2] = Math.min(255, r * .4 + l * .16) } } }
    return D.pv[v] = o }
  // the jacket: brown pixels on the torso rows of every cell (the hair above and the boots below keep their colours)
  const A = D.px, o = { w: A.w, h: A.h, d: new Uint8ClampedArray(A.d) }, ch = D.j.cell[1];
  for (let y = 0; y < A.h; y++) { const r = y % ch; for (let x = 0; x < A.w; x++) {
    const i = (y * A.w + x) * 4; if (!o.d[i + 3]) continue; const c = [o.d[i], o.d[i + 1], o.d[i + 2]];
    if (v == 9) { if (crLum(c) < 40) { o.d[i] = CRSL[0]; o.d[i + 1] = CRSL[1]; o.d[i + 2] = CRSL[2] } continue }
    if (r >= 17 && r <= 28 && crJacket(c[0], c[1], c[2])) { const t = crTint(c, v, D); o.d[i] = t[0]; o.d[i + 1] = t[1]; o.d[i + 2] = t[2] }
  } }
  return D.pv[v] = o;
}
// the gun picture at screen resolution: hand-drawn, or the old picture without the arm brought down from 1.6x
function crGunPx(i, cm, fr) {
  const key = i + '_' + (cm || 0) + '_' + (fr || 0); if (CRGP[key]) return CRGP[key]; const G = CRG[i]; if (!G) return null;
  let b, p, t, f = null;
  const A = typeof crGunArt == 'function' ? crGunArt(i, cm, fr) : null;
  if (A) { b = A; p = CRGA[i].p; t = CRGA[i].t; f = CRGA[i].f || null }     // the complete screen-resolution picture (chars/guns.js)
  else if (G.rows) { b = pxNew(G.rows[0].length, G.rows.length); G.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (G.c[ch]) pxSet(b, x, y, pxC(G.c[ch])) })); p = G.p; t = G.t }
  else {
    if (typeof gunOnly != 'function') return null; const cv = gunOnly(0, i, cm || 0); if (!cv || !cv.bb) return null;
    let src; try { const bb = cv.bb, d = cv.getContext('2d').getImageData(bb[0], bb[1], bb[2], bb[3]); src = { w: bb[2], h: bb[3], d: d.data } } catch (e) { return null }
    if (crFlat(src)) return null;                       // no real pixels (a canvas without drawing, as in the headless tests)
    b = pxShrink(src, Math.max(3, Math.round(src.w / 1.6)), Math.max(2, Math.round(src.h / 1.6)));
    p = [G.g[0] * b.w, G.g[1] * b.h];
    let n = 0, sy = 0; for (let y = 0; y < b.h; y++) for (const x of [b.w - 1, b.w - 2]) if (b.d[(y * b.w + x) * 4 + 3]) { n++; sy += y + .5 }
    t = [b.w, n ? sy / n : b.h / 2];
  }
  const R = Math.ceil(Math.max(Math.hypot(p[0], p[1]), Math.hypot(b.w - p[0], p[1]), Math.hypot(p[0], b.h - p[1]), Math.hypot(b.w - p[0], b.h - p[1]))) + 2;
  if (!f && G.f && !A) f = [G.f[0] * b.w, G.f[1] * b.h];
  // the butt (rear of the stock, where it meets the shoulder): the art's s, else the middle of the rearmost columns
  let s = A && CRGA[i].s;
  if (!s) { let x0 = 0; while (x0 < b.w - 1 && ![...Array(b.h).keys()].some(y => b.d[(y * b.w + x0) * 4 + 3])) x0++; let n = 0, sy = 0; for (let y = 0; y < b.h; y++) for (const x of [x0, x0 + 1]) if (b.d[(y * b.w + x) * 4 + 3]) { n++; sy += y + .5 } s = [x0 + .5, n ? sy / n : p[1]] }
  return CRGP[key] = { b, p, t, f, s, R, big: {}, rot: {} };
}
// the gun seen from above (aimed straight at or away from the camera, 2.5D): a thin strip along the barrel, each column
// coloured like the top of the side view there, 3 px wide where the gun is deep (stock, receiver) and 1 px on the barrel
function crGunTop(g) {
  if (g.top) return g.top; const b = g.b, H = 7, c = 3, t = pxNew(b.w, H);
  for (let x = 0; x < b.w; x++) {
    let top = null, n = 0;
    for (let y = 0; y < b.h; y++) { const i = (y * b.w + x) * 4; if (!b.d[i + 3]) continue; n++; if (!top && b.d[i] + b.d[i + 1] + b.d[i + 2] >= 60) top = [b.d[i], b.d[i + 1], b.d[i + 2]] }
    if (!top) continue; const hw = n > 5 ? 1 : 0;
    for (let y = c - hw; y <= c + hw; y++) pxSet(t, x, y, y == c ? top : top.map(v => v * .72));
  }
  pxOutline(t, pxC('#0b0a0d'));
  const m = (q) => q && [q[0], c + .5];
  return g.top = { b: t, p: m(g.p), t: m(g.t), f: m(g.f), s: m(g.s), R: g.R, big: {}, rot: {} };
}
// the side view squashed toward the barrel line (rows picked evenly, outlines kept): the in-between steps when the gun
// swings from side-on to pointing at or away from the camera, so the side view eases into the top view
function crGunSq(g, f) {
  const key = 'sq' + f; if (g[key]) return g[key]; const b = g.b, H = Math.max(5, Math.round(b.h * f)), t = pxNew(b.w, H);
  for (let y = 0; y < H; y++) { const sy = Math.round(y * (b.h - 1) / (H - 1)); for (let x = 0; x < b.w; x++) { const i = (sy * b.w + x) * 4; if (b.d[i + 3]) pxSet(t, x, y, [b.d[i], b.d[i + 1], b.d[i + 2]]) } }
  const m = q => q && [q[0], q[1] * H / b.h];
  return g[key] = { b: t, p: m(g.p), t: m(g.t), f: m(g.f), s: m(g.s), R: g.R, big: {}, rot: {} };
}
// the gun turned to angle step k of 64, mirrored top-bottom when pointing left (so it is never upside down)
function crGunRot(g, k) {
  if (g.rot[k]) return g.rot[k]; const a = k * Math.PI / 32, fy = Math.cos(a) < 0;
  const big = g.big[fy ? 1 : 0] || (g.big[fy ? 1 : 0] = pxBig(g.b, fy));
  return g.rot[k] = { b: pxRot(g.b, a, g.p[0], g.p[1], g.R, fy, big), a, fy };
}
// frame of an animated camo (the old drawing's gunFr), so held camos move like in the store
const crCfr = p => { const c = crCm(p); return c && typeof CAMO != 'undefined' && CAMO[c] && CAMO[c].an && typeof gunFr == 'function' ? gunFr() & 7 : 0 };
const crCm = p => { try { return typeof cmOf == 'function' && p.ac ? cmOf(p.ac, p.cur) || 0 : 0 } catch (e) { return 0 } };
// two pistols: a survivor with dw (Hank) holding gun 0. Which one fires next: p.dwk (true: the left), set by the shooting code
const crDual = p => !!(CH[p.ci || 0] && CH[p.ci || 0].dw && p.cur == 0);
function crOn(p) { const D = crDef(p); return !!(CRX && D && CRG[p.cur] && crImg(D, p.v) && crGunPx(p.cur, crCm(p), crCfr(p))) }
// ---------- state (simulation side) ----------
const crAD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
function crS(p) { let s = p._cr; if (!s) { const a = Number.isFinite(p.a) ? p.a : 0; s = p._cr = { dir: ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, turn: 0, ph: 0, mv: 0, idle: 0, hurt: 0, inv: 0 } } return s }
// after the player moved this update: (x0, y0) is where they were before it
function crTick(p, x0, y0, dt) {
  const D = crDef(p); if (!D) return; const s = crS(p); dt = Math.max(0, Math.min(.1, dt || 0));
  const dx = p.x - x0, dy = p.y - y0, dist = Math.hypot(dx, dy);
  // facing: the sector nearest the aim, kept a little past its edge so it never flickers; a big swing turns through the
  // sectors in between (40 ms each) instead of snapping round
  const a = Number.isFinite(p.a) ? p.a : 0, cur = s.dir * Math.PI / 4, off = crAD(a, cur);
  s.turn = Math.max(0, s.turn - dt);
  if (Math.abs(off) > Math.PI / 8 + .12 && s.turn <= 0) { s.dir = (s.dir + (off > 0 ? 1 : 7)) % 8; s.turn = .04 }
  // walking: the legs advance by the distance really covered (pushed against a wall, they slow down with you); walking
  // away from where the body faces plays the cycle backwards (backpedalling)
  s.mv = p.mv && dist > .05 ? 1 : 0;
  if (s.mv) { const fx = Math.cos(s.dir * Math.PI / 4), fy = Math.sin(s.dir * Math.PI / 4), back = (dx * fx + dy * fy) / dist < -.3; s.ph = ((s.ph + (back ? -1 : 1) * dist / (CRCYC[D.ci] || D.cycle || CRCYC[0])) % 1 + 1) % 1; s.idle = 0 }
  else s.idle += dt;
  // a hit (the invulnerable time starts again): a short flinch
  const inv = +p.inv || 0; if (inv > s.inv + .05) s.hurt = .18; s.inv = inv; s.hurt = Math.max(0, s.hurt - dt);
}
// how a gun is held (CRGHOLD in chars/guns.js, while CRSH is on): 'shoulder' (butt in the shoulder), 'hip' (low at the
// waist, heavy guns), 'over' (launcher tube on top of the shoulder), 'extend' (pistols: both arms out), else 'chest' (the first hold: grip in front of the chest)
const CRSHY = 1;                           // the butt this many pixels below the shoulder line (cheek on the stock)
const crHold = i => CRSH && (typeof CRGHOLD != 'undefined' && CRGHOLD[i] || (typeof CRGA != 'undefined' && CRGA[i] && CRGA[i].cls == 'pistol' ? 'extend' : 0)) || 'chest';
const CROVER = 1;                           // over-the-shoulder hold: the tube this many pixels above the shoulder line
const CRHIP = { side: .8, y: 6, reach: 3 };   // hip hold: grip this far toward the shooting side (share of the half-width), below the chest row, and forward
const CRDUAL = { apart: .8, min: 2, ahead: 1, back: .55 };   // two pistols: each hand this share of the half-width off the middle, at least min px; the far one this many px ahead; reloading, both drawn back to this share of the reach
const CREXT = { reach: 1.15, down: .5, up: .05 };   // extended hold: hands at this share of the arm's length; aiming toward / away from the camera moves them down / up by this much (arms never rise over the face)
// ---------- the pose (drawing side; reads the state, changes nothing) ----------
function crSnap(p) {
  const D = crDef(p), J = D.j, s = crS(p), dir = s.dir, Dg = J.dir[dir], G0 = CRG[p.cur], C0 = CRGC[(typeof CRGA != 'undefined' && CRGA[p.cur] || G0).cls], cfr = crCfr(p);
  let g0 = crGunPx(p.cur, crCm(p), cfr);
  const col = s.mv ? J.idle + (Math.floor(s.ph * J.walk) % J.walk) : (s.idle % 2.4 < 1.6 ? 0 : 1);
  const bob = J.bob[dir][col], th = dir * Math.PI / 4, kg = J.kg, hurt = s.hurt > 0 ? 1 : 0;
  // cell coordinates → picture coordinates (a flinch leans the whole body a pixel away from where it faces)
  const ox = CRAX - J.anchor[0] - hurt * Math.round(Math.cos(th)), oy = CRAY - J.anchor[1];
  const R = [-Math.sin(th), Math.cos(th) * kg];                      // the body's right side on screen
  // reloading: the gun tips down and the support hand works the magazine; firing: the gun kicks back
  const rlT = p.rl > 0 && typeof RLT != 'undefined' && RLT[p.cur] ? Math.max(0, Math.min(1, 1 - p.rl / RLT[p.cur])) : -1, rlq = rlT < 0 ? -1 : Math.floor(rlT * 6);
  const aim = Number.isFinite(p.a) ? p.a : 0, tilt = rlT >= 0 ? (Math.cos(aim) >= 0 ? .55 : -.55) : 0;
  const k = ((Math.round((aim + tilt) / (Math.PI / 32)) % 64) + 64) % 64, qa = k * Math.PI / 32, ca = Math.cos(qa), sa = Math.sin(qa);
  const GA_ = typeof CRGA != 'undefined' && CRGA[p.cur], kick = p.fk > 0 && rlT < 0 ? (GA_ && GA_.k != null ? GA_.k : C0.kick) : 0;   // a gun can have its own recoil (k), else its class's
  // the grip: in front of the chest along the aim, foreshortened like the ground
  let gx = Math.cos(aim), gy = Math.sin(aim) / kg; const gn = Math.hypot(gx, gy); gx /= gn; gy /= gn;
  const chx = ox + Dg.cx, chy = oy + Dg.chestY + bob + D.chest + C0.drop;
  // aimed (nearly) straight down or up the screen, a long gun shows its top, not its side
  if (typeof CRGA != 'undefined' && CRGA[p.cur] && C0 != CRGC.pistol) { const v = Math.abs(Math.sin(qa)); g0 = v > .9 && crHold(p.cur) != 'over' ? crGunTop(g0) : v > .9 ? crGunSq(g0, .45) : v > .75 ? crGunSq(g0, .45) : v > .55 ? crGunSq(g0, .7) : g0 }
  const g = crGunRot(g0, k), fy = g.fy, hh = g0.b.h, py = fy ? hh - g0.p[1] : g0.p[1];
  const rel = (x, y) => { const u = x - g0.p[0], w = (fy ? hh - y : y) - py; return [u * ca - w * sa, u * sa + w * ca] };
  // hip hold: the grip in front of the chest. Shoulder hold (long guns in CRGHOLD): the butt sits in the pocket of the
  // shooting shoulder, raised to cheek height, and the gun points out from there along the aim
  const hold = rlT < 0 ? crHold(p.cur) : 'chest', sh = hold == 'shoulder';
  let G;
  if (hold == 'extend') {
    // extended hold (pistols): both arms out straight from the shoulders, the hands together at shoulder height
    const L = (D.arm.up + D.arm.lo) * CREXT.reach, sy = oy + Dg.shoulderY + bob + CRSHY;
    G = [ox + Dg.cx + gx * L - Math.cos(aim) * kick, sy + (D.extDrop || 0) + gy * L * (gy > 0 ? CREXT.down : CREXT.up) - Math.sin(aim) * kick];
  } else if (hold == 'over') {
    // over-the-shoulder hold (launchers): the tube rests on top of the shooting shoulder (its point o, else 45% along and
    // just under the grip's row) and sticks out behind and in front
    const A = CRGA[p.cur] && CRGA[p.cur].o || [g0.b.w * .45, g0.p[1] - 1.5], o = rel(A[0], A[1]);
    // aimed away, the tube lies on top of the shoulder's outer edge, so it reads as resting on his back, not sunk into it
    const aw = gy < -.35, S1 = [ox + Dg.cx + Dg.half * R[0] * (aw ? 1 : .6), oy + Dg.shoulderY + bob + Dg.half * R[1] * .3 - CROVER - (aw ? 1 : 0)];
    G = [S1[0] - o[0] - Math.cos(aim) * kick, S1[1] - o[1] - Math.sin(aim) * kick];
  } else if (hold == 'hip') {
    // hip hold (miniguns, flamethrowers, launchers): the grip low at the waist on the shooting side, the gun level
    const W = [ox + Dg.cx + Dg.half * R[0] * CRHIP.side, oy + Dg.chestY + bob + CRHIP.y];
    G = [W[0] + gx * CRHIP.reach - Math.cos(aim) * kick, W[1] + gy * CRHIP.reach * C0.lift - Math.sin(aim) * kick];
  } else if (sh) {
    const S1 = [ox + Dg.cx + Dg.half * R[0] * .6, oy + Dg.shoulderY + bob + Dg.half * R[1] * .3 + CRSHY], o = rel(g0.s[0], g0.s[1]);
    G = [S1[0] - o[0] - Math.cos(aim) * kick, S1[1] - o[1] - Math.sin(aim) * kick];
  } else G = [chx + gx * C0.reach - Math.cos(aim) * kick, chy + gy * C0.lift * C0.reach - Math.sin(aim) * kick];
  // two pistols: both arms out as in the extended hold, but each hand in front of its own shoulder with its own gun
  const dual = crDual(p) ? {} : null;
  if (dual) { const L = (D.arm.up + D.arm.lo) * CREXT.reach * (rlT >= 0 ? 1 - (1 - CRDUAL.back) * Math.min(1, Math.sin(Math.PI * rlT) * 1.6) : 1), sy = oy + Dg.shoulderY + bob + CRSHY + (D.extDrop || 0), rn = Math.hypot(R[0], R[1]) || 1;
    const ap = Math.max(CRDUAL.min, Dg.half * rn * CRDUAL.apart), kk = p.fk > 0 && rlT < 0 ? (GA_ && GA_.k != null ? GA_.k : C0.kick) : 0;
    const at = side => { const far = side * R[1] < -.2 ? CRDUAL.ahead : 0, kq = kk && (p.dwk ? 1 : -1) == side ? kk : 0;       // dwk has already changed hands when the shot is drawn
      return [ox + Dg.cx + side * R[0] / rn * ap + gx * (L + far) - Math.cos(aim) * kq, sy + side * R[1] / rn * ap + gy * L * (gy > 0 ? CREXT.down : CREXT.up) - Math.sin(aim) * kq] };
    G = at(1); dual.G2 = at(-1) }
  const onGun = (x, y) => { const o = rel(x, y); return [G[0] + o[0], G[1] + o[1]] };
  const T = onGun(g0.t[0], g0.t[1]);
  // the support hand: on the grip (pistol), on the fore-end (long guns), under the gun at the magazine while reloading
  let H2;
  if (rlT >= 0) { const m = onGun(g0.p[0] + (g0.f ? (g0.f[0] - g0.p[0]) * .4 : 1), hh + .5), pull = Math.sin(Math.PI * rlT) * 2.5, s2 = fy ? -1 : 1; H2 = [m[0] - sa * pull * s2, m[1] + ca * pull * s2] }
  else if (g0.f) H2 = onGun(g0.f[0], g0.f[1]);
  else if (hold == 'extend') {   // both hands side by side on the grip (never one on top of the gun when aiming at the camera)
    let n = [-sa, ca]; if (n[0] * -R[0] + n[1] * -R[1] < 0) n = [-n[0], -n[1]]; H2 = [G[0] + n[0] * .95, G[1] + n[1] * .95];
  }
  else H2 = [G[0] - ca * .9, G[1] - sa * .9];
  if (dual) { H2 = dual.G2; dual.T2 = [T[0] + H2[0] - G[0], T[1] + H2[1] - G[1]] }
  // a sword held (p.sw: its angle; a boss's great sword): both hands side by side on the handle just in front of the
  // chest, the blade pointing along p.sw; drawn in the picture like a gun (behind the body when he faces away)
  let SW = null;
  const swg = p.sw && typeof p.sw == 'object' ? Math.max(0, Math.min(1, p.sw.swing)) : null;
  if (Number.isFinite(p.sw) || p.sw === 'up' || p.sw === 'low' || swg != null) {
    let sa0;
    const upG = [chx + R[0] * Dg.half * 1.5 + gx * 6, oy + Dg.shoulderY + bob - 1 + R[1] * Dg.half * .3], upA = -Math.PI / 2 - .55 * R[0] - .45 * Math.cos(aim);
    const loG = [chx + R[0] * Dg.half * 1.0 + gx * 1.5, oy + Dg.chestY + bob + 5 + R[1] * Dg.half * .3], loA = Math.atan2(Math.sin(aim) * .6 + .75, Math.cos(aim));
    const turn = (a, b, t) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t };
    // high guard ('up'): both hands raised beside the helm (out past its edge) on the sword-arm side, the blade up and
    // back across over the head (the helm is drawn over the part behind it). Low carry ('low'): one hand at the hip on the
    // sword-arm side, the point forward and down; the other arm hangs at the other hip. A swing ({swing: 0..1}) brings the
    // blade from the guard forward through the aim and down to the low carry, the hands following
    if (p.sw === 'up') { G = upG; sa0 = upA }
    else if (p.sw === 'low') { G = loG; sa0 = loA }
    else if (swg != null) { const e = swg * swg * (3 - 2 * swg); G = [upG[0] + (loG[0] - upG[0]) * e, upG[1] + (loG[1] - upG[1]) * e];
      sa0 = e < .5 ? turn(upA, aim, e * 2) : turn(aim, loA, e * 2 - 1) }
    else { G = [chx + gx * 2, oy + Dg.chestY + bob + D.chest + 1 + gy * 1.5]; sa0 = p.sw }
    const sd = [Math.cos(sa0), Math.sin(sa0)], ks = ((Math.round(sa0 / (Math.PI / 32)) % 64) + 64) % 64;
    // the support hand next to it on the handle (both hands through the swing; let go only in the low carry)
    H2 = p.sw === 'low' ? [chx - R[0] * Dg.half * .9, oy + Dg.chestY + bob + 4] : [G[0] + sd[0] * 2, G[1] + sd[1] * 2];
    SW = { ks, back: Math.sin(th) < -.35, G };
  }
  // carrying a box (p.cb = {w, h, r: reach 0..1, e: empty hands}; the robot at work, bosses/encounters.js): both hands on its sides in
  // front of the chest, reaching out along the aim as r goes to 1 (to take it off a belt or set it down); painted between the arms
  // (behind the body when he faces away); empty hands reach the same way (a terminal's keys, a belt to check)
  let CB = null;
  // (p.cb.down: nothing held, the arms hanging at the sides)
  if (p.cb && p.cb.down) { const hy = oy + Dg.chestY + bob + 7; G = [chx + R[0] * Dg.half * 1.15, hy + R[1] * Dg.half * .4]; H2 = [chx - R[0] * Dg.half * 1.15, hy - R[1] * Dg.half * .4];
    CB = { x: chx, y: hy, w: 0, h: 0, back: false, has: false, down: true } }
  else if (p.cb) { const bw = p.cb.w || 12, rc = Math.max(0, Math.min(1, p.cb.r || 0)), sd = Math.abs(Math.cos(th)) > .75, hw = (sd ? bw * .7 : bw) / 2,
      BC = [chx + gx * (4 + rc * 7), oy + Dg.chestY + bob + D.chest + 1 + gy * (2 + rc * 5) + rc * 5];
    G = [BC[0] + R[0] * hw, BC[1] + R[1] * hw * .6]; H2 = [BC[0] - R[0] * hw, BC[1] - R[1] * hw * .6];
    CB = { x: BC[0], y: BC[1], w: sd ? bw * .7 : bw, h: p.cb.h || 10, back: Math.sin(th) < -.35, has: !p.cb.e } }
  // shoulders and depth (toward the camera = positive)
  const arms = [1, -1].map(side => {
    const S = [ox + Dg.cx + side * Dg.half * R[0], oy + Dg.shoulderY + bob + side * Dg.half * R[1] * .5];   // the far shoulder sits only a little higher
    const H = side == 1 ? G : H2, dS = side * Dg.half * Math.cos(th), dH = (side == 1 ? C0.reach : C0.reach + 3) * gy;
    return { side, S, H, E: crElbow(S, H, D.arm.up, D.arm.lo, side, R), depth: (dS + dH) / 2, dS };
  }).sort((u, v) => (u.dS - v.dS) || u.side - v.side);   // the nearer arm over the gun; side-on to the camera (a tie) the grip arm, so the grip never swaps facing down
  const lamp = !!(p.ex && p.ex.includes && p.ex.includes('hl')), cm = crCm(p);
  return { D, J, dir, col, bob, ox, oy, k, qa, G, T, arms, gunD: C0.reach * gy, gy, qs: Math.sin(qa), sh, hold, dual: dual && !SW && !CB ? dual : null, gun: p.cur, g0, v: p.v || 0, lamp, ng: !!p.ng || !!CB, sw: SW, cb: CB, rv: !!p.rv,
    key: dir + '|' + col + '|' + k + '|' + p.cur + '|' + cm + '.' + cfr + '|' + (p.v || 0) + '|' + (kick ? dual && p.dwk ? 2 : 1 : 0) + '|' + rlq + '|' + hurt + '|' + (lamp ? 1 : 0) + '|b' + crBr(D) + (p.ng ? '|ng' : '') + (SW ? '|sw' + SW.ks + '.' + Math.round(SW.G[0] * 2) + '.' + Math.round(SW.G[1] * 2) : '') + (CB ? '|cb' + Math.round(CB.x * 2) + '.' + Math.round(CB.y * 2) + '.' + CB.w + (CB.has ? 'b' : 'e') : '') + (p.rv ? '|rv' : '') };
}
// elbow of a two-bone arm from shoulder S to hand H: of the two ways it can bend, the one that hangs lower and further out
// from the body (an elbow never rises over the shoulder toward the face)
function crElbow(S, H, u, l, side, R) {
  let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1e-6;
  if (d >= u + l) return [S[0] + dx * u / (u + l), S[1] + dy * u / (u + l)];   // stretched: straight arm
  const a = (u * u - l * l + d * d) / (2 * d), h = Math.sqrt(Math.max(0, u * u - a * a)), mx = S[0] + dx * a / d, my = S[1] + dy * a / d;
  const n = [-dy / d, dx / d], E1 = [mx + n[0] * h, my + n[1] * h], E2 = [mx - n[0] * h, my - n[1] * h];
  const score = E => (E[1] - S[1]) + .6 * side * ((E[0] - S[0]) * R[0] + (E[1] - S[1]) * R[1]) / (Math.hypot(R[0], R[1]) || 1);
  return score(E1) >= score(E2) ? E1 : E2;
}
// ---------- the picture ----------
const CRT = pxNew(CRB, CRB);
function crArm(b, D, A, far, v) {
  const k = crBr(D); if (k != 1) { const T = c => crBrC(c, k), a = D.arm; D = Object.assign({}, D, { hand: T(D.hand), handD: T(D.handD), jacket: D.jacket,
    arm: Object.assign({}, a, { m: T(a.m), l: T(a.l), fm: T(a.fm), fl: T(a.fl), fore: a.fore && { m: T(a.fore.m), l: T(a.fore.l), fm: T(a.fore.fm), fl: T(a.fore.fl) } }) }) }
  const t = pxClear(CRT), W = [A.H[0] - (A.H[0] - A.E[0]) * .35, A.H[1] - (A.H[1] - A.E[1]) * .35];
  pxLimb(t, D.arm.fore ? [A.S, A.E] : [A.S, A.E, W], D.arm.r, { m: crTint(far ? D.arm.fm : D.arm.m, v, D), l: crTint(far ? D.arm.fl : D.arm.l, v, D) });
  // fore: { m, l, fm, fl }: rolled sleeves (Bret): the sleeve colours stop at the elbow and the forearm is bare
  if (D.arm.fore) { const F = D.arm.fore; pxLimb(t, [A.E, W], D.arm.r, { m: crTint(far ? F.fm : F.m, v, D), l: crTint(far ? F.fl : F.l, v, D) }) }
  const hx = Math.floor(A.H[0] - .5), hy = Math.floor(A.H[1] - .5);
  pxSet(t, hx, hy, D.hand); pxSet(t, hx + 1, hy, D.hand); pxSet(t, hx, hy + 1, D.handD); pxSet(t, hx + 1, hy + 1, far ? D.handD : D.hand);
  pxOutline(t, v == 9 ? CRSL : CRO); pxBlit(b, t, 0, 0, CRB, CRB, 0, 0);
}
function crHand(b, D, A, far, v) {
  const k = crBr(D); if (k != 1) D = Object.assign({}, D, { hand: crBrC(D.hand, k), handD: crBrC(D.handD, k) });
  const t = pxClear(CRT), hx = Math.floor(A.H[0] - .5), hy = Math.floor(A.H[1] - .5);
  pxSet(t, hx, hy, D.hand); pxSet(t, hx + 1, hy, D.hand); pxSet(t, hx, hy + 1, D.handD); pxSet(t, hx + 1, hy + 1, far ? D.handD : D.hand);
  pxOutline(t, v == 9 ? CRSL : CRO); pxBlit(b, t, 0, 0, CRB, CRB, 0, 0);
}
// part (optional): 'rear' = only the stock behind the grip, 'front' = only the rest
function crGun(b, P0, part) {
  const g = crGunRot(P0.g0, P0.k), R = P0.g0.R, x0 = Math.floor(P0.G[0]) - R, y0 = Math.floor(P0.G[1]) - R, ca = Math.cos(P0.qa), sa = Math.sin(P0.qa);
  if (!part) return pxBlit(b, g.b, 0, 0, g.b.w, g.b.h, x0, y0);
  for (let y = 0; y < g.b.h; y++) for (let x = 0; x < g.b.w; x++) {
    const i = (y * g.b.w + x) * 4; if (!g.b.d[i + 3]) continue;
    const u = (x - R) * ca + (y - R) * sa; if ((u < -1.5) != (part == 'rear')) continue;
    pxSet(b, x0 + x, y0 + y, [g.b.d[i], g.b.d[i + 1], g.b.d[i + 2]]);
  }
}
// headlamp: a dark strap round the head on the forehead row, the lamp on the side that faces the camera
function crLampAt(P0) {
  const L0 = P0.D.lamp, J = P0.J, img = crImg(P0.D, P0.v), cw = J.cell[0], y = L0.y, cy = P0.dir * J.cell[1] + y;
  let x0 = cw, x1 = -1; for (let x = 0; x < cw; x++) if (img.d[(cy * img.w + P0.col * cw + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x) }
  const sp = L0.x[P0.dir]; let lx = null;
  if (sp != null) lx = Array.isArray(sp) ? (sp[0] == 'r' ? x1 + sp[1] : x0 + sp[1]) : Math.round(J.dir[P0.dir].cx - .5) + sp;
  return { y, x0, x1, lx };
}
function crLamp(b, P0) {
  const L = crLampAt(P0), J = P0.J, img = crImg(P0.D, P0.v), cw = J.cell[0], yy = P0.oy + L.y + P0.bob;
  for (let x = L.x0 + 1; x < L.x1; x++) if (img.d[((P0.dir * J.cell[1] + L.y) * img.w + P0.col * cw + x) * 4 + 3]) pxSet(b, P0.ox + x, yy, [74, 72, 86]);
  if (L.lx != null) { pxSet(b, P0.ox + L.lx, yy, [244, 233, 176]); pxSet(b, P0.ox + L.lx, yy - 1, [40, 38, 48]); pxSet(b, P0.ox + L.lx + 1, yy, [190, 180, 130]) }
}
// the gun is painted under the body (aimed away from the camera, or a launcher / hip gun on the far side); the muzzle
// flash then goes under the body too (crDrawP), so it never shows through the head
function crGunBehind(P0) {
  const gf = P0.hold == 'over' || P0.gy > -.35, ga = P0.arms.find(A => A.side == 1), ovF = P0.hold == 'over' && ga && ga.dS > .01 && P0.gy > -.35;
  const back = (P0.hold == 'over' && !ovF && ga && ga.dS < -.01 && P0.qs > -.9) || (P0.hold == 'hip' && ga && ga.dS < -.01);
  return !ovF && (back || !gf);
}
function crPaint(b, P0) {
  const D = P0.D, J = P0.J, img = crImg(D, P0.rv ? 'rv' : P0.v) || crImg(D, P0.v); pxClear(b);
  // depth order: far arm, gun, near arm; whatever is behind the chest (depth < 0) goes under the body.
  // The whole gun, stock included, is drawn over the body unless it is aimed clearly upward (away from the camera), so it
  // never looks sunk into the torso while turning; the head is drawn over it afterwards, so the stock never covers the face.
  const gf = P0.hold == 'over' || P0.gy > -.35;   // a launcher on the shoulder is always over the body
  // a launcher on the shooting shoulder while that shoulder is the nearer one is in front of the head and both arms too;
  // facing the camera, on the far shoulder or aimed away, the head covers it (it never jumps across the face)
  const ga = P0.arms.find(A => A.side == 1), ovF = P0.hold == 'over' && ga && ga.dS > .01 && P0.gy > -.35;
  const A0 = { f: () => crArm(b, D, P0.arms[0], 1, P0.v), d: P0.arms[0].depth }, A1 = { f: () => crArm(b, D, P0.arms[1], 0, P0.v), d: P0.arms[1].depth };
  // behind the body: a launcher on the far shoulder (unless aimed straight away, when it lies on his back) and a hip gun
  // on the far hip, so neither crosses the chest or neck
  const back = (P0.hold == 'over' && !ovF && ga && ga.dS < -.01 && P0.qs > -.9) || (P0.hold == 'hip' && ga && ga.dS < -.01);
  // ng: gun put away (a boss's sword); a held sword is painted in its place: under the body when he faces away
  const Gn = P0.cb ? { f: () => { if (P0.cb.has) crBox(b, P0.cb) }, d: P0.cb.back ? -1 : .5 } : P0.sw ? { f: () => { const r = crGunRot(CRSWORD, P0.sw.ks); pxBlit(b, r.b, 0, 0, r.b.w, r.b.h, Math.floor(P0.sw.G[0]) - CRSWORD.R, Math.floor(P0.sw.G[1]) - CRSWORD.R) }, d: P0.sw.back ? -1 : .5 }
    : { f: () => ovF || P0.ng ? 0 : crGun(b, P0), d: crGunBehind(P0) ? -1 : Math.max(0, P0.gunD - .5) };
  // the hands hold a shoulder launcher from below, so both arms go under it
  // the hands hold it from below, but the hands themselves stay on top of the grip and tube
  const Hd = { f: () => { if (!back && !ovF) for (const A of P0.arms) if (A.depth >= 0) crHand(b, D, A, A === P0.arms[0], P0.v) }, d: 0 };
  // two pistols: each arm with its own gun under its hand; aimed away, guns (and what is behind the chest) under the body
  const Du = P0.dual && !P0.ng ? P0.arms.map((A, i) => ({ d: gf ? Math.max(A.depth, P0.gy > .35 ? 0 : A.depth) : -1, f: () => { crGun(b, Object.assign({}, P0, { G: A.H })); crArm(b, D, A, i ? 0 : 1, P0.v) } })) : null;
  const L = Du || (P0.hold == 'over' ? [A0, A1, Gn, Hd] : [A0, Gn, A1]);
  for (const q of L) if (q.d < 0) q.f();
  pxBlit(b, img, P0.col * J.cell[0], P0.dir * J.cell[1], J.cell[0], J.cell[1], P0.ox, P0.oy);
  for (const q of L) if (q.d >= 0) q.f();
  // the head is in front of the gun and hands: nothing held at the chest passes over the face (aiming up, the gun is
  // further from the camera than the head; aiming level or down it stays below the chin)
  pxBlit(b, img, P0.col * J.cell[0], P0.dir * J.cell[1], J.cell[0], D.head + 2, P0.ox, P0.oy + 0);   // down to the chin row
  if (ovF && !P0.ng) { crGun(b, P0); for (const A of P0.arms) if (A.depth >= 0) crHand(b, D, A, A === P0.arms[0], P0.v) }
  if (P0.lamp && D.lamp) crLamp(b, P0);
  return b;
}
// a cardboard carton held in front of the chest (crSnap's carry, CB): its top (lighter, the tape across it), its front, an outline
function crBox(b, CB) { const w = Math.round(CB.w), h = Math.round(CB.h), x0 = Math.round(CB.x - w / 2), y0 = Math.round(CB.y - h / 2), tp = 3,
    C = { o: [40, 28, 22], t: [214, 170, 112], T: [232, 214, 170], f: [196, 149, 92], d: [150, 106, 58], e: [124, 86, 46] };
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) { const X_ = x0 + x, Y_ = y0 + y;
    if (x < 0 || y < 0 || x >= w || y >= h) { pxSet(b, X_, Y_, C.o); continue }
    pxSet(b, X_, Y_, y < tp ? (Math.abs(x - w / 2 + .5) < 1 ? C.T : C.t) : x == 0 || x == w - 1 ? C.d : y == h - 1 ? C.e : Math.abs(x - w / 2 + .5) < 1 && y < tp + 3 ? C.T : C.f) } }
// one canvas per player, repainted only when the pose changes
function crPic(p) {
  const P0 = crSnap(p); let c = p._crc;
  if (!c) { c = p._crc = { b: pxNew(CRB, CRB), key: '' }; if (typeof document != 'undefined' && document.createElement) { c.cv = document.createElement('canvas'); c.cv.width = c.cv.height = CRB; c.g = c.cv.getContext('2d'); c.id = c.g && c.g.createImageData ? c.g.createImageData(CRB, CRB) : null; c.sv = document.createElement('canvas'); c.sv.width = c.sv.height = CRB; c.sg = c.sv.getContext('2d') } }
  if (c.key !== P0.key) {
    crPaint(c.b, P0); c.key = P0.key;
    if (c.id) { c.id.data.set(c.b.d); c.g.clearRect(0, 0, CRB, CRB); c.g.putImageData(c.id, 0, 0) }
    if (c.sg) { c.sg.globalCompositeOperation = 'source-over'; c.sg.clearRect(0, 0, CRB, CRB); c.sg.drawImage(c.cv, 0, 0); c.sg.globalCompositeOperation = 'source-in'; c.sg.fillStyle = '#0a0710'; c.sg.fillRect(0, 0, CRB, CRB); c.sg.globalCompositeOperation = 'source-over' }
  }
  return { c, P0 };
}
// where the feet are in the world (the old sprite's foot line, so nothing moves on the map)
const crFeet = p => p.y + 18;
// ---------- hooks into the old drawing ----------
function crDrawP() {
  const { c, P0 } = crPic(P), fx = Math.round(P.x), fy = Math.round(crFeet(P));
  X.fillStyle = 'rgba(0,0,0,.28)'; X.beginPath(); X.ellipse(fx, fy - 2, 9, 3, 0, 0, 7); X.fill();
  if (P.v == 9) slAura(fy, 30, 40);
  const body = () => { if (c.cv) { const sm = X.imageSmoothingEnabled; X.imageSmoothingEnabled = false; X.drawImage(c.cv, fx - CRAX, fy - CRAY); X.imageSmoothingEnabled = sm } };
  const under = crGunBehind(P0);           // a gun behind the body: its flash is drawn first and the body covers it
  if (!under) body();
  if (P.fk > 0 && !WP[P.cur].rk && !WP[P.cur].nf) {     // muzzle flash at the barrel tip, along the aim
    const k = .8 + Math.random() * .5, fw = FS[P.cur][0] * k, fh = FS[P.cur][1] * k, LV = CLV(), LF = LV ? LV.f : ['#7ae8ff', '#2ab8e8', '#9af0ff'], LZ = WP[P.cur].lz || LV;
    const T_ = P0.dual && !P.dwk ? P0.dual.T2 : P0.T; X.save(); X.translate(fx - CRAX + T_[0], fy - CRAY + T_[1]); X.rotate(P0.qa);
    X.globalAlpha = .3; X.fillStyle = LZ ? LF[0] : '#ffd84a'; X.beginPath(); X.arc(fw * .4, 0, fw * .9, 0, 7); X.fill(); X.globalAlpha = 1;
    X.fillStyle = LZ ? LF[1] : '#ff9a2e'; X.fillRect(0, -fh / 2, fw, fh); X.fillStyle = LZ ? LF[2] : '#ffd84a'; X.fillRect(1, -fh / 2 + 1.5, fw * .8, fh - 3); X.fillStyle = '#fff8d8'; X.fillRect(1, -fh / 4, fw * .5, fh / 2);
    X.restore();
  }
  if (under) body();
}
function crMuzzle() { const { P0 } = crPic(P), T = P0.dual && P.dwk ? P0.dual.T2 : P0.T; return { x: Math.round(P.x) - CRAX + T[0], y: Math.round(crFeet(P)) - CRAY + T[1] } }   // asked before the shot changes hands
function crShadow(S) {
  const { c } = crPic(P); if (!c.sv) return; const fy = Math.round(crFeet(P));
  S = csAt(S, P.x, fy, P); X.save(); csOn(S, Math.round(P.x), fy); X.drawImage(c.sv, -CRAX, -CRAY); X.restore();
}
// the headlamp's lens in the world, from the same pose (behind the head: the middle of the strap)
// Facing away, the lamp is on the far side of the head: the beam starts at the top of the head (so no light shows
// through it) and there is no lens glow (hid).
function crHlPos(p) {
  const { P0 } = crPic(p), L = crLampAt(P0), fx = Math.round(p.x) - CRAX + P0.ox, fy = Math.round(crFeet(p)) - CRAY + P0.oy + P0.bob;
  if (L.lx != null) return { x: fx + L.lx + .5, y: fy + L.y + .5 };
  let top = 0; const img = crImg(P0.D, P0.v), J = P0.J, cx = Math.round(J.dir[P0.dir].cx - .5);
  while (top < J.cell[1] && !img.d[((P0.dir * J.cell[1] + top) * img.w + P0.col * J.cell[0] + cx) * 4 + 3]) top++;
  return { x: fx + cx + .5, y: fy + top - .5, hid: 1 };
}
// downed (split screen): the body lies on its side, from the standing front frame turned a quarter
function crDown() {
  if (!CRX) return false; const D = crDef(P); if (!D) return false; const img = crImg(D, P.v); if (!img) return false;
  const J = D.j, key = 'down' + (P.v || 0) + '@' + crBr(D); D.dc = D.dc || {};
  let c = D.dc[key];
  if (!c) {
    const cell = pxNew(J.cell[0], J.cell[1]); pxBlit(cell, img, 0, 2 * J.cell[1], J.cell[0], J.cell[1], 0, 0);
    const R = Math.ceil(Math.hypot(J.cell[0], J.cell[1]) / 2) + 1, r = pxRot(cell, -Math.PI / 2, J.cell[0] / 2, J.cell[1] / 2, R, false);
    c = D.dc[key] = { b: r, R };
    if (typeof document != 'undefined' && document.createElement) { const cv = document.createElement('canvas'); cv.width = cv.height = r.w; const g = cv.getContext('2d'); if (g && g.createImageData) { const id = g.createImageData(r.w, r.h); id.data.set(r.d); g.putImageData(id, 0, 0) } c.cv = cv }
  }
  if (c.cv) { const sm = X.imageSmoothingEnabled; X.imageSmoothingEnabled = false; X.globalAlpha = .9; X.drawImage(c.cv, Math.round(P.x) - c.R, Math.round(P.y + 4) - c.R); X.globalAlpha = 1; X.imageSmoothingEnabled = sm }
  return true;
}
// wrap the old functions: new art when the player has it, the old drawing otherwise
{
  const d0 = drawP, m0 = muzzle, s0 = csP, u0 = updP, h0 = typeof hlPos == 'function' ? hlPos : null;
  drawP = function () { if (crOn(P)) return crDrawP(); return d0() };
  muzzle = function () { if (crOn(P)) return crMuzzle(); return m0() };
  csP = function (S) { if (crOn(P)) return crShadow(S); return s0(S) };
  updP = function (dt) { const x = P.x, y = P.y, r = u0(dt); try { if (!P.dead && !P.dn) crTick(P, x, y, dt) } catch (e) {} return r };
  if (h0) hlPos = function (p) { if (p && crOn(p)) return crHlPos(p); return h0(p) };
}
// survivor bosses with new art (a CRDEF entry for their survivor number, e.g. Bill in Dave's House): a stand-in player per
// survivor (CRBP) holds the rig's state; it walks and turns with the boss in svUpd, and every svBody call for that survivor
// (the body, the dodge roll's turned body, afterimages) draws its picture, feet on the same line as the old sprite.
// Their gun is the survivor's own (CH[ci].w). F8 (test mode) switches them with the players.
const CRBP = {};
function crBossP(z) {
  let p = CRBP[z.ci]; if (!p || (p.z !== z && (!(p.z.hp > 0) || zs.indexOf(p.z) < 0))) p = CRBP[z.ci] = { z, ci: z.ci, v: 0, x: z.x, y: z.y, a: z.fa || 0, cur: (CH[z.ci] || {}).w || 0, mv: 0, fk: 0, rl: 0, inv: 0 };
  return p;
}
function crBossOn(ci) { const p = CRBP[ci]; return !!(p && p.z && p.z.hp > 0 && !p.z.tk && zs.indexOf(p.z) >= 0 && crOn(p)) }
if (typeof svUpd == 'function' && typeof svBody == 'function') {
  const su0 = svUpd, sb0 = svBody;
  svUpd = function (z, T, dt) {
    const x = z.x, y = z.y, r = su0(z, T, dt);
    try { if (z && CRSWU[z.ci] && crDef({ ci: z.ci })) CRSWU[z.ci](z, dt) } catch (e) {}
    try { if (z && z.ci != null && CRDEF && crDef({ ci: z.ci }) && z.hp > 0) { const p = crBossP(z); if (p.z !== z) return r; p.x = z.x; p.y = z.y; p.a = Number.isFinite(z.fa) ? z.fa : p.a; p.mv = z.mvg ? 1 : 0; crTick(p, x, y, dt) } } catch (e) {}
    return r;
  };
  svBody = function (ci, x, fy, fl, mv, k, aim, o) {
    CRSWD = null;
    if (!crBossOn(ci)) return sb0(ci, x, fy, fl, mv, k, aim, o);
    // o.gun false: the old drawing puts the gun away (Tim's great sword, a shield): the hands stay where the grip is, and
    // a sword drawn next (svSword) is put in them
    const bp = CRBP[ci]; bp.ng = !!(o && o.gun === false); bp.rv = !!(bp.z && bp.z.rv);
    bp.sw = bp.ng && CRSWA[ci] && bp.z ? CRSWA[ci](bp.z) : null;     // a sword in his hands, at the angle his old drawing gives it
    const { c, P0 } = crPic(bp), pic = o && o.img ? c.sv : c.cv;   // o.img: the shadow pass wants the silhouette
    if (P0.sw && !(o && o.img)) CRSWD = [Math.round(x) - CRAX + P0.G[0], Math.round(fy) - CRAY + P0.G[1], P0.D];
    if (!pic) return sb0(ci, x, fy, fl, mv, k, aim, o);
    const a0 = X.globalAlpha, sm = X.imageSmoothingEnabled; if (o && o.a != null) X.globalAlpha = a0 * o.a; X.imageSmoothingEnabled = false;
    X.drawImage(pic, Math.round(x) - CRAX, Math.round(fy) - CRAY); X.imageSmoothingEnabled = sm; X.globalAlpha = a0;
  };
  svBody.base = sb0;                       // the old drawing (the shadows test reads it)
}
// A survivor drawn standing on a spot apart from their boss body (the Mayor on City Hall's roof while his police car
// chases the player): its own rig state per key, turning to aim like a player; false when the rig is off for them (F8, an
// unknown gun), so the caller draws the old sprite
const CRST = {};
function crStill(ci, key, x, fy, aim) {
  const k = ci + ':' + key, now = performance.now(); let p = CRST[k];
  if (!p) p = CRST[k] = { ci, v: 0, x, y: fy, a: aim, cur: (CH[ci] || {}).w || 0, mv: 0, fk: 0, rl: 0, inv: 0, t: now };
  if (!crOn(p)) return false;
  const dt = Math.min(.1, Math.max(0, (now - p.t) / 1000)); p.t = now; p.a = aim; p.x = x; p.y = fy; crTick(p, x, fy, dt);
  const { c } = crPic(p); if (!c.cv) return false;
  const sm = X.imageSmoothingEnabled; X.imageSmoothingEnabled = false; X.drawImage(c.cv, Math.round(x) - CRAX, Math.round(fy) - CRAY); X.imageSmoothingEnabled = sm;
  return true;
}
// ---------- swords ----------
// A great sword at screen resolution (the director's ChatGPT redesign for Tim, Dec 10): silver blade with a light edge,
// gold crossguard, wrapped grip, gold pommel; drawn pointing right like the guns, p = the grip (where the hands go),
// t = the tip. Turned pixel-safely like a gun (crGunRot) and painted into the holder's picture (crPaint), hands on the grip.
const CRSWORD = (() => {
  const L = 46, H = 13, c = 6, PAL = { o: [28, 26, 32], w: [242, 244, 246], l: [201, 206, 214], m: [163, 169, 179], d: [122, 128, 140],
    y: [240, 192, 64], Y: [192, 138, 32], b: [138, 90, 46], B: [94, 58, 28] }, M = [];
  for (let y = 0; y < H; y++) M.push(new Array(L).fill(''));
  const put = (x, y, k) => { if (x >= 0 && y >= 0 && x < L && y < H) M[y][x] = k };
  for (let x = 1; x <= 2; x++) for (let y = c - 1; y <= c + 1; y++) put(x, y, y > c ? 'Y' : 'y');                       // pommel
  for (let x = 3; x <= 8; x++) for (let y = c - 1; y <= c + 1; y++) put(x, y, (x & 1) ? 'b' : 'B');                     // wrapped grip
  for (let x = 9; x <= 11; x++) for (let y = 1; y <= H - 2; y++) put(x, y, y > c ? 'Y' : 'y');                          // crossguard
  for (let x = 12; x <= L - 2; x++) { const end = L - 2 - x, hw = Math.min(2, end);                                     // blade, tapering at the tip
    for (let y = c - hw; y <= c + hw; y++) put(x, y, y < c - 1 ? 'w' : y < c ? 'l' : y == c ? 'l' : y == c + 1 ? 'm' : 'd') }
  const b = pxNew(L, H), on = (x, y) => x >= 0 && y >= 0 && x < L && y < H && M[y][x];
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (M[y][x]) pxSet(b, x, y, PAL[M[y][x]]);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (!M[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => on(x + dx, y + dy))) pxSet(b, x, y, PAL.o);
  const p = [5.5, c + .5], R = Math.ceil(Math.hypot(L - p[0], H)) + 2;
  return { b, p, t: [L, c + .5], R, big: {}, rot: {} };
})();
// the angle of the sword a boss holds while its gun is put away, from its state (its old drawing's svSword angle):
// Tim winds up in a high guard ('up', see crSnap), then dashes and stands with it carried low at his side ('low')
// Tim keeps the high guard through the whole dash and swings (up → forward → down to the low carry, CRSWING s) at the
// moment he passes the player (the closest point, within 50 px) or when the dash ends; look only, his hits are the game's
const CRSWING = .2;
const CRSWA = { 4: z => z.cs == 1 ? 'up' : z._swt == null || z._swt < 0 ? (z.cs == 2 ? 'up' : 'low') : z._swt < CRSWING ? { swing: z._swt / CRSWING } : 'low' };
// visual state per frame (after the boss moves): _swt = time since the swing began (-1: not yet), _swd = last distance
const CRSWU = { 4: (z, dt) => {
  if (z.cs == 1 || !z.cs) { z._swt = -1; z._swd = null; return }
  if (z._swt >= 0) { z._swt += dt; return }
  if (z.cs == 2) { let d = 1e9; for (const q of (typeof PL != 'undefined' ? PL : [P])) if (q && !q.dead) d = Math.min(d, Math.hypot(q.x - z.x, q.y - z.y));
    if (z._swd != null && z._swd < 50 && d > z._swd) z._swt = 0; z._swd = d; return }
  z._swt = 0;                                                       // the dash ended without passing anyone: swing now
} };
// the next svSword after a rig-drawn boss put its gun away is drawn from that boss's hands (the old place, half the old
// sprite's height above the feet, is the new art's head)
var CRSWD = null;
if (typeof svSword == 'function') {
  const sw0 = svSword;
  svSword = function (hx, hy, a, big) { const h = CRSWD; CRSWD = null; if (!h) return sw0(hx, hy, a, big) };   // the rig already drew it in his hands
  svSword.base = sw0;
}
// a boss drawn by the rig fires from its barrel tip (svShot's fixed start, 6 px above its middle, was made for the old,
// taller sprites: on the new art it is the head). The feet line and lift are svDraw's (fy = z.y + h*.45, h = 64*SVK/1.6).
function crBossTip(z) {
  const p = CRBP[z.ci], { P0 } = crPic(p), t = performance.now() / 1000;
  const T = P0.dual && z.dw ? P0.dual.T2 : P0.T;   // a boss with two pistols fires them in turn (z.dw)
  const lift = (z.alt || 0) + (z.lift || 0) + (z.fly ? 34 + Math.sin(t * 3) * 4 : 0), fy = z.y + 64 * SVK / 1.6 * .45 - lift;
  return { x: Math.round(z.x) - CRAX + T[0], y: Math.round(fy) - CRAY + T[1] };
}
if (typeof svShot == 'function') {
  const ss0 = svShot;
  svShot = function (z, a, v, l) {
    const n = ep.length, r = ss0(z, a, v, l);
    try { if (z && crBossOn(z.ci)) { const T = crBossTip(z); for (let i = n; i < ep.length; i++) { ep[i].x = T.x; ep[i].y = T.y } } } catch (e) {}
    return r;
  };
  svShot.base = ss0;
}
addEventListener('keydown', e => { if ((e.key == 'F9' || e.code == 'F9') && typeof S != 'undefined' && S.dev) { if (e.preventDefault) e.preventDefault(); if (e.repeat) return; CRSH = CRSH ? 0 : 1; try { FT.push({ x: P.x, y: P.y - 40, t: CRSH ? 'GUN HOLDS ON' : 'CHEST HOLD ONLY', c: '#9be860', l: 1 }) } catch (e) {} } });
addEventListener('keydown', e => { if ((e.key == 'F8' || e.code == 'F8') && typeof S != 'undefined' && S.dev) { if (e.preventDefault) e.preventDefault(); if (e.repeat) return; CRX = CRX ? 0 : 1; try { FT.push({ x: P.x, y: P.y - 40, t: CRX ? 'NEW DAVE' : 'OLD DAVE', c: '#9be860', l: 1.2 }) } catch (_) {} } });
