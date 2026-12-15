const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public/style.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');

test('UNO, catch UNO and pass controls are present in served HTML', () => {
  for (const id of ['uno', 'catch', 'pass', 'draw']) assert.match(html, new RegExp(`id="${id}"`));
});
test('V178 places compact UNO actions after the hand and before the fixed quick-chat bar', () => {
  assert.match(css, /V178: put UNO actions AFTER the player's hand and directly ABOVE quick chat/);
  assert.match(css, /\.my-area \.my-title\s*\{order:1!important/);
  assert.match(css, /\.my-area \.hand-wrap\s*\{\s*order:3!important/s);
  assert.match(css, /\.my-area \.controls\s*\{[^}]*order:4!important/s);
  assert.match(css, /min-height:33px!important;height:33px!important/);
  assert.match(css, /\.my-area \.quick-chat\{position:fixed!important;z-index:160!important\}/);
});
test('UNO actions keep their existing server event handlers and UNO grace-period fields', () => {
  assert.match(js, /\$\('uno'\)\.onclick=\(\)=>socket\.emit\('uno:call'\)/);
  assert.match(js, /\$\('pass'\)\.onclick=\(\)=>socket\.emit\('turn:pass'\)/);
  assert.match(js, /socket\.emit\('uno:catch'/);
  assert.match(js, /unoCatchableAt/);
});
