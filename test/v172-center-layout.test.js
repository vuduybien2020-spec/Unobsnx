const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const css=fs.readFileSync(path.join(root,'public/style.css'),'utf8');
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
const app=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
test('V172 hides legacy UNO table behind alternate game layouts and centers game panel',()=>{
 assert.match(css,/#game\.multi-mode \.table-area\{display:none!important\}/);
 assert.match(css,/#game\.multi-mode #multiGamePanel\{[\s\S]*?left:50%!important[\s\S]*?top:48%!important[\s\S]*?translate\(-50%,-50%\)/);
});
test('V172 reserves a narrow center lane so six player seats remain visible',()=>{
 assert.match(css,/#game\.multi-mode #seats \.seat-empty\{z-index:82!important;pointer-events:auto!important\}/);
 assert.match(css,/max-width:calc\(100vw - 150px\)!important/);
 assert.match(css,/max-width:calc\(100vw - 132px\)!important/);
});
test('V172 keeps compact Caro, Bầu Cua and Xì Dách center content',()=>{
 assert.match(css,/\.caro-board-fixed\{[\s\S]*?width:clamp\(178px,min\(51vw,24vh\),218px\)/);
 assert.match(css,/\.bau-board\{[\s\S]*?width:min\(60vw,258px\)/);
 assert.match(css,/\.xi-table\{[\s\S]*?width:min\(62vw,250px\)/);
});
test('V172 keeps quick chat pinned above Android safe area and cache-busts deployed assets',()=>{
 assert.match(css,/#game \.quick-chat\.sample-quick-chat\{bottom:calc\(env\(safe-area-inset-bottom,0px\) \+ 8px\)!important/);
 assert.match(html,/style\.css\?v=v188-fair-shuffle-sorted-hand/);
 assert.match(html,/app\.js\?v=v188-fair-shuffle-sorted-hand/);
});
test('V172 preserves avatar tap and challenge actions in the client',()=>{
 assert.match(app,/data-avatar-target/);
 assert.match(app,/data-challenge/);
 assert.match(app,/data-poke/);
});
