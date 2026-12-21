'use strict';
// Deterministic wildlife, original creature choreography and shared avatar actions.
window.AetheriaLiving=(()=>{
 const TAU=Math.PI*2,C=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>{t=C(t);return t*t*(3-2*t)};
 const emotes={wave:4,dance:9,cheer:4,sit:12};
 const creatures={dragon:'dragon',chaos:'dragon',solar:'phoenix',supernova:'phoenix',galaxy:'manta',void:'manta',portal:'manta'};
 const species=['deer','rabbit','bird'];
 const habitats=[[-15,9],[-27,18],[17,-15],[27,14],[-38,-19],[-52,22],[37,25],[62,38],[35,-39],[-65,32]];
 function wildlife(i,t,G){const speciesType=species[i%3],p=habitats[i%habitats.length],r=speciesType==='bird'?6:2+(i%4)*.5,a=t*(speciesType==='bird'?.16:.085)+i*2.399,x=p[0]+Math.cos(a)*r,z=p[1]+Math.sin(a)*r,h=G.walkHeight(x,z);if(!Number.isFinite(h)||h<.6||G.landscape.onDock(x,z)||G.activities.some(a=>Math.hypot(a.x-x,a.z-z)<3.2))return null;return {type:speciesType,x,y:h+(speciesType==='bird'?7+Math.sin(a*2)*2:0),z,yaw:-a,phase:t*(speciesType==='rabbit'?6:4)+i,scale:speciesType==='rabbit'?.7:1};}
 function arrival(kind,age){const style=creatures[kind];if(!style)return null;let intro=ease(age/9),a=(age-9)*.13,rad=42,angle=a+Math.PI*.65;let x=Math.cos(angle)*rad+(1-intro)*(-110),z=-20+Math.sin(angle)*rad+(1-intro)*45,y=62+Math.sin(a*1.1)*9+(1-intro)*42;return {style,x,y,z,yaw:-angle,scale:.75+intro*.9,phase:age,flare:Math.sin(Math.PI*C(age/11))}}
 function action(p){let e=Object.hasOwn(emotes,p.emote)?p.emote:'',a=C(Number(p.emoteAge)||0,0,20);return {crouch:!!p.crouch,emote:a<(emotes[e]||0)?e:'',emoteAge:a}}
 function pose(p){const a=action(p),t=a.emoteAge,env=a.emote?Math.min(ease(t/.3),ease((emotes[a.emote]-t)/.45)):0;return {...a,env,wave:Math.sin(t*7),dance:Math.sin(t*5),beat:Math.sin(t*3)}}
 // Actual WebGL geometry. Rigs are built once; update only transforms near the camera.
 function create(T,G,scene){
  const sphere=new T.SphereGeometry(1,14,10),cone=new T.ConeGeometry(1,1,9),capsule=new T.CapsuleGeometry(.5,1,5,9),group=()=>new T.Group();
  const mat=(c,e=0)=>new T.MeshStandardMaterial({color:c,roughness:.72,metalness:.1,emissive:c,emissiveIntensity:e});
  const m=(g,geo,ma,x,y,z,sx,sy,sz)=>{let o=new T.Mesh(geo,ma);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};
  const link=(g,ma,a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A),o=m(g,capsule,ma,0,0,0,r*2,dir.length()*.5,r*2);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o};
  function animal(type){
   const g=group(),fur=mat(type==='deer'?0x926a47:type==='rabbit'?0xc6b7a0:0xc9d2cd),cream=mat(0xe4cfaa),dark=mat(0x302b22);let legs=[],head=group(),wings=[];
   if(type==='bird'){m(g,sphere,fur,0,0,0,.24,.14,.38);m(g,sphere,cream,0,.07,.29,.12,.12,.12);let b=m(g,cone,dark,0,.045,.45,.06,.18,.06);b.rotation.x=Math.PI/2;for(let s of [-1,1]){let w=group();w.position.x=s*.14;g.add(w);let o=m(w,sphere,fur,s*.43,0,-.08,.46,.045,.17);o.rotation.y=s*.27;wings.push(w)}}
   else{const rabbit=type==='rabbit',size=rabbit?.55:1,bodyY=rabbit?.34:.95;
    m(g,sphere,fur,0,bodyY,0,.26*size,.29*size,.55*size);m(g,sphere,cream,0,bodyY-.09,0,.22*size,.18*size,.47*size);
    head.position.set(0,bodyY+(rabbit?.12:.29),.43*size);g.add(head);
    if(!rabbit)link(g,fur,[0,.82,.22],[0,1.30,.42],.105);
    m(head,sphere,fur,0,.1,.06,.16*size,.20*size,.22*size);m(head,sphere,cream,0,.025,.21*size,.12*size,.09*size,.12*size);
    for(let s of [-1,1]){m(head,sphere,dark,s*.125*size,.13,.145*size,.027*size,.029*size,.028*size);let ear=m(head,sphere,fur,s*.11*size,.25+(rabbit?.13:0),.02,.05*size,rabbit?.20:.13,.035);ear.rotation.z=-s*.32;if(!rabbit){link(head,cream,[s*.08,.22,0],[s*.23,.49,-.08],.022);link(head,cream,[s*.18,.41,-.04],[s*.29,.48,.06],.018)}}
    m(g,sphere,cream,0,bodyY,-.57*size,.12*size,.15*size,.17*size);
    for(let j=0;j<4;j++){let s=j%2?1:-1,z=j<2?.31:-.31,l=group();l.position.set(s*.16*size,bodyY-.12*size,z*size);g.add(l);let len=rabbit?.18:.71;link(l,fur,[0,0,0],[0,-len*.66,0],.065*size);let foot=group();foot.position.y=-len*.66;l.add(foot);link(foot,dark,[0,0,0],[0,-len*.34,.02],.042*size);legs.push({l,foot})}}
   g.userData={type,legs,head,wings};scene.add(g);return g
  }
  const animals=Array.from({length:24},(_,i)=>animal(species[i%3]));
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
   animals.forEach((g,i)=>{const p=wildlife(i,t,G);g.visible=!!p&&Math.hypot(p.x-player.x,p.z-player.z)<(state.quality<.85?26:49);if(!g.visible)return;g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;let u=g.userData;u.head.rotation.x=Math.sin(p.phase*.3)*.10;if(p.type==='rabbit')g.position.y+=Math.max(0,Math.sin(p.phase))*.11;u.legs.forEach(({l,foot},j)=>{l.rotation.x=Math.sin(p.phase+j%2*Math.PI+(j>=2?Math.PI:0))*.29;foot.rotation.x=Math.max(0,-l.rotation.x)*.6});u.wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(p.phase*2)*.7)});
   shrines.forEach(({g,core,loops,s,i,ray,beamMat})=>{g.visible=Math.hypot(s.x-player.x,s.z-player.z)<65;if(g.visible){const age=G.expansion.pulseAge?.(s.id,state.clock)??-1,pulse=age>=0&&age<14?Math.sin(Math.PI*age/14):0;core.rotation.y=t*.37+Math.max(0,age)*pulse;core.position.y=Math.sin(t*.8+i)*.22+pulse*3;core.scale.set(.8+pulse*.5,1.3+pulse*.7,.8+pulse*.5);loops.forEach((r,j)=>{r.scale.setScalar(1+pulse*(.5+j*.21));r.rotation.y=t*(.16+j*.07)*(j%2?-1:1)+age*pulse*.35;r.rotation.x=.45+j*.6+Math.sin(t*.25+i)*.24+pulse*.6});ray.visible=pulse>.01;ray.scale.y=8+pulse*35;ray.position.y=ray.scale.y*.5;beamMat.opacity=pulse*.18}});
   const p=arrival(state.atmosphere.eventKind,state.atmosphere.eventAge||0);Object.entries(legendary).forEach(([name,g])=>{g.visible=p?.style===name;if(!g.visible)return;g.position.set(p.x,p.y,p.z);g.rotation.set(Math.sin(p.phase*.6)*.08,p.yaw,Math.sin(p.phase*.35)*.12);g.scale.setScalar(p.scale);const {neck,head,tail,wings}=g.userData;neck.rotation.x=Math.sin(p.phase*.72)*.11;head.rotation.y=Math.sin(p.phase*.55)*.17;tail.forEach((part,i)=>{part.rotation.y=Math.sin(p.phase*1.5-i*.43)*.19;part.rotation.x=Math.sin(p.phase*.9-i*.33)*.08});wings.forEach(({wing,outer,s})=>{wing.rotation.z=s*(.10+Math.sin(p.phase*2.4)*.58);outer.rotation.z=s*Math.sin(p.phase*2.4-.7)*.32})});window.AetheriaCreatureActive=!!p;
  }};
 }
 // Compatibility renderer: filled, shaded silhouettes, not line-only creatures.
 function draw(ctx,project,G,t,atmosphere,player,quality){
  const p=arrival(atmosphere.eventKind,atmosphere.eventAge||0);if(p&&!window.aetheriaThree){const q=project([p.x,p.y,p.z]);if(q&&q[2]>.5){let r=C(440*p.scale/q[2],.01,2.5)*12,flap=Math.sin(p.phase*2.4)*.6;ctx.save();ctx.translate(q[0],q[1]);ctx.scale(r,r);let g=ctx.createLinearGradient(0,-1.5,0,1.5);g.addColorStop(0,p.style==='phoenix'?'#ffcd88':'#9bcad6');g.addColorStop(1,p.style==='phoenix'?'#aa4925':'#234654');ctx.fillStyle=g;for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(s*.1,0);ctx.quadraticCurveTo(s*2.3,-1.9-flap,s*3.7,-.9-flap);ctx.lineTo(s*2.5,.4);ctx.lineTo(s*1.7,.1);ctx.lineTo(s*1.2,.9);ctx.closePath();ctx.fill()}ctx.beginPath();ctx.ellipse(0,0,.36,1.15,0,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(-.3,.6);ctx.quadraticCurveTo(.8,2,.1,3);ctx.quadraticCurveTo(.37,1.6,.3,.6);ctx.fill();ctx.fillStyle='#d9f9e9';ctx.beginPath();ctx.arc(0,-1.02,.25,0,TAU);ctx.fill();ctx.restore()}}
  for(let i=0;i<(quality<.85?12:24);i++){const p=wildlife(i,t,G);if(!p||Math.hypot(p.x-player.x,p.z-player.z)>32)continue;const q=project([p.x,p.y,p.z]);if(!q||q[2]<.8)continue;const r=C(85/q[2],.7,25)*(p.type==='rabbit'?.65:1);ctx.save();ctx.translate(q[0],q[1]);ctx.scale(r,r);ctx.fillStyle=p.type==='bird'?'#d7e3dd':p.type==='deer'?'#aa815c':'#d7c6a9';ctx.beginPath();ctx.ellipse(0,-.55,.7,.36,0,0,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(.60,-.85,.27,.25,0,0,TAU);ctx.fill();if(p.type==='bird'){ctx.beginPath();ctx.ellipse(-.25,-.6,.85,.11,Math.sin(p.phase)*.65,0,TAU);ctx.fill()}else{ctx.fillRect(-.44,-.4,.12,.4);ctx.fillRect(.31,-.4,.12,.4);ctx.beginPath();ctx.ellipse(.52,-1.15,.10,.27,-.2,0,TAU);ctx.fill()}ctx.restore()}
 }
 return {emotes,pose,action,arrival,wildlife,create,draw,creatures};
})();
