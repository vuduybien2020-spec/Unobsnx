const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public/style.css'), 'utf8');

test('V171 moves quick-chat strip out of hidden my-area and mounts it on game root', () => {
  assert.match(app, /const quickChatBar=document\.querySelector\('\.quick-chat\.sample-quick-chat'\)/);
  assert.match(app, /quickChatBar\.parentElement!==\$\('game'\)/);
  assert.match(app, /\$\('game'\)\.append\(quickChatBar\)/);
});

test('V171 fixes quick-chat strip to bottom safe area for all game modes', () => {
  assert.match(css, /#game \.quick-chat\.sample-quick-chat\s*\{[^}]*position:fixed!important/s);
  assert.match(css, /bottom:calc\(env\(safe-area-inset-bottom,0px\) \+ 8px\)!important/);
  assert.match(css, /z-index:10010!important/);
});

test('V171 keeps Bầu Cua animal grid compact on narrow mobile screens', () => {
  assert.match(css, /#game\.multi-mode #multiGamePanel \.bau-board\s*\{[^}]*width:min\(68vw,270px\)!important/s);
  assert.match(css, /#game\.multi-mode #multiGamePanel \.bau-animals\s*\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)!important/s);
});

test('V170 avatar tap delegation remains enabled for all alternate games', () => {
  assert.match(app, /const avatarBtn=e\.target\.closest\('\[data-avatar-target\]'\)/);
  assert.match(app, /openWheelFor\(seat,avatarBtn\.dataset\.avatarTarget\)/);
  assert.match(css, /#game\.multi-mode #seats \.avatar-tap\{min-width:48px!important;min-height:48px!important\}/);
});
