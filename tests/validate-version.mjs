// Version consistency: js/app.js, index.html, README.md and CHANGELOG.md
// must all agree on the current release version.
// Run: node tests/validate-version.mjs
import { readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
let failures = 0;
const check = (name, cond, detail = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ' — ' + detail}`);
  if (!cond) failures++;
};

const app = read('js/app.js');
const version = (app.match(/var VERSION = "([0-9]+\.[0-9]+\.[0-9]+)"/) || [])[1];
check('app.js declares VERSION', !!version);
if (version) {
  check(`index.html footer shows v${version}`, read('index.html').includes(`Sketchlane v${version}`));
  check(`README badge shows ${version}`, read('README.md').includes(`badge/version-${version}-`));
  check(`CHANGELOG has [${version}] entry`, read('CHANGELOG.md').includes(`## [${version}]`));
  check('app.js header comment matches', app.includes(`Sketchlane Studio v${version}`));
  check('style.css header comment matches', read('css/style.css').includes(`Sketchlane Studio v${version}`));
}
process.exit(failures ? 1 : 0);
