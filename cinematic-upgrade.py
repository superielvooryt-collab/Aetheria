from pathlib import Path
import re
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 (s/'shared-world.js').write_text(Path('shared-world.js').read_text())
 edit('index.html',lambda t:rep(t,'<script src="sky-events.js">','<script src="shared-world.js"></script><script src="sky-events.js">'))
 def sky(t):
  t=rep(t,'const distance=27;','const distance=27;const anchor=window.AetheriaSharedWorld?.eventAnchor(kind);')
  t=rep(t,'yaw,color:window.AetheriaAdminEvents','yaw,scale:1,...anchor,color:window.AetheriaAdminEvents')
  t=rep(t,'const focus=()=>e?','const sync=(clock,left,age)=>{if(e){e.start=clock-age;e.end=clock+left}};\n const focus=()=>e?')
  t=rep(t,'P=(x,y,z)=>project([e.x+x*cz+z*sx,e.y+y,e.z+x*sx-z*cz]);','P=(x,y,z)=>project([e.x+(x*cz+z*sx)*e.scale,e.y+y*e.scale,e.z+(x*sx-z*cz)*e.scale]);')
  t=rep(t,'height(e.x+x*cz+z*sx,e.z+x*sx-z*cz)-e.y','(height(e.x+(x*cz+z*sx)*e.scale,e.z+(x*sx-z*cz)*e.scale)-e.y)/e.scale')
  t=rep(t,'yGround+42*(1-v)**1.25','yGround+64*(1-v)**1.25')
  t=rep(t,'r/Math.max(3,p[2])','r*e.scale/Math.max(3,p[2])')
  t=rep(t,'350/center[2]','350*e.scale/center[2]')
  t=rep(t,'170/center[2]','170*e.scale/center[2]')
  t=rep(t,'420/p[2]','420*e.scale/p[2]')
  t=rep(t,'function draw(w,h,d,clock,project,height,quality){', '''function sphere(p,r,color,alpha,red=false){if(!valid(p)||!Number.isFinite(r))return;r=C(r,1,160);const g=ctx.createRadialGradient(p[0]-r*.36,p[1]-r*.35,r*.06,p[0],p[1],r);g.addColorStop(0,red?'#fbd1aa':'#eff3ff');g.addColorStop(.31,color);g.addColorStop(.76,red?'#7b2033':'#373d75');g.addColorStop(1,'#0c1027');ctx.globalAlpha=C(alpha);ctx.fillStyle=g;ctx.beginPath();ctx.arc(p[0],p[1],r,0,T);ctx.fill();ctx.strokeStyle=color;ctx.globalAlpha=C(alpha*.72);ctx.lineWidth=1.5;ctx.stroke()}
 function draw(w,h,d,clock,project,height,quality){''')
  t=rep(t,"disk(center,r,'#625aa8',f*.85)","sphere(center,r,'#8276d1',f)")
  t=rep(t,"disk(p,r,style==='moon'?'#9a334a':'#17132b',f)","style==='moon'?sphere(p,r,'#d66e55',f,true):disk(p,r,'#131323',f)")
  t=rep(t,"stroke(wing,c,f*.9,3.8)","if(wing.every(valid)){ctx.globalAlpha=f*.19;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(wing[0][0],wing[0][1]);for(let q of wing.slice(1))ctx.lineTo(q[0],q[1]);ctx.closePath();ctx.fill()}stroke(wing,c,f*.9,3.8)")
  t=rep(t,'return {types,begin,stop,draw,focus}','return {types,begin,stop,draw,focus,sync}')
  return t
 edit('sky-events.js',sky)
 def game(t):
  t=rep(t,'worldOverride={kind,end:clock+left}','worldOverride={kind,start:clock-age,end:clock+left}')
  t=rep(t,'function background(){','window.syncWorldEvent=(kind,left,age)=>{if(worldOverride?.kind===kind){worldOverride.start=clock-age;worldOverride.end=clock+left;window.AetheriaSkyEvents.sync(clock,left,age);return true}return false};\nfunction background(){')
  t=rep(t,'atmosphere.rain=rain;','atmosphere.rain=rain;atmosphere.eventKind=worldOverride?.kind;atmosphere.eventColor=eventDef?.color;atmosphere.eventPower=window.AetheriaSharedWorld.eventLight(worldOverride?.kind,clock-(worldOverride?.start||0));')
  t=rep(t,'let peers=window.getLobbyPlayers?window.getLobbyPlayers():[]','let peers=!window.AetheriaSolo&&window.getLobbyPlayers?window.getLobbyPlayers():[]')
  t=rep(t,'avatar(dynamic,p,p.moving?clock*10:0,\'#708bae\',\'#c29bcf\',p.moving?1:0)','avatar(dynamic,p,p.moving?clock*(10+(p.run||0)*4):0,\'#3b777d\',\'#e5b16b\',p.moving?1:0)')
  t=rep(t,'let dt=Math.min(.14,Math.max(0,(now-last)/1000));last=now;clock+=dt;','let elapsed=Math.max(0,(now-last)/1000),dt=Math.min(.14,elapsed);last=now;clock+=Math.min(elapsed,5);')
  t=rep(t,"document.addEventListener('visibilitychange',()=>{keys.clear();last=performance.now()})","document.addEventListener('visibilitychange',()=>{keys.clear();last=performance.now()})")
  t=rep(t,"window.AetheriaAtmosphere.sky(ctx,W,H,yaw,clock,atmosphere,cameraRig.pitch)","window.AetheriaAtmosphere.sky(ctx,W,H,yaw,Date.now()/1000%86400,atmosphere,cameraRig.pitch)")
  t=rep(t,"window.receiveWorldEvent=(kind,left,age,preview=false)=>{if(!active","window.receiveWorldEvent=(kind,left,age,preview=false)=>{if(!active")
  return t
 edit('game.js',game)
 def economy(t):
  return rep(t,'e.expires<=serverNow||e.started===lastEvent)return;lastEvent=e.started;window.receiveWorldEvent?.(e.kind,(e.expires-serverNow)/1000,Math.max(0,(serverNow-e.started)/1000))','e.expires<=serverNow)return;const left=(e.expires-serverNow)/1000,age=Math.max(0,(serverNow-e.started)/1000);if(e.started===lastEvent&&window.syncWorldEvent?.(e.kind,left,age))return;lastEvent=e.started;window.receiveWorldEvent?.(e.kind,left,age)')
 edit('economy.js',economy)
 def lobby(t):
  t=rep(t,'moving:!!moving,message,ceremony','moving:!!moving,run:p.run||0,air:p.air||0,message,ceremony')
  t=rep(t,'delay=now+1100','delay=now+800')
  t=rep(t,"let data=await r.json();if(!r.ok){","let data=await r.json();if(r.status===429)return;if(!r.ok){")
  t=rep(t,'players.set(x.id,{...x,rx:old?.rx??x.x,ry:old?.ry??x.y,rz:old?.rz??x.z,renderAt:old?.renderAt})','players.set(x.id,{...x,motion:window.AetheriaSharedWorld.snapshot(x,old?.motion,performance.now(),window.aetheriaGame.walkHeight)})')
  start=t.index('window.getLobbyPlayers=()=>')
  end=t.index('\nwindow.updateLobbyLabels=',start)
  t=t[:start]+'''window.getLobbyPlayers=()=>{if(hidden||window.AetheriaSolo)return[];const now=performance.now();return [...players.values()].map(p=>({id:p.id,...window.AetheriaSharedWorld.sample(p.motion,now,window.aetheriaGame.walkHeight),avatar:p.avatar==='girl'?'girl':'boy',cosmetic:p.cosmetic||'default',message:p.message,name:nameFor(p.id)}))};'''+t[end:]
  return t
 edit('lobby.js',lobby)
 # Improve the cloud texture in both renderers, not screen-space cartoon ellipses.
 def sky_atmosphere(t):
  start=t.index('const cloudMasks=[];')
  end=t.index('const moon=',start)
  t=t[:start]+'''const cloudMasks=[];
for(let c=0;c<3;c++){const canvas=document.createElement('canvas');canvas.width=640;canvas.height=200;const x=canvas.getContext('2d'),im=x.createImageData(640,200);const high=[[255,250,231],[255,205,158],[117,143,190]][c],low=[[114,148,169],[143,101,132],[33,47,83]][c];
 const density=(u,v)=>{let nx=u/640,ny=v/200;let envelope=M.pow(M.max(0,M.sin(nx*M.PI)),.58)*M.pow(M.max(0,M.sin(ny*M.PI)),1.28);let n=.46*noise(nx*7+5,ny*3+8)+.28*noise(nx*16+8,ny*8)+.15*noise(nx*34,ny*17)+.075*noise(nx*78,ny*39)+.035*noise(nx*145,ny*73);return clamp((n*envelope-.14)*3.9)};
 for(let y=0;y<200;y++)for(let u=0;u<640;u++){let d=density(u,y),light=clamp(.65+(d-density(u-8,y-10))*1.8-y/200*.30),i=(y*640+u)*4;for(let j=0;j<3;j++)im.data[i+j]=lerp(low[j],high[j],light);im.data[i+3]=d*245}x.putImageData(im,0,0);cloudMasks.push(canvas)}
'''+t[end:]
  t=rep(t,'let top=mix(mix([50,133,197],[114,82,130],gold*.82),[12,14,43],night)','let top=mix(mix([23,91,157],[65,75,124],gold*.82),[5,12,30],night)')
  t=rep(t,'horizon=mix(mix([240,243,216],[255,197,105],gold*.96),[72,105,143],night);','horizon=mix(mix([227,238,226],[255,184,110],gold*.96),[39,66,100],night);if(s.eventKind&&s.eventColor){let n=parseInt(s.eventColor.slice(1),16);if(Number.isFinite(n))horizon=mix(horizon,[n>>16,(n>>8)&255,n&255],s.eventPower*.28)}')
  t=rep(t,'for(let layer=0;layer<3;layer++){','for(let layer=0;layer<4;layer++){')
  t=rep(t,'let base=H*(.42+layer*.036)','let base=H*(.42+layer*.036)')
  t=rep(t,'*H*(.29-layer*.055)','*H*(.34-layer*.060)')
  return t
 edit('atmosphere.js',sky_atmosphere)
 # Physical materials and world-space macro textures; no geometry or collision change.
 def engine(t):
  t=rep(t,"renderer.toneMappingExposure=1.12","renderer.toneMappingExposure=1.02")
  t=rep(t,"camera=new T.PerspectiveCamera(50,1,.1,220)","camera=new T.PerspectiveCamera(50,1,.1,360)")
  t=rep(t,"const ground=new T.Mesh(terrain,new T.MeshStandardMaterial({map:gr,normalMap:gn,normalScale:new T.Vector2(.65,.65),vertexColors:true,roughness:.96}));","""// Real photographic base textures with low-frequency variation to break visible tiling.
function landscapeMaterial(material,rock=false){material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vSurfacePos;\\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvSurfacePos=(modelMatrix*vec4(position,1.0)).xyz;');
 shader.fragmentShader='varying vec3 vSurfacePos;\\nfloat terrainHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\\nfloat terrainNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(terrainHash(i),terrainHash(i+vec2(1.,0.)),f.x),mix(terrainHash(i+vec2(0.,1.)),terrainHash(i+1.),f.x),f.y);}\\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\\nfloat macro=terrainNoise(vSurfacePos.xz*.19)+terrainNoise(vSurfacePos.xz*.63)*.35;float grain=terrainNoise(vSurfacePos.xz*12.0);diffuseColor.rgb*=mix(vec3(.69,.75,.66),vec3(1.15,1.09,.92),clamp(macro,0.,1.))*(.88+.20*grain);');
 };material.customProgramCacheKey=()=>rock?'strata-v1':'terrain-v1';return material}
const ground=new T.Mesh(terrain,landscapeMaterial(new T.MeshStandardMaterial({map:gr,normalMap:gn,normalScale:new T.Vector2(.88,.88),vertexColors:true,roughness:.88})));""")
  t=rep(t,"new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85})","landscapeMaterial(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82}))")
  t=rep(t,"new T.MeshStandardMaterial({color:0x8c9480,roughness:.94,normalMap:pn,normalScale:new T.Vector2(.35,.35)})","new T.MeshStandardMaterial({color:0xa9aea1,map:pt,roughness:.9,normalMap:pn,normalScale:new T.Vector2(.65,.65)})")
  t=rep(t,"const questGroup=new T.Group();",'''// Natural shore outcrops and small ground debris, instanced and grounded with the exact terrain function.
const shoreRocks=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),rockMat,240);let shoreCount=0;
for(let i=0;i<1400&&shoreCount<240;i++){const x=R()*188-94,z=R()*166-83,y=G.height(x,z),edge=y>.46&&y<1.38,inner=y>=1.38&&y<5.2;if(!edge&&(!inner||R()>.14))continue;if(G.landscape.onDock(x,z)||Math.abs(x-3*Math.sin(z*.1))<2.8||G.expansion.pathDistance(x,z)<2.5||G.activities.some(a=>Math.hypot(a.x-x,a.z-z)<5)||G.homes.some(a=>Math.hypot(a.x-x,a.z-z)<4))continue;const size=edge?.17+R()**2*.72:.045+R()**2*.19;dummy.position.set(x,y+size*.12,z);dummy.rotation.set(R()*.8,R()*6.28,R()*.7);dummy.scale.set(size*(.8+R()*.8),size*.55,size*(.7+R()*.5));dummy.updateMatrix();shoreRocks.setMatrixAt(shoreCount,dummy.matrix);shoreRocks.setColorAt(shoreCount++,new T.Color().setHSL(.12+R()*.11,.08+R()*.17,.58+R()*.28));}
shoreRocks.count=shoreCount;shoreRocks.receiveShadow=true;shoreRocks.computeBoundingSphere();scene.add(shoreRocks);
const questGroup=new T.Group();''')

  t=rep(t,"new T.MeshToonMaterial({color:c,gradientMap:toonGradient})","new T.MeshStandardMaterial({color:c,roughness:.76,metalness:.035})")
  t=rep(t,"girl?0x75699d:remote?0x597c9a:0x37757a","girl?0x75699d:0x37757a")
  t=rep(t,"girl?0xc4ead6:remote?0xa98cba:0xe5b16b","girl?0xc4ead6:0xe5b16b")
  t=rep(t,"let ids=new Set();for(let p of peers)","let ids=new Set();for(let p of peers)")
  t=rep(t,"animate(others.get(id),p,p.moving,dt)","animate(others.get(id),p,p.moving,dt)")
  t=rep(t,"fog.density=.0095+night*.012;","fog.density=.0068+night*.009+atmosphere.rain*.013;const eventPower=atmosphere.eventPower||0;if(eventPower&&atmosphere.eventColor){const tint=new T.Color(atmosphere.eventColor);ambient.color.lerp(tint,eventPower*.52);ambient.intensity+=eventPower*.75;sun.color.lerp(tint,eventPower*.25)}")
  t=rep(t,"if(clock-lastShadow>(quality>=1.3?.065:.20))","if(clock-lastShadow>(quality>=1.3?.10:.23))")
  # substantial water improvement: use world terrain mask for foam at beaches/lake boundaries.
  t=rep(t,"const waterUniform={","""const shoreSize=192,shoreData=new Uint8Array(shoreSize*shoreSize);for(let z=0;z<shoreSize;z++)for(let x=0;x<shoreSize;x++){let h=G.height(x/(shoreSize-1)*228-114,z/(shoreSize-1)*204-102);shoreData[z*shoreSize+x]=Math.round(T.MathUtils.clamp((h+8)/24,0,1)*255)}
const shoreMap=new T.DataTexture(shoreData,shoreSize,shoreSize,T.RedFormat);shoreMap.minFilter=shoreMap.magFilter=T.LinearFilter;shoreMap.needsUpdate=true;
const waterUniform={uShore:{value:shoreMap},""")
  t=rep(t,"uniform float uNight;\nfloat waves","uniform float uNight;uniform sampler2D uShore;\nfloat waves")
  t=rep(t,"float w=waves(p);","float w=waves(p*.66);")
  t=rep(t,"(waves(p+vec2(.035,0.))-w)*1.5,1.,(waves(p+vec2(0.,.035))-w)*1.5","(waves(p*.66+vec2(.035,0.))-w)*1.75,1.,(waves(p*.66+vec2(0.,.035))-w)*1.75")
  t=rep(t,"gl_FragColor=vec4(color,1.);#include <colorspace_fragment>","""vec2 shoreUV=p/vec2(228.,204.)+.5;float bottom=texture2D(uShore,clamp(shoreUV,0.,1.)).r*24.-8.;float depth=max(0.,vWorld.y-bottom);float shore=(1.-smoothstep(.03,1.1,depth))*step(.02,depth);float foam=shore*smoothstep(.15,.83,sin(depth*17.-uTime*2.3+w*1.1)*.5+.5);color=mix(color,vec3(.11,.48,.44),shore*.36*(1.-uNight));color=mix(color,vec3(.76,.91,.85),foam*.53*(1.-uNight*.85));color+=vec3(.73,.86,1.)*pow(max(0.,dot(reflect(-normalize(uSun),normal),viewDir)),160.)*.8*(1.-uNight);gl_FragColor=vec4(color,1.);#include <colorspace_fragment>""")
  # contact shadows for all players including remote onscreen characters, only small batched meshes
  t=rep(t,"const questGroup=new T.Group();","""const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=64;const contactCtx=contactCanvas.getContext('2d'),contactGrad=contactCtx.createRadialGradient(32,32,1,32,32,31);contactGrad.addColorStop(0,'rgba(9,15,12,.60)');contactGrad.addColorStop(.55,'rgba(9,15,12,.29)');contactGrad.addColorStop(1,'rgba(9,15,12,0)');contactCtx.fillStyle=contactGrad;contactCtx.fillRect(0,0,64,64);const contactTex=new T.CanvasTexture(contactCanvas),contactMat=new T.MeshBasicMaterial({map:contactTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const contact=new T.InstancedMesh(new T.PlaneGeometry(1.3,1.3).rotateX(-Math.PI/2),contactMat,51);contact.count=0;contact.frustumCulled=false;scene.add(contact);
const questGroup=new T.Group();""")
  t=rep(t,"renderer.render(scene,camera)},project(v)","""contact.count=0;for(let p of [player,...peers].slice(0,51)){dummy.position.set(p.x,G.walkHeight(p.x,p.z)+.035,p.z);dummy.rotation.set(0,p.angle||0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();contact.setMatrixAt(contact.count++,dummy.matrix)}contact.instanceMatrix.needsUpdate=true;renderer.render(scene,camera)},project(v)""")
  return t
 edit('engine.js',engine)
