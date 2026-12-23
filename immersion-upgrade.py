import re
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 def html(t):
  t=rep(t,'#installApp,#installHint,#intro #start,#intro #nativeAuthOpen,#intro #accountLogin{display:none!important}','#installApp,#installHint{display:none!important}')
  t=t.replace('Je begint altijd alleen. Kies zelf wie je wereld kan bezoeken.','Kies zelf wie je wereld kan bezoeken.')
  t=t.replace('Openbare multiplayer','Multiplayer').replace('Speel samen in de openbare wereld','Direct samen spelen in de openbare wereld').replace('Maak een account of log in','Log in en speel direct samen')
  return rep(t,'</head>','''<style>
  #intro .playModes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  #intro .playMode{min-height:84px;gap:12px;padding:13px;border:1px solid #e0e9ce55;border-radius:15px;text-align:left;background:linear-gradient(145deg,#214139ee,#132c2cec)}
  #intro .onlineMode{background:linear-gradient(145deg,#304e61ee,#192e43ee)}#intro .playMode[hidden]{display:none!important}
  #intro #accountLogin{grid-column:1/-1;min-height:50px}#intro .playMode small{white-space:normal;line-height:1.35}
  #contextStack{position:fixed;z-index:65;left:50%;bottom:88px;transform:translateX(-50%);width:min(440px,94vw);display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}
  #contextStack>*{position:relative!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;transform:none!important;margin:0!important;max-width:100%;white-space:normal;text-align:center;line-height:1.25;overflow-wrap:anywhere}
  #contextStack button{pointer-events:auto;min-height:36px}#contextStack #notice:not(.show),#contextStack>[hidden],body:not(.playing) #contextStack{display:none!important}
  body:has(.panel.show) #contextStack{visibility:hidden}
  @media(max-width:850px){#contextStack{bottom:155px;width:min(320px,64vw);gap:4px}#contextStack>*{font-size:12px;padding:6px 9px!important}#intro .playModes{grid-template-columns:1fr}#intro .playMode{min-height:64px}}
  </style></head>''')
 edit('index.html',html)
 def game(t):
  t=rep(t,'return window.AetheriaFrontier.terrain(x,z,landscape.terrain(window.AetheriaBiomes.ground(x,z,expansion.terrain(base,x,z)),x,z))','''let h=window.AetheriaFrontier.terrain(x,z,landscape.terrain(window.AetheriaBiomes.ground(x,z,expansion.terrain(base,x,z)),x,z));const cave=window.AetheriaRealmsData.caveApproach(x,z);if(cave){const blend=Math.max(0,Math.min(1,(5-Math.abs(z-cave.z))/2))*Math.max(0,Math.min(1,(Math.abs(x)-77)/12));h=h*(1-blend)+cave.y*blend}return h''')
  t=rep(t,'sunLight=atmosphere.light;','sunLight=atmosphere.light;')
  t=t.replace("hour<5||hour>=21?'Sterrennacht':hour<7?'Dageraad':hour>=18?'Avondschemer':hour>=16?'Gouden uur'","hour<5||hour>=19.5?'Sterrennacht':hour<7?'Dageraad':hour>=18?'Avondschemer':hour>=16?'Gouden uur'")
  t=rep(t,'v*(.83+sun*.34)*f.ao*255','v*(.30+.54*sunLight+sun*.32*sunLight)*f.ao*255')
  t=rep(t,'sunLight=atmosphere.light;','sunLight=atmosphere.light;')
  return t
 edit('game.js',game)
 def realms(t):
  t=t.replace('mouth={x:-40,z:8}','mouth=deep.gate')
  t=rep(t,'for(let side of [-1,1]){B(x+side*(w/2-.16),y,z,.32,.55,d,\'#71867c\');','for(let side of [-1,1]){if(!D.isCave(r))B(x+side*(w/2-.16),y,z,.32,.55,d,\'#71867c\');')
  t=rep(t,"const e=r.exit;P(x+e.x,y,z+e.z,1.2,.10,12,'#d7c391');","const e=r.exit;if(!D.isCave(r))P(x+e.x,y,z+e.z,1.2,.10,12,'#d7c391');")
  for a in ["B(x+side*(w/2+.3),y,z,1.5,10,d+2,'#324753')","B(x+side*(w/2+.2),y,z,1.2,9,d+1,'#36535c')"]:
   t=rep(t,a,"if(side===-Math.sign(x)){for(const s of [-1,1])B(x+side*(w/2+.3),y,z+s*(d/4+1.35),1.5,9,d/2-2.7,'#465154');B(x+side*(w/2+.3),y+3.4,z,1.5,5.6,5.4,'#405054')}else "+a)
  # Sloped faceted rock mass, irregular stalactites and an actual open entry.
  t=rep(t,'window.AetheriaRealmScenery.build(r,','''if(D.isCave(r)){const m=D.caveMouth(r),dir=Math.sign(x);for(let i=0;i<12;i++){const dz=(i%2?1:-1)*(3.1+(i%6)*.82),xx=m.x+dir*(1.2+(i%4)*2.1);ellipsoid(decor,xx,y+2.7+(i%3)*.65,z+dz,2.1+(i%3)*.35,3.8+(i%4)*.5,1.65,'#536160',5,9)}for(let i=0;i<15;i++){const xx=x+(Math.sin(i*37)*.38)*w,zz=z+Math.cos(i*13)*d*.38;P(xx,y+6.6+(i%3)*.35,zz,.12,2.3,7,'#566263',.65)}for(let i=0;i<5;i++){const xx=m.x+dir*(1+i*2);ellipsoid(decor,xx,y+5.25,z,2.4,1.8,3.4,'#485a58',5,10)}}
   window.AetheriaRealmScenery.build(r,''')
  a=t.index('function regionMove(');b=t.index(' function open()',a)
  t=t[:a]+'''function regionMove(old,x,z){let r=D.realmAt(old.x,old.z),next=D.realmAt(x,z);if(!r&&!next)return null;
  if(r!==next){const c=r||next;if(!D.isCave(c)||r&&next)return false;const m=D.caveMouth(c);return Math.abs(z-m.z)<2.05&&Math.abs(old.z-m.z)<2.05&&Math.abs(x-m.x)<1.2&&Math.abs(old.x-m.x)<1.2}
  if(!D.bounds(r,x,z))return false;
  const P=window.AetheriaPlacement;return !(solids.get(r.id)||[]).some(h=>P.blocks(h,old.x,old.z,x,z))&&!(r.id==='home'&&(state()?.builds||[]).some(q=>P.blocks(D.pieceRect(q),old.x,old.z,x,z)));
 }
 '''+t[b:]
  a=t.index("if(r.id==='deep'&&!owner())");b=t.index('if(!D.near(pos,r.gate',a)
  t=t[:a]+'''if(D.isCave(r)){api.notify('Loop naar de ingang bij '+r.gate.x+', '+r.gate.z+' · de grot is verbonden met het landschap.');$('realmPanel').classList.remove('show');return}'''+t[b:]
  t=rep(t,'function exit(r){const g=r.gate;',"function exit(r){if(D.isCave(r)){api.notify('Volg de opening terug naar buiten.');$('realmPanel').classList.remove('show');return}const g=r.gate;")
  a=t.index('function cavePrompt(');b=t.index(' function torchPosition',a)
  t=t[:a]+'''function cavePrompt(p){let r=D.realmAt(p.x,p.z);if(D.isCave(r)&&D.near(p,D.caveMouth(r),4))return 'Loop naar het daglicht · uitgang';if(!r&&D.REALMS.some(r=>D.isCave(r)&&D.near(p,r.gate,7)))return 'Loop door de rotsopening';return ''}
 function caveInteract(p){return false}
 '''+t[b:]
  t=rep(t,'if(!D.realmAt(p.x,p.z)&&now>caveCooldown&&D.near(p,mouth,1.15)){enterCave();return}','')
  t=t.replace("btn(a,'Keer terug',()=>exit(r))","btn(a,D.isCave(r)?'Vind de uitgang':'Keer terug',()=>exit(r))")
  return t
 edit('realms-world.js',realms)
 def frontier(t):
  t=rep(t,'&&(d<.98||','&&(window.AetheriaRealmsData?.caveApproach(x,z)||d<.98||')
  # Remove former fake entrance, not the nearby portal.
  t=t.replace("name:'Kristalgrot'","name:'Maanbos'")
  a=t.index("for(let j=0;j<9;j++){let z=cave.z");b=t.index("for(let p of portals)",a);t=t[:a]+t[b:]
  return t
 edit('frontier-world.js',frontier)
 def expedition(t):
  t=rep(t,"if(r?.id==='waterfall'&&D.near(p,{x:r.x,z:r.exit.z},3)){api.travel(36,61);return true}","")
  t=rep(t,"api.travel(760,10);api.notify('Saffiergrot · verborgen wereld');return true","api.notify('Loop oostwaarts langs het water door de rotsopening.');return true")
  t=rep(t,"if(r?.id==='waterfall'&&D.near(p,{x:r.x,z:r.exit.z},3))return 'F · Verlaat Saffiergrot';","")
  a=t.index("if(kind==='falls'){");b=t.index("if(kind==='lift'",a);t=t[:a]+'''if(kind==='falls'){for(const side of [-1,1]){for(let j=0;j<4;j++){let xx=x+3+j*.9,zz=z+side*(3.25+j*.65);P(xx,y-.3,zz,1.4,5.7-j*.6,8,'#697c76')}}B(x+4,y+4.9,z,2,.8,8,'#718580');for(let j=0;j<6;j++)B(x-2+j*.82,y-.10,z,1.0,.13,3.8,'#82917e')}
   '''+t[b:]
  return t.replace("falls:'Ga achter de waterval'","falls:'Volg het pad naar de grot'")
 edit('expedition-world.js',expedition)
 def life(t):
  t=rep(t,'G.height(36,59)','G.height(145,59)')
  t=rep(t,'g.position.set(33.9+i*.6,fy+2.65,56.9)','g.rotation.y=Math.PI/2;g.position.set(148.1,fy+2.65,59+(i<4?-1:1)*(2.2+(i%4)*.36))')
  t=rep(t,'Math.hypot(p.x-36,p.z-59)','Math.hypot(p.x-145,p.z-59)')
  t=rep(t,'g.position.set(34+(i%8)*.59,fy+5-((t*3+i*.37)%5),56.6+(i%3)*.06)','g.position.set(148.1+(i%3)*.06,fy+5-((t*3+i*.37)%5),59+(i%2?-1:1)*(2.2+(i%7)*.18))')
  return t
 edit('expedition-life.js',life)
 def engine(t):
  t=rep(t,'r=cx>160?realmList.reduce((a,b)=>Math.abs(a.x-cx)<Math.abs(b.x-cx)?a:b):null','cz=f.v.reduce((n,p)=>n+p[2],0)/f.v.length,r=realmList.find(r=>Math.abs(cx-r.x)<=r.w/2+2&&Math.abs(cz-r.z)<=r.d/2+2)||(cx>195?realmList.reduce((a,b)=>Math.abs(a.x-cx)<Math.abs(b.x-cx)?a:b):null)')
  t=rep(t,'for(let [id,m] of realmMeshes)m.visible=id===region;for(let m of [ground,path,water,pond,trunk,rocks,shoreRocks,rs])m.visible=region==="main"','const rr=realmList.find(r=>r.id===region),atMouth=rr&&window.AetheriaRealmsData.isCave(rr)&&Math.abs(player.x-window.AetheriaRealmsData.caveMouth(rr).x)<9;for(let [id,m] of realmMeshes)m.visible=id===region||(id==="main"&&atMouth)||(region==="main"&&["deep","waterfall"].includes(id));for(let m of [ground,path,water,pond,trunk,rocks,shoreRocks,rs])m.visible=region==="main"||atMouth')
  t=rep(t,'pos.setY(i,h);','pos.setY(i,window.AetheriaRealmsData.isCave(window.AetheriaRealmsData.realmAt(x,z))?h-.16:h);')
  return t
 edit('engine.js',engine)
 edit('atmosphere.js',lambda t:rep(t,"if(alt>-.15){let sp=","if(alt>-.017){let sp="))
 # After game listeners are installed: preserve auth intent through reload and compose actual HUD nodes.
 p=s/'immersion-ui.js'
 p.write_text("""(()=>{const $=id=>document.getElementById(id);const stack=document.createElement('div');stack.id='contextStack';for(const id of ['notice','caveTorchBadge','chronicleHint','realmHint','interact']){const el=$(id);if(el)stack.append(el)}document.body.append(stack);for(const id of ['nativeAuthOpen','accountLogin'])$(id)?.addEventListener('click',()=>{if(!document.body.classList.contains('playing'))try{sessionStorage.setItem('aetheria-direct-online','1')}catch{}});for(const id of ['soloStart','nativeClose'])$(id)?.addEventListener('click',()=>{try{sessionStorage.removeItem('aetheria-direct-online')}catch{}});window.accountReady?.then(a=>{try{if(a?.signedIn&&sessionStorage.getItem('aetheria-direct-online')&&!sessionStorage.getItem('aetheria-resume-share')){sessionStorage.removeItem('aetheria-direct-online');$('start').click()}}catch{}})})();""")
 edit('index.html',lambda t:rep(t,'<script src="game.js"></script>','<script src="game.js"></script><script src="immersion-ui.js"></script>'))
