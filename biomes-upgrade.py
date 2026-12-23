from pathlib import Path
def apply(root):
 s=root/'src'
 def rep(t,a,b):
  assert a in t,a[:120]
  return t.replace(a,b,1)
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 (s/'biomes-world.js').write_text(Path('biomes-world.js').read_text())
 edit('index.html',lambda t:rep(t,'<script src="landscape.js"></script>','<script src="biomes-world.js"></script><script src="landscape.js"></script>'))
 def game(t):
  t=rep(t,'function shape(x,z){return Math.hypot(x/102,z/90)+.045*Math.sin(x*.31)*Math.cos(z*.27)}','function shape(x,z){return window.AetheriaBiomes.shape(x,z)}')
  t=rep(t,'expansion.terrain(base,x,z)-9*Math.max(0,d-.81)/.26','window.AetheriaBiomes.ground(x,z,expansion.terrain(base,x,z))')
  t=rep(t,'let moss=[.36+.055*Math.sin(x*.4+z*.13),.53+.065*Math.sin(z*.34),.28+.035*Math.cos(z*.3)]','let moss=window.AetheriaBiomes.color(x,z,y)') if '.53+.065*Math.sin(z*.34)' in t else rep(t,'let moss=[.36+.055*Math.sin(x*.4+z*.13),.53+.065*Math.sin(z*.3),.28+.035*Math.cos(z*.3)]','let moss=window.AetheriaBiomes.color(x,z,y)') if '.53+.065*Math.sin(z*.3)' in t else rep(t,'let moss=[.36+.055*Math.sin(x*.4+z*.13),.53+.065*Math.sin(z*.21-x*.13),.28+.035*Math.cos(z*.3)]','let moss=window.AetheriaBiomes.color(x,z,y)')
  # Keep overall triangle count proportional, coarse far terrain, precise central zone.
  t=rep(t,'for(let x=-114;x<114;x+=1.85)for(let z=-102;z<102;z+=1.85){let h=1.85','for(let x=-160;x<160;x+=2.5)for(let z=-145;z<145;z+=2.5){let h=2.5')
  t=rep(t,'function cottageZone(x,z,p=0){return [[-14,13],[25,8],[-8,-17]].some(([a,b])=>Math.abs(x-a)<3.15+p&&Math.abs(z-b)<3.65+p)}','function cottageZone(x,z,p=0){return window.AetheriaBiomes.cottage(x,z,p)}')
  t=rep(t,'function tree(x,z,s,forcePine=false,bloom=false){let y=height(x,z),isPine=!bloom&&(forcePine||z<-9||rand()<.38),','function tree(x,z,s,forcePine=false,bloom=false){let y=height(x,z),profile=window.AetheriaBiomes.tree(x,z,y);if(!profile||canopy.some(t=>Math.hypot(t.x-x,t.z-z)<2.7))return;s*=profile.size;let isPine=profile.pine;bloom=false;')
  # Previous replacement ends declaration before treeH; it needs let.
  t=rep(t,'bloom=false;treeH=','bloom=false;let treeH=')
  t=rep(t,'for(let i=0;i<195;i++)','for(let i=0;i<180;i++)')
  t=rep(t,'for(let i=0;i<560;i++){let x=rr(-99,99),z=rr(-87,87);','for(let i=0;i<1150;i++){let x=rr(-147,147),z=rr(-130,130);')
  t=rep(t,'for(let i=0;i<22000;i++){let x=rr(-98,98),z=rr(-87,87),y=height(x,z);','for(let i=0;i<36000;i++){let x=rr(-147,147),z=rr(-130,130),y=height(x,z);')
  t=rep(t,'canopy.push({x,y,z,s,pine:isPine,bloom})','canopy.push({x,y,z,s,pine:isPine,bloom,kind:profile.kind})')
  t=rep(t,"let bark='#78664d'","let bark=profile.kind==='birch'?'#d4cfc0':profile.kind==='willow'?'#746e50':'#78664d'")
  t=rep(t,'if(!cottageZone(x,z,.10))grass.push({x,y,z,a,h,color})','if(!cottageZone(x,z,.10)&&window.AetheriaBiomes.grass(x,z,y))grass.push({x,y,z,a,h,color})')
  t=rep(t,'const scenery=window.AetheriaScenery.build','window.AetheriaBiomes.decor({height,box,prism,crystal,limb,ellipsoid,decor,obstacles:landscape.obstacles});const scenery=window.AetheriaScenery.build')
  t=rep(t,'if(Math.abs(x)>106||Math.abs(z)>94)','if(Math.abs(x)>150||Math.abs(z)>133)')
  t=rep(t,'[[-100,.08,-100],[100,.08,-100],[100,.08,100],[-100,.08,100]]','[[-160,.38,-145],[160,.38,-145],[160,.38,145],[-160,.38,145]]')
  a=t.index("$('region').textContent=expansion.region");b=t.index(";if($('mapPanel')",a)
  t=t[:a]+"""$('region').textContent=window.AetheriaRealmsData.realmAt(player.x,player.z)?.name||window.AetheriaBiomes.villages.find(v=>Math.hypot(player.x-v.x,player.z-v.z)<11)?.name||window.AetheriaBiomes.biome(player.x,player.z).name"""+t[b:]
  # Render new coast water in CPU compatibility renderer using clipped triangles.
  t=rep(t,'const waterFaces=landscape.waterFaces(terrain);','const waterFaces=landscape.waterFaces(terrain);for(const f of terrain){if(f.v.every(p=>p[1]>=.38)||f.v.some(p=>landscape.distance(p[0],p[2])<1.27))continue;let polygon=[];for(let i=0;i<f.v.length;i++){let p=f.v[i],q=f.v[(i+1)%f.v.length],a=p[1]<.38,b=q[1]<.38;if(a)polygon.push([p[0],.39,p[2]]);if(a!==b){let u=(.38-p[1])/(q[1]-p[1]);polygon.push([p[0]+(q[0]-p[0])*u,.39,p[2]+(q[2]-p[2])*u])}}if(polygon.length>=3)waterFaces.push({v:polygon,color:"#4b8395",mat:2})}')
  return t
 edit('game.js',game)
 def expansion(t):
  return rep(t,'function pathDistance(x,z){','trails.push(...(window.AetheriaBiomes?.trails||[]));\n function pathDistance(x,z){')
 edit('expansion.js',expansion)
 def architecture(t):
  t=rep(t,"{x:-8,z:-17,roof:'#526d69'}];","{x:-8,z:-17,roof:'#526d69'},...(window.AetheriaBiomes?.houses||[]).map(h=>({...h}))];")
  return rep(t,"['#9cb9ae','#c9a17c','#8fa4bf'][index]","['#9cb9ae','#c9a17c','#8fa4bf'][index%3]")
 edit('architecture.js',architecture)
 def frontier(t):
  t=t.replace('Math.abs(x)<106&&Math.abs(z)<94','Math.abs(x)<150&&Math.abs(z)<133')
  t=rep(t,'for(let i=0;i<30;i++){const g=new T.Group()','for(let i=0;i<38;i++){const g=new T.Group()')
  t=rep(t,'x=lake.x+Math.cos(a)*lake.rx*r,z=lake.z+Math.sin(a)*lake.rz*r,y=G.height(x,z)+.19+.12*Math.sin(t+i);g.visible=Math.hypot(x-s.player.x,z-s.player.z)<26&&y<lake.y-.10','pool=i<30?lake:i%2?{x:105,z:66,rx:9,rz:7,y:.38}:{x:88,z:103,rx:7,rz:5,y:.38},x=pool.x+Math.cos(a)*pool.rx*r,z=pool.z+Math.sin(a)*pool.rz*r,y=G.height(x,z)+.19+.12*Math.sin(t+i);g.visible=Math.hypot(x-s.player.x,z-s.player.z)<26&&y<pool.y-.10')
  return t
 edit('frontier-world.js',frontier)
 def engine(t):
  t=rep(t,'new T.PlaneGeometry(228,204,266,242)','new T.PlaneGeometry(320,288,310,280)')
  t=rep(t,'let c=new T.Color().setRGB(.70+.06*Math.sin(x*.31)*Math.cos(z*.27),.81+.08*Math.sin(z*.39),.65+.08*Math.cos(x*.18+z*.13));','let cc=window.AetheriaBiomes.color(x,z,h),c=new T.Color().setRGB(...cc.map(v=>Math.min(1,v*1.35)));')
  t=rep(t,'*228-114,z/(shoreSize-1)*204-102','*320-160,z/(shoreSize-1)*288-144')
  t=rep(t,'p/vec2(228.,204.)','p/vec2(320.,288.)')
  t=rep(t,'new T.PlaneGeometry(330,330)','new T.PlaneGeometry(420,420)')
  t=rep(t,'const gr=tex(\'grass_ground\',38),gn=tex(\'grass_normal\',38,false)','const gr=tex(\'grass_ground\',54),gn=tex(\'grass_normal\',54,false)')
  t=rep(t,'const trunks=[],leafCards=','const trunks=[],trunkColors=[];let trunkTint=0xffffff;const leafCards=')
  t=rep(t,'trunks.push(dummy.matrix.clone())','trunks.push(dummy.matrix.clone());trunkColors.push(trunkTint)')
  t=rep(t,"H=s*(t.pine?3.15:2.9)","H=s*(t.kind==='birch'?3.45:t.kind==='willow'?2.35:t.pine?3.15:2.9)")
  t=rep(t,'let base=[x,y-.08,z]',"trunkTint=t.kind==='birch'?0xf1eee2:t.kind==='willow'?0xb1a78a:0xc9ac91;let base=[x,y-.08,z]")
  t=rep(t,'r=s*(t.pine?(1-frac)*1.48:.64+.37*Math.sin(frac*Math.PI))',"r=s*(t.kind==='willow'?1.10+.3*Math.sin(frac*Math.PI):t.kind==='birch'?.43+.28*Math.sin(frac*Math.PI):t.pine?(1-frac)*1.48:.64+.37*Math.sin(frac*Math.PI))")
  t=rep(t,'ly+(t.pine?-.13:.31)*s',"ly+(t.kind==='willow'?-.44:t.pine?-.13:.31)*s")
  t=rep(t,'trunks.forEach((m,i)=>trunk.setMatrixAt(i,m))','trunks.forEach((m,i)=>{trunk.setMatrixAt(i,m);trunk.setColorAt(i,new T.Color(trunkColors[i]))})')
  # Distinguish wildlife habitat palettes and avoid animated wildlife actor density spikes.
  return t
 edit('engine.js',engine)
 def map_(t):
  t=rep(t,':2.32)*zoom',':1.68)*zoom')
  a=t.index(' function makeTerrain(G)');b=t.index(' function draw(',a)
  t=t[:a]+''' function makeTerrain(G){const c=document.createElement('canvas');c.width=320;c.height=288;const ctx=c.getContext('2d');let img=ctx.createImageData(320,288);for(let z=0;z<288;z++)for(let x=0;x<320;x++){let xx=x-160,zz=z-144,h=G.height(xx,zz),i=(z*320+x)*4,color=h<.38?[35,73,91]:G.landscape.distance(xx,zz)<1.02&&h<G.landscape.lake.y?[50,109,137]:window.AetheriaBiomes.color(xx,zz,h).map(v=>Math.round(clamp(v*255,0,255)));img.data.set([...color,255],i)}ctx.putImageData(img,0,0);return c}
'''+t[b:]
  t=rep(t,'ctx.drawImage(terrain,X(-114),Y(-102),228*k,204*k)','ctx.drawImage(terrain,X(-160),Y(-144),320*k,288*k)')
  t=rep(t,"for(let q of C().temples)marker(q,'#f3d48f',q.name);","for(let b of window.AetheriaBiomes.biomes)marker(b,'#86b7a4',b.name);for(let v of window.AetheriaBiomes.villages)marker({x:v.x,z:v.z+4},'#e8c89b',v.name+' · '+v.theme);if(zoom>=1.15){for(let q of C().temples)marker(q,'#f3d48f',q.name);")
  t=rep(t,"marker(q,'#e0bfa1',q.title)}","marker(q,'#e0bfa1',q.title)}}")
  t=rep(t,'window.AetheriaChronicle.state()?.builds','(window.AetheriaHousing?.state()||window.AetheriaChronicle.state())?.builds')
  t=rep(t,"selected?selected.name:'Kies een gekleurde locatie op de kaart.'","selected?selected.name+(selected.flora?' · '+selected.flora+' · '+selected.fauna:''):'Kies een biome of dorp. Zoom in voor tempels.'")
  t=rep(t,"'Kies een gekleurde locatie op de kaart.'","'Kies een dorp of zoom in voor tempels en poorten.'")
  return t
 edit('world-atlas.js',map_)
 def wildlife(t):
  t=rep(t,"const speciesType=species[i%3],p=habitats[i%habitats.length]","const habitat=window.AetheriaBiomes?.animal(i),speciesType=habitat?.type||species[i%3],p=habitat?[habitat.x,habitat.z]:habitats[i%habitats.length]")
  t=rep(t,"if(!Number.isFinite(h)||h<.6||G.landscape.onDock(x,z)","if(!Number.isFinite(h)||h<.6&&!bird||(!bird&&h>17)||window.AetheriaBiomes?.settlement(x,z,2)||G.landscape.onDock(x,z)")
  t=rep(t,"return {type:speciesType,x,y:h+(bird?7+Math.sin(a*2)*2:0)","return {type:speciesType,x,y:Math.max(h,bird?.4:h)+(bird?7+Math.sin(a*2)*2:0)")
  t=rep(t,"animal(species[i%3],i)","animal(window.AetheriaBiomes?.animal(i).type||species[i%3],i)")
  t=rep(t,"const p=wildlife(i,t,G);g.visible","const p=wildlife(i,t,G);g.visible")
  # Fallback renderer visits all habitats rather than hiding half the island on low settings.
  t=rep(t,"i<(quality<.85?16:36)","i<36")
  return t
 edit('living-world.js',wildlife)
 def music(t):
  t=rep(t,"if(Math.hypot(p.x/102,p.z/90)>.72)return n?'coast_night':'coast';","const biome=window.AetheriaBiomes?.biome(p.x,p.z)?.id;if(biome==='wetland')return n?'lake_night':'lake_day';if(biome==='alpine')return n?'night':'winter';if(biome==='heath')return n?'coast_night':'autumn';if(Math.hypot(p.x/(biome?144.25:102),p.z/(biome?127.28:90))>(biome?.83:.72))return n?'coast_night':'coast';")
  return t
 edit('adaptive-music.js',music)
 # legacy HTTP fallback bounds
 edit('worker.mjs',lambda t:t.replace('Math.abs(p.x)>108||Math.abs(p.z)>96||Math.abs(p.y)>30','Math.abs(p.x)>152||Math.abs(p.z)>135||Math.abs(p.y)>42'))
