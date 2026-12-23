'use strict';
window.AetheriaWorldBuilder=(()=>{
 const D=window.AetheriaRealmsData,L=window.AetheriaWorldLots,$=id=>document.getElementById(id),items=[...D.ITEMS,L.HOUSE,...L.EXTRAS],owner=()=>window.AetheriaSolo?'local':window.AetheriaAccount?.account?.code,KEY='aetheria-mainland-builds-v1';
 let api,position,q,editing,local,stamp='',lastUI=0,drawCache=[],drawFaces=[],drawKey='',lastDraw=0;
 function load(){if(local)return local;local=[];try{for(const p of JSON.parse(localStorage.getItem(KEY)||'[]').slice(0,40)){if(typeof p.id==='string'&&L.validWorld(p,local,D.ITEMS,'local'))local.push({...p,owner:'local'})}}catch{}return local}
 function state(){return window.AetheriaSolo?load():window.AetheriaChronicle?.state()?.worldBuilds||[]}
 function open(){return $('worldBuildPanel')?.classList.contains('show')}
 function close(){ $('worldBuildPanel')?.classList.remove('show');q=null;editing=null;stamp=''}
 function show(){if(!position||D.realmAt(position.x,position.z)||!document.body.classList.contains('playing'))return;if(open())return close();document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show'));$('worldBuildPanel').classList.add('show');q={item:+$('worldBuildItem').value,rot:0,x:Math.round(position.x),z:Math.round(position.z-5)};editing=null;stamp='';window.AetheriaMarket?.refresh().catch(()=>{});render()}
 function near(p){return D.near(position,p,9)}
 function occupied(p){const all=state();return !!p&&(L.isHouse(p,D.ITEMS)&&all.some(v=>v!==p&&L.withinHouse(v,p,D.ITEMS))||all.some(v=>L.kindOf(v,D.ITEMS)==='roof'&&L.supports(v,all,D.ITEMS)&&!L.supports(v,all.filter(x=>x!==p),D.ITEMS)))}
 function locked(){return !!(q&&!editing&&!window.AetheriaSolo&&items[q.item]?.sku&&!window.AetheriaMarket?.owns(items[q.item].sku))}
 function valid(){if(locked()||!q||!near(q)||D.realmAt(position.x,position.z))return false;let r=L.worldRect(q,D.ITEMS);return r&&L.validWorld(q,state().filter(p=>p.id!==editing),D.ITEMS,owner())&&(L.kindOf(q,D.ITEMS)==='roof'||!L.hit(r,{x:position.x,z:position.z,w:.65,d:.65}))&&!occupied(state().find(p=>p.id===editing))}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(local))}catch{api.notify('Lokaal opslaan niet mogelijk.')}}
 function action(type){const old=state().find(p=>p.id===editing),last=state().filter(p=>p.owner===owner()).at(-1),target=type==='worldUndo'?last:old;if(['worldRemove','worldUndo'].includes(type)&&(!target||!near(target)||occupied(target)))return;
 if(['worldBuild','worldMove'].includes(type)&&!valid())return;
 if(!window.AetheriaSolo){window.AetheriaChronicle.action(type,{x:q?.x,z:q?.z,item:q?.item,rot:q?.rot,key:editing});}
 else{if(type==='worldBuild'&&local.length<40)local.push({...q,id:crypto.randomUUID(),owner:'local'});else if(type==='worldMove'&&old)local[local.indexOf(old)]={...old,...q};else if(target)local.splice(local.indexOf(target),1);save()}
 editing=null;stamp='';render()
 }
 function render(){if(!open()||!position)return;const list=state(),mine=list.filter(p=>p.owner===owner()),lot=L.lotAt(position.x,position.z,9),ok=valid(),materials=window.AetheriaChronicle?.state()?.materials||0, sig=JSON.stringify([list,q,editing,ok,materials,lot?.name,Math.round(position.x),Math.round(position.z)]);if(sig===stamp)return;stamp=sig;
 $('worldBuildStatus').textContent=locked()?'Koop dit bouwplan in het Woonatelier.':!lot?'Reis naar een bouwgebied op het hoofdeiland.':ok?'Vrije plaats · groene preview':'Rood: bezet, te dichtbij, te ver of buiten de bouwgrond.';
 $('worldBuildCount').textContent=(window.AetheriaSolo?'Solo · creatief':materials+' materialen · gedeelde wereld')+' · '+mine.length+'/40';
 $('worldBuildPlace').disabled=!ok||(!editing&&(mine.length>=40||(!window.AetheriaSolo&&materials<items[q.item].cost)));$('worldBuildPlace').textContent=editing?'Verplaats':'Plaats in de wereld';
 $('worldBuildRemove').disabled=!editing||occupied(list.find(p=>p.id===editing));$('worldBuildUndo').disabled=!mine.length||!near(mine.at(-1))||occupied(mine.at(-1));
 $('worldBuildObjects').replaceChildren();for(const p of mine.filter(near)){const b=document.createElement('button');b.textContent=items[p.item].name+' · '+p.x+', '+p.z;b.onclick=()=>{editing=p.id;q={...p};$('worldBuildItem').value=p.item;stamp='';render()};$('worldBuildObjects').append(b)}
 }
 function init(a){api=a;items.forEach((v,i)=>{const o=document.createElement('option');o.value=i;o.textContent=v.name+' · '+v.cost+' mat.'+(v.sku?' · Woonatelier':'');$('worldBuildItem').append(o)});$('worldBuildItem').value=D.ITEMS.length;
 L.ALL_LOTS.forEach((l,i)=>{const o=document.createElement('option');o.value=i;o.textContent=l.name;$('worldBuildLot').append(o)});
 $('worldBuildClose').onclick=close;$('worldBuildTravel').onclick=()=>{const l=L.ALL_LOTS[+$('worldBuildLot').value];close();api.travel(l.x,l.z+l.d/2+2);api.notify('Bouwgebied · H om te bouwen')};
 $('worldBuildItem').onchange=()=>{if(q){q.item=+$('worldBuildItem').value;editing=null;render()}};
 document.querySelectorAll('[data-world-nudge]').forEach(b=>b.onclick=()=>{if(!q)return;let [x,z]=b.dataset.worldNudge.split(',').map(Number);q.x+=x;q.z+=z;render()});
 $('worldBuildRotate').onclick=()=>{if(q){q.rot=(q.rot+1)%4;render()}};$('worldBuildPlace').onclick=()=>action(editing?'worldMove':'worldBuild');$('worldBuildRemove').onclick=()=>action('worldRemove');$('worldBuildUndo').onclick=()=>action('worldUndo');
 addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 }
 function tick(p){position=p;if(open()&&D.realmAt(p.x,p.z))close();else if(performance.now()-lastUI>120){lastUI=performance.now();render()}}
 function boxes(p,B,renderFurniture,preview=false){let l=L.lotAt(p.x,p.z);if(!l)return;const y=l.y+.025,tint=preview?(valid()?'#81c99a':'#d87670'):null;const r=L.worldRect(p,D.ITEMS);
 const kind=L.kindOf(p,D.ITEMS),def=items[p.item];
 if(!L.isHouse(p,D.ITEMS)){
  const inside=state().some(h=>L.isHouse(h,D.ITEMS)&&L.withinHouse(p,h,D.ITEMS)),base=y+(inside?.09:0),c=[1,0,-1,0][p.rot],s=[0,1,0,-1][p.rot],b=(x,h,z,w,hh,d,k)=>B(p.x+x*c-z*s,base+h,p.z+x*s+z*c,p.rot%2?d:w,hh,p.rot%2?w:d,tint||k);
  if(p.item<D.ITEMS.length){renderFurniture(p,(x,y,z,w,h,d,c)=>B(x,y,z,w,h,d,tint||c),base);return}
  if(kind==='moonBed'){for(const x of [-.85,.85])for(const z of [-1.05,1.05]){b(x,0,z,.12,1.85,.12,'#8e7357');b(x,1.81,z,.2,.11,.2,'#d7bd81')}b(0,.15,0,1.8,.28,2.2,'#695344');b(0,.43,0,1.72,.22,2.1,'#e7d8c4');b(0,.64,.27,1.76,.10,1.54,def.color);for(const x of [-.42,.42])b(x,.65,-.8,.7,.14,.42,'#e9dfdb');b(0,1.78,0,1.95,.09,2.4,'#d6b77e');b(0,.43,-1.08,1.8,.85,.13,'#755f81')}
  if(kind==='starGarden'){b(0,0,0,1.9,.38,1.38,'#777d80');b(0,.36,0,1.7,.07,1.18,'#5b493d');for(let i=0;i<9;i++){let x=(i%3-1)*.52,z=(Math.floor(i/3)-1)*.38,h=.25+(i%3)*.10;b(x,.42,z,.055,h,.055,'#57946c');b(x,.42+h,z,.23,.08,.23,i%2?'#bca9f0':'#bdebd2');b(x,.50+h,z,.08,.06,.08,'#f8e6a8')}}
  if(kind==='celestialShelf'){b(0,0,-.39,1.9,1.95,.12,def.color);for(const x of [-.89,.89])b(x,0,0,.12,1.95,.84,'#675d6f');for(let j=0;j<4;j++){b(0,j*.48,0,1.85,.09,.84,'#957a60');for(let i=0;i<8;i++)b(-.72+i*.2,j*.48+.09,-.13,.14,.28+(i%3)*.05,.32,['#6a8c91','#9c7d91','#d4b28b'][i%3])}}
  if(kind==='farm'){b(0,0,0,3.98,.14,3.98,'#765840');for(let i=0;i<5;i++){b(-1.6+i*.8,.14,0,.40,.10,3.85,'#51412e');for(let j=0;j<5;j++)if(p.on){let z=-1.55+j*.76,x=-1.6+i*.8;b(x,.22,z,.07,.29,.07,'#52743e');b(x,.46,z,.23,.09,.19,'#9cc26b');b(x,.53,z,.12,.10,.12,'#d7ad5b')}}}
  if(kind==='orchard'){b(0,0,0,3.9,.12,3.9,'#708e57');for(const x of [-1,1])for(const z of [-1,1]){b(x,0,z,.19,1.75,.19,'#76563f');for(let j=0;j<5;j++){let a=j*1.257;b(x+Math.cos(a)*.35,1.35+(j%2)*.24,z+Math.sin(a)*.35,.76,.75,.73,'#557848');if(p.on)b(x+Math.cos(a)*.50,1.48,z+Math.sin(a)*.5,.15,.15,.15,'#cb7451')}}}
  if(kind==='stall'){b(0,0,0,2.9,.12,1.95,'#806247');for(let x of [-1.34,1.34])for(let z of [-.85,.85])b(x,0,z,.12,2.35,.12,'#8e6e4a');for(let i=0;i<9;i++)b(-1.4+i*.35,2.31,0,.36,.15,2.1,i%2?'#ead9af':'#a66e54');b(0,.1,.4,2.7,.76,.55,'#8e7351');for(let i=0;i<8;i++)b(-1.15+i*.32,.86,.43,.22,.21,.23,i%2?'#be9556':'#839b60')}
  if(kind==='grandPiano'){b(0,.67,0,1.86,.23,1.75,def.color);b(0,.91,-.4,1.86,.11,1.05,'#514957');for(let i=0;i<13;i++)b(-.82+i*.13,.91,.65,.105,.05,.40,'#eee8df');for(let i=0;i<9;i++)b(-.61+i*.14,.96,.53,.065,.055,.23,'#29282d');for(let x of [-.7,.7])for(let z of [-.65,.65])b(x,0,z,.12,.70,.12,'#5e4d44')}
  if(kind==='clock'){b(0,0,0,.56,1.82,.38,'#806447');b(0,1.72,.05,.65,.49,.42,'#967855');b(0,1.80,.28,.40,.34,.025,'#e1d3af');b(0,1.9,.31,.025,.13,.025,'#3b3b38');b(.07,1.91,.31,.14,.025,.025,'#3b3b38')}
  if(kind==='displayCase'){for(let x of [-.92,.92])b(x,0,0,.10,2.0,.90,'#737d75');for(let i=0;i<5;i++){b(0,i*.47,0,1.85,.08,.88,'#729798');for(let j=0;j<4;j++)b(-.62+j*.40,i*.47+.08,0,.17,.22,.17,['#bfbc95','#a6d0cc','#b59bbd'][j%3])}}
  if(kind==='wall')b(0,0,0,4,2.6,.24,def.color);
  if(kind==='door'||kind==='window'){for(let x of [-1.46,1.46])b(x,0,0,1.08,2.6,.24,'#c7ab83');b(0,2.18,0,1.84,.42,.24,'#b98e62');if(kind==='window'){b(0,0,0,1.84,1.0,.24,'#c7ab83');if(!p.on){b(0,1,0,1.84,1.18,.08,'#7faab3');b(0,1,0,.1,1.18,.12,'#8f7657')}}else if(!p.on)b(0,0,0,1.72,2.16,.14,'#745539');else b(-.88,0,.86,.14,2.16,1.72,'#745539')}
  if(kind==='roof'){if(B.face)window.AetheriaArtisan.roof({x:p.x,y:base,z:p.z,w:4,d:4,rot:p.rot,base:2.6,rise:.95,color:def.color,emit:(v,color,surface)=>B.face(v,tint||color,surface)});else for(let j=0;j<7;j++)b(0,2.6+j*.11,0,4.5-j*.6,.14,4.5,def.color)}
  if(kind==='fire'){for(let i=0;i<8;i++){let a=i*Math.PI/4;b(Math.cos(a)*.67,0,Math.sin(a)*.67,.31,.2,.31,def.sku?def.color:'#8c8f82')}for(let i=0;i<3;i++)b(0,.1,0,1-i*.25,.15,.26,'#73503a');if(p.on){b(0,.25,0,.36,.52,.36,'#ffb04e');b(0,.3,0,.22,.35,.22,'#fff0a0')}}
  if(kind==='lamp'){b(0,0,0,.12,1.55,.12,'#71634f');b(0,1.42,0,.40,.32,.40,p.on?(def.sku?def.color:'#ffdc83'):'#70817f');b(0,1.75,0,.48,.12,.48,'#806c52')}
  if(kind==='rug'){b(0,.01,0,1.95,.025,1.95,def.color);for(let i of [-1,1]){b(i*.85,.04,0,.08,.008,1.95,'#d7c3ad');b(0,.04,i*.85,1.95,.008,.08,'#d7c3ad')}}
  if(kind==='sofa'){b(0,0,0,2.9,.45,.9,'#80624c');b(0,.45,0,2.7,.18,.88,def.color);b(0,.56,-.39,2.9,.45,.18,def.color);for(let i of [-1,1])b(i*1.35,.46,0,.2,.32,.9,def.color)}
  if(kind==='cupboard'){b(0,0,0,1.85,1.96,.83,def.color);for(let i of [-1,1]){b(i*.45,.09,.43,.83,1.8,.075,'#9b795a');b(i*.09,1,.49,.055,.14,.05,'#e4be85')}}
  if(kind==='pergola'){for(let i of [-1,1])for(let j of [-1,1])b(i*1.35,0,j*1.35,.18,2.4,.18,def.color);for(let i=0;i<6;i++)b(-1.35+i*.54,2.35,0,.13,.16,3,def.color)}
  if(kind==='dining'){b(0,.77,0,1.4,.12,1.4,def.color);for(let i of [-1,1])for(let j of [-1,1])b(i*.55,0,j*.55,.14,.77,.14,'#795a43');for(let i of [-1,1]){b(i*1.1,.4,0,.7,.12,.65,def.color);b(i*1.4,.49,0,.13,.5,.65,'#84664e')}}
  return
 }
 const c=[1,0,-1,0][p.rot],s=[0,1,0,-1][p.rot],b=(x,h,z,w,hh,d,k)=>B(p.x+x*c-z*s,y+h,p.z+x*s+z*c,p.rot%2?d:w,hh,p.rot%2?w:d,tint||k);
 b(0,-.055,0,def.w,.145,def.d,'#8f8271');b(0,.09,0,def.w-.25,.025,def.d-.24,'#b58e65');
 for(let i=0;i<Math.floor(def.w/.5);i++)b(-def.w/2+.25+i*.5,.115,0,.022,.006,def.d-.25,'#816445');
 for(const w of L.houseWalls(p,D.ITEMS))B(w.x,y+.115,w.z,w.w,2.52,w.d,tint||'#e4d3b1');if(B.face)window.AetheriaArtisan.facade({x:p.x,y,z:p.z,w:def.w,d:def.d,rot:p.rot,index:p.item,sideWindows:true,emit:(v,color,surface)=>B.face(v,tint||color,surface)});
 for(const side of [-1,1]){b(side*(def.w/2-.19),.17,0,.09,.16,def.d-.44,'#987450');b(side*(def.w/2-.19),2.43,0,.09,.13,def.d-.44,'#987450');for(let j=0;j<3;j++){let zz=-def.d*.32+j*def.d*.32;b(side*(def.w/2-.17),.30,zz,.07,2.12,.11,'#846347')}}
 for(let x of [-def.w/2+.16,def.w/2-.16])for(let z of [-def.d/2+.18,def.d/2-.18])b(x,.1,z,.24,2.65,.24,'#765139');
 b(0,2.16,def.d/2-.11,1.8,.47,.22,'#ac825b');for(let x of [-.88,.88])b(x,.12,def.d/2-.10,.15,2.18,.19,'#77553b');
 for(let x of [-1.9,1.9]){b(x,1.1,def.d/2+.02,1.05,.86,.06,'#bda37d');b(x,1.09,def.d/2+.06,.055,.9,.085,'#836146');b(x,1.50,def.d/2+.06,1.08,.055,.085,'#836146')}
 // Scaled foundation, facade siding, window trim, roof fascia.
 for(let i=0;i<Math.floor(def.w/.38);i++){const x=-def.w/2+.24+i*.38;b(x,.15,-def.d/2-.012,.028,2.4,.035,'#b8a78d')}
 for(const x of [-1.9,1.9]){b(x,.99,def.d/2+.09,1.2,.10,.16,'#a58a66');b(x,2.00,def.d/2+.09,1.2,.10,.16,'#a58a66');for(const off of [-.57,.57])b(x+off,1.06,def.d/2+.09,.07,.94,.13,'#9b7958')}
 b(0,2.57,def.d/2+.07,def.w+.15,.14,.22,'#896849');b(0,2.57,-def.d/2-.07,def.w+.15,.14,.22,'#896849');
 const inside=position&&Math.abs(position.x-p.x)<r.w/2+.12&&Math.abs(position.z-p.z)<r.d/2+.12;
 if(kind==='manorCastle'){for(const w of L.houseWalls(p,D.ITEMS))B(w.x,y+2.55,w.z,w.w,1.9,w.d,tint||'#939b96');for(const x of [-4.25,4.25])for(const z of [-3.75,3.75]){b(x,0,z,1.4,5.9,1.4,'#a1a39a');for(let j=0;j<4;j++)b(x+(j%2-.5)*.8,5.9,z+(Math.floor(j/2)-.5)*.8,.34,.55,.34,'#c9c6b3')}for(let i=0;i<10;i++){b(-4.5+i,4.45,4.38,.55,.58,.45,'#adb1a6');b(-4.5+i,4.45,-4.38,.55,.58,.45,'#adb1a6')}if(!inside||preview){b(0,4.45,0,10,.21,9,'#6e786f');if(B.face)window.AetheriaArtisan.roof({x:p.x,y,z:p.z,w:6.1,d:5.8,rot:p.rot,base:4.65,rise:2.45,color:'#67646b',emit:(v,color,surface)=>B.face(v,tint||color,surface)});else for(let i=0;i<9;i++)b(0,4.65+i*.28,0,6.1-i*.61,.32,5.8,'#67646b')}b(0,.1,-3.3,1.9,.16,.9,'#9c7857');b(0,.27,-3.3,1.9,.65,.9,'#826444');}
 else if(kind==='towerHouse'){
  const upstairs=position&&position.y>y+1.8;if(!inside||upstairs||preview){b(-.7,2.72,0,def.w-1.4,.17,def.d,'#9b7a56');b(3.3,2.72,-2.65,1.4,.17,.7,'#9b7a56');b(0,2.72,def.d/2+.35,def.w,.17,.7,'#926d4d');b(0,2.89,def.d/2+.65,def.w,.68,.12,'#936d4f');
  for(const w of L.houseWalls(p,D.ITEMS))B(w.x,y+2.89,w.z,w.w,2.5,w.d,tint||'#d1c5a9');}
  for(let i=0;i<10;i++)b(3.0,.12+i*.27,2.2-i*.45,1.25,.25,.49,'#987450');
  if(!inside||preview){if(B.face)window.AetheriaArtisan.roof({x:p.x,y,z:p.z,w:def.w,d:def.d,rot:p.rot,base:5.39,rise:1.55,color:'#526d69',emit:(v,color,surface)=>B.face(v,tint||color,surface)});else for(let i=0;i<9;i++)b(0,5.39+i*.14,0,def.w+.45-i*.46,.18,def.d+.45,'#6e594b');}
 }else if(!inside||preview){if(B.face)window.AetheriaArtisan.roof({x:p.x,y,z:p.z,w:def.w,d:def.d,rot:p.rot,color:kind==='shop'?'#98634c':kind==='cafe'?'#657d61':'#746052',emit:(v,color,surface)=>B.face(v,tint||color,surface)});else for(let i=0;i<9;i++)b(0,2.62+i*.14,0,6.45-i*.46,.18,5.45,'#76594a');b(1.7,2.72,-1.2,.58,1.32,.56,'#8a837c');b(1.7,4.04,-1.2,.72,.15,.70,'#69615b')}
 if(kind==='shop'||kind==='cafe'){b(0,2.34,2.68,3.0,.35,.12,kind==='shop'?'#6c9b8b':'#b77f68');for(let i=0;i<7;i++)b(-1.5+i*.5,2.07,2.92,.25,.24,.70,i%2?'#f0dfc0':def.color);b(1.6,.13,-1.1,1.8,.9,.65,'#936f52');b(1.6,1.03,-1.1,1.9,.1,.76,'#c6ab83')}

 }
 function renderWorld(B,f){if(!position||D.realmAt(position.x,position.z))return;let now=performance.now();if(now-lastDraw>90||!drawKey){lastDraw=now;let list=state().filter(p=>D.near(position,p,75)),key=JSON.stringify([list,Math.round(position.x*2),Math.round(position.z*2),Math.round(position.y*2),open()?q:null,editing]);if(key!==drawKey){drawKey=key;drawCache=[];drawFaces=[];let push=(...v)=>drawCache.push(v);if(B.face)push.face=(...v)=>drawFaces.push(v);for(const p of list){if(p.id!==editing||!open())boxes(p,push,f)}if(open()&&q&&L.lotAt(q.x,q.z))boxes(q,push,f,true)}}for(const v of drawCache)B(...v);if(B.face)for(const v of drawFaces)B.face(...v)}
 function blocks(x,z,nx,nz){return state().some(p=>{
 if(L.kindOf(p,D.ITEMS)==='towerHouse'&&position&&position.y>L.lotAt(p.x,p.z).y+2.35){const c=[1,0,-1,0][p.rot],s=[0,1,0,-1][p.rot],loc=(a,b)=>{let dx=a-p.x,dz=b-p.z;return [dx*c+dz*s,-dx*s+dz*c]},[u,v]=loc(x,z),[nu,nv]=loc(nx,nz);if(Math.abs(u)<4&&v>-3&&v<3.66&&(Math.abs(nu)>3.78||nv< -2.78||nv>3.42))return true}
if(L.isHouse(p,D.ITEMS))return L.houseWalls(p,D.ITEMS).some(r=>window.AetheriaPlacement.blocks(r,x,z,nx,nz));const k=L.kindOf(p,D.ITEMS);if(['roof','rug','pergola'].includes(k))return false;if(k==='door'&&p.on){let c=[1,0,-1,0][p.rot],s=[0,1,0,-1][p.rot];return [-1.46,1.46].some(v=>window.AetheriaPlacement.blocks({x:p.x+v*c,z:p.z+v*s,w:p.rot%2?.24:1.08,d:p.rot%2?1.08:.24},x,z,nx,nz))}return window.AetheriaPlacement.blocks(L.worldRect(p,D.ITEMS),x,z,nx,nz)})}
 function floorHeight(x,z,base,py){for(const p of state()){if(L.kindOf(p,D.ITEMS)!=='towerHouse')continue;const c=[1,0,-1,0][p.rot],s=[0,1,0,-1][p.rot],dx=x-p.x,dz=z-p.z,u=dx*c+dz*s,v=-dx*s+dz*c;if(Math.abs(u)>3.8||v< -2.85||v>3.64)continue;const y=L.lotAt(p.x,p.z).y+.14;if(u>2.32&&v>-2.55&&v<2.5)return Math.max(base,y+Math.max(0,Math.min(2.7,(2.5-v)*.58)));if(Number.isFinite(py)&&py>y+2.35)return Math.max(base,y+2.76);return v<=2.85?Math.max(base,y):base}return base}
 function toggleTarget(p){return state().find(o=>o.owner===owner()&&L.togglable(o,D.ITEMS)&&D.near(p,o,L.kindOf(o,D.ITEMS)==='manorCastle'?4.8:3.0))}
 function businessTarget(p){return state().find(o=>['shop','cafe','stall'].includes(L.kindOf(o,D.ITEMS))&&D.near(p,o,2.1))}
 function interact(p){const o=toggleTarget(p);if(!o){const b=businessTarget(p);if(!b)return false;if(window.AetheriaSolo){p.emote='sit';p.emoteAge=0;api.notify(L.kindOf(b,D.ITEMS)==='cafe'?'Thee geserveerd · neem even rust':'Welkom in de winkel · bekijk de decoratie')}else{window.AetheriaChronicle.action('worldBusiness',{key:b.id});if(['shop','stall'].includes(L.kindOf(b,D.ITEMS)))$('marketOpen')?.click()}return true}if(window.AetheriaSolo){const k=L.kindOf(o,D.ITEMS);if(['farm','orchard'].includes(k)){if(!o.on){o.on=true;o.plantedAt=Date.now();api.notify('Geplant · oogst na 60 seconden')}else if(Date.now()-(o.plantedAt||0)>=60000){o.on=false;api.notify('Oogst verzameld')}else api.notify('Je gewassen groeien nog.')}else{o.on=!o.on;api.notify(k==='manorCastle'?(o.on?'Geheime deur open':'Geheime deur dicht'):(o.on?'Geactiveerd':'Uitgeschakeld'))}save()}else window.AetheriaChronicle.action('worldToggle',{key:o.id});return true}
 function prompt(p){let o=toggleTarget(p);return o?'F · '+items[o.item].name+' ('+(['farm','orchard'].includes(L.kindOf(o,D.ITEMS))?(o.on?'oogst':'plant'):o.on?'sluit / uit':'open / aan')+')':businessTarget(p)?'F · Bezoek zaak':''}
 function lights(p){return state().filter(q=>q.on&&['lamp','fire'].includes(L.kindOf(q,D.ITEMS))&&D.near(p,q,26)).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).map(q=>({x:q.x,z:q.z,y:L.lotAt(q.x,q.z).y+(L.kindOf(q,D.ITEMS)==='lamp'?1.65:.65),fire:L.kindOf(q,D.ITEMS)==='fire'}))}
 return {show,close,init,tick,renderWorld,blocks,interact,prompt,floorHeight,lights};
})();
