'use strict';
// Deterministic wildlife, original creature choreography and shared avatar actions.
window.AetheriaLiving=(()=>{
 const TAU=Math.PI*2,C=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=C(t);return t*t*(3-2*t)};
 const emotes={wave:4,dance:9,cheer:4,sit:12};
 const creatures={dragon:'dragon',chaos:'dragon',solar:'phoenix',supernova:'phoenix',galaxy:'manta',void:'manta',portal:'manta'};
 const species=['deer','rabbit','bird'];
 const habitats=[[-15,9],[-27,18],[17,-15],[27,14],[-38,-19],[-52,22],[37,25],[62,38],[35,-39],[-65,32]];
 function wildlife(i,t,G){const speciesType=species[i%3],p=habitats[i%habitats.length],bird=speciesType==='bird',rabbit=speciesType==='rabbit',r=bird?6:2+(i%4)*.5,cycle=t*.26+i*1.71,grazing=bird?0:Math.pow(Math.max(0,Math.cos(cycle)),3),stride=bird?1:1-.88*grazing,time=bird?t:t-.88*Math.sin(cycle)/.26,rate=bird?.16:rabbit?.13:.085,a=time*rate+i*2.399,x=p[0]+Math.cos(a)*r,z=p[1]+Math.sin(a)*r,h=G.walkHeight(x,z);if(!Number.isFinite(h)||h<.6||G.landscape.onDock(x,z)||G.activities.some(a=>Math.hypot(a.x-x,a.z-z)<3.2)||(G.homes||[]).some(a=>Math.abs(a.x-x)<a.w/2+.5&&Math.abs(a.z-z)<a.d/2+.5)||(G.canopy||[]).some(a=>Math.hypot(a.x-x,a.z-z)<a.s*.14+.25))return null;return {type:speciesType,x,y:h+(bird?7+Math.sin(a*2)*2:0),z,yaw:-a,phase:time*(rabbit?7:bird?4:4.7)+i,scale:rabbit?.7:1,grazing,stride};}
 function arrival(kind,age){const style=creatures[kind];if(!style)return null;let intro=ease(age/9),a=(age-9)*.13,rad=42,angle=a+Math.PI*.65;let x=Math.cos(angle)*rad+(1-intro)*(-110),z=-20+Math.sin(angle)*rad+(1-intro)*45,y=62+Math.sin(a*1.1)*9+(1-intro)*42;return {style,x,y,z,yaw:-angle,scale:.75+intro*.9,phase:age,flare:Math.sin(Math.PI*C(age/11))}}
 function action(p){let e=Object.hasOwn(emotes,p.emote)?p.emote:'',a=C(Number(p.emoteAge)||0,0,20);return {crouch:!!p.crouch,emote:a<(emotes[e]||0)?e:'',emoteAge:a}}
 function pose(p){const a=action(p),t=a.emoteAge,env=a.emote?Math.min(ease(t/.3),ease((emotes[a.emote]-t)/.45)):0;return {...a,env,wave:Math.sin(t*7),dance:Math.sin(t*5),beat:Math.sin(t*3)}}
 // Actual WebGL geometry. Rigs are built once; update only transforms near the camera.
 function create(T,G,scene){
  const sphere=new T.SphereGeometry(1,14,10),cone=new T.ConeGeometry(1,1,9),capsule=new T.CapsuleGeometry(.5,1,5,9),group=()=>new T.Group();
  const mat=(c,e=0)=>new T.MeshStandardMaterial({color:c,roughness:.72,metalness:.1,emissive:c,emissiveIntensity:e});
  const m=(g,geo,ma,x,y,z,sx,sy,sz)=>{let o=new T.Mesh(geo,ma);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};
  const link=(g,ma,a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A),o=m(g,capsule,ma,0,0,0,r*2,dir.length()*.5,r*2);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o};
  const bone=new T.CylinderGeometry(.68,1,1,10,1),hoofGeo=new T.CylinderGeometry(.88,1,.95,9),featherGeo=new T.SphereGeometry(1,10,6);
  const animalTextures=window.AetheriaNatural?.textures(T);
  const segment=(parent,material,a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A),o=m(parent,bone,material,0,0,0,r,dir.length(),r);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o};
  function animal(type,index){
   const g=group(),rabbit=type==='rabbit',bird=type==='bird',fur=mat(bird?([0x6f8290,0xa0aaa8,0x596f7d][Math.floor(index/3)%3]):rabbit?([0xb4a38c,0x927c67,0xd1c4af][Math.floor(index/3)%3]):([0x986947,0x7d5539,0xa87b51][Math.floor(index/3)%3])),cream=mat(rabbit?0xd4c4a8:0xe0c2a0),dark=mat(0x28251f),insideEar=mat(0xb28b7a),black=mat(0x121717);let legs=[],head=group(),wings=[],ears=[],tail=null,neck=null;
   fur.roughness=.92;fur.metalness=0;cream.roughness=.9;cream.metalness=0;if(animalTextures){window.AetheriaNatural.materialDetail(T,fur,animalTextures.fur,.92,.75);window.AetheriaNatural.materialDetail(T,cream,animalTextures.fur,.9,.42)}black.roughness=.24;
   if(bird){
    m(g,sphere,fur,0,0,0,.15,.13,.33);m(g,sphere,cream,0,-.055,.025,.13,.1,.25);head.position.set(0,.045,.27);g.add(head);m(head,sphere,fur,0,0,0,.092,.10,.12);for(let s of [-1,1])m(head,sphere,black,s*.075,.024,.047,.016,.018,.015);let b=m(head,cone,dark,0,-.015,.15,.043,.15,.043);b.rotation.x=Math.PI/2;
    tail=group();tail.position.z=-.23;g.add(tail);for(let i=-1;i<=1;i++){let f=m(tail,featherGeo,dark,i*.047,0,-.115,.046,.017,.19);f.rotation.y=i*-.17}
    for(let s of [-1,1]){let w=group();w.position.x=s*.12;g.add(w);let outer=group();outer.position.set(s*.33,0,-.04);w.add(outer);let o=m(w,sphere,fur,s*.16,0,-.045,.24,.048,.155);o.rotation.y=s*.15;for(let j=0;j<5;j++){let v=m(outer,featherGeo,j%2?fur:dark,s*(.07+j*.066),-.01,-.065-j*.022,.069,.015,.25-j*.018);v.rotation.y=s*(.25+j*.09)}wings.push({w,outer,s})}
   }else{
    const y=rabbit?.25:1.04,len=rabbit?.16:.86,wide=rabbit?.16:.23,half=rabbit?.29:.56;
    m(g,sphere,fur,0,y,0,wide,rabbit?.20:.27,half);m(g,sphere,cream,0,y-.105,.035,wide*.85,rabbit?.10:.135,half*.89);
    m(g,sphere,fur,0,y-.015,half*.57,wide*1.03,rabbit?.18:.245,half*.42);m(g,sphere,fur,0,y-.015,-half*.59,wide*1.07,rabbit?.21:.255,half*.44);
    neck=group();neck.position.set(0,y-.015,half*.68);g.add(neck);if(!rabbit){segment(neck,fur,[0,0,0],[0,.35,.17],.134);segment(neck,cream,[0,.04,.074],[0,.34,.19],.06);head.position.set(0,.38,.17)}else head.position.set(0,.13,.12);neck.add(head);
    m(head,sphere,fur,0,.045,-.02,rabbit?.13:.145,rabbit?.14:.18,rabbit?.15:.19);
    const muzzle=m(head,sphere,cream,0,-.037,rabbit?.123:.155,rabbit?.093:.105,rabbit?.063:.09,rabbit?.093:.185);muzzle.rotation.x=-.15;
    m(head,sphere,dark,0,-.022,rabbit?.207:.308,rabbit?.033:.071,rabbit?.023:.042,rabbit?.021:.045);
    for(let s of [-1,1]){let eye=m(head,sphere,black,s*(rabbit?.112:.126),.073,.060,.024,.024,.026);eye.rotation.y=s*.4;let ear=group();ear.position.set(s*(rabbit?.075:.11),.16,-.065);head.add(ear);ear.rotation.z=-s*(rabbit?.17:.70);m(ear,sphere,fur,0,rabbit?.15:.12,0,rabbit?.047:.065,rabbit?.18:.15,.035);m(ear,sphere,insideEar,0,rabbit?.15:.12,.026,rabbit?.026:.038,rabbit?.14:.10,.010);ears.push({ear,s});if(!rabbit&&index%2===0){const antler=cream;let a=[s*.062,.17,-.08],b=[s*.15,.38,-.16],c=[s*.24,.56,-.19];segment(head,antler,a,b,.027);segment(head,antler,b,c,.018);segment(head,antler,b,[s*.25,.44,.03],.014);segment(head,antler,c,[s*.27,.64,-.10],.010)}}
    tail=group();tail.position.set(0,y+.045,-half*.84);g.add(tail);m(tail,sphere,cream,0,0,-(rabbit?.07:.12),rabbit?.075:.10,rabbit?.077:.07,rabbit?.10:.16);
    for(let j=0;j<4;j++){let s=j%2?1:-1,front=j<2,l=group(),hip=y-(rabbit?.09:.12);l.position.set(s*wide*.65,hip,(front?1:-1)*half*.58);g.add(l);const upper=len*.54,lower=hip-upper-(rabbit?.017:.060),bend=front?0:-.07;
     const thick=rabbit?(front?.038:.065):(front?.065:.092);segment(l,fur,[0,0,0],[0,-upper,bend],thick);if(!front)m(l,sphere,fur,0,-upper*.22,0,thick*1.18,upper*.51,thick*1.3);
     let foot=group();foot.position.set(0,-upper,bend);l.add(foot);segment(foot,rabbit?fur:dark,[0,0,0],[0,-lower,-bend],rabbit?.033:.038);let shoe=m(foot,rabbit?sphere:hoofGeo,rabbit?fur:dark,0,-lower,-bend+.025,rabbit?.041:.047,rabbit?.021:.085,rabbit?.086:.060);legs.push({l,foot,front,upper,lower,bend})}
   }
   g.userData={type,legs,head,wings,ears,neck,tail,meshes:[],shadow:false};g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;g.userData.meshes.push(o)}});scene.add(g);return g
  }
  const animals=Array.from({length:36},(_,i)=>animal(species[i%3],i));
  function dragon(style){
   const g=group(),root=group();g.add(root);
   let primary=style==='phoenix'?0xc96b26:style==='manta'?0x5c71ae:0x284e54,accent=style==='phoenix'?0xffd26b:style==='manta'?0x99dbff:0x79dac5;
   const bodyMat=mat(primary,.17),ridge=mat(accent,.48),dark=mat(0x18272c,.08),eye=mat(0xeaffd1,2.4),membrane=new T.MeshStandardMaterial({color:accent,roughness:.55,metalness:.14,emissive:primary,emissiveIntensity:.23,side:T.DoubleSide});
   m(root,sphere,bodyMat,0,0,0,2.15,1.7,4.0);m(root,sphere,ridge,0,-.65,.25,1.6,1.1,3.55);
   const neck=group();neck.position.set(0,.35,2.35);root.add(neck);link(neck,bodyMat,[0,0,0],[0,1.6,2.0],1.15);let head=group();head.position.set(0,1.6,2.4);neck.add(head);m(head,sphere,bodyMat,0,0,0,1.25,1.05,1.6);m(head,sphere,dark,0,-.35,1.15,.84,.42,1.35);m(head,sphere,bodyMat,0,-.06,1.03,.82,.5,1.38);
   for(let s of [-1,1]){m(head,sphere,eye,s*.93,.37,.74,.22,.19,.3);if(style==='manta')continue;if(style==='phoenix'){let crest=m(head,cone,ridge,s*.45,1.1,-.35,.20,1.5,.20);crest.rotation.x=-.6;continue}const horn=m(head,cone,ridge,s*.91,1,-.38,.29,1.95,.28);horn.rotation.z=-s*.42;horn.rotation.x=-.48;for(let j=0;j<5;j++){let p=m(head,cone,ridge,s*(.74+j*.06),.5-j*.14,-.7-j*.12,.16,.68,.16);p.rotation.z=-s*1.15;}}
   if(style==='phoenix'){const beak=m(head,cone,ridge,0,-.04,2.2,.46,1.4,.40);beak.rotation.x=Math.PI/2}
   const tail=[];let parent=root;for(let i=0;i<9;i++){let segment=group(),r=1.5*(1-i/11);segment.position.z=i? -1.65:-3.2;parent.add(segment);m(segment,sphere,bodyMat,0,0,-.7,r,r*.75,1.55);m(segment,cone,ridge,0,r*.72,-.7,.32*r,1.15*r,.32*r);tail.push(segment);parent=segment}
   const wings=[];for(let s of [-1,1]){const wing=group();wing.position.set(s*1.55,.55,.3);root.add(wing);let outer=group();outer.position.set(s*6.8,0,-.1);wing.add(outer);
    const shape=(g,points)=>{const geom=new T.BufferGeometry();let v=[];for(let j=1;j<points.length-1;j++)v.push(...points[0],...points[j],...points[j+1]);geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.computeVertexNormals();let x=new T.Mesh(geom,membrane);g.add(x)};
    shape(wing,[[0,0,1.6],[s*6.8,.12,1.2],[s*6.8,0,-5.7],[s*3.1,-.03,-4.2],[0,0,-2.7]]);
    shape(outer,[[0,.12,1.3],[s*10.4,.15,-1.7],[s*6.2,-.12,-4.5],[s*2.8,-.25,-3.3],[0,0,-5.6]]);
    for(let pts of [[[0,0,1.6],[s*6.8,.12,1.2]],[[0,0,1.6],[s*6.8,0,-5.7]],[[0,.12,1.3],[s*10.4,.15,-1.7]],[[0,.12,1.3],[s*6.2,-.12,-4.5]],[[0,.12,1.3],[s*2.8,-.25,-3.3]]])link(pts[0][0]===0&&pts[0][2]===1.3?outer:wing,ridge,pts[0],pts[1],.13);
    if(style==='phoenix'){for(let j=0;j<9;j++){let f=m(outer,sphere,j%2?ridge:bodyMat,s*(.5+j*.95),-.05,-2.1-j*.2,.36,.15,2.5-j*.10);f.rotation.y=s*(.25+j*.055)}}
    wings.push({wing,outer,s});
    if(style==='dragon')for(let j=0;j<2;j++){let leg=group();leg.position.set(s*1.36,-.9,j? -2.35:1.55);root.add(leg);link(leg,bodyMat,[0,0,0],[s*.7,-1.35,-.3],.38);link(leg,dark,[s*.7,-1.35,-.3],[s*.9,-2.05,.5],.26);for(let k=0;k<3;k++){let claw=m(leg,cone,ridge,s*.8+(k-1)*.19,-2.02,.78,.12,.65,.1);claw.rotation.x=Math.PI/2}}
   }
   for(let j=0;j<11;j++){let z=-2.4+j*.44;m(root,cone,ridge,0,1.46-Math.abs(z)*.13,z,.25,.83,.25)}
   if(style==='phoenix'){for(let i=0;i<9;i++){let s=(i-4)*.35,p=m(root,sphere,ridge,s,-.15,-3.1,.20,.12,4+Math.abs(s)*.5);p.rotation.y=s*.24}}
   if(style==='manta'){root.scale.set(1.45,.65,1.1);head.scale.set(.7,.7,.7)}
   g.visible=false;g.userData={root,neck,head,tail,wings};scene.add(g);return g
  }
  const legendary={dragon:dragon('dragon'),phoenix:dragon('phoenix'),manta:dragon('manta')};
  // Every sanctuary has a distinct rotating, physically rendered crown.
  const shrines=G.expansion.sites.map((s,i)=>{const g=group();g.position.set(s.x,G.height(s.x,s.z)+(s.kind==='sunspire'?10:s.kind==='temple'||s.kind==='observatory'?8.1:4.7),s.z);scene.add(g);let gold=mat(0xb99b60,.16),gem=mat(new T.Color(s.color),.65),loops=[];
   const core=m(g,new T.OctahedronGeometry(1),gem,0,0,0,.8,1.3,.8);for(let j=0;j<3;j++){const r=new T.Mesh(new T.TorusGeometry(1.65+j*.37,.075,8,50),j===1?gem:gold);r.rotation.set(j*.58+.4,j*.7,0);g.add(r);loops.push(r)}
   for(let k=0;k<6;k++){let a=k*TAU/6;const p=m(g,cone,gold,Math.cos(a)*2.65,0,Math.sin(a)*2.65,.16,.64,.16);p.rotation.z=-Math.sin(a)*.5}
   const beamMat=new T.MeshBasicMaterial({color:s.color,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});const ray=new T.Mesh(new T.CylinderGeometry(.24,1.15,1,24,1,true),beamMat);ray.visible=false;g.add(ray);return {g,core,loops,s,i,ray,beamMat};
  });
  return {update(state){let t=Date.now()/1000%86400,player=state.player;
   animals.forEach((g,i)=>{const p=wildlife(i,t,G);g.visible=!!p&&Math.hypot(p.x-player.x,p.z-player.z)<(state.quality<.85?26:49);if(!g.visible)return;g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;let u=g.userData,shadow=p.type!=='bird'&&state.quality>=.85&&Math.hypot(p.x-player.x,p.z-player.z)<22;if(u.shadow!==shadow){u.shadow=shadow;for(const m of u.meshes)m.castShadow=shadow}let hop=p.type==='rabbit'?Math.max(0,Math.sin(p.phase))*p.stride:0;g.position.y+=hop*.10;u.head.rotation.x=u.neck?Math.sin(p.phase*.3)*.035-.06*p.grazing:Math.sin(p.phase*.3)*.045;u.head.rotation.y=Math.sin(t*.8+i)*.15*(1-p.grazing);if(u.neck)u.neck.rotation.x=p.grazing*(p.type==='deer'?1.0:.26);u.ears.forEach(({ear,s},j)=>{ear.rotation.x=Math.sin(t*1.2+i+j)*.11;ear.rotation.z=-s*(p.type==='rabbit'?.17:.70)+Math.sin(t*1.8+i+j)*.06});if(u.tail)u.tail.rotation.y=Math.sin(t*2+i)*.19;
   u.legs.forEach(({l,foot,front},j)=>{let phase=p.phase+(p.type==='rabbit'?(front?0:Math.PI*.78):(j%2?Math.PI:0)+(front?0:Math.PI)),step=Math.sin(phase)*p.stride; l.rotation.x=step*(p.type==='rabbit'?.46:.28);foot.rotation.x=Math.max(0,-step)*(front?.46:.68)*p.stride});
   u.wings.forEach(({w,outer,s})=>{let flap=Math.sin(p.phase*2.2),glide=.55+.45*Math.sin(t*.38+i);w.rotation.z=s*flap*.72*glide;outer.rotation.z=s*(flap*.42*glide-.08);outer.rotation.y=s*.11*Math.sin(p.phase*2.2+.65)})});
   shrines.forEach(({g,core,loops,s,i,ray,beamMat})=>{g.visible=Math.hypot(s.x-player.x,s.z-player.z)<65;if(g.visible){const age=G.expansion.pulseAge?.(s.id,state.clock)??-1,pulse=age>=0&&age<14?Math.sin(Math.PI*age/14):0;core.rotation.y=t*.37+Math.max(0,age)*pulse;core.position.y=Math.sin(t*.8+i)*.22+pulse*3;core.scale.set(.8+pulse*.5,1.3+pulse*.7,.8+pulse*.5);loops.forEach((r,j)=>{r.scale.setScalar(1+pulse*(.5+j*.21));r.rotation.y=t*(.16+j*.07)*(j%2?-1:1)+age*pulse*.35;r.rotation.x=.45+j*.6+Math.sin(t*.25+i)*.24+pulse*.6});ray.visible=pulse>.01;ray.scale.y=8+pulse*35;ray.position.y=ray.scale.y*.5;beamMat.opacity=pulse*.18}});
   const p=arrival(state.atmosphere.eventKind,state.atmosphere.eventAge||0);Object.entries(legendary).forEach(([name,g])=>{g.visible=p?.style===name;if(!g.visible)return;g.position.set(p.x,p.y,p.z);g.rotation.set(Math.sin(p.phase*.6)*.08,p.yaw,Math.sin(p.phase*.35)*.12);g.scale.setScalar(p.scale);const {neck,head,tail,wings}=g.userData;neck.rotation.x=Math.sin(p.phase*.72)*.11;head.rotation.y=Math.sin(p.phase*.55)*.17;tail.forEach((part,i)=>{part.rotation.y=Math.sin(p.phase*1.5-i*.43)*.19;part.rotation.x=Math.sin(p.phase*.9-i*.33)*.08});wings.forEach(({wing,outer,s})=>{wing.rotation.z=s*(.10+Math.sin(p.phase*2.4)*.58);outer.rotation.z=s*Math.sin(p.phase*2.4-.7)*.32})});window.AetheriaCreatureActive=!!p;
  }};
 }
 // Compatibility renderer: filled, shaded silhouettes, not line-only creatures.
 function draw(ctx,project,G,t,atmosphere,player,quality){
  const p=arrival(atmosphere.eventKind,atmosphere.eventAge||0);if(p&&!window.aetheriaThree){const q=project([p.x,p.y,p.z]);if(q&&q[2]>.5){let r=C(440*p.scale/q[2],.01,2.5)*12,flap=Math.sin(p.phase*2.4)*.6;ctx.save();ctx.translate(q[0],q[1]);ctx.scale(r,r);let g=ctx.createLinearGradient(0,-1.5,0,1.5);g.addColorStop(0,p.style==='phoenix'?'#ffcd88':'#9bcad6');g.addColorStop(1,p.style==='phoenix'?'#aa4925':'#234654');ctx.fillStyle=g;for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(s*.1,0);ctx.quadraticCurveTo(s*2.3,-1.9-flap,s*3.7,-.9-flap);ctx.lineTo(s*2.5,.4);ctx.lineTo(s*1.7,.1);ctx.lineTo(s*1.2,.9);ctx.closePath();ctx.fill()}ctx.beginPath();ctx.ellipse(0,0,.36,1.15,0,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(-.3,.6);ctx.quadraticCurveTo(.8,2,.1,3);ctx.quadraticCurveTo(.37,1.6,.3,.6);ctx.fill();ctx.fillStyle='#d9f9e9';ctx.beginPath();ctx.arc(0,-1.02,.25,0,TAU);ctx.fill();ctx.restore()}}
  for(let i=0;i<(quality<.85?16:36);i++){
   const p=wildlife(i,t,G);if(!p||Math.hypot(p.x-player.x,p.z-player.z)>32)continue;const q=project([p.x,p.y,p.z]);if(!q||q[2]<.8)continue;
   const rabbit=p.type==='rabbit',bird=p.type==='bird',r=C(85/q[2],.7,25)*(rabbit?.75:1),heading=project([p.x+Math.sin(p.yaw),p.y,p.z+Math.cos(p.yaw)]),dir=heading&&heading[0]<q[0]?-1:1;
   ctx.save();ctx.translate(q[0],q[1]);ctx.scale(r*dir,r);const ell=(x,y,w,h,ang,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,ang,0,TAU);ctx.fill()};
   if(bird){let flap=Math.sin(p.phase*2.2)*.75;ell(-.22,.025,.32,.045,-.06,'#455969');ell(0,0,.33,.13,0,'#8296a3');ell(.25,-.05,.10,.10,0,'#9babb0');ell(.29,-.08,.021,.022,0,'#172323');ctx.fillStyle='#594c3d';ctx.beginPath();ctx.moveTo(.32,-.05);ctx.lineTo(.49,-.02);ctx.lineTo(.32,.02);ctx.fill();for(let side of [-1,1]){ctx.save();ctx.rotate(side*flap);let grad=ctx.createLinearGradient(-.2,-.25,-.2,.12);grad.addColorStop(0,'#c7d4d7');grad.addColorStop(1,'#415764');ell(-.20,side*.12,.56,.11,side*.18,grad);for(let n=0;n<4;n++)ell(-.35-n*.08,side*.13,.17,.028,side*.28,'#718697');ctx.restore()}}
   else{const base=rabbit?-.27:-.92,hop=rabbit?Math.max(0,Math.sin(p.phase))*p.stride*.1:0;ctx.translate(0,-hop);const fur=ctx.createLinearGradient(0,base-.35,0,base+.30);fur.addColorStop(0,rabbit?'#e1d3b8':'#c6a27d');fur.addColorStop(.52,rabbit?'#b49d83':'#99704f');fur.addColorStop(1,'#594938');
    ell(0,base,rabbit?.43:.61,rabbit?.24:.28,0,fur);ell(-.32,base+.03,rabbit?.24:.27,rabbit?.20:.23,0,fur);ell(-.50,base-.10,.10,.08,.2,'#dcd0b6');
    for(let j=0;j<4;j++){let sx=(j<2?.29:-.30)+(j%2?.05:-.05),phase=p.phase+(j%2?Math.PI:0)+(j<2?0:Math.PI),step=Math.sin(phase)*p.stride*.18,dy=Math.max(0,-Math.sin(phase))*.12*p.stride;ctx.strokeStyle=j%2?'#69503b':'#9e7a54';ctx.lineWidth=rabbit?.085:.083;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx,base+.12);ctx.lineTo(sx+step*.42,base*.42);ctx.lineTo(sx+step,-dy);ctx.stroke();ell(sx+step,-dy-.012,.067,.028,0,'#3b322b')}
    let neck=rabbit?.09:.35,headY=base-neck*(1-1.6*p.grazing);ell(.30,(headY+base)/2,.115,Math.max(.15,Math.abs(headY-base)*.6),.42,fur);ell(.48,headY,.19,.15,-.25,fur);ell(.62,headY+.025,.12,.07,0,'#d3b996');ell(.71,headY+.028,.045,.04,0,'#342b25');ell(.50,headY-.043,.025,.023,0,'#1c211d');ell(.51,headY-.05,.007,.007,0,'#fff2d6');for(let j of [-1,1])ell(.43+j*.055,headY-(rabbit?.23:.15),rabbit?.05:.07,rabbit?.20:.10,j*.25,'#a78e75');if(!rabbit&&i%2===0){ctx.strokeStyle='#c9b894';ctx.lineWidth=.035;for(let j of [-1,1]){ctx.beginPath();ctx.moveTo(.43+j*.04,headY-.12);ctx.lineTo(.40+j*.10,headY-.36);ctx.lineTo(.31+j*.14,headY-.48);ctx.moveTo(.40+j*.10,headY-.36);ctx.lineTo(.56+j*.08,headY-.44);ctx.stroke()}}}
   ctx.restore()
  }
 }
 return {emotes,pose,action,arrival,wildlife,create,draw,creatures};
})();
