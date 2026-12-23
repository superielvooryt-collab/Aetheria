'use strict';
(()=>{
 const $=id=>document.getElementById(id),homes=window.AetheriaHomeItems||[],outfits=globalThis.AetheriaCatalog,person=()=>window.AetheriaAccount?.account?.code, panel=$('marketPanel');
 let state=null,identity=null,busy=false,last=0;
 const name=sku=>homes.find(i=>i.sku===sku)?.name||outfits.find(i=>i.id===sku)?.name||sku;
 const owns=sku=>window.AetheriaSolo||identity===person()&&!!state?.licenses.includes(sku);
 function add(parent,tag,value){const el=document.createElement(tag);if(value!==undefined)el.textContent=value;parent.append(el);return el}
 function button(parent,title,fn,disabled=false){const b=add(parent,'button',title);b.disabled=disabled;b.onclick=fn;return b}
 async function call(action,extra={}){if(window.AetheriaSolo)throw Error('Solo: alle bouwplannen zijn vrij beschikbaar. Ruilen kan online.');if(!window.voiceAuth||!person())throw Error('Verbind eerst met multiplayer.');
  const who=person(),r=await fetch('/api/market',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({session:window.voiceAuth,action,...extra})});const d=await r.json();if(!r.ok)throw Error(d.error||'Woonatelier niet beschikbaar');if(who!==person()||window.AetheriaSolo)return;identity=who;state=d;last=Date.now();if(action!=='list')window.refreshOwnerWallet?.();return d
 }
 async function refresh(){if(window.AetheriaSolo)return;if(!busy&&(identity!==person()||Date.now()-last>8000)){await call('list');if(panel.classList.contains('show'))render()}}
 async function run(action,extra={}){if(busy)return;busy=true;render();try{const d=await call(action,extra);$('marketNotice').textContent=d?.notice||'Bijgewerkt.'}catch(e){$('marketNotice').textContent=e.message}finally{busy=false;render()}}
 function render(){
  const solo=window.AetheriaSolo,valid=identity===person()&&state,coins=valid?state.wallet.balance:0;
  $('marketBalance').textContent=solo?'Solo · vrije bouwplannen':valid?coins+' lichtmunten':'Verbind met multiplayer om te kopen.';
  const list=$('marketHomes');list.replaceChildren();for(const i of homes){const a=add(list,'article'),art=add(a,'div',i.icon);art.className='art';art.style.setProperty('--item',i.color);add(a,'strong',i.name);add(a,'small',i.description);add(a,'small',i.cost+' materialen per plaatsing');button(a,owns(i.sku)?'✓ Bouwplan beschikbaar':i.price+' lichtmunten',()=>{if(confirm('Koop '+i.name+' voor '+i.price+' lichtmunten?'))run('buy',{sku:i.sku,req:crypto.randomUUID()})},busy||owns(i.sku)||!valid||coins<i.price)}
  const sel=$('marketItem'),previous=sel.value;sel.replaceChildren();if(valid&&!solo){for(const i of homes.filter(i=>owns(i.sku))){const o=add(sel,'option',i.name);o.value=i.sku}for(const i of outfits.filter(i=>i.bit&&(state.wallet.owned&i.bit))){const o=add(sel,'option',i.name);o.value=i.id}}if([...sel.options].some(o=>o.value===previous))sel.value=previous;
  $('marketOffer').disabled=busy||solo||!valid||!sel.options.length;$('marketReload').disabled=busy||solo;
  const offers=$('marketOffers');offers.replaceChildren();if(!valid||solo||!state.offers.length)add(offers,'p','Geen open aanbiedingen.');else for(const o of state.offers){const a=add(offers,'article'),incoming=o.buyer_code===person();add(a,'strong',name(o.sku)+' · '+o.price+' lichtmunten');add(a,'small',(incoming?'Van '+o.seller_code:'Naar '+o.buyer_code));if(incoming)button(a,'Accepteer aankoop',()=>{if(confirm('Koop '+name(o.sku)+' van deze speler voor '+o.price+' lichtmunten?'))run('accept',{offer:o.id})},busy||coins<o.price);button(a,incoming?'Weiger':'Annuleer',()=>run('cancel',{offer:o.id}),busy)}
 }
 $('marketOpen').onclick=()=>{window.clearOutfitPreview?.();document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show'));panel.classList.add('show');$('marketNotice').textContent='';render();if(!window.AetheriaSolo)run('list')};
 $('marketClose').onclick=()=>panel.classList.remove('show');
 $('marketReload').onclick=()=>run('list');
 $('marketOffer').onclick=()=>run('offer',{sku:$('marketItem').value,price:Number($('marketPrice').value),target:$('marketTarget').value.trim().toUpperCase()});
 addEventListener('keydown',e=>{if(e.key==='Escape')panel.classList.remove('show')});
 setInterval(()=>{if(panel.classList.contains('show')&&!window.AetheriaSolo)refresh().catch(()=>{})},10000);
 window.AetheriaMarket={owns,refresh};
})();
