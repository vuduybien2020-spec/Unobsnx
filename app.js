const socket=io(),$=id=>document.getElementById(id);
let xiHand=[],xiScore=0,modeVoteLocal=null;
function ensureMultiGamePanel(){let panel=$('multiGamePanel');if(panel)return panel;panel=document.createElement('section');panel.id='multiGamePanel';panel.className='multi-game-panel hidden';return panel}
function ensureGameTabs(mode){const nav=$('gameModeTabs');if(nav)nav.remove();return null}
function formatBalanceK(value){const n=Math.max(0,Number(value)||0);return `${Math.round(n/1000).toLocaleString('vi-VN')}K`}
function playerBalance(player){const n=Number(player?.balance);return Number.isFinite(n)?n:1000000}
function bauArt(key){return `<img class="bau-animal-art" src="/assets/games/bau-${key}.svg" alt="${({bau:'Bầu',cua:'Cua',tom:'Tôm',ca:'Cá',ga:'Gà',nai:'Nai'})[key]}">`}
function ensureGameLauncher(){let b=$('gameLauncher');if(!b){const game=$('game');b=document.createElement('button');b.id='gameLauncher';b.className='game-launcher';b.type='button';b.innerHTML='<span class="launcher-gamepad" aria-hidden="true">🎮</span>';b.title='Chọn trò chơi';b.setAttribute('aria-label','Mở danh sách trò chơi');(game?.querySelector('.head-tools')||game?.querySelector('.game-heading'))?.append(b);b.addEventListener('click',()=>{const pop=ensureGamePicker();pop.classList.toggle('hidden');b.setAttribute('aria-expanded',String(!pop.classList.contains('hidden')))});}const tools=$('game')?.querySelector('.head-tools');if(tools&&b.parentElement!==tools)tools.append(b);ensureGamePicker();return b}
function ensureSoundTray(){const heading=$('game')?.querySelector('.game-heading'),tools=heading?.querySelector('.head-tools');if(!tools)return;let tray=$('soundTray'),toggle=$('soundTrayToggle');if(!toggle){toggle=document.createElement('button');toggle.id='soundTrayToggle';toggle.type='button';toggle.className='icon-tool sound-tray-toggle';toggle.textContent='🔊';toggle.title='Âm thanh';toggle.setAttribute('aria-expanded','false');tools.insertBefore(toggle,$('musicToggle'));tray=document.createElement('div');tray.id='soundTray';tray.className='sound-tray hidden';tray.append($('musicToggle'),$('voiceMic'),$('voiceListen'),$('fxToggle'));tools.insertBefore(tray,toggle.nextSibling);toggle.addEventListener('click',()=>{tray.classList.toggle('hidden');toggle.setAttribute('aria-expanded',String(!tray.classList.contains('hidden')))});}else{tray=$('soundTray');if(tray&&tray.parentElement!==tools)tools.append(tray)}if($('gameLauncher')&&toggle.previousElementSibling!==$('gameLauncher'))tools.insertBefore(toggle,$('gameLauncher').nextSibling);}
function ensureGamePicker(){let menu=$('gamePicker');if(menu)return menu;menu=document.createElement('div');menu.id='gamePicker';menu.className='game-picker hidden';menu.setAttribute('role','menu');menu.setAttribute('aria-label','Chọn trò chơi');menu.innerHTML=[['uno','🃏','UNO Tết'],['xilat','♠️','Xì Dách'],['baucua','🎲','Bầu Cua'],['caro','❌','Caro']].map(([m,i,t])=>`<button type="button" role="menuitem" data-pick-game="${m}">${i} ${t}</button>`).join('');$('game')?.querySelector('.game-heading')?.append(menu);menu.addEventListener('click',e=>{const btn=e.target.closest('[data-pick-game]');if(!btn)return;const game=btn.dataset.pickGame;menu.classList.add('hidden');$('gameLauncher')?.setAttribute('aria-expanded','false');if(game==='uno')socket.emit('mode:return-uno');else socket.emit('mode:request',{game})});return menu}
function xiCard(c){if(!c)return '<span class="xi-card xi-card-back"><img src="/assets/games/xidach-card-back.png" alt="Lá bài úp" draggable="false"></span>';const red=c.suit==='♥'||c.suit==='♦';return `<span class="xi-card ${red?'red':''}"><b>${esc(c.rank)}</b><i>${esc(c.suit)}</i></span>`}
function renderMultiGame(){
 if(!room)return;
 const panel=ensureMultiGamePanel(),mode=room.gameMode||'uno',active=mode!=='uno';
 const game=$('game'),tableCenter=game?.querySelector('.table-center'),heading=game?.querySelector('.game-heading');ensureGameTabs(mode);
 game.classList.toggle('multi-mode',active);game.classList.toggle('xilat-active',mode==='xilat');game.classList.toggle('hide-goat-multigame',active);game.classList.toggle('caro-duel-active',mode==='caro'&&room.caro?.mode==='duel');
 if(active){if(panel.parentElement!==game)game.append(panel);panel.classList.remove('hidden')}
 else{if(heading&&panel.parentElement!==heading.parentElement)heading.after(panel);panel.classList.add('hidden')}
 ensureGameLauncher().classList.remove('hidden');ensureSoundTray();
 const voteHtml=room.modeVote?`<div class="xi-vote"><b>Đề nghị chuyển sang ${({xilat:'Xì Dách',baucua:'Bầu Cua',caro:'Caro'})[room.modeVote.game]||'trò chơi'}</b><p>Đồng ý: ${Object.values(room.modeVote.votes||{}).filter(Boolean).length}/${room.modeVote.eligible?.length||room.modeVote.eligibleIds?.length||0}</p><button id="xiVoteYes">ĐỒNG Ý</button><button id="xiVoteNo">TỪ CHỐI</button></div>`:'';
 let voteOverlay=game.querySelector('#modeVoteOverlay');if(!voteOverlay){voteOverlay=document.createElement('div');voteOverlay.id='modeVoteOverlay';voteOverlay.className='mode-vote-overlay';game.append(voteOverlay)}voteOverlay.innerHTML=voteHtml;voteOverlay.classList.toggle('hidden',!room.modeVote);voteOverlay.querySelector('#xiVoteYes')?.addEventListener('click',()=>socket.emit('mode:vote',{id:room.modeVote.id,agree:true}));voteOverlay.querySelector('#xiVoteNo')?.addEventListener('click',()=>socket.emit('mode:vote',{id:room.modeVote.id,agree:false}));
 if(mode==='uno'){
  panel.innerHTML=`<div class="multi-game-lobby"><b>🎮 CHỌN TRÒ CHƠI</b><button data-game="xilat"><img src="/assets/games/xidach.svg" alt=""> XÌ DÁCH</button><button data-game="baucua"><img src="/assets/games/baucua.svg" alt=""> BẦU CUA</button><button data-game="caro"><img src="/assets/games/caro.svg" alt=""> CARO</button></div>`;
  panel.querySelectorAll('[data-game]').forEach(btn=>btn.addEventListener('click',()=>socket.emit('mode:request',{game:btn.dataset.game})));
  return;
 }
 panel.classList.remove('hidden');
 if(mode==='caro'){
  const c=room.caro||{},board=c.board||Array.from({length:15},()=>Array(15).fill(null));
  const cells=board.map((row,r)=>row.map((v,col)=>`<button aria-label="Ô ${r+1}, ${col+1}${v?`, đội ${v}`:''}" class="caro-cell ${v||''} ${c.lastMove?.row===r&&c.lastMove?.col===col?'last':''}" data-row="${r}" data-col="${col}" ${c.phase!=='playing'||v?'disabled':''}>${v?`<span class="caro-stone ${v}" aria-hidden="true">${v==='X'?'✕':'●'}</span>`:''}</button>`).join('')).join('');
  const roster=team=> (c.teams?.[team]||[]).map(pid=>esc(room.players.find(p=>p.id===pid)?.name||'')).join(', ')||'Chưa có người';
  const xName=room.players.find(p=>p.id===c.teams?.X?.[0])?.name||'X',oName=room.players.find(p=>p.id===c.teams?.O?.[0])?.name||'O';
  const score=c.score||{X:0,O:0,draws:0};const history=(c.history||[]).slice(-5).reverse();
  panel.innerHTML=`${voteHtml}${c.phase==='setup'?`<div class="caro-setup">${c.mode==='duel'&&c.roundRobin?.length?`<b>THÁCH ĐẤU 1 ĐỐI 1</b><p>Chọn đối thủ đang hiển thị để bắt đầu.</p>${c.pendingChallenge?`<p>Đang chờ ${esc(room.players.find(p=>p.id===c.pendingChallenge.to)?.name||'đối thủ')} phản hồi.</p>`:''}`:`<b>Chọn chế độ Caro</b><button id="caroDuel">1 ĐẤU 1</button><button id="caroTeam">ĐẤU ĐỘI</button><p>1 đấu 1: hai người chơi đối đầu trực tiếp.</p>`}</div>`:`<div class="caro-duel-head"><b>${esc(xName)} <span>${score.X||0}</span></b><i>VS</i><b>${esc(oName)} <span>${score.O||0}</span></b><small>Hòa: ${score.draws||0} · Ván ${c.history?.length||0}</small></div><div class="caro-board caro-board-fixed ${c.phase==='finished'?'finished':''}">${cells}</div>${c.phase==='finished'?`<div class="caro-finished-tools"><b>${c.winner?`Đội ${c.winner} thắng!`:'Ván hòa!'}</b><button id="caroAgain">ĐẤU LẠI NGAY</button></div>`:''}<div class="caro-history">${history.map(h=>`<span>${h.winner?`Ván ${h.round}: ${h.winner==='X'?esc(xName):esc(oName)} thắng`:`Ván ${h.round}: Hòa`}</span>`).join('')}</div>`}`;
  panel.querySelector('#caroDuel')?.addEventListener('click',()=>socket.emit('caro:setup',{mode:'duel'}));panel.querySelector('#caroTeam')?.addEventListener('click',()=>socket.emit('caro:setup',{mode:'team'}));panel.querySelectorAll('.caro-cell:not(:disabled)').forEach(b=>b.addEventListener('click',()=>{playGameSfx('tap');socket.emit('caro:move',{row:Number(b.dataset.row),col:Number(b.dataset.col)})}));panel.querySelector('#caroAgain')?.addEventListener('click',()=>socket.emit('caro:rematch'));return;
 }
 if(mode==='baucua'){
  const b=room.baucua||{},names={bau:'BẦU',cua:'CUA',tom:'TÔM',ca:'CÁ',ga:'GÀ',nai:'NAI'},icons={bau:bauArt('bau'),cua:bauArt('cua'),tom:bauArt('tom'),ca:bauArt('ca'),ga:bauArt('ga'),nai:bauArt('nai')};
  const picks=Object.entries(b.picks||{}).map(([pid,a])=>{const pl=room.players.find(z=>z.id===pid);return `<span class="xi-players"><b>${esc(pl?.name||'Người chơi')}</b>: ${icons[a]||''} ${names[a]||''} · ${formatBalanceK(Number(b.bets?.[pid]||10000))}</span>`}).join('');
  panel.innerHTML=`<div class="bau-board"><div class="bau-animals">${Object.entries(icons).map(([k,ic])=>`<button class="bau-animal ${(b.picks||{})[me]===k?'selected':''}" data-animal="${k}" ${b.phase!=='pick'?'disabled':''}>${ic}<b>${names[k]}</b></button>`).join('')}</div>${b.phase==='pick'?`<button type="button" id="bauRoll" class="bau-cover" ${!b.dealerId?'disabled':''} aria-label="Nhấc bát và lắc xúc xắc" title="Bấm để lắc và mở bát"><img src="/assets/games/bau-cover.svg" alt="Bát úp Bầu Cua"></button>`:''}${b.phase==='pick'?`<div class="bau-role-buttons"><button id="bauDealer" ${b.dealerId?'disabled':''}>👑 NHÀ CÁI</button><button type="button" id="bauPlayer">🃏 NGƯỜI CHƠI</button></div>`:`<div class="bau-dice">${(b.results||[]).map(a=>`<span class="bau-die-face" data-result-animal="${a}">${icons[a]||'🎲'}</span>`).join('')}</div><div class="bau-payouts">${Object.entries(b.payouts||{}).map(([pid,x])=>`<p><b>${esc(room.players.find(z=>z.id===pid)?.name||'Người chơi')}</b>: ${x.matches?`Trúng ${x.matches} mặt · ${x.net>0?'+':''}${Number(x.net).toLocaleString('vi-VN')} điểm`:`Trượt · ${Number(x.net).toLocaleString('vi-VN')} điểm`}</p>`).join('')}</div><button id="bauNext">LƯỢT TIẾP THEO</button>`}</div>`;
  panel.querySelector('#bauDealer')?.addEventListener('click',()=>socket.emit('baucua:be-dealer'));panel.querySelector('#bauPlayer')?.addEventListener('click',()=>panel.querySelector('.bau-animals')?.scrollIntoView({block:'nearest',behavior:'smooth'}));panel.querySelectorAll('[data-animal]').forEach(btn=>btn.addEventListener('click',()=>{playGameSfx('tap');socket.emit('baucua:pick',{animal:btn.dataset.animal,bet:myBauBet()})}));
  panel.querySelector('#bauRoll')?.addEventListener('click',()=>{const cover=panel.querySelector('.bau-cover');if(!cover||cover.disabled)return;cover.classList.add('rolling','lifting');playGameSfx('dice');setTimeout(()=>socket.emit('baucua:roll'),420)});
  panel.querySelector('#bauNext')?.addEventListener('click',()=>socket.emit('baucua:next'));
  return;
 }
 const x=room.xilat||{};let html='';
 if(x.phase==='lobby'||!x.phase){html+=`<div class="xi-lobby"><div class="xi-actions"><button id="xiBeDealer" ${x.dealerId&&x.dealerId!==me?'disabled':''}>${x.dealerId===me?'👑 BẮT ĐẦU VÁN':'👑 CHỌN NHÀ CÁI'}</button><button id="xiJoin" ${!x.dealerId||x.dealerId===me?'disabled':''}>🃏 CHỌN NGƯỜI CHƠI</button></div><div class="xi-players">${(x.participants||[]).map(p=>`<span>${esc(p.name)}</span>`).join('')}</div></div>`}
 else{html+=`<div class="xi-table"><div class="xi-dealer"><b>NHÀ CÁI</b><div class="xi-cards">${x.dealerUpcard?xiCard(x.dealerUpcard):''}${x.phase==='settled'?(x.dealerCards||xilatDealerCards||[]).slice(1).map(xiCard).join(''):x.dealerCount>1?'<span class="xi-card hidden-card xi-card-back"><img src="/assets/games/xidach-card-back.png" alt="Lá bài nhà cái đang úp" draggable="false"></span>':''}</div></div><div class="xi-current" aria-label="Trạng thái lượt"></div><div class="xi-own"><b>BÀI CỦA BẠN</b><div class="xi-cards">${xiHand.map(xiCard).join('')}</div>${x.results?.[me]?`<strong>${esc(x.results[me].result)} · ${x.results[me].score} điểm</strong>`:''}</div><div class="xi-actions">${(x.phase==='players'&&x.currentPlayerId===me&&(x.participants||[]).find(p=>p.id===me)?.status==='playing')||(x.phase==='dealer'&&x.dealerId===me)?'<button id="xiHit">RÚT BÀI</button><button id="xiStand">DẰN BÀI / MỞ BÀI</button>':''}${x.phase==='settled'&&x.dealerId===me?'<button id="xiNext">VÁN TIẾP THEO</button>':''}</div>${x.phase==='reveal'&&x.dealerId===me?`<div class="xi-reveal-toolbar"><b>NHÀ CÁI CHỌN MỞ BÀI</b><button type="button" id="xiDealerHitReveal">🎴 NHÀ CÁI RÚT THÊM</button><button type="button" id="xiRevealAll" ${!(x.revealQueue||[]).length?'disabled':''}>MỞ TẤT CẢ</button></div>`:''}<div class="xi-results">${(x.participants||[]).map(p=>`<div><b>${esc(p.name)}</b><span>${p.revealed?(p.cards||[]).map(c=>`${esc(c.rank)}${esc(c.suit)}`).join(' '):p.score==null?'Đang chơi':(p.type||'')+' · '+p.score+' điểm'}</span><em>${x.results?.[p.id]?esc(x.results[p.id].result):esc(p.status)}</em></div>`).join('')}</div></div>`}
 panel.innerHTML=html;
 if(mode==='xilat'&&x.phase==='reveal'){panel.querySelectorAll('.xi-results>div').forEach((row,i)=>{if(row.querySelector('[data-xi-reveal]'))row.classList.add('xi-awaiting-reveal');else row.classList.add('xi-revealed-row')})}
 if(mode==='xilat'&&x.phase!=='lobby'){const mySeat=document.querySelector('.seat.my-seat');const own=panel.querySelector('.xi-own');if(mySeat&&own){own.classList.add('xi-own-at-seat');mySeat.append(own)}}
 const on=(id,fn)=>$(id)?.addEventListener('click',fn);on('xiBeDealer',()=>{if(x.dealerId===me)socket.emit('xilat:start');else socket.emit('xilat:be-dealer')});on('xiJoin',()=>socket.emit('xilat:join'));on('xiStart',()=>socket.emit('xilat:start'));on('xiHit',()=>{playGameSfx('tap');socket.emit('xilat:hit')});on('xiStand',()=>{playGameSfx('tap');socket.emit('xilat:stand')});on('xiNext',()=>socket.emit('xilat:next'));on('xiRevealAll',()=>socket.emit('xilat:reveal-all'));on('xiDealerHitReveal',()=>socket.emit('xilat:dealer-hit-reveal'));panel.querySelectorAll('[data-xi-reveal]').forEach(btn=>btn.addEventListener('click',()=>socket.emit('xilat:reveal-next',{playerId:btn.dataset.xiReveal}))); on('xiVoteYes',()=>socket.emit('mode:vote',{id:room.modeVote.id,agree:true}));on('xiVoteNo',()=>socket.emit('mode:vote',{id:room.modeVote.id,agree:false}));
}
let xilatDealerCards=[];const selectedBauBets={};function myBauBet(){return Number(selectedBauBets[me]||10000)}
function playGameSfx(name){try{const audio=new Audio(`/assets/games/sfx-${name}.wav`);audio.volume=.55;audio.play().catch(()=>{})}catch(_){}}
// V174: lightweight, device-friendly celebration effects shared by the three games.
function gameFxBurst(kind='win',target=null){
 const rect=(target||document.querySelector('#multiGamePanel')||document.querySelector('#game')).getBoundingClientRect();
 const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
 const layer=document.createElement('div');layer.className='game-fx-burst '+kind;layer.setAttribute('aria-hidden','true');
 const symbols=kind==='bau'?['🪙','✨','🍀','🎲','🪙','✨']:kind==='caro'?['⭐','✨','🏆','⭐','✨']:kind==='xi'?['🃏','✨','👑','🪙','✨']:['🪙','✨','🎉','🪙','⭐'];
 symbols.forEach((symbol,i)=>{const p=document.createElement('span');p.textContent=symbol;p.style.setProperty('--fx-x',`${Math.cos(i*Math.PI*2/symbols.length)*Math.min(130,rect.width*.42)}px`);p.style.setProperty('--fx-y',`${Math.sin(i*Math.PI*2/symbols.length)*Math.min(100,rect.height*.34)}px`);p.style.setProperty('--fx-delay',`${i*35}ms`);layer.append(p)});
 layer.style.left=`${cx}px`;layer.style.top=`${cy}px`;document.body.append(layer);setTimeout(()=>layer.remove(),1500);
}
function showCoinShower(anchor){const rect=(anchor||document.querySelector('#multiGamePanel')||document.querySelector('#game')).getBoundingClientRect();const layer=document.createElement('div');layer.className='coin-shower';layer.setAttribute('aria-hidden','true');for(let i=0;i<9;i++){const c=document.createElement('span');c.textContent='🪙';c.style.left=`${Math.max(0,Math.min(100,50+(i-4)*10))}%`;c.style.animationDelay=`${i*55}ms`;layer.append(c)}layer.style.top=`${Math.max(80,rect.top+rect.height*.25)}px`;document.body.append(layer);setTimeout(()=>layer.remove(),1800)}


