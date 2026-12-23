from pathlib import Path
import re
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:100]
  return t.replace(a,b,1)
 (s/'artisan-world.js').write_text(Path('artisan-world.js').read_text())
 def html(t):
  t=rep(t,'<script src="architecture.js"></script>','<script src="artisan-world.js"></script><script src="architecture.js"></script>')
  t=t.replace('Jouw wereld.<br><em>Jouw avontuur.</em>','Een wereld<br><em>om in thuis te komen.</em>').replace('Verken een magisch eiland, ontdek geheime plekken en kies je eigen avontuur.','Verken vergeten grotten, bouw je eigen thuis en ontdek Aetheria op jouw tempo.').replace('Speel direct in je browser · geen account','Direct spelen, zonder account').replace('Log in en speel direct samen','Speel samen met anderen')
  return rep(t,'</head>','''<style>
  #intro{background:linear-gradient(90deg,rgba(24,22,18,.96),rgba(35,31,24,.87) 32%,rgba(38,33,24,.33) 67%,rgba(30,26,20,.05)),linear-gradient(0deg,#241e17a8,transparent 36%)}
  #intro .homeContent{width:min(510px,88vw);left:clamp(20px,7vw,110px);padding:30px 0;max-height:100dvh;overflow-y:auto;scrollbar-width:thin}
  #intro .homeBrand{letter-spacing:.25em;color:#e8c794;font-size:13px;font-weight:650}
  #intro .homeContent h1{font-size:clamp(40px,5.3vw,82px);letter-spacing:-.055em;line-height:1.04;margin:22px 0 16px;color:#fff4df}
  #intro .homeContent h1 em{color:#efc888;font-style:normal}
  #intro .homeLead{font-size:15px;line-height:1.55;max-width:380px;color:#e1d6c6;margin-bottom:20px}
  #intro .avatarChooser{border:0;padding:0;margin:0 0 15px}
  #intro .avatarChoice{background:#282b24d4;border:1px solid #d6b78050;border-radius:12px}
  #intro .avatarChoice[aria-pressed=true]{border-color:#e8bc78;background:#5a4833dd}
  #intro .playModes{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  #intro .playMode{min-height:78px;border:1px solid #d8b27f57;background:#302d25ed;color:#f6e8d2;border-radius:12px;box-shadow:none}
  #intro #soloStart{background:#e8c18a;color:#30251a;border-color:#f3d9ac}
  #intro #soloStart small{color:#544331}
  #intro .onlineMode{background:#344136e8;color:#f4ebd8}
  #intro .modeIcon{background:#433a2b33;border-color:transparent}
  #intro .homeMeta{color:#c5b7a5;font-size:11px;margin-top:8px}
  #intro .homeLocation{display:none}
  #intro button:focus-visible,#intro a:focus-visible{outline:2px solid #ffd99c;outline-offset:3px}
  @media(max-width:700px){#intro{background:linear-gradient(0deg,#221e18f8 0%,#30291fdd 60%,#30291f55 100%)}#intro .homeContent{left:16px;right:16px;width:auto;top:auto;bottom:0;transform:none;padding:22px 0 max(16px,env(safe-area-inset-bottom));max-height:100dvh}#intro .homeContent h1{font-size:clamp(35px,8vw,52px);margin:14px 0 10px}#intro .playMode{min-height:68px;padding:8px;gap:8px}#intro .playModes{grid-template-columns:1fr}#intro .homeLead{margin-bottom:13px}#intro .homeBrand{font-size:12px}}
  </style></head>''')
 edit('index.html',html)
 def realm(t):
  # Replace manufactured cave walls and ceilings, retain registered gameplay landmarks.
  start=t.index('    for(let side of [-1,1]){if(side===-Math.sign(x))',t.index("}else if(r.id==='deep'){"))
  end=t.index('    for(let i=0;i<7;i++)',start)
  t=t[:start]+t[end:]
  start=t.index('    for(let side of [-1,1]){if(side===-Math.sign(x))',t.index("}else if(r.id==='waterfall'){"))
  end=t.index('    for(let i=0;i<20;i++)',start)
  t=t[:start]+t[end:]
  start=t.index('   if(D.isCave(r)){const m=D.caveMouth')
  end=t.index('   window.AetheriaRealmScenery.build',start)
  t=t[:start]+'''   if(D.isCave(r))window.AetheriaArtisan.cave(r,D,(v,color,surface)=>decor.push({v,color,surface}));
'''+t[end:]
  # Pass a polygon sink through the existing dynamic scene builder. Geometry is rebuilt only on change.
  a='let list=[];dynamic((x,y,z,w,h,d,c)=>list.push([x,y,z,w,h,d,c]));const key=JSON.stringify(list);if(key===cache)return;cache=key;'
  b='''let list=[],faces=[];const sink=(x,y,z,w,h,d,c)=>list.push([x,y,z,w,h,d,c]);sink.face=(v,color,surface)=>faces.push({v,color,surface});dynamic(sink);const key=JSON.stringify([list,faces]);if(key===cache)return;cache=key; if(polygon){group.remove(polygon);polygon.geometry.dispose();polygon.material.forEach(m=>m.dispose());polygon=null}if(faces.length){polygon=window.AetheriaPBR.architecture(T,faces);group.add(polygon)}'''
  t=rep(t,"let cache='',pool=[];","let cache='',pool=[],polygon=null;")
  return rep(t,a,b)
 edit('realms-world.js',realm)
 def game(t):
  return rep(t,'window.AetheriaRealms.dynamic((x,y,z,w,h,d,c)=>box(dynamic,x,y,z,w,h,d,c));','{const sink=(x,y,z,w,h,d,c)=>box(dynamic,x,y,z,w,h,d,c);sink.face=(v,color,surface)=>dynamic.push({v,color,surface});window.AetheriaRealms.dynamic(sink)}')
 edit('game.js',game)
 def engine(t):
  t=rep(t,'new T.IcosahedronGeometry(1,1),rockMat,180','window.AetheriaArtisan.rock(T,1,3),rockMat,180')
  t=rep(t,'new T.IcosahedronGeometry(1,2),rockMat,240','window.AetheriaArtisan.rock(T,2,9),rockMat,240')
  t=rep(t,'if(y<1.10||G.landscape.onDock(x,z)','if(y<1.10||G.homes.some(a=>Math.abs(a.x-x)<4.1&&Math.abs(a.z-z)<3.7)||G.landscape.onDock(x,z)')
  return t
 edit('engine.js',engine)
 def homes(t):
  t=rep(t,'home.solids=[];','home.solids=[];window.AetheriaArtisan.facade({x,y:y+.2,z,w,d,index,emit:(v,color,surface)=>decor.push({v,color,surface})});')
  # Different local material styles rather than all identical plaster.
  t=rep(t,"ww,2.31,dd,'#e1c9a0'","ww,2.31,dd,['#d5bb94','#b4a58c','#e4d4b8'][index%3]")
  t=rep(t,"1.48,.34,.22,'#e1c9a0'","1.48,.34,.22,['#d5bb94','#b4a58c','#e4d4b8'][index%3]")
  t=t.replace("'#395e67'","'#b99665'").replace("'#527d82'","'#bca37d'")
  # Tag roof faces as slate, instead of guessing color/category.
  return rep(t,'decor[i].mat=6;','{decor[i].mat=6;decor[i].surface="slate"}')
 edit('architecture.js',homes)
 def pbr(t):
  t=rep(t,"  if(k==='wood')","""  if(k==='limestone'||k==='calcite'){let folds=Math.sin(tau*(x*9+y*.8+n*.7)),seam=Math.exp(-18*Math.abs(Math.sin(tau*(y*8+x*.42+n*.35))));z=.48+.18*n+.15*m+.09*folds-.13*seam;c=.68+.16*n+.09*folds-.14*seam;r=k==='calcite'?.38+.22*m:.69+.22*f}
  if(k==='slate'){let joints=Math.exp(-32*Math.abs(Math.sin(tau*(y*6+n*.07))));z=.5+.12*m+.09*f-.19*joints;c=.73+.13*n-.18*joints;r=.82+.11*f}
  if(k==='masonry'){let yy=y*5,xx=x*4+(Math.floor(yy)%2)*.5,edge=Math.min(fract(xx),1-fract(xx),fract(yy),1-fract(yy));let mortar=clamp(edge*21);z=.23+.38*mortar+.08*m;c=.47+.31*mortar+.12*n;r=.85+.08*f}
  if(k==='plaster'){z=.52+.09*m+.055*f;c=.87+.08*n-.04*f;r=.91}
  if(k==='wood')""")
  t=rep(t,'const cache=new WeakMap(),clamp=','const fract=x=>x-Math.floor(x),cache=new WeakMap(),clamp=')
  t=rep(t,'sections={wood:[],stone:[],metal:[],cloth:[]}','sections={wood:[],stone:[],metal:[],cloth:[],limestone:[],calcite:[],slate:[],masonry:[],plaster:[]}')
  t=rep(t,'sections[category(c)].push','sections[sections[f.surface]?f.surface:category(c)].push')
  t=rep(t,'for(let [k,list] of Object.entries(sections)){let start','for(let [k,list] of Object.entries(sections)){if(!list.length)continue;let start')
  return t
 edit('pbr-detail.js',pbr)
