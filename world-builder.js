'use strict';
window.AetheriaWorldBuilder=(()=>{
 const D=window.AetheriaRealmsData,L=window.AetheriaWorldLots,$=id=>document.getElementById(id),items=[...D.ITEMS,L.HOUSE],owner=()=>window.AetheriaSolo?'local':window.AetheriaAccount?.account?.code,KEY='aetheria-mainland-builds-v1';
 let api,position,q,editing,local,stamp='';
 function load(){if(local)return local;local=[];try{for(const p of JSON.parse(localStorage.getItem(KEY)||'[]').slice(0,40)){if(typeof p.id==='string'&&L.validWorld(p,local,D.ITEMS,'local'))local.push({...p,owner:'local'})}}catch{}return local}
 function state(){return window.AetheriaSolo?load():window.AetheriaChronicle?.state()?.worldBuilds||[]}
 function open(){return $('worldBuildPanel')?.classList.contains('show')}
 function close(){ $('worldBuildPanel')?.classList.remove('show');q=null;editing=null;stamp=''}
 function show(){if(!position||D.realmAt(position.x,position.z)||!document.body.classList.contains('playing'))return;if(open())return close();document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show'));$('worldBuildPanel').classList.add('show');q={item:+$('worldBuildItem').value,rot:0,x:Math.round(position.x),z:Math.round(position.z-5)};editing=null;stamp='';render()}
 function near(p){return D.near(position,p,9)}
 function occupied(p){return p?.item===D.ITEMS.length&&state().some(v=>v!==p&&L.withinHouse(v,p,D.ITEMS))}
 function valid(){if(!q||!near(q)||D.realmAt(position.x,position.z))return false;let r=L.worldRect(q,D.ITEMS);return r&&L.validWorld(q,state().filter(p=>p.id!==editing),D.ITEMS,owner())&&!L.hit(r,{x:position.x,z:position.z,w:.65,d:.65})&&!occupied(state().find(p=>p.id===editing))}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(local))}catch{api.notify('Lokaal opslaan niet mogelijk.')}}
 function action(type){const old=state().find(p=>p.id===editing),last=state().filter(p=>p.owner===owner()).at(-1),target=type==='worldUndo'?last:old;if(['worldRemove','worldUndo'].includes(type)&&(!target||!near(target)||occupied(target)))return;
 if(['worldBuild','worldMove'].includes(type)&&!valid())return;
 if(!window.AetheriaSolo){window.AetheriaChronicle.action(type,{x:q?.x,z:q?.z,item:q?.item,rot:q?.rot,key:editing});}
 else{if(type==='worldBuild'&&local.length<40)local.push({...q,id:crypto.randomUUID(),owner:'local'});else if(type==='worldMove'&&old)local[local.indexOf(old)]={...old,...q};else if(target)local.splice(local.indexOf(target),1);save()}
 editing=null;stamp='';render()
 }
 function render(){if(!open()||!position)return;const list=state(),mine=list.filter(p=>p.owner===owner()),lot=L.lotAt(position.x,position.z,9),ok=valid(),materials=window.AetheriaChronicle?.state()?.materials||0, sig=JSON.stringify([list,q,editing,ok,materials,lot?.name,Math.round(position.x),Math.round(position.z)]);if(sig===stamp)return;stamp=sig;
 $('worldBuildStatus').textContent=!lot?'Reis naar een bouwgebied op het hoofdeiland.':ok?'Vrije plaats · groene preview':'Rood: bezet, te dichtbij, te ver of buiten de bouwgrond.';
 $('worldBuildCount').textContent=(window.AetheriaSolo?'Solo · creatief':materials+' materialen · gedeelde wereld')+' · '+mine.length+'/40';
 $('worldBuildPlace').disabled=!ok||(!editing&&(mine.length>=40||(!window.AetheriaSolo&&materials<items[q.item].cost)));$('worldBuildPlace').textContent=editing?'Verplaats':'Plaats in de wereld';
 $('worldBuildRemove').disabled=!editing||occupied(list.find(p=>p.id===editing));$('worldBuildUndo').disabled=!mine.length||!near(mine.at(-1))||occupied(mine.at(-1));
 $('worldBuildObjects').replaceChildren();for(const p of mine.filter(near)){const b=document.createElement('button');b.textContent=items[p.item].name+' · '+p.x+', '+p.z;b.onclick=()=>{editing=p.id;q={...p};$('worldBuildItem').value=p.item;stamp='';render()};$('worldBuildObjects').append(b)}
 }
 function init(a){api=a;items.forEach((v,i)=>{const o=document.createElement('option');o.value=i;o.textContent=v.name+' · '+v.cost+' mat.';$('worldBuildItem').append(o)});$('worldBuildItem').value=D.ITEMS.length;
 L.LOTS.forEach((l,i)=>{const o=document.createElement('option');o.value=i;o.textContent=l.name;$('worldBuildLot').append(o)});
 $('worldBuildClose').onclick=close;$('worldBuildTravel').onclick=()=>{const l=L.LOTS[+$('worldBuildLot').value];close();api.travel(l.x,l.z+l.d/2+2);api.notify('Bouwgebied · H om te bouwen')};
 $('worldBuildItem').onchange=()=>{if(q){q.item=+$('worldBuildItem').value;editing=null;render()}};
 document.querySelectorAll('[data-world-nudge]').forEach(b=>b.onclick=()=>{if(!q)return;let [x,z]=b.dataset.worldNudge.split(',').map(Number);q.x+=x;q.z+=z;render()});
 $('worldBuildRotate').onclick=()=>{if(q){q.rot=(q.rot+1)%4;render()}};$('worldBuildPlace').onclick=()=>action(editing?'worldMove':'worldBuild');$('worldBuildRemove').onclick=()=>action('worldRemove');$('worldBuildUndo').onclick=()=>action('worldUndo');
 addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 }
 function tick(p){position=p;if(open()&&D.realmAt(p.x,p.z))close();else render()}
 function boxes(p,B,renderFurniture,preview=false){let l=L.lotAt(p.x,p.z);if(!l)return;const y=l.y+.025,tint=preview?(valid()?'#81c99a':'#d87670'):null;const r=L.worldRect(p,D.ITEMS);
 if(p.item!==D.ITEMS.length){let inside=state().some(h=>h.item===D.ITEMS.length&&L.withinHouse(p,h,D.ITEMS));renderFurniture(p,(x,y,z,w,h,d,c)=>B(x,y,z,w,h,d,tint||c),y+(inside?.09:0));return}
 const c=[1,0,-1,0][p.rot],s=[0,1,0,-1][p.rot],b=(x,h,z,w,hh,d,k)=>B(p.x+x*c-z*s,y+h,p.z+x*s+z*c,p.rot%2?d:w,hh,p.rot%2?w:d,tint||k);
 b(0,-.055,0,6,.145,5,'#8f8271');b(0,.09,0,5.75,.025,4.76,'#b58e65');
 for(let i=0;i<11;i++)b(-2.5+i*.5,.115,0,.022,.006,4.75,'#816445');
 for(const w of L.houseWalls(p))B(w.x,y+.115,w.z,w.w,2.52,w.d,tint||'#e4d3b1');
 for(let x of [-2.84,2.84])for(let z of [-2.32,2.32])b(x,.1,z,.24,2.65,.24,'#765139');
 b(0,2.16,2.39,1.8,.47,.22,'#ac825b');for(let x of [-.88,.88])b(x,.12,2.4,.15,2.18,.19,'#77553b');
 for(let x of [-1.9,1.9]){b(x,1.1,2.52,1.05,.86,.06,'#71969f');b(x,1.09,2.56,.055,.9,.085,'#836146');b(x,1.50,2.56,1.08,.055,.085,'#836146')}
 const inside=position&&Math.abs(position.x-p.x)<r.w/2+.12&&Math.abs(position.z-p.z)<r.d/2+.12;
 if(!inside||preview){for(let i=0;i<9;i++)b(0,2.62+i*.14,0,6.45-i*.46,.18,5.45,'#76594a');b(0,3.88,0,.48,.14,5.56,'#5e4d43');b(1.7,2.72,-1.2,.58,1.32,.56,'#8a837c');b(1.7,4.04,-1.2,.72,.15,.70,'#69615b')}
 }
 function renderWorld(B,f){if(!position||D.realmAt(position.x,position.z))return;for(const p of state()){if(D.near(position,p,75))boxes(p,B,f)}if(open()&&q&&L.lotAt(q.x,q.z))boxes(q,B,f,true)}
 function blocks(x,z,nx,nz){return state().some(p=>{if(p.item===D.ITEMS.length)return L.houseWalls(p).some(r=>window.AetheriaPlacement.blocks(r,x,z,nx,nz));return window.AetheriaPlacement.blocks(L.worldRect(p,D.ITEMS),x,z,nx,nz)})}
 return {show,close,init,tick,renderWorld,blocks};
})();
