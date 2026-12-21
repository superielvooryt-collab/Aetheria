from pathlib import Path
def apply(root):
    src=root/'src';base=Path(__file__).parent
    for f in ['world-quests.js','world-quests.css']:(src/f).write_text((base/f).read_text())
    def edit(file,pairs):
        p=src/file;s=p.read_text()
        for a,b in pairs:
            assert a in s,(file,a)
            s=s.replace(a,b,1)
        p.write_text(s)
    edit('index.html',[
      ('<script src="adventures.js"></script>','<script src="adventures.js"></script><script src="world-quests.js"></script>'),
      ('<link rel="stylesheet" href="/adventures.css">','<link rel="stylesheet" href="/adventures.css"><link rel="stylesheet" href="/world-quests.css">'),
      ('<section class="panel adventurePanel" id="adventurePanel" aria-labelledby="adventureTitle">','<section id="worldQuestHUD" hidden aria-label="Actieve uitdaging"><div class="worldQuestHeader"><strong id="worldQuestName">Crystal Dash</strong><span id="worldQuestCount">0 / 7</span><span id="worldQuestTime">55 s</span></div><div class="worldQuestTrack"><i id="worldQuestProgress"></i></div><div class="worldQuestMeta"><span id="worldQuestDistance">Volg het licht</span><button id="worldQuestCancel">Stop</button></div></section><section class="panel adventurePanel" id="adventurePanel" aria-labelledby="adventureTitle">')])
    edit('adventures.js',[
      ('<p>Kies iets leuks om te doen. Je kunt je eigen scores verbeteren, ook in solo.</p>', '<div id="worldQuestMenu"><h3>Werelduitdagingen</h3><div id="worldQuestRank"></div><div id="worldQuestCards"></div></div><h3>Minigames</h3>'),
      ("button('goTrail',trailMenu)}","button('goTrail',trailMenu);window.AetheriaWorldQuests?.menu()}")])
    edit('game.js',[
      ('const terrainTexture={','''// Grounded challenge stations and dry, unobstructed checkpoint position selection.
function questSafe(x,z){const safe=(a,b)=>shape(a,b)<.96&&height(a,b)>1.16&&(landscape.distance(a,b)>1.2||height(a,b)>landscape.lake.y+.15)&&!canopy.some(t=>Math.hypot(a-t.x,b-t.z)<t.s*.14+.65)&&!landscape.obstacles.some(r=>Math.hypot(a-r.x,b-r.z)<r.r+.65)&&!homes.some(h=>Math.abs(a-h.x)<h.w*.5+.65&&Math.abs(b-h.z)<h.d*.5+.65);if(safe(x,z))return [x,z];for(let r=.5;r<=5;r+=.5)for(let i=0;i<16;i++){let a=i*TAU/16,xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;if(safe(xx,zz))return [xx,zz]}return [x,z]}
for(const q of window.AetheriaWorldQuests.defs){let [x,z]=questSafe(...q.start),y=height(x,z);activities.push({name:q.name,title:q.name,x,z,kind:'worldQuest',quest:q.id,color:q.color,text:q.desc});window.AetheriaCelestial.foundation(height,x,z,.88,y+.13,prism,decor,'#7e8580');prism(decor,x,y+.13,z,.88,.14,8,'#c8af83',TAU/16);for(let i=0;i<4;i++){let a=i*TAU/4+TAU/8,xx=x+Math.cos(a)*.67,zz=z+Math.sin(a)*.67;prism(decor,xx,y+.27,zz,.11,.62,6,'#6fa7a7');crystal(decor,xx,y+.99,zz,.115,.25,a,q.color)}}
const terrainTexture={'''),
      ('function travel(x,z,look=0){','function travel(x,z,look=0){if(window.AetheriaWorldQuests.active)window.AetheriaWorldQuests.stop(true);'),
      ('window.AetheriaAdventures.stop();','window.AetheriaWorldQuests.stop();window.AetheriaAdventures.stop();'),
      ("window.AetheriaAdventures.attach({travel,tone,notify,close:()=>{$('adventurePanel').classList.remove('show');keys.clear()}});","window.AetheriaAdventures.attach({travel,tone,notify,close:()=>{$('adventurePanel').classList.remove('show');keys.clear()}});window.AetheriaWorldQuests.attach({travel,tone,notify,now:()=>performance.now(),player:()=>player,height:walkHeight,safe:questSafe,close:()=>{for(const p of document.querySelectorAll('.panel'))p.classList.remove('show');keys.clear()},celebrate:id=>window.AetheriaCelestial.trigger(({dash:'sunspire',wisp:'aurora',relic:'violet',hop:'stars'})[id],clock,player.x,player.z-3,tone)});"),
      ('function interact(){if(!nearActivity)return;','function interact(){if(!nearActivity)return;if(nearActivity.kind===\'worldQuest\'){window.AetheriaWorldQuests.start(nearActivity.quest);return;}'),
      ("window.AetheriaAdventures.tick(player,now);","window.AetheriaWorldQuests.tick(player,now);window.AetheriaAdventures.tick(player,now);"),
      ("dot(player.x,player.z,'#fff',5)","window.AetheriaWorldQuests.renderMap(mc,scale,performance.now(),player);dot(player.x,player.z,'#fff',5)"),
      ("window.AetheriaAdminFX.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality,player);","window.AetheriaAdminFX.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality,player);window.AetheriaWorldQuests.draw(W,H,DPR,clock,now,window.aetheriaThree?window.aetheriaThree.project:project,height,player,quality);"),
      ("$('reset').onclick=()=>{","$('reset').onclick=()=>{window.AetheriaWorldQuests.stop();")])
    # Genuine emissive 3D checkpoint / collectible geometry, reused rather than allocated each frame.
    edit('engine.js',[
       ('const markers=G.activities.map','''const questGroup=new T.Group();scene.add(questGroup);const questMat=new T.MeshBasicMaterial({color:0xffe6a3,transparent:true,opacity:.88});const questRing=new T.Mesh(new T.TorusGeometry(1.05,.075,8,48),questMat);questGroup.add(questRing);const questGem=new T.Mesh(new T.OctahedronGeometry(.39),questMat);questGroup.add(questGem);const questLight=new T.PointLight(0xffe6a3,0,9,2);questGroup.add(questLight);questGroup.visible=false;
const markers=G.activities.map'''),
       ('camera.position.set(s.camera.x,s.camera.y,s.camera.z);','''const q=window.AetheriaWorldQuests.targets(performance.now(),player)[0];questGroup.visible=!!q;if(q){questGroup.position.set(q.x,q.y,q.z);questMat.color.set(q.color);questLight.color.set(q.color);questLight.intensity=4;questGem.visible=q.kind==='wisp'||q.kind==='relic';questGem.rotation.y=clock*2;questGem.position.y=Math.sin(clock*2)*.13;questRing.visible=q.kind==='hop'||q.kind==='dash';questRing.rotation.x=0;questRing.rotation.y=q.kind==='dash'?Math.sin(clock*.6)*.2:0;questRing.scale.setScalar(1+Math.sin(clock*2)*.035);questRing.position.y=q.kind==='dash'?.25:0;}
camera.position.set(s.camera.x,s.camera.y,s.camera.z);''')])
