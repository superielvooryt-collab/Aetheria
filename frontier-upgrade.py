from pathlib import Path
import re
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:120]
  return t.replace(a,b,1)
 for n in ['frontier-world.js','frontier-ui.js']:(s/n).write_text(Path(n).read_text())
 def html(t):
  t=rep(t,'<script src="living-world.js"></script>','<script src="living-world.js"></script><script src="frontier-world.js"></script>')
  t=rep(t,'<script src="lobby.js"></script>','<script src="frontier-ui.js"></script><script src="lobby.js"></script>')
  t=rep(t,'Hoor spelers binnen 18 meter.','Hoor maximaal vier nabije sprekers binnen 42 meter met ruimtelijk geluid.')
  t=rep(t,'<div id="playersList" class="playerList"></div>','''<div id="playersList" class="playerList"></div><details><summary>Vrienden & party</summary><p class="small">Gebruik alleen openbare spelerscodes. Accepteer verzoeken van spelers die je kent.</p><div id="partyMembers"><button id="partyCreate">Maak party</button></div><div class="row"><input id="partyCode" maxlength="8" placeholder="Partycode" aria-label="Partycode"><button id="partyJoin">Join</button></div><div class="row"><input id="friendCode" maxlength="10" placeholder="Spelerscode" aria-label="Openbare spelerscode"><button id="friendSend">Vriend+</button></div><p id="partyStatus" role="status"></p><div id="friendList"></div><button id="partyDance" hidden>Doe mee met dansen</button></details>''')
  t=rep(t,'<label for="musicTrack">Soundtrack</label>','''<details><summary>Personage-editor</summary><label for="hairChoice">Haarkleur</label><select id="hairChoice"><option value="0">Origineel</option><option value="1">Donkerbruin</option><option value="2">Koper</option><option value="3">Asblond</option></select><label for="trimChoice">Jasdetails</label><select id="trimChoice"><option value="0">Origineel</option><option value="1">Zilver</option><option value="2">Goud</option><option value="3">Indigo</option></select><label for="accChoice">Accessoire</label><select id="accChoice"><option value="0">Rugzak</option><option value="1">Schoudertas</option><option value="2">Reiskap</option><option value="3">Kompas</option></select></details><label for="musicTrack">Soundtrack</label>''')
  t=rep(t,'<span class="key">C</span> Hurken','<span class="key">C</span> Hurken &nbsp; <span class="key">X</span> Rollen &nbsp; <span class="key">CTRL</span> Duiken')
  t=rep(t,'<div id="emoteWheel"','<div id="frontierHud" hidden role="status" style="position:fixed;top:106px;left:50%;transform:translateX(-50%);z-index:5;background:#142e38dd;padding:10px 18px;border:1px solid #d5cf9188;border-radius:20px;pointer-events:none"></div><div id="emoteWheel"')
  # insert after adventure heading, existing markup differs by release so target opening panel.
  m=re.search(r'<section class="panel adventurePanel" id="adventurePanel".*?<div id="adventureContent">',t,re.S);assert m
  idx=m.end()-len('<div id="adventureContent">');t=t[:idx]+'''<details open><summary>Nieuwe avonturen</summary><div class="row"><button id="frontierRace">Emerald Sprint</button><button id="frontierParkour">Sky Steps</button></div><button id="frontierStop">Stop race</button><div class="row"><button id="frontierCave">Kristalgrot</button><button id="frontierLake">Zwemmeer</button><button id="frontierPortal">Eilandportaal</button></div><p class="small">F bij een portaal · spatie om te klimmen of boven water te komen · Ctrl om te duiken.</p></details>'''+t[idx:]
  t=rep(t,'<div id="eventButtons"','<label for="eventFilter">Zoek event</label><input id="eventFilter" placeholder="Draak, supernova, ..."><p id="directorLive" class="small" role="status">Geen actief wereldevent</p><div id="eventButtons"')
  return t
 edit('index.html',html)
 def game(t):
  t=rep(t,'return landscape.terrain(expansion.terrain(base,x,z)-9*Math.max(0,d-.81)/.26,x,z)','return window.AetheriaFrontier.terrain(x,z,landscape.terrain(expansion.terrain(base,x,z)-9*Math.max(0,d-.81)/.26,x,z))')
  t=rep(t,'function walkHeight(x,z){return landscape.onDock(x,z)?Math.max(height(x,z),landscape.dock.y):height(x,z)}','function walkHeight(x,z){return landscape.onDock(x,z)?Math.max(height(x,z),landscape.dock.y):window.AetheriaFrontier.surface(x,z,height(x,z))}')
  t=rep(t,'const scenery=window.AetheriaScenery.build','window.AetheriaFrontier.build({decor,height,box,prism,crystal,face});const scenery=window.AetheriaScenery.build')
  t=rep(t,'function interact(){if(!nearActivity)return;','function interact(){const portal=window.AetheriaFrontier.portal(player);if(portal){travel(portal.tx,portal.tz);notify("Portaal · "+portal.name);return}if(!nearActivity)return;')
  t=rep(t,'function travel(x,z,look=0){player.emote=\'\';player.crouch=false;','function travel(x,z,look=0){player.emote=\'\';player.crouch=false;player.swimming=player.diving=player.rolling=player.climbing=false;')
  t=rep(t,"let n=Math.max(1,Math.hypot(forward,side)),speed=player.crouch?1.75:keys.has('shift')||control.sprint?6.0:3.85","let n=Math.max(1,Math.hypot(forward,side)),speed=player.rolling?7.2:player.swimming?2.45:player.crouch?1.75:keys.has('shift')||control.sprint?6.0:3.85")
  a="shape(x,z)<.98&&(landscape.onDock(x,z)||height(x,z)>.52&&(landscape.distance(x,z)>1.20||height(x,z)>landscape.lake.y+.08))"
  b="window.AetheriaFrontier.allowed(x,z,height(x,z),landscape,shape(x,z) / shape(x,z) && shape)&&(window.AetheriaFrontier.water(x,z,height(x,z),landscape)!==null||landscape.onDock(x,z)||height(x,z)>.24)"
  # actual shape function, not computed expression
  b=b.replace("shape(x,z) / shape(x,z) && shape","shape")
  t=rep(t,a,b)
  a="let ground=walkHeight(player.x,player.z);if(!player.crouch"
  b="""let ground=walkHeight(player.x,player.z),water=window.AetheriaFrontier.water(player.x,player.z,height(player.x,player.z),landscape);player.swimming=water!==null;player.diving=player.swimming&&keys.has('control');player.climbing=!player.swimming&&window.AetheriaFrontier.climbable(player)&&keys.has(' ');player.rolling=clock<(player.rollUntil||0);
if(player.swimming){player.crouch=false;player.vy=0;let target=player.diving?Math.max(ground+.06,water-2.15):Math.max(ground+.04,water-.86);player.y=mix(player.y,target,1-Math.exp(-dt*7));player.air=0}
else if(player.climbing){player.vy=0;player.y=Math.min(ground+1.6,Math.max(ground,player.y)+dt*1.6);player.air=0}
else{if(!player.crouch"""
  t=rep(t,a,b)
  t=rep(t,"player.air=clamp((player.y-ground)/.7,0,1);","player.air=clamp((player.y-ground)/.7,0,1)}")
  t=rep(t,"nearActivity=activities.find(a=>Math.hypot(player.x-a.x,player.z-a.z)<3.6)||null;","window.AetheriaFrontier.tick(player,now);nearActivity=activities.find(a=>Math.hypot(player.x-a.x,player.z-a.z)<3.6)||null;")
  t=rep(t,"$('interact').style.display=nearActivity?'block':'none';if(nearActivity)$('interact').textContent='F · '+nearActivity.title;","const nearbyPortal=window.AetheriaFrontier.portal(player);$('interact').style.display=nearActivity||nearbyPortal?'block':'none';if(nearbyPortal)$('interact').textContent='F · Portaal '+nearbyPortal.name;else if(nearActivity)$('interact').textContent='F · '+nearActivity.title;")
  t=rep(t,"if(k==='b'){e.preventDefault();emotes()}","if(k==='x'&&active&&!player.swimming&&!document.querySelector('.panel.show')){player.rollUntil=clock+.65;player.emote='';player.crouch=false;notify('Rol')}else if(k==='control'){keys.add('control')}else if(k==='b'){e.preventDefault();emotes()}")
  t=rep(t,"$('touchCrouch').onclick=toggleCrouch;","window.AetheriaDance=()=>{if(active){player.emote='dance';player.emoteAge=0;player.crouch=false;for(const p of document.querySelectorAll('.panel.show'))p.classList.remove('show');keys.clear()}};window.AetheriaFrontier.attach({travel,notify,height:walkHeight});$('touchCrouch').onclick=toggleCrouch;")
  t=rep(t,"camera.y=Math.max(camera.y,walkHeight(camera.x,camera.z)+.6)","camera.y=Math.max(camera.y,walkHeight(camera.x,camera.z)+(player.diving?.12:.6))")
  t=rep(t,"player.cosmetic=window.AetheriaPreviewStyle||window.AetheriaWalletStyle||'default';let peers=","window.AetheriaListener={x:player.x,z:player.z,yaw};player.cosmetic=window.AetheriaPreviewStyle||window.AetheriaWalletStyle||'default';let peers=")
  t=rep(t,"window.AetheriaFXGuard.run(\"atmosphere\",","window.AetheriaFXGuard.run('frontier',()=>window.AetheriaFrontier.draw(ctx,three&&window.aetheriaThree?three.project:project,window.aetheriaGame,clock,player));window.AetheriaFXGuard.run(\"atmosphere\",")
  t=rep(t,"player.cosmetic=window.AetheriaPreviewStyle||window.AetheriaWalletStyle||'default';let peers=","player.cosmetic=window.AetheriaPreviewStyle||window.AetheriaWalletStyle||'default';let peers=")
  # local editor persist per browser, sync public cosmetic choices
  t=rep(t,"window.aetheriaGame={","const appearanceKeys=['hairChoice','trimChoice','accChoice'];try{let ap=localStorage.getItem('aetheria-appearance')||'000';if(/^[0-3]{3}$/.test(ap))appearanceKeys.forEach((k,i)=>$(k).value=ap[i])}catch{}function setAppearance(){player.appearance=appearanceKeys.map(k=>$(k).value).join('');try{localStorage.setItem('aetheria-appearance',player.appearance)}catch{}}appearanceKeys.forEach(k=>$(k).onchange=setAppearance);setAppearance();window.aetheriaGame={")
  t=rep(t,"if(worldOverride)$('skyEventTime').textContent=","$('directorLive').textContent=worldOverride?'Actief: '+window.AetheriaAdminEvents[worldOverride.kind].label+' · '+Math.ceil(Math.max(0,worldOverride.end-clock))+' s':'Geen actief wereldevent';if(worldOverride)$('skyEventTime').textContent=")
  t=rep(t,"if(shape(p.x,p.z)<.95)","if(window.AetheriaFrontier.allowed(p.x,p.z,height(p.x,p.z),landscape,shape)&&height(p.x,p.z)>.52)")
  t=rep(t,"player.rolling=clock<(player.rollUntil||0);","player.rolling=clock<(player.rollUntil||0);document.body.classList.toggle('underwater',player.diving);if(player.rolling&&!forward&&!side){moveX=Math.sin(player.angle)*5;moveZ=-Math.cos(player.angle)*5}")
  t=rep(t,"player.y=Math.min(ground+1.6,Math.max(ground,player.y)+dt*1.6)","player.y=Math.min(ground+.05,player.y+dt*1.6)")
  t=rep(t,"player.rollUntil=clock+.65","player.rollUntil=clock+.90")
  t=rep(t,"if(active){if(!playing)keys.clear();","if(active){if(!playing)keys.clear();")
  return t
 edit('game.js',game)
 def camera(t):
  t=rep(t,'const wanted=portrait?3.65:this.target;','const wanted=player.diving?0:portrait?3.65:this.target;')
  t=rep(t,'const lower=player.crouch?.65:player.emote===\'sit\'?.72:0;','const lower=player.diving?1.40:player.swimming?.62:player.crouch?.65:player.emote===\'sit\'?.72:0;')
  t=rep(t,'height(x,z)+.45+1.6*blend','height(x,z)+(player.diving?.15:.45)+1.6*blend')
  return t
 edit('camera-polish.js',camera)
 def engine(t):
  # smooth constructed clothing geometry instead of spherical limbs
  t=rep(t,'function avatar(remote=false,style=\'boy\',cosmetic=\'default\')','const sleeveGeometry=new T.LatheGeometry([new T.Vector2(.03,-.57),new T.Vector2(.66,-.48),new T.Vector2(.83,-.35),new T.Vector2(.95,-.1),new T.Vector2(1,.24),new T.Vector2(.89,.43),new T.Vector2(.53,.53),new T.Vector2(.03,.57)],16);const bootGeometry=new T.BoxGeometry(1,1,1,2,2,2);function avatar(remote=false,style=\'boy\',cosmetic=\'default\',appearance=\'000\')')
  t=rep(t,'hair=material(palette.hair)','hair=material([palette.hair,0x44332a,0x9b5934,0xb3a38b][+appearance[0]]||palette.hair)')
  t=rep(t,'trim=material(girl?0x9d8db9:0x7aa89e)','trim=material([girl?0x9d8db9:0x7aa89e,0xb4bdc5,0xd3af6a,0x555b8f][+appearance[1]])')
  t=rep(t,'mesh(body,capsule,coat,0,1.09,0,.37,.31,.23)','mesh(body,sleeveGeometry,coat,0,1.09,0,.225,.52,.15)')
  t=rep(t,'mesh(leg,capsule,pants,0,-.18,0,.15,.18,.15)','mesh(leg,sleeveGeometry,pants,0,-.18,0,.103,.38,.105)')
  t=rep(t,'mesh(shin,capsule,pants,0,-.14,0,.125,.15,.13)','mesh(shin,sleeveGeometry,pants,0,-.15,0,.078,.31,.079)')
  t=rep(t,'mesh(shin,capsule,leather,0,-.235,.009,.144,.105,.15)','mesh(shin,sleeveGeometry,leather,0,-.235,.009,.083,.22,.091)')
  t=rep(t,'mesh(shin,sphere,leather,0,-.35,.055,.093,.092,.17)','mesh(shin,bootGeometry,leather,0,-.35,.06,.17,.13,.29)')
  t=rep(t,'mesh(arm,capsule,coat,0,-.14,0,.13,.15,.13)','mesh(arm,sleeveGeometry,coat,0,-.135,0,.078,.29,.081)')
  t=rep(t,'mesh(fore,capsule,coat,0,-.10,0,.11,.11,.11)','mesh(fore,sleeveGeometry,coat,0,-.106,0,.066,.245,.068)')
  t=rep(t,'mesh(fore,capsule,leather,0,-.13,0,.13,.06,.12)','mesh(fore,sleeveGeometry,leather,0,-.165,0,.065,.09,.065)')
  t=rep(t,'mesh(fore,sphere,skin,0,-.225,0,.061,.082,.05)','mesh(fore,sleeveGeometry,skin,0,-.235,0,.043,.115,.032)')
  t=rep(t,'return {group,body,head,faceMat,eyes,blinkState:false','if(appearance[2]==="1")mesh(body,box,bag,.24,1.02,-.05,.17,.22,.12);if(appearance[2]==="2")mesh(head,sleeveGeometry,coat,0,.17,-.045,.21,.23,.21);if(appearance[2]==="3")mesh(body,box,metal,.15,1.16,.19,.075,.075,.03);return {group,body,head,faceMat,eyes,appearance,blinkState:false')
  t=rep(t,'self.cosmetic!==player.cosmetic','self.cosmetic!==player.cosmetic||self.appearance!==(player.appearance||\'000\')')
  t=rep(t,'self=avatar(false,player.avatar,player.cosmetic)','self=avatar(false,player.avatar,player.cosmetic,player.appearance||\'000\')')
  t=rep(t,'others.get(id).cosmetic!==p.cosmetic','others.get(id).cosmetic!==p.cosmetic||others.get(id).appearance!==(p.appearance||\'000\')')
  t=rep(t,"avatar(true,p.avatar||'boy',p.cosmetic||'default')","avatar(true,p.avatar||'boy',p.cosmetic||'default',p.appearance||'000')")
  t=rep(t,"if(!pose.emote||pose.emote!=='wave')R.fore.rotation.z=0;","if(!pose.emote||pose.emote!=='wave')R.fore.rotation.z=0;if(p.swimming){a.body.rotation.x=p.diving?1.15:.72;a.arms.forEach(({arm,fore},i)=>{arm.rotation.x=Math.sin(a.phase+i*Math.PI)*1.3;fore.rotation.x=-.8});a.legs.forEach(({leg,shin},i)=>{leg.rotation.x=Math.sin(a.phase+i*Math.PI)*.4;shin.rotation.x=.25})}if(p.climbing){a.arms.forEach(({arm,fore},i)=>{arm.rotation.x=-1.9+Math.sin(a.phase+i*Math.PI)*.4;fore.rotation.x=-.5})}if(p.rolling){a.body.rotation.x=1.3;a.body.position.y=-.25;a.legs.forEach(({leg,shin})=>{leg.rotation.x=-1.1;shin.rotation.x=1.6})}")
  t=rep(t,"let living=null;","let frontier=null;window.AetheriaFXGuard.run('frontier3d',()=>{frontier=window.AetheriaFrontier.create(T,G,scene)});let living=null;")
  t=rep(t,"window.AetheriaFXGuard.run('living3d',()=>living?.update(s));","window.AetheriaFXGuard.run('frontier3d',()=>frontier?.update(s));window.AetheriaFXGuard.run('living3d',()=>living?.update(s));")
  t=rep(t,"mesh(body,sphere,coat,0,1.32,0,.27,.15,.15)","mesh(body,sleeveGeometry,coat,0,1.30,0,.215,.23,.145)")
  t=rep(t,"mesh(body,sphere,trim,side*.215,1.31,0,.108,.075,.15)","mesh(body,sleeveGeometry,trim,side*.215,1.30,0,.082,.14,.12)")
  t=rep(t,"mesh(tail,sphere,coat,0,-.175,-.04,.135,.23,.09)","mesh(tail,sleeveGeometry,coat,0,-.175,-.04,.12,.37,.075)")
  t=rep(t,"if(p.rolling){a.body.rotation.x=1.3;","a.rollPhase=p.rolling?Math.min(1,(a.rollPhase||0)+dt/.9):0;if(p.rolling){a.body.rotation.x=a.rollPhase*Math.PI*2;")
  return t
 edit('engine.js',engine)
 def shared(t):
  t=rep(t,"...window.AetheriaLiving.action(p)}","...window.AetheriaLiving.action(p),swimming:!!p.swimming,diving:!!p.diving,climbing:!!p.climbing,rolling:!!p.rolling,appearance:/^[0-3]{3}$/.test(p.appearance||'')?p.appearance:'000'}")
  t=rep(t,"const y=height(x,z)+lerp(groundOffset(a,height),groundOffset(b,height),t);","const y=a.swimming||b.swimming?lerp(a.y,b.y,t):height(x,z)+lerp(groundOffset(a,height),groundOffset(b,height),t);")
  return rep(t,"crouch:b.crouch,emote:","crouch:b.crouch,swimming:b.swimming,diving:b.diving,climbing:b.climbing,rolling:b.rolling,appearance:b.appearance,emote:")
 edit('shared-world.js',shared)
 def lobby(t):
  t=rep(t,'emoteAge:p.emoteAge||0,message,ceremony,shrine','emoteAge:p.emoteAge||0,swimming:!!p.swimming,diving:!!p.diving,climbing:!!p.climbing,rolling:!!p.rolling,appearance:p.appearance||\'000\',social:window.AetheriaSocial.take(),message,ceremony,shrine')
  t=rep(t,'window.onAccountUpdate(data.account);','window.onAccountUpdate(data.account);window.AetheriaSocial.receive(data.social);')
  return t
 edit('lobby.js',lobby)
 def voice(t):
  t=rep(t,'distance/18','distance/42')
  t=rep(t,'ch.gain.disconnect();channels.delete(id)','ch.gain.disconnect();ch.pan?.disconnect();channels.delete(id)')
  t=rep(t,'gain.connect(gainMaster);ch={gain,next:','let pan=ctx.createStereoPanner?.();if(pan){gain.connect(pan);pan.connect(gainMaster)}else gain.connect(gainMaster);ch={gain,pan,next:')
  t=rep(t,'else channels.get(id).gain.gain.setTargetAtTime(gain,ctx.currentTime,.12)','else{const ch=channels.get(id),p=nearby.find(p=>p.id===id),v=window.AetheriaListener;if(ch.pan&&v&&p){let dx=p.x-v.x,dz=p.z-v.z;ch.pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,(dx*Math.cos(v.yaw)+dz*Math.sin(v.yaw))/Math.max(1,Math.hypot(dx,dz)))),ctx.currentTime,.16)}ch.gain.gain.setTargetAtTime(gain,ctx.currentTime,.12)}')
  return t
 edit('voice.js',voice)
 def music(t):
  t=rep(t,"coast:{beat:.82","cave:{beat:1.13,chords:[[43,50,55,60],[41,48,53,57],[38,45,50,53],[40,47,52,55],[43,50,57,62],[41,48,55,60],[38,45,52,55],[40,47,55,59]],mel:[2,3,1],shift:12,tone:.8},\n underwater:{beat:1.06,chords:[[45,52,57,64],[48,55,60,67],[46,53,58,65],[43,50,55,62],[45,52,59,64],[48,55,62,69],[46,53,60,67],[43,50,57,64]],mel:[3,1,2],shift:12,tone:.9},\n coast:{beat:.82")
  t=rep(t,"mode==='auto'?(rain>.35?","mode==='auto'?(player.swimming?'underwater':Math.hypot(player.x+40,player.z-8)<12?'cave':rain>.35?")
  return t
 edit('soundscape.js',music)
 def catalog(t):
  t=t.rstrip();assert t.endswith('];')
  choices=[('atlas','Atlasjas','#344e5b','#9ac1c8'),('saffron','Saffraanreiziger','#9d713a','#f0c781'),('obsidian','Obsidian Mantel','#303743','#bbb8cd'),('moss','Mos & Linnen','#4c6250','#b8cc98'),('reef','Rifwachter','#226c77','#8ed8ca'),('quartz','Quartz Expedition','#b2a898','#e4d7b5')]
  rows=[f"{{id:'{id}',name:'{name}',cost:{75+i*15},bit:{65536<<i},category:'outfits',color:'{col}',coat:'{coat}',bag:'#594839',description:'Originele Aetheria reisoutfit.'}}" for i,(id,name,coat,col) in enumerate(choices)]
  return t[:-2]+',\n'+',\n'.join(rows)+'\n];\n'
 edit('catalog.js',catalog)
 def staff(t):
  return rep(t,"$('eventStopNow').onclick=()=>act('eventstop');","$('eventFilter').oninput=e=>{const q=e.target.value.toLowerCase();for(const b of $('eventButtons').querySelectorAll('button'))b.hidden=!(b.textContent+' '+b.title).toLowerCase().includes(q)};$('eventStopNow').onclick=()=>act('eventstop');")
 edit('staff.js',staff)

 def wildlife(t):
  if "animalTextures" in t:return t
  t=rep(t,"const speciesType=species[i%3]","const speciesType=species[i%3]")
  t=rep(t,"a=t*(speciesType==='bird'?.16:.085)+i*2.399","a=t*(speciesType==='bird'?.16:.085)+i*2.399+Math.sin(t*.12+i)*.45")
  t=rep(t,"phase:t*(speciesType==='rabbit'?6:4)+i,scale:","phase:t*(speciesType==='rabbit'?6:4)+i,rest:speciesType!=='bird'&&Math.sin(t*.11+i)>.5,scale:")
  t=rep(t,"length:24},(_,i)=>animal","length:36},(_,i)=>animal")
  t=rep(t,"u.head.rotation.x=Math.sin(p.phase*.3)*.10","u.head.rotation.x=p.rest?.55:Math.sin(p.phase*.3)*.10")
  t=rep(t,"l.rotation.x=Math.sin(p.phase+j%2*Math.PI+(j>=2?Math.PI:0))*.29","l.rotation.x=p.rest?0:Math.sin(p.phase+j%2*Math.PI+(j>=2?Math.PI:0))*.29")
  t=rep(t,"(quality<.85?12:24)","(quality<.85?16:36)")
  return t
 edit('living-world.js',wildlife)
 p=s/'index.html';t=p.read_text();p.write_text(t.replace('</head>','<style>body.underwater #render3d{filter:sepia(.14) saturate(.72) hue-rotate(11deg) brightness(.77)}#partyMembers button,#friendList button{margin:4px;padding:7px}#partyMembers,#friendList{padding:5px 0}.adventurePanel details{padding:8px;margin:6px 0;background:#203d40;border-radius:12px}.adventurePanel details button{padding:7px;margin:3px}</style></head>',1))
 p=root/'tests/accounts.mjs';t=p.read_text();p.write_text(t.replace('Catalog.length,17','Catalog.length,23').replace('map(i=>i.id)).size,17','map(i=>i.id)).size,23').replace("let unowned=await api","let atlas=await api('economy',peer,{session:peer.s,wallet:token(),action:'buy',item:'atlas'});assert.equal(atlas.wallet.equipped,'atlas');assert.ok(atlas.wallet.owned&65536);await api('economy',peer,{session:peer.s,wallet:token(),action:'equip',item:'aurora'});let unowned=await api"))
 p=root/'tests/settings-music.mjs';t=p.read_text();p.write_text(t.replace("'dawn','coast']","'dawn','coast','cave','underwater']").replace('size,6','size,8').replace('six original','eight original'))
 p=root/'tests/expansion.mjs';t=p.read_text();p.write_text(t.replace("'landscape','celestial','expansion'","'landscape','celestial','expansion','frontier-world'"))
 def sound(t):
  t=rep(t,"this.water=this.layer('lowpass',390,.45);","this.water=this.layer('lowpass',390,.45);this.waterPan=ctx.createStereoPanner?.();if(this.waterPan){this.water.gain.disconnect();this.water.gain.connect(this.waterPan);this.waterPan.connect(this.amb)}")
  t=rep(t,"this.wind.gain.gain.setTargetAtTime","if(this.waterPan){let yaw=window.AetheriaListener?.yaw||0,dx=13-player.x,dz=11-player.z;this.waterPan.pan.setTargetAtTime(clamp((dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(1,Math.hypot(dx,dz)),-1,1)*pond,t,.35)}this.wind.gain.gain.setTargetAtTime")
  return t
 edit('soundscape.js',sound)
