from pathlib import Path

def apply(root):
    src=root/'src'
    index=src/'index.html'
    s=index.read_text()
    start=s.index('<div class="overlay" id="intro">')
    end=s.index('<button id="exitPhoto"',start)
    s=s[:start]+'''<div class="overlay cleanHome" id="intro">
  <main class="homeContent" aria-labelledby="homeTitle">
    <div class="homeBrand"><span class="homeSigil" aria-hidden="true">✧</span><span>AETHERIA <small>OPEN WORLD</small></span></div>
    <h1 id="homeTitle">Jouw wereld.<br><em>Jouw avontuur.</em></h1>
    <p class="homeLead">Verken een magisch eiland, ontdek geheime plekken en kies je eigen avontuur.</p>
    <fieldset class="avatarChooser"><legend>Kies je personage</legend><div class="avatarOptions"><button type="button" class="avatarChoice" data-avatar="boy" aria-pressed="true"><span class="portrait boyPortrait"><i></i></span><span>Jongen</span></button><button type="button" class="avatarChoice" data-avatar="girl" aria-pressed="false"><span class="portrait girlPortrait"><i></i></span><span>Meisje</span></button></div></fieldset>
    <div class="playModes">
      <button id="soloStart" class="playMode" hidden><span class="modeIcon" aria-hidden="true">↗</span><span><strong>Solo spelen</strong><small>Jouw eigen wereld · offline mogelijk</small></span><span aria-hidden="true">›</span></button>
      <button id="start" class="playMode onlineMode" hidden disabled><span class="modeIcon" aria-hidden="true">✧</span><span><strong>Multiplayer spelen</strong><small>Ontmoet andere avonturiers</small></span><span aria-hidden="true">›</span></button>
      <a class="accountLogin playMode onlineMode" id="accountLogin" href="/auth/google" target="_top" hidden><span class="modeIcon googleMark" aria-hidden="true">G</span><span><strong>Multiplayer met Google</strong><small>Log in om samen te spelen</small></span><span aria-hidden="true">›</span></a>
      <button class="playMode onlineMode" id="multiUnavailable" disabled><span class="modeIcon" aria-hidden="true">✧</span><span><strong>Multiplayer</strong><small>Online toegang nog niet actief</small></span><span aria-hidden="true">–</span></button>
    </div>
    <div class="accountAccess"><span id="accountLabel"></span><button id="accountSignOut" type="button" data-signout hidden>Uitloggen</button></div>
    <div class="homeMeta" id="accountStatus" role="status">Account controleren…</div><div id="accountWarning" role="alert" hidden></div>
    <div class="homeLinks"><button id="homeInfo" aria-expanded="false">Besturing</button><button id="installApp" hidden>App installeren</button></div>
    <p class="installHint" id="installHint" hidden></p><p id="offlineReady" hidden></p>
    <div class="homeHelp" id="homeHelp">WASD of pijltjes: bewegen · Space: springen · Q/E of slepen: camera · F: interactie. Op mobiel gebruik je de joystick en actieknoppen.</div>
  </main>
  <div class="homeLocation"><span>THE EMERALD REACH</span><small>Een eiland om te ontdekken</small></div>
</div>'''+s[end:]
    s=s.replace('<link rel="stylesheet" href="/anime.css">','<link rel="stylesheet" href="/anime.css"><link rel="stylesheet" href="/adventures.css">')
    s=s.replace('<button id="mapBtn" aria-label="Kaart">◈</button>','<button id="mapBtn" aria-label="Kaart">◈</button><button id="adventureBtn" aria-label="Activiteiten" title="Activiteiten">✦</button>')
    marker='<div class="activityInfo" id="activityInfo">'
    assert marker in s
    s=s.replace(marker,'''<section class="panel adventurePanel" id="adventurePanel" aria-labelledby="adventureTitle"><div class="adventureHeader"><h2 id="adventureTitle">Activiteiten</h2><button id="adventureClose" aria-label="Activiteiten sluiten">×</button></div><div id="adventureContent"></div></section><div id="trailTracker" hidden><div id="trailInfo" role="status"></div><button id="trailCancel" aria-label="Eilandtocht stoppen">×</button></div>'''+marker)
    s=s.replace('<script src="game.js"></script>','<script src="adventures.js"></script><script src="game.js"></script>')
    index.write_text(s)
    account=src/'account.js'
    s=account.read_text().replace('el(\'start\').hidden=false;','el(\'multiUnavailable\').hidden=true;el(\'start\').hidden=false;')
    s=s.replace("el('accountLogin').hidden=!status.configured;", "el('accountLogin').hidden=!status.configured;el('multiUnavailable').hidden=status.configured;")
    s=s.replace('Google-login is nog niet geconfigureerd door de beheerder.','Google-login wordt nog ingesteld. Solo spelen is beschikbaar.')
    account.write_text(s)
    game=src/'game.js'
    s=game.read_text()
    s=s.replace("$('homeInfo').onclick=()=>$('homeHelp').classList.toggle('show');", "$('homeInfo').onclick=()=>{$('homeInfo').setAttribute('aria-expanded',String($('homeHelp').classList.toggle('show')))};")
    s=s.replace("$('start').onclick=start;", "$('start').onclick=start;$('adventureBtn').onclick=()=>{toggle('adventurePanel');if($('adventurePanel').classList.contains('show'))window.AetheriaAdventures.menu()};window.AetheriaAdventures.attach({travel,tone,notify,close:()=>{$('adventurePanel').classList.remove('show');keys.clear()}});")
    s=s.replace("if(!window.AetheriaSolo&&window.socialTick)window.socialTick(player,moving,now)", "window.AetheriaAdventures.tick(player,now);if(!window.AetheriaSolo&&window.socialTick)window.socialTick(player,moving,now)")
    s=s.replace("window.endGameSession=()=>{active=false;", "window.endGameSession=()=>{window.AetheriaAdventures.stop();active=false;")
    game.write_text(s)
    # The new version is embedded by the original build pipeline and PWA cache.
    base=Path(__file__).parent
    for name in ['adventures.js','adventures.css']:
        (src/name).write_text((base/name).read_text())
