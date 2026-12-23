'use strict';
// Worlds start offline. Sharing is opt-in, authenticated and reversible.
window.AetheriaMode=(()=>{
 const $=id=>document.getElementById(id);let mode='solo',request=null,serverMode='solo',opening=false;
 function select(value,action=null){if(value!==mode||action)window.stopVoiceSession?.();mode=value;request=action;serverMode=value==='private'?'waiting':value;window.AetheriaClearLobby?.()}
 function panel(id){document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show'));if(id)$(id).classList.add('show')}
 function sync(){let s=mode==='solo'?'Niet gedeeld':serverMode==='private'?'Privéparty':serverMode==='waiting'?'Privé · wacht op party':'Openbaar';$('shareStatus').textContent=s;$('socialBtn').hidden=false;$('socialBtn').setAttribute('aria-label','Wereld delen · '+s);$('socialBtn').title='Wereld delen · '+s;$('shareManage').hidden=mode==='solo';$('shareStop').hidden=mode==='solo';}
 async function share(type){if(opening)return;const code=$('homePartyCode').value.trim().toUpperCase();if(type==='join'&&!/^[A-F0-9]{8}$/.test(code)){$('homePartyStatus').textContent='Vul een partycode van 8 tekens in.';return}if(!window.AetheriaAccount?.signedIn){try{sessionStorage.setItem('aetheria-resume-share',JSON.stringify({type,code}))}catch{}$('homePartyStatus').textContent='Log eerst in. Je wereld blijft tot dan privé.';panel(null);$('nativeAuthOpen').click();return}
 const next=type==='public'?'public':'private',action=type==='public'?{type:'leave'}:type==='create'?{type}:{type,code};
 if(!window.AetheriaSolo){select(next,action);sync();panel('socialPanel');return}
 opening=true;select(next,action);$('homePartyStatus').textContent='Verbinding maken…';try{const ok=await window.AetheriaStartOnline?.();if(!ok){select('solo');$('homePartyStatus').textContent='Online verbinden mislukt. Je wereld blijft privé.';sync();return}sync();panel('socialPanel')}finally{opening=false}}
 function receive(data,sentMode,sentRequest){if(sentMode!==mode||sentRequest!==request)return null;serverMode=data.mode||'public';if(request&&data.social){request=null;if(!data.social.party&&mode==='private'){$('partyStatus').textContent=data.social.note||'Nog geen party. Maak er één of probeer een andere code.';if(document.body.classList.contains('playing'))panel('socialPanel')}}const label=serverMode==='private'?'Privéparty':serverMode==='waiting'?'Privé · wacht op party':'Openbare lobby';$('lobbyHeading').textContent=label;sync();return label}
 function bind(){
  $('socialBtn').onclick=()=>{let open=$('sharePanel').classList.contains('show');panel(open?null:'sharePanel');sync()};
  $('closeShare').onclick=()=>panel(null);$('shareManage').onclick=()=>panel('socialPanel');$('sharePublic').onclick=()=>share('public');
  $('privateStart').onclick=()=>{$('privateOptions').hidden=!$('privateOptions').hidden;$('privateStart').setAttribute('aria-expanded',String(!$('privateOptions').hidden))};$('privateCreate').onclick=()=>share('create');$('privateJoin').onclick=()=>share('join');$('homePartyCode').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();share('join')}});
  $('shareStop').onclick=()=>{window.AetheriaGoSolo?.();sync();panel(null)};$('partyPublic').onclick=()=>share('public');$('partyStop').onclick=()=>{$('shareStop').click()};$('playHome').onclick=()=>{window.AetheriaSaveNow?.();location.reload()};
  window.accountReady?.then(a=>{if(a?.signedIn){try{if(sessionStorage.getItem('aetheria-resume-share')){let saved;try{saved=JSON.parse(sessionStorage.getItem('aetheria-resume-share'))}catch{}sessionStorage.removeItem('aetheria-resume-share');$('soloStart').click();panel('sharePanel');if(saved?.code)$('homePartyCode').value=saved.code;$('homePartyStatus').textContent='Je bent ingelogd. Kies hoe je de wereld wilt delen.';$('privateOptions').hidden=false;$('privateStart').setAttribute('aria-expanded','true');sync()}}catch{}}});
 }
 return {select,get mode(){return mode},get serverMode(){return serverMode},take:()=>request,receive,bind,sync};
})();
window.AetheriaMode.bind();
