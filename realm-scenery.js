'use strict';
// Unique visual landmarks and local discovery journal for all six realms.
window.AetheriaRealmScenery=(()=>{
 const tau=Math.PI*2,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=v=>'rgb('+v.map(x=>Math.round(clamp(x,0,255))).join(',')+')';
 const sites={
 sky:[[-5,-6,'De windroos'],[20,10,'De zwevende tuinen'],[0,-16,'Het wolkenobservatorium']],
 ship:[[-5,-5,'De oude sterrenkaart'],[19,10,'De luchtpost'],[-19,7,'Het zonnedek']],
 tree:[[-5,-5,'De wortelkamer'],[15,-8,'Het amberaltaar'],[0,-17,'Het lied van Yggra']],
 deep:[[-5,-5,'De maansteenader'],[12,-10,'Het kristalkoor'],[0,19,'De ondergrondse bron']],
 home:[[-4,-4,'De leeshoek'],[-5,3,'De huiskamer'],[0,10,'De bloementuin']],
 waterfall:[[-6,-6,'Het saffiermeer'],[27,6,'De kristalgalerij'],[0,19,'De vergeten watersteen']],
 castle:[[-7,-6,'De wachtersgalerij'],[7,-6,'De vaandelzaal'],[0,15,'De kroningshof']]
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
  // The expanded worlds have individual outer landscapes, not repeated empty platforms.
  if(r.id==='sky'){
   for(let j=0;j<20;j++){let a=j*tau/20,dx=Math.cos(a)*25,dz=Math.sin(a)*18;p(dx,-9-(j%3)*2,dz,.6,9+(j%3)*2,7,'#536c73',2.6);e(dx,-.5,dz,2.4,.7,2.2,'#829b86')}
   for(const side of [-1,1]){const xx=side*20;for(let j=0;j<4;j++){let dz=-12+j*4;post(xx,dz,5.5,'#c4c6b7','#d8c49c');cr(xx,5.8,dz,.28,.8,'#b3eaf2')}b(xx,5.55,-6,2.2,.38,16,'#c5c6b3');for(let j=0;j<6;j++){let dz=6+j*2;floor(xx,dz,5,1.8,'#9bb48c',.025);e(xx+side*2.7,.45,dz,.9,.55,.72,'#90ad7a');solid(xx+side*2.7,dz,1.6,1.3)}}
   arch(0,-18,6,6);for(let dx of [-5,5]){p(dx,0,-18,1.2,6,12,'#bfc9be',.65);cr(dx,7,-18,.54,1.3,'#b3f5e4')}
  }else if(r.id==='ship'){
   // An open airfield next to the original vessel, a much larger moored zeppelin and beacon.
   for(let side of [-1,1]){let dx=side*19,dz=-4;b(dx,-.8,dz,8,.8,20,'#8e6846');for(let j=0;j<8;j++)b(dx,-1.1-j*.25,dz,7.8-j*.8,.30,19-j*2,'#72503b');e(dx,13,dz,4.7,3.8,11,'#ccac76');for(let j=0;j<10;j++){let z0=dz-9+j*2;l([dx-3.4,1,z0],[dx-3.9,11,z0],.055,'#88765c');l([dx+3.4,1,z0],[dx+3.9,11,z0],.055,'#88765c');floor(dx,z0,6.8,.075,'#815e42',.025)}
    for(let j=0;j<3;j++){post(dx-4.9,dz-6+j*6,1.3,'#9c8565','#e7c787');cr(dx-4.9,1.5,dz-6+j*6,.20,.55,'#f9dfa2')}}
   post(0,-19,8.5,'#9b8e73','#d4c3a0');cr(0,9,-19,.72,1.45,'#ffdea4');
  }else if(r.id==='tree'){
   for(let j=0;j<18;j++){const a=j*tau/18,dx=Math.cos(a)*27,dz=Math.sin(a)*23,h=11+(j%5)*2;p(dx,-.15,dz,1.05,h,11,'#6b5039',.48);e(dx,h,dz,4.5,2.8,4.4,'#5e8b52');e(dx+1.6,h-2,dz,2.8,1.7,3.1,'#789b5b');for(let i=0;i<3;i++){let b0=i*tau/3;l([dx+Math.cos(b0)*2.1,0,dz+Math.sin(b0)*2.1],[dx,2,dz],.35,'#806146')}solid(dx,dz,2.2,2.2)}
   for(let side of [-1,1])for(let j=0;j<8;j++){let dx=side*15,dz=-16+j*4;floor(dx,dz,2.5,2.4,'#8d9f71',.02);p(dx+side*2,0,dz,.38,.7,8,'#b5a37b');e(dx+side*2,.72,dz,.75,.30,.71,j%2?'#b4a0d4':'#c6c395')}
   arch(0,-20,5,5);e(0,9,-20,7,3.3,4,'#6a9659')
  }else if(r.id==='deep'||r.id==='waterfall'){
   // Irregular outer cave corridors, stone shelves and crystals along the edges.
   const watery=r.id==='waterfall';for(let j=0;j<28;j++){const a=j*tau/28,dx=Math.cos(a)*(w/2-3),dz=Math.sin(a)*(d/2-3);if(Math.abs(dz)<4&&Math.sign(dx)===-Math.sign(r.x))continue;let h=3+(j%5)*.8;e(dx,h*.42,dz,2.6,h,2.0+j%3*.45,watery?'#4c6469':'#526068');solid(dx,dz,2.9,2.8);cr(dx*.92,0,dz*.91,.42+(j%3)*.2,1.9+(j%7)*.4,watery?'#72cce5':'#b0d8f6')}
   for(const dx of [-25,-18,18,25])for(let j=0;j<4;j++){let dz=-17+j*10;if(Math.abs(dz)<4&&Math.sign(dx)===-Math.sign(r.x))continue;p(dx,0,dz,.78,6.9,9,'#53626a',.43);solid(dx,dz,1.6,1.6);cr(dx+1,0,dz+.7,.35,1.3,watery?'#90def4':'#bfd8ff')}
   for(let j=0;j<16;j++){let dx=-29+j*3.8,dz=-20+Math.sin(j*.8)*3;floor(dx,dz,3.7,2.15,watery?'#4e899e':'#586d79',.018);floor(dx,dz+1.2,3.7,.19,'#9cb6b8',.027)}
   for(let j=0;j<17;j++){let dx=Math.sin(j*3.1)*30,dz=Math.cos(j*2.4)*20;p(dx,6.3+(j%3)*.3,dz,.12,2.6,7,'#647177',.9)}
  }else if(r.id==='castle'){
   // Land-based fortress: ramparts, gatehouse, roofed keep, masonry courses and a generous courtyard.
   for(let side of [-1,1]){for(let dz of [-17,17]){const dx=side*20;p(dx,0,dz,2.8,10.0,12,'#8d9692',2.5);solid(dx,dz,5.6,5.6);p(dx,10,dz,3.1,2.9,10,'#655c53',.08);for(let j=0;j<5;j++)b(dx,1.2+j*1.6,dz-2.55,3.7,.09,.13,'#b1b2a1')}S(side*20,0,.8,5.1,28,'#8e9692');for(let j=0;j<13;j++)b(side*20,5.1,-13+j*2.1,1.1,.65,1.0,'#a9aca1')}
   for(let side of [-1,1]){S(side*12,-17,13,4.8,.7,'#929b96');S(side*12,17,13,4.8,.7,'#8c9793');for(let j=0;j<6;j++){b(side*(7+j*2),4.8,-17,1.1,.65,1.1,'#aeb1a6');b(side*(7+j*2),4.8,17,1.1,.65,1.1,'#aeb1a6')}}
   for(const side of [-1,1]){b(side*(w/2-.23),0,0,.45,1.35,d,'#9b9e91');for(const end of [-1,1])b(side*(w/4+1.6),0,end*(d/2-.23),w/2-3.2,1.35,.45,'#9b9e91')}
   for(const end of [-1,1]){for(const side of [-1,1]){post(side*3.4,end*(d/2-.5),3.7,'#8e9990','#c1bba7')}b(0,3.8,end*(d/2-.5),7.8,.65,.75,'#b4b1a2')}
   for(let dz of [-17,17]){arch(0,dz,4,4.1);b(0,7.1,dz,11,.65,2.4,'#aeb1a5')}
   for(let dx of [-10,10]){post(dx,-2,7.0,'#a8a99d','#d5c7aa');cr(dx,7.35,-2,.45,.95,'#ffd899')}
   for(let j=0;j<18;j++){let dz=-17+j*2;floor(0,dz,3.8,1.9,j%2?'#a29f92':'#bab5a7',.023)}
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
 function profile(theta,layer){const broad=.42+.17*Math.sin(theta*(5+layer*2)+layer*.91)+.11*Math.sin(theta*(9+layer*3)+layer*2.7),peaks=Math.pow(.5+.5*Math.sin(theta*(7+layer)+layer*1.67),3)*.22,fracture=.055*Math.sin(theta*23+layer*.8)+.025*Math.sin(theta*47+layer*3.3)+.012*Math.sin(theta*83);return broad+peaks+fracture}
 function drawHorizon(ctx,W,H,yaw,pitch,s){if(s.realmId==='deep')return;const focal=Math.min(W,H)*1.03,night=s.night||0,gold=s.gold||0,high=s.realmId==='sky'||s.realmId==='ship',sun=s.sunDir||[-.6,.5,-.4],az=Math.atan2(sun[0],-sun[2]);let bas=H*.46-focal*Math.tan(pitch);if(!Number.isFinite(bas))return;
  const tint={sky:[176,204,218],ship:[198,186,165],tree:[123,162,112],castle:[152,166,185],home:[174,191,165]}[s.realmId];
  for(let layer=0;layer<5;layer++){const n=s.quality<.85?96:180,points=[],scale=(high?.12:.20)+layer*.037,base=bas+H*(.015+layer*.026+(high?.115:0)),dayColor=mix(tint||[162,186,190],s.realmId==='tree'?[38,76,51]:[66,108,108],layer/5),goldColor=mix([218,179,156],[107,94,83],layer/5),nightColor=mix([31,54,81],[18,36,47],layer/5),col=mix(mix(dayColor,goldColor,gold*.75),nightColor,night);for(let i=0;i<=n;i++){let px=W*i/n,theta=yaw+Math.atan((px-W*.50)/focal),r=clamp(profile(theta,layer),.1,1),py=base-H*r*scale;points.push([px,py,r,theta])}
   ctx.beginPath();ctx.moveTo(0,H);for(let [x,y] of points)ctx.lineTo(x,y);ctx.lineTo(W,H);ctx.closePath();const haze=clamp((s.weather?.mist||0)*.62+(s.rain||0)*.23),baseTint=mix(col,mix([181,199,196],[34,54,79],night),.15+haze*.42);if(ctx.createLinearGradient){let gradient=ctx.createLinearGradient(0,base-H*scale,0,base+H*.12);gradient.addColorStop(0,rgb(mix(col,[232,234,222],.095*(1-night))));gradient.addColorStop(.52,rgb(col));gradient.addColorStop(1,rgb(baseTint));ctx.fillStyle=gradient}else ctx.fillStyle=rgb(col);ctx.fill();
   const bins=Array.from({length:6},()=>[]);for(let j=1;j<points.length;j++){let a=points[j-1],b=points[j],slope=(b[1]-a[1])/Math.max(1,b[0]-a[0]),lit=clamp(.5+slope*Math.sin(az-a[3])*.20);const snow=layer<3&&Math.min(a[2],b[2])>.59+.05*Math.sin(a[3]*29+layer);bins[(snow?3:0)+Math.min(2,Math.floor(lit*3))].push([a,b,snow])}
   bins.forEach((v,k)=>{if(!v.length)return;const snow=k>=3,lit=(k%3+.5)/3,light=snow?mix(col,[229,235,230],.30*(1-night)):mix(col,[210,211,194],.15*(1-night));ctx.beginPath();for(let [a,b] of v){ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);const ravine=H*(snow?.013+.026*clamp((b[2]-.58)*3):.036+.060*Math.abs(Math.sin(b[3]*17+layer)));ctx.lineTo(b[0]+Math.sin(b[3]*12)*W*.006,b[1]+ravine);ctx.lineTo(a[0]-Math.sin(a[3]*12)*W*.006,a[1]+ravine*.75);ctx.closePath()}ctx.fillStyle=rgb(mix(col,light,lit));ctx.fill()});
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
