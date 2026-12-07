// Loads the game's own character pixel code (src/js/chars/pixels.js) into Node for the art tools, so tools and game draw alike.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'js', 'chars', 'pixels.js'), 'utf8');
module.exports = new Function(src + '\n;return {pxNew,pxClear,pxAt,pxSet,pxOn,pxBlit,pxLimb,pxOutline,pxEpx,pxRot,pxC,pxBig,pxFlipY,pxShrink}')();
