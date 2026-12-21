'use strict';
(()=>{
 const $=id=>document.getElementById(id),dialog=$('nativeAuth'),form=$('nativeForm'),name=$('nativeName'),key=$('nativeKey'),status=$('nativeStatus'),submit=$('nativeSubmit'),passkey=$('nativePasskey');
 const password=$('nativePassword'),passwordButton=$('nativePasswordButton'),setPassword=$('nativeSetPassword');
 const capable=!!(window.PublicKeyCredential&&navigator.credentials&&window.isSecureContext);let mode='login',busy=false,created=false;
 const toBytes=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/').padEnd(Math.ceil(s.length/4)*4,'=')),x=>x.charCodeAt(0));
 const toB64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 function pack(c){if(typeof c.toJSON==='function')return c.toJSON();let r=c.response;let response={clientDataJSON:toB64(r.clientDataJSON)};for(let k of ['attestationObject','authenticatorData','signature','userHandle'])if(r[k])response[k]=toB64(r[k]);if(r.getTransports)response.transports=r.getTransports();return {id:c.id,rawId:toB64(c.rawId),type:c.type,response,clientExtensionResults:c.getClientExtensionResults(),authenticatorAttachment:c.authenticatorAttachment}}
 function parseOptions(o,registration){const fn=registration?'parseCreationOptionsFromJSON':'parseRequestOptionsFromJSON';if(typeof PublicKeyCredential[fn]==='function')return PublicKeyCredential[fn](o);const out={...o,challenge:toBytes(o.challenge)};if(registration)out.user={...o.user,id:toBytes(o.user.id)};for(const k of ['excludeCredentials','allowCredentials'])if(o[k])out[k]=o[k].map(c=>({...c,id:toBytes(c.id)}));return out}
 async function request(path,data){const res=await fetch('/auth/local/'+path,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(data||{})});let d=await res.json().catch(()=>({}));if(!res.ok)throw Error(d.error||'Er is iets misgegaan. Probeer opnieuw.');return d}
 function switchMode(next){if(busy||created)return;mode=next;const reg=mode==='register';$('nativeTitle').textContent=reg?'Nieuw account':'Welkom terug';$('nativeDescription').textContent=reg?'Kies een unieke spelnaam. Gebruik geen echte naam of persoonlijke gegevens.':'Gebruik je passkey of je geheime toegangssleutel.';$('nativeTabLogin').setAttribute('aria-pressed',String(!reg));$('nativeTabRegister').setAttribute('aria-pressed',String(reg));$('nativeKeyRow').hidden=reg;key.required=!reg;name.required=true;name.autocomplete='username';submit.textContent=reg?'Account met toegangssleutel maken':'Inloggen met toegangssleutel';passkey.textContent=reg?'Account met passkey maken':'Inloggen met passkey';passkey.hidden=!capable;status.textContent='';key.value='';password.value='';password.autocomplete=reg?'new-password':'current-password';passwordButton.textContent=reg?'Account met eigen wachtwoord maken':'Inloggen met wachtwoord';setPassword.hidden=reg}
 function setBusy(v){busy=v;submit.disabled=passkey.disabled=passwordButton.disabled=setPassword.disabled=$('nativeTabLogin').disabled=$('nativeTabRegister').disabled=v;}
 function showCreated(d){created=true;form.hidden=true;$('nativeTabs').hidden=true;$('nativeTitle').textContent='Je account is klaar!';$('nativeDescription').textContent='Bewaar deze sleutel veilig. Hiermee kun je ook zonder passkey inloggen.';$('nativeBackup').hidden=false;$('nativeBackupName').textContent=d.username;$('nativeBackupKey').textContent=d.accessKey;$('nativeAck').checked=false;$('nativeContinue').disabled=true;status.textContent='De sleutel wordt maar één keer getoond. Deel hem nooit met anderen.'}
 function showError(e){status.textContent=e.name==='NotAllowedError'?'Passkey geannuleerd of niet beschikbaar. Probeer opnieuw of gebruik een toegangssleutel.':e.message||'Niet gelukt. Probeer opnieuw.'}
 const doAuth=async usePasskey=>{if(busy||created)return;const reg=mode==='register';if((reg||!usePasskey)&&!name.reportValidity())return;if(!reg&&!usePasskey&&!key.reportValidity())return;setBusy(true);status.textContent='Even wachten…';try{let d;if(usePasskey){if(!capable)throw Error('Je browser ondersteunt geen passkeys. Gebruik een toegangssleutel.');const options=await request(reg?'register/options':'login/options',reg?{username:name.value}:{});const publicKey=parseOptions(options,reg);const credential=await navigator.credentials[reg?'create':'get']({publicKey});if(!credential)throw Error('Passkey geannuleerd.');d=await request(reg?'register/verify':'login/verify',{credential:pack(credential)})}else d=await request(reg?'register/key':'login/key',{username:name.value,accessKey:key.value});key.value='';if(reg)showCreated(d);else location.replace('/')}catch(e){showError(e)}finally{setBusy(false)}};
 async function derivePassword(username,value){const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(value),'PBKDF2',false,['deriveBits']);return toB64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('Aetheria-password-v1:'+username.trim().toLowerCase()),iterations:600000},key,256))}
 async function usePassword(reset=false){if(busy||created||!name.reportValidity())return;if(password.value.length<12||password.value.length>128){status.textContent='Kies een sterk wachtwoord van minstens 12 tekens.';password.focus();return}if(reset&&!key.reportValidity())return;
 setBusy(true);status.textContent='Wachtwoord veilig verwerken…';try{const proof=await derivePassword(name.value,password.value),reg=mode==='register';const d=await request(reset?'password/set':reg?'register/password':'login/password',{username:name.value,proof,...(reset?{accessKey:key.value.trim()}:{})});password.value='';key.value='';if(reg&&!reset)showCreated(d);else location.replace('/')}catch(e){showError(e)}finally{setBusy(false)}}
 passwordButton.onclick=()=>usePassword(false);setPassword.onclick=()=>usePassword(true);password.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();usePassword(false)}});
 $('nativeAuthOpen').onclick=()=>{dialog.hidden=false;switchMode('login');name.focus()};$('nativeClose').onclick=()=>{if(busy)return;if(created){status.textContent='Bewaar eerst je sleutel en bevestig dat je hem hebt opgeslagen.';return}dialog.hidden=true;key.value='';$('nativeAuthOpen').focus()};$('nativeTabLogin').onclick=()=>switchMode('login');$('nativeTabRegister').onclick=()=>switchMode('register');passkey.onclick=()=>doAuth(true);form.onsubmit=e=>{e.preventDefault();doAuth(false)};
 $('nativeCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('nativeBackupKey').textContent);status.textContent='Sleutel gekopieerd. Bewaar hem op een veilige plek.'}catch{status.textContent='Kopiëren is niet gelukt; selecteer de sleutel en kopieer hem handmatig.'}};$('nativeAck').onchange=()=>{$('nativeContinue').disabled=!$('nativeAck').checked};$('nativeContinue').onclick=()=>{if($('nativeAck').checked){$('nativeBackupKey').textContent='';location.replace('/')}};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.hidden){e.stopImmediatePropagation();$('nativeClose').click()}},true);
 const progress=window.AetheriaProgress={last:null,lastAt:0,lastQuest:null,pending:null,inflight:false,timer:null,urgent:false,
  async load(){const r=await fetch('/api/private-progress',{cache:'no-store'});if(!r.ok)throw Error('Voortgang niet bereikbaar');return (await r.json()).progress},
  save(p){if(window.AetheriaSolo||!window.AetheriaAccount?.signedIn)return;this.pending=p;this.flush(false)},
  flush(force){
   if(!this.pending||!window.AetheriaAccount?.signedIn||window.AetheriaSolo)return;
   if(this.inflight){this.urgent||=force;return;}
   const json=JSON.stringify(this.pending),quest=JSON.stringify([this.pending.got,this.pending.completed,this.pending.avatar]);
   if(this.last===json)return;
   clearTimeout(this.timer);this.timer=null;
   const wait=30000-(Date.now()-this.lastAt);
   if(!force&&this.lastQuest===quest&&wait>0){this.timer=setTimeout(()=>this.flush(false),wait);return;}
   this.inflight=true;this.urgent=false;
   fetch('/api/private-progress',{method:'POST',headers:{'Content-Type':'application/json'},body:json,keepalive:true}).then(r=>{
    if(!r.ok)throw Error('Voortgang niet opgeslagen');this.last=json;this.lastQuest=quest;this.lastAt=Date.now();
   }).catch(()=>{this.last=null;this.lastQuest=null;}).finally(()=>{
    this.inflight=false;const urgent=this.urgent;this.urgent=false;
    if(JSON.stringify(this.pending)!==this.last){clearTimeout(this.timer);if(urgent||this.last!==null)this.flush(urgent);else this.timer=setTimeout(()=>this.flush(false),5000);}
   });
  }
 };
 // Capture the current position before the normal periodic save, including mobile tab switching.
 function saveBeforeExit(){window.AetheriaSaveNow?.();progress.flush(true);}
 addEventListener('pagehide',saveBeforeExit);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveBeforeExit()});
})();
