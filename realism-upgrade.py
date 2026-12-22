from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,(a[:120],)
  return t.replace(a,b,1)
 (s/'natural-visuals.js').write_text(Path('natural-visuals.js').read_text())
 edit('index.html',lambda t:rep(t,'<script src="atmosphere.js"></script>','<script src="natural-visuals.js"></script><script src="atmosphere.js"></script>'))
 def atmosphere(t):
  t=rep(t,'let sunDir=[-M.cos(angle)*.65,M.max(.08,alt),-.6];','let sunDir=window.AetheriaNatural.sun(hour);')
  t=rep(t,'let x=W*(.68+M.sin(-yaw)*.19),y=H*.13,r=H*.036;glow(ctx,x,y,r*6','let mp=window.AetheriaNatural.screen(window.AetheriaNatural.moon(s.hour),yaw,pitch,W,hh),x=mp?.x??-W*2,y=mp?.y??-H*2,r=Math.min(W,hh)*.013;glow(ctx,x,y,r*6')
  t=rep(t,'if(alt>-.15){let x=W*(.73-M.sin(yaw)*.24),y=H*(.34-M.max(0,alt)*.23),r=H*(.036+gold*.026),strength=(1-night);','if(alt>-.15){let sp=window.AetheriaNatural.screen(s.sunDir,yaw,pitch,W,hh),x=sp?.x??-W*2,y=sp?.y??-H*2,r=Math.min(W,hh)*(.0085+gold*.004),strength=(1-night)*(1-(s.rain||0)*.92);')
  t=rep(t,'glow(ctx,x,y,H*.43,\'255,140,65\',gold*.65*strength);glow(ctx,x,y,H*.20,\'255,218,153\',.32*strength);','glow(ctx,x,y,hh*.28,\'255,140,65\',gold*.37*strength);glow(ctx,x,y,hh*.12,\'255,218,153\',.24*strength);')
  # Remove camera-stuck fake sun rays in WebGL; use actual depth-tested shaft meshes.
  t=rep(t,'if(gold>.16){','if(gold>.16&&!window.aetheriaThree&&!window.AetheriaRealms?.torchPosition(player)){')
  t=rep(t,'let {night,gold}=s;', 'let {night,gold}=s;if(window.AetheriaRealms?.torchPosition(player))return;')
  return t
 edit('atmosphere.js',atmosphere)
 def engine(t):
  t=rep(t,'function material(c){','const detailed=window.AetheriaNatural.makeGeometry(T),micro=window.AetheriaNatural.textures(T);function material(c){')
  t=rep(t,'let body=new T.Group();group.add(body);mesh(body,sleeveGeometry,coat,0,1.09,0,.225,.52,.15);mesh(body,sleeveGeometry,coat,0,1.30,0,.215,.23,.145);','''for(let m of [coat,pants,scarf,bag,trim])window.AetheriaNatural.materialDetail(T,m,micro.cloth,.91,.7);
 window.AetheriaNatural.materialDetail(T,skin,micro.skin,.65,.38);window.AetheriaNatural.materialDetail(T,hair,micro.hair,.64,.85);window.AetheriaNatural.materialDetail(T,hairLight,micro.hair,.68,.7);leather.roughness=.82;metal.metalness=.68;metal.roughness=.38;eye.roughness=.22;white.roughness=.48;
 let body=new T.Group();group.add(body);mesh(body,detailed.torso,coat,0,1.11,0,.215,.57,.147);mesh(body,sleeveGeometry,skin,0,1.43,0,.077,.17,.073);''')
  t=rep(t,'mesh(head,sphere,skin,0,.065,0,.174,.198,.155);','mesh(head,detailed.head,skin,0,.035,0,1,1,1);')
  t=rep(t,'mesh(head,sphere,skin,0,-.015,.035,.15,.13,.14);mesh(head,sphere,skin,0,.045,.157,.028,.052,.045);mesh(head,sphere,lip,0,-.033,.148,.055,.013,.012);','mesh(head,sphere,skin,0,.064,.148,.025,.048,.036);mesh(head,sphere,skin,0,.032,.174,.031,.021,.022);mesh(head,sphere,lip,0,-.032,.142,.046,.006,.008);')
  t=rep(t,'eyeGroup.position.set(s*.065,.078,.147)','eyeGroup.position.set(s*.065,.093,.145)')
  t=rep(t,'mesh(eyeGroup,sphere,white,0,0,0,.029,.010,.009)','mesh(eyeGroup,sphere,white,0,0,0,.026,.008,.01)')
  t=rep(t,'mesh(head,sphere,skin,s*.09,.016,.109,.055,.066,.029)','mesh(head,sphere,skin,s*.084,.024,.126,.040,.034,.013)')
  t=rep(t,'mesh(shin,bootGeometry,leather,0,-.35,.06,.17,.13,.29)','mesh(shin,detailed.boot,leather,0,-.38,.06,.084,.16,.137)')
  t=rep(t,'mesh(fore,sleeveGeometry,skin,0,-.235,0,.043,.115,.032)','mesh(fore,detailed.hand,skin,0,-.237,0,.043,.112,.029);let thumb=mesh(fore,sphere,skin,-i*.034,-.22,.017,.017,.036,.015);thumb.rotation.z=i*.36')
  t=rep(t,'a.body.rotation.x=.12*run-.06*air;', 'a.body.rotation.x=.10*run-.055*air;')
  t=rep(t,'a.body.position.y=Math.abs(swing)*.037','a.body.position.y=Math.abs(swing)*.024')
  t=rep(t,'a.body.rotation.z=Math.sin(a.phase)*.025*a.amp','a.body.rotation.z=Math.sin(a.phase)*.019*a.amp')
  t=rep(t,'fog.color.setRGB(...sceneFog)','fog.color.setRGB(...sceneFog,T.SRGBColorSpace)')
  # lighting, aligned sun or moon and physically plausible rain
  a=t.index('sun.color.set(0xfff0cc)');b=t.index('for(const u of leafUniforms)',a)
  t=t[:a]+'''const inside=!!window.AetheriaRealms.torchPosition(player),lighting=window.AetheriaNatural.light(atmosphere,inside),lightDir=lighting.moon?window.AetheriaNatural.moon(atmosphere.hour):sunDirection;
renderer.toneMappingExposure=lighting.exposure;sun.color.set(0xfff5e5).lerp(new T.Color(0xffb264),lighting.warm*.83).lerp(new T.Color(0xa6c8ff),night).lerp(new T.Color(0xb9cbd4),lighting.rain*.65);
sun.intensity=lighting.direct;sun.castShadow=lighting.shadow;ambient.color.set(0xc4e3ff).lerp(new T.Color(0xf1c79d),lighting.warm*.32).lerp(new T.Color(0x739bd9),night).lerp(new T.Color(0xb9c6d0),lighting.rain*.8);ambient.groundColor.set(0x8a8269).lerp(new T.Color(0x22334b),night);ambient.intensity=lighting.sky;fog.density=lighting.fog;if(inside)fog.color.set(0x273b4a);
ground.material.roughness=.91-lighting.rain*.30;path.material.roughness=.94-lighting.rain*.34;const eventPower=atmosphere.eventPower||0;if(eventPower&&atmosphere.eventColor&&!inside){const tint=new T.Color(atmosphere.eventColor);ambient.color.lerp(tint,eventPower*.52);ambient.intensity+=eventPower*.75;sun.color.lerp(tint,eventPower*.25)}
window.AetheriaNatural.shadowTarget(T,sun.target.position,lightDir,player,sun.shadow.mapSize.x,48);sun.position.copy(sun.target.position).add(new T.Vector3(...lightDir).normalize().multiplyScalar(44));''' +t[b:]
  t=rep(t,"()=>sunlight?.update(s,camera)","()=>sunlight?.update(inside?{...s,atmosphere:{...atmosphere,day:0,gold:0,night:1}}:s,camera)")
  return t
 edit('engine.js',engine)
