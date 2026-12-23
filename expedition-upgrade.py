from pathlib import Path
def apply(root):
 s=root/'src'
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 data=Path('expedition-data.mjs').read_text().replace('export const ','const ')
 (s/'expedition-data.js').write_text('window.AetheriaExpeditionData=(()=>{'+data+'\nreturn {SITES,siteAt,nearSite,SECRET}})();')
 for n in ['expedition-world.js','world-weather.js','expedition-life.js']:(s/n).write_text(Path(n).read_text())
 def html(t):
  t=rep(t,'<script src="biomes-world.js"></script>','<script src="expedition-data.js"></script><script src="biomes-world.js"></script>')
  t=rep(t,'<script src="atmosphere.js"></script>','<script src="world-weather.js"></script><script src="atmosphere.js"></script>')
  t=rep(t,'<script src="game.js"></script>','<script src="expedition-world.js"></script><script src="expedition-life.js"></script><script src="game.js"></script>')
  t=rep(t,'<button id="housingBtn"','<button id="expeditionBtn" aria-label="Ontdekkingsreizen" title="Ontdekkingsreizen"><svg class="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 16 2-6 6-2-2 6z"/></svg></button><button id="housingBtn"')
  t=rep(t,'<section class="panel" id="worldBuildPanel"','<section class="panel" id="expeditionPanel"><header><h2>Ontdekkingsreizen</h2><button id="expeditionClose" aria-label="Sluiten">×</button></header><p id="expeditionProgress"></p><p id="expeditionInfo"></p><button id="expeditionAction">Interactie</button><div id="expeditionSites"></div></section><section class="panel" id="worldBuildPanel"')
  return rep(t,'</head>','<style>#expeditionPanel{position:fixed;right:12px;top:82px;width:min(350px,calc(100vw - 24px));max-height:calc(100dvh - 100px);z-index:96;overflow:auto;background:#10292ef5;border:1px solid #6f8e79;border-radius:16px;padding:12px;color:#eef6e9;pointer-events:auto}#expeditionPanel header{display:flex;justify-content:space-between;align-items:center}#expeditionPanel h2{font-size:18px;margin:0}#expeditionSites{display:grid;grid-template-columns:1fr;gap:6px}#expeditionSites button{text-align:left;padding:9px}body:not(.playing) #expeditionPanel{display:none!important}@media(max-width:850px){#expeditionPanel{top:auto;bottom:8px;max-height:60dvh}}</style></head>')
 edit('index.html',html)
 def biome(t):
  t=rep(t,"return h;\n}","for(const s of window.AetheriaExpeditionData?.SITES||[]){const d=Math.hypot(x-s.x,z-s.z);const w=1-smooth(s.r,s.r+7,d);h=h*(1-w)+s.y*w}return h;\n}")
  return rep(t,"return !!window.AetheriaWorldLots.lotAt(x,z,p)||","return !!window.AetheriaExpeditionData?.siteAt(x,z,p)||!!window.AetheriaWorldLots.lotAt(x,z,p)||")
 edit('biomes-world.js',biome)
 edit('scenery.js',lambda t:rep(t,'if(shape(x,z)>.88||','if(window.AetheriaWorldLots.lotAt(x,z,1)||window.AetheriaExpeditionData.siteAt(x,z,1)||shape(x,z)>.88||'))

 def game(t):
  t=rep(t,'window.AetheriaBiomes.decor({height,box,prism,crystal,limb,ellipsoid,decor,obstacles:landscape.obstacles});','window.AetheriaBiomes.decor({height,box,prism,crystal,limb,ellipsoid,decor,obstacles:landscape.obstacles});window.AetheriaExpedition.build({height,box,prism,crystal,limb,ellipsoid,decor,obstacles:landscape.obstacles});')
  t=rep(t,'function interact(){if(window.AetheriaHousing.interact(player))','function interact(){if(window.AetheriaWorldBuilder.interact(player)||window.AetheriaExpedition.interact(player))return;if(window.AetheriaHousing.interact(player))')
  t=rep(t,'window.AetheriaWorldBuilder.init({travel,notify});','window.AetheriaWorldBuilder.init({travel,notify});window.AetheriaExpedition.init({travel,notify});')
  t=rep(t,'window.AetheriaWorldBuilder.tick(player);','window.AetheriaWorldBuilder.tick(player);window.AetheriaExpedition.tick(player,now);')
  t=rep(t,'const cavePrompt=window.AetheriaHousing.prompt(player)','const cavePrompt=window.AetheriaWorldBuilder.prompt(player)||window.AetheriaExpedition.prompt(player)||window.AetheriaHousing.prompt(player)')
  t=rep(t,'const playing=active&&','const playing=active&&!window.AetheriaExpedition.riding&&')
  t=rep(t,'let ground=walkHeight(player.x,player.z),water=','let ground=window.AetheriaWorldBuilder.floorHeight(player.x,player.z,walkHeight(player.x,player.z),player.y),water=')
  t=rep(t,"player.climbing=!player.swimming&&window.AetheriaFrontier.climbable(player)&&keys.has(' ');","player.climbing=!player.swimming&&window.AetheriaFrontier.climbable(player)&&(keys.has(' ')||control.jump);")
  a="let weatherTarget=eventDef?.rain!==undefined?eventDef.rain:weatherMode==='rain'?1:weatherMode==='auto'&&Math.sin(Date.now()/330000)>.6?1:0;"
  t=rep(t,a,"const climate=window.AetheriaWorldWeather.weather(Date.now(),weatherMode,eventDef?.rain);if(eventDef?.effect==='rainbow')climate.rainbow=1;atmosphere.weather=climate;let weatherTarget=climate.rain;")
  t=rep(t,'atmosphere.rain=rain;','atmosphere.rain=rain;atmosphere.quality=quality;')
  t=rep(t,'if(preview&&sky)focusSky();','if(sky&&early&&!matchMedia("(prefers-reduced-motion: reduce)").matches)focusSky();')
  # protect added landmarks from scatter clutter
  t=rep(t,'||window.AetheriaWorldLots.lotAt(x,z,2))continue;','||window.AetheriaWorldLots.lotAt(x,z,2)||window.AetheriaExpeditionData.siteAt(x,z,2))continue;')
  return t
 edit('game.js',game)
 def atmosphere(t):
  return rep(t,'window.AetheriaRealmScenery.drawHorizon(ctx,W,hh,yaw,pitch,s);','window.AetheriaWorldWeather.sky(ctx,W,hh,yaw,pitch,s,s.quality);window.AetheriaRealmScenery.drawHorizon(ctx,W,hh,yaw,pitch,s);')
 edit('atmosphere.js',atmosphere)
 edit('settings.js',lambda t:rep(t,"weatherMode:'clear'","weatherMode:'auto'"))
 def engine(t):
  t=rep(t,'let frontier=null;','let expeditionLife=null;window.AetheriaFXGuard.run("expeditionLife",()=>{expeditionLife=window.AetheriaExpeditionLife.create(T,G,scene)});let frontier=null;')
  t=rep(t,'const region=window.AetheriaRealmsData.realmAt(player.x,player.z)?.id||"main";','window.AetheriaFXGuard.run("expeditionLife",()=>expeditionLife?.update(s));const region=window.AetheriaRealmsData.realmAt(player.x,player.z)?.id||"main";')
  t=rep(t,'fog.density=lighting.fog;','fog.density=lighting.fog+(inside?0:(atmosphere.weather?.mist||0)*.018);')
  t=rep(t,'wind.value=windOn?1:0;','wind.value=windOn?(atmosphere.weather?.wind||1):0;')
  t=rep(t,'uNight:{value:0}};','uNight:{value:0},uStorm:{value:0}};')
  t=rep(t,'uniform float uNight;uniform sampler2D uShore;','uniform float uNight;uniform float uStorm;uniform sampler2D uShore;')
  t=rep(t,'float w=waves(p*.66);','float w=waves(p*.66);')
  t=rep(t,'vec3 color=mix(depthColor*.70,reflectColor,.09+.90*f);','vec3 color=mix(depthColor*.70,reflectColor,.09+.90*f);color=mix(color,vec3(.12,.22,.25),uStorm*.48);')
  t=rep(t,'waterUniform.uNight.value=atmosphere.night;','waterUniform.uNight.value=atmosphere.night;waterUniform.uStorm.value=atmosphere.weather?.storm||0;')
  t=rep(t,'vertexShader:`varying vec3 vWorld;void main(){vWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);}`','vertexShader:`varying vec3 vWorld;uniform float uTime;uniform float uStorm;uniform sampler2D uShore;void main(){vWorld=(modelMatrix*vec4(position,1.)).xyz;float bottom=texture2D(uShore,clamp(vWorld.xz/vec2(320.,288.)+.5,0.,1.)).r*24.-8.;float fade=smoothstep(.15,1.9,vWorld.y-bottom);vWorld.y+=fade*(.04+uStorm*.13)*(sin(vWorld.x*.45+vWorld.z*.32+uTime*1.7)+.4*sin(vWorld.x*.9-vWorld.z*.8-uTime*2.1));gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);}`')
  t=rep(t,'new T.PlaneGeometry(420,420),waterMaterial','new T.PlaneGeometry(420,420,112,112),waterMaterial')
  t=rep(t,"if(p.climbing){a.arms.forEach(({arm,fore},i)=>{arm.rotation.x=-1.9+Math.sin(a.phase+i*Math.PI)*.4;fore.rotation.x=-.5})}","if(p.climbing){a.body.rotation.x=.16;a.arms.forEach(({arm,fore},i)=>{arm.rotation.x=-1.85+Math.sin(a.phase+i*Math.PI)*.56;fore.rotation.x=-.65+Math.cos(a.phase+i*Math.PI)*.28});a.legs.forEach(({leg,shin},i)=>{leg.rotation.x=-.60+Math.sin(a.phase+i*Math.PI)*.55;shin.rotation.x=.70+Math.cos(a.phase+i*Math.PI)*.33})}")

  t=rep(t,"questRing.visible=q.kind==='hop'||q.kind==='dash';","questRing.visible=['hop','dash','festival'].includes(q.kind);")
  # shore data range originally saturates at mountains: still sufficient for water depth. No mobile-specific cap.
  return t
 edit('engine.js',engine)
 def quests(t):
  return rep(t,"{id:'hop',name:'Moon Hop'","{id:'festival',name:'Sterrenrun',icon:'✦',desc:'Volg de poorten rond de Maanmarkt.',color:'#ffcb88',start:[15,-51],points:[[15,-48],[18,-47],[19,-51],[18,-55],[13,-55],[11,-51],[12,-47],[15,-51]],limit:65,xp:125},{id:'hop',name:'Moon Hop'")
 edit('world-quests.js',quests)
 # allow all mobile users to pick high through existing selector; auto quality remains FPS driven.
 edit('living-world.js',lambda t:rep(t,'scale:.75+intro*.9','scale:.85+intro*1.35'))
 edit('realms-world.js',lambda t:t.replace("D.realmAt(p.x,p.z)?.id!=='deep'","!['deep','waterfall'].includes(D.realmAt(p.x,p.z)?.id)").replace("const inDeep=D.realmAt(p.x,p.z)?.id==='deep'","const inDeep=['deep','waterfall'].includes(D.realmAt(p.x,p.z)?.id)"))
 edit('realm-scenery.js',lambda t:t.replace("if(s.realmId==='deep')return;","if(['deep','waterfall'].includes(s.realmId))return;"))
