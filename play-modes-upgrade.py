from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 (s/'play-modes.js').write_text(Path('play-modes.js').read_text())
 def html(t):
  t=rep(t,'id="soloStart" class="playMode" hidden','id="soloStart" class="playMode"')
  t=rep(t,'<strong>Solo spelen</strong><small>Jouw eigen wereld · offline mogelijk</small>','<strong>Singleplayer</strong><small>Speel direct in je browser · geen account</small>')
  t=t.replace('<strong>Multiplayer spelen</strong>','<strong>Openbare multiplayer</strong>')
  t=rep(t,'<small>Ontmoet andere avonturiers</small>','<small>Speel samen in de openbare wereld</small>')
  t=rep(t,'<div class="accountAccess">','''<div class="privateMode"><button id="privateStart" class="playMode onlineMode" aria-expanded="false" aria-controls="privateOptions"><span class="modeIcon" aria-hidden="true">◇</span><span><strong>Privéparty</strong><small>Alleen jij en uitgenodigde spelers</small></span><span aria-hidden="true">›</span></button><div id="privateOptions" class="privateOptions" hidden><button type="button" id="privateCreate">Maak een privéparty</button><label for="homePartyCode">Heb je een uitnodigingscode?</label><div class="partyJoinRow"><input id="homePartyCode" maxlength="8" placeholder="8 tekens" autocapitalize="characters" spellcheck="false"><button type="button" id="privateJoin">Deelnemen</button></div><p id="homePartyStatus" role="status">Maximaal 6 spelers · account vereist</p></div></div><div class="accountAccess">''')
  t=rep(t,'<h2>Openbare lobby</h2>','<h2 id="lobbyHeading">Openbare lobby</h2>')
  t=rep(t,'id="partyStatus"','id="partyStatus"') # insert after party section via party creation control
  t=rep(t,'id="partyCreate"','id="partyCreate"')
  t=rep(t,'<button id="resetSettings"','<button id="playHome" type="button">Terug naar startmenu</button><button id="resetSettings"')
  t=rep(t,'<div id="partyMembers"','<button type="button" id="partyPublic">Naar openbare wereld</button><div id="partyMembers"')
  t=rep(t,'<script src="frontier-ui.js"></script>','<script src="play-modes.js"></script><script src="frontier-ui.js"></script>')
  t=t.replace('Solo offline gereed · geen internet nodig na installatie.','Spelen in je browser · geen installatie nodig.')
  t=rep(t,'</head>','<style>.privateMode{margin-top:8px}.privateMode .playMode{width:100%}.privateOptions{margin-top:8px;padding:12px;border:1px solid #cae5c747;background:#173634d9;border-radius:12px}.privateOptions button{min-height:40px}.privateOptions label{display:block;font-size:12px;margin:10px 0 5px}.partyJoinRow{display:flex;gap:8px;align-items:center}.partyJoinRow input{width:100%;min-width:0;padding:10px;background:#10292e;color:#eef8e9;border:1px solid #7fa68a;border-radius:8px;text-transform:uppercase}.privateOptions p{font-size:12px;margin:8px 0 0}.homeContent{max-height:calc(100dvh - 26px);overflow:auto;overscroll-behavior:contain}#installApp,#installHint{display:none!important}</style></head>')
  return t
 edit('index.html',html)
 edit('account.js',lambda t:rep(t,"el('nativeAuthOpen').hidden=true;el('start').hidden=false;","el('soloStart').hidden=false;el('nativeAuthOpen').hidden=true;el('start').hidden=false;"))
 def game(t):
  t=rep(t,"$('start').onclick=async()=>{","window.AetheriaStartOnline=async()=>{")
  t=rep(t,"window.AetheriaSolo=false;start();save()","window.AetheriaSolo=false;$('socialBtn').hidden=false;$('voiceBtn').hidden=false;start();save()")
  t=rep(t,"}};$('adventureBtn').onclick","}};$('start').onclick=()=>{window.AetheriaMode.select('public');window.AetheriaStartOnline()};$('adventureBtn').onclick")
  t=rep(t,"$('soloStart').onclick=()=>{window.AetheriaSolo=true;","$('soloStart').onclick=()=>{window.AetheriaMode.select('solo');window.AetheriaSolo=true;")
  t=rep(t,"(window.aetheriaThree?'WebGL 3D':'compatibele weergave')","(window.aetheriaThree?'WebGL 3D · gedeelde grafische engine':'Compatibele weergave · WebGL niet actief; volledige graphics vereisen hardwareversnelling')")
  t=rep(t,'window.aetheriaThree=null;document.getElementById("render3d")?.remove();document.documentElement.dataset.engine="canvas"','window.aetheriaThree=null;document.getElementById("render3d")?.remove();document.documentElement.dataset.engine="canvas";notify("3D-weergave onderbroken · compatibele weergave actief")')
  return t
 edit('game.js',game)
 def lobby(t):
  t=rep(t,"let message=pending,ceremony=ceremonyPending,shrine=shrinePending;","let message=pending,ceremony=ceremonyPending,shrine=shrinePending,selectedMode=window.AetheriaMode.mode,modeRequest=window.AetheriaMode.take();")
  t=rep(t,"social:window.AetheriaSocial.take(),","mode:selectedMode,social:modeRequest||window.AetheriaSocial.take(),")
  t=rep(t,"window.AetheriaSocial.receive(data.social);","const modeLabel=window.AetheriaMode.receive(data,selectedMode,modeRequest);if(!modeLabel)return;if(modeLabel!==window.AetheriaLastModeLabel){players.clear();$('chatHistory').replaceChildren();window.AetheriaLastModeLabel=modeLabel;}window.AetheriaSocial.receive(data.social);")
  t=rep(t,"$('lobbyCount').textContent=data.players.length+' online';$('lobbyStatus').textContent='Verbonden · '+data.players.length+' online';","$('lobbyCount').textContent=modeLabel+' · '+data.players.length;$('lobbyStatus').textContent=modeLabel+' · '+data.players.length+' spelers';")
  t=rep(t,"window.getLobbyPlayers=()=>{","window.AetheriaClearLobby=()=>{players.clear();$('chatHistory').replaceChildren();$('playersList').replaceChildren()};window.getLobbyPlayers=()=>{")
  t=rep(t,"avatar:p.avatar==='girl'?'girl':'boy',cosmetic:p.cosmetic||'default',message:p.message,name:nameFor(p.id)","avatar:p.avatar==='girl'?'girl':'boy',cosmetic:p.cosmetic||'default',appearance:p.appearance||'000',crouch:p.crouch===true,swimming:p.swimming===true,diving:p.diving===true,rolling:p.rolling===true,climbing:p.climbing===true,emote:p.emote||'',emoteAge:Math.min(20,(p.emoteAge||0)+Math.max(0,now-p.motion.at)/1000),message:p.message,name:nameFor(p.id)")
  return t
 edit('lobby.js',lobby)
 edit('frontier-ui.js',lambda t:rep(t,"pending={type,code};","if(type==='create'||type==='join')window.AetheriaMode.select('private',{type,code});else pending={type,code};"))
 def pwa(t):
  t=rep(t,"if(!standalone)b.hidden=false;","b.hidden=true;")
  t=rep(t,"prompt=e;b.hidden=false","prompt=e;b.hidden=true")
  t=t.replace('Solo offline gereed · geen internet nodig na installatie.','Spelen in je browser · geen installatie nodig.').replace('Solo offline voorbereiden…','Browserbestanden voorbereiden…').replace('Offline installeren niet beschikbaar in deze browser.','Online spelen blijft beschikbaar.')
  return t
 edit('pwa.js',pwa)
 # The same detailed renderer is used in each mode. Don't let distant players overload it.
 def engine(t):
  t=rep(t,"let ids=new Set();for(let p of peers){","let ids=new Set();for(let p of peers){if(![p.x,p.y,p.z,p.angle].every(Number.isFinite)||Math.hypot(p.x-player.x,p.z-player.z)>64)continue;")
  t=rep(t,"let other=others.get(id),item=PBR.equipped(p,false);","let other=others.get(id),nearShadow=Math.hypot(p.x-player.x,p.z-player.z)<19;if(other.nearShadow!==nearShadow){other.nearShadow=nearShadow;other.group.traverse(o=>{if(o.isMesh){if(o.userData.originalShadow===undefined)o.userData.originalShadow=o.castShadow;o.castShadow=nearShadow&&o.userData.originalShadow}})}let item=PBR.equipped(p,false);")
  return t
 edit('engine.js',engine)
