from pathlib import Path
import re
def apply(root):
    src=root/'src';base=Path(__file__).parent
    for name in ['camera-polish.js','interface-polish.css']:
        (src/name).write_text((base/name).read_text())
    def edit(file,pairs):
        p=src/file;s=p.read_text()
        for a,b in pairs:
            assert a in s,(file,a)
            s=s.replace(a,b,1)
        p.write_text(s)
    def icon(content):
        return '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+content+'</svg>'
    icons={
      'sound':'<path d="M3 9v6h4l5 4V5L7 9zM15 9c2 2 2 4 0 6M18 5c4 4 4 10 0 14"/><path class="slash" d="M3 3l18 18"/>',
      'mapBtn':'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
      'adventureBtn':'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
      'socialBtn':'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4v2"/>',
      'settingsBtn':'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="#18383b"/><circle cx="16" cy="12" r="2" fill="#18383b"/><circle cx="10" cy="18" r="2" fill="#18383b"/>',
      'voiceBtn':'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6"/><path class="slash" d="M3 3l18 18"/>',
      'helpBtn':'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-1 .4-1 1.2-1 2.2M12 17h.01"/>'
    }
    p=src/'index.html';s=p.read_text()
    for id,shape in icons.items():
        s,n=re.subn(r'(<button id="'+id+r'"[^>]*>)[^<]*(</button>)',lambda m:m[1]+icon(shape)+m[2],s,count=1);assert n==1,id
    s=s.replace('>✧ <span id="coinTotal">','>'+icon('<path d="m12 2 7 10-7 10-7-10zM5 12h14M12 2v20"/>')+' <span id="coinTotal">',1)
    s=s.replace('<script src="game.js"></script>','<script src="camera-polish.js"></script><script src="game.js"></script>',1)
    s=s.replace('</head>','<link rel="stylesheet" href="/interface-polish.css"></head>',1)
    s=s.replace('<label for="cameraDistance">Camera-afstand</label>','<label for="cameraDistance">Standaard camera-afstand</label>',1)
    s=s.replace('<option value="4.6">Dichtbij</option>','<option value="0">Eerste persoon</option><option value="2.5">Over de schouder</option><option value="4.6">Dichtbij</option>',1)
    s=s.replace('<option value="9.0">Panoramisch</option>','<option value="9.0">Panoramisch</option><option value="12">Veraf</option>',1)
    s=s.replace('Q/E of slepen over het scherm om de camera te draaien.','Q/E of slepen over het scherm om de camera te draaien. Scroll met je muiswiel om soepel in of uit te zoomen, tot eerste persoon. Gebruik de + en − knoppen op mobiel.')
    z='<div id="zoomUI" aria-label="Camera zoom"><button id="zoomOut" aria-label="Uitzoomen" title="Uitzoomen">'+icon('<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5.5 5.5M7 10h6"/>')+'</button><span id="zoomMode">Camera</span><button id="zoomIn" aria-label="Inzoomen" title="Inzoomen">'+icon('<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5.5 5.5M7 10h6M10 7v6"/>')+'</button></div>'
    s=s.replace('<button class="interact" id="interact">',z+'<button class="interact" id="interact">',1)
    s=s.replace('<span class="key">Q E</span> Camera &nbsp;','<span class="key">Q E</span> Draaien &nbsp; <span class="key">SCROLL</span> Zoom &nbsp;',1)
    for panel in ['mapPanel','helpPanel','staffPanel','settingsPanel','socialPanel','voicePanel']:
        marker='<div class="panel" id="'+panel+'">'
        assert marker in s,panel
        s=s.replace(marker,marker+'<button type="button" class="panel-close" aria-label="Sluiten" title="Sluiten">'+icon('<path d="m6 6 12 12M18 6 6 18"/>')+'</button>',1)
    p.write_text(s)
    edit('settings.js',[("cameraDistance:['4.6','6.5','9.0']","cameraDistance:['0','2.5','4.6','6.5','9.0','12']")])
    edit('game.js',[
      ("$('interact').onclick=interact;",'''$('interact').onclick=interact;
const panelButtons={mapBtn:'mapPanel',helpBtn:'helpPanel',settingsBtn:'settingsPanel',socialBtn:'socialPanel',voiceBtn:'voicePanel',adventureBtn:'adventurePanel',staffBtn:'staffPanel',economyBtn:'economyPanel'};
for(const [id,panelId] of Object.entries(panelButtons)){const b=$(id),p=$(panelId);if(!b||!p)continue;b.setAttribute('aria-controls',panelId);if(!b.title)b.title=b.getAttribute('aria-label')||'';const sync=()=>b.setAttribute('aria-expanded',String(p.classList.contains('show')));sync();new MutationObserver(sync).observe(p,{attributes:true,attributeFilter:['class']});p.querySelector('.panel-close')?.addEventListener('click',()=>{p.classList.remove('show');keys.clear();b.focus()})}
'''),
      ('let cameraRange=6.5,cameraSensitivity=1;','let cameraRange=6.5,cameraSensitivity=1;const cameraRig=new window.AetheriaCamera(cameraRange);let firstPerson=false;'),
      ('cameraRange=+s.cameraDistance;','cameraRange=+s.cameraDistance;cameraRig.set(cameraRange);'),
      ("$('sound').textContent=muted?'×':'♪';","updateSoundIcon();"),
      ("applySettings();","function updateSoundIcon(){const b=$('sound');b.classList.toggle('is-muted',muted);b.setAttribute('aria-pressed',String(muted));b.title=muted?'Geluid inschakelen':'Geluid dempen'}\napplySettings();"),
      ("$('cameraDistance').onchange=e=>{cameraRange=+e.target.value;cameraReady=false};","$('cameraDistance').onchange=e=>{cameraRange=+e.target.value;cameraRig.set(cameraRange)};"),
      ("$('sound').textContent=muted?'×':'♪';","updateSoundIcon();"),
      ('let drag;canvas.onpointerdown=e=>{if(active){drag=e.clientX;canvas.setPointerCapture(e.pointerId)}};canvas.onpointermove=e=>{if(drag!==undefined){targetYaw-=(e.clientX-drag)*.006*cameraSensitivity;drag=e.clientX}};canvas.onpointerup=canvas.onpointercancel=()=>drag=undefined;',"""let drag,dragId;canvas.onpointerdown=e=>{if(active&&!document.querySelector('.panel.show')&&dragId===undefined){drag=e.clientX;dragId=e.pointerId;canvas.setPointerCapture(e.pointerId)}};canvas.onpointermove=e=>{if(dragId===e.pointerId&&drag!==undefined){targetYaw-=(e.clientX-drag)*.006*cameraSensitivity;drag=e.clientX}};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===dragId){drag=dragId=undefined}};addEventListener('blur',()=>{drag=dragId=undefined});
function zoom(delta,mode=0){if(!active||document.querySelector('.panel.show'))return false;if(portraitView){portraitView=false;targetYaw=player.angle;$('characterView').textContent='Bekijk personage'}cameraRig.wheel(delta,mode);return true;}
canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&zoom(e.deltaY,e.deltaMode))e.preventDefault()},{passive:false});
$('zoomIn').onclick=()=>zoom(-180);$('zoomOut').onclick=()=>zoom(180);
"""),
      ("function playerModel(list){player.cosmetic=", "function playerModel(list){if(firstPerson)return;player.cosmetic="),
      ("sf=Math.sin(yaw);cf=Math.cos(yaw);sp=Math.sin(.23);cp=Math.cos(.23);focal=Math.min(W,H)*1.03;let cameraDistance=portraitView?3.65:cameraRange,tx,tz;for(let i=0;i<5;i++){tx=player.x-sf*cameraDistance;tz=player.z+cf*cameraDistance;if(!canopy.some(t=>Math.hypot(t.x-tx,t.z-tz)<t.s*.75)&&!landscape.obstacles.some(r=>Math.hypot(tx-r.x,tz-r.z)<r.r+.5&&r.top>player.y+1.5))break;cameraDistance-=.75}let cy=Math.max(player.y+(portraitView?1.95:2.75),height(tx,tz)+(portraitView?1.75:2.25));if(!cameraReady){Object.assign(camera,{x:tx,y:cy,z:tz});cameraReady=true}else{let f=1-Math.exp(-dt*18);camera.x=mix(camera.x,tx,f);camera.z=mix(camera.z,tz,f);camera.y=mix(camera.y,cy,1-Math.exp(-dt*10));camera.y=Math.max(camera.y,height(camera.x,camera.z)+(portraitView?1.5:2.05))}", """sf=Math.sin(yaw);cf=Math.cos(yaw);const cameraTrees=canopy.filter(t=>Math.abs(t.x-player.x)<12+t.s&&Math.abs(t.z-player.z)<12+t.s),cameraObstacles=landscape.obstacles.filter(r=>r.top>player.y+1.5&&Math.abs(r.x-player.x)<13+r.r&&Math.abs(r.z-player.z)<13+r.r);const view=cameraRig.update({dt,player,yaw,portrait:portraitView,reset:!cameraReady,height:walkHeight,blocked:(x,z)=>cameraTrees.some(t=>Math.hypot(t.x-x,t.z-z)<t.s*.75)||cameraObstacles.some(r=>Math.hypot(x-r.x,z-r.z)<r.r+.5)});firstPerson=view.first;sp=Math.sin(view.pitch);cp=Math.cos(view.pitch);focal=Math.min(W,H)*1.03;if(!cameraReady||firstPerson){Object.assign(camera,{x:view.x,y:view.y,z:view.z});cameraReady=true}else{camera.x=view.x;camera.z=view.z;camera.y=mix(camera.y,view.y,1-Math.exp(-dt*14));camera.y=Math.max(camera.y,walkHeight(camera.x,camera.z)+.6)}"""),
      ("three.render({player,peers,yaw,camera,clock,","three.render({player,peers,yaw,camera,firstPerson,pitch:view.pitch,clock,"),
      ("lastHud=now;$('perfStatus')","lastHud=now;$('zoomMode').textContent=firstPerson?'1e persoon':view.distance<4?'Dichtbij':view.distance>8?'Veraf':'3e persoon';$('perfStatus')"),
    ])
    edit('engine.js',[
        ('camera.position.y-2.34','camera.position.y-Math.tan(s.pitch??.23)*10'),
        ('animate(self,player,s.walkStrength,dt,walk);','animate(self,player,s.walkStrength,dt,walk);self.group.visible=!s.firstPerson;')
    ])
    edit('soundscape.js',[
        ('this.music.gain.value=0;this.music.connect(ctx.destination);','this.music.gain.value=0;this.musicLimiter=ctx.createDynamicsCompressor();this.musicLimiter.threshold.value=-16;this.musicLimiter.knee.value=12;this.musicLimiter.ratio.value=5;this.musicLimiter.attack.value=.012;this.musicLimiter.release.value=.3;this.music.connect(this.musicLimiter);this.musicLimiter.connect(ctx.destination);'),
        ('this.music.gain.setTargetAtTime(v,t,.33);','this.music.gain.setTargetAtTime(clamp(v)*3.0,t,.33);')
    ])
    edit('voice.js',[
        ("$('voiceBtn').classList.toggle('micLive',holding);$('voiceBtn').textContent=connected?'♩•':'♩';","const v=$('voiceBtn');v.classList.toggle('mic-connected',connected);v.classList.toggle('mic-speaking',holding);v.classList.toggle('mic-off',!holding);v.title=holding?'Voicechat · je spreekt':connected?'Voicechat · microfoon '+(stream?'klaar (V)':'uit'):'Voicechat · niet verbonden';"),
    ])
