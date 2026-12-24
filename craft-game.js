'use strict';
window.AetheriaCraft=(()=>{
 const C=window.AetheriaCraftData,D=window.AetheriaRealmsData,$=id=>document.getElementById(id);
 let api,pos,selected='hand',local=null,lastRender='',lastUI=0;
 const KEY='aetheria-craft-solo-v1';
 function solo(){if(local)return local;local={craft:C.freshCraft(),materials:0};try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&v.craft?.bag&&v.craft?.tools&&v.craft?.cooldowns){for(const k of Object.keys(local.craft.bag))if(Number.isInteger(v.craft.bag[k]))local.craft.bag[k]=Math.max(0,Math.min(999,v.craft.bag[k]));for(const k of Object.keys(local.craft.tools))local.craft.tools[k]=v.craft.tools[k]===true;for(const n of C.RESOURCE_NODES){const t=v.craft.cooldowns[n.id];if(Number.isFinite(t))local.craft.cooldowns[n.id]=Math.min(Date.now()+25000,t)}local.materials=Math.max(0,Math.min(10000,Number(v.materials)||0))}}catch{}return local}
 function state(){return window.AetheriaSolo?solo():window.AetheriaChronicle?.state()}
 function bag(){return state()?.craft||C.freshCraft()}
 function nearby(p=pos){if(!p)return null;const realm=D.realmAt(p.x,p.z)?.id||'main',now=Date.now(),cool=bag().cooldowns;return C.RESOURCE_NODES.filter(n=>(n.realm||'main')===realm&&Math.hypot(n.x-p.x,n.z-p.z)<=2.9).sort((a,b)=>Number((cool[a.id]||0)>now)-Number((cool[b.id]||0)>now)||Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||null}
 function nearest(p=pos){if(!p)return null;const realm=D.realmAt(p.x,p.z)?.id||'main';return C.RESOURCE_NODES.filter(n=>(n.realm||'main')===realm).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||null}
 function notify(t){$('craftStatus').textContent=t;api?.notify(t)}
 function act(type,key){if(!state()){notify('Wacht op de multiplayerverbinding.');return}if(window.AetheriaSolo){const r=C.craftingAction(solo(),{type,key,tool:selected},pos,D.realmAt(pos?.x,pos?.z)?.id||'main',Date.now());try{localStorage.setItem(KEY,JSON.stringify(local))}catch{}notify(r.note)}else{if(window.AetheriaChronicle.take()){notify('Wacht op de vorige actie.');return}window.AetheriaChronicle.action(type,{key,tool:selected});$('craftStatus').textContent='Wordt opgeslagen…'}lastRender='';render()}
 function interact(p){const n=nearby(p);if(!n)return false;act('gather',n.id);return true}
 function prompt(p){const n=nearby(p);if(!n)return '';const time=Math.ceil(((bag().cooldowns[n.id]||0)-Date.now())/1000);const verb=n.natural?n.type==='resin'?'Hars van boom verzamelen':'Hout van boom verzamelen':n.type==='stone'?'Steen verzamelen':n.type==='ore'?'Erts uithakken':C.RESOURCE_NAMES[n.type]+' verzamelen';return time>0?'F · '+C.RESOURCE_NAMES[n.type]+' · opnieuw beschikbaar ('+time+'s)':'F · '+verb}
 function show(force=false){if(!document.body.classList.contains('playing'))return;const panel=$('craftPanel'),open=panel.classList.contains('show');document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show'));if(!open||force===true){panel.classList.add('show');lastRender='';render()}}
 function choose(tool){if(!document.body.classList.contains('playing'))return;if(tool==='build'){if(pos&&D.realmAt(pos.x,pos.z)){notify('Bouwen kan op het hoofdeiland.');return}window.AetheriaWorldBuilder.show();return}if(tool==='craft'){show();return}if(tool!=='hand'&&!bag().tools[tool]){show(true);notify('Maak dit gereedschap in het atelier.');return}selected=tool;lastRender='';render()}
 function render(){const s=bag(),n=nearest(),d=n&&pos?Math.round(Math.hypot(n.x-pos.x,n.z-pos.z)):null,pending=!window.AetheriaSolo&&!!window.AetheriaChronicle?.take(),signature=JSON.stringify([s.bag,s.tools,selected,state()?.materials,pending,n?.id,d]);if(signature===lastRender)return;lastRender=signature;
  for(const [k,v] of Object.entries(s.bag))$('craftCount-'+k).textContent=v;
  $('craftMaterials').textContent=(state()?.materials||0)+' bouwmaterialen'+(window.AetheriaSolo?' · solo creatief':'');
  $('craftNearby').textContent=n?'Dichtstbijzijnde bron: '+C.RESOURCE_NAMES[n.type]+' · '+d+' m · '+['N','NO','O','ZO','Z','ZW','W','NW'][((Math.round(Math.atan2(n.x-pos.x,-(n.z-pos.z))/(Math.PI/4))%8)+8)%8]:'Geen verzamelbron in dit gebied.';
  for(const b of document.querySelectorAll('[data-craft-slot]')){const k=b.dataset.craftSlot;b.setAttribute('aria-pressed',String(k===selected));b.classList.toggle('locked',k==='axe'&&!s.tools.axe||k==='pick'&&!s.tools.pick)}
  for(const r of C.CRAFT_RECIPES){const b=$('recipe-'+r.id);b.disabled=pending||!!(r.tool&&s.tools[r.tool])||Object.entries(r.cost).some(([k,v])=>s.bag[k]<v);b.textContent=r.tool&&s.tools[r.tool]?'Gemaakt':'Maak'}
 }
 function init(a){api=a;for(const r of C.CRAFT_RECIPES){const card=document.createElement('article'),title=document.createElement('strong'),desc=document.createElement('p'),price=document.createElement('small'),b=document.createElement('button');title.textContent=r.name;desc.textContent=r.desc;price.textContent=Object.entries(r.cost).map(([k,v])=>v+' '+C.RESOURCE_NAMES[k].toLowerCase()).join(' · ');b.id='recipe-'+r.id;b.textContent='Maak';b.onclick=()=>act('craft',r.id);card.append(title,desc,price,b);$('craftRecipes').append(card)}$('craftClose').onclick=show;for(const b of document.querySelectorAll('[data-craft-slot]'))b.onclick=()=>choose(b.dataset.craftSlot);addEventListener('keydown',e=>{if(e.repeat||!document.body.classList.contains('playing')||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||!$('nativeAuth').hidden)return;const k=e.key.toLowerCase(),slot={'1':'hand','2':'axe','3':'pick','4':'build','5':'craft','i':'craft'}[k];if(slot){e.preventDefault();choose(slot)}if(k==='escape')$('craftPanel').classList.remove('show')});render()}
 function tick(p,now){pos=p;if(!bag().tools[selected]&&selected!=='hand')selected='hand';if(now-lastUI>200){lastUI=now;render()}}
 const resourceGeometry=new WeakMap();
 function renderWorld(B,G){if(!pos)return;const realm=D.realmAt(pos.x,pos.z)?.id||'main',s=bag(),now=Date.now();let cache=resourceGeometry.get(G);if(!cache){cache=new Map();resourceGeometry.set(G,cache)}
  for(const n of C.RESOURCE_NODES){if((n.realm||'main')!==realm||Math.hypot(n.x-pos.x,n.z-pos.z)>34)continue;const cool=(s.cooldowns[n.id]||0)>now,key=n.id+':'+Number(cool)+':'+Number(!!B.face);let model=cache.get(key);
   if(!model){model={boxes:[],faces:[]};const sink=(...args)=>model.boxes.push(args);if(B.face)sink.face=(...args)=>model.faces.push(args);renderNode(sink,G,n,cool);cache.set(key,model)}
   for(const args of model.boxes)B(...args);if(B.face)for(const args of model.faces)B.face(...args);
  }
 }
 function renderNode(B,G,n,cool){const y=G.height(n.x,n.z);const b=(x,h,z,w,hh,d,c)=>B(n.x+x,G.height(n.x+x,n.z+z)+h,n.z+z,w,hh,d,c);
  if(n.natural){if(!cool){const resin=n.type==='resin';for(let i=0;i<3;i++){const a=i*2.39+1,x=Math.sin(a)*.64,z=Math.cos(a)*.64;b(x,0,z,.17,.08,.20,resin?'#b77f36':'#ac8960')}}return;}
  if(['herb','berry','shell','clay'].includes(n.type)){window.AetheriaResourceModels?.draw(B,G,n,cool);return;}
  if(n.type==='wood'){b(0,0,0,1.35,.17,.7,'#78553e');if(!cool){for(let i=0;i<3;i++){b(0,.17+i*.06,(i-1)*.25,1.25,.25,.23,'#73543c');b(.62,.17+i*.06,(i-1)*.25,.055,.23,.22,'#c7ac82')}b(-.51,.45,.04,.17,.18,.17,'#b99b71')}}
  else if(n.type==='fiber'){for(let i=0;i<(cool?2:8);i++){let a=i*2.4,r=.12+.055*i;b(Math.sin(a)*r,0,Math.cos(a)*r,.055,.32+(i%3)*.10,.055,'#71916b');b(Math.sin(a)*r,.30+(i%3)*.10,Math.cos(a)*r,.16,.07,.095,'#d7c484')}}
  else {const crystal=n.type==='crystal',ore=n.type==='ore',col=crystal?'#9ae4ed':ore?'#aa8051':'#8c9696',size=crystal?.48:ore?.84:.76;for(let i=0;i<(cool?1:4);i++){const h=cool?.15:crystal?.46+i*.18:.28+i*.105,x=(i%2-.5)*size,z=(Math.floor(i/2)-.5)*size;if(B.face){
    const r=size*.44,turn=i*1.71,material=crystal&&!cool?'glowCrystal':'limestone';
    const ring=(radius,level,shift=0)=>Array.from({length:6},(_,j)=>{const a=turn+j*Math.PI/3,rr=radius*(.86+.14*Math.sin(j*3.1+i));return [n.x+x+Math.cos(a)*rr+shift,y+level,n.z+z+Math.sin(a)*rr]});
    const anchored=(points,level)=>points.map(p=>[p[0],G.height(p[0],p[2])+level,p[2]]);const bottom=anchored(ring(r,0),0),shoulder=anchored(ring(r*(crystal?.88:1),h*(crystal?.68:.45),r*.12),h*(crystal?.68:.45)),top=anchored(ring(r*(crystal?.12:.56),h,r*.24),h);
    for(let j=0;j<6;j++){let k=(j+1)%6;B.face([bottom[j],shoulder[j],shoulder[k]],j%2?col:'#78939a',material);B.face([bottom[j],shoulder[k],bottom[k]],j%2?col:'#78939a',material);B.face([shoulder[j],top[j],top[k]],j%2?'#aab5ae':col,material);B.face([shoulder[j],top[k],shoulder[k]],j%2?'#aab5ae':col,material)}
    for(let j=1;j<5;j++)B.face([top[0],top[j+1],top[j]],crystal?'#c3edf0':'#b0b7ad',material);
   }else b(x,0,z,size*.7,h,size*.7,col)}}
 }
 return {init,tick,interact,prompt,renderWorld,show,response(note){$('craftStatus').textContent=note;lastRender='';render()}};
})();
