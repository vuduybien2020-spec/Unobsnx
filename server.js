const express=require('express'),http=require('http'),{Server}=require('socket.io'),QRCode=require('qrcode'),crypto=require('crypto'),path=require('path');
const {Pool}=require('pg');const app=express();app.use(express.json());app.use(express.static(path.join(__dirname,'public')));const server=http.createServer(app),io=new Server(server);const PORT=process.env.PORT||8080,MAX=6,COLORS=['red','yellow','green','blue'],rooms=new Map(),id=()=>crypto.randomUUID();
const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL.includes('localhost')?false:{rejectUnauthorized:false}}):null;
async function init(){if(pool)await pool.query(`CREATE TABLE IF NOT EXISTS player_stats(player_key TEXT PRIMARY KEY,display_name TEXT NOT NULL,wins INTEGER NOT NULL DEFAULT 0,updated_at TIMESTAMPTZ DEFAULT NOW())`)}
async function wins(k){if(!pool)return 0;const q=await pool.query('SELECT wins FROM player_stats WHERE player_key=$1',[k]);return q.rows[0]?.wins||0}
async function addWin(p){if(pool)await pool.query(`INSERT INTO player_stats(player_key,display_name,wins) VALUES($1,$2,1) ON CONFLICT(player_key) DO UPDATE SET display_name=EXCLUDED.display_name,wins=player_stats.wins+1,updated_at=NOW()`,[p.statsKey,p.name])}
async function board(){if(!pool)return [];const q=await pool.query('SELECT display_name AS name,wins FROM player_stats ORDER BY wins DESC,updated_at LIMIT 20');return q.rows}
function cleanName(value){return String(value??'').normalize('NFC').replace(/[\u0000-\u001F\u007F]/g,'').replace(/\s+/gu,' ').trim().slice(0,22)}function validName(value){return /^[\p{L}\p{N} _.-]{2,22}$/u.test(value)}const AVATARS=['ty','suu','dan','mao','thin','ti','ngo','mui','than','dau','tuat','hoi'];
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makeDeck(){let d=[];for(const color of COLORS){d.push({id:id(),color,value:'0'});for(let n=1;n<=9;n++)for(let k=0;k<2;k++)d.push({id:id(),color,value:String(n)});for(const value of ['skip','reverse','draw2'])for(let k=0;k<2;k++)d.push({id:id(),color,value})}for(let k=0;k<4;k++)d.push({id:id(),color:'wild',value:'wild'},{id:id(),color:'wild',value:'draw4'});return shuffle(d)}
const get=(r,pid)=>r.players.find(p=>p.id===pid),orderedPlayers=r=>[...r.players].sort((a,b)=>(Number.isInteger(a.turnOrder)?a.turnOrder:(Number.isInteger(a.seatIndex)?a.seatIndex:0))-(Number.isInteger(b.turnOrder)?b.turnOrder:(Number.isInteger(b.seatIndex)?b.seatIndex:0))),playersBySeat=r=>[...r.players].sort((a,b)=>(Number.isInteger(a.seatIndex)?a.seatIndex:0)-(Number.isInteger(b.seatIndex)?b.seatIndex:0)),idx=r=>orderedPlayers(r).findIndex(p=>p.id===r.currentPlayerId),next=(r,i,s=1)=>(i+r.direction*s+r.players.length*2)%r.players.length;
function draw(r,p,n=1){for(let k=0;k<n;k++){if(!r.deck.length){if(r.discard.length<=1)break;const top=r.discard.pop();r.deck=shuffle(r.discard.splice(0));r.discard=[top]}const c=r.deck.pop();if(c)p.hand.push(c)}}
function announceTurnHandoff(r,fromId,toId){if(!fromId||!toId||fromId===toId)return;const from=get(r,fromId),to=get(r,toId);if(!from||!to)return;if(r.turnHandoff)io.to(r.code).emit('turn:handoff-clear',{fromId:r.turnHandoff.fromId,toId:r.turnHandoff.toId});r.turnHandoff={fromId,toId,turnNumber:r.turnNumber};io.to(r.code).emit('turn:handoff',{fromId,toId,toName:to.name,message:`Tới lượt: ${to.name}`});io.to(r.code).emit('player:poked',{fromId:from.id,fromName:from.name,targetId:to.id,emoji:'👉',automatic:true})}
function clearTurnHandoffOnPlay(r,playerId){if(r.turnHandoff?.toId===playerId){io.to(r.code).emit('turn:handoff-clear',{fromId:r.turnHandoff.fromId,toId:playerId});r.turnHandoff=null}}
function advance(r,s=1,announce=true){const i=idx(r);if(i>=0&&r.players.length){const fromId=r.currentPlayerId;r.currentPlayerId=orderedPlayers(r)[next(r,i,s)].id;r.turnNumber++;armTurnTimer(r);if(announce)announceTurnHandoff(r,fromId,r.currentPlayerId)}}
function state(r){return {code:r.code,status:r.status,series:r.series?{totalRounds:r.series.totalRounds,currentRound:r.series.currentRound,results:r.series.results,status:r.series.status}:null,players:r.players.map(p=>({id:p.id,name:p.name,avatar:p.avatar,avatarKey:p.avatarKey,gender:p.gender,host:p.host,connected:p.connected,count:p.hand.length,hasDrawn:!!p.drawnId,saidUno:p.saidUno,unoCatchableAt:Number(p.unoCatchableAt||0),unoCatchableUntil:Number(p.unoCatchableUntil||0),wins:p.wins,voiceEnabled:!!p.voiceEnabled,seatIndex:Number.isInteger(p.seatIndex)?p.seatIndex:0,seatNo:(((Number.isInteger(p.seatIndex)?p.seatIndex:0)-Number(r.seatOneIndex||0)+6)%6)+1})),currentPlayerId:r.currentPlayerId,direction:r.direction,top:r.discard.at(-1)||null,activeColor:r.activeColor,pendingDraw:r.pendingDraw?{type:r.pendingDraw.type,amount:r.pendingDraw.amount,targetId:r.pendingDraw.targetId,offenderName:get(r,r.pendingDraw.offenderId)?.name}:null,deckCount:r.deck.length,winner:r.winner,notice:r.notice,turnNumber:r.turnNumber,turnDeadline:r.turnDeadline||null}}
const broadcast=r=>io.to(r.code).emit('room:state',state(r));const sendHand=p=>{if(p?.socketId)io.to(p.socketId).emit('hand:state',p.hand)};const fail=(s,m)=>s.emit('game:error',m);function actionChat(r,p,message){if(!r||!p||!message)return;const item={id:id(),playerId:p.id,name:p.name,message,at:Date.now()};r.chat.push(item);if(r.chat.length>100)r.chat.shift();io.to(r.code).emit('chat:message',item);io.to(r.code).emit('chat:bubble',{playerId:p.id,message,at:item.at})}
async function finishRound(r,winner){clearTimeout(r.turnTimer);r.turnTimer=null;r.turnDeadline=null;r.status='finished';r.winner=winner.id;r.pendingDraw=null;r.notice=`🏆 ${winner.name} chiến thắng!`;winner.wins=(winner.wins||0)+1;try{await addWin(winner)}catch(e){console.error(e)}
 if(r.series&&r.series.status==='playing'){r.seriesWins[winner.id]=(r.seriesWins[winner.id]||0)+1;r.series.results.push({round:r.series.currentRound,winnerId:winner.id,winnerName:winner.name});if(r.series.currentRound<r.series.totalRounds){r.series.currentRound++;r.notice=`${winner.name} thắng ván ${r.series.currentRound-1}/${r.series.totalRounds}. Chờ chủ phòng chia ván tiếp theo.`;}
 else{const max=Math.max(...r.players.map(p=>r.seriesWins[p.id]||0));const tied=r.players.filter(p=>(r.seriesWins[p.id]||0)===max);if(tied.length===1){r.series.status='complete';r.series.championId=tied[0].id;r.notice=`🏆 ${tied[0].name} vô địch loạt ${r.series.totalRounds} ván!`;io.to(r.code).emit('series:complete',{championId:tied[0].id,championName:tied[0].name,results:r.series.results,standings:seriesStandings(r)});}else{r.series.status='tiebreak';r.series.tieQueue=tied.map(p=>p.id);r.series.championId=null;r.series.activePair=r.series.tieQueue.splice(0,2);r.series.choices={};io.to(r.code).emit('series:tiebreak-start',{players:r.series.activePair.map(pid=>({id:pid,name:get(r,pid).name})),standings:seriesStandings(r)});}}
 }
 r.players.forEach(sendHand);broadcast(r);io.to(r.code).emit('game:finished',{winner:winner.name,winnerId:winner.id,leaderboard:await board(),series:r.series?{currentRound:r.series.currentRound,totalRounds:r.series.totalRounds,status:r.series.status}:null})}
