const socket=io(),$=id=>document.getElementById(id);document.querySelectorAll('body > main .modal').forEach(m=>document.body.append(m));let me=null,isHost=false,room=null,hand=[],pendingWild=null;let playerKey=localStorage.getItem('unoPlayerKey');if(!playerKey){playerKey=crypto.randomUUID();localStorage.setItem('unoPlayerKey',playerKey)}const qs=new URLSearchParams(location.search),roomCode=qs.get('room'),hostId=qs.get('host'),labels={skip:'⛔',reverse:'🔄',draw2:'＋2',wild:'🌈',draw4:'＋4'},avatarFiles={long:'long.png',mai:'mai.png',huy:'huy.png',lan:'lan.png',nam:'nam.png',an:'an.png',minh:'minh.png'};
function cardImagePath(card,chosenColor=null){
 const kind=cardKind(card);
 const color=String(card.color||'').toLowerCase();
 if(['skip','reverse','draw2'].includes(kind)&&['red','yellow','green','blue'].includes(color)) return `/assets/cards/symbol-${color}-${kind}.png`;
 if(kind==='wild' && ['red','yellow','green','blue'].includes(chosenColor)) return `/assets/cards/wild_${chosenColor}.png`;
 if(kind==='wild') return '/assets/cards/wild_color.png';
 if(kind==='draw4') return '/assets/cards/wild_draw4.png';
 const cardColor=card.color==='wild'?'wild':color;
 const value=String(card.value||'').toLowerCase();
 return `/assets/cards/${cardColor}-${value}.png`;
}
function cardKind(card){const v=String(card?.value||'').toLowerCase().replace(/[ _]+/g,'-');if(['skip','skip-turn'].includes(v))return 'skip';if(['reverse','reverse-direction'].includes(v))return 'reverse';if(['draw2','draw-2','draw-two','+2'].includes(v))return 'draw2';if(['wild','wild-card'].includes(v))return 'wild';if(['draw4','draw-4','draw-four','wild-draw-four','wild+4','+4'].includes(v))return 'draw4';return v;}
function putCardArt(element,card,chosenColor=null){
 const kind=cardKind(card);
 const img=document.createElement('img');
 img.className='card-art';img.src=cardImagePath(card,chosenColor);img.alt=`${kind} ${chosenColor||card.color||''}`;img.draggable=false;
 img.onerror=()=>{element.classList.remove('has-art');element.textContent=labels[kind]||card.value};
 element.classList.remove('symbol-card','has-art');element.classList.add('has-art');
 element.replaceChildren(img);
 if((kind==='wild'||kind==='draw4')&&['red','yellow','green','blue'].includes(chosenColor)){
   const chip=document.createElement('span');chip.className=`chosen-color-chip ${chosenColor}`;chip.textContent=({red:'ĐỎ',yellow:'VÀNG',green:'XANH LÁ',blue:'XANH DƯƠNG'})[chosenColor];element.append(chip);
 }
}
const zodiac=[['ty','Tý'],['suu','Sửu'],['dan','Dần'],['mao','Mão'],['thin','Thìn'],['ti','Tỵ'],['ngo','Ngọ'],['mui','Mùi'],['than','Thân'],['dau','Dậu'],['tuat','Tuất'],['hoi','Hợi']];function refreshAvatarChoices(preferred){const select=$('avatarChoice');if(!select)return;select.innerHTML=zodiac.map(([key,label])=>`<option value="${key}">${label}</option>`).join('');if(zodiac.some(x=>x[0]===preferred))select.value=preferred;}
function toast(s){const t=$('toast');t.textContent=s;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2600)}function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function validName(raw){const name=String(raw||'').normalize('NFC').replace(/\s+/gu,' ').trim();return /^[\p{L}\p{N} _.-]{2,22}$/u.test(name)?name:''}const saved=(()=>{try{return JSON.parse(sessionStorage.getItem('unoJoinPrefs')||'{}')}catch{return {}}})();if(saved.name&&$('name'))$('name').value=saved.name;if(roomCode&&$('code'))$('code').value=roomCode;refreshAvatarChoices(saved.avatarKey);function join(){if(!roomCode)return toast('Hãy nhập mã phòng.');const name=validName($('name').value)||validName(saved.name);if(!name)return toast('Tên cần 2–22 ký tự, chỉ dùng chữ, số, dấu cách, _ . hoặc - nhé.');const avatarKey=$('avatarChoice')?.value;if(!zodiac.some(x=>x[0]===avatarKey))return toast('Anh/chị hãy chọn một con giáp.');sessionStorage.setItem('unoJoinPrefs',JSON.stringify({name,avatarKey}));socket.emit('room:join',{code:roomCode,name,gender:'unspecified',avatarKey,hostId:hostId||undefined,playerKey})}$('join').onclick=()=>{if(roomCode){join();return}const c=$('code').value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(c))return toast('Mã phòng phải gồm đúng 6 chữ cái hoặc số.');const n=validName($('name').value);if(!n)return toast('Tên cần 2–22 ký tự, không để trống.');sessionStorage.setItem('unoJoinPrefs',JSON.stringify({name:n,avatarKey:$('avatarChoice').value}));history.replaceState(null,'',`/?room=${encodeURIComponent(c)}`);location.reload()};
$('createRoom').onclick=async()=>{if(roomCode)return toast('Bạn đang ở trong một phòng rồi.');const name=validName($('name').value);if(!name)return toast('Anh/chị hãy nhập tên hiển thị trước khi tạo phòng.');const avatarKey=$('avatarChoice')?.value;if(!zodiac.some(x=>x[0]===avatarKey))return toast('Anh/chị hãy chọn một con giáp.');const btn=$('createRoom');btn.disabled=true;btn.textContent='ĐANG TẠO PHÒNG…';try{const response=await fetch('/api/room/create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,playerKey,avatarKey})});const data=await response.json();if(!response.ok||!data.code||!data.hostId)throw new Error(data.error||'Không tạo được phòng.');sessionStorage.setItem('unoJoinPrefs',JSON.stringify({name,avatarKey}));location.href=`/?room=${encodeURIComponent(data.code)}&host=${encodeURIComponent(data.hostId)}&showQR=1`}catch(error){toast(error.message||'Không tạo được phòng. Vui lòng thử lại.');btn.disabled=false;btn.textContent='＋ TẠO PHÒNG MỚI'}};socket.on('connect',()=>{
 if(roomCode){
  const savedPrefs=(()=>{try{return JSON.parse(sessionStorage.getItem('unoJoinPrefs')||'{}')}catch{return {}}})();
  if(savedPrefs.name && $('name').value.trim()) join();
 }
});socket.on('connect_error',()=>toast('Không kết nối được máy chủ. Hãy tải lại trang hoặc kiểm tra Railway.'));socket.on('disconnect',()=>{if(roomCode)toast('Mất kết nối máy chủ. Đang chờ kết nối lại…')});socket.on('room:joined',d=>{me=d.playerId;isHost=d.host;$('lobby').classList.add('hidden');$('game').classList.remove('hidden');$('roomLabel').textContent=d.code;$('myName').textContent=validName($('name').value)||'CHỦ PHÒNG';if(isHost&&qs.get('showQR')==='1')showRoomQR(d.code)});socket.on('seat:chosen',()=>toast('Đã chuyển sang chỗ ngồi trống.'));
socket.on('seat:swap-pending',d=>toast(`Đã gửi lời mời đổi chỗ tới ${d.targetName}.`));
socket.on('seat:swap-request',d=>{pendingSeatSwap=d;$('seatSwapText').textContent=`${d.fromName} muốn đổi chỗ ngồi với bạn. Bạn có đồng ý không?`;$('seatSwapModal').classList.remove('hidden')});
socket.on('seat:swap-expired',d=>{if(pendingSeatSwap?.requestId===d.requestId){pendingSeatSwap=null;$('seatSwapModal').classList.add('hidden');toast('Lời mời đổi chỗ đã hết hạn.')}});
socket.on('seat:swap-result',d=>{if(d.status==='accepted')toast(`Đã đổi chỗ với ${d.otherName}.`);else if(d.status==='declined')toast(`${d.otherName} không đồng ý đổi chỗ.`);else if(d.status==='declined-sent')toast('Bạn đã từ chối lời mời đổi chỗ.');else toast(d.message||'Lời mời đổi chỗ đã kết thúc.')});socket.on('game:error',message=>{
 toast(message);
 if(!me){$('lobby').classList.remove('hidden');$('game').classList.add('hidden');}
});socket.on('hand:state',h=>{const old=hand.length;hand=Array.isArray(h)?h:[];renderHand();if(hand.length>old){playFx('draw');if(room?.pendingDraw?.targetId===me){goatEffect('goat-react-cry',1800);goatSay('😭');}}});
socket.on('card:flight',d=>animateCardFlight(d));
function animateCardFlight(d){
 if(!d?.card||!$('discardPile'))return;
 const source=d.playerId===me?document.querySelector(`.hand-card[data-card-id="${CSS.escape(String(d.card.id))}"]`):document.querySelector(`.seat[data-pid="${CSS.escape(String(d.playerId))}"] .avatar-wrap`);
 const target=$('discardPile'),sr=source?.getBoundingClientRect(),tr=target.getBoundingClientRect();
 const fallback=document.querySelector('.table-center')?.getBoundingClientRect();
 const sx=sr?sr.left+sr.width/2:(fallback?fallback.left+fallback.width/2:innerWidth/2),sy=sr?sr.top+sr.height/2:(fallback?fallback.top+fallback.height/2:innerHeight/2);
 const tx=tr.left+tr.width/2,ty=tr.top+tr.height/2;
 const card=document.createElement('div');card.className='playing-card card-flight has-art';card.style.left=`${sx-(sr?Math.min(sr.width,76):42)/2}px`;card.style.top=`${sy-(sr?Math.min(sr.height,112):64)/2}px`;card.style.width=`${sr?Math.min(sr.width,76):42}px`;card.style.height=`${sr?Math.min(sr.height,112):64}px`;card.style.position='fixed';card.style.margin='0';card.style.zIndex='9999';card.style.pointerEvents='none';card.style.transformOrigin='center';putCardArt(card,d.card,d.chosenColor||null);document.body.append(card);
 const dx=tx-sx,dy=ty-sy;const duration=520;
 const endScale=Math.max(.48,Math.min(.82,tr.width/(sr?.width||60)));
 const anim=card.animate([{transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1},{transform:`translate(${dx*.55}px,${dy*.55-42}px) scale(.88) rotate(12deg)`,opacity:1,offset:.62},{transform:`translate(${dx}px,${dy}px) scale(${endScale}) rotate(0deg)`,opacity:1}],{duration,easing:'cubic-bezier(.2,.72,.25,1)'});
 anim.onfinish=()=>{card.remove();const pile=$('discardPile');pile.classList.remove('card-land-pulse');void pile.offsetWidth;pile.classList.add('card-land-pulse');setTimeout(()=>pile.classList.remove('card-land-pulse'),420)};
 anim.oncancel=()=>card.remove();
}
socket.on('game:started',()=>toast('Đã chia bài! Chúc mọi người chơi vui vẻ.'));
socket.on('uno:shout',d=>{showUnoCelebration(d);goatEffect('goat-boost',2200);goatSay('UNO rồi! Cao thủ! 🔥')});
$('startGame').onclick=()=>{if(!isHost)return toast('Chỉ chủ phòng mới được bắt đầu.');if(!room||room.players.length<2)return toast('Cần ít nhất 2 người chơi để chia bài.');socket.emit('game:start')};
function renderHand(){
 const host=$('hand'); if(!host)return; host.replaceChildren();
 $('myCount').textContent=String(hand.length);
 const mine=room?.players?.find(p=>p.id===me); if(mine)$('myName').textContent=mine.name;
 hand.forEach((card,index)=>{
  const b=document.createElement('button'); b.type='button'; b.className='hand-card'; b.dataset.cardId=card.id; b.style.setProperty('--i',index); b.setAttribute('aria-label',`Đánh lá ${card.value} ${card.color}`);
  putCardArt(b,card); b.addEventListener('click',()=>playHandCard(card)); host.append(b);
 });
 const canPlay=!!room&&room.status==='playing'&&room.currentPlayerId===me;
 $('draw').disabled=!canPlay||!!room?.pendingDraw||!!mine?.drawnId;
 $('pass').disabled=!canPlay||!mine?.hasDrawn||!!room?.pendingDraw;
 $('uno').disabled=hand.length!==1;
 $('catch').disabled=!(room?.players||[]).some(p=>p.id!==me&&p.count===1&&!p.saidUno&&Number(p.unoCatchableAt||0)>0&&Date.now()>=Number(p.unoCatchableAt||0)&&Number(room.turnNumber||0)<=Number(p.unoCatchableUntil||0));
}
function playHandCard(card){
 if(!room||room.status!=='playing'||room.currentPlayerId!==me)return toast('Chưa đến lượt bạn.');
 const kind=cardKind(card),top=room.top;
 if(room.pendingDraw && kind!==room.pendingDraw.type)return toast('Phải chồng đúng loại lá phạt hoặc rút bài.');
 if(!room.pendingDraw && !(card.color==='wild'||card.color===room.activeColor||card.value===top?.value))return toast('Lá bài này chưa đánh được.');
 if(kind==='wild'||kind==='draw4'){pendingWild=card;$('colorModal').classList.remove('hidden');return}
 socket.emit('card:play',{cardId:card.id});
}
document.querySelectorAll('[data-color]').forEach(b=>b.addEventListener('click',()=>{if(!pendingWild)return;socket.emit('card:play',{cardId:pendingWild.id,color:b.dataset.color});pendingWild=null;$('colorModal').classList.add('hidden')}));
$('cancelColor').onclick=()=>{pendingWild=null;$('colorModal').classList.add('hidden')};
$('draw').onclick=()=>socket.emit('card:draw');$('drawPile').onclick=()=>$('draw').click();$('pass').onclick=()=>socket.emit('turn:pass');$('wild4Accept').onclick=()=>socket.emit('wild4:accept');$('uno').onclick=()=>socket.emit('uno:call');
$('catch').onclick=()=>{const target=room?.players?.find(p=>p.id!==me&&p.count===1&&!p.saidUno&&Number(p.unoCatchableAt||0)>0&&Date.now()>=Number(p.unoCatchableAt||0)&&Number(room.turnNumber||0)<=Number(p.unoCatchableUntil||0));if(target)socket.emit('uno:catch',{targetId:target.id});else toast('Chưa có người chơi nào có thể bắt UNO.')};

let previousTop=null,previousTurn=null,pendingSeatSwap=null;
function visualSeatIndex(player){
 const mine=room?.players?.find(p=>p.id===me);const mySeat=Number.isInteger(mine?.seatIndex)?mine.seatIndex:0;const own=Number.isInteger(player.seatIndex)?player.seatIndex:0;
 return (own-mySeat+5+6)%6;
}
function updateTurnTimer(){if(room)$('catch').disabled=!(room.players||[]).some(p=>p.id!==me&&p.count===1&&!p.saidUno&&Number(p.unoCatchableAt||0)>0&&Date.now()>=Number(p.unoCatchableAt||0));const el=$('turnTimer');if(!el)return;const deadline=Number(room?.turnDeadline||0),active=!!deadline&&room?.status==='playing'&&!!room?.currentPlayerId;el.classList.toggle('hidden',!active);if(!active){el.textContent='40s';el.classList.remove('urgent');return}const ms=deadline>Date.now()?deadline-Date.now():deadline*1000-Date.now(),seconds=Math.max(0,Math.ceil(ms/1000));el.textContent=seconds+'s';el.classList.toggle('urgent',seconds<=10);}
setInterval(updateTurnTimer,250);
function renderRoom(){if(!room)return;const startButton=$('startGame');if(startButton){const canStart=isHost&&['lobby','finished'].includes(room.status);startButton.classList.toggle('hidden',!canStart);startButton.disabled=room.players.length<2;startButton.textContent=room.status==='finished'?'🎴 CHIA BÀI VÁN MỚI':'🎴 BẮT ĐẦU CHIA BÀI';}if(room.top&&previousTop&&room.top.id!==previousTop){playFx('play');goatCardReaction(room.top)}if(previousTurn&&room.currentPlayerId!==previousTurn){playFx('turn');resetGoatIdle()}previousTop=room.top?.id||null;previousTurn=room.currentPlayerId;$('online').textContent=room.players.filter(p=>p.connected).length+'/6';$('seats').dataset.count=room.players.length;$('seats').innerHTML='';
 for(let slot=0;slot<6;slot++){const owner=room.players.find(p=>visualSeatIndex(p)===slot);if(owner&&owner.id!==me){const p=owner,e=document.createElement('div');e.className='seat p'+(slot+1)+(p.host?' host-seat':'')+(p.id===room.currentPlayerId?' active':'')+(p.id===me?' my-seat':'');e.dataset.pid=p.id;e.dataset.seatIndex=p.seatIndex;e.innerHTML=`<button type="button" class="avatar-tap" data-avatar-target="${p.id}" aria-label="Tương tác với ${esc(p.name)}"><div class="avatar-wrap"><img class="avatar-img" src="/assets/zodiac-${/^(ty|suu|dan|mao|thin|ti|ngo|mui|than|dau|tuat|hoi)$/.test(p.avatarKey||'')?p.avatarKey:'ty'}.png" alt="${esc(p.name)}">${p.voiceEnabled?'<span class="voice-badge speaking" title="Đang bật micro">🎙️</span>':'<span class="voice-badge muted" title="Micro tắt">🔇</span>'}<div class="bubble hidden"></div></div></button><div class="seat-name seat-swap-hit" data-seat-swap="${p.seatIndex}" title="Bấm để đề nghị đổi chỗ">${esc(p.name)} ${p.host?'👑':''}</div><div class="seat-count seat-swap-hit" data-seat-swap="${p.seatIndex}" title="Bấm để đề nghị đổi chỗ">${p.count}</div><button type="button" class="poke-btn" data-poke="${p.id}" ${p.id===me?'disabled title="Không thể tự chọc mình"':''}>👉 CHỌC</button>`;$('seats').append(e)}else if(!owner&&slot!==5){const b=document.createElement('button');b.type='button';b.className='seat-empty p'+(slot+1);const mine=room.players.find(p=>p.id===me);const mySeat=Number.isInteger(mine?.seatIndex)?mine.seatIndex:0;b.dataset.seatIndex=String((slot+mySeat-5+6)%6);b.innerHTML='<span class="seat-empty-plus">＋</span><span>Chỗ trống</span>';b.setAttribute('aria-label','Chọn chỗ ngồi trống');b.onclick=()=>socket.emit('seat:choose',{seatIndex:Number(b.dataset.seatIndex)});$('seats').append(b)}}
 const timer=$('turnTimer');
 if(timer){document.querySelector('.table-center')?.append(timer);timer.classList.remove('seat-turn-timer','self-turn-timer','self-turn-slot-1','self-turn-slot-2','self-turn-slot-3','self-turn-slot-4','self-turn-slot-5','self-turn-slot-6');}
 const cur=room.players.find(p=>p.id===room.currentPlayerId);$('turnName').textContent=cur?.name||'—';updateTurnTimer();const mine=room.players.find(p=>p.id===me);if(mine)$('myName').textContent=mine.name;$('notice').textContent=room.notice||'';const canChallenge=!!room.pendingDraw&&room.pendingDraw.targetId===me;$('wild4Accept').classList.toggle('hidden',!canChallenge);$('draw').classList.toggle('hidden',canChallenge);$('wild4Accept').textContent=canChallenge?`RÚT ${room.pendingDraw.amount} LÁ`:'RÚT BÀI';if(room.top){const isWild=room.top.color==='wild'||cardKind(room.top)==='wild'||cardKind(room.top)==='draw4';const shownColor=isWild?(room.activeColor||'wild'):room.top.color;const pile=$('discardPile');pile.className='playing-card '+shownColor+' value-'+String(room.top.value).replace(/[^a-z0-9]/gi,'');if(isWild&&['red','yellow','green','blue'].includes(shownColor)){pile.dataset.chosenColor=shownColor;pile.classList.add('chosen-'+shownColor)}else{delete pile.dataset.chosenColor}putCardArt(pile,room.top,isWild?shownColor:null);pile.title=isWild&&shownColor!=='wild'?`Lá Wild đã chọn màu ${({red:'đỏ',yellow:'vàng',green:'xanh lá',blue:'xanh dương'})[shownColor]||shownColor}`:''}else $('discardPile').textContent='UNO';renderHand();restoreActiveChatBubbles();ensureTurnFlow()}

// V75: replace the red directional arrow with a festive dragon orbiting the table.
let orbitNode=null,orbitSignature='';
function stopTurnFlow(){if(orbitNode){orbitNode.remove();orbitNode=null}orbitSignature=''}
function ensureTurnFlow(){
 const table=document.querySelector('.table-area');
 if(!table||!room||room.players.length<2){stopTurnFlow();return}
 const dir=room.direction===-1?-1:1,signature=String(dir);
 if(signature===orbitSignature&&orbitNode?.isConnected)return;
 stopTurnFlow();orbitSignature=signature;
 if(!document.querySelector('#game .tet-petal-layer')){const petals=document.createElement('div');petals.className='tet-petal-layer';petals.setAttribute('aria-hidden','true');petals.innerHTML=Array.from({length:9},(_,i)=>`<i style="--i:${i}">${i%2?'🌸':'🌼'}</i>`).join('');document.querySelector('#game').append(petals)}
 const orbit=document.createElement('div');orbit.className='dragon-orbit '+(dir<0?'reverse':'forward');orbit.setAttribute('aria-hidden','true');
 orbit.innerHTML='<img class="goat-orbit-sprite" src="/assets/tet-goat-runner.gif" alt="Dê Tết chạy quanh mép bàn UNO" draggable="false"><div class="goat-chat-bubble hidden" aria-live="polite"></div>';
 table.append(orbit);orbitNode=orbit;resetGoatIdle();
}

// V90: playful reactions for the single animated Tet goat.
let goatIdleTimer=null,goatEffectTimer=null,goatBubbleTimer=null,goatAutoChatTimer=null,lastGoatLine='';
const goatAutoLines=['Tết vui nha! 🧧','Đánh lẹ lên! 😝','Dê đang hóng! 👀','Ai sắp UNO? 😆','Bài đẹp quá ta! 🍀','Đừng run nha! 😂','Dê chúc phát tài! 💰','Căng nha cả nhà! 🔥','Lật kèo đi nào! 😜','Dê thấy hết nha! 🐐','Nhanh tay nào!','Tết này thắng lớn! 🏆','Ai giữ +4 đó? 🤣','Bình tĩnh nha! 😁','Dê xin lì xì! 🧧'];
function goatSay(message,duration=4800){const orbit=document.querySelector('#game .dragon-orbit');if(!orbit||!message)return;let bubble=orbit.querySelector('.goat-chat-bubble');if(!bubble){bubble=document.createElement('div');bubble.className='goat-chat-bubble hidden';bubble.setAttribute('aria-live','polite');orbit.append(bubble)}bubble.textContent=String(message).slice(0,54);bubble.setAttribute('aria-label','Dê Tết: '+bubble.textContent);bubble.classList.remove('hidden','goat-chat-pop');void bubble.offsetWidth;bubble.classList.add('goat-chat-pop');clearTimeout(goatBubbleTimer);goatBubbleTimer=setTimeout(()=>bubble.classList.add('hidden'),duration)}
function scheduleGoatAutoChat(){if(goatAutoChatTimer||!isHost)return;goatAutoChatTimer=setInterval(()=>{if(!socket.connected||!room||room.players.length<2||room.status!=='playing')return;let line;do{line=goatAutoLines[Math.floor(Math.random()*goatAutoLines.length)]}while(line===lastGoatLine&&goatAutoLines.length>1);lastGoatLine=line;socket.emit('goat:chat',{message:line})},20000)}
function goatEffect(kind,duration=1700){
 const goat=document.querySelector('#game .dragon-orbit');if(!goat)return;
 goat.classList.remove('goat-react-happy','goat-react-shock','goat-react-cry','goat-react-win','goat-sleeping','goat-boost');
 void goat.offsetWidth;
 goat.classList.add(kind);
 clearTimeout(goatEffectTimer);
 goatEffectTimer=setTimeout(()=>goat.classList.remove(kind),duration);
}
function resetGoatIdle(){
 const goat=document.querySelector('#game .dragon-orbit');if(!goat)return;
 goat.classList.remove('goat-sleeping');
 clearTimeout(goatIdleTimer);
 goatIdleTimer=setTimeout(()=>{
   const current=document.querySelector('#game .dragon-orbit');
   if(current){current.classList.add('goat-sleeping');}
 },26000);
}
function goatCardReaction(card){
 const v=String(card?.value||card?.type||'').toLowerCase().replace(/\\s/g,'');
 if(v.includes('+4')||v.includes('draw4')||v.includes('wild4')){goatEffect('goat-react-shock',2200);goatSay('Úi! +4 đau nha! 🤣')}
 else if(v.includes('+2')||v.includes('draw2')){goatEffect('goat-react-happy',1800);goatSay('+2! Lì xì bài nha! 🎁')}
 else if(v.includes('skip'))goatSay('Mất lượt rồi nha! 😜');
 else if(v.includes('reverse'))goatSay('Quay xe! 🔄');
 else if(v==='wild'||v.includes('wild-card'))goatSay('Đổi màu đi! 🌈');
}
// V77: visible hanging lanterns with a gentle pendulum swing.
function ensureSwingLanterns(){const game=document.querySelector('#game');if(!game)return;for(const side of ['left','right']){if(!game.querySelector('.swing-lantern.'+side)){const el=document.createElement('div');el.className='swing-lantern '+side;el.setAttribute('aria-hidden','true');game.append(el)}}}
ensureSwingLanterns();
const reactionChoices=['😡','😭','👍','👏','😂','❤️'];
let openEmojiWheel=null;
function closeEmojiWheel(){if(openEmojiWheel){openEmojiWheel.remove();openEmojiWheel=null}}
function openWheelFor(seat,targetId){closeEmojiWheel();const wheel=document.createElement('div');wheel.className='emoji-wheel';reactionChoices.forEach((emoji,i)=>{const b=document.createElement('button');b.type='button';b.className='emoji-choice';b.textContent=emoji;b.setAttribute('aria-label','Gửi '+emoji);b.onclick=ev=>{ev.stopPropagation();socket.emit('reaction:send',{targetId,emoji});closeEmojiWheel()};wheel.append(b)});document.body.append(wheel);openEmojiWheel=wheel;setTimeout(()=>{const close=e=>{if(!wheel.contains(e.target)){closeEmojiWheel();document.removeEventListener('pointerdown',close,true)}};document.addEventListener('pointerdown',close,true)},0)}
$('seats').addEventListener('click',e=>{const poke=e.target.closest('[data-poke]');if(poke){e.preventDefault();e.stopPropagation();socket.emit('player:poke',{targetId:poke.dataset.poke});return}const avatarBtn=e.target.closest('[data-avatar-target]');if(avatarBtn){const seat=avatarBtn.closest('.seat');if(seat)openWheelFor(seat,avatarBtn.dataset.avatarTarget);return}const swapHit=e.target.closest('[data-seat-swap]');if(swapHit){e.preventDefault();const seatIndex=Number(swapHit.dataset.seatSwap);if(Number.isInteger(seatIndex))socket.emit('seat:choose',{seatIndex});}});
$('seatSwapAccept').onclick=()=>{if(!pendingSeatSwap)return;$('seatSwapModal').classList.add('hidden');socket.emit('seat:swap-respond',{requestId:pendingSeatSwap.requestId,accept:true});pendingSeatSwap=null};
$('seatSwapDecline').onclick=()=>{if(!pendingSeatSwap)return;$('seatSwapModal').classList.add('hidden');socket.emit('seat:swap-respond',{requestId:pendingSeatSwap.requestId,accept:false});pendingSeatSwap=null};
$('seatSwapClose').onclick=()=>$('seatSwapDecline').click();

function reactionAnchor(playerId){if(playerId===me)return document.querySelector('.my-area .my-title')||document.querySelector('.my-area');return [...$('seats').children].find(x=>x.dataset.pid===playerId)?.querySelector('.avatar-wrap')||null}
socket.on('reaction:show',d=>{
 if(!d?.emoji)return;const source=reactionAnchor(d.fromId),dest=reactionAnchor(d.targetId||d.playerId);if(!source||!dest)return;
 const a=source.getBoundingClientRect(),b=dest.getBoundingClientRect(),fly=document.createElement('span');fly.className='reaction-flyer';fly.textContent=d.emoji;fly.style.left=(a.left+a.width/2-22)+'px';fly.style.top=(a.top+a.height/2-22)+'px';document.body.append(fly);const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);const anim=fly.animate([{transform:'translate(0,0) scale(.55)',opacity:0},{transform:`translate(${dx*.45}px,${dy*.45}px) scale(1.05)`,opacity:1,offset:.48},{transform:`translate(${dx}px,${dy}px) scale(1.2)`,opacity:1}],{duration:1100,easing:'cubic-bezier(.35,.05,.25,1)'});anim.onfinish=()=>{fly.remove();const big=document.createElement('span');big.className='reaction-arrival';big.textContent=d.emoji;big.style.left=(b.left+b.width/2-35)+'px';big.style.top=(b.top-28)+'px';document.body.append(big);setTimeout(()=>big.remove(),850)};
});

