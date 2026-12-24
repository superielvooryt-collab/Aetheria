from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 (s/'cavern-detail.js').write_text(Path('cavern-detail.js').read_text())
 def html(t):
  t=rep(t,'<script src="artisan-world.js"></script>','<script src="artisan-world.js"></script><script src="cavern-detail.js"></script>')
  return rep(t,'</head>','<style>#worldBuildPanel{overflow-x:hidden;box-sizing:border-box}#worldBuildPanel .buildMove:has(#worldBuildLot){display:grid;grid-template-columns:minmax(0,1fr) max-content;gap:6px;align-items:center}#worldBuildPanel .buildMove:has(#worldBuildLot)>select{width:100%;min-width:0}#worldBuildPanel #worldBuildTravel{width:auto;min-width:56px;white-space:nowrap}#worldBuildPanel .buildMove:not(:has(#worldBuildLot)){display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}#worldBuildPanel .buildMove button{min-width:0;max-width:100%;overflow:hidden}#worldBuildPanel .buildHint{overflow-wrap:anywhere;line-height:1.35}#worldBuildPanel #worldBuildFollow{white-space:normal;line-height:1.35;min-height:40px}</style></head>')
 edit('index.html',html)
 # Only actual blocking menus pause movement. World construction stays interactive.
 edit('game.js',lambda t:t.replace("document.querySelector('.panel.show')","document.querySelector('.panel.show:not(#worldBuildPanel)')").replace('window.AetheriaWorldBuilder.tick(player);','window.AetheriaWorldBuilder.tick(player,yaw);'))
 edit('app.css',lambda t:t.replace('.panel.show~.touch','.panel.show:not(#worldBuildPanel)~.touch'))
 edit('controls.js',lambda t:t.replace("document.querySelector('.panel.show')","document.querySelector('.panel.show:not(#worldBuildPanel)')"))
 def realms(t):
  t=rep(t,'const B=(x,y,z,w,h,d,c)=>box(decor,x,y,z,w,h,d,c),P=','let currentRealm=null;const caveEmit=(v,color,surface)=>decor.push({v,color,surface,cave:currentRealm.id});const B=(x,y,z,w,h,d,c)=>box(decor,x,y,z,w,h,d,c),P=')
  t=rep(t,'(x,y,z,r,h,n,c,top=r)=>prism(decor,x,y,z,r,h,n,c,0,top),C=(x,y,z,r,h,c)=>crystal(decor,x,y,z,r,h,0,c)', '(x,y,z,r,h,n,c,top=r)=>D.isCave(currentRealm)&&h>1.2?window.AetheriaCavern.column(x,y,z,r,h,x+z,caveEmit):prism(decor,x,y,z,r,h,n,c,0,top),C=(x,y,z,r,h,c)=>D.isCave(currentRealm)?window.AetheriaCavern.crystal(x,D.realmFloor(currentRealm,x,z)+.035,z,r,h,x+z,caveEmit,currentRealm.id==="waterfall"?1:0):crystal(decor,x,y,z,r,h,0,c)')
  t=rep(t,'for(const r of D.REALMS){let {x,y,z,w,d}=r;','for(const r of D.REALMS){currentRealm=r;const first=decor.length;let {x,y,z,w,d}=r;')
  # Remove exposed platforms and artificial cave border rails. Cavern floor is a true enclosed space with its own floor mesh.
  t=rep(t,'B(x,y-1.6,z,w,1.6,d,r.color);','if(!D.isCave(r))B(x,y-1.6,z,w,1.6,d,r.color);')
  t=rep(t,'for(let dx=-w/2+.5;dx<w/2;','if(!D.isCave(r))for(let dx=-w/2+.5;dx<w/2;')
  t=rep(t,'if(!D.isLandRealm(r))B(x,y,z+side','if(!D.isLandRealm(r)&&!D.isCave(r))B(x,y,z+side')
  t=rep(t,'window.AetheriaRealmScenery.build(r,{B,P,C,L,E:(...a)=>ellipsoid(decor,...a),S,floor,solid:(dx,dz,w,d)=>addSolid(r,x+dx,z+dz,w,d)});','''window.AetheriaRealmScenery.build(r,{B,P,C,L,E:(...a)=>ellipsoid(decor,...a),S,floor,solid:(dx,dz,w,d)=>addSolid(r,x+dx,z+dz,w,d)});
   if(D.isCave(r)){window.AetheriaCavern.interior(r,D,caveEmit);for(let i=first;i<decor.length;i++)decor[i].cave=r.id;window.AetheriaCavern.exterior(r,D,(v,color,surface)=>decor.push({v,color,surface,caveExterior:r.id}))}''')
  t=rep(t,'m.material.color.set(c);if(window.AetheriaPBR)', 'm.material.color.set(c);const ghost=c==="#81c99a"||c==="#d87670";if(m.material.transparent!==ghost){m.material.transparent=ghost;m.material.depthWrite=!ghost;m.material.needsUpdate=true}m.material.opacity=ghost?.28:1;m.castShadow=!ghost;if(window.AetheriaPBR)')
  t=rep(t,'// World-tree landmark and gate','currentRealm=null;\n  // World-tree landmark and gate')
  return t
 edit('realms-world.js',realms)
 def game(t):
  # No sight of subterranean structures across the sea. Exterior geology is visible, cave interior only near its entrance.
  t=rep(t,'for(let f of list){if(f.anime)','const realmNow=window.AetheriaRealmsData.realmAt(player.x,player.z),realmId=realmNow?.id||"main";for(let f of list){if(f.cave&&f.cave!==realmId){const r=window.AetheriaRealmsData.REALMS.find(q=>q.id===f.cave),m=window.AetheriaRealmsData.caveMouth(r);if(Math.hypot(player.x-m.x,player.z-m.z)>13||Math.sign(r.x)*(f.cx-m.x)>10)continue}if(f.caveExterior&&f.caveExterior===realmId&&Math.abs(player.x-window.AetheriaRealmsData.caveMouth(realmNow).x)>4)continue;if(f.anime)')
  t=rep(t,'let gradients=0;','let gradients=0,materialBudget=0;')
  t=rep(t,'f.cx=x/n;f.cy=y/n;f.cz=z/n;','f.cx=x/n;f.cy=y/n;f.cz=z/n;if(f.surface&&f.v.length>=3){const a=f.v[0],b=f.v[1],c=f.v[2],u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...q)||1;f.surfaceNormal=q.map(n=>n/l)}')
  t=rep(t,'if(f.mat===1){const n=f.normal','if(f.surface==="glowCrystal"){co=(f.rgb||(f.rgb=parseColor(f.color))).map(v=>Math.max(30,v*1.04))}else if(f.mat===1){const n=f.normal')
  t=rep(t,'if(torch){const d=Math.hypot','if(torch&&f.surface!=="glowCrystal"){const d=Math.hypot')
  t=rep(t,'co=co.map(v=>v*(.34+.48*Math.exp(-d*d/30)))','const n=f.surfaceNormal,lit=n?Math.abs(n[0]*(torch.x-(f.cx??f.v[0][0]))+n[1]*(torch.y-(f.cy??f.v[0][1]))+n[2]*(torch.z-(f.cz??f.v[0][2])))/Math.max(.15,d):.6;co=co.map(v=>v*(.24+(.18+.52*lit)*Math.exp(-d*d/38)))')
  t=rep(t,'polys.push({vs,depth,co,mat:f.mat||0,path:f.path,light,','polys.push({vs,depth,co,mat:f.mat||0,path:f.path,light,surface:f.surface,')
  t=rep(t,'if(textureUse&&(p.mat===1||p.mat===7)','if(textureUse&&p.surface&&p.depth<20&&quality>.7&&materialBudget<220&&["limestone","calcite","masonry","slate","plaster"].includes(p.surface)&&terrainTexture.path){ctx.save();ctx.globalCompositeOperation="multiply";ctx.globalAlpha=.38*clamp((20-p.depth)/9,0,1);ctx.fillStyle=terrainTexture.path;ctx.fill();ctx.restore();materialBudget++}\nif(textureUse&&(p.mat===1||p.mat===7)')
  t=rep(t,'const sink=(x,y,z,w,h,d,c)=>box(dynamic,x,y,z,w,h,d,c);sink.face=(v,color,surface)=>dynamic.push({v,color,surface});','const ghost=c=>c==="#81c99a"||c==="#d87670",sink=(x,y,z,w,h,d,c)=>{const a=dynamic.length;box(dynamic,x,y,z,w,h,d,c);if(ghost(c))for(let i=a;i<dynamic.length;i++)dynamic[i].preview=true};sink.face=(v,color,surface)=>dynamic.push({v,color,surface,preview:ghost(color)});')
  t=rep(t,'mat:f.mat||0,path:f.path,light,surface:f.surface,','mat:f.mat||0,path:f.path,light,surface:f.surface,preview:f.preview,')
  t=rep(t,'ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=p.mat===2?1.15:.55;ctx.stroke();','if(p.preview)ctx.globalAlpha=.24;ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=p.mat===2?1.15:p.preview?.8:.55;if(p.preview)ctx.globalAlpha=.48;ctx.stroke();ctx.globalAlpha=1;')
  t=rep(t,'if(textureUse&&p.surface&&p.depth<20','if(textureUse&&!p.preview&&p.surface&&p.depth<20')
  t=rep(t,'waterDepth:f.waterDepth,normals:','waterDepth:f.waterDepth,crystal:f.surface==="glowCrystal",normals:')
  t=rep(t,'co[i]=mix(co[i],[8,27,60][i],nightMix);','co[i]=mix(co[i],[8,27,60][i],p.crystal?nightMix*.08:nightMix);')
  # Cave terrain at the shoreline is kept hidden while outside; the exterior mesh supplies the visible landform.
  t=rep(t,'for(let f of [...terrain,...waterFaces,...decor]){let key=','for(let f of [...terrain,...waterFaces,...decor]){if(f.mat===1||f.mat===2){const r=window.AetheriaRealmsData.realmAt(f.cx,f.cz);if(window.AetheriaRealmsData.isCave(r))f.cave=r.id}let key=')
  return t
 edit('game.js',game)
 def engine(t):
  t=rep(t,"regions.get(r?.id||'main').push(f)","const key=f.caveExterior?'caveExterior:'+f.caveExterior:f.cave?((r&&Math.sign(r.x)*(cx-window.AetheriaRealmsData.caveMouth(r).x)<10?'caveMouth:':'cave:')+f.cave):r?.id||'main';if(!regions.has(key))regions.set(key,[]);regions.get(key).push(f)")
  t=rep(t,"m.visible=id==='main'","m.visible=id==='main'||id.startsWith('caveExterior:')")
  t=rep(t,'m.visible=id===region||(id==="main"&&(atMouth||region==="castle"))||((region==="main"||region==="castle")&&["deep","waterfall","castle"].includes(id))','m.visible=id.startsWith("caveExterior:")?((region==="main"||region==="castle")||(region===id.slice(13)&&atMouth)):id.startsWith("caveMouth:")?(region===id.slice(10)||((region==="main"||region==="castle")&&Math.hypot(player.x-window.AetheriaRealmsData.caveMouth(realmList.find(q=>q.id===id.slice(10))).x,player.z-realmList.find(q=>q.id===id.slice(10)).z)<18)):id.startsWith("cave:")?(region===id.slice(5)):id===region||(id==="main"&&(atMouth||region==="castle"))||((region==="main"||region==="castle")&&id==="castle")')
  # Light sources are bounded and reused; crystal geometry also emits light without relying on bloom.
  t=rep(t,'const realmMeshes=new Map();','const caveLights=Array.from({length:4},()=>{const l=new T.PointLight(0x75d9ff,0,9,1.9);scene.add(l);return l});const crystalSites=new Map(realmList.filter(window.AetheriaRealmsData.isCave).map(r=>[r.id,Array.from({length:12},(_,i)=>({x:window.AetheriaRealmsData.caveMouth(r).x+Math.sign(r.x)*(29+i*4.05),y:r.y+1.25,z:r.z+(i%2?1:-1)*(r.d*.32+1)}))]));const realmMeshes=new Map();')
  t=rep(t,'const grassDistance=quality','const nearby=(crystalSites.get(region)||[]).map(q=>({...q,d:Math.hypot(q.x-player.x,q.z-player.z)})).sort((a,b)=>a.d-b.d);caveLights.forEach((l,i)=>{const q=nearby[i];l.intensity=q&&q.d<20?5.5:0;if(q){l.position.set(q.x,q.y,q.z);l.color.setHex(region==="waterfall"?0x9caaff:0x75d9ff)}});const grassDistance=quality')
  return t
 edit('engine.js',engine)
 def pbr(t):
  t=rep(t,"if(k==='limestone'||k==='calcite'){let folds=Math.sin(tau*(x*9+y*.8+n*.7)),seam=Math.exp(-18*Math.abs(Math.sin(tau*(y*8+x*.42+n*.35))));z=.48+.18*n+.15*m+.09*folds-.13*seam;c=.68+.16*n+.09*folds-.14*seam;r=k==='calcite'?.38+.22*m:.69+.22*f}","if(k==='limestone'||k==='calcite'){let coarse=noise(x,y,4),grain=noise(x,y,64),folds=Math.sin(tau*(x*7+y*1.6+coarse*.85+n*.35)),layers=Math.sin(tau*(y*10+x*.36+coarse*.8)),seam=Math.exp(-29*Math.abs(Math.sin(tau*(y*3.1+x*.53+coarse*.63+n*.22)))),vein=Math.exp(-33*Math.abs(Math.sin(tau*(x*2.7-y*1.3+m*.18))));z=.37+.18*n+.19*m+.09*folds+.05*layers+.10*grain-.14*seam;c=.59+.21*n+.08*folds+.05*layers+.08*vein-.13*seam;r=k==='calcite'?.26+.36*m:.46+.38*grain+.11*coarse}")
  t=rep(t,'sections={wood:[],stone:[],metal:[],cloth:[],limestone:[],calcite:[],slate:[],masonry:[],plaster:[]}','sections={wood:[],stone:[],metal:[],cloth:[],limestone:[],calcite:[],slate:[],masonry:[],plaster:[],glowCrystal:[],ghost:[]}')
  t=rep(t,'sections[sections[f.surface]?f.surface:category(c)].push','sections[f.color==="#81c99a"||f.color==="#d87670"?"ghost":sections[f.surface]?f.surface:category(c)].push')
  t=rep(t,"mats.push(mat);if(k==='metal')","if(k==='ghost'){mat.map=null;mat.normalMap=null;mat.roughnessMap=null;mat.transparent=true;mat.opacity=.28;mat.depthWrite=false;mat.needsUpdate=true}if(k==='glowCrystal'){mat.map=null;mat.normalMap=null;mat.roughnessMap=null;mat.roughness=.22;mat.metalness=.15;mat.emissive.setHex(0x48a9c5);mat.emissiveIntensity=.75;mat.needsUpdate=true}mats.push(mat);if(k==='metal')")
  return t
 edit('pbr-detail.js',pbr)