function seriesStandings(r){return [...r.players].map(p=>({id:p.id,name:p.name,wins:r.seriesWins?.[p.id]||0})).sort((a,b)=>b.wins-a.wins||a.name.localeCompare(b.name,'vi'))}
function resolveRps(r){const a=r.series.activePair,ca=r.series.choices[a[0]],cb=r.series.choices[a[1]];if(!ca||!cb)return;const beats={rock:'scissors',paper:'rock',scissors:'paper'};if(ca===cb){r.series.choices={};io.to(r.code).emit('series:tiebreak-result',{tie:true,players:a.map(pid=>get(r,pid).name)});return}const winner=beats[ca]===cb?a[0]:a[1];const loser=winner===a[0]?a[1]:a[0];r.series.championId=winner;if(r.series.tieQueue.length){r.series.activePair=[winner,r.series.tieQueue.shift()];r.series.choices={};io.to(r.code).emit('series:tiebreak-next',{players:r.series.activePair.map(pid=>({id:pid,name:get(r,pid).name}))});}else{r.series.status='complete';r.series.activePair=null;r.series.choices={};r.notice=`🏆 ${get(r,winner).name} thắng oẳn tù tì và vô địch!`;io.to(r.code).emit('series:complete',{championId:winner,championName:get(r,winner).name,results:r.series.results,standings:seriesStandings(r),rps:true});}broadcast(r)}

