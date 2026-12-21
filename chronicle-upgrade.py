from pathlib import Path
import re
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 (s/'chronicle-data.js').write_text(Path('chronicle-data.mjs').read_text().replace('export const DATA=','window.AetheriaChronicleData=',1))
 for f in ['chronicle-ui.js','chronicle-world.js']:(s/f).write_text(Path(f).read_text())
 def html(t):
  t=rep(t,'<script src="game.js"></script>','<script src="chronicle-data.js"></script><script src="chronicle-ui.js"></script><script src="chronicle-world.js"></script><script src="game.js"></script>')
  t=rep(t,'<button id="adventureBtn"','<button id="chronicleBtn" aria-label="Kroniek" title="Kroniek (J)"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h7a3 3 0 0 1 3 3v15H7a3 3 0 0 1-3-3zM14 6a3 3 0 0 1 3-3h3v15a3 3 0 0 1-3 3h-3M7 8h4M7 12h4"/></svg></button><button id="adventureBtn"')
  t=rep(t,'<div id="frontierHud"','<button id="chronicleHint" hidden aria-label="Kroniek interactie"></button><section class="panel" id="chroniclePanel" aria-label="Kroniek"><header><h2>Kroniek · Zeven Zegels</h2><button id="chronicleClose" aria-label="Kroniek sluiten">×</button></header><p id="chronicleLevel">Verbinding maken…</p><p id="chronicleNote" role="status"></p><div id="chronicleBody"></div></section><div id="frontierHud"')
  return rep(t,'</head>','''<style>
#chroniclePanel{width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 110px);overflow:auto}#chroniclePanel header{display:flex;align-items:center;justify-content:space-between;gap:12px}#chroniclePanel header h2{margin:0}#chronicleClose{min-width:36px;font-size:20px}#chronicleLevel{font-weight:650;color:#f6dfa2}#chronicleNote{color:#d2edc6;min-height:1em;font-size:13px}.chronicleSection{border:1px solid #718b7960;border-radius:12px;padding:13px;margin:10px 0;background:#173634b8}.chronicleSection h3{margin:0 0 6px;font-size:16px}.chronicleSection p{font-size:13px;line-height:1.45;margin:4px 0 8px}.chronicleSection button{margin:3px;padding:7px 10px;font-size:12px}.chronicleSection progress{width:100%;display:block;accent-color:#cfe3ab;margin:10px 0}.chroniclePuzzle{padding:10px;border-radius:9px;background:#38534d;font-size:13px;margin:8px 0}.chronicleActions{display:flex;flex-wrap:wrap;gap:4px}#chronicleHint{position:fixed;bottom:115px;left:50%;transform:translateX(-50%);z-index:6;background:#d6e8b8;color:#19392f;border-radius:14px;padding:10px 16px}#chronicleHint[hidden],body:not(.playing) #chronicleHint{display:none!important}
</style></head>''')
 edit('index.html',html)
 def game(t):
  t=rep(t,"window.AetheriaFrontier.attach({travel,notify,height:walkHeight});","window.AetheriaFrontier.attach({travel,notify,height:walkHeight});window.AetheriaChronicle.attach({travel,notify});")
  t=rep(t,"window.AetheriaFrontier.tick(player,now);","window.AetheriaFrontier.tick(player,now);window.AetheriaChronicle.tick(player,now);")
  t=rep(t,'playerModel(dynamic);',"if(!window.AetheriaSolo&&window.AetheriaChronicle.state()){const CD=window.AetheriaChronicleData,cs=window.AetheriaChronicle.state();for(let n of CD.npcs)avatar(dynamic,{x:n.x,y:walkHeight(n.x,n.z),z:n.z,angle:0,avatar:n.id==='oren'?'boy':'girl',cosmetic:'default'},clock,undefined,undefined,0);for(let t of CD.treasures)if(!cs.treasures.includes(t.id)){let y=height(t.x,t.z);box(dynamic,t.x,y,t.z,.65,.38,.42,'#866044');box(dynamic,t.x,y+.38,t.z,.68,.09,.45,'#cdaf69')}if(cs.home){let h=homes[0],z=h.z+h.d/2+.63;box(dynamic,h.x-1.6,height(h.x-1.6,z),z,.95,.45,.4,'#886247');crystal(dynamic,h.x+1.6,height(h.x+1.6,z)+.75,z,.17,.22,clock,'#a6d9fc')}if(cs.garden){let g=CD.sites.garden;for(let i=0;i<5;i++){let x=g.x-2+i*.45,z=g.z+1;prism(dynamic,x,height(x,z),z,.16,.4,6,'#769d54')}}}playerModel(dynamic);")
  return rep(t,"window.AetheriaFXGuard.run('frontier',","window.AetheriaFXGuard.run('chronicle',()=>window.AetheriaChronicle.draw(ctx,three&&window.aetheriaThree?three.project:project,window.aetheriaGame,clock));window.AetheriaFXGuard.run('frontier',")
 edit('game.js',game)
 def lobby(t):
  t=rep(t,'social:window.AetheriaSocial.take(),','social:window.AetheriaSocial.take(),chronicle:window.AetheriaChronicle.take(),')
  return rep(t,'window.AetheriaSocial.receive(data.social);','window.AetheriaSocial.receive(data.social);window.AetheriaChronicle.receive(data.chronicle);')
 edit('lobby.js',lobby)
 def engine(t):
  t=rep(t,'let self=avatar(),others=new Map();','let self=avatar(),others=new Map();let chronicleWorld=null;window.AetheriaFXGuard.run("chronicle3d",()=>{chronicleWorld=window.AetheriaChronicleWorld.create(T,G,scene,avatar,animate)});')
  return rep(t,"window.AetheriaFXGuard.run('frontier3d',()=>frontier?.update(s));","window.AetheriaFXGuard.run('chronicle3d',()=>chronicleWorld?.update(clock,dt));window.AetheriaFXGuard.run('frontier3d',()=>frontier?.update(s));")
 edit('engine.js',engine)
 # Existing authored houses gain larger, credible dimensions; matching collision dimensions are already updated from this function.
 edit('architecture.js',lambda t:rep(t,'w=4.25,d=3.45','w=5.8,d=4.6'))
