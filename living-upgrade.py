from pathlib import Path
import re
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:120]
  return t.replace(a,b,1)
 (s/'living-world.js').write_text(Path('living-world.js').read_text())
 def html(t):
  t=rep(t,'<script src="shared-world.js"></script>','<script src="shared-world.js"></script><script src="living-world.js"></script>')
  t=rep(t,'<button id="touchInteract"','<button id="touchCrouch" aria-label="Hurken">HURK</button><button id="touchEmote" aria-label="Emotes">EMOTE</button><button id="touchInteract"')
  t=rep(t,'<div class="overlay cleanHome"','<div id="emoteWheel" hidden role="dialog" aria-label="Emotes"><button data-emote="wave">👋 Zwaaien</button><button data-emote="dance">♫ Dansen</button><button data-emote="cheer">✦ Juichen</button><button data-emote="sit">☾ Zitten</button><button data-emote="">Stoppen</button></div><div class="overlay cleanHome"')
  t=rep(t,'<script src="performance.js">','<style>#emoteWheel{position:fixed;z-index:12;left:50%;bottom:15%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:90vw;padding:12px;background:#102e36ed;border:1px solid #e8d49b66;border-radius:20px;box-shadow:0 12px 45px #0009;backdrop-filter:blur(12px)}#emoteWheel[hidden]{display:none}#emoteWheel button{padding:10px 14px;min-height:44px;background:#274b4c;border-radius:12px}#emoteWheel button:hover{background:#527d72}</style><script src="performance.js">')
  t=rep(t,'<option value="1.85">Ultra · krachtige pc</option>','<option value="1.85">Cinematic Ultra · krachtige pc</option>')
  t=rep(t,'<span class="key">R</span> Omhoog','<span class="key">R</span> Omhoog &nbsp; <span class="key">B</span> Emotes &nbsp; <span class="key">C</span> Hurken')

  return t
 edit('index.html',html)
 def game(t):
  t=rep(t,"let player={x:4,z:14,y:0,vy:0,angle:1.15,avatar:'boy'}","let player={x:4,z:14,y:0,vy:0,angle:1.15,avatar:'boy',crouch:false,emote:'',emoteAge:0}")
  t=rep(t,"window.endGameSession=()=>{","window.endGameSession=()=>{player.crouch=false;player.emote='';$('emoteWheel').hidden=true;")
  t=rep(t,"function travel(x,z,look=0){","function travel(x,z,look=0){player.emote='';player.crouch=false;")
  t=rep(t,"function zoom(delta,mode=0){","""function toggleCrouch(){if(!active||document.querySelector('.panel.show'))return;player.crouch=!player.crouch;player.emote='';$('touchCrouch').setAttribute('aria-pressed',String(player.crouch));notify(player.crouch?'Hurken':'Rechtop')}
 function emotes(){if(!active||document.querySelector('.panel.show'))return;$('emoteWheel').hidden=!$('emoteWheel').hidden;keys.clear()}
 $('touchCrouch').onclick=toggleCrouch;$('touchEmote').onclick=emotes;
 $('emoteWheel').querySelectorAll('[data-emote]').forEach(b=>b.onclick=()=>{player.emote=b.dataset.emote;player.crouch=false;player.emoteAge=0;$('emoteWheel').hidden=true;keys.clear()});
 addEventListener('keydown',e=>{if(e.repeat||!$('nativeAuth').hidden||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;let k=e.key.toLowerCase();if(k==='b'){e.preventDefault();emotes()}else if(k==='c'){e.preventDefault();toggleCrouch()}else if(k==='escape')$('emoteWheel').hidden=true});
 function zoom(delta,mode=0){""")
  t=rep(t,"const playing=active&&!document.querySelector('.panel.show')","const playing=active&&$('emoteWheel').hidden&&!document.querySelector('.panel.show')")
  t=rep(t,"if(active){if(document.querySelector('.panel.show')||document.body.classList.contains('photoMode'))keys.clear();","if(active){if(!playing)keys.clear();")

  t=rep(t,"let n=Math.max(1,Math.hypot(forward,side)),speed=keys.has('shift')||control.sprint?6.0:3.85","if(player.emote&&(forward||side||keys.has(' ')))player.emote='';if(player.emote){player.emoteAge+=dt;if(player.emoteAge>=(window.AetheriaLiving.emotes[player.emote]||0))player.emote=''}let n=Math.max(1,Math.hypot(forward,side)),speed=player.crouch?1.75:keys.has('shift')||control.sprint?6.0:3.85")
  t=rep(t,"if((keys.has(' ')||control.jump)&&player.y<=ground+.09","if(!player.crouch&&(keys.has(' ')||control.jump)&&player.y<=ground+.09")
  t=rep(t,"expansion.trigger(a.site,clock);window.AetheriaCelestial.trigger","expansion.trigger(a.site,clock);if(!window.AetheriaSolo)window.sendShrine?.(a.site);window.AetheriaCelestial.trigger")
  t=rep(t,"window.receiveCeremony=age=>{if(active&&Math.hypot(player.x,player.z+32)<45)startCeremony(age,true)}","window.receiveCeremony=age=>{if(active&&Math.hypot(player.x,player.z+32)<45){startCeremony(age,true);window.AetheriaSpectacle.begin('temple',clock,0,-32,null,12,age)}};window.receiveShrine=(id,age)=>{const s=expansion.sites.find(s=>s.id===id);if(!active||!s||Math.hypot(player.x-s.x,player.z-s.z)>65)return;expansion.trigger(id,clock-age);window.AetheriaSpectacle.begin(id,clock,s.x,s.z,null,14,age)}")
  t=rep(t,"atmosphere.eventKind=worldOverride?.kind;","atmosphere.eventKind=worldOverride?.kind;atmosphere.eventAge=worldOverride?Math.max(0,clock-worldOverride.start):0;")
  t=rep(t,"if(glRender)glRender(dynamic);else drawFaceList([...visibleWorld(),...dynamic]);}","if(glRender)glRender(dynamic);else drawFaceList([...visibleWorld(),...dynamic]);window.AetheriaFXGuard.run('wildlifeFallback',()=>window.AetheriaLiving.draw(ctx,project,window.aetheriaGame,Date.now()/1000%86400,atmosphere,player,quality));}")
  t=rep(t,"top=project([p.x,p.y+1.92,p.z])","top=project([p.x,p.y+(p.crouch?1.20:p.emote==='sit'?1.11:1.92),p.z])")
  t=rep(t,"run:a.run||0,air:a.air||0,look:","run:a.run||0,air:a.air||0,emote:a.emote,emoteAge:a.emoteAge,look:")
  # info hints only actual controls
  t=rep(t,"$('skyLook').setAttribute('aria-pressed'","$('touchCrouch').setAttribute('aria-pressed',String(player.crouch));$('skyLook').setAttribute('aria-pressed'")
  return t
 edit('game.js',game)
 def camera(t):
  return rep(t,'const eye=1.69+(portrait?.26:1.06)*blend;','const lower=player.crouch?.65:player.emote===\'sit\'?.72:0;this.posture=smooth(this.posture||0,lower,dt,10);const eye=1.69+(portrait?.26:1.06)*blend-this.posture;')
 edit('camera-polish.js',camera)
 def shared(t):
  t=rep(t,"moving:!!p.moving};","moving:!!p.moving,...window.AetheriaLiving.action(p)};")
  t=rep(t,"moving:t<1?(a.moving||b.moving):b.moving};","moving:t<1?(a.moving||b.moving):b.moving,crouch:b.crouch,emote:b.emote,emoteAge:b.emoteAge+Math.max(0,(now-s.at)/1000)};")
  return t
 edit('shared-world.js',shared)
 def lobby(t):
  t=rep(t,"let ceremonyPending=false,seenCeremonies=new Set();","let ceremonyPending=false,shrinePending='',seenShrines=new Set(),seenCeremonies=new Set();window.sendShrine=id=>{shrinePending=id};")
  t=rep(t,"let message=pending,ceremony=ceremonyPending;pending='';ceremonyPending=false;","let message=pending,ceremony=ceremonyPending,shrine=shrinePending;pending='';ceremonyPending=false;shrinePending='';")
  t=rep(t,'air:p.air||0,message,ceremony','air:p.air||0,crouch:!!p.crouch,emote:p.emote||\'\',emoteAge:p.emoteAge||0,message,ceremony,shrine')
  t=rep(t,"for(let x of data.players){if(x.id!==id&&x.ceremony_at","for(let x of data.players){if(x.id!==id&&x.shrine&&x.shrine_at&&data.now-x.shrine_at<14000){let k=x.id+':'+x.shrine_at;if(!seenShrines.has(k)){seenShrines.add(k);if(seenShrines.size>200)seenShrines.delete(seenShrines.values().next().value);window.receiveShrine?.(x.shrine,(data.now-x.shrine_at)/1000)}}if(x.id!==id&&x.ceremony_at")
  return t
 edit('lobby.js',lobby)
 def sky(t):
  t=rep(t,"if(style==='dragon'||style==='chaos')dragon();","if((style==='dragon'||style==='chaos')&&!window.AetheriaLiving)dragon();")
  return t
 edit('sky-events.js',sky)
 def temples(t):
  t=rep(t,"return {sites,trails,pathDistance,terrain,nearSite,region,build,draw,trigger}","return {sites,trails,pathDistance,terrain,nearSite,region,build,draw,trigger,pulseAge:(id,clock)=>clock-(pulses.get(id)??-100)}")
  t=rep(t,"// Four lamps along the paths of each destination","""// Distinct ground-anchored architectural ornaments. Keep all approaches open.
 if(s.kind==='temple'||s.kind==='observatory'||s.kind==='sunspire'||s.kind==='shrine'){for(let j=0;j<4;j++){let q=(j+.5)*TAU/4,xx=x+Math.sin(q)*4.95,zz=z+Math.cos(q)*4.95,yy=height(xx,zz);round(xx,yy-.12,zz,.52,.33,shadow,10);round(xx,yy+.21,zz,.41,.13,gold,10);prism(decor,xx,yy+.34,zz,.29,1.10,8,s.kind==='sunspire'?'#ad8155':'#788e99',q,.21);round(xx,yy+1.44,zz,.43,.12,white,10);crystal(decor,xx,yy+1.79,zz,.25,.38,q,s.color)}}
 // Four lamps along the paths of each destination""")
  return t
 edit('expansion.js',temples)
 def engine(t):
  t=rep(t,"const scene=new T.Scene(),camera=","const scene=new T.Scene(),camera=")
  t=rep(t,"let body=new T.Group();group.add(body);mesh(body,capsule,coat,0,1.09,0,.42,.29,.26);","let body=new T.Group();group.add(body);mesh(body,capsule,coat,0,1.09,0,.37,.31,.23);")
  t=rep(t,"girl?0x75699d:0x37757a","girl?0x716447:0x40525c")
  t=rep(t,"pants=material(0x42483d)","pants=material(girl?0x393e3d:0x384554)")
  t=rep(t,"head.scale.setScalar(.91)","head.scale.setScalar(.76)")
  a=t.index("const faceMat=new T.MeshBasicMaterial({map:faceTexture(style,false)")
  b=t.index('for(let side of [-1,1]){mesh(body,sphere,trim',a)
  t=t[:a]+'''// Original sculpted features replacing the flat anime face decal.
const eyes=[];const faceMat=skin;mesh(head,sphere,skin,0,-.015,.035,.15,.13,.14);mesh(head,sphere,skin,0,.045,.157,.028,.052,.045);mesh(head,sphere,lip,0,-.033,.148,.055,.013,.012);
for(let s of [-1,1]){let eyeGroup=new T.Group();eyeGroup.position.set(s*.065,.078,.147);head.add(eyeGroup);mesh(eyeGroup,sphere,white,0,0,0,.034,.016,.012);mesh(eyeGroup,sphere,eye,0,0,.011,.014,.014,.006);mesh(eyeGroup,sphere,white,-.004,.005,.015,.004,.004,.003);eyes.push(eyeGroup);let brow=mesh(head,sphere,hair,s*.064,.106,.147,.045,.010,.011);brow.rotation.z=s*.12;mesh(head,sphere,skin,s*.09,.016,.109,.055,.066,.029)}
if(!girl){for(let j=0;j<7;j++){let side=(j-3)*.035;mesh(head,sphere,hair,side,-.034-Math.abs(side)*.09,.135,.021,.039,.018)}}
for(let s of [-1,1]){let lapel=mesh(body,box,trim,s*.091,1.31,.15,.074,.19,.026);lapel.rotation.z=s*.34;mesh(body,box,coat,s*.12,1.08,.153,.104,.118,.028);mesh(body,box,trim,s*.12,1.132,.173,.108,.023,.013);for(let j=0;j<2;j++)mesh(body,box,metal,s*.11,.97+j*.07,.17,.025,.018,.014)}
'''+t[b:]
  t=rep(t,"return {group,body,head,faceMat,blinkState:false","return {group,body,head,faceMat,eyes,blinkState:false")
  t=rep(t,"a.faceMat.map=faceTexture(a.style,blink);a.blinkState=blink","a.eyes.forEach(e=>e.scale.y=blink?.09:1);a.blinkState=blink")
  # Add blended action poses, driven by same network state as local.
  a=t.index('function animate(a,p,moving,dt,actualPhase)')
  b=t.index('\nconst fireA=',a)
  anim=t[a:b];assert anim.endswith('})}')
  anim=anim[:-1]+'''
const pose=window.AetheriaLiving.pose(p),blend=1-Math.exp(-dt*12);a.crouchBlend=T.MathUtils.lerp(a.crouchBlend||0,pose.crouch?1:0,blend);let crouch=a.crouchBlend;
a.body.position.y-=crouch*.30;a.body.rotation.x+=crouch*.27;a.legs.forEach(({leg,shin},i)=>{leg.rotation.x-=crouch*.93;shin.rotation.x+=crouch*1.67});a.arms.forEach(({arm,fore})=>{arm.rotation.x-=crouch*.24;fore.rotation.x-=crouch*.45});
let f=pose.env;const L=a.arms[0],R=a.arms[1];if(pose.emote==='wave'){R.arm.rotation.z=T.MathUtils.lerp(R.arm.rotation.z,1.7,f);R.fore.rotation.x=T.MathUtils.lerp(R.fore.rotation.x,-1.16,f);R.fore.rotation.z=pose.wave*.45*f;R.arm.rotation.x=-.30*f}
else if(pose.emote==='dance'){a.body.rotation.z+=pose.dance*.19*f;a.body.position.y+=Math.abs(pose.dance)*.08*f;L.arm.rotation.z-=.95*f;R.arm.rotation.z+=.95*f;L.arm.rotation.x=pose.dance*.8*f;R.arm.rotation.x=-pose.dance*.8*f;a.legs.forEach(({leg,shin},i)=>{leg.rotation.x+=pose.dance*(i?-.46:.46)*f;shin.rotation.x+=Math.abs(pose.dance)*.30*f})}
else if(pose.emote==='cheer'){L.arm.rotation.z=-2.65*f;R.arm.rotation.z=2.65*f;L.fore.rotation.x=R.fore.rotation.x=-.5*f;a.body.position.y+=Math.max(0,pose.beat)*.18*f}
else if(pose.emote==='sit'){a.body.position.y-=.36*f;a.legs.forEach(({leg,shin})=>{leg.rotation.x=-1.24*f;shin.rotation.x=1.5*f});a.body.rotation.x+=.12*f}
if(!pose.emote||pose.emote!=='wave')R.fore.rotation.z=0;
}'''
  t=t[:a]+anim+t[b:]
  t=rep(t,"let width=0,height=0,ratio=0","let living=null;window.AetheriaFXGuard.run('living3d',()=>{living=window.AetheriaLiving.create(T,G,scene)});\nlet width=0,height=0,ratio=0")
  t=rep(t,"contact.count=0;for(let p of [player,...peers]","window.AetheriaFXGuard.run('living3d',()=>living?.update(s));contact.count=0;for(let p of [player,...peers]")
  return t
 edit('engine.js',engine)
 def anime(t):
  t=rep(t,"coat:'#427c7b'","coat:'#40525c'")
  t=rep(t,"coat:'#7772a5'","coat:'#716447'")
  t=rep(t,"air=0,look,night=0,gold=0","air=0,emote='',emoteAge=0,look,night=0,gold=0")
  t=rep(t,"by=-46+Math.abs(v)*(3+run*6)-air*10;","by=-46+Math.abs(v)*(3+run*6)-air*10;")
  t=rep(t,"function arm(i){const v=-swing*i,ax=i*25+(side?v*12:v*3),by=-46+Math.abs(v)*(3+run*6)-air*10;","function arm(i){const v=-swing*i,action=emote==='wave'&&i===1||emote==='cheer'||emote==='dance',ax=i*25+(side?v*12:v*3)+(action?i*(12+Math.sin(emoteAge*6)*4):0),by=action?-100+Math.sin(emoteAge*6+i)*7:-46+Math.abs(v)*(3+run*6)-air*10;")
  t=rep(t,"head(ctx,style,view,blink,t,.87)","head(ctx,style,view,blink,t,.77)")
  return t
 edit('anime.js',anime)
