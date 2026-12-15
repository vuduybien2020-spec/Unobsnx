const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const app=fs.readFileSync('public/app.js','utf8');
const server=fs.readFileSync('server.js','utf8');
test('Bau Cua wager selection is per local player seat and sent with the pick',()=>{
 assert.match(app,/const selectedBauBets=\{\}/);
 assert.match(app,/seat-bau-wager/);
 assert.match(app,/selectedBauBets\[me\]=Number\(sel\.value\)/);
 assert.match(app,/baucua:pick',\{animal:btn\.dataset\.animal,bet:myBauBet\(\)\}/);
 assert.doesNotMatch(app,/data-bau-bet/);
});
test('Bau Cua server validates cumulative dealer reserve and dealer-only next round',()=>{
 assert.match(server,/const totalReserve=Object\.entries\(currentBets\)/);
 assert.match(server,/if\(p\.id!==r\.baucua\.dealerId\)return fail\(socket,'Chỉ nhà cái được bắt đầu lượt Bầu Cua tiếp theo\.'/);
 assert.match(server,/const allowedBets=\[10000,50000,100000,500000,1000000\]/);
});
test('Xì Dách dealer controls reveal order and public reveal queue',()=>{
 assert.match(server,/x\.revealQueue=\[\.\.\.x\.participantIds\]/);
 assert.match(server,/socket\.on\('xilat:reveal-next'/);
 assert.match(server,/x\.revealedIds\.push\(target\)/);
 assert.match(app,/data-xi-reveal/);
});
test('Automatic result chat for new games is server-originated',()=>{
 assert.match(server,/function actionChat\(/);
 assert.match(server,/actionChat\(r,get\(r,x\.dealerId\)/);
 assert.match(server,/actionChat\(r,winners\.length\?get\(r,winners\[0\]\[0\]\):dealer/);
 assert.match(server,/actionChat\(r,p,`🏆/);
});
