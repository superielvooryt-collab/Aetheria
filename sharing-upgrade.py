def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 def html(t):
  a=t.index('<div class="privateMode">');b=t.index('<div class="accountAccess">',a);opts=t[a:b];t=t[:a]+t[b:]
  t=rep(t,'<div class="panel" id="settingsPanel">','''<section class="panel" id="sharePanel" aria-label="Wereld delen"><button id="closeShare" class="panel-close" aria-label="Sluiten">×</button><h2>Wereld delen</h2><p id="shareStatus" role="status">Niet gedeeld</p><p class="small">Je begint altijd alleen. Kies zelf wie je wereld kan bezoeken.</p><button id="sharePublic" type="button">Maak openbaar</button>'''+opts+'''<button id="shareManage" type="button" hidden>Lobby / party beheren</button><button id="shareStop" type="button" hidden>Stop delen · terug alleen spelen</button></section><div class="panel" id="settingsPanel">''')
  t=rep(t,'<button type="button" id="partyPublic">Naar openbare wereld</button>','<button type="button" id="partyPublic">Naar openbare wereld</button><button type="button" id="partyStop">Stop delen</button>')
  t=rep(t,'#installApp,#installHint{display:none!important}', '#installApp,#installHint,#intro #start,#intro #nativeAuthOpen,#intro #accountLogin{display:none!important}#sharePanel{position:fixed;z-index:90;top:82px;right:20px;width:min(420px,calc(100vw - 28px));max-height:calc(100dvh - 106px);overflow:auto;background:#10292e;color:#eef8e9;border:1px solid #637f70;border-radius:20px;padding:20px;box-shadow:0 20px 70px #000b}#sharePanel button:not(.panel-close){width:100%;margin:5px 0}#sharePanel .partyJoinRow button{width:auto}body:not(.playing) #sharePanel{display:none!important}')
  return t
 edit('index.html',html)
 def game(t):
  t=rep(t,"const b=$('start');b.disabled=true;try{const p=await window.AetheriaProgress.load();","const b=$('start');b.disabled=true;const wasSolo=active&&window.AetheriaSolo,spot=wasSolo?{x:player.x,z:player.z}:null;if(wasSolo)save();try{const p=await window.AetheriaProgress.load();")
  t=rep(t,"player.y=walkHeight(player.x,player.z);player.vy=0;cameraReady=false;updateUI();$('avatarSetting')","if(spot&&!window.AetheriaRealmsData.realmAt(spot.x,spot.z)&&height(spot.x,spot.z)>.52){player.x=spot.x;player.z=spot.z}player.y=walkHeight(player.x,player.z);player.vy=0;cameraReady=false;updateUI();$('avatarSetting')")
  t=rep(t,"window.AetheriaSolo=false;$('socialBtn').hidden=false;$('voiceBtn').hidden=false;start();save()","window.AetheriaSolo=false;window.AetheriaOnlineEconomy?.();$('socialBtn').hidden=false;$('voiceBtn').hidden=false;start();save();return true")
  t=rep(t,"window.AetheriaMode.select('solo');window.AetheriaSolo=true;$('socialBtn').hidden=true;","window.AetheriaMode.select('solo');window.AetheriaSolo=true;$('socialBtn').hidden=false;")
  t=rep(t,"window.startSoloEconomy?.();start()","window.startSoloEconomy?.();window.AetheriaMode.sync();start()")
  t=rep(t,"$('homeInfo').onclick=()=>","""window.AetheriaGoSolo=()=>{if(window.AetheriaSolo)return;save();window.stopVoiceSession?.();window.AetheriaDisconnectLobby?.();window.AetheriaMode.select('solo');window.AetheriaSolo=true;window.stopWorldEvent?.();let local=null;try{local=JSON.parse(localStorage.getItem('aetheria-v1')||'null')}catch{}crystals.forEach((c,i)=>c.got=!!local?.got?.[i]);count=crystals.filter(c=>c.got).length;completed=!!local?.completed;if(window.AetheriaRealmsData.realmAt(player.x,player.z)){player.x=4;player.z=14;player.y=walkHeight(4,14);cameraReady=false}updateUI();$('voiceBtn').hidden=true;$('staffBtn').hidden=true;$('lobbyEventsBtn').hidden=true;$('lobbyCount').textContent='Solo · privéwereld';window.startSoloEconomy?.();window.AetheriaMode.sync();save();notify('Je wereld wordt niet meer gedeeld')};$('homeInfo').onclick=()=>""")
  return t
 edit('game.js',game)
 edit('lobby.js',lambda t:rep(t,"addEventListener('pagehide',()=>{try{socket?.close();}catch{}});","window.AetheriaDisconnectLobby=()=>{if(lastLobby)original('/api/lobby',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...lastLobby,disconnect:true}),keepalive:true}).catch(()=>{});lastLobby=null;polling=false;try{socket?.close()}catch{}socket=null;opening=null;next=0;fail()};addEventListener('pagehide',()=>{try{socket?.close();}catch{}});"))
 edit('economy.js',lambda t:rep(t,'window.startSoloEconomy=()=>','window.AetheriaOnlineEconomy=()=>{loaded=false;refreshAt=0;state=null;window.AetheriaWalletStyle="default";$("coinTotal").textContent="—"};window.startSoloEconomy=()=>'))