socket.on('xilat:hand',d=>{xiHand=Array.isArray(d.cards)?d.cards:[];xiScore=Number(d.score)||0;if(d.dealerCards)xilatDealerCards=d.dealerCards;renderMultiGame()});
socket.on('mode:vote-start',d=>{modeVoteLocal=d;toast(`Có đề nghị chuyển sang ${{xilat:'Xì Dách',baucua:'Bầu Cua',caro:'Caro'}[d.game]||'trò chơi'}. Hãy bỏ phiếu.`)});
socket.on('mode:vote-result',d=>{modeVoteLocal=null;toast(d.message||d.reason||'Biểu quyết đã kết thúc.')});
document.querySelectorAll('body > main .modal').forEach(m=>document.body.append(m));let me=null,isHost=false,room=null,hand=[],pendingWild=null,newlyDrawnCardId=null;let playerKey=localStorage.getItem('unoPlayerKey');if(!playerKey){playerKey=crypto.randomUUID();localStorage.setItem('unoPlayerKey',playerKey)}const qs=new URLSearchParams(location.search),roomCode=qs.get('room'),hostId=qs.get('host'),labels={skip:'⛔',reverse:'🔄',draw2:'＋2',wild:'🌈',draw4:'＋4'},avatarFiles={long:'long.png',mai:'mai.png',huy:'huy.png',lan:'lan.png',nam:'nam.png',an:'an.png',minh:'minh.png'};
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
function validName(raw){const name=String(raw||'').normalize('NFC').replace(/\s+/gu,' ').trim();return /^[\p{L}\p{N} _.-]{2,22}$/u.test(name)?name:''}const saved=(()=>{try{return JSON.parse(sessionStorage.getItem('unoJoinPrefs')||'{}')}catch{return {}}})();if(saved.name&&$('name'))$('name').value=saved.name;if(roomCode&&$('code'))$('code').value=roomCode;refreshAvatarChoices(saved.avatarKey);if($('genderChoice')&&saved.gender)$('genderChoice').value=saved.gender;function updateAvatarPreview(){const gender=$('genderChoice')?.value==='female'?'female':'male',key=$('avatarChoice')?.value||'ty',img=$('avatarPreview');if(img)img.src=`/assets/avatar-${gender}-${key}.png`;} $('genderChoice')?.addEventListener('change',updateAvatarPreview);$('avatarChoice')?.addEventListener('change',updateAvatarPreview);updateAvatarPreview();function join(){if(!roomCode)return toast('Hãy nhập mã phòng.');const name=validName($('name').value)||validName(saved.name);if(!name)return toast('Tên cần 2–22 ký tự, chỉ dùng chữ, số, dấu cách, _ . hoặc - nhé.');const avatarKey=$('avatarChoice')?.value,gender=$('genderChoice')?.value==='female'?'female':'male';if(!zodiac.some(x=>x[0]===avatarKey))return toast('Anh/chị hãy chọn một con giáp.');sessionStorage.setItem('unoJoinPrefs',JSON.stringify({name,avatarKey,gender}));socket.emit('room:join',{code:roomCode,name,gender,avatarKey,hostId:hostId||undefined,playerKey})}$('join').onclick=()=>{if(roomCode){join();return}const c=$('code').value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(c))return toast('Mã phòng phải gồm đúng 6 chữ cái hoặc số.');const n=validName($('name').value);if(!n)return toast('Tên cần 2–22 ký tự, không để trống.');sessionStorage.setItem('unoJoinPrefs',JSON.stringify({name:n,avatarKey:$('avatarChoice').value,gender:$('genderChoice')?.value==='female'?'female':'male'}));history.replaceState(null,'',`/?room=${encodeURIComponent(c)}`);location.reload()};
$('createRoom').onclick=async()=>{if(roomCode)return toast('Bạn đang ở trong một phòng rồi.');const name=validName($('name').value);if(!name)return toast('Anh/chị hãy nhập tên hiển thị trước khi tạo phòng.');const avatarKey=$('avatarChoice')?.value,gender=$('genderChoice')?.value==='female'?'female':'male';if(!zodiac.some(x=>x[0]===avatarKey))return toast('Anh/chị hãy chọn một con giáp.');const btn=$('createRoom');btn.disabled=true;btn.textContent='ĐANG TẠO PHÒNG…';try{const response=await fetch('/api/room/create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,playerKey,avatarKey,gender})});const data=await response.json();if(!response.ok||!data.code||!data.hostId)throw new Error(data.error||'Không tạo được phòng.');sessionStorage.setItem('unoJoinPrefs',JSON.stringify({name,avatarKey,gender}));location.href=`/?room=${encodeURIComponent(data.code)}&host=${encodeURIComponent(data.hostId)}&showQR=1`}catch(error){toast(error.message||'Không tạo được phòng. Vui lòng thử lại.');btn.disabled=false;btn.textContent='＋ TẠO PHÒNG MỚI'}};socket.on('connect',()=>{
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
});socket.on('hand:state',h=>{const previousIds=new Set(hand.map(c=>String(c.id)));const nextHand=Array.isArray(h)?h:[];const added=nextHand.filter(c=>!previousIds.has(String(c.id)));hand=nextHand;if(added.length)newlyDrawnCardId=String(added[added.length-1].id);else if(newlyDrawnCardId&&!hand.some(c=>String(c.id)===newlyDrawnCardId))newlyDrawnCardId=null;renderHand();if(added.length){playFx('draw');if(room?.pendingDraw?.targetId===me){goatEffect('goat-react-cry',1800);goatSay('😭');}}});
socket.on('card:flight',d=>animateCardFlight(d));

socket.on('uno:special-card-fx',d=>{
 if(!d?.fromId||!d?.targetId||!d?.emoji)return;
 const anchor=id=>id===me?(document.querySelector('.my-area .my-title')||document.querySelector('.my-area')):([...document.querySelectorAll('#seats .seat')].find(x=>x.dataset.pid===id)?.querySelector('.avatar-wrap'));
 const from=anchor(d.fromId),to=anchor(d.targetId);if(!from||!to)return;
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
 const flyer=document.createElement('div');flyer.className='uno-special-flyer uno-special-'+String(d.kind||'').replace(/[^a-z0-9-]/gi,'');flyer.textContent=d.emoji;flyer.setAttribute('aria-hidden','true');
 flyer.style.left=(a.left+a.width/2-24)+'px';flyer.style.top=(a.top+a.height/2-24)+'px';document.body.append(flyer);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
 const anim=flyer.animate([{transform:'translate(0,0) scale(.45) rotate(-18deg)',opacity:0,offset:0},{transform:`translate(${dx*.28}px,${dy*.28-52}px) scale(1.25) rotate(18deg)`,opacity:1,offset:.3},{transform:`translate(${dx*.72}px,${dy*.72-24}px) scale(1.1) rotate(-12deg)`,opacity:1,offset:.75},{transform:`translate(${dx}px,${dy}px) scale(.9) rotate(0deg)`,opacity:1,offset:1}],{duration:1050,easing:'cubic-bezier(.2,.75,.25,1)'});
 anim.onfinish=()=>{flyer.remove();const burst=document.createElement('div');burst.className='uno-special-arrival';burst.textContent=d.emoji;burst.style.left=(b.left+b.width/2-29)+'px';burst.style.top=(b.top-25)+'px';document.body.append(burst);const caption=document.createElement('div');caption.className='uno-special-caption';caption.textContent=d.message||'';caption.style.left=Math.max(8,Math.min(innerWidth-220,b.left+b.width/2-105))+'px';caption.style.top=Math.max(8,b.top-67)+'px';document.body.append(caption);to.classList.add('uno-special-hit');setTimeout(()=>{burst.remove();caption.remove();to.classList.remove('uno-special-hit')},2300)};
});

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
socket.on('fairness:commit',d=>{if(d?.commit)toast('Đã khóa mã kiểm chứng bộ bài trước khi chia.');});
socket.on('fairness:reveal',d=>{if(!d?.commit||!Array.isArray(d.deck))return;try{const payload=JSON.stringify(d.deck);crypto.subtle.digest('SHA-256',new TextEncoder().encode(payload)).then(buf=>{const hash=[...new Uint8Array(buf)].map(x=>x.toString(16).padStart(2,'0')).join('');toast(hash===d.commit?'Đã xác minh mã bộ bài khớp.':'Cảnh báo: mã kiểm chứng bộ bài không khớp!');});}catch(e){console.warn('Không thể kiểm chứng bộ bài trên thiết bị này.',e)}});
socket.on('uno:shout',d=>{showUnoCelebration(d);goatEffect('goat-boost',2200);});
$('startGame').onclick=()=>{if(!isHost)return toast('Chỉ chủ phòng mới được bắt đầu.');if(!room||room.players.length<2)return toast('Cần ít nhất 2 người chơi để chia bài.');socket.emit('game:start')};
function renderHand(){
 const host=$('hand'); if(!host)return; host.replaceChildren();
 $('myCount').textContent=String(hand.length);
 const mine=room?.players?.find(p=>p.id===me); if(mine)$('myName').textContent=mine.name;
 const colorOrder={yellow:0,red:1,green:2,blue:3,wild:4};
 const displayHand=[...hand].sort((a,b)=>(colorOrder[a.color]??9)-(colorOrder[b.color]??9));
 displayHand.forEach((card,index)=>{
  const b=document.createElement('button'); b.type='button'; b.className='hand-card'+(String(card.id)===newlyDrawnCardId?' just-drawn':''); b.dataset.cardId=card.id; b.style.setProperty('--i',index); if(String(card.id)===newlyDrawnCardId)b.title='LÁ MỚI BỐC'; b.setAttribute('aria-label',`Đánh lá ${card.value} ${card.color}`);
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
function realSeatNumber(player){
 const n=Number(player?.seatNo);
 if(Number.isInteger(n)&&n>=1&&n<=6)return n;
 const i=Number(player?.seatIndex),one=Number(room?.seatOneIndex||0);
 return Number.isInteger(i)&&i>=0&&i<6?((i-one+6)%6)+1:1;
}
function visualSeatIndex(player){
 // Physical seat index is canonical. Rotate only the local display so this device's player is bottom (slot 3).
 const mine=room?.players?.find(p=>p.id===me);
 const own=Number(player?.seatIndex),my=Number(mine?.seatIndex);
 if(!Number.isInteger(own)||!Number.isInteger(my))return 0;
 return (own-my+3+6)%6;
}
function physicalSeatForVisualSlot(slot){
 const mine=room?.players?.find(p=>p.id===me),my=Number(mine?.seatIndex);
 return Number.isInteger(my)?(my+slot-3+6)%6:slot;
}
function playerSeatNumber(player){
 // The displayed number is the fixed room seat number, never rotated per viewer.
 return realSeatNumber(player);
}
function updateTurnTimer(){if(room)$('catch').disabled=!(room.players||[]).some(p=>p.id!==me&&p.count===1&&!p.saidUno&&Number(p.unoCatchableAt||0)>0&&Date.now()>=Number(p.unoCatchableAt||0));const el=$('turnTimer');if(!el)return;const deadline=Number(room?.turnDeadline||0),active=!!deadline&&room?.status==='playing'&&!!room?.currentPlayerId;el.classList.toggle('hidden',!active);let label='40s',urgent=false;if(active){const ms=deadline>Date.now()?deadline-Date.now():deadline*1000-Date.now(),seconds=Math.max(0,Math.ceil(ms/1000));label=seconds+'s';urgent=seconds<=10;el.textContent=label;el.classList.toggle('urgent',urgent)}else{el.textContent=label;el.classList.remove('urgent')}document.querySelectorAll('.avatar-turn-timer').forEach(b=>{b.textContent=label;b.classList.toggle('urgent',urgent);b.classList.toggle('hidden',!active)});}
setInterval(updateTurnTimer,250);
let pendingBalanceFx=[];const seenBalanceFx=new Set();
function showBalanceFx(data){if(!data||!data.playerId||!Number(data.delta))return false;const seat=document.querySelector(`.seat[data-pid="${CSS.escape(String(data.playerId))}"]`);if(!seat)return false;const anchor=seat.querySelector('.avatar-wrap')||seat;const rect=anchor.getBoundingClientRect(),gain=Number(data.delta)>0,fx=document.createElement('div');fx.className='balance-fx balance-fx-spot '+(gain?'gain':'loss');fx.setAttribute('role','status');const img=document.createElement('img');img.src=gain?'/assets/games/points-plus.svg':'/assets/games/points-minus.svg';img.alt=gain?'Cộng điểm':'Trừ điểm';const body=document.createElement('span');body.className='balance-fx-copy';const amount=document.createElement('b');amount.textContent=(gain?'+':'−')+formatBalanceK(Math.abs(Number(data.delta)));const reason=document.createElement('small');reason.textContent=String(data.reason||(gain?'Được cộng điểm':'Bị trừ điểm'));body.append(amount,reason);fx.append(img,body);fx.style.left=Math.max(8,Math.min(innerWidth-150,rect.left+rect.width/2-70))+'px';fx.style.top=Math.max(70,rect.top-18)+'px';document.body.append(fx);if(gain)showCoinShower(anchor);setTimeout(()=>fx.remove(),3000);return true}
function flushBalanceFx(){if(!pendingBalanceFx.length)return;const now=Date.now(),keep=[];for(const item of pendingBalanceFx){if(now-item.queuedAt>10000)continue;if(!showBalanceFx(item))keep.push(item)}pendingBalanceFx=keep}
socket.on('points:effect',data=>{if(!data||!data.playerId||!Number(data.delta))return;const signature=[data.playerId,data.delta,data.balance,data.reason].join('|');if(seenBalanceFx.has(signature))return;seenBalanceFx.add(signature);setTimeout(()=>seenBalanceFx.delete(signature),10000);pendingBalanceFx.push({...data,queuedAt:Date.now()});flushBalanceFx();if(room?.gameMode!=='uno')playGameSfx(Number(data.delta)>0?'win':'loss')});
function renderGameQuickChat(){
 const root=document.querySelector('.quick-chat');if(!root||!room)return;
 const sets={
  uno:['Hay quá! 🎉','Đánh đi bạn! 👍','Còn nhiều bài không? 😅','UNO rồi! 🔥','Cẩn thận +4 nhé!','Lá này đẹp đó! 😎','Đổi màu chuẩn quá! 🌈','Chờ tôi ra bài nhé! ✋','Sắp hết bài rồi! 👀','Ván này căng thật! 😂','May mắn nha cả nhà! 🍀','Chơi đẹp nhé bạn! 🤝'],
  xilat:['Rút nữa đi, gan thế! 😂','Dằn rồi à, tự tin ghê! 😎','Nhà cái ơi, mở bài đi! 👀','Úi, quắc rồi! 😭','21 điểm, đỉnh quá! 🔥','Xì Dách đẹp quá! 👑','Nhà cái căng rồi! 😅','Cho tôi xin vía đỏ! 🍀','Ván sau phục thù nhé! 😁','Mở bài hồi hộp quá! 🙈','Ngũ Linh thật đỉnh! 💥','Hòa cũng vui nha! 🤝'],
  baucua:['Đặt cửa nào đây? 🍀','Bầu ơi thương lấy bí cùng! 😂','Cua về, cua về! 🦀','Hôm nay thần tài gọi tên tôi! 💰','Trượt rồi, đau ví quá! 😭','Lắc nhẹ tay thôi nhà cái! 🎲','Tôm ơi về với đội mình! 🦐','Nai đâu, nai đâu! 🦌','Gà gáy báo tài lộc! 🐓','Cá về đầy túi! 🐟','Ván này all-in may mắn! ✨','Chúc cả bàn đỏ nhé! 🧧'],
  caro:['Đánh nước này xem nào! 😎','Chặn kịp rồi nhé! 😂','Cẩn thận, sắp thắng rồi! 🔥','Nước đi cao tay đấy! 👏','Thách đấu lại không? 😁','Ván sau phục thù! 🏆','Nước này khó đoán nha! 🤔','Đừng để tôi nối 5 nhé! 😜','Phòng thủ chắc quá! 🛡️','Một nước quyết định! ⚡','Hay lắm, chơi tiếp thôi! 🎮','Hòa thì làm ván nữa! 🤝']
 };
 const key=room.gameMode||'uno',list=sets[key]||sets.uno;
 if(root.dataset.chatGame===key)return;
 root.dataset.chatGame=key;
 root.innerHTML=list.map(message=>{const safe=message.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');return `<button type="button" data-message="${safe}">${message}</button>`}).join('');
}
function renderRoom(){if(!room)return;renderGameQuickChat();const startButton=$('startGame');if(startButton){const canStart=isHost&&['lobby','finished'].includes(room.status);startButton.classList.toggle('hidden',!canStart);startButton.disabled=room.players.length<2;startButton.textContent=room.status==='finished'?'🎴 CHIA BÀI VÁN MỚI':'🎴 BẮT ĐẦU CHIA BÀI';}if(room.top&&previousTop&&room.top.id!==previousTop){playFx('play');goatCardReaction(room.top)}if(previousTurn&&room.currentPlayerId!==previousTurn){playFx('turn');resetGoatIdle()}previousTop=room.top?.id||null;previousTurn=room.currentPlayerId;$('online').textContent=room.players.filter(p=>p.connected).length+'/6';$('seats').dataset.count=room.players.length;$('seats').innerHTML='';
 const caroDuel=room.gameMode==='caro'&&room.caro?.mode==='duel';const caroPair=room.caro?.activePair?.length===2?room.caro.activePair:(caroDuel?[me,room.players.find(p=>p.id!==me&&p.connected)?.id].filter(Boolean):[]);const caroVisible=caroDuel?new Set(caroPair):null;
 for(let slot=0;slot<6;slot++){const owner=room.players.find(p=>visualSeatIndex(p)===slot);if(caroDuel&&(!owner||!caroVisible.has(owner.id)))continue;if(owner){const p=owner,e=document.createElement('div');e.className='seat p'+(slot+1)+(caroDuel?(caroPair[0]===p.id?' caro-duel-left':' caro-duel-right'):'')+(p.host?' host-seat':'')+((p.id===room.currentPlayerId||room.gameMode==='xilat'&&p.id===room.xilat?.currentPlayerId)?' active':'')+(p.id===me?' my-seat':'');e.dataset.pid=p.id;e.dataset.seatIndex=p.seatIndex;e.innerHTML=`${room.gameMode==='caro'&&room.caro?.mode==='duel'&&room.caro?.phase==='setup'&&p.id!==me?`<button type="button" class="caro-challenge-btn" data-challenge="${p.id}">⚔ THÁCH ĐẤU</button>`:''}<button type="button" class="avatar-tap" data-avatar-target="${p.id}" aria-label="Tương tác với ${esc(p.name)} – vị trí ${playerSeatNumber(p)}"><div class="avatar-wrap"><img class="avatar-img" src="/assets/avatar-${p.gender==='female'?'female':'male'}-${/^(ty|suu|dan|mao|thin|ti|ngo|mui|than|dau|tuat|hoi)$/.test(p.avatarKey||'')?p.avatarKey:'ty'}.png" alt="${esc(p.name)}"><span class="seat-number" title="Số lá bài còn lại">${Number(p.count)||0}</span>${p.voiceEnabled?'<span class="voice-badge speaking" title="Đang bật micro">🎙️</span>':'<span class="voice-badge muted" title="Micro tắt">🔇</span>'}<div class="bubble hidden"></div></div></button><div class="seat-name seat-swap-hit" data-seat-swap="${p.seatIndex}" title="Vị trí ${playerSeatNumber(p)} · Bấm để đề nghị đổi chỗ">${esc(p.name)} ${p.host?'👑':''}</div><div class="seat-balance">${formatBalanceK(playerBalance(p))}</div><button type="button" class="poke-btn" data-poke="${p.id}" ${p.id===me?'disabled title="Không thể tự chọc mình"':''}>👉 CHỌC</button>`;if(room.gameMode==='xilat'&&room.xilat?.phase==='reveal'&&room.xilat.dealerId===me){const revealPart=room.xilat.participants?.find(x=>x.id===p.id);if(revealPart&&!revealPart.revealed){const revealBtn=document.createElement('button');revealBtn.type='button';revealBtn.className='xi-seat-reveal';revealBtn.textContent='MỞ BÀI';revealBtn.setAttribute('aria-label',`Mở bài của ${p.name}`);revealBtn.addEventListener('click',()=>socket.emit('xilat:reveal-next',{playerId:p.id}));e.prepend(revealBtn)}}if(room.gameMode==='baucua'&&room.baucua&&p.id===me&&p.id!==room.baucua.dealerId&&room.baucua.phase==='pick'){const wager=document.createElement('label');wager.className='seat-bau-wager';wager.innerHTML='<small>CƯỢC CỦA BẠN</small><select aria-label="Mức cược của bạn"><option value="10000">10K</option><option value="50000">50K</option><option value="100000">100K</option><option value="500000">500K</option><option value="1000000">1.000K</option></select>';const sel=wager.querySelector('select');sel.value=String(myBauBet());sel.addEventListener('change',()=>{selectedBauBets[me]=Number(sel.value)});e.append(wager)}if(room.gameMode==='baucua'&&room.baucua){const animal=room.baucua.picks?.[p.id],bet=room.baucua.bets?.[p.id];if(animal){const tag=document.createElement('div');tag.className='seat-game-tag';tag.textContent=`${({bau:'Bầu',cua:'Cua',tom:'Tôm',ca:'Cá',ga:'Gà',nai:'Nai'})[animal]||animal} · ${formatBalanceK(bet||0)}`;e.append(tag)}}if(room.gameMode==='xilat'&&room.xilat){const part=room.xilat.participants?.find(x=>x.id===p.id);if(part){const tag=document.createElement('div');tag.className='seat-game-tag';tag.textContent=part.revealed?(part.status==='bust'?'Quắc':part.status==='stand'?'Đã dằn':part.status||''):(part.status==='stand'?'Đã dằn':'Đang chơi');if(p.id!==me&&part.count){tag.textContent+=` · 🂠${part.count}`}e.append(tag)}}$('seats').append(e)}else if(!owner){const b=document.createElement('button');b.type='button';b.className='seat-empty p'+(slot+1);const physicalSeat=physicalSeatForVisualSlot(slot);const emptySeatNo=((physicalSeat-Number(room.seatOneIndex||0)+6)%6)+1;b.dataset.seatIndex=String(physicalSeat);b.dataset.seatNo=String(emptySeatNo);b.innerHTML=`<span class="seat-empty-plus">＋</span><span>Chỗ trống</span><small class="seat-empty-number">Vị trí ${emptySeatNo}</small>`;b.setAttribute('aria-label','Chọn chỗ ngồi trống');b.onclick=()=>socket.emit('seat:choose',{seatIndex:Number(b.dataset.seatIndex)});$('seats').append(b)}}flushBalanceFx();
 document.querySelectorAll('.avatar-turn-timer').forEach(node=>node.remove());
 const activeSeat=document.querySelector(`.seat[data-pid="${CSS.escape(String(room.currentPlayerId||''))}"] .avatar-wrap`);
 if(activeSeat&&room.status==='playing'){const badge=document.createElement('span');badge.className='avatar-turn-timer';badge.setAttribute('aria-label','Thời gian lượt chơi');badge.textContent=$('turnTimer')?.textContent||'40s';activeSeat.append(badge);}
 const cur=room.players.find(p=>p.id===room.currentPlayerId);$('turnName').textContent=cur?.name||'—';updateTurnTimer();const mine=room.players.find(p=>p.id===me);if(mine)$('myName').textContent=mine.name;$('notice').textContent=room.notice||'';const canChallenge=!!room.pendingDraw&&room.pendingDraw.targetId===me;// Keep normal draw and +4 acceptance mutually exclusive. Some legacy .hidden rules
// force display:block!important, so class toggling alone can leave both buttons active.
$('wild4Accept').classList.toggle('hidden',!canChallenge);
$('draw').classList.toggle('hidden',canChallenge);
$('draw').style.setProperty('display',canChallenge?'none':'','important');
$('wild4Accept').style.setProperty('display',canChallenge?'':'none','important');
$('wild4Accept').textContent=canChallenge?`RÚT ${room.pendingDraw.amount} LÁ`:'RÚT BÀI';if(room.top){const isWild=room.top.color==='wild'||cardKind(room.top)==='wild'||cardKind(room.top)==='draw4';const shownColor=isWild?(room.activeColor||'wild'):room.top.color;const pile=$('discardPile');pile.className='playing-card '+shownColor+' value-'+String(room.top.value).replace(/[^a-z0-9]/gi,'');if(isWild&&['red','yellow','green','blue'].includes(shownColor)){pile.dataset.chosenColor=shownColor;pile.classList.add('chosen-'+shownColor)}else{delete pile.dataset.chosenColor}putCardArt(pile,room.top,isWild?shownColor:null);pile.title=isWild&&shownColor!=='wild'?`Lá Wild đã chọn màu ${({red:'đỏ',yellow:'vàng',green:'xanh lá',blue:'xanh dương'})[shownColor]||shownColor}`:''}else $('discardPile').textContent='UNO';renderHand();restoreActiveChatBubbles();ensureTurnFlow();renderMultiGame()}

// V203: animated goat runs around the table rim; no directional arrows on the felt.
let orbitNode=null,arrowNode=null,orbitSignature='';
function stopTurnFlow(){if(orbitNode){orbitNode.remove();orbitNode=null}if(arrowNode){arrowNode.remove();arrowNode=null}orbitSignature=''}
function ensureTurnFlow(){
 const table=document.querySelector('#game .table-area');if(!table||!room||room.gameMode!=='uno'){stopTurnFlow();return}
 const dir=room.direction===-1?-1:1,signature=String(dir);if(signature===orbitSignature&&orbitNode?.isConnected)return;stopTurnFlow();orbitSignature=signature;
 const goat=document.createElement('div');goat.className='dragon-orbit goat-orbit-runner'+(dir<0?' reverse':'');goat.setAttribute('aria-hidden','true');const img=document.createElement('img');img.className='goat-orbit-sprite';img.src='/assets/tet-goat-runner.gif';img.alt='';goat.append(img);table.append(goat);orbitNode=goat;
}

// V90: playful reactions for the single animated Tet goat.
let goatIdleTimer=null,goatEffectTimer=null,goatBubbleTimer=null,goatAutoChatTimer=null;
const goatAutoLines=['🤣','😭','🔥'];
function goatSay(emoji,duration=2600){const orbit=document.querySelector('#game .dragon-orbit');if(!orbit)return;let bubble=orbit.querySelector('.goat-chat-bubble');if(!bubble){bubble=document.createElement('div');bubble.className='goat-chat-bubble hidden';bubble.setAttribute('aria-live','polite');orbit.append(bubble)}const allowed=['🤣','😭','🔥','🌈'];bubble.textContent=allowed.includes(emoji)?emoji:'🤣';bubble.setAttribute('aria-label','Dê phản ứng '+bubble.textContent);bubble.classList.remove('hidden');bubble.classList.remove('goat-chat-pop');void bubble.offsetWidth;bubble.classList.add('goat-chat-pop');clearTimeout(goatBubbleTimer);goatBubbleTimer=setTimeout(()=>bubble.classList.add('hidden'),duration)}
function scheduleGoatAutoChat(){clearTimeout(goatAutoChatTimer);if(!isHost||!room||room.gameMode!=='uno'||room.players.length<2)return;const delay=45000+Math.floor(Math.random()*45000);goatAutoChatTimer=setTimeout(()=>{if(socket.connected&&room&&room.players.length>=2)socket.emit('goat:chat',{message:goatAutoLines[Math.floor(Math.random()*goatAutoLines.length)]});scheduleGoatAutoChat()},delay)}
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
 if(v.includes('+4')||v.includes('draw4')||v.includes('wild4')){goatEffect('goat-react-shock',2200);goatSay('🤣')}
 else if(v.includes('+2')||v.includes('draw2')){goatEffect('goat-react-happy',1800);goatSay('🔥')}
 else if(v.includes('skip'))goatSay('🤣');
 else if(v.includes('reverse'))goatSay('🔥');
 else if(v==='wild'||v.includes('wild-card'))goatSay('🌈');
}
// V77: visible hanging lanterns with a gentle pendulum swing.
function ensureSwingLanterns(){const game=document.querySelector('#game');if(!game)return;for(const side of ['left','right']){if(!game.querySelector('.swing-lantern.'+side)){const el=document.createElement('div');el.className='swing-lantern '+side;el.setAttribute('aria-hidden','true');game.append(el)}}}
ensureSwingLanterns();
const reactionChoices=['😡','😭','👍','👏','😂','❤️','🥚','🍰','🍅','🍌','🐟','💦','🧨','😛'];
let openEmojiWheel=null;
function closeEmojiWheel(){if(openEmojiWheel){openEmojiWheel.remove();openEmojiWheel=null}}
function openWheelFor(seat,targetId){closeEmojiWheel();const wheel=document.createElement('div');wheel.className='emoji-wheel';reactionChoices.forEach((emoji,i)=>{const b=document.createElement('button');b.type='button';b.className='emoji-choice';b.textContent=emoji;b.setAttribute('aria-label','Gửi '+emoji);b.onclick=ev=>{ev.stopPropagation();socket.emit('reaction:send',{targetId,emoji});closeEmojiWheel()};wheel.append(b)});document.body.append(wheel);openEmojiWheel=wheel;setTimeout(()=>{const close=e=>{if(!wheel.contains(e.target)){closeEmojiWheel();document.removeEventListener('pointerdown',close,true)}};document.addEventListener('pointerdown',close,true)},0)}
$('seats').addEventListener('click',e=>{const challenge=e.target.closest('[data-challenge]');if(challenge){e.preventDefault();e.stopPropagation();socket.emit('caro:challenge',{targetId:challenge.dataset.challenge});return}const poke=e.target.closest('[data-poke]');if(poke){e.preventDefault();e.stopPropagation();socket.emit('player:poke',{targetId:poke.dataset.poke});return}const avatarBtn=e.target.closest('[data-avatar-target]');if(avatarBtn){const seat=avatarBtn.closest('.seat');if(seat)openWheelFor(seat,avatarBtn.dataset.avatarTarget);return}const swapHit=e.target.closest('[data-seat-swap]');if(swapHit){e.preventDefault();const seatIndex=Number(swapHit.dataset.seatSwap);if(Number.isInteger(seatIndex))socket.emit('seat:choose',{seatIndex});}});
$('seatSwapAccept').onclick=()=>{if(!pendingSeatSwap)return;$('seatSwapModal').classList.add('hidden');socket.emit('seat:swap-respond',{requestId:pendingSeatSwap.requestId,accept:true});pendingSeatSwap=null};
$('seatSwapDecline').onclick=()=>{if(!pendingSeatSwap)return;$('seatSwapModal').classList.add('hidden');socket.emit('seat:swap-respond',{requestId:pendingSeatSwap.requestId,accept:false});pendingSeatSwap=null};
$('seatSwapClose').onclick=()=>$('seatSwapDecline').click();

function reactionAnchor(playerId){return [...$('seats').children].find(x=>x.dataset.pid===playerId)?.querySelector('.avatar-wrap')||(playerId===me?(document.querySelector('.my-area .my-title')||document.querySelector('.my-area')):null)}
socket.on('reaction:show',d=>{
 if(!d?.emoji)return;
 const source=reactionAnchor(d.fromId),dest=reactionAnchor(d.targetId||d.playerId);if(!source||!dest)return;
 const kinds={'🥚':'egg','🍰':'cake','🍅':'tomato','🍌':'banana','🐟':'fish','💦':'water','🧨':'firecracker','😛':'tease'};
 const captions={egg:'TRỨNG ƠI LÀ TRỨNG! 🤣',cake:'BÁNH KEM TỚI ĐÂY! 😂',tomato:'CÀ CHUA BAY! 🍅',banana:'TRƯỢT VỎ CHUỐI! 🍌',fish:'CÁ TỚI ĐÂY! 🐟',water:'ƯỚT NHƯ CHUỘT! 💦',firecracker:'BÙM CHÍU! 🎆',tease:'Ú ÒA! 😛'};
 const kind=kinds[d.emoji]||'normal',a=source.getBoundingClientRect(),b=dest.getBoundingClientRect();
 const fly=document.createElement('span');fly.className='reaction-flyer reaction-'+kind;
 const hasAsset=['egg','cake','tomato','banana','fish','water'].includes(kind);
 if(hasAsset){const pic=document.createElement('img');pic.src='/assets/reaction-'+kind+'.gif';pic.alt='';fly.append(pic)}else fly.textContent=d.emoji;
 fly.style.left=(a.left+a.width/2-30)+'px';fly.style.top=(a.top+a.height/2-30)+'px';document.body.append(fly);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
 const frames=[{transform:'translate(0,0) rotate(-25deg) scale(.3)',opacity:0,offset:0},
 {transform:`translate(${dx*.25}px,${dy*.25-75}px) rotate(220deg) scale(1.35)`,opacity:1,offset:.28},
 {transform:`translate(${dx*.68}px,${dy*.68-42}px) rotate(520deg) scale(1.18)`,opacity:1,offset:.72},
 {transform:`translate(${dx}px,${dy}px) rotate(760deg) scale(.95)`,opacity:1,offset:1}];
 const duration=kind==='firecracker'?2700:kind==='normal'?1900:2600;
 const anim=fly.animate(frames,{duration,easing:'cubic-bezier(.18,.72,.22,1)'});
 anim.onfinish=()=>{
  fly.remove();const big=document.createElement('span');big.className='reaction-arrival reaction-arrival-'+kind;
  if(hasAsset){const pic=document.createElement('img');pic.src='/assets/reaction-'+kind+'.gif';pic.alt='';big.append(pic)}else big.textContent=kind==='firecracker'?'🎆':d.emoji;
  big.style.left=(b.left+b.width/2-52)+'px';big.style.top=(b.top-46)+'px';document.body.append(big);
  const caption=document.createElement('span');caption.className='reaction-caption';caption.textContent=captions[kind]||'😂';caption.style.left=(b.left+b.width/2-100)+'px';caption.style.top=(b.top-88)+'px';document.body.append(caption);
  dest.classList.add('reaction-hit');
  for(let i=0;i<10;i++){const spark=document.createElement('i');spark.className='reaction-spark';spark.textContent=kind==='cake'?'🍒':kind==='egg'?'✨':kind==='tomato'?'🍅':kind==='banana'?'⭐':kind==='fish'?'💧':kind==='water'?'💦':'🎇';spark.style.left=(b.left+b.width/2-8)+'px';spark.style.top=(b.top+b.height/2-8)+'px';document.body.append(spark);spark.animate([{transform:'translate(0,0) scale(.25) rotate(0deg)',opacity:1},{transform:`translate(${Math.cos(i*Math.PI/5)*65}px,${Math.sin(i*Math.PI/5)*65}px) scale(1.25) rotate(260deg)`,opacity:0}],{duration:1100,easing:'ease-out'}).onfinish=()=>spark.remove()}
  setTimeout(()=>{big.remove();caption.remove();dest.classList.remove('reaction-hit')},2300);
 };
});

socket.on('turn:handoff',d=>{if(!d?.fromId||!d?.message)return;showChatBubble({playerId:d.fromId,message:d.message})});
socket.on('turn:handoff-clear',d=>{if(!d?.fromId)return;clearTimeout(chatBubbleTimers.get(d.fromId));chatBubbleTimers.delete(d.fromId);activeChatBubbles.delete(d.fromId);if(d.fromId===me)$('myChatBubble')?.classList.add('hidden');else [...$('seats').children].find(x=>x.dataset.pid===d.fromId)?.querySelector('.bubble')?.classList.add('hidden')});
socket.on('player:poked',d=>{playFx('poke');const seats=[...$('seats').children],from=seats.find(x=>x.dataset.pid===d.fromId),target=seats.find(x=>x.dataset.pid===d.targetId);const source=from?.querySelector('.avatar-img'),dest=d.targetId===me?document.querySelector('.my-area .my-title'):target?.querySelector('.avatar-wrap');if(source&&dest){const a=source.getBoundingClientRect(),b=dest.getBoundingClientRect(),fly=source.cloneNode(true);fly.className='poke-flyer';fly.style.left=(a.left+a.width/2-25)+'px';fly.style.top=(a.top+a.height/2-25)+'px';document.body.append(fly);const dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2);const anim=fly.animate([{transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.42) rotate(360deg)`,opacity:.9}],{duration:620,easing:'cubic-bezier(.2,.8,.2,1)'});anim.onfinish=()=>fly.remove()}if(target){const bubble=target.querySelector('.bubble');if(bubble){bubble.textContent='👉 '+d.emoji;bubble.classList.remove('hidden');clearTimeout(bubble.timer);bubble.timer=setTimeout(()=>bubble.classList.add('hidden'),2600)}target.classList.remove('is-poked');void target.offsetWidth;target.classList.add('is-poked');setTimeout(()=>target.classList.remove('is-poked'),850)}if(d.targetId===me){const own=document.querySelector('.my-area');if(own){own.classList.remove('is-poked-self');void own.offsetWidth;own.classList.add('is-poked-self');setTimeout(()=>own.classList.remove('is-poked-self'),850)}toast(`${d.fromName} vừa chọc bạn!`)}});
// V114: mount chat panel at document root so it always overlays the game layers.
const chatPanel=$('chatPanel');if(chatPanel&&chatPanel.parentElement!==document.body)document.body.append(chatPanel);
// V171: keep quick-chat visible at the bottom in UNO and all three multi-games.
const quickChatBar=document.querySelector('.quick-chat.sample-quick-chat');
if(quickChatBar&&quickChatBar.parentElement!==$('game'))$('game').append(quickChatBar);
// V179: the full chat launcher must remain available in UNO, Xì Dách, Bầu Cua and Caro.
const chatFab=$('chatFab');if(chatFab){chatFab.classList.remove('chat-floating');chatFab.setAttribute('aria-label','Mở khung chat');chatFab.title='Mở khung chat';const controls=document.querySelector('#game .my-area .controls');if(controls&&chatFab.parentElement!==controls)controls.append(chatFab)}
chatFab.onclick=()=>{chatPanel.classList.remove('hidden');$('chatInput').focus();requestAnimationFrame(()=>$('messages').scrollTop=$('messages').scrollHeight)};
// V95: delegated quick-chat handling survives room/UI re-renders and prevents accidental form submission.
const quickChatClick=e=>{if(e.__quickChatHandled)return;const b=e.target.closest('.quick-chat button');if(!b)return;e.__quickChatHandled=true;e.preventDefault();e.stopPropagation();const message=(b.dataset.message||b.textContent||'').trim();if(!message)return;if(!socket.connected){toast('Mất kết nối. Đang chờ kết nối lại…');return}socket.emit('chat:send',{message});showChatBubble({playerId:me,message})};
document.addEventListener('click',quickChatClick,true);
document.querySelector('.quick-chat.sample-quick-chat')?.addEventListener('click',quickChatClick,true);
function closeFullChat(){chatPanel.classList.add('hidden');$('chatInput')?.blur();chatFab?.focus({preventScroll:true})}
$('chatClose').onclick=closeFullChat;
$('chatForm').onsubmit=e=>{e.preventDefault();const message=$('chatInput').value.trim();if(!message)return;if(!socket.connected){toast('Mất kết nối. Đang chờ kết nối lại…');return}socket.emit('chat:send',{message});$('chatInput').value='';closeFullChat()};
$('chatInput').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeFullChat()}});
// Chat bubbles are driven only by live room events. Never replay old room-state chat on unrelated updates.
const chatBubbleTimers=new Map(),activeChatBubbles=new Map();
function paintChatBubble(playerId,item){
 const seatNode=[...$('seats').children].find(x=>x.dataset.pid===playerId);const node=seatNode?.querySelector('.bubble')||(playerId===me?$('myChatBubble'):null);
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
  const seatNode=[...$('seats').children].find(x=>x.dataset.pid===d.playerId);const node=seatNode?.querySelector('.bubble')||(d.playerId===me?$('myChatBubble'):null);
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
socket.on('goat:chat',d=>{if(d?.message)goatSay(d.message,2600)});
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
socket.on('caro:challenge-invite',d=>{const accept=window.confirm(`${d?.name||'Một người chơi'} thách đấu Caro với bạn. Chấp nhận?`);socket.emit('caro:challenge-response',{accept})});
socket.on('room:state',s=>{const oldMode=room?.gameMode,oldCaroPhase=room?.caro?.phase,oldXiPhase=room?.xilat?.phase,oldBauPhase=room?.baucua?.phase;const oldBauRoll=room?.baucua?.rollId;room=s;if(oldMode&&oldMode!==s.gameMode&&s.gameMode!=='uno')playGameSfx('tap');if(s.gameMode==='caro'&&oldCaroPhase==='playing'&&s.caro?.phase==='finished'){playGameSfx('win');requestAnimationFrame(()=>gameFxBurst('caro',document.querySelector('.caro-board')))}if(s.gameMode==='xilat'&&oldXiPhase!=='settled'&&s.xilat?.phase==='settled'){playGameSfx('win');requestAnimationFrame(()=>gameFxBurst('xi',document.querySelector('.xi-table')))}if(s.gameMode==='baucua'&&oldBauPhase==='pick'&&s.baucua?.phase==='result'){playGameSfx('dice');requestAnimationFrame(()=>{const board=document.querySelector('.bau-board');board?.classList.add('bau-result-reveal');gameFxBurst('bau',board);showCoinShower(board)})}if(s.gameMode==='baucua'&&oldBauRoll&&s.baucua?.rollId!==oldBauRoll)playGameSfx('dice');renderRoom();syncVoicePeers();scheduleGoatAutoChat()});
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
$('leaderBtn').onclick=()=>{document.body.append($('leaderModal'));if(!room||!room.players?.length)return toast('Chưa có người chơi trong phòng.');renderRoomLeaderboard();$('leaderModal').classList.remove('hidden')};$('leaderClose').onclick=()=> $('leaderModal').classList.add('hidden');$('seriesSetupOpen').onclick=()=>{if(!isHost)return toast('Chỉ chủ phòng được thiết lập loạt ván.');$('leaderModal').classList.add('hidden');$('seriesSetupModal').classList.remove('hidden')};$('seriesSetupClose').onclick=()=>$('seriesSetupModal').classList.add('hidden');document.querySelectorAll('[data-rounds]').forEach(b=>b.onclick=()=>{$('customRounds').value=b.dataset.rounds});$('seriesStart').onclick=()=>{if(!isHost)return toast('Chỉ chủ phòng được thiết lập loạt ván.');const rounds=Number($('customRounds').value);if(!Number.isInteger(rounds)||rounds<1||rounds>30)return toast('Số ván hợp lệ từ 1 đến 30.');socket.emit('series:start',{rounds});$('seriesSetupModal').classList.add('hidden')};function renderRoomLeaderboard(){const a=[...room.players].sort((x,y)=>playerBalance(y)-playerBalance(x)||String(x.name).localeCompare(String(y.name),'vi'));$('roomLeaderboard').innerHTML=a.map((p,i)=>`<div class="rank-row ${p.id===me?'is-me':''}"><span class="rank-number">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</span><img src="/assets/zodiac-${/^(ty|suu|dan|mao|thin|ti|ngo|mui|than|dau|tuat|hoi)$/.test(p.avatarKey||'')?p.avatarKey:'ty'}.png" alt=""><b>${esc(p.name)}${p.host?' 👑':''}</b><strong>${formatBalanceK(playerBalance(p))}</strong></div>`).join('')}
// Chim én GIF bay từng con, cách nhau một nhịp để không chồng lấp.
(function flySwallows(){function fly(){const bird=document.createElement('img');bird.src='/assets/chim-en.gif';bird.alt='Chim én đang bay';bird.className='flying-swallow';document.body.append(bird);bird.addEventListener('animationend',()=>bird.remove(),{once:true});}fly();setInterval(fly,7200)})();

socket.on('series:started',d=>toast(`Bắt đầu loạt ${d.totalRounds} ván!`));
socket.on('series:tiebreak-start',d=>{ $('rpsPrompt').textContent=`${d.players.map(x=>x.name).join(' và ')} đang bằng điểm. Hai người hãy chọn cùng lúc.`;$('rpsStatus').textContent='Chọn búa, lá hoặc kéo.';$('rpsModal').classList.remove('hidden');document.querySelectorAll('[data-rps]').forEach(b=>{b.disabled=false;b.classList.remove('selected')})});
socket.on('series:tiebreak-next',d=>{ $('rpsPrompt').textContent=`${d.players.map(x=>x.name).join(' và ')} tiếp tục oẳn tù tì.`;$('rpsStatus').textContent='Chọn búa, lá hoặc kéo.';document.querySelectorAll('[data-rps]').forEach(b=>{b.disabled=false;b.classList.remove('selected')})});
socket.on('series:tiebreak-progress',d=>{$('rpsStatus').textContent=`Đã có ${d.chosen}/${d.total} người chọn.`});
socket.on('series:tiebreak-result',d=>{if(d.tie){$('rpsStatus').textContent='Hòa! Hai người chọn lại nhé.';document.querySelectorAll('[data-rps]').forEach(b=>{b.disabled=false;b.classList.remove('selected')})}});
document.querySelectorAll('[data-rps]').forEach(b=>b.onclick=()=>{socket.emit('series:rps-choice',{choice:b.dataset.rps});b.disabled=true;b.classList.add('selected');$('rpsStatus').textContent='Đã chọn. Đang chờ người còn lại…'});
socket.on('series:complete',d=>{ $('rpsModal').classList.add('hidden');$('resultModal').classList.add('hidden');$('seriesChampion').textContent=`🏆 ${d.championName} VÔ ĐỊCH!`;$('seriesFinalStandings').innerHTML=(d.standings||[]).map((p,i)=>`<div class="rank-row ${p.id===me?'is-me':''}"><span class="rank-number">${i+1}</span><b>${esc(p.name)}</b><strong>${p.wins} 🏆</strong></div>`).join('');$('seriesResultModal').classList.remove('hidden')});$('seriesResultClose').onclick=()=>$('seriesResultModal').classList.add('hidden');
