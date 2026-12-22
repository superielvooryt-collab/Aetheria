from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 (s/'pbr-detail.js').write_text(Path('pbr-detail.js').read_text())
 edit('index.html',lambda t:rep(t,'<script src="natural-visuals.js"></script>','<script src="natural-visuals.js"></script><script src="pbr-detail.js"></script>'))
 def engine(t):
  t=rep(t,'scene.fog=fog;','scene.fog=fog;const PBR=window.AetheriaPBR;scene.environment=PBR.environment(T);scene.environmentIntensity=.45;')
  a=t.index('const dv=[],dc=[];');b=t.index('const rv=[],rc=[],ru=[];',a)
  t=t[:a]+'const stat=PBR.architecture(T,G.decor);scene.add(stat);\n'+t[b:]
  # Preserve photographic terrain; make lighting and saturation less cartoonish.
  t=rep(t,'new T.Color().setRGB(.48+.15*Math.sin(x*.31)*Math.cos(z*.27),.76+.15*Math.sin(z*.39),.43+.13*Math.cos(x*.18+z*.13))','new T.Color().setRGB(.70+.06*Math.sin(x*.31)*Math.cos(z*.27),.81+.08*Math.sin(z*.39),.65+.08*Math.cos(x*.18+z*.13))')
  t=rep(t,'color:0xd9edaf','color:0xe6eacb')
  t=rep(t,'float waves(vec2 p){return sin(p.x*3.1+p.y*2.7+uTime*1.6)+.52*sin(p.x*8.6-p.y*4.8-uTime*2.6)+.16*sin(p.x*19.+p.y*12.+uTime*2.);}', 'float waves(vec2 p){return .67*sin(p.x*2.1+p.y*1.7+uTime*1.6)+.30*sin(p.x*4.8-p.y*3.8-uTime*2.6)+.17*sin(p.x*11.+p.y*7.+uTime*2.)+.07*sin(p.x*29.-p.y*21.+uTime*3.1);}')
  t=rep(t,'float f=pow(1.-clamp(dot(normal,viewDir),0.,1.),3.);','float f=.02+.98*pow(1.-clamp(dot(normal,viewDir),0.,1.),5.);')
  t=rep(t,'vec3 color=mix(depthColor,reflectColor,.27+.72*f);','vec3 color=mix(depthColor*.70,reflectColor,.09+.90*f);')
  t=rep(t,'renderer.toneMappingExposure=lighting.exposure;','renderer.toneMappingExposure=lighting.exposure;scene.environmentIntensity=inside?.045:(.34+.16*lighting.warm)*(1-.86*night);')
  # Shared materials, modern PBR maps. Avatar function also used by remote and NPCs.
  t=rep(t,'leather.roughness=.82;metal.metalness=.68;metal.roughness=.38;eye.roughness=.22;white.roughness=.48;', '''for(let m of [coat,pants,scarf,bag,trim])window.AetheriaPBR.detail(T,m,'cloth',.58);
 for(let m of [leather,leatherLight])window.AetheriaPBR.detail(T,m,'leather',.76);window.AetheriaPBR.detail(T,skin,'skin',.29);for(let m of [hair,hairLight])window.AetheriaPBR.detail(T,m,'hair',.7);window.AetheriaPBR.detail(T,metal,'metal',.12);metal.metalness=.76;eye.roughness=.20;white.roughness=.48;const nail=material(palette.skin);nail.color.lerp(new T.Color(0xe4c3b0),.40);nail.roughness=.39;''')
  t=rep(t,'mesh(head,sphere,hair,0,.142,-.041,.187,.153,.173);','mesh(head,sphere,hair,0,.154,-.053,.177,.112,.166);')
  t=rep(t,'mesh(head,sphere,skin,side*.164,.035,-.003,.027,.049,.03);','{let ear=mesh(head,sphere,skin,side*.163,.035,-.003,.024,.044,.026);ear.rotation.z=-side*.13;let inner=mesh(head,sphere,lip,side*.170,.038,.017,.010,.030,.009);inner.rotation.z=-side*.12;}')
  t=rep(t,'mesh(head,sphere,skin,0,.032,.174,.031,.021,.022);','mesh(head,sphere,skin,0,.032,.174,.026,.015,.020);for(let side of [-1,1]){mesh(head,sphere,skin,side*.023,.028,.163,.013,.012,.014);mesh(head,sphere,lip,side*.013,.023,.174,.006,.003,.004);}')
  t=rep(t,'mesh(eyeGroup,sphere,eye,0,0,.008,.010,.010,.005);','mesh(eyeGroup,sphere,eye,0,0,.008,.0085,.0085,.004);mesh(eyeGroup,sphere,hair,0,0,.012,.0035,.004,.002);')
  t=rep(t,'let thumb=mesh(fore,sphere,skin,-i*.034,-.22,.017,.017,.036,.015);thumb.rotation.z=i*.36;arms.push({arm,fore})','window.AetheriaPBR.fingers(T,fore,skin,nail,i);arms.push({arm,fore})')
  t=rep(t,'let coatTails=[];', '''const equipment=window.AetheriaPBR.toolset(T);equipment.group.position.set(0,-.268,.038);equipment.group.rotation.x=1.30;arms[1].fore.add(equipment.group);let coatTails=[];''')
  t=rep(t,'blinkState:false,legs,arms,','blinkState:false,equipment,legs,arms,')
  t=rep(t,'head.scale.set(.67,.75,.70)','head.scale.set(.65,.72,.69)')
  t=rep(t,'let coatTails=[];',"""for(let side of [-1,1]){for(let j=0;j<7;j++){let seam=mesh(body,box,leatherLight,side*.16,1.04+j*.037,.126,.008,.016,.009);seam.rotation.z=side*.19;}for(let j=0;j<4;j++){let lace=mesh(legs[side===1?1:0].shin,sphere,leatherLight,0,-.30-j*.018,.137,.052,.006,.008);lace.rotation.z=(j%2?1:-1)*.19;}}let coatTails=[];""")

  # Hair strands: compressed sculpted locks rather than inflated orbs.
  t=rep(t,'k*.058,.187,.095,.052,.095,.058','k*.053,.180,.092,.044,.066,.042')
  t=rep(t,'k*.060+.018,.136,.135,.029,.056,.025','k*.055+.018,.142,.125,.018,.052,.020')
  t=rep(t,'let self=avatar(),others=new Map();','''let self=avatar(),others=new Map();const viewmodel=PBR.toolset(T),firstRig=new T.Group();camera.add(firstRig);scene.add(camera);firstRig.add(viewmodel.group);viewmodel.group.position.set(.27,-.42,-.80);let firstSkin=PBR.detail(T,new T.MeshStandardMaterial({color:0xc2a38d}),'skin',.28),firstCoat=PBR.detail(T,new T.MeshStandardMaterial({color:0x46525b}),'cloth',.55),firstNail=new T.MeshStandardMaterial({color:0xd7b4a1,roughness:.5});let firstHand=new T.Group();firstRig.add(firstHand);firstHand.position.set(.27,-.16,-.75);PBR.add(T,firstHand,detailed.hand,firstSkin,0,-.237,0,.043,.112,.029);PBR.fingers(T,firstHand,firstSkin,firstNail,1);PBR.add(T,firstHand,sleeveGeometry,firstCoat,.075,-.12,.07,.07,.28,.07).rotation.x=.45;firstRig.visible=false;''')
  t=rep(t,'self.group.visible=!s.firstPerson;', '''self.group.visible=!s.firstPerson;let held=PBR.equipped(player,true);self.equipment.update(held,clock);firstRig.visible=!!s.firstPerson&&!!held;viewmodel.update(held,clock);firstRig.position.y=Math.sin(clock*4)*.009+Math.abs(Math.sin(clock*8))*.015*self.amp;firstSkin.color.copy(self.faceMat.color);if(held){let a=self.arms[1];a.arm.rotation.x=-.30;a.fore.rotation.x=-1.0;a.arm.rotation.z=.10;a.fore.rotation.z=0;}''')
  t=rep(t,'animate(others.get(id),p,p.moving,dt)','''animate(others.get(id),p,p.moving,dt);let other=others.get(id),item=PBR.equipped(p,false);other.equipment.update(item,clock);if(item){other.arms[1].arm.rotation.x=-.30;other.arms[1].fore.rotation.x=-1.0;}''')
  t=rep(t,'if(torch)torchLight.position.set(torch.x,torch.y+.5,torch.z);','if(torch){if(firstRig.visible)viewmodel.flames[0].getWorldPosition(torchLight.position);else self.equipment.flames[0].getWorldPosition(torchLight.position);}')
  return t
 edit('engine.js',engine)
 edit('game.js',lambda t:rep(t,"if(a.kind==='fish'){if(fishTimer)return;","if(a.kind==='fish'){if(fishTimer)return;window.AetheriaPBR.fish(player,3200);"))
 edit('realms-world.js',lambda t:rep(t,"if(r?.id==='deep'){const t=torchPosition(pos);","if(r?.id==='deep'&&!window.aetheriaThree){const t=torchPosition(pos);"))
 edit('living-world.js',lambda t:rep(t,'black.roughness=.24;', '''if(window.AetheriaPBR){window.AetheriaPBR.detail(T,fur,bird?'hair':'fur',.74);window.AetheriaPBR.detail(T,cream,bird?'hair':'fur',.55);window.AetheriaPBR.detail(T,dark,'leather',.32)}black.roughness=.24;'''))
 def mythic(t):
  a=t.index('const skin=material(palette[0]');b=t.index('\n',a)
  t=rep(t,"g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex","g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap((x,i)=>i%3===0?[x*.5+.5,v[i+2]*.5+.5]:[]),2));g.setIndex")
  t=rep(t,'let vertices=[],indices=[],N=6','let vertices=[],uvs=[],indices=[],N=6')
  t=rep(t,'vertices.push(x,y,z);if(i<N','vertices.push(x,y,z);uvs.push(u,v);if(i<N')
  t=rep(t,"geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex","geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex")
  return t[:b]+'''\n if(window.AetheriaPBR){window.AetheriaPBR.detail(T,skin,style==='dragon'?'scale':'fur',.74);window.AetheriaPBR.detail(T,scales,'scale',.79);window.AetheriaPBR.detail(T,gold,'metal',.18);window.AetheriaPBR.detail(T,belly,'leather',.40);window.AetheriaPBR.detail(T,fabric,'leather',.26)}'''+t[b:]
 edit('mythic.js',mythic)
 def chronicle(t):
  a=t.index('const material=c=>');b=t.index('\n',a)
  return t[:b]+'\n if(window.AetheriaPBR){for(let [m,k] of [[wood,"wood"],[stone,"stone"],[bronze,"metal"],[soil,"stone"],[leaf,"fur"]])window.AetheriaPBR.detail(T,m,k,.6);bronze.metalness=.65}'+t[b:]
 edit('chronicle-world.js',chronicle)

 def frontier(t):
  a=t.index('const lake=G.landscape.lake,fish=[];');b=t.index('const falls=',a)
  return t[:a]+"""const lake=G.landscape.lake,fish=[],fishGeo=new T.SphereGeometry(1,24,16),finGeo=new T.SphereGeometry(1,14,9),eyeGeo=new T.SphereGeometry(1,12,8),pupil=new T.MeshStandardMaterial({color:0x182122,roughness:.18}),fishMats=[0xadc9a6,0xcba363,0x719cb8].map(color=>{let m=new T.MeshStandardMaterial({color,metalness:.27,roughness:.50});return window.AetheriaPBR?.detail(T,m,'scale',.55)||m}),belly=new T.MeshStandardMaterial({color:0xd9d8bd,roughness:.55});for(let i=0;i<30;i++){const g=new T.Group(),mat=fishMats[i%3];const f=(parent,geo,m,x,y,z,sx,sy,sz)=>{let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o};f(g,fishGeo,mat,0,0,0,.094,.126,.31);f(g,fishGeo,belly,0,-.047,.028,.080,.072,.247);for(let side of [-1,1]){f(g,eyeGeo,pupil,side*.075,.027,.207,.019,.018,.018);let fin=f(g,finGeo,mat,side*.083,-.022,-.018,.063,.012,.10);fin.rotation.y=side*.47}let dorsal=f(g,finGeo,mat,0,.116,-.072,.014,.067,.12);dorsal.rotation.x=.25;const tail=new T.Group();tail.position.z=-.29;g.add(tail);for(let side of [-1,1]){let l=f(tail,finGeo,mat,0,side*.073,-.075,.012,.085,.12);l.rotation.x=side*.52}scene.add(g);fish.push({g,tail})}
"""+t[b:]
 edit('frontier-world.js',frontier)
 # For movable furniture, preserve pool and only refresh maps when surface category changes.
 edit('realms-world.js',lambda t:rep(t,'m.material.roughness=.72','if(window.AetheriaPBR){let k=window.AetheriaPBR.category(m.material.color);if(m.userData.surface!==k){m.userData.surface=k;window.AetheriaPBR.detail(T,m.material,k,.58)}}else m.material.roughness=.72'))
