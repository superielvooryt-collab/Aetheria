from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 (s/'realm-scenery.js').write_text(Path('realm-scenery.js').read_text())
 edit('index.html',lambda t:rep(t,'<script src="realms-world.js"></script>','<script src="realm-scenery.js"></script><script src="realms-world.js"></script>'))
 def realms(t):
  t=rep(t,'  }\n  // World-tree landmark','   window.AetheriaRealmScenery.build(r,{B,P,C,L,E:(...a)=>ellipsoid(decor,...a),S,floor});\n  }\n  // World-tree landmark')
  t=rep(t,'const access=(r,p)=>owner()||D.safeRealmAccess(r,p);','const access=(r,p)=>owner()||window.AetheriaSolo||D.safeRealmAccess(r,p);') if 'const access=(r,p)' in t else rep(t,'access=(r,p)=>owner()||D.safeRealmAccess(r,p)','access=(r,p)=>owner()||window.AetheriaSolo||D.safeRealmAccess(r,p)')
  t=rep(t,'if(r){let a=section(r.name,','if(r){const ds=window.AetheriaRealmScenery.discoveries(r.id);let discovery=section("Ontdekkingen",ds.filter(q=>q.found).length+"/"+ds.length+" ontdekt · verken de wereld te voet");for(let q of ds){let line=document.createElement("p");line.textContent=q.found?"✓ "+q.name:"◇ Onontdekte plek";discovery.append(line)}let a=section(r.name,')
  t=rep(t,'D.seasonAt(Date.now())]);if(renderKey','D.seasonAt(Date.now()),r?window.AetheriaRealmScenery.discoveries(r.id):[]]);if(renderKey')
  t=rep(t,'function tick(p,now){pos=p;','function tick(p,now){pos=p;window.AetheriaRealmScenery.tick(p,D.realmAt(p.x,p.z),api?.notify);')
  return t
 edit('realms-world.js',realms)
 def atmosphere(t):
  a=t.index('for(let layer=0;layer<4;layer++)');b=t.index('\n}',a)
  return t[:a]+'window.AetheriaRealmScenery.drawHorizon(ctx,W,hh,yaw,pitch,s);'+t[b:]
 edit('atmosphere.js',atmosphere)
 edit('game.js',lambda t:rep(t,'atmosphere=window.AetheriaAtmosphere.state(hour);','atmosphere=window.AetheriaAtmosphere.state(hour);atmosphere.realmId=window.AetheriaRealmsData.realmAt(player.x,player.z)?.id||"main";'))
 def engine(t):
  t=rep(t,'const stat=PBR.architecture(T,G.decor);scene.add(stat);',"""const realmList=window.AetheriaRealmsData.REALMS,regions=new Map([['main',[]],...realmList.map(r=>[r.id,[]])]);for(let f of G.decor){let cx=f.cx??f.v.reduce((n,p)=>n+p[0],0)/f.v.length,r=cx>160?realmList.reduce((a,b)=>Math.abs(a.x-cx)<Math.abs(b.x-cx)?a:b):null;regions.get(r?.id||'main').push(f)}const realmMeshes=new Map();for(let [id,list] of regions){let m=PBR.architecture(T,list);m.visible=id==='main';realmMeshes.set(id,m);scene.add(m)}""")
  t=rep(t,'const grassDistance=quality','const region=window.AetheriaRealmsData.realmAt(player.x,player.z)?.id||"main";for(let [id,m] of realmMeshes)m.visible=id===region;for(let m of [ground,path,water,pond,trunk,rocks,shoreRocks,rs])m.visible=region==="main";const grassDistance=quality')
  t=rep(t,'let realmsWorld=window.AetheriaRealms.create(T,G,scene);','let realmsWorld=window.AetheriaRealms.create(T,G,scene),realmScenery=window.AetheriaRealmScenery.create(T,scene,window.AetheriaRealmsData.REALMS);')
  t=rep(t,"()=>realmsWorld.update(s.player)","()=>{realmsWorld.update(s.player);realmScenery.update(s.player,clock)}")
  return t
 edit('engine.js',engine)
