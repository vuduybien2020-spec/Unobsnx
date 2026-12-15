const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const app = fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '../public/style.css'), 'utf8');

test('Bau Cua uses one large tappable covered bowl instead of dice button and small bowl', () => {
  assert.match(app, /class="bau-cover"/);
  assert.match(app, /bau-cover\.svg/);
  assert.doesNotMatch(app, /class="bau-roll-icon"/);
  assert.doesNotMatch(app, /class="bau-cup"/);
});

test('covered bowl triggers server roll and animates before reveal', () => {
  assert.match(app, /bau-cover.*classList\.add\('rolling','lifting'\)/);
  assert.match(app, /socket\.emit\('baucua:roll'\)/);
  assert.match(css, /@keyframes bauCoverLift/);
  assert.match(css, /@keyframes bauRevealDice/);
});
