const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public/style.css'), 'utf8');

test('V182 adds egg, firecracker and teasing reactions to avatar wheel', () => {
  for (const emoji of ['🥚', '🧨', '😛']) assert.ok(app.includes(emoji));
});
test('V182 server accepts and broadcasts the three new targeted reactions', () => {
  for (const emoji of ['🥚','🧨','😛']) assert.ok(server.includes(emoji));
  assert.match(server, /reaction:show/);
});
test('V182 has distinct flight and arrival effects for new reactions', () => {
  for (const token of ['reaction-egg', 'reaction-firecracker', 'reaction-tease', 'eggCrackPop', 'firecrackerBurst', 'teaseWiggle', 'reaction-spark']) assert.ok(css.includes(token));
  assert.match(app, /reactionAnchor\(d\.fromId\)/);
  assert.match(app, /reactionAnchor\(d\.targetId\|\|d\.playerId\)/);
});
