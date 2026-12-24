from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,pairs):
  p=s/name;t=p.read_text()
  for a,b in pairs:
   assert a in t,(name,a[:150])
   t=t.replace(a,b,1)
  p.write_text(t)
 (s/'vista-quality.js').write_text(Path('vista-quality.js').read_text())
 edit('index.html',[('<script src="natural-visuals.js"></script>','<script src="vista-quality.js"></script><script src="natural-visuals.js"></script>')])
 edit('engine.js',[
 ('const trunkMat=new T.MeshStandardMaterial({map:bark,normalMap:bn,roughness:1,color:0xcec1aa});const trunk=new T.InstancedMesh(new T.CylinderGeometry(.43,1,1,12),trunkMat,trunks.length);trunks.forEach((m,i)=>{trunk.setMatrixAt(i,m);trunk.setColorAt(i,new T.Color(trunkColors[i]))});trunk.castShadow=trunk.receiveShadow=true;scene.add(trunk);',
 '''const vista=window.AetheriaVista,forestBatches=[],trunk=new T.Group();scene.add(trunk);
 function forestBatch(parent,geometry,mat,matrices,colors,depthMaterial=null){for(const c of vista.batches(matrices,colors)){const m=new T.InstancedMesh(geometry,mat,c.list.length);c.list.forEach((v,i)=>{m.setMatrixAt(i,v.matrix);m.setColorAt(i,v.color?.isColor?v.color:new T.Color(v.color??0xffffff))});m.computeBoundingSphere();m.boundingSphere.radius+=1.2;m.castShadow=m.receiveShadow=true;if(depthMaterial)m.customDepthMaterial=depthMaterial;parent.add(m);forestBatches.push({x:c.x,z:c.z,mesh:m,full:c.list.length,leaf:!!depthMaterial,tier:-1})}}
 const trunkMat=new T.MeshStandardMaterial({map:bark,normalMap:bn,roughness:1,color:0xcec1aa});forestBatch(trunk,new T.CylinderGeometry(.43,1,1,10),trunkMat,trunks,trunkColors);'''),
 ('let matrices=leafCards[type],mesh=new T.InstancedMesh(geometry,mat,matrices.length);matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color().setRGB(type===\'bloom\'?1:.76+R()*.23,type===\'bloom\'?.85:.81+R()*.18,type===\'bloom\'?.96:.71+R()*.23))});mesh.customDepthMaterial=vegetation(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaMap:mat.alphaMap,alphaTest:mat.alphaTest,side:T.DoubleSide}),false);mesh.customDepthMaterial.customProgramCacheKey=()=> \'leaf-depth-wind-v2\';mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)',
 '''let matrices=leafCards[type],colors=matrices.map(()=>new T.Color().setRGB(type==='bloom'?1:.76+R()*.23,type==='bloom'?.85:.81+R()*.18,type==='bloom'?.96:.71+R()*.23)),depthMaterial=vegetation(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaMap:mat.alphaMap,alphaTest:mat.alphaTest,side:T.DoubleSide}),false);depthMaterial.customProgramCacheKey=()=> 'leaf-depth-wind-v2';forestBatch(trunk,geometry,mat,matrices,colors,depthMaterial)'''),
 ('const grassDistance=quality<.85?15:quality<1.2?25:40;', '''const forestLimits=vista.limits(quality);for(const c of forestBatches){const d=Math.max(0,Math.hypot(c.x-player.x,c.z-player.z)-17);c.tier=vista.tier(d,quality,c.tier);c.mesh.visible=trunk.visible&&c.tier!==2;c.mesh.castShadow=c.mesh.visible&&d<forestLimits.shadow;c.mesh.count=c.leaf&&c.tier===1?Math.max(1,Math.ceil(c.full*.46)):c.full}
 const grassDistance=quality<.85?15:quality<1.2?25:40;'''),
 ('uStorm:{value:0}};','uStorm:{value:0},uFogColor:{value:new T.Color(0xb7c9b3)},uFogDensity:{value:.006}};'),
 ('uniform float uStorm;uniform sampler2D uShore;\nfloat waves','uniform float uStorm;uniform sampler2D uShore;uniform vec3 uFogColor;uniform float uFogDensity;\nfloat waves'),
 ('gl_FragColor=vec4(color,1.);#include <colorspace_fragment>','float haze=1.-exp(-pow(length(cameraPosition-vWorld)*uFogDensity,2.));color=mix(color,uFogColor,clamp(haze,0.,.94));gl_FragColor=vec4(color,1.);#include <colorspace_fragment>'),
 ('if(inside)fog.color.set(0x273b4a);','if(inside)fog.color.set(0x273b4a);waterUniform.uFogColor.value.copy(fog.color);waterUniform.uFogDensity.value=fog.density;')
 ])
 edit('forest.js',[
 ('let img=im[state],n=8;','let img=im[state],n=window.AetheriaVista.spriteSlices(depth,atmos.quality||1);'),
 ('state=atmos.night>.45?\'night\':atmos.gold>.35?\'gold\':(depth>45?\'haze\':\'day\')','state=atmos.night>.45?\'night\':depth>42?\'haze\':atmos.gold>.35?\'gold\':\'day\'')
 ])
 edit('game.js',[
 ('for(let tree of canopy){let base=project','for(let tree of canopyIndex.query(camera.x,camera.z,quality<.85?58:quality<1.2?78:94)){let base=project'),
 ('base[2]>85||base[2]<.8','base[2]>(quality<.85?50:quality<1.2?70:85)||base[2]<.8'),
 ('fog=torch?0:clamp((p.depth-19)/90,0,.57)','fog=torch?0:window.AetheriaVista.fog(p.depth,atmosphere.weather,night,gold)')
 ])
