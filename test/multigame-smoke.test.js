const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const server = fs.readFileSync('server.js','utf8');
const app = fs.readFileSync('public/app.js','utf8');
function extract(name, nextName) {
  const start = server.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `${name} exists`);
  const end = server.indexOf(`function ${nextName}(`, start + 1);
  assert.notEqual(end, -1, `${nextName} follows ${name}`);
  return server.slice(start, end);
}
const helpers = [
  extract('xiDeck','xiScore'),
  extract('xiScore','xiHandType'),
  extract('xiHandType','xiCompare'),
  extract('xiCompare','xiAutoStand'),
  extract('xiAutoStand','xiCardText')
].join('\n');
const context = { crypto, id: () => crypto.randomUUID() };
vm.createContext(context);
vm.runInContext(`${helpers}\nglobalThis.api={xiDeck,xiScore,xiHandType,xiCompare,xiAutoStand};`, context);
const {xiDeck,xiScore,xiHandType,xiCompare,xiAutoStand}=context.api;
const card=(rank,suit='♠')=>({rank,suit});
test('deck has 52 unique cards',()=>{const d=xiDeck();assert.equal(d.length,52);assert.equal(new Set(d.map(c=>c.rank+c.suit)).size,52)});
test('adaptive ace chooses highest total not over 21',()=>{assert.equal(xiScore([card('A'),card('K')]),21);assert.equal(xiScore([card('A'),card('A'),card('9')]),21);assert.equal(xiScore([card('A'),card('K'),card('9')]),20)});
test('special hands are ranked Xì Bàng > Xì Dách > Ngũ Linh',()=>{assert.equal(xiHandType([card('A','♠'),card('A','♥')]).name,'Xì Bàng');assert.equal(xiHandType([card('A'),card('K')]).name,'Xì Dách');assert.equal(xiHandType([card('2'),card('3'),card('4'),card('5'),card('6')]).name,'Ngũ Linh');assert.ok(xiCompare([card('A','♠'),card('A','♥')],[card('A'),card('K')])>0)});
test('equal ordinary totals are ties',()=>{assert.equal(xiCompare([card('10'),card('7')],[card('9'),card('8')]),0)});
test('five-card hand auto-stands and app has Bầu Cua interaction UI',()=>{assert.equal(xiAutoStand([card('2'),card('3'),card('4'),card('5'),card('6')]),true);assert.match(app,/bau-animals/);assert.match(app,/baucua:roll/);assert.match(app,/baucua:pick/)});
test('Caro multiplayer server events and compact launcher are present',()=>{
 assert.match(server,/caro:setup/);assert.match(server,/caro:move/);assert.match(server,/caro:rematch/);
 assert.match(server,/!\['uno','xilat','baucua','caro'\]\.includes\(game\)/);
 assert.match(app,/caro-board-fixed/);assert.match(app,/caro:move/);assert.match(app,/gameLauncher/);
});

test('Bầu Cua payout scales with matching dice',()=>{
 const match=server.match(/function baucuaNet\(bet,matches\)\{[^}]+\}/);
 assert.ok(match,'baucuaNet helper exists');
 const fn=vm.runInNewContext(`(${match[0].replace('function baucuaNet','function')})`);
 assert.equal(fn(10000,0),-10000);
 assert.equal(fn(10000,1),10000);
 assert.equal(fn(10000,2),20000);
 assert.equal(fn(10000,3),30000);
});
test('Xì Dách naming is consistent in the game launcher',()=>{
 assert.match(app,/XÌ DÁCH/);
 assert.doesNotMatch(app,/XÌ LÁT/);
});


test('V150 hides persistent game tabs and opens game choices from the launcher',()=>{
 assert.match(app,/function ensureGamePicker\(\)/);
 assert.match(app,/data-pick-game/);
 assert.match(app,/ensureGameLauncher\(\)\.classList\.remove\('hidden'\)/);
 const css=fs.readFileSync('public/style.css','utf8');
 assert.match(css,/#gameModeTabs\{display:none!important\}/);
 assert.match(css,/\.game-picker\.hidden\{display:none!important\}/);
});

test('V150 leaderboard and seats share balance fallback and K formatting',()=>{
 assert.match(app,/function formatBalanceK\(value\)/);
 assert.match(app,/function playerBalance\(player\).*?return Number\.isFinite\(n\)\?n:1000000/s);
 assert.match(app,/playerBalance\(y\)-playerBalance\(x\)/);
 assert.match(app,/formatBalanceK\(playerBalance\(p\)\)/);
 assert.doesNotMatch(app,/seat-balance`\)\.textContent/);
});
