// Template validation: every element must sit inside its frame (no escaped
// decorations, no clipped headlines) and carry sane geometry.
// Run: node tests/validate-templates.mjs
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../js/templates.js', import.meta.url), 'utf8');
const window = {};
new Function('window', src)(window);

let failures = 0;
const check = (name, cond, detail = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ' — ' + detail}`);
  if (!cond) failures++;
};

for (const [key, make] of Object.entries(window.SKETCHLANE_TEMPLATES)) {
  const doc = make();
  check(`${key}: has elements`, doc.elements.length > 0);
  const frame = doc.elements.find(e => e.type === 'frame');
  check(`${key}: has a frame`, !!frame);
  if (!frame) continue;
  const outside = doc.elements.filter(e =>
    e.x < frame.x - 0.5 || e.y < frame.y - 0.5 ||
    e.x + e.width > frame.x + frame.width + 0.5 ||
    e.y + e.height > frame.y + frame.height + 0.5);
  check(`${key}: all ${doc.elements.length} elements inside frame`, outside.length === 0,
    outside.map(e => e.name).join(', '));
  const badText = doc.elements.filter(e => e.type === 'text' &&
    e.height < e.text.split('\n').length * e.fontSize * 1.1);
  check(`${key}: text boxes tall enough`, badText.length === 0, badText.map(e => e.name).join(', '));
  const ids = new Set(doc.elements.map(e => e.id));
  check(`${key}: unique ids`, ids.size === doc.elements.length);
}
process.exit(failures ? 1 : 0);
