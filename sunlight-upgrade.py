from pathlib import Path
import re
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 (s/'sunlight.js').write_text(Path('sunlight.js').read_text())
 def html(t):
  return rep(t,'<script src="frontier-world.js"></script>','<script src="frontier-world.js"></script><script src="sunlight.js"></script>')
 edit('index.html',html)
 def anime(t):
  # Remove temporary photodrawn anime portraits. The actual engine generates its own 3D portraits.
  t=re.sub(r"for\(const button of document\.querySelectorAll\('\.avatarChoice'\)\)\{.*?\}\}\n", "", t, flags=re.S)
  assert 'animePortrait' not in t
  # The no-WebGL fallback is more restrained: less exaggerated eye sizing, less outlined faces and longer proportions.
  t=t.replace("skin:'#e3ae90'","skin:'#c7977b'").replace("skin:'#ebbd9d'","skin:'#d3aa90'").replace("hair:'#443f53'","hair:'#493b31'").replace("hairLight:'#756474'","hairLight:'#75604a'")
  t=t.replace('spec.iris,blink,1.07','spec.iris,blink,.68').replace("ink='#443445'","ink='#785e51'").replace("ink='#303942'","ink='#4d5049'").replace('head(ctx,style,view,blink,t,.77)','head(ctx,style,view,blink,t,.64)')
  return t
 edit('anime.js',anime)
 def css(t):
  return t+'''
/* Only show a portrait produced by the actual game renderer; no unrelated cartoon splash. */
.avatarChoice .portrait:not(.gamePortrait){display:none}
.avatarChoice .portrait.gamePortrait{display:block;width:60px;height:60px;flex-shrink:0;border-radius:10px;background-size:cover;background-position:center;border:1px solid #d5c7a86b;box-shadow:0 3px 14px #0e222a55}
.avatarChoice .gamePortrait:before,.avatarChoice .gamePortrait:after,.avatarChoice .gamePortrait i{display:none}
.cleanHome .avatarChoice{min-height:60px;flex:1;background:linear-gradient(135deg,#283a36df,#142c2edd)}
.cleanHome .avatarChoice[aria-pressed=true]{background:linear-gradient(135deg,#5d6856,#314e40);box-shadow:0 0 0 1px #ecdfb0}
.cleanHome{background:linear-gradient(90deg,#0b201fef 0%,#142b2bc4 28%,#10292930 62%,transparent 100%),linear-gradient(0deg,#0d252559,transparent 36%)}
'''
 edit('anime.css',css)
 def engine(t):
  t=rep(t,'renderer.toneMappingExposure=1.02','renderer.toneMappingExposure=.98')
  t=rep(t,'sun.shadow.normalBias=.035','sun.shadow.normalBias=.018')
  # Animated alpha-clipped foliage shadows mirror the same wind deformation.
  t=rep(t,'mat=vegetation(mat,false);let geometry=',"""mat=vegetation(mat,false);
 const leafWind=mat.onBeforeCompile;mat.onBeforeCompile=shader=>{leafWind(shader);shader.uniforms.uLeafSun={value:new T.Vector3(-.4,.8,-.4)};shader.uniforms.uLeafDay={value:1};leafUniforms.push(shader.uniforms);shader.fragmentShader='uniform vec3 uLeafSun;uniform float uLeafDay;\\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\\nfloat transmission=pow(max(0.,dot(normalize(vViewPosition),uLeafSun)),2.0);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.39,.55,.18)*uLeafDay*(.09+.30*transmission);');};mat.customProgramCacheKey=()=> 'leaf-transmission-v2';
 let geometry=""")
  t=rep(t,"for(let type of ['broad','pine','bloom']){","const leafUniforms=[];for(let type of ['broad','pine','bloom']){")
  t=rep(t,'mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)\n}',"""mesh.customDepthMaterial=vegetation(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaMap:mat.alphaMap,alphaTest:mat.alphaTest,side:T.DoubleSide}),false);mesh.customDepthMaterial.customProgramCacheKey=()=> 'leaf-depth-wind-v2';mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
}""")
  # Actual 3D character portraits, rendered with the same meshes as multiplayer.
  t=rep(t,'let self=avatar(),others=new Map();',"""function generatePortraits(){const pScene=new T.Scene();pScene.background=new T.Color(0x263531);const cam=new T.PerspectiveCamera(32,1,.05,12);cam.position.set(.5,1.70,1.30);cam.lookAt(0,1.56,0);pScene.add(new T.HemisphereLight(0xdcf1ff,0x423629,2.1));const key=new T.DirectionalLight(0xffe6c6,3.8);key.position.set(1.6,2.5,2);pScene.add(key);const rim=new T.DirectionalLight(0x94cbd0,2);rim.position.set(-1,1,-1);pScene.add(rim);const oldShadow=renderer.shadowMap.enabled;const oldRatio=renderer.getPixelRatio();const oldSize=renderer.getSize(new T.Vector2());renderer.shadowMap.enabled=false;renderer.setPixelRatio(1);renderer.setSize(180,180,false);
 try{for(const button of document.querySelectorAll('.avatarChoice')){let a=avatar(false,button.dataset.avatar,'default','000');pScene.add(a.group);try{renderer.render(pScene,cam);let portrait=button.querySelector('.portrait');if(portrait){portrait.style.backgroundImage='url('+renderer.domElement.toDataURL('image/webp',.94)+')';portrait.classList.add('gamePortrait')}}finally{pScene.remove(a.group);const mats=new Set();a.group.traverse(o=>{if(o.isMesh)mats.add(o.material)});mats.forEach(m=>m.dispose())}}}finally{renderer.shadowMap.enabled=oldShadow;renderer.setPixelRatio(oldRatio);renderer.setSize(oldSize.x,oldSize.y,false)}}
 window.AetheriaFXGuard.run('portrait3d',generatePortraits);
 let sunlight=null;window.AetheriaFXGuard.run("sunlight3d",()=>{sunlight=window.AetheriaSunlight?.create(T,scene,G.canopy)});
 let self=avatar(),others=new Map();""")
  # Natural larger-scale dimming of ambient light for readable, long golden hour shadows.
  t=rep(t,'ambient.intensity=.62+day*1.2+night*.30','ambient.intensity=.56+day*.94+night*.30')
  t=rep(t,'sun.intensity=2.8*day+gold*2.35+night*.63','sun.intensity=3.15*day+gold*2.65+night*.58')
  t=rep(t,'fog.density=.0068+night*.009+atmosphere.rain*.013','fog.density=.0063+gold*.0019+night*.009+atmosphere.rain*.013')
  t=rep(t,'lampGlass.emissiveIntensity=night*2.15+gold*.25;',"for(const u of leafUniforms){u.uLeafSun.value.fromArray(sunDirection).transformDirection(camera.matrixWorldInverse);u.uLeafDay.value=Math.max(0,(day+gold*.45)*(1-night)*(1-atmosphere.rain*.6))}window.AetheriaFXGuard.run('sunlight3d',()=>sunlight?.update(s,camera),()=>sunlight?.pool.forEach(m=>m.visible=false));lampGlass.emissiveIntensity=night*2.15+gold*.25;")
  # A less stylized head with closer-to-human facial proportions and darker natural hair.
  t=rep(t,'head.scale.setScalar(.76)','head.scale.set(.67,.75,.70)')
  t=rep(t,'0,0,0,.034,.016,.012','0,0,0,.029,.010,.009')
  t=rep(t,'0,0,.011,.014,.014,.006','0,0,.008,.010,.010,.005')
  t=rep(t,'-.004,.005,.015,.004,.004,.003','-.003,.004,.012,.0025,.0025,.002')
  t=rep(t,'side,-.034-Math.abs(side)*.09,.135,.021,.039,.018','side,-.034-Math.abs(side)*.09,.135,.020,.023,.011')
  return t
 edit('engine.js',engine)
