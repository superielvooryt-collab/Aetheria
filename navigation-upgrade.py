from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 # Use the same sea level as the renderer and allow swimming at the full visible coast.
 edit('frontier-world.js',lambda t:rep(t,'if(h<.24&&Math.abs(x)<150&&Math.abs(z)<133)return .38','if(h<.38&&Math.abs(x)<150&&Math.abs(z)<133)return .38'))
 def game(t):
  t=rep(t,'const safe=window.AetheriaRealmsData.realmAt(x,z)?null:window.AetheriaPlacement.nearest(window.aetheriaGame,x,z,.7,.7,3);if(safe){x=safe.x;z=safe.z}','''const realm=window.AetheriaRealmsData.realmAt(x,z);const safe=realm?window.AetheriaRealms.safePoint(realm,x,z):window.AetheriaPlacement.nearest(window.aetheriaGame,x,z,.7,.7,7,false,window.AetheriaWorldBuilder.footprints());if(!safe){notify('Geen veilige aankomstplek · kies een andere bestemming.');return false}x=safe.x;z=safe.z;''')
  t=rep(t,"notify('Bestemming bereikt')}","notify('Bestemming bereikt');return true}")
  # Prevent stepping through objects when frame rate temporarily drops; preserve axis sliding.
  t=rep(t,'let nx=player.x+moveX*dt,nz=player.z+moveZ*dt;if(canMove(nx,nz)){player.x=nx;player.z=nz}else{if(canMove(nx,player.z))player.x=nx;else moveX*=.2;if(canMove(player.x,nz))player.z=nz;else moveZ*=.2}', '''const dx=moveX*dt,dz=moveZ*dt,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18));for(let j=0;j<steps;j++){let nx=player.x+dx/steps,nz=player.z+dz/steps;if(canMove(nx,nz)){player.x=nx;player.z=nz}else{if(canMove(nx,player.z))player.x=nx;else moveX*=.2;if(canMove(player.x,nz))player.z=nz;else moveZ*=.2}}''')
  # Bushes and trunks stay out of expanded trails; grass can still grow on their shoulders.
  t=rep(t,'if(!profile||canopy.some','if(!profile||expansion.pathDistance(x,z)<2.1||window.AetheriaRealmsData.REALMS.some(r=>Math.hypot(r.gate.x-x,r.gate.z-z)<3.2)||canopy.some')
  return t
 edit('game.js',game)
 def realms(t):
  # Rebuild collision data rather than accumulating it on repeated builds.
  t=rep(t,'function build({decor,height,box,prism,crystal,face,limb,ellipsoid}){','function build({decor,height,box,prism,crystal,face,limb,ellipsoid}){solids.clear();')
  t=rep(t,'window.AetheriaRealmScenery.build(r,{B,P,C,L,E:(...a)=>ellipsoid(decor,...a),S,floor});','window.AetheriaRealmScenery.build(r,{B,P,C,L,E:(...a)=>ellipsoid(decor,...a),S,floor,solid:(dx,dz,w,d)=>addSolid(r,x+dx,z+dz,w,d)});')
  # Departure is only shown as successful if a travel destination exists.
  t=rep(t,'api.travel(r.x+r.exit.x,r.exit.z,0);preview=null;', 'if(api.travel(r.x+r.exit.x,r.exit.z,0)===false)return;preview=null;')
  # Cave access must not claim arrival when no safe destination exists.
  t=rep(t,"api.travel(deep.x,deep.exit.z-2);api.notify","if(api.travel(deep.x,deep.exit.z-2)===false)return;api.notify")
  # Entire cave has dark ceiling, including the waterfall world.
  t=t.replace("if(!pos||D.realmAt(pos.x,pos.z)?.id==='deep')return","if(!pos||['deep','waterfall'].includes(D.realmAt(pos.x,pos.z)?.id))return")
  return t
 edit('realms-world.js',realms)
 edit('world-builder.js',lambda t:rep(t,'return {show,close,init,tick,renderWorld,blocks,interact,prompt,floorHeight,lights};','function footprints(){return state().filter(p=>L.kindOf(p,D.ITEMS)!==\'roof\'&&L.kindOf(p,D.ITEMS)!==\'rug\').map(p=>L.worldRect(p,D.ITEMS)).filter(Boolean)}\n return {show,close,init,tick,renderWorld,blocks,interact,prompt,floorHeight,lights,footprints};'))
