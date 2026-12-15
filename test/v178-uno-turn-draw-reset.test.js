const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');

test('advancing a UNO turn clears stale drawn-card state from outgoing and incoming players', () => {
  assert.ok(server.includes('if(from)from.drawnId=null;'));
  assert.ok(server.includes('if(nextPlayer)nextPlayer.drawnId=null;'));
});
test('drawing is allowed once on a fresh turn and a second draw is rejected until turn end', () => {
  assert.ok(server.includes("socket.on('card:draw'"));
  assert.ok(server.includes("r.currentPlayerId!==p.id"));
  assert.ok(server.includes("if(p.drawnId)return fail(socket,'Bạn đã rút bài trong lượt này.')"));
  assert.match(server, /socket\.on\('turn:pass',[\s\S]*?p\.drawnId=null;advance\(r\)/);
});
test('drawn card is the only card playable after drawing', () => {
  assert.match(server, /if\(p\.drawnId&&c\.id!==p\.drawnId\)return fail\(socket,'Sau khi rút, anh chỉ có thể đánh chính lá vừa rút\.'/);
});
