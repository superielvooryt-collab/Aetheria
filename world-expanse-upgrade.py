def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 def game(t):
  t=rep(t,'const cave=window.AetheriaRealmsData.caveApproach(x,z);','''const fort=window.AetheriaRealmsData.REALMS.find(r=>r.id==='castle'),edge=Math.max(Math.abs(x-fort.x)-fort.w/2,Math.abs(z-fort.z)-fort.d/2),terrace=Math.max(0,Math.min(1,1-edge/12));h=h*(1-terrace)+fort.y*terrace;const cave=window.AetheriaRealmsData.caveApproach(x,z);''')
  t=rep(t,'if(!profile||expansion.pathDistance','if(window.AetheriaRealmsData.realmAt(x,z)||!profile||expansion.pathDistance')
  t=rep(t,'h=h*(1-blend)+cave.y*blend}return h','h=h*(1-blend)+cave.y*blend}return window.AetheriaWorldLots.lotAt(x,z)?.y??h')
  return t
 edit('game.js',game)
 def frontier(t):
  return rep(t,'window.AetheriaRealmsData?.caveApproach(x,z)||d<.98','window.AetheriaRealmsData?.caveApproach(x,z)||window.AetheriaRealmsData?.REALMS.some(r=>r.id==="castle"&&Math.abs(x-r.x)<r.w/2+9&&Math.abs(z-r.z)<r.d/2+9)||d<.98')
 edit('frontier-world.js',frontier)
 edit('biomes-world.js',lambda t:rep(t,'h=h*(1-w)+s.y*w}return h;', 'h=h*(1-w)+s.y*w}return window.AetheriaWorldLots.lotAt(x,z)?.y??h;'))
 def realms(t):
  t=rep(t,'for(let dx=-w/2+.5;dx<w/2;dx+=2)for(let dz=-d/2+.5;dz<d/2;dz+=2)','for(let dx=-w/2+.5;dx<w/2;dx+=w>45?4:2)for(let dz=-d/2+.5;dz<d/2;dz+=w>45?4:2)')
  t=rep(t,'if(!D.isCave(r))B(x+side','if(!D.isCave(r)&&!D.isLandRealm(r))B(x+side')
  t=rep(t,"B(x,y,z+side*(d/2-.16),w,.55,.32,'#71867c')","if(!D.isLandRealm(r))B(x,y,z+side*(d/2-.16),w,.55,.32,'#71867c')")
  t=rep(t,'if(!D.isCave(r))P(x+e.x','if(!D.isCave(r)&&!D.isLandRealm(r))P(x+e.x')
  t=rep(t,'if(r!==next){const c=r||next;','if(r!==next){const c=r||next;if(D.isLandRealm(c)&&!(r&&next))return (!next||access(c,state()))&&Math.abs(x-c.x)<3.15&&Math.abs(old.x-c.x)<3.15;')
  t=rep(t,"if(D.isCave(r)){api.notify('Loop naar de ingang","if(D.isCave(r)||D.isLandRealm(r)){api.notify('Loop naar de ingang")
  t=rep(t,"if(D.isCave(r)){api.notify('Volg de opening terug naar buiten.","if(D.isCave(r)||D.isLandRealm(r)){api.notify('Volg de opening terug naar buiten.")
  t=rep(t,"D.REALMS.filter(r=>r.id!=='ship')","D.REALMS.filter(r=>r.id!=='ship'&&(r.id!=='home'||(p?.builds?.length||0)>0))")
  t=rep(t,"btn(a,D.isCave(r)?'Vind de uitgang'","btn(a,(D.isCave(r)||D.isLandRealm(r))?'Vind de uitgang'")
  t=rep(t,"if(r?.id==='castle'){let n=p?.guild?.castle||0;for(let j=0;j<n;j++){let z=-3-j*2.4;for(let s of [-1,1]){B(670+s*5,4,z,.15,3.1,.15,'#997b49');B(670+s*5,6.05,z,.95,1.0,.12","if(r?.id==='castle'){let n=p?.guild?.castle||0;for(let j=0;j<n;j++){let z=r.z-3-j*2.4;for(let s of [-1,1]){B(r.x+s*5,r.y,z,.15,3.1,.15,'#997b49');B(r.x+s*5,r.y+2.05,z,.95,1.0,.12")
  t=rep(t,"if(r&&!access(r,state())){exit(r);return}","if(r&&!access(r,state())){if(D.isLandRealm(r)){api.travel(r.gate.x,r.gate.z);api.notify('Word lid van een gilde om de burcht te betreden.')}else exit(r);return}")
  return t
 edit('realms-world.js',realms)
 def engine(t):
  t=rep(t,'||(id==="main"&&atMouth)||(region==="main"&&["deep","waterfall"].includes(id))','||(id==="main"&&(atMouth||region==="castle"))||((region==="main"||region==="castle")&&["deep","waterfall","castle"].includes(id))')
  t=rep(t,'m.visible=region==="main"||atMouth','m.visible=region==="main"||region==="castle"||atMouth')
  t=rep(t,'window.AetheriaRealmsData.isCave(window.AetheriaRealmsData.realmAt(x,z))?h-.16:h','(window.AetheriaRealmsData.isCave(window.AetheriaRealmsData.realmAt(x,z))||window.AetheriaRealmsData.isLandRealm(window.AetheriaRealmsData.realmAt(x,z)))?h-.16:h')
  return t
 edit('engine.js',engine)
 def housing(t):
  t=rep(t,"if(!inHome()){if(!state()?.home)","if(!inHome()){api.notify('Bouwen doe je op het hoofdeiland.');return}if(!inHome()){if(!state()?.home)")
  t=rep(t,"if(!D.realmAt(p.x,p.z)&&D.near(p,home.gate,3.3))return 'F · Betreed jouw huis'","if(!D.realmAt(p.x,p.z)&&D.near(p,home.gate,3.3))return 'F · Bouw op het hoofdeiland'")
  t=rep(t,"else if(state()?.home){api.travel(home.x,home.exit.z);api.notify('Welkom thuis · H om in te richten')}","else if(!D.realmAt(p.x,p.z)){window.AetheriaWorldBuilder.show()}")
  return t
 edit('housing.js',housing)
 edit('world-atlas.js',lambda t:t.replace("q.id!=='ship'","q.id!=='ship'&&q.id!=='home'"))
 edit('index.html',lambda t:t.replace('Bouwen op het hoofdeiland','Bouwen &amp; inrichten op land').replace('Bouwgebied</label>','Kies een bouwdistrict</label>'))
