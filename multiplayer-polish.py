def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 def game(t):
  t=rep(t,"const b=$('start');b.disabled=true;const wasSolo","const b=$('start');b.disabled=true;const rev=window.AetheriaMode.revision,wasSolo")
  t=rep(t,"const p=await window.AetheriaProgress.load();if(p)","const p=await window.AetheriaProgress.load();if(rev!==window.AetheriaMode.revision||window.AetheriaAccount.account?.restricted)return false;if(p)")
  t=rep(t,"start();save();return true}catch","start();window.AetheriaMode.sync();save();return true}catch")
  t=rep(t,"$('start').onclick=()=>{window.AetheriaMode.select('public');window.AetheriaStartOnline()}","$('start').onclick=()=>window.AetheriaMode.startPublic()")
  t=rep(t,"window.AetheriaGoSolo=()=>{if(window.AetheriaSolo)return;save();","window.AetheriaGoSolo=()=>{if(window.AetheriaSolo)return;save();window.AetheriaProgress?.flush?.(true);")
  # Opening menus should not leave old tags, pressed controls or the previous mode UI hanging.
  t=rep(t,"$('intro').classList.remove('hidden');$('exitPhoto').hidden=true;window.stopVoiceSession?.();","$('intro').classList.remove('hidden');$('exitPhoto').hidden=true;window.stopVoiceSession?.();window.AetheriaDisconnectLobby?.();window.AetheriaMode?.select('solo');document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show'));")
  # The share and social panes have a shared toolbar control; its handler controls accurate expanded state.
  t=rep(t,"const sync=()=>b.setAttribute('aria-expanded',String(p.classList.contains('show')));","const sync=()=>{if(id==='socialBtn')window.AetheriaMode?.sync();else b.setAttribute('aria-expanded',String(p.classList.contains('show')))};")
  return t
 edit('game.js',game)
 def lobby(t):
  t=rep(t,"selectedMode=window.AetheriaMode.mode,modeRequest=window.AetheriaMode.take();","selectedMode=window.AetheriaMode.mode,modeRequest=window.AetheriaMode.take(),modeRevision=window.AetheriaMode.revision;")
  t=rep(t,"let data=await r.json();if(r.status===429)return;","let data=await r.json();if(modeRevision!==window.AetheriaMode.revision||window.AetheriaSolo)return;if(r.status===429)return;")
  t=rep(t,"receive(data,selectedMode,modeRequest)","receive(data,selectedMode,modeRequest,modeRevision)")
  t=rep(t,"}catch{$('lobbyCount').textContent='Lobby offline';","}catch{if(modeRevision!==window.AetheriaMode.revision||window.AetheriaSolo)return;$('lobbyCount').textContent='Lobby offline';")
  t=rep(t,"window.AetheriaClearLobby=()=>{players.clear();$('chatHistory').replaceChildren();$('playersList').replaceChildren()}","window.AetheriaClearLobby=()=>{players.clear();pending='';ceremonyPending=false;shrinePending='';for(const e of labels.values())e.remove();labels.clear();$('chatHistory').replaceChildren();$('playersList').replaceChildren();$('partyMembers').replaceChildren();$('partyStatus').textContent='';$('partyDance').hidden=true;window.AetheriaLastModeLabel=null;window.AetheriaSocial?.reset?.();delay=0}")
  return t
 edit('lobby.js',lobby)
 def social(t):
  t=rep(t,'let pending=null,lastDance=0,data=null;','let pending=null,lastDance=0,data=null,signature="";')
  t=rep(t,"function send(type,code){if(window.AetheriaSolo)return;","function send(type,code){if(window.AetheriaSolo)return;if(type==='join'&&!/^[A-F0-9]{8}$/.test(code||'')){$('partyStatus').textContent='Vul een geldige partycode van 8 tekens in.';return}if(type==='join'&&data?.party){$('partyStatus').textContent='Verlaat eerst je huidige party.';return}")
  t=rep(t,'window.AetheriaSocial={take(){','window.AetheriaSocial={reset(){pending=null;signature="";data=null;lastDance=0;$(\'friendList\').replaceChildren()},take(){')
  t=rep(t,"if(s.note)$('partyStatus').textContent=s.note;let box=","if(s.note)$('partyStatus').textContent=s.note;const key=JSON.stringify([s.party,s.friends,s.incoming]);if(key===signature)return;signature=key;let box=")
  return t
 edit('frontier-ui.js',social)
 def ui(t):
  t=rep(t,"sessionStorage.setItem('aetheria-direct-online','1')","sessionStorage.setItem('aetheria-direct-online',String(Date.now()))")
  t=rep(t,"for(const id of ['soloStart','nativeClose'])$(id)?.addEventListener('click',()=>{try{sessionStorage.removeItem('aetheria-direct-online')}catch{}});","for(const id of ['soloStart','nativeClose'])$(id)?.addEventListener('click',()=>{if(id==='nativeClose'&&!$('nativeAuth').hidden)return;try{sessionStorage.removeItem('aetheria-direct-online');sessionStorage.removeItem('aetheria-resume-share')}catch{}});")
  t=rep(t,"sessionStorage.getItem('aetheria-direct-online')&&!sessionStorage.getItem('aetheria-resume-share')","Number(sessionStorage.getItem('aetheria-direct-online'))>Date.now()-600000&&!sessionStorage.getItem('aetheria-resume-share')&&!a.account?.restricted")
  return t
 edit('immersion-ui.js',ui)
 def html(t):
  t=t.replace('Speel samen met anderen','Direct naar de openbare lobby').replace('Direct samen spelen in de openbare wereld','Direct naar de openbare lobby')
  t=rep(t,'id="sharePublic" type="button">Maak openbaar','id="sharePublic" type="button">Naar openbare multiplayer')
  t=rep(t,'id="partyStop">Stop delen','id="partyStop">Terug naar singleplayer')
  a='<button type="button" id="partyPublic">Naar openbare wereld</button><button type="button" id="partyStop">Terug naar singleplayer</button>'
  assert a in t
  t=t.replace(a,'',1)
  t=rep(t,'<p class="status" id="lobbyStatus">Verbinding maken…</p>','<p class="status" id="lobbyStatus">Verbinding maken…</p><div class="lobbyActions">'+a+'</div>')
  # Explicitly keep all menu panels above the world labels, and wrap the crowded toolbar on narrow devices.
  return rep(t,'</head>','''<style>
  body:has(.panel.show) #labels{visibility:hidden}
  #sharePanel[hidden],#sharePublic[hidden],#partyPublic[hidden],#shareManage[hidden],#shareStop[hidden],#partyStop[hidden]{display:none!important}
  #socialPanel,#sharePanel{overscroll-behavior:contain}
  #socialPanel .lobbyActions{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 11px}#socialPanel .lobbyActions button{margin:0;font-size:12px;padding:8px 10px}
  #socialPanel .chatHistory{overflow-wrap:anywhere;max-height:min(28vh,240px)}
  @media(max-width:500px){
    .hud .tools{display:grid;grid-template-columns:repeat(6, minmax(0, 38px));gap:4px;max-width:calc(100vw - 24px);top:62px;}
    .hud .tools button{width:38px;min-width:0;height:36px}
    .hud .activityBadge{top:148px;max-width:calc(100vw - 24px);overflow-wrap:anywhere}
    .hud .accountBadge{top:195px}.hud .staffBtn{top:225px}
    .hud #micBadge{top:193px;max-width:42vw}
    .hud #worldQuestHUD{top:270px}
    .hud .panel,#sharePanel,#realmPanel,#mapPanel,#staffPanel,#chroniclePanel,#worldBuildPanel{top:148px!important;right:12px!important;max-height:calc(100dvh - 163px)!important;width:min(420px,calc(100vw - 24px));}
    #contextStack{max-width:calc(100vw - 24px)}
  }
  @media(max-height:500px) and (max-width:900px){.hud .panel,#sharePanel,#realmPanel,#mapPanel,#staffPanel,#chroniclePanel,#worldBuildPanel{top:62px!important;max-height:calc(100dvh - 74px)!important}}
  </style></head>''')
 edit('index.html',html)
