'use strict';
window.AetheriaMap=(()=>{
 let zoom=1,center=null,drag=null,region='',selected=null,marks=[],last=null,terrain=null,api;
 const $=id=>document.getElementById(id),D=()=>window.AetheriaRealmsData,C=()=>window.AetheriaChronicleData,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function setup(a){api=a;const c=$('map');c.width=720;c.height=560;
  const adjust=f=>{zoom=clamp(zoom*f,.8,4);if(last)draw(...last)};
  $('mapPlus').onclick=()=>adjust(1.25);$('mapMinus').onclick=()=>adjust(.8);$('mapCenter').onclick=()=>{zoom=1;center=null;if(last)draw(...last)};
  c.addEventListener('wheel',e=>{e.preventDefault();adjust(e.deltaY<0?1.18:.85)},{passive:false});
  const point=e=>{let b=c.getBoundingClientRect();return {x:(e.clientX-b.left)*c.width/b.width,y:(e.clientY-b.top)*c.height/b.height}};
  c.addEventListener('pointerdown',e=>{drag={...point(e),center:{...center},moved:false};c.setPointerCapture?.(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(!drag||!last)return;let p=point(e),dx=p.x-drag.x,dy=p.y-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(drag.moved){let k=scale(last[2]);center={x:drag.center.x-dx/k,z:drag.center.z-dy/k};draw(...last)}});
  c.addEventListener('pointerup',e=>{if(!drag)return;let p=point(e),moved=drag.moved;drag=null;if(moved)return;selected=marks.filter(q=>Math.hypot(q.px-p.x,q.py-p.y)<17).sort((a,b)=>Math.hypot(a.px-p.x,a.py-p.y)-Math.hypot(b.px-p.x,b.py-p.y))[0]||null;if(!selected&&window.AetheriaOwner?.isOwner()){const k=scale(last[2]);selected={x:center.x+(p.x-c.width/2)/k,z:center.z+(p.y-c.height/2)/k,name:'Owner teleport',travel:true,owner:true}}$('mapInfo').textContent=selected?selected.name:'Kies een gekleurde locatie op de kaart.';$('mapGo').disabled=!selected?.travel;if(last)draw(...last)});
  $('mapGo').onclick=()=>{if(selected?.travel){if(selected.owner)window.AetheriaOwner.go(selected.x,selected.z);else api.travel(selected.x,selected.z);selected=null;$('mapGo').disabled=true}}
 }
 function scale(p){const r=D().realmAt(p.x,p.z);return (r?Math.min(620/r.w,460/r.d):2.32)*zoom}
 function makeTerrain(G){const c=document.createElement('canvas');c.width=228;c.height=204;const ctx=c.getContext('2d');let img=ctx.createImageData(228,204);for(let z=0;z<204;z++)for(let x=0;x<228;x++){let xx=x-114,zz=z-102,h=G.height(xx,zz),i=(z*228+x)*4,color=h<.38?[35,73,91]:G.landscape.distance(xx,zz)<1.02&&h<G.landscape.lake.y?[50,109,137]:h<1.2?[185,177,128]:[clamp(77+h*9,0,180),clamp(116+h*6,0,185),clamp(80+h*4,0,150)];img.data.set([...color,255],i)}ctx.putImageData(img,0,0);return c}
 function draw(ctx,G,p){last=[ctx,G,p];if(!G||!p)return;let c=ctx.canvas,w=c.width,h=c.height,r=D().realmAt(p.x,p.z),id=r?.id||'main';if(id!==region){region=id;center=null;zoom=1;selected=null;$('mapGo').disabled=true;$('mapInfo').textContent='Kies een gekleurde locatie op de kaart.'}
  if(!center)center={x:r?r.x:0,z:r?r.z:0};let k=scale(p),X=x=>w/2+(x-center.x)*k,Y=z=>h/2+(z-center.z)*k;
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#213944';ctx.fillRect(0,0,w,h);if(!r){if(!terrain)terrain=makeTerrain(G);ctx.imageSmoothingEnabled=true;ctx.drawImage(terrain,X(-114),Y(-102),228*k,204*k);
   ctx.strokeStyle='#d5cf9b';ctx.lineWidth=2;for(let t of G.expansion.trails){ctx.beginPath();t.forEach(([x,z],i)=>i?ctx.lineTo(X(x),Y(z)):ctx.moveTo(X(x),Y(z)));ctx.stroke()}
  }else{ctx.fillStyle=r.color;ctx.fillRect(X(r.x-r.w/2),Y(r.z-r.d/2),r.w*k,r.d*k);ctx.strokeStyle='#d9dfc8';ctx.lineWidth=3;ctx.strokeRect(X(r.x-r.w/2),Y(r.z-r.d/2),r.w*k,r.d*k);
   if(r.id==='home'){ctx.fillStyle='#a18b70';ctx.fillRect(X(r.x-12),Y(-9),12*k,16*k);ctx.fillStyle='#7fa58b';ctx.fillRect(X(584),Y(-12),14*k,24*k);for(let q of window.AetheriaChronicle.state()?.builds||[]){const a=D().pieceRect(q);ctx.fillStyle=D().ITEMS[q.item].color;ctx.fillRect(X(a.x-a.w/2),Y(a.z-a.d/2),a.w*k,a.d*k)}}}
  ctx.strokeStyle='#ffffff15';ctx.lineWidth=1;let unit=r?5:20;for(let x=Math.floor((center.x-w/k/2)/unit)*unit;X(x)<w;x+=unit){ctx.beginPath();ctx.moveTo(X(x),0);ctx.lineTo(X(x),h);ctx.stroke()}for(let z=Math.floor((center.z-h/k/2)/unit)*unit;Y(z)<h;z+=unit){ctx.beginPath();ctx.moveTo(0,Y(z));ctx.lineTo(w,Y(z));ctx.stroke()}
  marks=[];const marker=(q,color,label,travel=true)=>{let px=X(q.x),py=Y(q.z);if(px<7||py<7||px>w-7||py>h-7)return;marks.push({...q,px,py,name:label,travel});ctx.fillStyle='#20333f';ctx.beginPath();ctx.arc(px,py,9,0,Math.PI*2);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,py,4,0,Math.PI*2);ctx.fill();if(zoom>=1||selected?.name===label){ctx.font='600 13px system-ui';ctx.lineWidth=3;ctx.strokeStyle='#142b36';ctx.strokeText(label,px+12,py-6);ctx.fillStyle='#f0f3db';ctx.fillText(label,px+12,py-6)}};
  if(!r){for(let q of C().temples)marker(q,'#f3d48f',q.name);for(let q of D().REALMS.filter(q=>q.id!=='ship'))marker(q.gate,'#9bdefb',q.id==='deep'?'Kristalgrot':q.name);for(let [id,q] of Object.entries(C().sites))if(!['home','event'].includes(id))marker(q,'#c0dfaf',q.name);for(let q of G.activities.filter(q=>['fire','harp','worldQuest'].includes(q.kind)))marker(q,'#e0bfa1',q.title)}
  else{marker({x:r.x+r.exit.x,z:r.z+r.exit.z},'#9bdefb','Toegang',false);if(r.id==='sky')marker(D().REALMS[1].gate,'#e8c077','Luchtschip',false)}
  let px=X(p.x),py=Y(p.z);ctx.save();ctx.translate(px,py);ctx.rotate(p.angle||0);ctx.fillStyle='#fff';ctx.strokeStyle='#203746';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(9,8);ctx.lineTo(0,4);ctx.lineTo(-9,8);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();ctx.font='bold 15px system-ui';ctx.fillStyle='#fff';ctx.fillText('N ↑',w-46,24);ctx.fillText(r?.name||'The Emerald Reach',15,24);ctx.fillRect(18,h-20,unit*k,3);ctx.font='12px system-ui';ctx.fillText(unit+' m',18,h-26);$('mapZoom').textContent=Math.round(zoom*100)+'%';
 }
 return {setup,draw};
})();