function armTurnTimer(r){
 clearTimeout(r.turnTimer);
 r.turnTimer=null;
 if(r.status!=='playing'||!r.currentPlayerId){r.turnDeadline=null;return}
 const expectedPlayer=r.currentPlayerId,expectedTurn=r.turnNumber;
 r.turnDeadline=Date.now()+40000;
 r.turnTimer=setTimeout(async()=>{
  if(r.status!=='playing'||r.currentPlayerId!==expectedPlayer||r.turnNumber!==expectedTurn)return;
  const p=get(r,expectedPlayer);
  if(!p)return;
  if(r.pendingDraw&&r.pendingDraw.targetId===p.id){
   const penalty=r.pendingDraw;
   draw(r,p,penalty.amount);
   sendHand(p);
   r.pendingDraw=null;
   if(penalty.winnerId){
    const winner=get(r,penalty.winnerId);
    if(winner){await finishRound(r,winner);return}
   }
   advance(r,1);
   r.notice=`Hết 40 giây! ${p.name} tự động rút ${penalty.amount} lá và mất lượt.`;
  }else{
   p.drawnId=null;
   advance(r,1);
   r.notice=`Hết 40 giây! ${p.name} đã bị tự động bỏ lượt.`;
  }
  r.players.forEach(sendHand);
  broadcast(r);
 },40000);
}

function start(r,force=false){if(!force&&!['lobby','finished'].includes(r.status))throw Error('Ván đang diễn ra.');if(r.players.length<2)throw Error('Cần ít nhất 2 người để bắt đầu.');
 // Thứ tự đánh bắt đầu từ người ngồi ngay sau chủ phòng theo chiều kim đồng hồ; chủ phòng đánh cuối vòng đầu.
 const seats=playersBySeat(r),clockwiseOrder=[...seats].sort((a,b)=>{const an=((a.seatIndex-r.seatOneIndex+6)%6)+1,bn=((b.seatIndex-r.seatOneIndex+6)%6)+1;return (an===1?7:an)-(bn===1?7:bn)});
 clockwiseOrder.forEach((p,i)=>{p.turnOrder=i});
 // Hủy mọi lời mời đổi ghế còn chờ khi ván bắt đầu.
 if(r.seatRequests){for(const [requestId,request] of r.seatRequests){clearTimeout(request.timer);const from=get(r,request.fromId),to=get(r,request.toId);if(from?.socketId)io.to(from.socketId).emit('seat:swap-result',{status:'expired',message:'Ván đã bắt đầu, không thể đổi chỗ.'});if(to?.socketId)io.to(to.socketId).emit('seat:swap-expired',{requestId})}r.seatRequests.clear()}r.deck=makeDeck();r.discard=[];r.direction=1;r.winner=null;r.pendingDraw=null;r.status='playing';r.turnNumber=1;for(const p of r.players){p.hand=[];p.saidUno=false;p.unoCatchableAt=0;p.unoCatchableUntil=0;p.drawnId=null}for(let i=0;i<7;i++)for(const p of r.players)draw(r,p);let first=r.deck.pop();while(first?.color==='wild'){r.deck.unshift(first);first=r.deck.pop()}r.discard.push(first);r.activeColor=first.color;r.currentPlayerId=orderedPlayers(r)[0].id;r.notice='Ván mới bắt đầu! Chúc mọi người năm mới may mắn!';if(first.value==='skip')advance(r,1,false);else if(first.value==='reverse'){r.direction=-1;advance(r,1,false)}else if(first.value==='draw2'){const target=orderedPlayers(r)[next(r,0)];draw(r,target,2);sendHand(target);r.currentPlayerId=orderedPlayers(r)[0].id;advance(r,2,false)}armTurnTimer(r)}
