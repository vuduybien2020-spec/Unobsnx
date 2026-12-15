const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('public/app.js','utf8');
const css = fs.readFileSync('public/style.css','utf8');
test('V170 applies Xì Dách-only class rather than styling every alternate game as Xì Dách',()=>{
  assert.match(app,/toggle\('xilat-active',mode==='xilat'\)/);
});
test('V170 keeps avatar tap, challenge and poke interactions delegated for all game modes',()=>{
  assert.match(app,/\$\('seats'\)\.addEventListener\('click'/);
  assert.match(app,/closest\('\[data-avatar-target\]'\)/);
  assert.match(app,/openWheelFor\(seat,avatarBtn\.dataset\.avatarTarget\)/);
  assert.match(app,/closest\('\[data-challenge\]'\)/);
  assert.match(app,/closest\('\[data-poke\]'\)/);
});
test('V170 reduces the Caro board, Bầu Cua board and Xì Dách table on mobile',()=>{
  assert.match(css,/V170: shrink shared game center/);
  assert.match(css,/width:clamp\(188px,min\(54vw,25vh\),238px\)!important/);
  assert.match(css,/width:min\(82vw,340px\)!important/);
  assert.match(css,/width:min\(68vw,286px\)!important/);
});
test('V170 keeps avatar hit targets above the game panel',()=>{
  assert.match(css,/#game\.multi-mode #seats\{z-index:80!important;pointer-events:none!important\}/);
  assert.match(css,/#game\.multi-mode #seats \.avatar-tap\{pointer-events:auto!important/);
});
