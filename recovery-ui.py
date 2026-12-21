from pathlib import Path
def apply(root):
    p=root/'src/index.html';s=p.read_text()
    marker='</form><div id="nativeBackup" hidden>'
    assert marker in s
    html='''<button id="nativeRecoverStart" type="button" class="nativeSecondary">Toegangssleutel kwijt? Account herstellen</button></form>
    <section id="nativeRecovery" hidden>
      <p class="nativeHint">Alleen voor een account waarvan de beheerder toegang heeft tot de Aetheria-database in Cloudflare. Je account, voortgang en rang blijven behouden.</p>
      <label for="recoveryName">Gebruikersnaam</label><input id="recoveryName" type="text" minlength="3" maxlength="20" pattern="[A-Za-z0-9][A-Za-z0-9_\\-]{2,19}" autocomplete="username" spellcheck="false">
      <button id="recoveryGenerate" type="button" class="nativePrimary">Maak herstelverzoek</button>
      <div id="recoveryApproval" hidden>
        <p><b>1. Keur het verzoek goed in Cloudflare.</b> Kopieer de SQL hieronder. Open de D1-console voor <b>aetheria-game</b>, plak de SQL en voer die één keer uit. Alleen een databasebeheerder kan dit doen.</p>
        <textarea id="recoverySQL" readonly aria-label="Goedkeurings-SQL" rows="5"></textarea>
        <button id="recoveryCopy" type="button" class="nativeSecondary">Kopieer goedkeurings-SQL</button>
        <a class="recoveryLink" href="https://dash.cloudflare.com/" target="_blank" rel="noopener noreferrer">Open Cloudflare D1-console ↗</a>
        <p><b>2. Kies een nieuw wachtwoord.</b> Houd dit tabblad open. De goedkeuring verloopt na 15 minuten en kan maar één keer worden gebruikt.</p>
        <label for="recoveryPassword">Nieuw wachtwoord</label><input id="recoveryPassword" type="password" minlength="12" maxlength="128" autocomplete="new-password" placeholder="Minstens 12 tekens">
        <label for="recoveryConfirm">Herhaal wachtwoord</label><input id="recoveryConfirm" type="password" minlength="12" maxlength="128" autocomplete="new-password">
        <button id="recoveryComplete" type="button" class="nativePrimary">Herstel account en stel wachtwoord in</button>
      </div>
      <button id="recoveryBack" type="button" class="nativeSecondary">Terug naar inloggen</button>
    </section><div id="nativeBackup" hidden>'''
    s=s.replace(marker,html,1);p.write_text(s)
    p=root/'src/native-client.js';s=p.read_text()
    marker=" passwordButton.onclick=()=>usePassword(false);"
    assert marker in s
    s=s.replace(marker,""" const recovery=$('nativeRecovery'),recoveryName=$('recoveryName'),recoveryPassword=$('recoveryPassword'),recoveryConfirm=$('recoveryConfirm'),approval=$('recoveryApproval');
 let recoveryKey='',recoveryUser='';
 function clearRecovery(){recoveryKey='';recoveryUser='';recoveryName.disabled=false;approval.hidden=true;$('recoverySQL').value='';recoveryPassword.value='';recoveryConfirm.value='';}
 function recoveryMode(on){if(busy||created)return;clearRecovery();recovery.hidden=!on;form.hidden=on;$('nativeTabs').hidden=on;if(on){recoveryName.value=name.value;recoveryName.focus();$('nativeTitle').textContent='Account herstellen';$('nativeDescription').textContent='Herstel je bestaande account met een eenmalige, door Cloudflare goedgekeurde aanvraag.'}else{switchMode('login');name.focus()}}
 $('nativeRecoverStart').onclick=()=>recoveryMode(true);$('recoveryBack').onclick=()=>recoveryMode(false);
 function recoveryBusy(on){setBusy(on);for(const id of ['recoveryGenerate','recoveryComplete','recoveryBack','recoveryCopy'])$(id).disabled=on;recoveryName.disabled=on||!!recoveryKey}
 $('recoveryGenerate').onclick=async()=>{if(busy)return;const user=recoveryName.value.trim().toLowerCase();if(!/^[a-z0-9][a-z0-9_-]{2,19}$/.test(user)){status.textContent='Vul je bestaande gebruikersnaam in.';return}clearRecovery();recoveryBusy(true);try{
   await request('recovery/prepare',{});recoveryKey=toB64(crypto.getRandomValues(new Uint8Array(32)));recoveryUser=user;
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('aetheria-recovery-v1:'+user+':'+recoveryKey))),n=>n.toString(16).padStart(2,'0')).join('');
   // Only the hash leaves this tab in the SQL; the random confirmation key remains in memory.
   $('recoverySQL').value="INSERT INTO native_recovery (identity, token_hash, expires) SELECT identity, '"+digest+"', CAST(strftime('%s','now') AS INTEGER)*1000+900000 FROM native_accounts WHERE username='"+user+"' ON CONFLICT(identity) DO UPDATE SET token_hash=excluded.token_hash, expires=excluded.expires;";
   approval.hidden=false;status.textContent='Kopieer de SQL naar Cloudflare. Deel je wachtwoord of geheime sleutels nooit in chat.';
 }catch(e){clearRecovery();showError(e)}finally{recoveryBusy(false)}};
 $('recoveryCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('recoverySQL').value);status.textContent='SQL gekopieerd.'}catch{$('recoverySQL').focus();$('recoverySQL').select();status.textContent='Selecteer en kopieer de SQL handmatig.'}};
 $('recoveryComplete').onclick=async()=>{if(busy||!recoveryKey)return;if(recoveryPassword.value.length<12||recoveryPassword.value.length>128){status.textContent='Kies een wachtwoord van minstens 12 tekens.';return}if(recoveryPassword.value!==recoveryConfirm.value){status.textContent='De wachtwoorden komen niet overeen.';return}
 recoveryBusy(true);status.textContent='Herstel veilig verwerken…';try{const proof=await derivePassword(recoveryUser,recoveryPassword.value),d=await request('recovery/complete',{username:recoveryUser,recoveryKey,proof});clearRecovery();recovery.hidden=true;showCreated(d);$('nativeTitle').textContent='Account hersteld!';$('nativeDescription').textContent='Je nieuwe wachtwoord werkt. Bewaar ook je nieuwe toegangssleutel veilig.'}catch(e){showError(e)}finally{recoveryBusy(false)}};
"""+marker,1)
    s=s.replace("dialog.hidden=true;key.value='';$('nativeAuthOpen').focus()","if(!recovery.hidden)recoveryMode(false);dialog.hidden=true;key.value='';$('nativeAuthOpen').focus()",1)
    s=s.replace("setPassword.hidden=reg}","setPassword.hidden=reg;$('nativeRecoverStart').hidden=reg}",1)
    p.write_text(s)
    p=root/'src/native-ui.css';s=p.read_text();s+="\n#nativeRecovery[hidden],#recoveryApproval[hidden],#nativeRecoverStart[hidden]{display:none!important}.recoveryLink{display:block;color:#dcebc7;text-align:center;padding:11px 0}.nativeCard #recoverySQL{width:100%;resize:vertical;min-height:110px;padding:10px;font:12px/1.5 monospace;background:#0a252e;color:#edf4e9;border:1px solid #9ebbb75e;border-radius:9px;overflow-wrap:anywhere}\n";p.write_text(s)
