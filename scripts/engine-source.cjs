// One source for both headless game simulations and the standalone browser build.
const path = require('node:path');
const fs = require('node:fs');
const {buildSync} = require('esbuild');
const root = path.join(__dirname, '..');
const script = buildSync({
  absWorkingDir: root, entryPoints: ['src/engine/index.ts'],
  globalName: 'engineCore', format: 'iife', bundle: true,
  platform: 'neutral', target: 'es2020', write: false, charset: 'utf8'
}).outputFiles[0].text;
module.exports = "'use strict';\n" + script + '\n' +
  fs.readFileSync(path.join(root, 'engine.js'), 'utf8');
