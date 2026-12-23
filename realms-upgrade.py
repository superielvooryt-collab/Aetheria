from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:120]
  return t.replace(a,b,1)
 data=Path('realms-data.mjs').read_text().replace('export const ','const ').replace('export function ','function ')
 (s/'realms-data.js').write_text("window.AetheriaRealmsData=(()=>{"+data+"\nreturn {REALMS,ITEMS,realmAt,near,seasonAt,SEASONS,bounds,isLandRealm,isCave,caveMouth,caveDepth,realmFloor,cavePass,caveApproach,plate,pieceRect,overlap,validPiece,safeRealmAccess,instanceKey}})();")
 (s/'realms-world.js').write_text(Path('realms-world.js').read_text())
 (s/'world-atlas.js').write_text(Path('world-atlas.js').read_text())
 def html(t):
  t=rep(t,'<script src="chronicle-world.js"></script>','<script src="chronicle-world.js"></script><script src="realms-data.js"></script><script src="realms-world.js"></script><script src="world-atlas.js"></script>')
  t=rep(t,'<button id="chronicleBtn"','<button id="realmBtn" aria-label="Wereldatlas" title="Wereldatlas (K)"><svg class="ui-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18"/></svg></button><button id="chronicleBtn"')
  t=rep(t,'<button id="chronicleHint"','<button id="realmHint" hidden></button><section class="panel" id="realmPanel" aria-label="Wereldatlas"><header><h2 id="realmTitle">Wereldatlas</h2><button id="realmClose" aria-label="Sluiten">×</button></header><p id="realmSeason"></p><p id="realmStatus" role="status"></p><div id="realmBody"></div></section><button id="chronicleHint"')
  t=rep(t,'<canvas class="map" id="map" width="270" height="270"></canvas><p>◆ Activiteit &nbsp; ● Jij</p>','<div class="mapTools"><button id="mapMinus" aria-label="Uitzoomen kaart">−</button><span id="mapZoom">100%</span><button id="mapPlus" aria-label="Inzoomen kaart">+</button><button id="mapCenter">Reset kaart</button></div><canvas class="map" id="map" width="720" height="560" aria-label="Interactieve wereldkaart"></canvas><p>Goud: tempels · Blauw: werelden · Groen: activiteiten · Witte pijl: jij</p><p id="mapInfo">Kies een locatie.</p><button id="mapGo" disabled>Reis naar locatie</button>')
  return rep(t,'</head>','<style>#realmPanel{width:min(450px,calc(100vw - 32px));max-height:calc(100dvh - 110px);overflow:auto}#realmPanel header{display:flex;align-items:center;justify-content:space-between}#realmPanel header h2{margin:0}#realmHint{position:fixed;bottom:158px;left:50%;transform:translateX(-50%);z-index:6;background:#cbe2f2;color:#234357;padding:9px 15px;border-radius:12px}#realmHint[hidden],body:not(.playing) #realmHint{display:none!important}#realmPanel button:disabled{opacity:.45}#mapPanel{width:min(780px,calc(100vw - 28px));max-height:calc(100dvh - 100px);overflow:auto}#mapPanel .map{display:block;width:100%;height:auto;max-height:52vh;object-fit:contain;touch-action:none;cursor:grab;background:#213944;border-radius:12px}.mapTools{display:flex;align-items:center;gap:8px;margin:6px 0}#mapZoom{min-width:52px;text-align:center}</style></head>')
 edit('index.html',html)
 def game(t):
  t=rep(t,'function height(x,z){let d=','function height(x,z){const r=window.AetheriaRealmsData.realmAt(x,z);if(r)return r.y;let d=')
  t=rep(t,'function walkHeight(x,z){return landscape','function walkHeight(x,z){const r=window.AetheriaRealmsData.realmAt(x,z);if(r)return r.y;return landscape')
  t=rep(t,'const waterFaces=landscape.waterFaces(terrain);','window.AetheriaRealms.build({decor,height,box,prism,crystal,face,limb,ellipsoid});const waterFaces=landscape.waterFaces(terrain);')
  t=rep(t,'const safe=window.AetheriaPlacement.nearest(window.aetheriaGame,x,z,.7,.7,3);','const safe=window.AetheriaRealmsData.realmAt(x,z)?null:window.AetheriaPlacement.nearest(window.aetheriaGame,x,z,.7,.7,3);')
  t=rep(t,'const data={got:crystals.map(c=>c.got),completed,x:player.x,z:player.z,avatar:player.avatar};','const realm=window.AetheriaRealmsData.realmAt(player.x,player.z),data={got:crystals.map(c=>c.got),completed,x:realm?4:player.x,z:realm?14:player.z,avatar:player.avatar};')
  t=rep(t,'window.AetheriaChronicle.attach({travel,notify});','window.AetheriaChronicle.attach({travel,notify});window.AetheriaRealms.init({travel,notify});window.AetheriaMap.setup({travel,notify});')
  t=rep(t,'let canMove=(x,z)=>window.AetheriaFrontier.allowed','let canMove=(x,z)=>window.AetheriaRealms.regionMove(player,x,z)??(window.AetheriaFrontier.allowed')
  t=rep(t,'window.AetheriaChronicle.state(),player.x,player.z,x,z);','window.AetheriaChronicle.state(),player.x,player.z,x,z));')
  t=rep(t,'water=window.AetheriaFrontier.water(player.x,player.z,height(player.x,player.z),landscape);','water=window.AetheriaRealmsData.realmAt(player.x,player.z)?null:window.AetheriaFrontier.water(player.x,player.z,height(player.x,player.z),landscape);')
  t=rep(t,'window.AetheriaChronicle.tick(player,now);','window.AetheriaChronicle.tick(player,now);window.AetheriaRealms.tick(player,now);')
  t=rep(t,'playerModel(dynamic);','window.AetheriaRealms.dynamic((x,y,z,w,h,d,c)=>box(dynamic,x,y,z,w,h,d,c));playerModel(dynamic);')
  t=rep(t,"function drawMap(){mc.clearRect(0,0,270,270);","function drawMap(){mc.clearRect(0,0,270,270);const r=window.AetheriaRealmsData.realmAt(player.x,player.z);if(r){mc.fillStyle='#283d49';mc.fillRect(0,0,270,270);let k=5.5;mc.fillStyle=r.color;mc.fillRect(135-r.w*k/2,135-r.d*k/2,r.w*k,r.d*k);mc.fillStyle='#fff';mc.font='14px system-ui';mc.fillText(r.name,12,20);mc.fillRect(135+(player.x-r.x)*k-3,135+player.z*k-3,6,6);return;}")
  a=t.index('function drawMap(){');b=t.index('let portraitView=false;',a);t=t[:a]+'function drawMap(){window.AetheriaMap.draw(mc,window.aetheriaGame,player)}\n'+t[b:]
  t=rep(t,'co=f.base.map(v=>clamp(v*(.83+sun*.34)*f.ao*255,0,255))','co=f.base.map(v=>clamp(v*(.83+sun*.34)*f.ao*255,0,255));const season=window.AetheriaRealmsData.seasonAt(Date.now()),tints=[[1.03,1.08,1.05],[1.10,1.0,.90],[1.35,.86,.61],[1.65,1.22,1.80]][season];co=co.map((v,i)=>clamp(v*tints[i],0,255))')
  t=rep(t,"window.AetheriaFXGuard.run('chronicle',","window.AetheriaRealms.seasonFX(ctx,W,H,clock,quality);window.AetheriaFXGuard.run('chronicle',")
  return rep(t,"$('dayLabel').textContent=label+","$('dayLabel').textContent=window.AetheriaRealmsData.SEASONS[window.AetheriaRealmsData.seasonAt(Date.now())]+' · '+label+")
 edit('game.js',game)
 def engine(t):
  t=rep(t,'let chronicleWorld=null;','let realmsWorld=window.AetheriaRealms.create(T,G,scene);let chronicleWorld=null;')
  t=rep(t,"window.AetheriaFXGuard.run('chronicle3d',()=>chronicleWorld?.update(clock,dt));","window.AetheriaFXGuard.run('realms3d',()=>realmsWorld.update(s.player));window.AetheriaFXGuard.run('chronicle3d',()=>chronicleWorld?.update(clock,dt));")
  t=rep(t,'const leafUniforms=[];','const leafUniforms=[],seasonalLeaves=[];')
  t=rep(t,'mat.customProgramCacheKey=()=> \'leaf-transmission-v2\';','mat.customProgramCacheKey=()=> \'leaf-transmission-v2\';seasonalLeaves.push(mat);')
  return rep(t,'tm.value=clock;wind.value=','const season=window.AetheriaRealmsData.seasonAt(Date.now());ground.material.color.setHex([0xe5ffe1,0xffffed,0xe7be88,0xe4f0ff][season]);grassMat.color.setHex([0xc3e8ac,0xd9edaf,0xe9aa6c,0xe3e8ed][season]);for(let m of seasonalLeaves)m.color.setHex([0xe1ffe2,0xffffff,0xefaf73,0xdce9ef][season]);tm.value=clock;wind.value=')
 edit('engine.js',engine)
