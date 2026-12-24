from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,pairs):
  p=s/name;t=p.read_text()
  for a,b in pairs:
   assert a in t,(name,a[:150])
   t=t.replace(a,b,1)
  p.write_text(t)
 (s/'owner-tools.js').write_text(Path('owner-tools.js').read_text())
 edit('index.html',[
 ('<script src="world-atlas.js"></script>','<script src="world-atlas.js"></script><script src="owner-tools.js"></script>'),
 ('<p id="staffStatus"','<details id="ownerPowers" hidden><summary>✦ Owner Powers</summary><p>Direct naar elke wereld</p><div id="ownerRealmLinks" class="staffGrid"></div><div class="staffGrid"><button id="ownerSpawn">Startpunt</button><button id="ownerBack">Vorige plek</button></div><p>Vrije teleportatie</p><div class="staffGrid"><input id="ownerX" type="number" step=".1" placeholder="X" aria-label="X-coördinaat"><input id="ownerZ" type="number" step=".1" placeholder="Z" aria-label="Z-coördinaat"><button id="ownerTeleport">Teleporteer</button><button id="ownerToPlayer">Naar geselecteerde speler</button></div><p>Lichtmunten cadeau (1–99.999)</p><input id="ownerAmount" type="number" min="1" max="99999" value="1000" aria-label="Hoeveelheid munten"><div class="staffGrid"><button id="ownerGive">Geef geselecteerde speler</button><button id="ownerMe">Geef mij</button><button id="ownerAll">Geef alle accounts</button></div><p>XP-cadeaus (1–100.000)</p><input id="ownerXpAmount" type="number" min="1" max="100000" value="1000" aria-label="Hoeveelheid XP"><div class="staffGrid"><button id="ownerXpGive">XP geselecteerde speler</button><button id="ownerXpMe">XP voor mij</button><button id="ownerXpAll">XP voor iedereen</button><button id="ownerBuildOpen">Exclusieve creaties</button></div><p id="ownerPowerStatus" role="status"></p></details><details id="staffResources" hidden><summary>Materiaalcadeaus</summary><p id="materialLimit">Bouwmaterialen geven</p><input id="materialAmount" type="number" min="1" max="500" value="100" aria-label="Hoeveelheid materialen"><div class="staffGrid"><button id="materialGive">Geef geselecteerde speler</button><button id="materialMe">Geef mij</button><button id="materialAll" hidden>Geef alle accounts</button></div><p id="staffResourceStatus" role="status"></p></details><p id="staffStatus"'),
 ('</head>','<style>#realmPanel,#mapPanel,#staffPanel{position:fixed;z-index:80;pointer-events:auto;background:#10292e;color:#f0f3e7;border:1px solid #637f70;box-shadow:0 20px 70px #000b;border-radius:20px;animation:none;overflow:auto;overscroll-behavior:contain}#realmPanel{top:82px;right:20px;width:min(460px,calc(100vw - 28px));max-height:calc(100dvh - 106px);padding:20px}#realmPanel header{position:sticky;top:-20px;background:#10292e;z-index:1;padding:13px 0}#realmPanel .chronicleSection{background:#1b3b3d;border:1px solid #70938066}body:not(.playing) #realmPanel,body:not(.playing) #mapPanel,body:not(.playing) #staffPanel{display:none!important}body:has(#realmPanel.show) #labels,body:has(#mapPanel.show) #labels,body:has(#staffPanel.show) #labels{visibility:hidden}@media(max-width:850px){#realmPanel{top:116px;right:12px;max-height:calc(100dvh - 132px);padding:15px}}</style></head>'),
 ('</head>','<style>#ownerPowers,#staffResources{margin:12px 0;padding:12px;border:1px solid #cdb579;border-radius:12px;background:#1a3035}#ownerPowers summary,#staffResources summary{color:#f5dc9b;cursor:pointer;font-weight:700}#ownerPowers[hidden],#staffResources[hidden],#materialAll[hidden]{display:none!important}#caveTorchBadge{position:fixed;left:50%;bottom:198px;transform:translateX(-50%);z-index:7;color:#ffe2a1;background:#20212aee;padding:8px 14px;border:1px solid #d5ab61;border-radius:12px;pointer-events:none}#caveTorchBadge[hidden],body:not(.playing) #caveTorchBadge{display:none!important}</style></head>'),
 ('<button id="realmHint"','<div id="caveTorchBadge" hidden>✦ Fakkel uitgerust · Kristalkoninkrijk</div><button id="realmHint"')])
 edit('staff.js',[
 ("$('ownerActions').hidden=d.role!=='owner'","$('ownerActions').hidden=d.role!=='owner';$('ownerPowers').hidden=d.role!=='owner';$('staffResources').hidden=!['staff','owner'].includes(d.role);$('materialAll').hidden=d.role!=='owner';$('materialAmount').max=d.role==='owner'?10000:500;$('materialLimit').textContent=d.role==='owner'?'1–10.000 materialen per account':'1–500 materialen per cadeau'"),
 ("window.staffCommands=()=>allowed()?defs.filter","window.staffCommands=()=>allowed()?[...window.AetheriaOwner.commands(),...defs.filter"),
 ("includes(c)):[];","includes(c))]:[];"),
 ("window.handleStaffCommand=text=>{","window.handleStaffCommand=text=>{if(window.AetheriaOwner.command(text))return true;")])
 edit('economy.js',[("window.receiveEconomyEvent=receive;","window.refreshOwnerWallet=()=>api('balance').catch(()=>{});window.receiveEconomyEvent=receive;")])
 edit('worker.mjs',[
 (" const actions=['warn'",""" if(['grantcoins','locate'].includes(action)){
 if(!a.owner)return json({error:'Alleen de eigenaar kan dit.'},403);
 const target=typeof p.target==='string'?p.target.toUpperCase():'';
 if(action==='locate'){if(!/^[A-F0-9]{10}$/.test(target))return json({error:'Kies een spelerscode'},400);const row=await db.prepare('SELECT p.x,p.z FROM players p JOIN game_accounts a ON p.account_id=a.id WHERE a.code=? AND p.last_seen>? ORDER BY p.last_seen DESC LIMIT 1').bind(target,now-16000).first();return row?json(row):json({error:'Speler niet online'},404)}
 const n=p.amount;if(!Number.isSafeInteger(n)||n<1||n>99999||!(target==='ALL'||/^[A-F0-9]{10}$/.test(target)))return json({error:'Ongeldig muntcadeau'},400);
 const recent=await db.prepare("SELECT created FROM staff_audit WHERE actor=? AND action='grantcoins' ORDER BY id DESC LIMIT 1").bind(a.code).first();if(recent&&now-recent.created<1500)return json({error:'Even wachten tussen muntcadeaus.'},429);
 const all=target==='ALL',filter=all?'':' WHERE code=?',args=all?[]:[target];
 const count=await db.prepare('SELECT COUNT(*) AS n FROM game_accounts'+filter).bind(...args).first();if(!count?.n)return json({error:'Speler niet gevonden'},404);
 await db.batch([db.prepare('INSERT OR IGNORE INTO wallets(id) SELECT id FROM game_accounts'+filter).bind(...args),db.prepare('UPDATE wallets SET balance=MIN(99999,balance+?) WHERE id IN (SELECT id FROM game_accounts'+filter+')').bind(n,...args),db.prepare('INSERT INTO staff_audit(actor,target,action,reason,duration,created) VALUES(?,?,?,?,?,?)').bind(a.code,target,'grantcoins','+'+n+' lichtmunten per account',0,now)]);
 return json({notice:n+' lichtmunten cadeau aan '+count.n+' account(s) · max. 99.999 per account'});
 }
 const actions=['warn'""")])
 edit('game.js',[
 ('window.AetheriaMap.setup({travel,notify});','window.AetheriaMap.setup({travel,notify});document.body.append($("realmPanel"),$("mapPanel"),$("staffPanel"));window.AetheriaOwner.init({notify,position:()=>({x:player.x,z:player.z}),teleport:(x,z)=>{if(!window.AetheriaOwner.isOwner()||![x,z].every(Number.isFinite))return false;let r=window.AetheriaRealmsData.realmAt(x,z);if(r){let q=window.AetheriaRealms.safePoint(r,x,z);if(!q)return false;travel(q.x,q.z)}else{if(Math.abs(x)>106||Math.abs(z)>94)return false;let q=window.AetheriaPlacement.nearest(window.aetheriaGame,x,z,.7,.7,6);if(!q)return false;travel(q.x,q.z)}return true}});'),
 ('function interact(){const portal=', 'function interact(){if(window.AetheriaRealms.caveInteract(player))return;const portal='),
 ("const nearbyPortal=window.AetheriaFrontier.portal(player);$('interact').style.display=nearActivity||nearbyPortal?'block':'none';if(nearbyPortal)", "const cavePrompt=window.AetheriaRealms.cavePrompt(player),nearbyPortal=window.AetheriaFrontier.portal(player);$('interact').style.display=nearActivity||nearbyPortal||cavePrompt?'block':'none';if(cavePrompt)$('interact').textContent=cavePrompt;else if(nearbyPortal)"),
 ('soundscape?.pause();active=false;', 'soundscape?.pause();window.AetheriaOwner.reset();active=false;'),
 ("window.AetheriaRealms.seasonFX(ctx,W,H,clock,quality);","window.AetheriaRealms.caveShade(ctx,W,H,clock,!!three);window.AetheriaRealms.seasonFX(ctx,W,H,clock,quality);")])
 edit('engine.js',[
 ('sun.intensity=3.15*day+gold*2.65+night*.58','sun.intensity=window.AetheriaRealms.torchPosition(player)?0:3.15*day+gold*2.65+night*.58'),
 ('ambient.intensity=.56+day*.94+night*.30','ambient.intensity=window.AetheriaRealms.torchPosition(player)?.20:.56+day*.94+night*.30'),
 ('let realmsWorld=window.AetheriaRealms.create(T,G,scene);','let realmsWorld=window.AetheriaRealms.create(T,G,scene);const torchLight=new T.PointLight(0xffaf55,0,13,1.65);scene.add(torchLight);'),
 ("window.AetheriaFXGuard.run('realms3d',()=>realmsWorld.update(s.player));","window.AetheriaFXGuard.run('realms3d',()=>realmsWorld.update(s.player));const torch=window.AetheriaRealms.torchPosition(player);torchLight.intensity=torch?25+Math.sin(clock*19)*3:0;if(torch)torchLight.position.set(torch.x,torch.y+.5,torch.z);")])
