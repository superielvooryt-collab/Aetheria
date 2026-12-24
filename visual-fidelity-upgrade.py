from pathlib import Path

def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:120]
  return t.replace(a,b,1)
 def game(t):
  t=rep(t,"const v=parseInt(hex.slice(1),16);return 'rgb('+[v>>16,(v>>8)&255,v&255].map(n=>Math.round(clamp(n*k,0,255))).join(',')+')'","const h=hex[0]==='#'?parseInt(hex.slice(1),16):0,values=hex[0]==='#'?[h>>16,(h>>8)&255,h&255]:(hex.match(/[0-9.]+/g)||[95,120,93]).slice(0,3).map(Number);return 'rgb('+values.map(n=>Math.round(clamp(n*k,0,255))).join(',')+')'")
  # Screen-space clipping must happen before perspective projection; never discard a crossing polygon.
  t=rep(t,'function parseColor(v)', '''function nearClip(vertices,depth,near=.14){const out=[];for(let i=0;i<vertices.length;i++){const a=vertices[i],b=vertices[(i+1)%vertices.length],da=depth(a),db=depth(b),ia=da>=near,ib=db>=near;if(ia)out.push(a);if(ia!==ib){const u=(near-da)/(db-da);out.push(a.map((v,k)=>v+(b[k]-v)*u))}}return out}
function viewDepth(v){return ((v[0]-camera.x)*sf-(v[2]-camera.z)*cf)*cp-(v[1]-camera.y)*sp}
function parseColor(v)''')
  t=rep(t,'let vs=f.v.map(project);if(vs.some(p=>!p))continue;', 'let vertices=f.v;if(vertices.some(v=>viewDepth(v)<.14))vertices=nearClip(vertices,viewDepth);if(vertices.length<3)continue;let vs=vertices.map(project);if(vs.some(p=>!p))continue;')
  # Large faces can intersect the viewport even when their center is behind the camera.
  t=rep(t,'if(d<-3||d>far||Math.abs(dx*cf+dz*sf)>d*W/Math.max(1,focal)*.65+6)continue','if(d<-10||d>far+6||(d>8&&Math.abs(dx*cf+dz*sf)>d*W/Math.max(1,focal)*.70+8))continue')
  t=rep(t,'function cacheFace(f)', 'const visualNormals=new Map();function cachedTerrainNormal(x,z){const key=x+":"+z;if(!visualNormals.has(key))visualNormals.set(key,terrainNormal(x,z));return visualNormals.get(key)}function cacheFace(f)')
  t=rep(t,'f.base=groundColor(f.cx,f.cz);let ao=1;', '''f.base=groundColor(f.cx,f.cz);f.vertexNormals=f.v.map(p=>cachedTerrainNormal(p[0],p[2]));const slope=clamp((.88-f.normal[1])*2,0,.8);f.base=f.base.map((v,i)=>mix(v,[.43,.40,.34][i],slope));let ao=1;''')
  t=rep(t,'}return f}\nwindow.AetheriaRealms.build','}else if(f.mat===2){f.waterDepth=Math.max(.015,f.cy-height(f.cx,f.cz))}return f}\nwindow.AetheriaRealms.build')
  t=rep(t,'far=window.AetheriaPerformance.canvasDistance(quality)+10;', '''far=window.AetheriaPerformance.canvasDistance(quality)+10,torch=window.AetheriaRealms?.torchPosition(player),season=window.AetheriaRealmsData.seasonAt(Date.now()),tints=[[1.03,1.05,1.02],[1.08,1.0,.92],[1.24,.90,.70],[1.46,1.20,1.58]][season];let gradients=0;''')
  t=rep(t,'const season=window.AetheriaRealmsData.seasonAt(Date.now()),tints=[[1.03,1.08,1.05],[1.10,1.0,.90],[1.35,.86,.61],[1.65,1.22,1.80]][season];','')
  t=rep(t,'let shimmer=.5+.5*Math.sin(f.cx*.61+f.cz*.75+clock*.45);co=[39,123,155]','let d=clamp((f.waterDepth??2)/2.4,0,1);co=[mix(109,26,d),mix(151,82,d),mix(125,110,d)]')
  t=rep(t,'polys.push({vs,depth,co,mat:f.mat||0,path:f.path,light,cx:f.cx,cz:f.cz});','''if(torch){const d=Math.hypot((f.cx??f.v[0][0])-torch.x,(f.cy??f.v[0][1])-torch.y,(f.cz??f.v[0][2])-torch.z);light=Math.max(light,.46*Math.exp(-d*d/23)*(.95+.05*Math.sin(clock*8)));co=co.map(v=>v*(.34+.48*Math.exp(-d*d/30)))}
polys.push({vs,depth,co,mat:f.mat||0,path:f.path,light,cx:f.cx,cy:f.cy,cz:f.cz,waterDepth:f.waterDepth,normals:vertices===f.v?f.vertexNormals:null});''')
  t=rep(t,'let goldMix=gold*.29,nightMix=night*.50','let goldMix=torch?0:gold*.19,nightMix=torch?0:night*.49')
  t=rep(t,'fog=clamp((p.depth-26)/100,0,.43)','fog=torch?0:clamp((p.depth-19)/90,0,.57)')
  t=rep(t,"gg.addColorStop(0,'rgb('+co.map((v,i)=>Math.round(mix(v,[169,207,218][i],.44*(1-night)))).join(',')+')');gg.addColorStop(.68,col);gg.addColorStop(1,col);ctx.fillStyle=gg}else ctx.fillStyle=col;", """gg.addColorStop(0,'rgb('+co.map((v,i)=>Math.round(mix(v,[170,195,199][i],.64*(1-night)))).join(',')+')');gg.addColorStop(.64,col);gg.addColorStop(1,'rgb('+co.map((v,i)=>Math.round(v*[.76,.91,.94][i])).join(',')+')');ctx.fillStyle=gg}else if(p.mat===1&&p.normals&&p.depth<25&&quality>.7&&gradients<170){let ss=p.normals.map(n=>Math.max(0,n[0]*sunDirection[0]+n[1]*sunDirection[1]+n[2]*sunDirection[2])),lo=ss.indexOf(Math.min(...ss)),hi=ss.indexOf(Math.max(...ss)),a=p.vs[lo],b=p.vs[hi];if(ss[hi]-ss[lo]>.085&&Math.hypot(a[0]-b[0],a[1]-b[1])>3){let g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]),d=(ss[hi]-ss[lo])*.14,cc=k=>'rgb('+co.map(v=>Math.round(clamp(v*k,0,255))).join(',')+')';g.addColorStop(0,cc(1-d));g.addColorStop(1,cc(1+d));ctx.fillStyle=g;gradients++}else ctx.fillStyle=col}else ctx.fillStyle=col;""")
  # All water bodies have their own elevation; never project ripples onto the central lake.
  t=rep(t,'ctx.globalAlpha=.15+gold*.30;','ctx.globalAlpha=(.10+gold*.25)*(1-night*.65);')
  t=rep(t,'landscape.lake.y+.006,z]),e=project([x+.65+.35*Math.sin(clock*.7+k),landscape.lake.y+.006,z+.035])','(p.cy??landscape.lake.y)+.006,z]),e=project([x+.65+.35*Math.sin(clock*.7+k),(p.cy??landscape.lake.y)+.006,z+.035])')
  t=rep(t,'ctx.restore()}\nif(textureUse','''if((p.waterDepth??2)<.38){ctx.globalAlpha=.19*(1-night);ctx.strokeStyle='#d9e7d4';ctx.lineWidth=.85;ctx.beginPath();for(let i=0;i<p.vs.length;i++){const a=p.vs[i],b=p.vs[(i+1)%p.vs.length];if(Math.sin(p.cx*2+p.cz+i+clock*.5)>.15){ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}}ctx.stroke()}ctx.restore()}
if(textureUse''')
  t=rep(t,'if(p.tree){window.AetheriaForest.draw(ctx,p.tree,p.x,p.y,p.w,p.h,clock,windOn,atmosphere);continue}',"""if(p.tree){if(p.depth<22&&p.h>25&&quality>.7){const r=Math.max(2,p.w*.17);ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.26);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(24,30,19,.32)');g.addColorStop(1,'rgba(24,30,19,0)');ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()}window.AetheriaForest.draw(ctx,p.tree,p.x,p.y,p.w,p.h,clock,windOn,atmosphere,p.depth);continue}""")
  # Fade screen-space grain rather than stamping texture at equal strength at distance.
  t=rep(t,'(1-night*.55)*.29*clamp((26-p.depth)/12,0,1)','(1-night*.55)*.20*clamp((23-p.depth)/15,0,1)')
  return t
 edit('game.js',game)
 def forest(t):
  t=rep(t,"night:tinted(im,'#173750',.5)","night:tinted(im,'#173750',.5),haze:tinted(im,'#a4b6b5',.29)")
  t=rep(t,'clock,wind,atmos){','clock,wind,atmos,depth=0){')
  t=rep(t,"state=atmos.night>.45?'night':atmos.gold>.35?'gold':'day'","state=atmos.night>.45?'night':atmos.gold>.35?'gold':(depth>45?'haze':'day')")
  return t
 edit('forest.js',forest)
 def engine(t):
  t=rep(t,'cc.map(v=>Math.min(1,v*1.35))','cc.map(v=>Math.min(1,v*1.22))')
  t=rep(t,"shader.vertexShader='varying vec3 vSurfacePos;","shader.uniforms.uEarth={value:pt};shader.vertexShader='varying vec3 vSurfaceNormal;\\nvarying vec3 vSurfacePos;")
  t=rep(t,'vSurfacePos=(modelMatrix*vec4(position,1.0)).xyz;', 'vSurfacePos=(modelMatrix*vec4(position,1.0)).xyz; vSurfaceNormal=normalize(mat3(modelMatrix)*normal);')
  t=rep(t,"shader.fragmentShader='varying vec3 vSurfacePos;","shader.fragmentShader='uniform sampler2D uEarth;\\nvarying vec3 vSurfaceNormal;\\nvarying vec3 vSurfacePos;")
  t=rep(t,"shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>'",'''shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\\nfloat slope=1.0-abs(normalize(vSurfaceNormal).y);float stone=smoothstep(.15,.55,slope+terrainNoise(vSurfacePos.xz*.32)*.15);float dry=smoothstep(.38,.93,terrainNoise(vSurfacePos.xz*.24))*.30;vec3 earth=texture2D(uEarth,vSurfacePos.xz*.37).rgb;vec3 cliff=earth*vec3(.85,.80,.72);diffuseColor.rgb=mix(diffuseColor.rgb,earth,mix(dry,.84,stone));diffuseColor.rgb=mix(diffuseColor.rgb,cliff,stone*.24);');
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>' ''')
  t=rep(t,"'strata-v1':'terrain-v1'","'strata-v2':'terrain-v2'")
  t=rep(t,'vec3 depthColor=mix(vec3(.055,.29,.34),vec3(.018,.064,.11),uNight)','vec3 depthColor=mix(vec3(.035,.18,.23),vec3(.012,.036,.064),uNight)')
  t=rep(t,'float glint=pow(max(0.,dot(reflect(-normalize(uSun),normal),viewDir)),65.);','float glint=pow(max(0.,dot(reflect(-normalize(uSun),normal),viewDir)),42.);')
  return t
 edit('engine.js',engine)
 def horizon(t):
  t=rep(t,'const n=150,points=[]','const n=200,points=[]')
  t=rep(t,'ctx.fillStyle=rgb(col);ctx.fill();\n   const bins','''const mist=ctx.createLinearGradient?.(0,base-H*scale,0,base+H*.09);if(mist){mist.addColorStop(0,rgb(col));mist.addColorStop(1,rgb(mix(col,mix([187,204,205],[46,65,87],night),.26*(1-layer/6))))}ctx.fillStyle=mist||rgb(col);ctx.fill();
   const bins''')
  t=rep(t,'(snow?.03:.055)','(snow?.009:.019)')
  t=rep(t,'(snow?.03:.055)','(snow?.009:.019)')
  return t
 edit('realm-scenery.js',horizon)
