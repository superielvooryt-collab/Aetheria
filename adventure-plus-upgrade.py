def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 from pathlib import Path
 (s/'wild-nature.js').write_text(Path('wild-nature.js').read_text())
 def html(t):
  t=rep(t,'<script src="game.js"></script>','<script src="wild-nature.js"></script><script src="game.js"></script>')
  t=rep(t,'</head>','''<style>#gearPanel{position:fixed;right:14px;top:82px;z-index:98;max-width:min(330px,90vw);padding:16px;background:#10292e;color:#eef6e9;border:1px solid #799286;border-radius:15px}#gearPanel button{margin:4px}body:not(.playing) #gearPanel{display:none!important}</style></head>''')
  t=rep(t,'<button id="housingBtn"','<button id="gearBtn" aria-label="Rugzak en uitrusting" title="Rugzak en uitrusting">◈</button><button id="housingBtn"')
  return rep(t,'<section class="panel" id="worldBuildPanel"','<section class="panel" id="gearPanel"><button id="gearClose" class="panel-close" aria-label="Sluiten">×</button><h2>Rugzak &amp; uitrusting</h2><p id="gearStatus">Handen vrij</p><button data-gear="lantern">Reislantaarn</button><button data-gear="compass">Kompas</button><button data-gear="none">Opbergen</button><button id="gearCamera">Wissel perspectief</button></section><section class="panel" id="worldBuildPanel"')
 edit('index.html',html)
 def game(t):
  t=t.replace('if(r)return r.y;','if(r)return window.AetheriaRealmsData.realmFloor(r,x,z);')
  t=rep(t,'h=h*(1-blend)+cave.y*blend','h=h*(1-blend)+cave.entryY*blend')
  t=rep(t,'return window.AetheriaWorldLots.lotAt(x,z)?.y??h','return window.AetheriaWorldLots.lotAt(x,z)?.y??(window.AetheriaWildNature?.channel(x,z,h)??h)')
  t=rep(t,'window.AetheriaFrontier.water(player.x,player.z,height(player.x,player.z),landscape);player.swimming','(window.AetheriaWildNature.surface(player.x,player.z,height)??window.AetheriaFrontier.water(player.x,player.z,height(player.x,player.z),landscape));player.swimming')
  t=rep(t,'window.AetheriaWorldBuilder.tick(player);','window.AetheriaWorldBuilder.tick(player);window.AetheriaWildNature.step(player,now,walkHeight,window.AetheriaRealmsData.seasonAt(Date.now()),rain);')
  t=rep(t,'window.AetheriaLiving.draw(ctx,project,window.aetheriaGame,Date.now()/1000%86400,atmosphere,player,quality));','window.AetheriaLiving.draw(ctx,project,window.aetheriaGame,Date.now()/1000%86400,atmosphere,player,quality));window.AetheriaWildNature.fallback(ctx,project,player,walkHeight,now,quality);')
  t=rep(t,'window.AetheriaSaveNow=()=>','''const gearPanel=$('gearPanel');$('gearBtn').onclick=()=>{let open=gearPanel.classList.contains('show');document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show'));gearPanel.classList.toggle('show',!open)};$('gearClose').onclick=()=>gearPanel.classList.remove('show');document.querySelectorAll('[data-gear]').forEach(b=>b.onclick=()=>{player.gear=b.dataset.gear;$('gearStatus').textContent=({lantern:'Reislantaarn uitgerust',compass:'Kompas uitgerust',none:'Handen vrij'})[player.gear];gearPanel.classList.remove('show')});$('gearCamera').onclick=()=>{cameraRig.set(firstPerson?6.5:0);gearPanel.classList.remove('show')};window.AetheriaSaveNow=()=>''')
  t=rep(t,'for(const f of terrain){if(f.v.every','for(const f of terrain){if(f.v.some(p=>window.AetheriaRealmsData.isCave(window.AetheriaRealmsData.realmAt(p[0],p[2]))))continue;if(f.v.every')
  t=rep(t,'waterFaces.forEach(cacheFace);','''if(window.AetheriaWildNature){for(let z=-130;z<-80;z+=.75){let a=z,b=z+.75,ax=window.AetheriaWildNature.riverX(a),bx=window.AetheriaWildNature.riverX(b),wa=window.AetheriaWildNature.riverWidth(a)*.86,wb=window.AetheriaWildNature.riverWidth(b)*.86,ay=height(ax,a)+.72,by=height(bx,b)+.72;waterFaces.push({v:[[ax-wa,ay,a],[ax+wa,ay,a],[bx+wb,by,b],[bx-wb,by,b]],color:'#538d9e',mat:2})}}waterFaces.forEach(cacheFace);''')
  t=rep(t,'atmosphere.day*=1-rain*.34;', '''if(worldOverride?.kind==='eclipse'){let age=atmosphere.eventAge,cover=clamp(Math.min(age/10,(worldOverride.end-clock)/10));atmosphere.eclipse=cover;atmosphere.day*=1-cover*.96;atmosphere.night=Math.max(atmosphere.night,cover*.88);atmosphere.light*=1-cover*.86;atmosphere.fog=atmosphere.fog.map((v,i)=>mix(v,[.13,.16,.28][i],cover*.78))}atmosphere.day*=1-rain*.34;''')
  t=rep(t,'blocked:(x,z)=>cameraTrees.some','blocked:(x,z)=>window.AetheriaWorldBuilder.blocks(player.x,player.z,x,z)||cameraTrees.some')
  return t
 edit('game.js',game)
 def biome(t):
  t=t.replace('window.AetheriaWorldLots.LOTS','window.AetheriaWorldLots.ALL_LOTS').replace('6*bell(x,z,-107,-19,20,40)','6*bell(x,z,-107,-19,20,40)+7*bell(x,z,28,-108,20,14)+6*bell(x,z,-91,-96,17,15)')
  return rep(t,'function dist(b,x,z){','trails.push([[-18,-65],[-31,-75],[-24,-84],[-40,-89],[-34,-98],[-48,-105]],[[76,-77],[62,-87],[56,-98],[47,-110],[37,-116]],[[35,-84],[24,-95],[20,-105],[30,-120]]);function dist(b,x,z){')
 edit('biomes-world.js',biome)
 def engine(t):
  t=rep(t,'let realmsWorld=window.AetheriaRealms.create(T,G,scene),','const wildNature=window.AetheriaWildNature.create(T,G,scene);const travelLight=new T.PointLight(0xffc777,0,12,1.8);scene.add(travelLight);let realmsWorld=window.AetheriaRealms.create(T,G,scene),')
  t=rep(t,'m.visible=region==="main"||region==="castle"||atMouth','m.visible=region==="main"||region==="castle"||atMouth;water.visible=region==="main"||region==="castle"')
  t=rep(t,'const region=window.AetheriaRealmsData.realmAt(player.x,player.z)?.id||"main";','window.AetheriaFXGuard.run("wildNature",()=>wildNature.update(s));travelLight.position.set(player.x+.25,player.y+1.35,player.z);travelLight.intensity=player.gear==="lantern"?9:0;const region=window.AetheriaRealmsData.realmAt(player.x,player.z)?.id||"main";')
  t=rep(t,'a.body.rotation.x=p.diving?1.15:.72;a.arms.forEach(({arm,fore},i)=>{arm.rotation.x=Math.sin(a.phase+i*Math.PI)*1.3;fore.rotation.x=-.8});a.legs.forEach(({leg,shin},i)=>{leg.rotation.x=Math.sin(a.phase+i*Math.PI)*.4;shin.rotation.x=.25})','a.body.rotation.x=p.diving?1.36:.98;a.body.position.y+=Math.sin(a.phase*2)*.045;a.arms.forEach(({arm,fore},i)=>{let f=a.phase+i*Math.PI;arm.rotation.x=-.55+Math.sin(f)*1.55;arm.rotation.z=(i?1:-1)*(.18+.16*Math.cos(f));fore.rotation.x=-.35-.85*Math.max(0,Math.sin(f))});a.legs.forEach(({leg,shin},i)=>{let f=a.phase*1.6+i*Math.PI;leg.rotation.x=Math.sin(f)*.52;shin.rotation.x=.18+.36*Math.max(0,-Math.sin(f))})')
  t=rep(t,'a.coatTails.forEach((t,i)=>{t.rotation.x=.12+Math.sin(a.phase+(i?0:Math.PI))*.16*a.amp;t.rotation.z=Math.sin(a.phase*.45+i)*.04})','a.coatTails.forEach((t,i)=>{let gust=Math.sin(performance.now()*.0018+i*.8)*.075;t.rotation.x=.12+Math.sin(a.phase+(i?0:Math.PI))*.16*a.amp+gust;t.rotation.z=Math.sin(a.phase*.45+i)*.04+gust*.45})')
  t=rep(t,'const eyes=[];const faceMat=skin;','const eyes=[],brows=[];const faceMat=skin;')
  t=rep(t,'mesh(head,sphere,lip,0,-.032,.142,.046,.006,.008);','const mouth=mesh(head,sphere,lip,0,-.032,.142,.046,.006,.008);')
  t=rep(t,'brow.rotation.z=s*.12;','brow.rotation.z=s*.12;brows.push(brow);')
  t=rep(t,'head,faceMat,eyes,appearance','head,faceMat,eyes,brows,mouth,appearance')
  t=rep(t,'a.head.rotation.z=Math.sin(a.phase*.5)*.035*a.amp;', 'a.mouth.scale.y=.006*(1+(p.emote==="cheer"?2.4:.22*Math.sin(a.phase*.8)));a.brows.forEach((b,i)=>{b.position.y=.106+(p.emote==="cheer"?.010:Math.sin(a.phase*.25+i)*.0015)});a.head.rotation.z=Math.sin(a.phase*.5)*.035*a.amp;')
  t=rep(t,'let coatTails=[];','if(look?.bit){mesh(body,box,trim,0,1.10,.184,.39,.085,.035);for(let side of [-1,1]){let shoulder=mesh(body,sphere,coat,side*.205,1.42,.015,.11,.08,.15);shoulder.rotation.z=side*.19;mesh(body,box,trim,side*.16,1.03,.168,.035,.28,.036)}}let coatTails=[];')
  return t
 edit('engine.js',engine)
 edit('pbr-detail.js',lambda t:rep(t,"if(local){let d=","if(p.gear==='lantern')return 'torch';if(p.gear==='compass')return 'compass';if(local){let d="))

 def sky(t):
  t=rep(t,"if(style==='moon'||style==='eclipse'){","if(style==='moon'){")
  return t
 edit('sky-events.js',sky)
 def atm(t):
  a="ctx.arc(x,y,r,0,2*M.PI);ctx.fill();ctx.globalAlpha=1}"
  b="ctx.arc(x,y,r,0,2*M.PI);ctx.fill();ctx.globalAlpha=1;if(s.eclipse>0&&sp){const cover=s.eclipse,offset=(1-cover)*r*2.7;glow(ctx,x,y,r*3.4,'255,226,180',cover*.9);ctx.fillStyle='#111321';ctx.beginPath();ctx.arc(x-offset,y,r*1.03,0,2*M.PI);ctx.fill();ctx.strokeStyle='rgba(255,244,204,'+cover*.85+')';ctx.lineWidth=1.2;ctx.stroke()}}"
  t=rep(t,a,b)
  t=rep(t,"strength=(1-night)*(1-(s.rain||0)*.92)","strength=Math.max(1-night,s.eclipse||0)*(1-(s.rain||0)*.92)")
  t=rep(t,'window.AetheriaRealmScenery.drawHorizon(ctx,W,hh,yaw,pitch,s);', '''if(s.realmId==='main'||s.realmId==='castle'){for(let i=0;i<3;i++){let x=((i*.39-yaw*.06+clock*.00033)%1+1)%1*W-W*.31;ctx.globalAlpha=(1-night*.6)*.28;ctx.drawImage(cloudMasks[gold>.40?1:0],x,hh*(.25+i*.045),W*.65,hh*.13)}ctx.globalAlpha=1}window.AetheriaRealmScenery.drawHorizon(ctx,W,hh,yaw,pitch,s);''')
  return t
 edit('atmosphere.js',atm)
 edit('natural-visuals.js',lambda t:rep(t,"direct:direct+moonlight","direct:direct*(1-clamp(a.eclipse||0)*.985)+moonlight"))
 def legendary(t):
  a=t.index('function arrival(');b=t.index(' function action(',a)
  t=t[:a]+'''function arrival(kind,age){const style=creatures[kind];if(!style)return null;const t=ease(age/9),a=(age-9)*.13,angle=a+Math.PI*.65;
 if(kind==='solar'){let d=window.AetheriaNatural?.sun(17.65)||[.99,.1,0],u=ease(age/12);return {style,x:d[0]*190*(1-u)+Math.cos(angle)*42*u,z:d[2]*190*(1-u)+(-20+Math.sin(angle)*42)*u,y:18+70*u+Math.sin(a)*8,yaw:-angle,scale:.42+u*2.8,phase:age,flare:Math.sin(Math.PI*C(age/11))}}
 if(kind==='dragon'){const u=ease(age/14);return {style,x:-72*(1-u)+Math.cos(angle)*55*u,z:-91*(1-u)+(-20+Math.sin(angle)*55)*u,y:23+u*58+Math.sin(a)*7,yaw:-angle,scale:1.9+u*2.0,phase:age,flare:Math.sin(Math.PI*C(age/17))}}
 return {style,x:Math.cos(angle)*42+(1-t)*(-110),z:-20+Math.sin(angle)*42+(1-t)*45,y:39+Math.sin(a*1.1)*7+(1-t)*62,yaw:-angle,scale:.85+t*1.35,phase:age,flare:Math.sin(Math.PI*C(age/11))}}
 '''+t[b:]
  return t
 edit('living-world.js',legendary)
 def shared(t):
  return rep(t,'const eventAnchor=kind=>({x:0,y:62,z:-20,yaw:0,scale:2.65});','const eventAnchor=kind=>kind==="eclipse"?{x:15,y:100,z:-55,yaw:0,scale:2.65}:kind==="dragon"?{x:-65,y:56,z:-85,yaw:0,scale:2.65}:kind==="solar"?{x:125,y:32,z:-10,yaw:0,scale:2.65}:({x:0,y:62,z:-20,yaw:0,scale:2.65});')
 edit('shared-world.js',shared)

 def caves(t):
  t=rep(t,'if(!D.bounds(r,x,z))return false;','if(!D.bounds(r,x,z)||!D.cavePass(r,x,z))return false;')
  t=rep(t,'const ok=(x,z)=>D.bounds(r,x,z,.55)','const ok=(x,z)=>D.bounds(r,x,z,.55)&&D.cavePass(r,x,z)')
  # Open lintels above the elevated portal; a 24m ramp slopes down to the actual chambers.
  t=t.replace("y,z+s*(d/4+1.35),1.5,9,d/2-2.7","y,z+s*(d/4+1.35),1.5,r.entryY-y+5,d/2-2.7").replace("y+3.4,z,1.5,5.6,5.4","r.entryY+3.4,z,1.5,1.7,5.4")
  for a,b in [("y+9.5,z,w+2,1.2,d+2","r.entryY+4.9,z,w+2,2.1,d+2"),("y+8.8,z,w,1.3,d","r.entryY+4.9,z,w,2.1,d"),("y,z,1.5,10,d+2","y,z,1.5,r.entryY-y+5,d+2"),("y,z+side*(d/2+.3),w+2,10,1.5","y,z+side*(d/2+.3),w+2,r.entryY-y+5,1.5"),("y,z,1.2,9,d+1","y,z,1.2,r.entryY-y+5,d+1"),("y,z+side*(d/2+.2),w+1,9,1.2","y,z+side*(d/2+.2),w+1,r.entryY-y+5,1.2")]:t=t.replace(a,b)
  a="if(D.isCave(r)){const m=D.caveMouth(r),dir=Math.sign(x);"
  b='''if(D.isCave(r)){const m=D.caveMouth(r),dir=Math.sign(x);for(let j=0;j<24;j++){const ax=m.x+dir*j,bx=m.x+dir*(j+1),ay=D.realmFloor(r,ax,z),by=D.realmFloor(r,bx,z);face(decor,[[ax,ay,z-2.5],[bx,by,z-2.5],[bx,by,z+2.5],[ax,ay,z+2.5]],'#6b7775');for(let s of [-1,1]){B((ax+bx)/2,y,z+s*2.7,1.02,Math.max(.5,(ay+by)/2-y+1.5),.40,'#4c5659');if(j%4===0)C((ax+bx)/2,(ay+by)/2+.7,z+s*2.56,.14,.35,'#9bdef0')}}'''
  t=rep(t,a,b)
  t=t.replace("y+5.25,z,2.4,1.8,3.4","r.entryY+4.8,z,2.4,1.8,3.4")
  return t
 edit('realms-world.js',caves)

 edit('lobby.js',lambda t:t.replace("appearance:p.appearance||'000',","appearance:p.appearance||'000',gear:['lantern','compass'].includes(p.gear)?p.gear:'none',"))
