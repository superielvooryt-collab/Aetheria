from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 data=(Path('market-data.mjs').read_text().split('export const OUTFITS=')[0]+Path('world-lots.mjs').read_text().split('\n',1)[1]).replace('export const ','const ').replace('export function ','function ')
 (s/'world-lots.js').write_text('window.AetheriaWorldLots=(()=>{'+data+'\nreturn {LOTS,WILDS,ALL_LOTS,HOUSE,EXTRAS,definition,kindOf,isHouse,togglable,supports,lotAt,worldRect,hit,withinHouse,validWorld,houseWalls,linearKind,linearJoin,snapLinear}})();')
 (s/'world-builder.js').write_text(Path('world-builder.js').read_text())
 def html(t):
  t=rep(t,'<script src="biomes-world.js"></script>','<script src="world-lots.js"></script><script src="biomes-world.js"></script>')
  t=rep(t,'<script src="housing.js"></script>','<script src="world-builder.js"></script><script src="housing.js"></script>')
  t=rep(t,'<section class="panel" id="housingPanel"','''<section class="panel" id="worldBuildPanel"><header><h2>Bouwen op het hoofdeiland</h2><button id="worldBuildClose" aria-label="Sluiten">×</button></header><p id="worldBuildCount"></p><label for="worldBuildLot">Bouwgebied</label><div class="buildMove"><select id="worldBuildLot"></select><button id="worldBuildTravel">Reis</button></div><label for="worldBuildItem">Object</label><select id="worldBuildItem"></select><div class="buildMove"><button data-world-nudge="-1,0">←</button><button data-world-nudge="0,-1">↑</button><button data-world-nudge="0,1">↓</button><button data-world-nudge="1,0">→</button><button id="worldBuildRotate">↻</button></div><button id="worldBuildFollow" aria-pressed="false">Preview volgt camera · Vastzetten (G)</button><p class="buildHint">Loop met WASD of joystick · V draaien · Enter plaatsen</p><p id="worldBuildStatus" role="status"></p><button id="worldBuildPlace">Plaats in de wereld</button><button id="worldBuildUndo">Ongedaan maken</button><details><summary>Eigen objecten aanpassen</summary><div id="worldBuildObjects"></div><button id="worldBuildRemove">Verwijder object</button></details></section><section class="panel" id="housingPanel"''')
  return rep(t,'</head>','''<style>#worldBuildPanel{position:fixed;right:10px;top:80px;width:min(330px,calc(100vw - 20px));max-height:calc(100dvh - 100px);z-index:96;overflow:auto;background:#10292ef5;border:1px solid #6f8e79;border-radius:16px;padding:12px;color:#eef6e9;pointer-events:auto}#worldBuildPanel header{display:flex;align-items:center;justify-content:space-between}#worldBuildPanel h2{font-size:17px;margin:0}#worldBuildPanel p{font-size:12px;margin:6px 0}#worldBuildPanel select{width:100%;min-width:0;background:#203d40;color:white;border:1px solid #6a8c82;padding:6px;border-radius:8px}#worldBuildPanel button{padding:7px}#worldBuildPlace{background:#a9e3b1;color:#153729;width:100%}#worldBuildFollow{width:100%;margin-top:5px;background:#244c49;color:#e3f2d9}.buildHint{color:#a7c7b9}#worldBuildObjects{display:grid;gap:4px}body:not(.playing) #worldBuildPanel{display:none!important}@media(max-width:850px){#worldBuildPanel{top:72px;bottom:auto;right:6px;max-height:42dvh;width:min(280px,62vw);padding:8px}.nativeAuth{padding:8px!important}.nativeCard{max-height:calc(100dvh - 16px)!important}#sharePanel{max-height:calc(100dvh - 100px);overflow:auto;overscroll-behavior:contain}}.nativeAuth{z-index:300!important}</style></head>''')
 edit('index.html',html)
 edit('housing.js',lambda t:rep(t,"if(!inHome()){if(!state()?.home)","if(pos&&!D.realmAt(pos.x,pos.z)){window.AetheriaWorldBuilder.show();return}if(!inHome()){if(!state()?.home)"))
 def game(t):
  t=rep(t,'window.AetheriaHousing.init({travel,notify});','window.AetheriaHousing.init({travel,notify});window.AetheriaWorldBuilder.init({travel,notify});')
  t=rep(t,'window.AetheriaHousing.tick(player,now);','window.AetheriaHousing.tick(player,now);window.AetheriaWorldBuilder.tick(player);')
  t=rep(t,'&&!window.AetheriaPlacement.furnitureBlocks','&&!window.AetheriaWorldBuilder.blocks(player.x,player.z,x,z)&&!window.AetheriaPlacement.furnitureBlocks')
  return rep(t,'if(shape(x,z)>.94||height(x,z)<.2)continue;','if(shape(x,z)>.94||height(x,z)<.2||window.AetheriaWorldLots.lotAt(x,z,2))continue;')
 edit('game.js',game)
 def realms(t):
  t=rep(t,'function piecesRender(p,B){let a=D.pieceRect(p),i=D.ITEMS[p.item],x=p.x,y=3.055,z=p.z','function piecesRender(p,B,base=3.055){let a=D.pieceRect(p),i=D.ITEMS[p.item],x=p.x,y=base,z=p.z')
  return rep(t,'function dynamic(B){const p=state(),r=pos&&D.realmAt(pos.x,pos.z);','function dynamic(B){const p=state(),r=pos&&D.realmAt(pos.x,pos.z);window.AetheriaWorldBuilder.renderWorld(B,piecesRender);')
 edit('realms-world.js',realms)
