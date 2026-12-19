const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const app=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
const server=fs.readFileSync(path.join(root,'server.js'),'utf8');
const css=fs.readFileSync(path.join(root,'public/style.css'),'utf8');
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
test('V173 quick chat sends on tap and paints the sender bubble',()=>{
 assert.match(app,/const quickChatClick=e=>/);
 assert.match(app,/socket\.emit\('chat:send',\{message\}\);showChatBubble\(\{playerId:me,message\}\)/);
 assert.match(app,/document\.querySelector\('\.quick-chat\.sample-quick-chat'\)\?\.addEventListener\('click',quickChatClick,true\)/);
 assert.match(app,/seatNode\?\.querySelector\('\.bubble'\)/);
});
test('V173 Caro and Bau Cua boards are enlarged for mobile',()=>{
 assert.match(css,/caro-board-fixed\{width:clamp\(228px,min\(72vw,34vh\),286px\)!important/);
 assert.match(css,/bau-board\{width:min\(76vw,300px\)!important/);
 assert.match(css,/bau-animal-art\{width:clamp\(40px,10vw,58px\)!important/);
});
test('V173 emoji flight anchors both players to their seat avatars',()=>{
 assert.match(app,/function reactionAnchor\(playerId\)\{return \[\.\.\.\$\('seats'\)\.children\]/);
 assert.match(app,/source\.getBoundingClientRect\(\),b=dest\.getBoundingClientRect\(\)/);
});
test('V173 hides Xì Dách bust status from public room state until reveal',()=>{
 assert.match(server,/status:\(x\.statuses\[pid\]==='bust'&&!\(x\.revealedIds\|\|\[\]\)\.includes\(pid\)\)\?'playing'/);
 assert.doesNotMatch(app,/QUẮC – QUÁ 21 ĐIỂM/);
});
test('V173 dealer can draw during reveal phase and point effects are prominent',()=>{
 assert.match(server,/socket\.on\('xilat:dealer-hit-reveal'/);
 assert.match(app,/xiDealerHitReveal/);
 assert.match(css,/\.balance-fx-spot\{position:fixed!important/);
 assert.match(app,/document\.body\.append\(fx\)/);
});
test('V173 cache busts deployed client assets',()=>{
 assert.match(html,/v188-fair-shuffle-sorted-hand/);
});
