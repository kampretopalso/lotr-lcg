// One source for both headless game simulations and the standalone browser build.
const path = require('node:path');
const fs = require('node:fs');
const {buildSync, transformSync} = require('esbuild');
const root = path.join(__dirname, '..');
const script = buildSync({
  absWorkingDir: root, stdin: {
    contents: 'export * from "./src/engine/index.ts"; export * as cardRules from "./src/cards/index.ts"',
    resolveDir: root, loader: 'js'
  },
  globalName: 'engineCore', format: 'iife', bundle: true,
  platform: 'neutral', target: 'es2020', write: false, charset: 'utf8'
}).outputFiles[0].text;
module.exports = "'use strict';\n" + script + '\n' +
  transformSync(fs.readFileSync(path.join(root, 'engine.ts'), 'utf8'), {
    loader:'ts', target:'es2020', charset:'utf8', sourcefile:'engine.ts'
  }).code;