function defaultSeatSlots(count){return ({1:[0],2:[0,3],3:[0,2,3],4:[0,2,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,5]})[Math.min(6,Math.max(1,count))]||[0,1,2,3,4,5]}
function freeSeatIndex(r,countAfter=r.players.length+1){const used=new Set(r.players.map(p=>Number.isInteger(p.seatIndex)?p.seatIndex:-1));const preferred=defaultSeatSlots(countAfter).find(x=>!used.has(x));if(preferred!==undefined)return preferred;for(let i=0;i<MAX;i++)if(!used.has(i))return i;return -1}
function createRoom(name,statsKey,avatarKey='ty',gender='male'){let code;do{code=crypto.randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code));const hostId=id(),seatOneIndex=crypto.randomInt(0,6),host={id:hostId,statsKey:statsKey||hostId,name,avatar:'👑',avatarKey:AVATARS.includes(avatarKey)?avatarKey:'ty',gender:gender==='female'?'female':'male',host:true,seatIndex:seatOneIndex,turnOrder:0,hand:[],connected:false,voiceEnabled:false,saidUno:false,unoCatchableAt:0,unoCatchableUntil:0,socketId:null,drawnId:null,wins:0};const r={code,hostId,seatOneIndex,players:[host],status:'lobby',series:null,seriesWins:{},deck:[],discard:[],direction:1,currentPlayerId:null,activeColor:null,winner:null,notice:'Mời bạn bè tham gia bàn UNO!',turnNumber:0,chat:[]};rooms.set(code,r);return r}
app.get('/api/health',(_q,s)=>s.json({ok:true,rooms:rooms.size,database:!!pool}));app.get('/api/leaderboard',async(_q,s)=>{try{s.json(await board())}catch(e){s.status(500).json({error:'Không tải được bảng xếp hạng'})}});
app.post('/api/room/create',async(q,s)=>{try{const hostName=cleanName(q.body?.name||'Chủ phòng');if(!validName(hostName))return s.status(400).json({error:'Tên chủ phòng cần 2–22 ký tự, gồm chữ, số, dấu cách, _ . hoặc -.'});if(!AVATARS.includes(String(q.body?.avatarKey||'ty')))return s.status(400).json({error:'Hãy chọn một con giáp hợp lệ.'});const r=createRoom(hostName,String(q.body?.playerKey||'').slice(0,100),String(q.body?.avatarKey||'ty'),String(q.body?.gender||'male'));r.players[0].wins=await wins(r.players[0].statsKey);s.json({code:r.code,hostId:r.hostId})}catch(e){console.error(e);s.status(500).json({error:'Không tạo được phòng'})}});
app.get('/api/room/:code/qr',async(q,s)=>{const r=rooms.get(String(q.params.code).toUpperCase());if(!r)return s.status(404).json({error:'Không tìm thấy phòng'});const base=process.env.PUBLIC_BASE_URL||`${q.protocol}://${q.get('host')}`,url=`${base}/?room=${r.code}`;try{s.json({url,qr:await QRCode.toDataURL(url,{width:420,margin:1})})}catch(e){s.status(500).json({error:'Không tạo được QR'})}});
io.on('connection',socket=>{
 socket.on('room:join',async d=>{try{const r=rooms.get(String(d.code||'').trim().toUpperCase());if(!r)return fail(socket,'Không tìm thấy phòng.');let p;if(d.hostId&&d.hostId===r.hostId){p=get(r,r.hostId);if(p&&AVATARS.includes(d.avatarKey)){p.avatarKey=d.avatarKey;p.gender=d.gender==='female'?'female':'male';}}else{const clean=cleanName(d.name||'');if(!validName(clean))return fail(socket,'Tên cần 2–22 ký tự, không để trống hoặc chứa ký tự đặc biệt.');if(!AVATARS.includes(d.avatarKey))return fail(socket,'Hãy chọn một con giáp hợp lệ.');const duplicate=r.players.find(x=>!x.host&&x.name.toLocaleLowerCase('vi')===clean.toLocaleLowerCase('vi')&&x.statsKey!==String(d.playerKey||''));if(duplicate)return fail(socket,'Tên này đã có người trong phòng, anh/chị chọn tên khác nhé.');const key=String(d.playerKey||id()).slice(0,100);p=r.players.find(x=>!x.host&&x.statsKey===key);if(!p){if(!['lobby','playing'].includes(r.status))return fail(socket,'Ván đã kết thúc, hãy chờ chủ phòng chia ván mới.');if(r.players.length>=MAX)return fail(socket,'Phòng đã đủ 6 người.');p={id:id(),statsKey:key,name:clean,avatar:'🌸',avatarKey:d.avatarKey,gender:d.gender==='female'?'female':'male',host:false,seatIndex:freeSeatIndex(r,r.players.length+1),turnOrder:Math.max(-1,...r.players.map(x=>Number.isInteger(x.turnOrder)?x.turnOrder:-1))+1,hand:[],connected:false,voiceEnabled:false,saidUno:false,unoCatchableAt:0,unoCatchableUntil:0,socketId:null,drawnId:null,wins:await wins(key)};r.players.push(p);if(r.status==='playing')draw(r,p,7)}else if(r.status==='lobby'){p.name=clean;p.avatarKey=d.avatarKey;p.gender=d.gender==='female'?'female':'male'}}if(!p)return fail(socket,'Không xác định được người chơi.');if(!Number.isInteger(p.seatIndex))p.seatIndex=freeSeatIndex(r);if(!Number.isInteger(p.turnOrder))p.turnOrder=Math.max(-1,...r.players.filter(x=>x.id!==p.id&&Number.isInteger(x.turnOrder)).map(x=>x.turnOrder))+1;p.connected=true;p.socketId=socket.id;socket.data.roomCode=r.code;socket.data.playerId=p.id;socket.join(r.code);socket.emit('room:joined',{code:r.code,playerId:p.id,host:p.host,playerKey:p.statsKey});if(r.status==='playing')sendHand(p);broadcast(r)}catch(e){console.error(e);fail(socket,'Không thể vào phòng.')}});

 socket.on('seat:choose',d=>{
  const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId),seat=Number(d?.seatIndex);
  if(!r||!p||!Number.isInteger(seat)||seat<0||seat>=MAX)return;
  if(r.status!=='lobby')return fail(socket,'Ván đang diễn ra; đã khóa chức năng đổi chỗ cho đến khi kết thúc ván.');
  if(p.host)return fail(socket,'Chủ phòng cố định ở vị trí số 1.');
  if(seat===p.seatIndex)return;
  const target=r.players.find(x=>x.id!==p.id&&x.seatIndex===seat);
  if(target?.host)return fail(socket,'Vị trí số 1 của chủ phòng không thể đổi.');
  if(!target){p.seatIndex=seat;broadcast(r);socket.emit('seat:chosen',{seatIndex:seat});return}
  if(!target.connected||!target.socketId)return fail(socket,'Người chơi ở vị trí này đang ngoại tuyến, chưa thể gửi lời mời đổi chỗ.');
  r.seatRequests=r.seatRequests||new Map();
  for(const [rid,req] of r.seatRequests){if(req.fromId===p.id||req.toId===p.id||req.fromId===target.id||req.toId===target.id){clearTimeout(req.timer);r.seatRequests.delete(rid)}}
  const requestId=id(),request={requestId,fromId:p.id,toId:target.id,fromSeat:p.seatIndex,toSeat:target.seatIndex,expiresAt:Date.now()+20000};
  request.timer=setTimeout(()=>{if(r.seatRequests?.has(requestId)){r.seatRequests.delete(requestId);const from=get(r,p.id),to=get(r,target.id);if(from?.socketId)io.to(from.socketId).emit('seat:swap-result',{status:'expired',message:'Lời mời đổi chỗ đã hết hạn.'});if(to?.socketId)io.to(to.socketId).emit('seat:swap-expired',{requestId})}},20000);
  r.seatRequests.set(requestId,request);
  io.to(target.socketId).emit('seat:swap-request',{requestId,fromId:p.id,fromName:p.name,fromAvatarKey:p.avatarKey,expiresAt:request.expiresAt});
  socket.emit('seat:swap-pending',{requestId,targetName:target.name});
 });
 socket.on('seat:swap-respond',d=>{
  const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId),request=r?.seatRequests?.get(String(d?.requestId||''));
  if(!r||!p||!request||request.toId!==p.id)return;if(p.host){clearTimeout(request.timer);r.seatRequests.delete(request.requestId);return fail(socket,'Chủ phòng cố định ở vị trí số 1.');}if(r.status!=='lobby'){clearTimeout(request.timer);r.seatRequests.delete(request.requestId);return fail(socket,'Ván đã bắt đầu, không thể đổi chỗ cho đến khi kết thúc.');}
  clearTimeout(request.timer);r.seatRequests.delete(request.requestId);
  const from=get(r,request.fromId);
  if(!from||!from.connected||!from.socketId||!p.connected||request.expiresAt<Date.now()||from.seatIndex!==request.fromSeat||p.seatIndex!==request.toSeat){if(from?.socketId)io.to(from.socketId).emit('seat:swap-result',{status:'expired',message:'Không thể đổi chỗ vì vị trí đã thay đổi hoặc lời mời hết hạn.'});return}
  if(d?.accept){const oldSeat=from.seatIndex;from.seatIndex=p.seatIndex;p.seatIndex=oldSeat;broadcast(r);if(from.socketId)io.to(from.socketId).emit('seat:swap-result',{status:'accepted',otherName:p.name});if(p.socketId)io.to(p.socketId).emit('seat:swap-result',{status:'accepted',otherName:from.name})}
  else{if(from.socketId)io.to(from.socketId).emit('seat:swap-result',{status:'declined',otherName:p.name});if(p.socketId)io.to(p.socketId).emit('seat:swap-result',{status:'declined-sent',otherName:from.name})}
 });

 socket.on('series:start',d=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId),n=Number(d?.rounds);if(!r||!p?.host)return fail(socket,'Chỉ chủ phòng được thiết lập loạt ván.');if(![1,3,5,10].includes(n)&&!(Number.isInteger(n)&&n>=1&&n<=30))return fail(socket,'Số ván phải từ 1 đến 30.');if(r.players.length<2)return fail(socket,'Cần ít nhất 2 người chơi.');if(r.status==='playing')return fail(socket,'Ván hiện tại chưa kết thúc.');r.series={totalRounds:n,currentRound:1,results:[],status:'playing',tieQueue:[],activePair:null,choices:{},championId:null};r.seriesWins=Object.fromEntries(r.players.map(x=>[x.id,0]));r.notice=`Bắt đầu loạt ${n} ván!`;try{start(r,true);r.players.forEach(sendHand);broadcast(r);io.to(r.code).emit('series:started',{totalRounds:n,currentRound:1})}catch(e){fail(socket,e.message)}});
 socket.on('series:rps-choice',d=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId),choice=String(d?.choice||'');if(!r||!p||r.series?.status!=='tiebreak'||!r.series.activePair?.includes(p.id))return fail(socket,'Bạn không thuộc lượt oẳn tù tì này.');if(!['rock','paper','scissors'].includes(choice))return fail(socket,'Lựa chọn không hợp lệ.');if(r.series.choices[p.id])return fail(socket,'Bạn đã chọn rồi.');r.series.choices[p.id]=choice;io.to(r.code).emit('series:tiebreak-progress',{chosen:Object.keys(r.series.choices).length,total:2});resolveRps(r)});
 socket.on('game:reset-round',()=>{
  const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);
  if(!r||!p?.host)return fail(socket,'Chỉ chủ phòng mới được đặt lại ván.');
  if(r.players.length<2)return fail(socket,'Cần ít nhất 2 người trong phòng để chia lại.');
  try{
   start(r,true);
   r.players.forEach(sendHand);
   broadcast(r);
   io.to(r.code).emit('game:round-reset',{by:p.name});
  }catch(e){console.error(e);fail(socket,'Không thể đặt lại ván.')}
 });

 socket.on('game:start',()=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);if(!r||!p?.host)return fail(socket,'Chỉ chủ phòng mới được bắt đầu.');try{start(r);r.players.forEach(sendHand);broadcast(r);socket.emit('game:started',{status:r.status,code:r.code})}catch(e){fail(socket,e.message)}});
 socket.on('card:play',async d=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);if(!r||!p)return;if(r.status!=='playing'||r.currentPlayerId!==p.id)return fail(socket,'Chưa đến lượt bạn.');const i=p.hand.findIndex(c=>c.id===d.cardId);if(i<0)return fail(socket,'Không tìm thấy lá bài.');const c=p.hand[i],top=r.discard.at(-1),kind=c.value;
  if(r.pendingDraw){const required=r.pendingDraw.type;if(kind!==required)return fail(socket,`Đang bị phạt ${r.pendingDraw.amount} lá. Chỉ được chồng lá ${required==='draw2'?'+2':'+4'}.`)}else if(!(c.color==='wild'||c.color===r.activeColor||c.value===top.value))return fail(socket,'Lá bài không hợp lệ.');
  if(p.drawnId&&c.id!==p.drawnId)return fail(socket,'Sau khi rút, anh chỉ có thể đánh chính lá vừa rút.');if(c.color==='wild'&&!COLORS.includes(String(d.color||'')))return fail(socket,'Hãy chọn một trong 4 màu cho lá Wild.');
  clearTurnHandoffOnPlay(r,p.id);
  const actionLine=kind==='draw2'?'Niềm vui nhân đôi 😄':kind==='draw4'?'May mắn +4 🤣':kind==='skip'?'Xin lỗi nhé, mất lượt rồi! 😜':kind==='reverse'?'Quay xe! Đổi chiều thôi! 🔄':kind==='wild'?'Đỡ chiêu này nhé! 🌈':'';if(actionLine)actionChat(r,p,actionLine);
  io.to(r.code).emit('card:flight',{playerId:p.id,card:{...c},chosenColor:c.color==='wild'?d.color:null,at:Date.now()});
  const oldPenalty=r.pendingDraw,illegalDraw4=kind==='draw4'&&p.hand.some(x=>x.color===r.activeColor);p.hand.splice(i,1);p.drawnId=null;p.saidUno=false;p.unoCatchableAt=p.hand.length===1?Date.now()+500:0;p.unoCatchableUntil=p.hand.length===1?r.turnNumber+1:0;r.discard.push(c);r.activeColor=c.color==='wild'?d.color:c.color;
  if(kind==='draw2'||kind==='draw4'){
   const target=orderedPlayers(r)[next(r,idx(r))],amount=(oldPenalty?.amount||0)+(kind==='draw2'?2:4);r.pendingDraw={type:kind,amount,targetId:target.id,offenderId:p.id,chosenColor:d.color,cardId:c.id,winnerId:oldPenalty?.winnerId||(p.hand.length===0?p.id:null)};const previousPlayerId=p.id;r.currentPlayerId=target.id;armTurnTimer(r);announceTurnHandoff(r,previousPlayerId,target.id);r.notice=`${p.name} chồng ${kind==="draw2"?"+2":"+4"}. ${target.name} phải rút ${amount} lá hoặc chồng tiếp lá ${kind==="draw2"?"+2":"+4"}.`;r.players.forEach(sendHand);return broadcast(r)
  }
  if(r.pendingDraw)return fail(socket,'Chỉ được chồng đúng loại lá phạt.');if(!p.hand.length){await finishRound(r,p);return}let steps=1;if(kind==='skip')steps=2;if(kind==='reverse'){r.direction*=-1;if(r.players.length===2)steps=2}r.notice=`${p.name} đã đánh ${kind}.`;advance(r,steps);r.players.forEach(sendHand);broadcast(r)});
 socket.on('wild4:accept',async()=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId),w=r?.pendingDraw;if(!r||!p||!w||p.id!==w.targetId)return fail(socket,'Không có lượt rút bài cộng dồn cần xử lý.');draw(r,p,w.amount);sendHand(p);r.pendingDraw=null;if(w.winnerId){const winner=get(r,w.winnerId);if(winner)await finishRound(r,winner);return}advance(r,1);actionChat(r,p,'😭');r.notice=`${p.name} rút ${w.amount} lá và mất lượt.`;r.players.forEach(sendHand);broadcast(r)});

 socket.on('card:draw',()=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);if(!r||!p)return;if(r.status!=='playing'||r.currentPlayerId!==p.id)return fail(socket,'Chưa đến lượt bạn.');if(r.pendingDraw)return fail(socket,'Bạn phải chồng đúng lá phạt hoặc rút toàn bộ số lá.');if(p.drawnId)return fail(socket,'Bạn đã rút bài trong lượt này.');draw(r,p);p.drawnId=p.hand.at(-1)?.id||null;sendHand(p);r.notice=`${p.name} đã rút một lá.`;broadcast(r)});
 socket.on('turn:pass',()=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);if(!r||!p)return;if(r.status!=='playing'||r.currentPlayerId!==p.id||!p.drawnId||r.pendingDraw)return fail(socket,'Bạn cần rút bài trước khi bỏ lượt.');p.drawnId=null;advance(r);r.notice=`${p.name} kết thúc lượt.`;broadcast(r)});
 socket.on('uno:call',()=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);if(!r||!p||p.hand.length!==1)return fail(socket,'Chỉ hô UNO khi còn đúng 1 lá.');p.saidUno=true;p.unoCatchableAt=0;p.unoCatchableUntil=0;r.notice=`${p.name} hô UNO!`;io.to(r.code).emit('uno:shout',{playerId:p.id,name:p.name});broadcast(r)});
 socket.on('uno:catch',d=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId),t=r&&get(r,d.targetId);if(!r||!p||!t||t.hand.length!==1||t.saidUno||r.currentPlayerId===t.id||!t.unoCatchableUntil||r.turnNumber>t.unoCatchableUntil||!t.unoCatchableAt||Date.now()<t.unoCatchableAt)return fail(socket,'Chưa thể bắt UNO. Người chơi có 0,5 giây để tự hô UNO trước.');draw(r,t,2);t.saidUno=true;t.unoCatchableAt=0;t.unoCatchableUntil=0;sendHand(t);actionChat(r,p,'đi đâu con sâu 😁');r.notice=`${t.name} bị phạt rút 2 lá!`;broadcast(r)});
 socket.on('reaction:send',d=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId),target=r&&get(r,String(d?.targetId||''));if(!r||!p||!target||!['😡','😭','👍','👏','😂'].includes(d.emoji))return;io.to(r.code).emit('reaction:show',{playerId:p.id,fromId:p.id,targetId:target.id,emoji:d.emoji})});
 socket.on('player:poke',d=>{const r=rooms.get(socket.data.roomCode),from=r&&get(r,socket.data.playerId),target=r&&get(r,String(d?.targetId||''));if(!r||!from||!target||from.id===target.id)return;const now=Date.now();if(now-(socket.data.lastPokeAt||0)<2000)return fail(socket,'Chờ một chút rồi hãy chọc tiếp nhé!');socket.data.lastPokeAt=now;const pokes=['👉','🤣','😜','🤡','👋','💥'];const emoji=pokes[Math.floor(Math.random()*pokes.length)];io.to(r.code).emit('player:poked',{fromId:from.id,fromName:from.name,targetId:target.id,emoji});});
 socket.on('room:fireworks',()=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);if(r&&p)io.to(r.code).emit('room:fireworks',{by:p.name,at:Date.now()})});
 socket.on('score:reset',async()=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);if(!r||!p?.host)return fail(socket,'Chỉ chủ phòng được đặt lại điểm.');for(const player of r.players){player.wins=0;if(pool){try{await pool.query('UPDATE player_stats SET wins=0,updated_at=NOW() WHERE player_key=$1',[player.statsKey])}catch(e){console.error(e)}}}broadcast(r);io.to(r.code).emit('score:reset:done')});
 socket.on('chat:send',d=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId),message=String(d?.message||'').trim().slice(0,100);if(!r||!p||!message)return;const item={id:id(),playerId:p.id,name:p.name,message,at:Date.now()};r.chat.push(item);if(r.chat.length>100)r.chat.shift();io.to(r.code).emit('chat:message',item);io.to(r.code).emit('chat:bubble',{playerId:p.id,message,at:item.at})});
 socket.on('goat:chat',d=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId),message=String(d?.message||'').trim().slice(0,90);if(!r||!p||!p.host||!message)return;io.to(r.code).emit('goat:chat',{message,at:Date.now()})});

 socket.on('voice:status',d=>{
  const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);
  if(!r||!p)return;
  p.voiceEnabled=!!d?.enabled;
  broadcast(r);
 });
 socket.on('voice:signal',d=>{
  const r=rooms.get(socket.data.roomCode),from=r&&get(r,socket.data.playerId),target=r&&get(r,String(d?.targetId||''));
  if(!r||!from||!target||!target.connected||!target.socketId||target.id===from.id)return;
  const payload={fromId:from.id,description:d?.description||null,candidate:d?.candidate||null};
  if(payload.description&&JSON.stringify(payload.description).length>120000)return;
  io.to(target.socketId).emit('voice:signal',payload);
 });
 socket.on('disconnect',()=>{const r=rooms.get(socket.data.roomCode),p=r&&get(r,socket.data.playerId);if(p&&p.socketId===socket.id){p.connected=false;p.socketId=null;broadcast(r)}})
});
app.get('*',(_q,s)=>s.sendFile(path.join(__dirname,'public','index.html')));init().then(()=>server.listen(PORT,'0.0.0.0',()=>console.log(`UNO Tet 2027 listening on ${PORT}`))).catch(e=>{console.error(e);process.exit(1)});
