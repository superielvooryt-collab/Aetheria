def apply(root):
    src=root/'src'
    def edit(file,pairs):
        p=src/file;s=p.read_text()
        for a,b in pairs:
            assert a in s,(file,a)
            s=s.replace(a,b,1)
        p.write_text(s)
    edit('index.html',[
       ('id="staffBtn" class="staffBtn" hidden>⚑ Staff','id="staffBtn" class="staffBtn" aria-label="Admin-events en staffbeheer" hidden>✦ Admin-events'),
       ('<label for="chatInput">Lobbychat</label>','<button id="lobbyEventsBtn" hidden style="width:100%;margin:7px 0">✦ Open Event Director</button><label for="chatInput">Lobbychat</label>')])
    edit('account.js',[
      ("el('staffBtn').hidden=!['owner','staff'].includes(a.role);","const eventAccess=['owner','staff'].includes(a.role)&&!window.AetheriaSolo;el('staffBtn').hidden=!eventAccess;el('lobbyEventsBtn').hidden=!eventAccess;")])
    edit('staff.js',[
      ("$('staffBtn').onclick=show;","function showEvents(){if(!allowed()||window.AetheriaSolo){say('Log in als eigenaar of staff en kies Multiplayer.');return}show();$('eventDirector').open=true} $('staffBtn').onclick=showEvents;$('lobbyEventsBtn').onclick=showEvents;"),
      ("if(!allowed()){say('Staffrechten vereist.');return true}","if(!allowed()){say('Staffrechten vereist. Controleer je accountbadge: Eigenaar of Staff.');return true}")])
    edit('economy.js',[
      ("async function perform(action,extra={}){if(busy)return;","async function perform(action,extra={}){if(busy){if(action==='admin')$('eventDirectorStatus').textContent='Even wachten; probeer opnieuw.';return false}if(action==='admin'){const label=$('eventDirectorStatus');label.textContent='Event starten…';if(window.AetheriaSolo||!['owner','staff'].includes(window.AetheriaAccount?.account?.role)){label.textContent='Log in als eigenaar of staff en kies Multiplayer.';feedback(label.textContent);return false}}"),
      ("const d=soloApi(action,extra);","const d=soloApi(action,extra);"),
      ("window.handleStaffCommand?.('/staff');if(['staff','owner'].includes(window.AetheriaAccount?.account?.role))$('eventDirector').open=true","if(window.AetheriaSolo){feedback('Kies Multiplayer om wereldevents te starten.')}else{window.handleStaffCommand?.('/staff');if(['staff','owner'].includes(window.AetheriaAccount?.account?.role))$('eventDirector').open=true}")])