socket.on('turn:handoff',d=>{if(!d?.fromId||!d?.message)return;showChatBubble({playerId:d.fromId,message:d.message})});
socket.on('turn:handoff-clear',d=>{if(!d?.fromId)return;clearTimeout(chatBubbleTimers.get(d.fromId));chatBubbleTimers.delete(d.fromId);activeChatBubbles.delete(d.fromId);if(d.fromId===me)$('myChatBubble')?.classList.add('hidden');else [...$('seats').children].find(x=>x.dataset.pid===d.fromId)?.querySelector('.bubble')?.classList.add('hidden')});
socket.on('player:poked',d=>{playFx('poke');const seats=[...$('seats').children],from=seats.find(x=>x.dataset.pid===d.fromId),target=seats.find(x=>x.dataset.pid===d.targetId);const source=from?.querySelector('.avatar-img'),dest=d.targetId===me?document.querySelector('.my-area .my-title'):target?.querySelector('.avatar-wrap');if(source&&dest){const a=source.getBoundingClientRect(),b=dest.getBoundingClientRect(),fly=source.cloneNode(true);fly.className='poke-flyer';fly.style.left=(a.left+a.width/2-25)+'px';fly.style.top=(a.top+a.height/2-25)+'px';document.body.append(fly);const dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2);const anim=fly.animate([{transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.42) rotate(360deg)`,opacity:.9}],{duration:620,easing:'cubic-bezier(.2,.8,.2,1)'});anim.onfinish=()=>fly.remove()}if(target){const bubble=target.querySelector('.bubble');if(bubble){bubble.textContent='👉 '+d.emoji;bubble.classList.remove('hidden');clearTimeout(bubble.timer);bubble.timer=setTimeout(()=>bubble.classList.add('hidden'),2600)}target.classList.remove('is-poked');void target.offsetWidth;target.classList.add('is-poked');setTimeout(()=>target.classList.remove('is-poked'),850)}if(d.targetId===me){const own=document.querySelector('.my-area');if(own){own.classList.remove('is-poked-self');void own.offsetWidth;own.classList.add('is-poked-self');setTimeout(()=>own.classList.remove('is-poked-self'),850)}toast(`${d.fromName} vừa chọc bạn!`)}});
$('chatFab').onclick=()=>{$('chatPanel').classList.remove('hidden');$('chatInput').focus()};
// V95: delegated quick-chat handling survives room/UI re-renders and prevents accidental form submission.
document.addEventListener('click',e=>{const b=e.target.closest('.quick-chat button');if(!b)return;e.preventDefault();e.stopPropagation();const message=(b.dataset.message||b.textContent||'').trim();if(!message)return;if(!socket.connected)return toast('Mất kết nối. Đang chờ kết nối lại…');socket.emit('chat:send',{message});});
$('chatClose').onclick=()=>$('chatPanel').classList.add('hidden');$('chatForm').onsubmit=e=>{e.preventDefault();const message=$('chatInput').value.trim();if(message){if(!socket.connected)toast('Mất kết nối. Đang chờ kết nối lại…');else socket.emit('chat:send',{message})}$('chatInput').value=''};
// Chat bubbles are driven only by live room events. Never replay old room-state chat on unrelated updates.
const chatBubbleTimers=new Map(),activeChatBubbles=new Map();
function paintChatBubble(playerId,item){
 const node=playerId===me?$('myChatBubble'):[...$('seats').children].find(x=>x.dataset.pid===playerId)?.querySelector('.bubble');
 if(!node)return false;
 node.textContent=item.message;node.classList.remove('emoji-bubble','hidden');
 return true;
}
function showChatBubble(d){
 if(!d?.playerId||!d.message)return;
 const expiresAt=Date.now()+7000,item={message:String(d.message).slice(0,100),expiresAt};
 activeChatBubbles.set(d.playerId,item);
 // Paint after the browser has completed any simultaneous seat DOM rebuild.
 requestAnimationFrame(()=>{if(activeChatBubbles.get(d.playerId)===item)paintChatBubble(d.playerId,item)});
 clearTimeout(chatBubbleTimers.get(d.playerId));
 chatBubbleTimers.set(d.playerId,setTimeout(()=>{
  if(activeChatBubbles.get(d.playerId)!==item)return;
  activeChatBubbles.delete(d.playerId);
  const node=d.playerId===me?$('myChatBubble'):[...$('seats').children].find(x=>x.dataset.pid===d.playerId)?.querySelector('.bubble');
  node?.classList.add('hidden');
 },7000));
}
function restoreActiveChatBubbles(){
 for(const [playerId,item] of activeChatBubbles){
  if(item.expiresAt<=Date.now()){activeChatBubbles.delete(playerId);continue}
  paintChatBubble(playerId,item);
 }
}
socket.on('chat:message',d=>{if(room){room.chat=Array.isArray(room.chat)?room.chat:[];room.chat.push(d);room.chat=room.chat.slice(-30)}addMessage(d)});
socket.on('chat:bubble',showChatBubble);
socket.on('goat:chat',d=>{if(d?.message)goatSay(d.message,4800)});
function renderMessages(a){$('messages').innerHTML='';a.forEach(addMessage)}function addMessage(d){const e=document.createElement('div');e.className='message';const b=document.createElement('b');b.textContent=d.name+': ';e.append(b,document.createTextNode(d.message));$('messages').append(e);$('messages').scrollTop=$('messages').scrollHeight}
function showUnoCelebration(d){const layer=document.createElement('div');layer.className='uno-celebration';layer.innerHTML='<div class="uno-celebration-text">UNO!</div><div class="uno-celebration-caption"></div>';layer.querySelector('.uno-celebration-caption').textContent=(d?.name||'Người chơi')+' hô UNO!';document.body.append(layer);for(let i=0;i<8;i++){const spark=document.createElement('i');spark.className='uno-spark';spark.style.setProperty('--a',(i*45)+'deg');layer.append(spark)}playFx('win');setTimeout(()=>layer.remove(),2300)}
socket.on('game:finished',d=>{playFx(d.winnerId===me?'win':'lose');goatEffect('goat-react-win',2800);goatSay('🔥');if(d.series?.status==='complete'||d.series?.status==='tiebreak'){$('resultModal').classList.add('hidden');return}$('winnerText').textContent=d.winner+' CHIẾN THẮNG!';$('newGame').classList.remove('hidden');$('resultModal').classList.remove('hidden');if(d.series?.status==='playing')$('newGame').textContent=`CHIA VÁN ${d.series.currentRound}/${d.series.totalRounds}`;else $('newGame').textContent='CHƠI VÁN MỚI'});$('newGame').onclick=()=>{if(!isHost)return toast('Chỉ chủ phòng mới được mở ván mới.');if(room?.series?.status==='tiebreak'||room?.series?.status==='complete')return toast('Loạt ván đã kết thúc.');socket.emit('game:start');$('resultModal').classList.add('hidden')};$('closeResult').onclick=()=>$('resultModal').classList.add('hidden');

// Voice Chat WebRTC mesh (tối đa 6 người/phòng). Mic mặc định tắt; nghe mặc định bật.
let voiceMicOn=false,voiceListenOn=true,localVoiceStream=null;const voicePeers=new Map(),remoteAudio=new Map();
const rtcConfig={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
function voicePeer(peerId){let pc=voicePeers.get(peerId);if(pc)return pc;pc=new RTCPeerConnection(rtcConfig);voicePeers.set(peerId,pc);
 pc.onicecandidate=e=>{if(e.candidate)socket.emit('voice:signal',{targetId:peerId,candidate:e.candidate})};
 pc.onnegotiationneeded=async()=>{try{if(pc.signalingState!=='stable')return;await pc.setLocalDescription();socket.emit('voice:signal',{targetId:peerId,description:pc.localDescription})}catch(e){console.warn('voice renegotiation',e)}};
 pc.ontrack=e=>{let audio=remoteAudio.get(peerId);if(!audio){audio=document.createElement('audio');audio.autoplay=true;audio.playsInline=true;audio.dataset.peer=peerId;document.body.append(audio);remoteAudio.set(peerId,audio)}audio.srcObject=e.streams[0];audio.muted=!voiceListenOn;audio.play().catch(()=>{})};
 pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState)){pc.close();voicePeers.delete(peerId);const audio=remoteAudio.get(peerId);if(audio){audio.remove();remoteAudio.delete(peerId)}}};
 if(localVoiceStream) localVoiceStream.getTracks().forEach(t=>pc.addTrack(t,localVoiceStream));
 return pc;
}
async function voiceOffer(peer){if(!room||!peer.connected||peer.id===me||me>peer.id)return;const pc=voicePeer(peer.id);if(pc.signalingState!=='stable'||pc.localDescription)return;try{const offer=await pc.createOffer();await pc.setLocalDescription(offer);socket.emit('voice:signal',{targetId:peer.id,description:pc.localDescription})}catch(e){console.warn('voice offer',e)}}
function syncVoicePeers(){if(!room||!me)return;room.players.filter(p=>p.connected&&p.id!==me&&(voiceMicOn||p.voiceEnabled)).forEach(voiceOffer)}
async function setVoiceMic(on){if(on===voiceMicOn)return;if(on){try{localVoiceStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});voiceMicOn=true;for(const [id,pc] of voicePeers){const sender=pc.getSenders().find(x=>x.track?.kind==='audio');const track=localVoiceStream.getAudioTracks()[0];if(sender)await sender.replaceTrack(track);else pc.addTrack(track,localVoiceStream)}syncVoicePeers();toast('Micro đã bật. Mọi người trong phòng có thể nghe bạn.')}catch(e){voiceMicOn=false;toast(e.name==='NotAllowedError'?'Bạn chưa cấp quyền micro. Hãy cho phép micro trong trình duyệt.':'Không thể bật micro trên thiết bị này.');return}}else{voiceMicOn=false;if(localVoiceStream){localVoiceStream.getTracks().forEach(t=>t.stop());localVoiceStream=null}for(const pc of voicePeers.values()){const sender=pc.getSenders().find(x=>x.track?.kind==='audio');if(sender)try{await sender.replaceTrack(null)}catch{}}toast('Đã tắt micro.')};$('voiceMic').classList.toggle('voice-on',voiceMicOn);$('voiceMic').textContent=voiceMicOn?'🎙️':'🔇';socket.emit('voice:status',{enabled:voiceMicOn})}
function setVoiceListen(on){voiceListenOn=on;for(const audio of remoteAudio.values()){audio.muted=!on;if(on)audio.play().catch(()=>{})}$('voiceListen').classList.toggle('voice-on',on);$('voiceListen').textContent=on?'🎧':'🔕';toast(on?'Đang bật nghe giọng nói trong phòng.':'Đã tắt nghe giọng nói.')}
$('voiceMic').onclick=()=>setVoiceMic(!voiceMicOn);$('voiceListen').onclick=()=>setVoiceListen(!voiceListenOn);
socket.on('room:state',s=>{room=s;renderRoom();renderBau(s);const multi=!!(s.gameMode&&s.gameMode!=='uno');$('baucuaPanel')?.classList.toggle('hidden',s.gameMode!=='baucua');document.querySelector('.table-area')?.classList.toggle('baucua-active',s.gameMode==='baucua');$('changeGameBtn')?.classList.toggle('hidden',multi);$('returnUnoBtn')?.classList.toggle('hidden',!multi);if(s.modeVote)renderModeVote(s.modeVote);else if(!activeModeVote)$('modeVoteModal')?.classList.add('hidden');syncVoicePeers();scheduleGoatAutoChat()});
socket.on('voice:signal',async d=>{try{const pc=voicePeer(d.fromId);if(d.description){if(d.description.type==='offer'&&pc.signalingState!=='stable'){try{await pc.setLocalDescription({type:'rollback'})}catch{}}await pc.setRemoteDescription(d.description);if(d.description.type==='offer'){const answer=await pc.createAnswer();await pc.setLocalDescription(answer);socket.emit('voice:signal',{targetId:d.fromId,description:pc.localDescription})}}else if(d.candidate){await pc.addIceCandidate(d.candidate)}}catch(e){console.warn('voice signal',e)}});
window.addEventListener('pagehide',()=>{if(localVoiceStream)localVoiceStream.getTracks().forEach(t=>t.stop());voicePeers.forEach(pc=>pc.close())});

// Nhạc nền MP3 do chủ phòng cung cấp; chỉ phát sau thao tác chạm của người dùng.
let audioCtx=null,musicOn=false,fxOn=true;const bgMusic=new Audio('/assets/nhac-tet-nen.mp3');bgMusic.loop=true;bgMusic.preload='none';bgMusic.volume=.88;
function audio(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx}
function tone(freq,duration=.12,wave='sine',volume=.12,delay=0){if(!fxOn)return;const c=audio(),o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.value=freq;g.gain.setValueAtTime(.0001,c.currentTime+delay);g.gain.exponentialRampToValueAtTime(volume,c.currentTime+delay+.015);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+delay+duration);o.connect(g);g.connect(c.destination);o.start(c.currentTime+delay);o.stop(c.currentTime+delay+duration+.03)}
function playFx(type){if(!fxOn)return;const seq={play:[[520,.09],[760,.1]],draw:[[330,.08],[440,.1]],turn:[[880,.15]],poke:[[660,.08],[990,.12],[780,.1]],win:[[523,.16],[659,.16],[784,.2],[1046,.38]],lose:[[392,.2],[330,.25],[262,.4]]};(seq[type]||[]).forEach((n,i)=>tone(n[0],n[1],'triangle',type==='win'?.16:.09,i*.11));}
function setMusic(on){musicOn=on;$('musicToggle').textContent=on?'♫':'♪';if(on){bgMusic.play().catch(()=>{musicOn=false;$('musicToggle').textContent='♪';toast('Chạm lại nút nhạc để phát nhạc nền.');});}else{bgMusic.pause();}}
$('musicToggle').onclick=()=>setMusic(!musicOn);$('fxToggle').onclick=()=>{fxOn=!fxOn;$('fxToggle').textContent=fxOn?'🔊':'🔇';if(fxOn){audio();playFx('turn')}};

function showRoomQR(code){const modal=$('qrModal');if(!modal)return;$('game').classList.add('qr-open');$('qrCodeText').textContent=code;const link=`${location.origin}/?room=${encodeURIComponent(code)}`;$('qrInviteLink').textContent=link;$('qrInviteLink').href=link;modal.classList.remove('hidden');fetch(`/api/room/${encodeURIComponent(code)}/qr`).then(r=>r.json()).then(d=>{if(d.qr)$('roomQrImage').src=d.qr;else toast(d.error||'Không tạo được QR')}).catch(()=>toast('Không tải được mã QR.'))} $('qrClose').onclick=()=>{$('qrModal').classList.add('hidden');$('game').classList.remove('qr-open');history.replaceState(null,'',`/?room=${encodeURIComponent(roomCode||'')}&host=${encodeURIComponent(hostId||'')}`)};
async function loadBoard(){try{const r=await fetch('/api/leaderboard'),a=await r.json();$('leaderboard').innerHTML=a.length?a.map((p,i)=>`<div>${i+1}. ${esc(p.name)} <b>${p.wins} 🏆</b></div>`).join(''):'Thêm PostgreSQL để lưu bảng thành tích lâu dài.'}catch{$('leaderboard').textContent='Chưa tải được bảng xếp hạng.'}}loadBoard();

// Hoa mai rơi nhẹ để tạo không khí Tết mà không che thao tác.
(function addPetals(){const layer=document.createElement('div');layer.className='petal-layer';document.body.append(layer);for(let i=0;i<9;i++){const p=document.createElement('span');p.className='petal';p.textContent='🌼';p.style.left=(Math.random()*100)+'%';p.style.animationDelay=(-Math.random()*18)+'s';p.style.animationDuration=(14+Math.random()*10)+'s';p.style.fontSize=(10+Math.random()*10)+'px';layer.append(p)}})();

// Pháo hoa đồng bộ cho tất cả người chơi trong phòng.
function showFireworks(){const layer=document.createElement('div');layer.className='fireworks-layer';document.body.append(layer);for(let k=0;k<7;k++){const burst=document.createElement('i');burst.className='firework';burst.style.left=(8+Math.random()*84)+'%';burst.style.top=(8+Math.random()*65)+'%';burst.style.setProperty('--delay',(Math.random()*.5)+'s');layer.append(burst)}setTimeout(()=>layer.remove(),2600)}
$('fireworksBtn').onclick=()=>{if(!me)return toast('Vào phòng rồi mới bắn pháo hoa nhé.');socket.emit('room:fireworks')};socket.on('room:fireworks',showFireworks);
$('resetRoundBtn').onclick=()=>{if(!isHost)return toast('Chỉ chủ phòng được đặt lại ván.');if(!room||room.players.length<2)return toast('Cần ít nhất 2 người trong phòng.');if(confirm('Chia lại ván hiện tại? Điểm xếp hạng chung của chủ phòng và mọi người sẽ được giữ nguyên.'))socket.emit('game:reset-round')};socket.on('game:round-reset',d=>{toast(`Đã chia lại ván! Điểm xếp hạng được giữ nguyên.`);$('resultModal').classList.add('hidden')});
$('leaderBtn').onclick=()=>{document.body.append($('leaderModal'));if(!room||!room.players?.length)return toast('Chưa có người chơi trong phòng.');renderRoomLeaderboard();$('leaderModal').classList.remove('hidden')};$('leaderClose').onclick=()=> $('leaderModal').classList.add('hidden');$('seriesSetupOpen').onclick=()=>{if(!isHost)return toast('Chỉ chủ phòng được thiết lập loạt ván.');$('leaderModal').classList.add('hidden');$('seriesSetupModal').classList.remove('hidden')};$('seriesSetupClose').onclick=()=>$('seriesSetupModal').classList.add('hidden');document.querySelectorAll('[data-rounds]').forEach(b=>b.onclick=()=>{$('customRounds').value=b.dataset.rounds});$('seriesStart').onclick=()=>{if(!isHost)return toast('Chỉ chủ phòng được thiết lập loạt ván.');const rounds=Number($('customRounds').value);if(!Number.isInteger(rounds)||rounds<1||rounds>30)return toast('Số ván hợp lệ từ 1 đến 30.');socket.emit('series:start',{rounds});$('seriesSetupModal').classList.add('hidden')};function renderRoomLeaderboard(){const a=[...room.players].sort((x,y)=>(y.wins||0)-(x.wins||0)||String(x.name).localeCompare(String(y.name),'vi'));$('roomLeaderboard').innerHTML=a.map((p,i)=>`<div class="rank-row ${p.id===me?'is-me':''}"><span class="rank-number">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</span><img src="/assets/zodiac-${/^(ty|suu|dan|mao|thin|ti|ngo|mui|than|dau|tuat|hoi)$/.test(p.avatarKey||'')?p.avatarKey:'ty'}.png" alt=""><b>${esc(p.name)}${p.host?' 👑':''}</b><strong>${p.wins||0} 🏆</strong></div>`).join('')}
// Chim én GIF bay từng con, cách nhau một nhịp để không chồng lấp.
(function flySwallows(){function fly(){const bird=document.createElement('img');bird.src='/assets/chim-en.gif';bird.alt='Chim én đang bay';bird.className='flying-swallow';document.body.append(bird);bird.addEventListener('animationend',()=>bird.remove(),{once:true});}fly();setInterval(fly,7200)})();

socket.on('series:started',d=>toast(`Bắt đầu loạt ${d.totalRounds} ván!`));
socket.on('series:tiebreak-start',d=>{ $('rpsPrompt').textContent=`${d.players.map(x=>x.name).join(' và ')} đang bằng điểm. Hai người hãy chọn cùng lúc.`;$('rpsStatus').textContent='Chọn búa, lá hoặc kéo.';$('rpsModal').classList.remove('hidden');document.querySelectorAll('[data-rps]').forEach(b=>{b.disabled=false;b.classList.remove('selected')})});
socket.on('series:tiebreak-next',d=>{ $('rpsPrompt').textContent=`${d.players.map(x=>x.name).join(' và ')} tiếp tục oẳn tù tì.`;$('rpsStatus').textContent='Chọn búa, lá hoặc kéo.';document.querySelectorAll('[data-rps]').forEach(b=>{b.disabled=false;b.classList.remove('selected')})});
socket.on('series:tiebreak-progress',d=>{$('rpsStatus').textContent=`Đã có ${d.chosen}/${d.total} người chọn.`});
socket.on('series:tiebreak-result',d=>{if(d.tie){$('rpsStatus').textContent='Hòa! Hai người chọn lại nhé.';document.querySelectorAll('[data-rps]').forEach(b=>{b.disabled=false;b.classList.remove('selected')})}});
document.querySelectorAll('[data-rps]').forEach(b=>b.onclick=()=>{socket.emit('series:rps-choice',{choice:b.dataset.rps});b.disabled=true;b.classList.add('selected');$('rpsStatus').textContent='Đã chọn. Đang chờ người còn lại…'});
socket.on('series:complete',d=>{ $('rpsModal').classList.add('hidden');$('resultModal').classList.add('hidden');$('seriesChampion').textContent=`🏆 ${d.championName} VÔ ĐỊCH!`;$('seriesFinalStandings').innerHTML=(d.standings||[]).map((p,i)=>`<div class="rank-row ${p.id===me?'is-me':''}"><span class="rank-number">${i+1}</span><b>${esc(p.name)}</b><strong>${p.wins} 🏆</strong></div>`).join('');$('seriesResultModal').classList.remove('hidden')});$('seriesResultClose').onclick=()=>$('seriesResultModal').classList.add('hidden');


// V139 — server-authoritative unanimous vote for in-table game switching.
let activeModeVote=null, myModeVoteSent=false;
const modeNames={uno:'UNO Tết',xilat:'Xì Lát Online',baucua:'Bầu Cua Tôm Cá'};
function renderModeVote(v){activeModeVote=v;$('modeVoteTitle').textContent=`ĐỔI SANG ${modeNames[v.game]||'TRÒ CHƠI'}?`;$('modeVoteInfo').textContent=`${v.requestedByName||'Một người chơi'} đề nghị đổi trò. Cần tất cả ${v.eligible.length} người đồng ý trong 30 giây.`;const yes=Object.values(v.votes||{}).filter(Boolean).length;$('modeVotePlayers').innerHTML=v.eligible.map(p=>{const vote=Object.prototype.hasOwnProperty.call(v.votes||{},p.id)?(v.votes[p.id]?'ĐỒNG Ý':'KHÔNG ĐỒNG Ý'):'CHƯA BỎ PHIẾU';return `<div class="mode-vote-row"><b>${esc(p.name)}${p.id===me?' (Bạn)':''}</b><span>${vote}</span></div>`}).join('')+`<p class="mode-vote-count">Đã đồng ý: ${yes}/${v.eligible.length}</p>`;$('modeVoteYes').disabled=!!v.votes?.[me];$('modeVoteNo').disabled=!!v.votes?.[me];$('modeVoteModal').classList.remove('hidden')}
$('changeGameBtn')?.addEventListener('click',()=>{if(!room)return;if(room.gameMode&&room.gameMode!=='uno')return toast('Bàn đang chơi '+modeNames[room.gameMode]+'.');$('modeSelectModal').classList.remove('hidden')});
$('modeSelectClose')?.addEventListener('click',()=>$('modeSelectModal').classList.add('hidden'));
$('requestXilat')?.addEventListener('click',()=>toast('Xì Lát đang được hoàn thiện; hiện chưa mở để tránh vào màn hình chưa có luật chơi.'));
$('requestBaucua')?.addEventListener('click',()=>{socket.emit('mode:request',{game:'baucua'});$('modeSelectModal').classList.add('hidden')});
$('modeVoteYes')?.addEventListener('click',()=>{if(!activeModeVote)return;socket.emit('mode:vote',{id:activeModeVote.id,agree:true});$('modeVoteYes').disabled=true;$('modeVoteNo').disabled=true});
$('modeVoteNo')?.addEventListener('click',()=>{if(!activeModeVote)return;socket.emit('mode:vote',{id:activeModeVote.id,agree:false});$('modeVoteYes').disabled=true;$('modeVoteNo').disabled=true});
$('modeVoteClose')?.addEventListener('click',()=>{$('modeVoteModal').classList.add('hidden')});
$('returnUnoBtn')?.addEventListener('click',()=>socket.emit('mode:return-uno'));
socket.on('mode:vote-start',renderModeVote);
socket.on('mode:vote-result',d=>{activeModeVote=null;$('modeVoteModal').classList.add('hidden');toast(d.message||(d.passed?'Đã chuyển trò.':'Không chuyển trò.'))});
socket.on('mode:changed',d=>toast(d.message||'Đã đổi trò.'));

// V140 — shared server-authoritative Bầu Cua round (no wagers or redeemable rewards).
const animalNames={bau:'Bầu',cua:'Cua',tom:'Tôm',ca:'Cá',ga:'Gà',nai:'Nai'};const animalEmoji={bau:'🍐',cua:'🦀',tom:'🦐',ca:'🐟',ga:'🐓',nai:'🦌'};let myBauPick=null;
function renderBau(s){if(!s?.baucua||s.gameMode!=='baucua')return;const b=s.baucua;$('baucuaRound').textContent=`Lượt ${b.round} · ${b.phase==='pick'?'Chọn một linh vật':'Kết quả'}`;document.querySelectorAll('[data-animal]').forEach(x=>{x.classList.toggle('selected',b.picks?.[me]===x.dataset.animal);x.disabled=b.phase!=='pick'});$('baucuaStatus').textContent=b.phase==='pick'?`Đã chọn: ${b.picks?.[me]?animalNames[b.picks[me]]:'chưa chọn'} · ${Object.keys(b.picks||{}).length}/${(s.players||[]).filter(p=>p.connected).length} người đã chọn.`:'Kết quả đã được công bố cho cả bàn.';$('baucuaDice').textContent=b.results?.map(x=>animalEmoji[x]).join('　')||'🎲　🎲　🎲';$('baucuaRoll').classList.toggle('hidden',b.phase!=='pick');$('baucuaRoll').disabled=Object.keys(b.picks||{}).length<(s.players||[]).filter(p=>p.connected).length;$('baucuaNext').classList.toggle('hidden',b.phase!=='result');}
document.querySelectorAll('[data-animal]').forEach(btn=>btn.addEventListener('click',()=>{if(room?.gameMode!=='baucua')return;myBauPick=btn.dataset.animal;socket.emit('baucua:pick',{animal:myBauPick})}));$('baucuaRoll')?.addEventListener('click',()=>socket.emit('baucua:roll'));$('baucuaNext')?.addEventListener('click',()=>socket.emit('baucua:next'));socket.on('baucua:result',d=>{const faces=d.dice.map(x=>animalEmoji[x]||'🎲');$('baucuaDice').textContent=faces.join('　');const mine=d.picks?.[me];const hits=d.dice.filter(x=>x===mine).length;$('baucuaStatus').textContent=mine?`Bạn chọn ${animalNames[mine]} · xuất hiện ${hits} lần.`:'Kết quả đã mở!';playFx('win')});
