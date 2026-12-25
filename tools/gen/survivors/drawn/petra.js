// Petra (../petra.js draws the standing figure): bare legs under khaki shorts, long socks, brown hiking boots
module.exports = require('./legs')({ id: 'petra', cut: 40, shoeTop: 45, hem: 1, midRow: 39, hip: 11, half: 2.8, r: 2.1, taper: .95, cuff: 0,
  mats: { jean: ['#6a3c28', ['#8a5236', '#a86a48', '#bd7c54', '#d0915f', '#dfa275', '#ecb88a']], jeanEdge: '#3a221a', shoe: ['#2a1a14', ['#33201a', '#573626', '#6a4230', '#7a4e34', '#996848']], shoeEdge: '#1a1214' },
  band: { c: '#ece6d2', at: .5, w: 3 }, shoe: { w: 2.5, h: 1.9, len: 6.8 }, walk: { step: 4.6 }, breathe: 0 });
