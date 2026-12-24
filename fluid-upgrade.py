from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,pairs):
  p=s/name;t=p.read_text()
  for a,b in pairs:
   assert a in t,(name,a[:100]);t=t.replace(a,b,1)
  p.write_text(t)
 (s/'fluid-motion.js').write_text(Path('fluid-motion.js').read_text())
 edit('index.html',[
 ('<script src="jump-motion.js"></script>','<script src="fluid-motion.js"></script><script src="jump-motion.js"></script>'),
 ('<button data-emote="wave">👋 Zwaaien</button>','<div class="emoteHeader"><strong>Emotes</strong><small>B / Esc sluiten</small></div><button data-emote="wave">👋 Zwaaien</button>'),
 ('<button data-emote="">Stoppen</button>','<button data-emote="bow">✧ Buigen</button><button data-emote="clap">✦ Klappen</button><button data-emote="stretch">☀ Uitrekken</button><button data-emote="">Stoppen</button>'),
 ('</head>','''<style>#emoteWheel{z-index:101;bottom:clamp(72px,16vh,160px);width:min(420px,90vw);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;box-sizing:border-box}#emoteWheel[hidden]{display:none}#emoteWheel .emoteHeader{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;color:#e8e9d1;padding:2px 6px 6px}#emoteWheel small{color:#bdcbb9}#emoteWheel button{min-width:0;text-align:left;white-space:normal;min-height:44px;color:#f1efd9}#emoteWheel button:focus-visible{outline:2px solid #e7d4a0;outline-offset:2px}#craftBar{gap:4px;padding:5px;border-radius:9px}#craftBar button{border:1px solid #7e9c8260;border-radius:5px;box-shadow:inset 0 0 0 2px #14292188}#craftBar button[aria-pressed=true]{border:2px solid #f4dea0;box-shadow:0 0 0 2px #0e201f, inset 0 0 8px #f4dea02b}#craftBar button:hover{background:#52735a}.craftStack{position:absolute;right:4px;top:3px;font-size:10px;font-weight:700;color:#e8d5a1;line-height:1}@media(max-height:500px){#emoteWheel{bottom:58px;max-height:calc(100dvh - 100px);overflow:auto}}</style></head>''')])
 edit('living-world.js',[('const emotes={wave:4,dance:9,cheer:4,sit:12};','const emotes={wave:4,dance:9,cheer:4,sit:12,bow:3,clap:5,stretch:5};')])
 edit('game.js',[
 ("function emotes(){if(!active||document.querySelector('.panel.show:not(#worldBuildPanel)'))return;$('emoteWheel').hidden=!$('emoteWheel').hidden;keys.clear()}","function emotes(){if(!active||window.AetheriaExpedition.riding||document.querySelector('.panel.show:not(#worldBuildPanel)')||document.body.classList.contains('photoMode'))return;const wheel=$('emoteWheel');wheel.hidden=!wheel.hidden;keys.clear();jumpMotion.clear();moveX=moveZ=0;if(!wheel.hidden)wheel.querySelector('button').focus();else document.activeElement?.blur()}"),
 ("player.emote=b.dataset.emote;player.crouch=false;player.emoteAge=0;$('emoteWheel').hidden=true;keys.clear()","player.emote=(!player.swimming&&!player.climbing&&player.air<.2)?b.dataset.emote:'';player.crouch=false;player.emoteAge=0;player.rollUntil=0;player.rolling=false;$('touchCrouch').setAttribute('aria-pressed','false');$('emoteWheel').hidden=true;keys.clear();jumpMotion.clear();b.blur()"),
 ("if(k==='x'&&active&&!player.swimming&&!document.querySelector('.panel.show:not(#worldBuildPanel)')){player.rollUntil=clock+.90;","if(!$('emoteWheel').hidden&&['arrowleft','arrowright','arrowup','arrowdown'].includes(k)){e.preventDefault();const buttons=[...$('emoteWheel').querySelectorAll('button')],i=buttons.indexOf(document.activeElement),step=k==='arrowleft'?-1:k==='arrowright'?1:k==='arrowup'?-2:2;buttons[(i+step+buttons.length)%buttons.length].focus();return}if(k==='x'&&active&&!player.swimming&&!player.climbing&&player.air<.15&&$('emoteWheel').hidden&&!window.AetheriaExpedition.riding&&!document.querySelector('.panel.show:not(#worldBuildPanel)')&&!document.body.classList.contains('photoMode')&&clock>=(player.rollUntil||0)){player.rollUntil=clock+.76;"),
 ("if(player.emote&&(forward||side||keys.has(' ')))player.emote='';","if(player.emote&&(Math.hypot(forward,side)>.12||keys.has(' ')||control.jump||player.swimming||player.climbing))player.emote='';"),
 ("moveX=mix(moveX,wantX,acc);moveZ=mix(moveZ,wantZ,acc);","player.rolling=playing&&clock<(player.rollUntil||0);const motion=window.AetheriaFluid.velocity({forward,side,yaw,speed,moveX,moveZ,dt,air:player.air>.12,rolling:player.rolling,angle:player.angle,enabled:playing});moveX=motion.x;moveZ=motion.z;"),
 ("if(playing&&player.rolling&&!forward&&!side){moveX=Math.sin(player.angle)*5;moveZ=-Math.cos(player.angle)*5}","if(player.swimming||player.climbing){player.rollUntil=0;player.rolling=false}"),
 ("if(player.emote){player.emoteAge+=dt;","if(player.emote){player.emoteAge+=Math.min(elapsed,.5);"),
 ("if(playing&&player.crouch&&(jumpMotion.queued()||jumpHeld))player.crouch=false;","if(playing&&player.crouch&&(jumpMotion.queued()||jumpHeld)){player.crouch=false;$('touchCrouch').setAttribute('aria-pressed','false')}")])
 edit('engine.js',[
 ("if(!pose.emote||pose.emote!=='wave')R.fore.rotation.z=0;","""else if(pose.emote==='bow'){a.body.rotation.x+=.92*f*Math.sin(Math.PI*Math.min(1,pose.emoteAge/3));a.head.rotation.x+=.23*f;L.arm.rotation.x=-.26*f;R.arm.rotation.x=-.26*f;a.legs.forEach(({leg,shin})=>{leg.rotation.x-=.15*f;shin.rotation.x+=.20*f})}
else if(pose.emote==='clap'){const together=.72+.27*Math.cos(pose.emoteAge*11);L.arm.rotation.x=R.arm.rotation.x=-1.05*f;L.arm.rotation.z=together*f;R.arm.rotation.z=-together*f;L.fore.rotation.x=R.fore.rotation.x=-.85*f;a.body.rotation.x+=.045*f*Math.sin(pose.emoteAge*11)}
else if(pose.emote==='stretch'){L.arm.rotation.z=-2.7*f;R.arm.rotation.z=2.7*f;L.arm.rotation.x=R.arm.rotation.x=-.25*f;a.body.rotation.z+=.14*f*Math.sin(pose.emoteAge*2);a.head.rotation.x-=.12*f}
if(!pose.emote||pose.emote!=='wave')R.fore.rotation.z=0;"""),
 ("a.rollPhase||0)+dt/.9","a.rollPhase||0)+dt/.76")])
 edit('anime.js',[
 ("ctx.rotate(side?-run*.11:Math.sin(phase)*strength*.013);","ctx.rotate((side?-run*.11:Math.sin(phase)*strength*.013)+(emote==='bow'?.25*Math.sin(Math.PI*Math.min(1,emoteAge/3)):emote==='stretch'?.08*Math.sin(emoteAge*2):0));"),
 ("emote==='cheer'||emote==='dance',ax=","emote==='cheer'||emote==='dance'||emote==='clap'||emote==='stretch',ax="),
 ("+(action?i*(12+Math.sin(emoteAge*6)*4):0),by=action?-100+Math.sin(emoteAge*6+i)*7:","+(action?(emote==='clap'?-i*(15+7*Math.cos(emoteAge*11)):i*(12+Math.sin(emoteAge*6)*4)):0),by=action?(emote==='clap'?-76:emote==='stretch'?-130:-100+Math.sin(emoteAge*6+i)*7):")])
 edit('craft-game.js',[
 ("for(const [k,v] of Object.entries(s.bag))$('craftCount-'+k).textContent=v;","for(const [k,v] of Object.entries(s.bag))$('craftCount-'+k).textContent=v;for(const [slot,count] of [['axe',s.bag.wood],['pick',s.bag.stone],['build',state()?.materials||0],['craft',s.bag.fiber+s.bag.crystal]]){let b=[...document.querySelectorAll('[data-craft-slot]')].find(v=>v.dataset.craftSlot===slot);if(!b)continue;let badge=b.querySelector('.craftStack');if(!badge){badge=document.createElement('span');badge.className='craftStack';b.append(badge)}badge.textContent=String(Math.max(0,Number(count)||0));badge.title=({axe:'Hout',pick:'Steen',build:'Bouwmaterialen',craft:'Vezels en kristallen'})[slot]}")])
