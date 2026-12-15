const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const server=fs.readFileSync(path.join(root,'server.js'),'utf8');
const app=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
const css=fs.readFileSync(path.join(root,'public/style.css'),'utf8');
test('Bầu Cua server validates all five wager tiers and uses selected bet for reserve and settlement',()=>{
  for(const v of ['10000','50000','100000','500000','1000000'])assert.ok(server.includes(v));
  assert.match(server,/allowedBets\.includes\(bet\)/);
  assert.match(server,/r\.baucua\.bets\[p\.id\]=bet/);
  assert.match(server,/Number\(r\.baucua\.bets\?\.\[x\.id\]\|\|10000\)\*3/);
});
test('Bầu Cua UI sends selected wager and shows selected stake',()=>{
  assert.match(app,/seat-bau-wager/);
  assert.match(app,/selectedBauBets\[me\]=Number\(sel\.value\)/);
  assert.match(app,/bet:myBauBet\(\)/);
});
test('Bundled local sound effects exist and game animations are scoped away from UNO',()=>{
  for(const f of ['sfx-tap.wav','sfx-dice.wav','sfx-win.wav','sfx-loss.wav'])assert.ok(fs.statSync(path.join(root,'public/assets/games',f)).size>100);
  assert.match(app,/function playGameSfx/);
  assert.match(css,/seat-bau-wager/);
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});
