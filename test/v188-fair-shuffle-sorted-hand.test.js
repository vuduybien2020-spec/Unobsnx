const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const app=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
const server=fs.readFileSync(path.join(root,'server.js'),'utf8');
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
test('V188 automatically sorts the local hand by yellow, red, green, blue, then wild',()=>{
 assert.match(app,/const colorOrder=\{yellow:0,red:1,green:2,blue:3,wild:4\}/);
 assert.match(app,/const displayHand=\[\.\.\.hand\]\.sort\(/);
 assert.match(app,/displayHand\.forEach\(/);
});
test('V188 uses cryptographically unbiased Fisher-Yates shuffle for UNO deck',()=>{
 assert.match(server,/function shuffle\(a\)\{[\s\S]*?crypto\.randomInt\(0,i\+1\)/);
 assert.doesNotMatch(server,/Math\.random\(\)\*\(i\+1\)/);
});
test('V188 commits shuffled deck before dealing and reveals it after round for verification',()=>{
 assert.match(server,/fairnessDeck=r\.deck\.map\(c=>\(\{\.\.\.c\}\)\)/);
 assert.match(server,/fairnessCommit=crypto\.createHash\('sha256'\)/);
 assert.match(server,/fairness:commit/);
 assert.match(server,/fairness:reveal/);
 assert.match(app,/crypto\.subtle\.digest\('SHA-256'/);
});
test('V188 uses the agreed automatic UNO card chats',()=>{
 assert.match(server,/kind==='draw2'\?'1 phiếu bé ngoan 🌟'/);
 assert.match(server,/kind==='draw4'\?'Lì xì nè 🧧'/);
 assert.match(server,/kind==='skip'\?'Nín 🤣'/);
});
test('V188 cache busts the updated client bundle',()=>{
 assert.match(html,/v188-fair-shuffle-sorted-hand/);
});
