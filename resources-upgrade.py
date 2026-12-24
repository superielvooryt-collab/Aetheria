from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,pairs):
  p=s/name;t=p.read_text()
  for a,b in pairs:
   assert a in t,(name,a[:120]);t=t.replace(a,b,1)
  p.write_text(t)
 (s/'grounding.js').write_text(Path('grounding.js').read_text())
 (s/'resource-models.js').write_text(Path('resource-models.js').read_text())
 edit('index.html',[
 ('<script src="fluid-motion.js"></script>','<script src="grounding.js"></script><script src="resource-models.js"></script><script src="fluid-motion.js"></script>'),
 ('<div>Kristal<strong id="craftCount-crystal">0</strong></div>','<div>Kristal<strong id="craftCount-crystal">0</strong></div><div>Erts<strong id="craftCount-ore">0</strong></div><div>Klei<strong id="craftCount-clay">0</strong></div><div>Kruiden<strong id="craftCount-herb">0</strong></div><div>Bessen<strong id="craftCount-berry">0</strong></div><div>Hars<strong id="craftCount-resin">0</strong></div><div>Schelpen<strong id="craftCount-shell">0</strong></div>'),
 ('Loop naar hout, rotsen en planten; druk F om te verzamelen. Kristallen liggen in de grotten.','Zoek bomen, stenen, planten en andere natuurlijke voorraden. Loop dichtbij en druk F (of Actie). Hout en steen geven meer met gereedschap.'),
 ('</head>','<style>.craftInventory{grid-template-columns:repeat(5,minmax(0,1fr))}.craftInventory div{font-size:10px;overflow-wrap:anywhere}.craftInventory strong{font-size:17px}@media(max-width:460px){.craftInventory{grid-template-columns:repeat(3,minmax(0,1fr))}}</style></head>')])
 edit('game.js',[
 ('function height(x,z){','function rawHeight(x,z){'),
 ('function terrainNormal(x,z){','const groundedHeight=window.AetheriaGround?.create(rawHeight,window.AetheriaRealmsData.realmAt);function height(x,z){return groundedHeight?groundedHeight(x,z):rawHeight(x,z)}\nfunction terrainNormal(x,z){'),
 ('function box(arr,x,y,z,sx,sy,sz,col,rot=0){let a=[];', 'function box(arr,x,y,z,sx,sy,sz,col,rot=0){let a=[],grounded=!window.AetheriaRealmsData.realmAt(x,z)&&Math.abs(y-height(x,z))<.085;'),
 ('a.push([x+u*Math.cos(rot)-v*Math.sin(rot),y+y2,z+u*Math.sin(rot)+v*Math.cos(rot)])','let xx=x+u*Math.cos(rot)-v*Math.sin(rot),zz=z+u*Math.sin(rot)+v*Math.cos(rot);a.push([xx,grounded&&y2===0?Math.min(y,height(xx,zz)):y+y2,zz])'),
 ('function prism(arr,x,y,z,r,h,n,color,rot=0,r2=r){let lo=[],hi=[];', 'function prism(arr,x,y,z,r,h,n,color,rot=0,r2=r){let lo=[],hi=[],grounded=!window.AetheriaRealmsData.realmAt(x,z)&&Math.abs(y-height(x,z))<.085;'),
 ('lo.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r]);hi.push','let xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;lo.push([xx,grounded?Math.min(y,height(xx,zz)):y,zz]);hi.push'),

 ('const water=[{v:[[-160,.38,-145],[160,.38,-145],[160,.38,145],[-160,.38,145]]','const water=[{v:[[-420,.38,-420],[420,.38,-420],[420,.38,420],[-420,.38,420]]'),
 ('waterFaces.forEach(cacheFace);terrain.forEach(cacheFace);','const addOcean=(x,z,x2,z2)=>{if(window.AetheriaRealmsData.realmAt((x+x2)/2,(z+z2)/2))return;waterFaces.push({v:[[x,.39,z],[x2,.39,z],[x2,.39,z2],[x,.39,z2]],color:"#3b718c",mat:2,farOcean:true})};for(let x=-240;x<240;x+=20)for(let i=0;i<5;i++){addOcean(x,145+i*20,x+20,165+i*20);addOcean(x,-165-i*20,x+20,-145-i*20)}for(let z=-145;z<145;z+=20)for(let i=0;i<4;i++){addOcean(160+i*20,z,180+i*20,Math.min(145,z+20));addOcean(-180-i*20,z,-160-i*20,Math.min(145,z+20))}waterFaces.forEach(cacheFace);terrain.forEach(cacheFace);'),
 ('f.waterDepth=Math.max(.015,f.cy-height(f.cx,f.cz))','f.waterDepth=f.farOcean?8:Math.max(.015,f.cy-height(f.cx,f.cz))'),
 ('let d=clamp((f.waterDepth??2)/2.4,0,1);co=[mix(109,26,d),mix(151,82,d),mix(125,110,d)]','let d=clamp((f.waterDepth??2)/3.2,0,1),crest=.5+.5*Math.sin(f.cx*.72+f.cz*.36-clock*1.6),foam=(1-clamp((f.waterDepth??2)/.7,0,1))*crest**5;co=[mix(mix(118,22,d),188,foam*.42),mix(mix(169,79,d),218,foam*.42),mix(mix(146,116,d),213,foam*.42)]')
 ])
 edit('engine.js',[
 ('const terrain=new T.PlaneGeometry(320,288,310,280);terrain.rotateX(-Math.PI/2);const pos=terrain.attributes.position,cols=[];', 'const terrain=new T.PlaneGeometry(320,290,256,232);terrain.rotateX(-Math.PI/2);const gridIndices=[];for(let iz=0;iz<232;iz++)for(let ix=0;ix<256;ix++){let a=iz*257+ix,b=a+1,c=b+257,d=a+257;gridIndices.push(a,d,c,a,c,b)}terrain.setIndex(gridIndices);const pos=terrain.attributes.position,cols=[];'),
 ('const shoreSize=192,','const shoreSize=256,'),
 ('z/(shoreSize-1)*288-144','z/(shoreSize-1)*290-145'),
 ('vec2(320.,288.)','vec2(320.,290.)'),
 ('vec2(320.,288.)','vec2(320.,290.)'),
 ('float fade=smoothstep(.15,1.9,vWorld.y-bottom);vWorld.y+=fade*(.04+uStorm*.13)*(sin(vWorld.x*.45+vWorld.z*.32+uTime*1.7)+.4*sin(vWorld.x*.9-vWorld.z*.8-uTime*2.1));','float outside=step(1.,max(abs(vWorld.x)/160.,abs(vWorld.z)/145.));bottom=mix(bottom,-9.,outside);float fade=smoothstep(.2,2.4,vWorld.y-bottom);float swell=sin(vWorld.x*.21+vWorld.z*.31-uTime*1.14)+.46*sin(vWorld.x*.53-vWorld.z*.39-uTime*1.81)+.21*cos(vWorld.x*.94+vWorld.z*.58-uTime*2.13);vWorld.y+=fade*(.065+uStorm*.16)*swell;'),
 ('float waves(vec2 p){return .67*sin(p.x*2.1+p.y*1.7+uTime*1.6)+.30*sin(p.x*4.8-p.y*3.8-uTime*2.6)+.17*sin(p.x*11.+p.y*7.+uTime*2.)+.07*sin(p.x*29.-p.y*21.+uTime*3.1);}', 'float waves(vec2 p){return .65*sin(p.x*1.7+p.y*1.12-uTime*1.5)+.28*sin(p.x*3.9-p.y*2.8-uTime*2.1)+.14*sin(p.x*8.2+p.y*5.7-uTime*2.9)+.06*sin(p.x*19.-p.y*13.+uTime*3.7);}'),
 ('float w=waves(p*.66);vec3 normal=normalize(vec3((waves(p*.66+vec2(.035,0.))-w)*1.75,1.,(waves(p*.66+vec2(0.,.035))-w)*1.75));','float dist=length(cameraPosition-vWorld);float detail=1.-smoothstep(30.,140.,dist);float w=waves(p*.66);vec3 normal=normalize(vec3(-(waves(p*.66+vec2(.035,0.))-w)*(1.05+detail*.85),1.,-(waves(p*.66+vec2(0.,.035))-w)*(1.05+detail*.85)));'),
 ('float depth=max(0.,vWorld.y-bottom);float shore=(1.-smoothstep(.03,1.1,depth))*step(.02,depth);float foam=shore*smoothstep(.15,.83,sin(depth*17.-uTime*2.3+w*1.1)*.5+.5);color=mix(color,vec3(.11,.48,.44),shore*.36*(1.-uNight));color=mix(color,vec3(.76,.91,.85),foam*.53*(1.-uNight*.85));','float outside=step(1.,max(abs(p.x)/160.,abs(p.y)/145.));bottom=mix(bottom,-9.,outside);float depth=max(0.,vWorld.y-bottom);float shallow=exp(-depth*.73);vec3 sand=mix(vec3(.48,.45,.29),vec3(.06,.13,.16),uNight);float caustic=pow(max(0.,sin(p.x*3.4+p.y*1.7+w*2.+uTime*.65)*sin(p.y*4.1-p.x*1.2-w*1.8-uTime*.73)),4.);vec3 bed=sand+vec3(.09,.17,.13)*caustic*detail*(1.-uNight);color=mix(color,mix(vec3(.045,.32,.29),bed,shallow*.68),shallow*(1.-f)*.85*(1.-uNight*.6));float shore=(1.-smoothstep(.02,.95,depth))*step(.02,depth);float foam=shore*smoothstep(.50,.90,sin(depth*16.-uTime*2.1+w*1.2)*.5+.5);float lace=smoothstep(.43,.88,sin(p.x*7.2+p.y*4.8+w*2.3)*sin(p.y*6.9-p.x*3.5-w*2.1)*.5+.5);foam*=.65+.35*lace;float cap=smoothstep(1.0,1.13,w)*(.06+uStorm*.33)*smoothstep(1.,4.,depth)*detail;color=mix(color,vec3(.76,.91,.85),clamp(foam*.69+cap,0.,.82)*(1.-uNight*.85));'),
 ('new T.PlaneGeometry(420,420,112,112)','new T.PlaneGeometry(840,840,150,150)')
 ])
