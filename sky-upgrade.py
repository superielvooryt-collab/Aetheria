from pathlib import Path
import json,re
def apply(root):
    src=root/'src';base=Path(__file__).parent
    for name in ['sky-events.js','fx-guard.js']:(src/name).write_text((base/name).read_text())
    def edit(file,pairs):
        p=src/file;s=p.read_text()
        for a,b in pairs:
            assert a in s,(file,a)
            s=s.replace(a,b,1)
        p.write_text(s)
    p=src/'index.html';s=p.read_text()
    s=s.replace('<script src="game.js"></script>','<script src="fx-guard.js"></script><script src="sky-events.js"></script><script src="game.js"></script>',1)
    s=s.replace('<span id="zoomMode">Camera</span>','<button id="skyLook" aria-label="Kijk omhoog of rechtuit" title="Kijk omhoog of rechtuit (R)"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/><path d="M5 19h14"/></svg></button><span id="zoomMode">Camera</span>',1)
    s=s.replace('<button class="interact" id="interact">','<div id="skyEventBanner" hidden><div><strong id="skyEventTitle"></strong><small id="skyEventTime"></small></div><button id="skyEventLook">Bekijk event ↗</button><button id="skyEventStop" hidden aria-label="Solo-preview stoppen">×</button></div><button class="interact" id="interact">',1)
    s=s.replace('Q/E of slepen over het scherm om de camera te draaien.','Q/E of horizontaal slepen om de camera te draaien. Sleep omhoog of omlaag om naar de hemel of grond te kijken; R wisselt tussen omhoog en rechtuit.',1)
    s=s.replace('<span class="key">SCROLL</span> Zoom','<span class="key">SCROLL</span> Zoom &nbsp; <span class="key">R</span> Omhoog',1)
    defs=json.loads((base/'admin-events.json').read_text())
    options=''.join('<option value="'+k+'">'+defs[k]['label']+'</option>' for k in ['stars','dragon','supernova','planet','portal','chaos','galaxy','aurora','fireworks','bloodmoon','eclipse','void','solar','lanterns','snow','crystals','rainbow'])
    s=s.replace('<button id="reset">Opnieuw beginnen</button>','<details id="soloEventPreview" hidden><summary>Test een wereldevent (solo)</summary><p>Bekijk de animatie in je eigen wereld, zonder andere spelers of beloningen te beïnvloeden.</p><label for="soloEventKind">Kies event</label><select id="soloEventKind">'+options+'</select><button id="soloEventStart">Bekijk event</button></details><button id="reset">Opnieuw beginnen</button>',1)
    p.write_text(s)
    p=src/'interface-polish.css';s=p.read_text()+'''
#skyEventBanner{position:absolute;top:80px;left:50%;transform:translateX(-50%);z-index:5;display:flex;align-items:center;gap:12px;padding:8px 11px;background:#102732e8;border:1px solid #d5c5a45c;border-radius:13px;color:#f6e8ca;box-shadow:0 6px 21px #07171966;max-width:90vw;pointer-events:auto}
#skyEventBanner strong,#skyEventBanner small{display:block;white-space:nowrap}#skyEventBanner strong{font-size:13px}#skyEventBanner small{font-size:11px;color:#b9d1da;margin-top:3px}#skyEventBanner button{white-space:nowrap;font-size:12px;padding:7px 10px;border-radius:9px;background:#d7e7c7;color:#17383b}#skyEventBanner[hidden],#skyEventStop[hidden],#soloEventPreview[hidden]{display:none!important}
#soloEventPreview{border:1px solid #aebfb444;border-radius:10px;padding:9px;margin:12px 0}#soloEventPreview summary{cursor:pointer;color:#ecd6a5}
#skyLook[aria-pressed=true]{color:#e8ffca;background:#365850}body.photoMode #skyEventBanner{visibility:hidden}
@media(max-width:850px){#skyEventBanner{top:auto;bottom:190px;max-width:calc(100vw - 24px);gap:7px}#skyEventBanner strong{white-space:normal}#skyEventBanner button{font-size:11px;padding:6px 8px}}'''
    p.write_text(s)
    edit('atmosphere.js',[('function sky(ctx,W,H,yaw,clock,s){let','function sky(ctx,W,H,yaw,clock,s,pitch=.23){const hh=H;H=hh*clamp(1+( .23-pitch)*1.6,.38,3.2);ctx.fillStyle="#174252";ctx.fillRect(0,0,W,hh);let')])
    p=src/'game.js';s=p.read_text()
    s=s.replace('let drag,dragId;','let drag,dragY,dragId;',1).replace('drag=e.clientX;dragId=e.pointerId','drag=e.clientX;dragY=e.clientY;dragId=e.pointerId',1).replace('targetYaw-=(e.clientX-drag)*.006*cameraSensitivity;drag=e.clientX','targetYaw-=(e.clientX-drag)*.006*cameraSensitivity;cameraRig.tilt((e.clientY-dragY)*.005*cameraSensitivity);drag=e.clientX;dragY=e.clientY',1)
    s=s.replace("drag=dragId=undefined","drag=dragY=dragId=undefined")
    s=s.replace("$('zoomIn').onclick=()=>zoom(-180);$('zoomOut').onclick=()=>zoom(180);", """$('zoomIn').onclick=()=>zoom(-180);$('zoomOut').onclick=()=>zoom(180);
function skyToggle(){if(!active||document.querySelector('.panel.show'))return;cameraRig.look(cameraRig.tiltTarget<-.4?0:-.92)}
$('skyLook').onclick=skyToggle;addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&!e.repeat&&$('nativeAuth').hidden&&!['INPUT','TEXTAREA','SELECT','BUTTON'].includes(e.target?.tagName)){e.preventDefault();skyToggle()}});
function focusSky(){for(const panel of document.querySelectorAll('.panel.show'))panel.classList.remove('show');keys.clear();const p=window.AetheriaSkyEvents.focus();if(!p){cameraRig.look(-.75);return}portraitView=false;const angle=Math.atan2(p.x-player.x,-(p.z-player.z));targetYaw=yaw+Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw));cameraRig.look(-Math.atan2(p.y-player.y-2.5,Math.max(3,Math.hypot(p.x-player.x,p.z-player.z)))-.15)}
$('skyEventLook').onclick=focusSky;$('skyEventStop').onclick=()=>{if(window.AetheriaSolo)window.stopWorldEvent()};
$('soloEventStart').onclick=()=>{if(!active||!window.AetheriaSolo)return;const kind=$('soloEventKind').value,def=window.AetheriaAdminEvents[kind];if(!def)return;$('helpPanel').classList.remove('show');keys.clear();window.receiveWorldEvent(kind,def.seconds,0,true)};
""",1)
    s=s.replace("function background(){","function background(){",1).replace("window.AetheriaAtmosphere.sky(ctx,W,H,yaw,clock,atmosphere);","window.AetheriaAtmosphere.sky(ctx,W,H,yaw,clock,atmosphere,cameraRig.pitch);",1)
    s=s.replace("portraitView=false;cameraReady=false;$('mapPanel')","portraitView=false;cameraRig.look(0);cameraReady=false;$('mapPanel')",1)
    s=s.replace("window.AetheriaSpectacle.stop();worldOverride=null;active=false;","window.AetheriaSpectacle.stop();window.AetheriaSkyEvents.stop();$('skyEventBanner').hidden=true;worldOverride=null;cameraRig.look(0);active=false;",1)
    # Use one sky stage for the massive cosmic effects, rather than duplicate screen-space renderers.
    start=s.index('window.stopWorldEvent=');end=s.index('\nfunction background()',start)
    s=s[:start]+'''window.stopWorldEvent=()=>{worldOverride=null;window.AetheriaExperiences.stop?.();window.AetheriaCelestial.stop();window.AetheriaAdminFX.stop();window.AetheriaSpectacle.stop();window.AetheriaSkyEvents.stop();$('skyEventBanner').hidden=true;window.AetheriaFXGuard.reset('celestial','admin','spectacle','sky','experiences')};
window.receiveWorldEvent=(kind,left,age,preview=false)=>{if(!active||!Object.hasOwn(window.AetheriaAdminEvents,kind)||!Number.isFinite(left)||left<=0||!Number.isFinite(age))return;window.stopWorldEvent();const def=window.AetheriaAdminEvents[kind];worldOverride={kind,end:clock+left};const effect=def.effect,fx=window.AetheriaFXGuard,early=age<2?tone:null;
 const sky=window.AetheriaSkyEvents.begin(kind,clock,left,age,player.x,player.y,player.z,yaw);
 if(effect==='lanterns')fx.run('experiences',()=>window.AetheriaExperiences.trigger('festival',clock-age,{x:player.x,z:player.z-3}),()=>window.AetheriaExperiences.stop());
 else if(!sky&&Object.hasOwn(window.AetheriaCelestial.themes,effect))fx.run('celestial',()=>window.AetheriaCelestial.trigger(effect,clock-age,player.x,player.z-3,early),()=>window.AetheriaCelestial.stop());
 if(!sky||['crystals','snow','rainbow'].includes(effect))fx.run('admin',()=>window.AetheriaAdminFX.start(kind,clock,left,age,early),()=>window.AetheriaAdminFX.stop());
 const show=({portal:'portal',dragon:'dragon',supernova:'supernova',planet:'planet',tree:'tree',galaxy:'skyreach',aurora:'aurora',solar:'sunspire',void:'portal',crystals:'violet',tide:'tide',petals:'petal'})[kind];
 if(show&&!sky)fx.run('spectacle',()=>window.AetheriaSpectacle.begin(show,clock,player.x+Math.sin(yaw)*8,player.z-Math.cos(yaw)*8,early,left,age),()=>window.AetheriaSpectacle.stop());
 $('skyEventBanner').hidden=false;$('skyEventTitle').textContent=(preview?'Solo · ':'')+def.label;$('skyEventLook').hidden=!sky;$('skyEventStop').hidden=!preview;
 if(preview&&sky)focusSky();notify('✦ '+(preview?'PREVIEW':'WORLD EVENT')+' · '+def.label);if(early){chime();tone(98,3.5,.065,'sine');tone(196,2.4,.05,'triangle',.45)}
};'''+s[end:]
    # Reset effect guard when a new temple show is intentionally triggered.
    s=s.replace("if(a.kind==='sanctuary'){expansion.trigger", "if(a.kind==='sanctuary'){window.AetheriaFXGuard.reset('celestial','spectacle','expansion');expansion.trigger",1)
    s=s.replace("startCeremony();window.AetheriaCelestial.trigger","window.AetheriaFXGuard.reset('celestial','spectacle','ceremony');startCeremony();window.AetheriaCelestial.trigger",1)
    # Protect independently removable effect canvases. Use existing projection in both renderers.
    pairs=[
     ('window.AetheriaAtmosphere.overlay','atmosphere',None),
     ('window.AetheriaCeremony.draw','ceremony',None),
     ('expansion.draw','expansion',None),
     ('window.AetheriaExperiences.draw','experiences','window.AetheriaExperiences.stop()'),
     ('window.AetheriaCelestial.draw','celestial','window.AetheriaCelestial.stop()'),
     ('window.AetheriaAdminFX.draw','admin','window.AetheriaAdminFX.stop()'),
     ('window.AetheriaSpectacle.draw','spectacle','window.AetheriaSpectacle.stop()'),
     ('window.AetheriaWorldQuests.draw','quests',None)
    ]
    cleanups={'atmosphere':'document.getElementById("atmosphereFX")?.remove()','ceremony':'document.getElementById("ceremonyFX")?.remove()','expansion':'document.getElementById("expansionFX")?.remove()','quests':'document.getElementById("worldQuestFX")?.remove()'}
    for fn,tag,cleanup in pairs:
        pat=r'(?<![\w.])'+re.escape(fn)+r'\([^;]+\);'
        s,n=re.subn(pat,lambda m:'window.AetheriaFXGuard.run("'+tag+'",()=>'+m[0][:-1]+',()=>'+(cleanup or cleanups[tag])+');',s,count=1);assert n==1,fn
    s=s.replace("if(now-lastHud>200){lastHud=now;","window.AetheriaFXGuard.run('sky',()=>window.AetheriaSkyEvents.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality),()=>window.AetheriaSkyEvents.stop());if(now-lastHud>200){lastHud=now;$('skyLook').setAttribute('aria-pressed',String(cameraRig.tiltTarget<-.4));$('soloEventPreview').hidden=!window.AetheriaSolo;if(worldOverride)$('skyEventTime').textContent=Math.max(0,Math.ceil(worldOverride.end-clock))+' s';",1)
    s=s.replace("function frame(now){if(performanceMode.sample","function frame(now){requestAnimationFrame(frame);if(performanceMode.sample",1)
    # Scheduler is registered before painting, so an unrelated unexpected exception cannot kill RAF altogether.
    assert s.count('requestAnimationFrame(frame)')==3
    s=s.replace("drawMap()}requestAnimationFrame(frame)}","drawMap()}}",1)
    assert s.count('requestAnimationFrame(frame)')==2
    p.write_text(s)
    # Three's distance used for perspective effects should be view-space depth, including pitched camera.
    p=src/'engine.js';s=p.read_text()
    old='let d=p.distanceTo(camera.position);p.project(camera);if(p.z>1||p.z< -1)return null;'
    assert old in s
    s=s.replace(old,'let d=-p.clone().applyMatrix4(camera.matrixWorldInverse).z;if(d<.12)return null;p.project(camera);if(p.z>1||p.z< -1)return null;',1)
    p.write_text(s)
