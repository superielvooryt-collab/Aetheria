'use strict';
window.AetheriaExpeditionLife=(()=>{
 function create(T,G,scene){const root=new T.Group();scene.add(root);const sphere=new T.SphereGeometry(1,16,10),finGeo=new T.SphereGeometry(1,10,8),mat=(c,e=0)=>new T.MeshStandardMaterial({color:c,roughness:.7,emissive:c,emissiveIntensity:e}),sea=mat(0x506e83),belly=mat(0xa6c2c9),eye=mat(0x161f2b),glow=mat(0x82e0d1,1.6),wing=mat(0xa2c8e3,.2);
 const mesh=(p,g,m,x,y,z,sx,sy,sz)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o};
 const creatures=[];for(let i=0;i<6;i++){let whale=i<2,g=new T.Group(),tail=new T.Group(),sz=whale?2.2:.67;root.add(g);mesh(g,sphere,sea,0,0,0,1.0,.65,2.6);mesh(g,sphere,belly,0,-.3,.25,.84,.38,2.15);mesh(g,sphere,sea,0,.03,2.05,.72,.54,.88);if(!whale)mesh(g,sphere,sea,0,-.02,2.8,.34,.22,.52);for(let s of [-1,1]){mesh(g,sphere,eye,s*.65,.11,2,.07,.07,.08);let f=mesh(g,finGeo,sea,s*.95,-.15,.42,.95,.12,.43);f.rotation.y=-s*.32}let dorsal=mesh(g,finGeo,sea,0,.59,-.25,.12,.75,.48);dorsal.rotation.x=-.3;tail.position.z=-2.2;g.add(tail);mesh(tail,sphere,sea,0,0,-.5,.4,.32,.88);for(let s of [-1,1])mesh(tail,finGeo,sea,s*.67,0,-1.2,.8,.10,.46);g.scale.setScalar(sz);creatures.push({g,tail,whale,i})}
 const moth=new T.Group();root.add(moth);mesh(moth,sphere,glow,0,0,0,.14,.12,.28);let wings=[];for(let s of [-1,1]){let w=new T.Group();moth.add(w);mesh(w,sphere,wing,s*.33,0,0,.38,.045,.30);mesh(w,sphere,glow,s*.26,.02,-.08,.12,.025,.11);wings.push(w)}
 const flowers=[];for(let i=0;i<20;i++){let a=i*2.399,r=2.3+(i%7)*.55,x=-83+Math.cos(a)*r,z=-32+Math.sin(a)*r,g=mesh(root,sphere,glow,x,G.height(x,z)+.51,z,.13,.12,.13);flowers.push(g)}
 const falls=new T.Group();root.add(falls);const waterMat=new T.MeshBasicMaterial({color:0xb6e5ec,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide});
 let fy=G.height(36,59);for(let i=0;i<8;i++){let g=new T.Mesh(new T.PlaneGeometry(.28,4.9),waterMat);g.position.set(33.9+i*.6,fy+2.65,56.9);falls.add(g)}
 const drops=[];for(let i=0;i<36;i++){let m=mesh(falls,sphere,waterMat,34,fy,57,.045,.18,.045);drops.push(m)}
 const camp=new T.Group();root.add(camp);camp.position.set(24,G.height(24,44),44);let flame=mesh(camp,sphere,mat(0xff9f40,2),0,.45,0,.21,.56,.21),light=new T.PointLight(0xffad59,0,9,2);light.position.y=1.2;camp.add(light);
 const oracle=new T.Group();root.add(oracle);oracle.position.set(20,G.height(20,85)+1.2,85);const rings=[];for(let i=0;i<4;i++){const m=new T.Mesh(new T.TorusGeometry(1.0+i*.5,.035,6,36),glow);oracle.add(m);rings.push(m)}const orb=mesh(oracle,sphere,glow,0,1.1,0,.32,.32,.32);let mysteryLight=new T.PointLight(0x9de7ef,0,12,2);oracle.add(mysteryLight);
 const buildLights=Array.from({length:8},()=>{let light=new T.PointLight(0xffc07a,0,9,2);root.add(light);return light});let lastLights=0,lightTargets=[];
 function update(s){let p=s.player,t=Date.now()/1000,main=!window.AetheriaRealmsData.realmAt(p.x,p.z);root.visible=main;if(!main)return;
 if(t-lastLights>.25){lastLights=t;lightTargets=window.AetheriaWorldBuilder.lights(p).slice(0,s.quality<.85?3:8)}buildLights.forEach((g,i)=>{const a=lightTargets[i];g.visible=!!a;if(a){g.position.set(a.x,a.y,a.z);g.intensity=(a.fire?3.5+Math.sin(t*7):4.5)*(.35+.65*s.atmosphere.night)}});
 for(let a of creatures){let angle=t*(a.whale?.035:.09)+a.i*1.3,rad=a.whale?9:5,x=112+Math.cos(angle)*rad,z=80+Math.sin(angle)*rad;a.g.visible=Math.hypot(p.x-x,p.z-z)<(s.quality<.85?40:76);if(!a.g.visible)continue;a.g.position.set(x,a.whale?-.65+Math.sin(t*.75+a.i)*.8:-.63+Math.pow(Math.max(0,Math.sin(t*.75+a.i)),6)*2.1,z);a.g.rotation.set(Math.sin(t*.9+a.i)*.15,-angle,0);a.tail.rotation.x=Math.sin(t*(a.whale?1.7:4)+a.i)*.35}
 let d=Math.hypot(p.x+83,p.z+32);moth.visible=d<25&&s.atmosphere.night>.38;moth.position.set(-83+Math.sin(t*.69)*2.1,G.height(-83,-32)+1.2+Math.sin(t*.8)*.55,-32+Math.cos(t*.55)*1.8);moth.rotation.y=t*.85;wings.forEach((g,i)=>g.rotation.z=(i?1:-1)*Math.sin(t*13)*.75);flowers.forEach((g,i)=>{g.visible=d<30&&s.atmosphere.night>.15;g.scale.setScalar(.095+.035*Math.sin(t*1.1+i))});
 falls.visible=Math.hypot(p.x-36,p.z-59)<65;if(falls.visible){waterMat.opacity=.36+.12*Math.sin(t*2);drops.forEach((g,i)=>{g.position.set(34+(i%8)*.59,fy+5-((t*3+i*.37)%5),56.6+(i%3)*.06)})}
 oracle.visible=Math.hypot(p.x-20,p.z-85)<65;let progress=window.AetheriaSolo?0:(window.AetheriaChronicle.state()?.mystery||0);if(oracle.visible){rings.forEach((g,i)=>{g.visible=i<progress;g.rotation.set(t*.13+i*.5,t*.2+i*.27,t*.08);g.position.y=progress===4?1.1+Math.sin(t*.7+i)*.3:0});orb.visible=progress>0;orb.scale.setScalar(progress===4?.65:.25);mysteryLight.intensity=progress===4?8:progress}
 camp.visible=Math.hypot(p.x-24,p.z-44)<45;if(camp.visible){flame.scale.y=.48+.13*Math.sin(t*12);light.intensity=s.atmosphere.night*(4+Math.sin(t*7))}
 }
 return {update}
 }
 return {create}
})();
