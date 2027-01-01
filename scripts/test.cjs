const {spawnSync} = require('node:child_process');
const path = require('node:path');
const suites = [
  'build', 'tests/engine', 'tests/card-modules', 'tests/effects', 'tests/sessions', 'tests/catalog', 'tests/durin', 'tests/lorien', 'tests/starter-effects', 'tests/payments', 'tests/play', 'tests/outcomes', 'tests/durin-wins', 'tests/parity', 'check', 'test-journal', 'test-damage',
  'test-oath', 'test-caves', 'test-mini', 'test-mirkwood', 'test-expansions',
  'test9', 'test-media', 'test-history', 'test-team', 'test-forecast', 'test8',
  'test-scenes', 'test-coach', 'test-release 1.2', 'test-release 1.1',
  'test-release', 'test-release 0.9', 'test-ui 2', 'test-ui 3', 'test-ui 4', 'random 40'
];
for (const suite of suites) {
  const [name, ...args] = suite.split(' ');
  console.log('\n> ' + suite);
  const result = spawnSync(process.execPath, [name + '.cjs', ...args],
    {cwd:path.join(__dirname, '..'), stdio:'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(suites.length + ' checks passed.');
