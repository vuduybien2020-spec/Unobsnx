const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const app=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
const css=fs.readFileSync(path.join(root,'public/style.css'),'utf8');
test('point effects subscribe to authoritative server balance events',()=>{
 assert.match(app,/socket\.on\('points:effect'/);
 assert.match(app,/pendingBalanceFx\.push\(\{\.\.\.data,queuedAt:Date\.now\(\)\}\)/);
 assert.match(app,/flushBalanceFx\(\)/);
});
test('gain and loss use separate bundled visual assets',()=>{
 assert.match(app,/points-plus\.svg/);
 assert.match(app,/points-minus\.svg/);
 assert.ok(fs.existsSync(path.join(root,'public/assets/games/points-plus.svg')));
 assert.ok(fs.existsSync(path.join(root,'public/assets/games/points-minus.svg')));
});
test('point feedback displays K amount and transaction reason',()=>{
 assert.match(app,/formatBalanceK\(Math\.abs\(Number\(data\.delta\)\)\)/);
 assert.match(app,/data\.reason/);
 assert.match(css,/balanceFloatV151/);
});
test('point feedback is enabled for UNO and the three added games',()=>{
 assert.match(app,/socket\.on\('points:effect',data=>\{/);
 assert.match(app,/pendingBalanceFx\.push\(\{\.\.\.data,queuedAt:Date\.now\(\)\}\)/);
 assert.match(app,/if\(room\?\.gameMode!==['\"]uno['\"]\)playGameSfx/);
 assert.doesNotMatch(app,/socket\.on\('points:effect',data=>\{if\(room\?\.gameMode==='uno'\)return/);
});
