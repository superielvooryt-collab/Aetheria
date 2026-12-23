'use strict';
// Unique visual landmarks and local discovery journal for all six realms.
window.AetheriaRealmScenery=(()=>{
 const tau=Math.PI*2,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=v=>'rgb('+v.map(x=>Math.round(clamp(x,0,255))).join(',')+')';
 const sites={
 sky:[[-5,-6,'De windroos'],[5,-6,'De zwevende tuinen'],[0,3,'Het wolkenobservatorium']],
 ship:[[-5,-5,'De oude sterrenkaart'],[5,-4,'De luchtpost'],[0,2,'Het zonnedek']],
 tree:[[-5,-5,'De wortelkamer'],[5,-5,'Het amberaltaar'],[0,7,'Het lied van Yggra']],
 deep:[[-5,-5,'De maansteenader'],[5,-4,'Het kristalkoor'],[0,5,'De ondergrondse bron']],
 home:[[-4,-4,'De leeshoek'],[-5,3,'De huiskamer'],[0,10,'De bloementuin']],
 waterfall:[[-6,-6,'Het saffiermeer'],[7,-6,'De kristalgalerij'],[0,6,'De vergeten watersteen']],
 castle:[[-7,-6,'De wachtersgalerij'],[7,-6,'De vaandelzaal'],[0,3,'De kroningshof']]
 };
 let found=new Set();try{let stored=JSON.parse(localStorage.getItem('aetheria-discoveries-v1')||'[]');if(Array.isArray(stored))found=new Set(stored.filter(x=>typeof x==='string').slice(0,21))}catch{}
 const discoveries=id=>(sites[id]||[]).map(([x,z,name],i)=>({x,z,name,key:id+':'+i,found:found.has(id+':'+i)}));
 function tick(p,r,notify){if(!r)return;for(let q of discoveries(r.id)){if(!q.found&&Math.hypot(p.x-r.x-q.x,p.z-r.z-q.z)<1.9){found.add(q.key);try{localStorage.setItem('aetheria-discoveries-v1',JSON.stringify([...found]))}catch{}notify?.('Ontdekt · '+q.name);return q}}}
 function build(r,{B,P,C,L,E,S,floor,solid=()=>{}}){
  let {x,y,z,w,d}=r;
  const b=(dx,dy,dz,ww,hh,dd,c)=>B(x+dx,y+dy,z+dz,ww,hh,dd,c),p=(dx,dy,dz,rad,h,n,c,top=rad)=>P(x+dx,y+dy,z+dz,rad,h,n,c,top),cr=(dx,dy,dz,rad,h,c)=>C(x+dx,y+dy,z+dz,rad,h,c),l=(a,b,rad,c)=>L([x+a[0],y+a[1],z+a[2]],[x+b[0],y+b[1],z+b[2]],rad,c),e=(dx,dy,dz,rx,ry,rz,c)=>E(x+dx,y+dy,z+dz,rx,ry,rz,c,8,14);
  // Different paving, grounded architecture and landmark silhouettes in every realm.
  const pal={sky:['#b8c6b7','#d7d0ac','#829f9c'],ship:['#a98460','#c3a177','#725b45'],tree:['#76694c','#92a879','#52674e'],deep:['#607784','#899ba2','#435766'],home:['#b6926c','#d0b592','#8a735a'],castle:['#89989c','#c3bda9','#6b7b83'],waterfall:['#507681','#719da5','#38535c']}[r.id];
  // Flat floor inlays are walkable; border foundations are beneath the floor.
  for(let i=0;i<20;i++){const dz=-d/2+1.1+i*(d-2)/19;for(const dx of [-1.17,1.17])floor(dx,dz,.12,.8,pal[1],.022)}
  if(r.id!=='home')for(let side of [-1,1])for(let i=0;i<12;i++){let dz=-d/2+1.1+i*(d-2)/11;floor(side*(w/2-.64),dz,.7,.76,pal[2],.026)}
  const post=(dx,dz,height,color,cap)=>{p(dx,0,dz,.65,.16,8,pal[1]);p(dx,.16,dz,.40,height-.30,8,color,.34);p(dx,height-.14,dz,.56,.14,8,cap);solid(dx,dz,1,1)};
  const arch=(cx,cz,half,h)=>{for(const t of [-1,1])post(cx+t*half,cz,h,pal[0],pal[1]);for(let i=0;i<16;i++){let a=Math.PI*i/16,aa=Math.PI*(i+1)/16;l([cx+Math.cos(a)*half,h+Math.sin(a)*half*.65,cz],[cx+Math.cos(aa)*half,h+Math.sin(aa)*half*.65,cz],.37,pal[i%3])}};
  if(r.id==='sky'){
   for(let j=0;j<20;j++){let a=j*tau/20;let dx=Math.cos(a)*11.8,dz=Math.sin(a)*10.0;p(dx,-4.1-(j%3)*.65,dz,.37,4.0+(j%3)*.65,7,'#647b7e',1.8);p(dx,-.58,dz,1.8,.58,9,'#809879',1.55)}
   arch(0,-8,3.8,3.6);for(let i=0;i<11;i++){let dz=-9+i*1.6;floor(0,dz,3.5,1.46,i%2?pal[0]:pal[1],.025)}
   for(let side of [-1,1]){for(let j=0;j<4;j++){let dx=side*9.5,dz=-8+j*4;post(dx,dz,1.15,pal[0],pal[1]);cr(dx,1.35,dz,.19,.55,'#c7fcfa')}}
  }else if(r.id==='ship'){
   // Timber deck seams and bronze fittings are integrated into the deck.
   for(let j=0;j<21;j++)floor(0,-9+j*.60,6.4,.035,'#72543d',.02);
   for(let side of [-1,1]){post(side*6,-6,2.1,'#987454','#e1b779');p(side*6,2.17,-6,.23,.30,8,'#efcf91');for(let j=0;j<4;j++){let dz=-8+j*4;floor(side*5.2,dz,1.6,.6,'#ad9977',.02)}}
   for(let j=0;j<11;j++){let dz=-8+j*1.0; l([-2.9,8.0,dz],[2.9,8.0,dz],.025,'#b59266')}
  }else if(r.id==='tree'){
   // Root-like layered wood, moss and mushroom terraces around a walkable circular path.
   for(let i=0;i<24;i++){let a=i*tau/24,dx=Math.cos(a)*7.6,dz=Math.sin(a)*7.6;floor(dx,dz,1.3,1.15,i%2?'#8f8861':'#a2ad7c',.028)}
   for(let i=0;i<8;i++){let a=i*tau/8,dx=Math.cos(a)*4.3,dz=Math.sin(a)*4.3;p(dx,0,dz,.46,.55,10,'#7c664d',.34);e(dx,.65,dz,.72,.24,.68,i%2?'#d4a674':'#98d4ae');solid(dx,dz,1.05,1.05)}
  }else if(r.id==='deep'){
   arch(0,-5,2.9,4.2);for(let i=0;i<10;i++){let dz=-11+i*2.15;for(let side of [-1,1]){let dx=side*6.8;floor(dx,dz,1.35,.96,'#8ba4ac',.028);if(i%3===0){post(dx,dz,1.1,'#526e7c','#adbec1');cr(dx,1.25,dz,.27,.68,'#86ddff')}}}
  }else if(r.id==='waterfall'){
   // A sapphire pool illusion with stone causeway; no hidden floor drop.
   for(let j=0;j<8;j++){let dx=-8+j*2.2;floor(dx,-8,2.1,3.8,'#568d9f',.026);for(let k=0;k<3;k++)floor(dx,-9.6+k*1.1,1.7,.035,'#81b5be',.033)}
   arch(0,-10,3.6,3.2);for(let side of [-1,1]){post(side*10,-2,1.2,'#597881','#9ab0b1');cr(side*10,1.5,-2,.38,.9,'#a5eaff')}
  }else if(r.id==='home'){
   // Interior parquet and wainscot without consuming editable squares.
   for(let j=0;j<30;j++)floor(-6.5,-8.6+j*.52,11.6,.025,'#81634a',.046);
   for(let j=0;j<8;j++){let dz=-8+j*1.4;b(-12.2,.22,dz,.06,.22,1.3,'#9b7955')}
   for(let j=0;j<7;j++){floor(-17, -10+j*3,1.5,1.6,'#aeab93',.026)}
  }else if(r.id==='castle'){
   arch(0,-8,3.2,4.4);for(let i=0;i<10;i++){let dz=-9+i*1.7;floor(0,dz,2.5,1.58,i%2?'#9ca8a7':'#a8b2ae',.026)}
   for(let side of [-1,1]){post(side*6.5,4,1.5,'#7c8b91','#b5b69c');cr(side*6.5,1.8,4,.28,.7,'#f3d9a1')}
  }
  const colors=['#7b9f82','#d6bd8b','#8cbccb','#9f8874'];
  for(let [i,q] of discoveries(r.id).entries()){p(q.x,.015,q.z,.78,.055,16,colors[i%4]);for(let j=0;j<8;j++){let a=j*tau/8;cr(q.x+Math.cos(a)*.54,.12,q.z+Math.sin(a)*.54,.042,.10,'#b7d9c2')}}
  if(r.id==='sky'){
   // Islands beyond the traversable rim, with rock strata and tiny trees.
   for(let j=0;j<9;j++){let a=j*tau/9,dx=Math.cos(a)*(26+j%3*8),dz=Math.sin(a)*(26+j%3*6),yy=-2+Math.sin(j*2.4)*7;let rr=3+j%3;p(dx,yy-5,dz,0.5,5,12,'#70858d',rr);p(dx,yy,dz,rr,.65,12,'#7c9f79');p(dx,yy+.65,dz,.22,2.4,8,'#8e7757',.11);e(dx,yy+3,dz,1.6,1.5,1.6,'#71966f');}
   for(let side of [-1,1]){for(let j=0;j<6;j++){p(side*12,0, -9+j*3,.40,.84,12,'#d7c6a9');solid(side*12,-9+j*3,.82,.82);for(let k=0;k<4;k++)e(side*12+Math.sin(k*2)*.23,.9,-9+j*3+Math.cos(k*2)*.25,.25,.20,.25,['#b1d1b3','#e5c1bb','#a4bed4'][k%3])}for(let j=0;j<7;j++){let a=j*Math.PI/6;cr(side*(7+Math.sin(a)*.6),5.5+Math.cos(a)*.3,-4,.12,.32,'#d3f2e8')}}
  }else if(r.id==='ship'){
   for(let j=0;j<8;j++){let zz=-9+j*2.2;for(let side of [-1,1]){p(side*12,0,zz,.10,1.65,10,'#946d42');solid(side*12,zz,.24,.24);cr(side*12,1.74,zz,.15,.22,'#ffdea0');if(j<7)l([side*12,1.11,zz],[side*12,1.11,zz+2.2],.035,'#bba181')}}
   for(let side of [-1,1])for(let j=0;j<6;j++)b(side*3.1,1.06,-8+j*1.6,.65,.045,.085,'#bf9969');for(let j=0;j<8;j++){let a=j*tau/8;l([Math.cos(a)*.35,.86,-7+Math.sin(a)*.35],[Math.cos(a)*.65,.86,-7+Math.sin(a)*.65],.033,'#e1c68b')}
   for(let side of [-1,1]){l([side*3.2,1.0,2],[side*2.5,8,4],.045,'#c4ab80');b(side*3.11,2.3,-4,.05,.80,1.2,side>0?'#b79252':'#668c93')}
  }else if(r.id==='tree'){
   for(let j=0;j<14;j++){let a=j*tau/14,dx=Math.cos(a)*12.8,dz=Math.sin(a)*10.4;for(let k=0;k<3;k++){let xx=dx+Math.sin(k*3+j)*.5,zz=dz+Math.cos(k*3+j)*.5;p(xx,.02,zz,.10,.55+k*.15,8,'#c7af84',.07);e(xx,.65+k*.15,zz,.35,.13,.35,['#b8b579','#c58b73','#8bc2a5'][k])}l([dx,10,dz],[dx*.7,15,dz*.7],.29,'#806746');e(dx*.75,14,dz*.75,2.7,1.6,2.7,'#7eaa67')}
   for(let j=0;j<11;j++){let a=j*tau/11;cr(Math.cos(a)*4.0,3.8+j%3*.38,Math.sin(a)*4.0,.13,.43,'#eac785')}
  }else if(r.id==='deep'){
   for(let side of [-1,1])for(let j=0;j<12;j++){let zz=-12+j*2.0,dx=side*(15.9+(j%2)*.3);p(dx,.02,zz,.85,3.4+j%4*.45,8,'#354f5a',.19);cr(side*14.8,.12,zz,.30+(j%3)*.10,1.5+(j%4)*.43,j%2?'#79c3e1':'#9da6ef');p(dx,9.3-2.0-j%3*.32,zz,.08,2.0+j%3*.32,7,'#4e6971',.70)}
   for(let j=0;j<8;j++){let a=j*tau/8;cr(Math.cos(a)*4.5,1.9,Math.sin(a)*3.1-7,.14,.56,'#b3edff')}
  }else if(r.id==='waterfall'){
   for(let j=0;j<20;j++){let a=j*tau/20;cr(Math.cos(a)*15,.35,Math.sin(a)*11,.35+(j%3)*.10,1.3+(j%4)*.5,j%2?'#76c9e6':'#b0a7f2');solid(Math.cos(a)*15,Math.sin(a)*11,.9,.9);p(Math.cos(a)*18,.03,Math.sin(a)*13,.6,3+j%3,7,'#42636e')}
  }else if(r.id==='home'){
   // Garden decoration stays outside the editable courtyard (x+4 through x+18).
   for(let j=0;j<12;j++){let dx=-18+j*1.59;for(let k=0;k<3;k++){let xx=dx+Math.sin(k*2)*.17,zz=14+Math.cos(k*2)*.23;p(xx,.02,zz,.034,.32,6,'#617c4d');e(xx,.35,zz,.12,.08,.12,['#e7cc88','#d8a6ac','#b7c8e8'][k])}}
   for(let j=0;j<5;j++){b(-12.2,1.45,-7+j*2.3,.06,.82,.96,'#9cc4c9');b(-12.15,1.42,-7+j*2.3,.08,.055,1.0,'#846c4d')}
   for(let side of [-1,1]){p(-15,0,side*8,.15,2.55,10,'#806247',.09);solid(-15,side*8,.5,.5);e(-15,2.5,side*8,1.7,1.3,1.7,'#709457')}
  }else if(r.id==='castle'){
   for(let side of [-1,1]){for(let j=0;j<6;j++){let zz=-8+j*3;p(side*13.4,.15,zz,.34,.30,12,'#b1b2ac');p(side*13.4,.45,zz,.19,1.4,10,'#8f9998');cr(side*13.4,1.97,zz,.18,.27,'#f4d28f')}for(let j=0;j<3;j++){b(side*13.45,3.0,-7+j*6,.08,1.65,1.15,side>0?'#527d82':'#795d70');b(side*13.38,4.62,-7+j*6,.14,.12,1.40,'#b6a075')}}
   for(let j=0;j<8;j++){let a=j*tau/8;floor(Math.cos(a)*2.8,Math.sin(a)*2.8, .55,.55,'#c3b38b',.024)}
  }
 }
 function profile(theta,layer){return .48+.22*Math.sin(theta*(5+layer*2)+layer*.91)+.13*Math.sin(theta*(11+layer*3)+layer*2.7)+.073*Math.sin(theta*23+layer*.8)+.043*Math.sin(theta*47+layer*3.3)+.025*Math.sin(theta*83)}
 function drawHorizon(ctx,W,H,yaw,pitch,s){if(s.realmId==='deep')return;const focal=Math.min(W,H)*1.03,night=s.night||0,gold=s.gold||0,high=s.realmId==='sky'||s.realmId==='ship',sun=s.sunDir||[-.6,.5,-.4],az=Math.atan2(sun[0],-sun[2]);let bas=H*.46-focal*Math.tan(pitch);if(!Number.isFinite(bas))return;
  const tint={sky:[176,204,218],ship:[198,186,165],tree:[123,162,112],castle:[152,166,185],home:[174,191,165]}[s.realmId];
  for(let layer=0;layer<5;layer++){const n=150,points=[],scale=(high?.12:.20)+layer*.037,base=bas+H*(.015+layer*.026+(high?.115:0)),dayColor=mix(tint||[162,186,190],s.realmId==='tree'?[38,76,51]:[66,108,108],layer/5),goldColor=mix([218,179,156],[107,94,83],layer/5),nightColor=mix([31,54,81],[18,36,47],layer/5),col=mix(mix(dayColor,goldColor,gold*.75),nightColor,night);for(let i=0;i<=n;i++){let px=W*i/n,theta=yaw+Math.atan((px-W*.50)/focal),r=clamp(profile(theta,layer),.1,1),py=base-H*r*scale;points.push([px,py,r,theta])}
   ctx.beginPath();ctx.moveTo(0,H);for(let [x,y] of points)ctx.lineTo(x,y);ctx.lineTo(W,H);ctx.closePath();ctx.fillStyle=rgb(col);ctx.fill();
   const bins=Array.from({length:6},()=>[]);for(let j=1;j<points.length;j++){let a=points[j-1],b=points[j],slope=(b[1]-a[1])/Math.max(1,b[0]-a[0]),lit=clamp(.5+slope*Math.sin(az-a[3])*.20);const snow=layer<3&&Math.max(a[2],b[2])>.63;bins[(snow?3:0)+Math.min(2,Math.floor(lit*3))].push([a,b,snow])}
   bins.forEach((v,k)=>{if(!v.length)return;const snow=k>=3,lit=(k%3+.5)/3,light=snow?mix(col,[229,235,230],.30*(1-night)):mix(col,[210,211,194],.15*(1-night));ctx.beginPath();for(let [a,b] of v){ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(b[0]+1,b[1]+H*(snow?.03:.055));ctx.lineTo(a[0],a[1]+H*(snow?.03:.055));ctx.closePath()}ctx.fillStyle=rgb(mix(col,light,lit));ctx.fill()});
  }
 }
 function create(T,scene,realms){let groups=new Map(),moving=[],effects=[];const glow=new T.MeshStandardMaterial({color:0xbfe9d6,emissive:0x9fe0c6,emissiveIntensity:.75,roughness:.36,metalness:.2}),geom=new T.TorusGeometry(.68,.023,7,48);
 const themes={sky:{color:0xd9fbf7,size:.072,count:54,lights:[[-8,6,-4,0xc3fff3],[8,6,-4,0xa8ddff]]},ship:{color:0xffe6a8,size:.055,count:32,lights:[[-6,2.7,-6,0xffcf88],[6,2.7,-6,0xffdb9f]]},tree:{color:0xf7e6a4,size:.09,count:70,lights:[[-5,2,-5,0xa1f4ac],[5,2,5,0xf5c979]]},deep:{color:0x8fe6ff,size:.07,count:52,lights:[[-7,2.3,-4,0x82c9ff],[7,2.3,-4,0xaea2ff]]},waterfall:{color:0x9cf7ff,size:.08,count:64,lights:[[-10,2,-2,0x87e6ff],[10,2,-2,0xa1bcff]]},home:{color:0xffe0b0,size:.045,count:22,lights:[[-6,2.5,-4,0xffd49a],[-5,2.5,4,0xffe2b4]]},castle:{color:0xffd99a,size:.055,count:32,lights:[[-6.5,2.1,4,0xffd287],[6.5,2.1,4,0xffd5a5]]}};
 for(let r of realms){let g=new T.Group();g.position.set(r.x,r.y,r.z);scene.add(g);groups.set(r.id,g);for(let q of discoveries(r.id)){let ring=new T.Mesh(geom,glow);ring.rotation.x=-Math.PI/2;ring.position.set(q.x,.08,q.z);g.add(ring);moving.push({r,q,ring})}
   const theme=themes[r.id],arr=new Float32Array(theme.count*3),orig=[];for(let i=0;i<theme.count;i++){let a=i*2.399,rad=(.15+.77*((i*17%theme.count)/theme.count)),x=Math.cos(a)*r.w*.42*rad,z=Math.sin(a)*r.d*.42*rad,y=.35+(i*13%31)/31*4.2;orig.push([x,y,z]);arr.set([x,y,z],i*3)}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(arr,3));const points=new T.Points(geo,new T.PointsMaterial({color:theme.color,size:theme.size,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));points.frustumCulled=false;g.add(points);
   const lights=theme.lights.map(([x,y,z,c])=>{let l=new T.PointLight(c,r.id==='deep'||r.id==='waterfall'?15:7,9,2);l.position.set(x,y,z);g.add(l);return l});effects.push({r,geo,orig,lights});g.visible=false}
 return {update(p,clock){let r=realms.find(q=>Math.abs(p.x-q.x)<=q.w/2&&Math.abs(p.z-q.z)<=q.d/2);for(let [id,g] of groups)g.visible=r?.id===id;for(let {r:q,q:d,ring} of moving){if(q.id!==r?.id)continue;ring.visible=!found.has(d.key);ring.position.y=.075+Math.sin(clock*1.5)*.021;ring.scale.setScalar(1+Math.sin(clock*1.8)*.04)}
  for(const e of effects){if(e.r.id!==r?.id)continue;const a=e.geo.attributes.position;for(let i=0;i<e.orig.length;i++){let [x,y,z]=e.orig[i];a.setXYZ(i,x+Math.sin(clock*.38+i)*.42,y+Math.sin(clock*.71+i*1.7)*.22,z+Math.cos(clock*.26+i)*.4)}a.needsUpdate=true;for(let i=0;i<e.lights.length;i++)e.lights[i].intensity=((r.id==='deep'||r.id==='waterfall')?15:7)*(1+.09*Math.sin(clock*1.8+i*2))}
 }}}

 return {discoveries,tick,build,profile,drawHorizon,create};
})();
