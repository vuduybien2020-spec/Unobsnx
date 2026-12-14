const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const app = fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8');
const css = fs.readFileSync(path.join(__dirname,'../public/style.css'),'utf8');
test('V152 vote overlay is attached to game root, not hidden multigame panel',()=>{
  assert.match(app,/game\.append\(voteOverlay\)/);
  assert.match(app,/voteOverlay\.innerHTML=voteHtml/);
  assert.match(app,/voteOverlay\.querySelector\('#xiVoteYes'\)/);
  assert.match(app,/voteOverlay\.querySelector\('#xiVoteNo'\)/);
  assert.match(css,/#modeVoteOverlay\.mode-vote-overlay/);
});
