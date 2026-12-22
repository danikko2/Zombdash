// Leah (survivor 21), the first: her front standing foot was ragged, and one standing frame has a grey smudge by her eye.
module.exports = require('./legs')({ id: 'leah', cut: [35, 35, 35, 36, 36, 36, 36, 36], axD: [22.5, 22, 22.5, 22.5, 22.5, 23, 23, 22],
  hip: 11.7, half: 2.1, track: 1.9, bone: 4.85, r: 2, cuff: 0, walk: { step: 5.4, lift: 2 },
  mats: { jean: ['#130c0b', ['#251b17', '#30221e', '#3b2c26', '#493530', '#5a3f39', '#694c45']], jeanEdge: '#0b0909', shoe: ['#1c1412', ['#694c45', '#8c675e', '#a79693', '#c0b8a9', '#c3c5c5']], shoeEdge: '#1c1412' },
  from: { 3: 1 }, standLegs: [0, 0, 0, 1, 0, 1, 0, 0],
  fix({ dir, put, at }) { if (dir == 2) for (let y = 43; y < 48; y++) for (let x = 17; x < 23; x++) put(x, y, at(45 - x, y)) } });   // her good shoe, mirrored
