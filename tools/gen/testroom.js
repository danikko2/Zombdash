#!/usr/bin/env node
// Builds src/maps/testroom.json: the Test Room (GAME BALANCE → TEST ROOM; dev/test-room.js). A dark concrete room lit by
// warm ceiling and wall lights, pipes and vents along the back wall, ZOMBDASH TEST ROOM painted in front of it, hazard
// stripes. After the director's picture (Dec 8 2026).   node tools/gen/testroom.js
const fs = require('fs'), path = require('path');
const T = 32, MW = 44, MH = 30, X0 = 96, Y0 = 160, X1 = MW * T - 96, Y1 = MH * T - 96, cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2;
let n = 0; const id = p => p + (++n);
// a fixed random, so the file is the same every run
let s = 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647 };
const walls = [
  { x: X0 - 6, y: Y0 - 6, w: X1 - X0 + 12, h: 12, style: 'concrete' },          // back wall (stands up in 2.5D)
  { x: X0 - 6, y: Y1 - 6, w: X1 - X0 + 12, h: 12, style: 'concrete' },          // front wall
  { x: X0 - 6, y: Y0 - 6, w: 12, h: Y1 - Y0 + 12, style: 'concrete' },          // left
  { x: X1 - 6, y: Y0 - 6, w: 12, h: Y1 - Y0 + 12, style: 'concrete' }           // right
].map(w => Object.assign({ id: id('w') }, w));
const areas = [{ id: id('a'), kind: 'floor', x: X0, y: Y0, w: X1 - X0, h: Y1 - Y0, color: '#3d3833', color2: '#36312c', options: { pt: 'tile', in: 1 } }];
const decals = [];
// the sign: painted big on the floor in front of the back wall
decals.push({ id: id('d'), kind: 'text', x: cx, y: Y0 + 46, text: 'ZOMBDASH', color: '#c4342a', scale: 2.6, opacity: .9 });
decals.push({ id: id('d'), kind: 'text', x: cx, y: Y0 + 92, text: 'TEST ROOM', color: '#cfc6b4', scale: 1.7, opacity: .75 });
for (const dx of [-300, 300]) decals.push({ id: id('d'), kind: 'hazard', x: cx + dx, y: Y0 + 92, scale: 1.6, opacity: .85 });
for (const x of [X0 + 120, X1 - 120]) decals.push({ id: id('d'), kind: 'hazard', x, y: Y0 + 26, scale: 1.2, opacity: .7 });
// a target ring where you stand, as in the picture
decals.push({ id: id('d'), kind: 'chalk', x: cx, y: cy + 40, scale: .55, opacity: .35 });
// wear: cracks, stains, oil
for (let i = 0; i < 26; i++) decals.push({ id: id('d'), kind: ['crack', 'crack_big', 'stain', 'oil'][i % 4], x: Math.round(X0 + 40 + R() * (X1 - X0 - 80)), y: Math.round(Y0 + 140 + R() * (Y1 - Y0 - 180)), rot: Math.round(R() * 360), scale: +(0.6 + R() * .8).toFixed(2), opacity: +(0.25 + R() * .3).toFixed(2), var: +R().toFixed(2) });
// light: dark room, warm ceiling pools down the middle, wall lamps on the sides, a red light on the back wall
const effects = [];
for (const [x, y] of [[cx, cy - 40], [cx - 360, cy - 40], [cx + 360, cy - 40], [cx, cy + 210], [cx - 360, cy + 210], [cx + 360, cy + 210]]) effects.push({ id: id('x'), kind: 'softlight', x, y, color: '#ffcf90', size: 1.3, options: { k: 'on' } });
for (const y of [Y0 + 120, cy + 60, Y1 - 120]) for (const x of [X0 + 18, X1 - 18]) effects.push({ id: id('x'), kind: 'flicker', x, y, color: '#ffb060', size: .8, options: { flame: 0 } });
effects.push({ id: id('x'), kind: 'light', x: X1 - 300, y: Y0 + 22, color: '#ff3020', size: .35 });
// props along the back wall: pipes, vents, a fuse box (exit light), a ventilator
const props = [];
for (const x of [X0 + 260, X0 + 300, X1 - 340, X1 - 300]) props.push({ id: id('p'), kind: 'rpipes', x, y: Y0 + 22 });
for (const x of [X0 + 70, X1 - 70]) props.push({ id: id('p'), kind: 'hvent', x, y: Y0 + 34 });
props.push({ id: id('p'), kind: 'exitsign', x: X1 - 300, y: Y0 + 12 });
// the crafting bench (the game adds one by the start if a map has none): out of the way in the back left corner
props.push({ id: id('p'), kind: 'craftbench', x: X0 + 150, y: Y0 + 70 });
const map = { format: 'zombdash-map', version: 3, id: 'zombdash-testroom', name: 'Test Room', description: 'A quiet room for trying zombies, weapons and Game Balance changes (test mode). Nothing you earn here is kept.',
  tileSize: T, width: MW, height: MH, ground: 'concrete', props, walls, decals, effects, areas, playerStart: { x: cx, y: cy + 40 }, zombieSpawns: { points: [], zones: [] },
  lighting: { time: 'dusk', amount: .45 }, perspective: true };
const out = path.join(__dirname, '..', '..', 'src', 'maps', 'testroom.json');
fs.writeFileSync(out, JSON.stringify(map, null, 1) + '\n'); console.log('wrote', path.relative(process.cwd(), out), walls.length + ' walls,', decals.length + ' decals,', effects.length + ' lights,', props.length + ' props');
