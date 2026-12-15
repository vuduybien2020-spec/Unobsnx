const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'public/style.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');

test('UNO action controls remain present in the served game page', () => {
  for (const id of ['uno', 'catch', 'pass']) assert.match(html, new RegExp(`id="${id}"`));
});

test('UNO controls are explicitly restored in a compact row below the hand and above quick chat on mobile', () => {
  assert.match(css, /#game:not\(\.multi-mode\) \.my-area \.controls\s*\{[^}]*display:grid!important/s);
  assert.match(css, /#game:not\(\.multi-mode\) \.my-area \.controls #uno/);
  assert.match(css, /#game:not\(\.multi-mode\) \.my-area \.controls #catch/);
  assert.match(css, /#game:not\(\.multi-mode\) \.my-area \.controls #pass/);
  assert.match(css, /safe-area-inset-bottom/);
});

test('UNO action handlers and existing timing/turn validation are preserved', () => {
  assert.match(js, /\$\('uno'\)\.onclick=\(\)=>socket\.emit\('uno:call'\)/);
  assert.match(js, /\$\('pass'\)\.onclick=\(\)=>socket\.emit\('turn:pass'\)/);
  assert.match(js, /socket\.emit\('uno:catch'/);
  assert.match(js, /unoCatchableAt/);
});
