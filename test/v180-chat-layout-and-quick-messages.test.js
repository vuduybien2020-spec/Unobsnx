const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync('public/app.js', 'utf8');
const css = fs.readFileSync('public/style.css', 'utf8');

test('V180 supplies at least ten contextual quick messages for all four games', () => {
  const start = app.indexOf('function renderGameQuickChat()');
  const end = app.indexOf('function renderRoom()', start);
  assert.ok(start >= 0 && end > start);
  const block = app.slice(start, end);
  for (const key of ['uno', 'xilat', 'baucua', 'caro']) {
    const match = block.match(new RegExp(key + ':\\[(.*?)\\]', 's'));
    assert.ok(match, `missing ${key} quick-chat set`);
    assert.ok((match[1].match(/'/g) || []).length >= 20, `${key} should have at least 10 phrases`);
  }
});

test('V180 escapes quick-chat button attributes and preserves delegated send', () => {
  assert.match(app, /message\.replace\(\/&\/g,'&amp;'\)\.replace\(\/\"\/g,'&quot;'\)/);
  assert.match(app, /socket\.emit\('chat:send',\{message\}\)/);
  assert.match(app, /document\.addEventListener\('click',quickChatClick,true\)/);
});

test('V180 closes chat composer after successful send and on Escape', () => {
  assert.match(app, /function closeFullChat\(\)\{chatPanel\.classList\.add\('hidden'\)/);
  assert.match(app, /socket\.emit\('chat:send',\{message\}\);\$\('chatInput'\)\.value='';closeFullChat\(\)/);
  assert.match(app, /e\.key==='Escape'/);
});

test('V180 docks chat button above the quick-chat strip and reserves panel space', () => {
  assert.match(css, /bottom:calc\(env\(safe-area-inset-bottom,0px\) \+ 92px\)!important/);
  assert.match(css, /#game \.quick-chat\.sample-quick-chat\{[\s\S]*?padding-right:64px!important/);
  assert.match(css, /#chatPanel\.chat-panel\{[\s\S]*?bottom:calc\(env\(safe-area-inset-bottom,0px\) \+ 82px\)!important/);
});
