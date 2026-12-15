const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('public/app.js', 'utf8');
const css = fs.readFileSync('public/style.css', 'utf8');
const art = 'public/assets/games/xidach-card-back.png';

test('Xì Dách hidden cards use the embedded Tết card-back artwork', () => {
  assert.ok(fs.existsSync(art), 'card-back artwork must ship with the public assets');
  assert.match(app, /xi-card-back[^`]*xidach-card-back\.png/);
  assert.match(app, /Lá bài nhà cái đang úp/);
  assert.match(css, /\.xi-card-back img/);
  assert.match(css, /xiCardBackDeal/);
});
