#!/usr/bin/env node
// Moved: Bill is now an entry of the shared survivor converter. Same as: node tools/gen/survivors/make.js bill [options]
process.argv.splice(2, 0, 'bill');
require('../survivors/make.js');
