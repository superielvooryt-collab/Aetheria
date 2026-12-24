from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,pairs):
  p=s/name;t=p.read_text()
  for a,b in pairs:
   assert a in t,(name,a[:120])
   t=t.replace(a,b,1)
  p.write_text(t)
 p=s/'lobby.js';t=p.read_text();i=t.index("'use strict';");t=Path('finish-network.js').read_text()+'\n'+t[i:];p.write_text(t)
 edit('lobby.js',[
 ('if(r.status===429)return;',"""if(r.status===429){if(message&&!pending)pending=message;ceremonyPending=ceremonyPending||ceremony;if(shrine&&!shrinePending)shrinePending=shrine;if(message)$('chatFeedback').textContent='Even wachten · bericht blijft in de wachtrij.';return;}"""),
 ("$('lobbyStatus').textContent='Verbinden mislukt. We proberen opnieuw.';players.clear()","$('lobbyStatus').textContent='Verbinden mislukt. We proberen opnieuw.';if(message)$('chatFeedback').textContent='Verbinding onderbroken · verzending niet bevestigd.';players.clear()")
 ])
 edit('game.js',[
 ("player.swimming=player.diving=player.rolling=player.climbing=false;","player.swimming=player.diving=player.rolling=player.climbing=false;player.rollUntil=0;"),
 ("window.endGameSession=()=>{player.crouch=false;player.emote='';","window.endGameSession=()=>{player.crouch=false;player.emote='';player.rollUntil=0;player.rolling=false;moveX=moveZ=0;"),
 ("jumpMotion.clear();active=true;document.body.classList.add(\"playing\");","jumpMotion.clear();moveX=moveZ=0;player.rollUntil=0;player.rolling=false;active=true;document.body.classList.add(\"playing\");"),
 ("if(['w','a','s','d','q','e',' ','arrowup','arrowdown','arrowleft','arrowright','f','shift'].includes(k)){","if(!active||document.querySelector('.panel.show:not(#worldBuildPanel)')||!$('emoteWheel').hidden||document.body.classList.contains('photoMode'))return;if(k===' '&&['BUTTON','A'].includes(e.target?.tagName)&&e.target.closest?.('.panel'))return;if(['w','a','s','d','q','e',' ','arrowup','arrowdown','arrowleft','arrowright','f','shift'].includes(k)){"),
 ("if(active){if(!playing)keys.clear();","if(active){if(!playing){keys.clear();moveX=moveZ=0;player.rolling=false;player.rollUntil=0;}"),
 ("targetYaw+=active?((keys.has('e')","targetYaw+=playing?((keys.has('e')"),
 ("if(player.rolling&&!forward&&!side){","if(playing&&player.rolling&&!forward&&!side){"),
 ("if(!active||!$('nativeAuth').hidden||document.querySelector", "if(!active||window.AetheriaExpedition.riding||!$('nativeAuth').hidden||document.querySelector")
 ])
 edit('shared-world.js',[
 ('const groundOffset=(p,height)=>clamp(p.y-height(p.x,p.z),0,3);','const groundOffset=(p,height)=>Number.isFinite(p.y)?p.y-height(p.x,p.z):0;'),
 ('Math.hypot(next.x-from.x,next.z-from.z)>10','Math.hypot(next.x-from.x,next.z-from.z)>10||Math.abs(next.y-from.y)>7'),
 ('const y=a.swimming||b.swimming?lerp(a.y,b.y,t):height(x,z)+lerp(groundOffset(a,height),groundOffset(b,height),t);','const oa=groundOffset(a,height),ob=groundOffset(b,height);const y=t===0?a.y:t===1?b.y:(a.swimming||b.swimming||Math.abs(oa)>2.8||Math.abs(ob)>2.8)?lerp(a.y,b.y,t):height(x,z)+lerp(oa,ob,t);')
 ])
 edit('engine.js',[
 ("renderer.domElement.addEventListener('webglcontextlost',()=>{window.aetheriaThree=null;renderer.domElement.remove()});","renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();window.aetheriaThree=null;document.documentElement.dataset.engine='canvas';renderer.domElement.remove();});")
 ])
