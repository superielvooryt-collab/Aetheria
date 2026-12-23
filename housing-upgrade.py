from pathlib import Path
def apply(root):
 s=root/'src'
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 (s/'housing.js').write_text(Path('housing.js').read_text())
 def html(t):
  t=rep(t,'<script src="realms-world.js"></script>','<script src="housing.js"></script><script src="realms-world.js"></script>')
  t=rep(t,'<button id="realmBtn"','<button id="housingBtn" aria-label="Bouwen en inrichten" title="Bouwen en inrichten (H)"><svg class="ui-icon" viewBox="0 0 24 24"><path d="M3 11 12 3l9 8v10H3zM9 21v-7h6v7"/></svg></button><button id="realmBtn"')
  t=rep(t,'<section class="panel" id="realmPanel"','''<section class="panel" id="housingPanel" aria-label="Bouwen en inrichten"><header><h2>Bouwen &amp; inrichten</h2><button id="housingClose" aria-label="Sluiten">×</button></header><p id="housingCount"></p><label for="housingItem">Kies een object</label><select id="housingItem"></select><p class="small">Klik op een bouwvak op de plattegrond. Loop dichterbij om verder te bouwen.</p><canvas id="housingPlan" width="360" height="288" aria-label="Plattegrond met bouwvakken"></canvas><div class="buildMove"><button data-housing="-1,0" aria-label="Links">←</button><button data-housing="0,-1" aria-label="Omhoog">↑</button><button data-housing="0,1" aria-label="Omlaag">↓</button><button data-housing="1,0" aria-label="Rechts">→</button><button id="housingRotate">↻ 90°</button></div><p id="housingStatus" role="status"></p><button id="housingPlace">Plaats object</button><button id="housingUndo">Ongedaan maken</button><details><summary>Objecten in de buurt · aanpassen</summary><div id="housingObjects"></div><button id="housingRemove" disabled>Verwijder object</button><button id="housingCancel" hidden>Annuleer bewerken</button></details></section><section class="panel" id="realmPanel"''')
  return rep(t,'</head>','''<style>#housingPanel{position:fixed;top:82px;right:16px;z-index:95;width:min(410px,calc(100vw - 26px));max-height:calc(100dvh - 105px);overflow:auto;background:#10292e;color:#eef6e9;border:1px solid #6f8e79;border-radius:20px;padding:17px;box-shadow:0 20px 70px #000b;pointer-events:auto}#housingPanel header{display:flex;justify-content:space-between;align-items:center}#housingPanel h2{margin:0;font-size:19px}#housingPanel p{margin:8px 0}#housingPanel select{display:block;width:100%;margin:7px 0;padding:10px;background:#1f3a40;color:#fff;border:1px solid #72928b;border-radius:10px}#housingPlan{display:block;width:min(100%,37.5dvh);height:auto;margin:auto;background:#172a2c;cursor:crosshair;border-radius:10px;touch-action:manipulation}.buildMove{display:flex;gap:4px;justify-content:space-between;margin:9px 0}.buildMove button{min-width:0;flex:1;padding:8px!important}#housingPlace{background:#a9e3b1;color:#153729;width:100%;margin-bottom:5px}#housingStatus[data-valid="true"]{color:#a7e9ac}#housingStatus[data-valid="false"]{color:#f4a8a2}#housingObjects{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:6px 0}#housingPanel details{margin-top:10px}body:not(.playing) #housingPanel{display:none!important}body:has(#housingPanel.show) #labels{visibility:hidden}@media(max-width:850px){#housingPanel{top:116px;max-height:calc(100dvh - 130px)}}</style></head>''')
 edit('index.html',html)
 def realm(t):
  t=rep(t,'const state=()=>window.AetheriaChronicle?.state()','const state=()=>window.AetheriaHousing?.state()||window.AetheriaChronicle?.state()')
  a=t.index('    // Cutaway interior:');b=t.index('    floor(11,0,14,24',a)
  t=t[:a]+'''    // Two full-scale unfurnished rooms, walkable open-front entrance and timber detailing.
    floor(-6.5,-1,12,16,'#a48362',.04);
    for(let i=0;i<24;i++)B(x-12.25+i*.5,y+.04,z-1,.018,.012,16,'#836649');
    S(-12.4,-1,.3,3.15,16,'#d8c6a9');S(-6.5,-9,12,.0+3.15,.3,'#d8c6a9');
    S(-.65,-5,.3,3.15,8,'#d8c6a9');S(-.65,4.6,.3,3.15,4.8,'#d8c6a9');
    S(-10.2,-1,4.4,2.95,.24,'#c6b397');S(-2.8,-1,4.3,2.95,.24,'#c6b397');
    // Front wall has a real, wide doorway. Roof edge is cut away for third-person camera.
    S(-10.5,7,3.6,2.75,.28,'#d8c6a9');S(-2.45,7,3.6,2.75,.28,'#d8c6a9');
    for(let dz of [-9,-1,7]){B(x-6.5,y+2.94,z+dz,12.2,.19,.23,'#74543b');for(let dx of [-12.4,-.65])B(x+dx,y,z+dz,.20,3.15,.20,'#74543b')}
    for(let dz of [-6.4,3.0]){B(x-12.15,y+1.05,z+dz,.08,1.30,1.65,'#48717c');B(x-12.08,y+1.05,z+dz,.08,.07,1.65,'#ab8b62');B(x-12.08,y+1.05,z+dz,.08,1.30,.06,'#ab8b62')}
    B(x-6.5,y+.02,z+8,3.2,.035,1.8,'#8e9b91');
''' + t[b:]
  # Replace redundant old build UI with dedicated builder.
  a=t.index("   if(r.id==='home'&&p?.home){let a=section('Bouwtuin'");b=t.index('\n  }else{',a)
  t=t[:a]+"""   if(r.id==='home'&&p?.home){let a=section('Jouw inrichting','Bouw in beide kamers en in de tuin.');btn(a,'Open bouwmenu (H)',()=>window.AetheriaHousing.show())}"""+t[b:]
  t=rep(t,"function previewPiece(){return preview&&$('realmPanel')?.classList.contains('show')?preview:null}","function previewPiece(){return window.AetheriaHousing?.preview()||null}")
  t=rep(t,'let a=D.pieceRect(p),i=D.ITEMS[p.item],x=p.x,y=3,z=p.z','let a=D.pieceRect(p),i=D.ITEMS[p.item],x=p.x,y=3.055,z=p.z')
  t=rep(t,"  else {b(0,.82,0,1.75,.12,1.75,i.color);for(let s of [-1,1])for(let t of [-1,1])b(s*.68,0,t*.68,.13,.82,.13,i.color)}",'''  else if(p.item===5||p.item===11){let d=p.item===5?1.75:.8;b(0,.82,0,1.75,.12,d,i.color);for(let s of [-1,1])for(let t of [-1,1])b(s*.68,0,t*(d/2-.14),.13,.82,.13,i.color)}
  else if(p.item===6){b(0,0,0,1.85,.32,2.8,'#75533c');b(0,.32,0,1.73,.27,2.65,'#f1e7ce');b(0,.59,.35,1.73,.09,1.9,i.color);for(let s of [-1,1])b(s*.43,.59,-.9,.78,.13,.52,'#f0ebdd');b(0,0,-1.35,1.85,1.0,.13,'#75533c')}
  else if(p.item===7){b(0,0,0,.7,.42,.7,'#70513d');b(0,.42,0,.76,.14,.7,i.color);b(0,.42,-.34,.78,.56,.12,i.color);for(let s of [-1,1])b(s*.34,.40,0,.14,.29,.7,i.color)}
  else if(p.item===8){b(0,0,0,2.8,.87,.82,i.color);b(0,.87,0,2.9,.08,.88,'#d7c6a9');for(let j of [-1,0,1]){b(j*.91,.06,.42,.85,.66,.05,'#72847a');b(j*.91,.61,.47,.23,.04,.05,'#d2bb83')}b(.7,.95,0,.66,.025,.59,'#5d757b');b(.7,.95,-.30,.05,.22,.05,'#a4b9bd');b(-.7,.95,0,.7,.025,.55,'#484f4c')}
  else if(p.item===9){b(0,0,0,1.8,2.12,.8,i.color);for(let s of [-1,1]){b(s*.45,.09,.43,.84,1.94,.07,'#b49670');b(s*.10,1.05,.49,.055,.18,.05,'#d7b778')}}
  else if(p.item===10){b(0,0,-.18,1.9,.2,.7,i.color);for(let s of [-1,1])b(s*.76,.2,-.12,.38,1.8,.72,i.color);b(0,1.55,-.12,1.9,.34,.8,i.color);b(0,.25,-.28,1.12,1.3,.22,'#363231');b(0,.29,.02,.65,.26,.24,'#ad7350');b(0,.45,.02,.35,.30,.15,'#ffb95a')}
  else if(p.item===12){b(0,0,-.15,1.8,1.18,.52,i.color);b(0,.70,.19,1.8,.14,.42,i.color);for(let j=0;j<20;j++){b(-.8+j*.083,.84,.27,.078,.026,.26,'#eee8d8');if(j%7!==2&&j%7!==6)b(-.77+j*.083,.866,.19,.044,.036,.13,'#252629')}}
  else if(p.item===13||p.item===14){for(let s of [-1,1])b(s*.87,0,0,.15,2.6,.25,'#76573c');b(0,0,0,1.9,p.item===13?2.6:.85,.2,i.color);b(0,2.2,0,1.9,.4,.24,'#997854');if(p.item===14){b(0,.9,0,1.62,1.28,.08,'#7faab3');b(0,.9,0,.06,1.28,.12,'#977854');b(0,1.48,0,1.62,.06,.12,'#977854')}}
  else if(p.item===15){for(let s of [-1,1])b(s*.82,0,0,.17,1,.17,i.color);for(let h of [.3,.7])b(0,h,0,1.8,.13,.13,i.color)}
  else if(p.item===16){b(0,0,0,1.8,.23,1.8,'#788e8e');b(0,.23,0,1.50,.08,1.50,'#8bd6e5');for(let s of [-1,1]){b(s*.81,.23,0,.18,.25,1.8,'#9baca5');b(0,.23,s*.81,1.8,.25,.18,'#9baca5')}b(0,.31,0,.37,1.0,.37,'#a4b4ac');b(0,1.28,0,.25,.17,.25,'#98e6ee')}
  else if(p.item===17){b(0,0,0,.54,.42,.54,'#b87e58');b(0,.40,0,.09,.75,.09,'#64724d');for(let j=0;j<6;j++)b(Math.sin(j*2.4)*.21,.56+j*.09,Math.cos(j*2.4)*.21,.31,.11,.31,i.color)}''')
  t=rep(t,'for(let q of p?.builds||[])piecesRender(q,B);','for(let q of p?.builds||[])if(q.id!==window.AetheriaHousing?.editing())piecesRender(q,B);')
  t=rep(t,'valid=D.validPiece(q,p?.builds||[])&&D.near(pos,q,8)&&!(Math.abs(pos.x-a.x)<a.w/2+.4&&Math.abs(pos.z-a.z)<a.d/2+.4)','valid=window.AetheriaHousing.valid(q)')
  return t
 edit('realms-world.js',realm)
 def game(t):
  t=rep(t,'function interact(){if(window.AetheriaRealms.caveInteract','function interact(){if(window.AetheriaHousing.interact(player))return;if(window.AetheriaRealms.caveInteract')
  t=rep(t,'window.AetheriaRealms.init({travel,notify});','window.AetheriaRealms.init({travel,notify});window.AetheriaHousing.init({travel,notify});')
  t=rep(t,'window.AetheriaRealms.tick(player,now);','window.AetheriaHousing.tick(player,now);window.AetheriaRealms.tick(player,now);')
  return rep(t,'const cavePrompt=window.AetheriaRealms.cavePrompt(player)','const cavePrompt=window.AetheriaHousing.prompt(player)||window.AetheriaRealms.cavePrompt(player)')
 edit('game.js',game)

 def architecture(t):
  t=rep(t,"y=height(x,z)+.18,w=5.8,d=4.6;home.y=y;","y=Math.max(...Array.from({length:7},(_,i)=>Array.from({length:7},(_,j)=>height(x+(i/6-.5)*5.8,z+(j/6-.5)*4.6))).flat())+.06,w=5.8,d=4.6;home.y=y;")
  t=rep(t,"cube(x,y+.10,z,w,2.50,d,'#e1c9a0');","""const wall=(xx,zz,ww,dd)=>{cube(xx,y+.31,zz,ww,2.31,dd,'#e1c9a0');home.solids.push({x:xx,z:zz,w:ww,d:dd})};home.solids=[];
wall(x,z-d/2,w,.22);for(let s of [-1,1]){wall(x+s*(w/2-.10),z,.20,d);wall(x+s*1.82,z+d/2,2.16,.22)}cube(x,y+2.28,z+d/2,1.48,.34,.22,'#e1c9a0');
""")
  # remove the cross beam across the open front doorway
  t=rep(t,"cube(x,y+1.18,z+s*(d*.5+.07),w,.11,.13,cross);","if(s<0)cube(x,y+1.18,z+s*(d*.5+.07),w,.11,.13,cross);else for(let k of [-1,1])cube(x+k*1.85,y+1.18,z+d*.5+.07,2.1,.11,.13,cross);")
  a=t.index("cube(x,y+.14,front,1.12");b=t.index("cube(x,y+.03,front+.29",a)
  t=t[:a]+"""for(let s of [-1,1])cube(x+s*.70,y+.31,front,.12,2.02,.16,'#654a36');cube(x,y+2.31,front,1.48,.13,.16,'#654a36');"""+t[b:]
  # Furniture in public cottages: miniature distinct furnished spaces, not editable.
  t=rep(t,"// Decorative side windows","""const furnishing=(xx,zz,ww,dd,h,c)=>{cube(xx,y+.31,zz,ww,h,dd,c);home.solids.push({x:xx,z:zz,w:ww,d:dd})};
furnishing(x-1.65,z-.85,1.35,1.95,.35,'#825e42');cube(x-1.65,y+.66,z-.85,1.25,.25,1.85,['#9cb9ae','#c9a17c','#8fa4bf'][index]);cube(x-1.65,y+.91,z-1.50,1.18,.13,.42,'#e8ddc8');
furnishing(x+1.75,z-.95,1.15,.62,.9,'#936d4a');cube(x+1.75,y+1.21,z-.95,1.25,.09,.69,'#bba17e');cube(x+1.75,y+1.30,z-.95,.28,.32,.28,'#bfa66b');
for(let j=0;j<8;j++)cube(x,y+.316,z-1.65+j*.45,5.4,.009,.015,'#846c4d');
// Decorative side windows""")
  return t
 edit('architecture.js',architecture)
 def cottage_game(t):
  t=rep(t,"function walkHeight(x,z){const r=","""function cottageZone(x,z,p=0){return [[-14,13],[25,8],[-8,-17]].some(([a,b])=>Math.abs(x-a)<3.15+p&&Math.abs(z-b)<3.65+p)}
function walkHeight(x,z){const h=window.aetheriaGame?.homes?.find(h=>Math.abs(x-h.x)<h.w/2+.10&&Math.abs(z-h.z)<h.d/2+.16);if(h)return h.y+.31;const porch=window.aetheriaGame?.homes?.find(h=>Math.abs(x-h.x)<1.43&&z>h.z+h.d/2&&z<h.z+h.d/2+1.5);if(porch)return Math.max(height(x,z),porch.y+.31-(z-porch.z-porch.d/2)*.24);const r=""")
  t=rep(t,"canopy.push({x,y,z,s,pine:isPine,bloom});","if(cottageZone(x,z,.9)){decor.splice(trunkStart);return}canopy.push({x,y,z,s,pine:isPine,bloom});")
  t=rep(t,"grass.push({x,y,z,a,h,color})","if(!cottageZone(x,z,.10))grass.push({x,y,z,a,h,color})")
  t=rep(t,"!homes.some(h=>window.AetheriaPlacement.blocks(h,player.x,player.z,x,z))","!homes.some(h=>(h.solids||[h]).some(o=>window.AetheriaPlacement.blocks(o,player.x,player.z,x,z)))")
  return t
 edit('game.js',cottage_game)
