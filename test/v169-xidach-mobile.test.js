const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const app=fs.readFileSync('public/app.js','utf8');
const server=fs.readFileSync('server.js','utf8');
const css=fs.readFileSync('public/style.css','utf8');
test('V169 mounts alternate game panel at game root so it is not hidden with UNO table',()=>{
 assert.match(app,/if\(active\)\{if\(panel\.parentElement!==game\)game\.append\(panel\);panel\.classList\.remove\('hidden'\)\}/);
});
test('V169 gives dealer individual reveal and reveal-all controls',()=>{
 assert.match(app,/id="xiRevealAll"/);
 assert.match(app,/data-xi-reveal="\$\{p\.id\}"/);
 assert.match(app,/socket\.emit\('xilat:reveal-all'\)/);
 assert.match(server,/socket\.on\('xilat:reveal-all'/);
});
test('V169 reveal-all is dealer-only and consumes the pending reveal queue once',()=>{
 const i=server.indexOf("socket.on('xilat:reveal-all'");
 const block=server.slice(i,server.indexOf("socket.on('xilat:next'",i));
 assert.match(block,/p\.id!==x\.dealerId/);
 assert.match(block,/x\.revealQueue=\[\]/);
 assert.match(block,/xiFinalize\(r\)/);
});
test('V169 mobile Xì Dách layout centers a single circular table without overflow',()=>{
 assert.match(css,/#game\.xilat-active #multiGamePanel\{[^}]*left:50%/);
 assert.match(css,/#game\.xilat-active #multiGamePanel \.xi-table\{[^}]*aspect-ratio:1\/1/);
 assert.match(css,/#game\.xilat-active\{[^}]*overflow-x:hidden/);
});
