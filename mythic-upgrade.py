from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 for f in ['mythic.js','placement.js']:(s/f).write_text(Path(f).read_text())
 edit('index.html',lambda t:rep(t,'<script src="living-world.js">','<script src="mythic.js"></script><script src="placement.js"></script><script src="living-world.js">'))
 def living(t):
  t=rep(t,"const legendary={dragon:dragon('dragon'),phoenix:dragon('phoenix'),manta:dragon('manta')};","const legendary=Object.fromEntries(['dragon','phoenix','manta'].map(n=>[n,window.AetheriaMythic?window.AetheriaMythic.create(T,scene,n):dragon(n)]));")
  t=rep(t,'g.scale.setScalar(p.scale);','g.scale.setScalar(p.scale);if(g.userData.mythicUpdate){g.userData.mythicUpdate(p);return}')
  t=rep(t,'if(p&&!window.aetheriaThree){','if(p&&!window.aetheriaThree&&window.AetheriaMythic)window.AetheriaMythic.draw(ctx,project,p);else if(p&&!window.aetheriaThree){')
  return rep(t,'y=62+Math.sin(a*1.1)*9+(1-intro)*42','y=39+Math.sin(a*1.1)*7+(1-intro)*62')
 edit('living-world.js',living)
 def game(t):
  t=rep(t,'player.x=x;player.z=z;player.y=walkHeight(x,z);',"const safe=window.AetheriaPlacement.nearest(window.aetheriaGame,x,z,.7,.7,3);if(safe){x=safe.x;z=safe.z}player.x=x;player.z=z;player.y=walkHeight(x,z);")
  t=rep(t,'return;active=true;document.body.classList.add("playing")','return;const safe=window.AetheriaPlacement.nearest(window.aetheriaGame,player.x,player.z,.7,.7,5);if(safe){player.x=safe.x;player.z=safe.z;player.y=walkHeight(safe.x,safe.z)}active=true;document.body.classList.add("playing")')
  t=rep(t,'!homes.some(h=>Math.abs(x-h.x)<h.w*.5+.18&&Math.abs(z-h.z)<h.d*.5+.18);','!homes.some(h=>window.AetheriaPlacement.blocks(h,player.x,player.z,x,z))&&!window.AetheriaPlacement.furnitureBlocks(window.aetheriaGame,window.AetheriaChronicle.state(),player.x,player.z,x,z);')
  t=rep(t,'playerModel(dynamic);',"if(!window.AetheriaSolo&&window.AetheriaChronicle.state()?.furniture){const state=window.AetheriaChronicle.state();window.AetheriaPlacement.slots(window.aetheriaGame).forEach((q,i)=>{if(!q||!Object.hasOwn(state.furniture,i))return;let f=window.AetheriaPlacement.foundation(window.aetheriaGame,q.x,q.z,q.w,q.d),x=q.x,z=q.z,y=f.top;box(dynamic,x,f.bottom,z,q.w,f.top-f.bottom,q.d,'#7d8983');let k=state.furniture[i];if(k===0){box(dynamic,x,y+.42,z,1.05,.10,.46,'#866044');box(dynamic,x,y+.58,z-.20,1.05,.32,.08,'#866044');for(let s of [-1,1])box(dynamic,x+s*.42,y,z,.10,.42,.34,'#7d8983')}else if(k===1){box(dynamic,x,y,z,.11,1.35,.11,'#866044');crystal(dynamic,x,y+1.4,z,.18,.3,clock,'#ffe6a3')}else if(k===2){box(dynamic,x,y,z,.88,.36,.55,'#866044');for(let s of [-1,0,1])crystal(dynamic,x+s*.25,y+.43,z,.16,.19,clock,'#658654')}else{box(dynamic,x,y,z,.12,1,.12,'#866044');box(dynamic,x,y+.85,z,.5,.4,.65,'#cdaf69')}})}playerModel(dynamic);")
  return rep(t,'const p=window.AetheriaSkyEvents.focus();','const p=window.AetheriaLiving.arrival(worldOverride?.kind,Math.max(0,clock-(worldOverride?.start||clock)))||window.AetheriaSkyEvents.focus();')
 edit('game.js',game)
