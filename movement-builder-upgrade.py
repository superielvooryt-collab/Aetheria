from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,pairs):
  p=s/name;t=p.read_text()
  for a,b in pairs:
   assert a in t,(name,a[:140]);t=t.replace(a,b,1)
  p.write_text(t)
 (s/'jump-motion.js').write_text(Path('jump-motion.js').read_text())
 edit('index.html',[
 ('<script src="game.js"></script>','<script src="jump-motion.js"></script><script src="game.js"></script>'),
 ('<button id="worldBuildFollow"','<button id="worldBuildSnap" aria-pressed="true">Magnetisch aansluiten: aan</button><button id="worldBuildFollow"'),
 ('Loop met WASD of joystick · V draaien · Enter plaatsen','WASD / joystick · V draaien · N magnetisch aansluiten · Enter plaatsen'),
 ('</head>','<style>#worldBuildSnap{width:100%;margin-top:5px;background:#203d40;color:#e3f2d9}#worldBuildSnap[aria-pressed=true]{border-color:#9dd6aa;background:#284d44}#worldBuildStatus{min-height:1.4em}.touchActions button[data-key=" "]{background:#d4e4ae;color:#1b342d;font-weight:800;min-height:48px;touch-action:none}</style></head>')])
 edit('realms-world.js',[
 ("else if(p.item===15){for(let s of [-1,1])b(s*.82,0,0,.17,1,.17,i.color);for(let h of [.3,.7])b(0,h,0,1.8,.13,.13,i.color)}",
 "else if(p.item===15){for(const x of [-.89,.89]){b(x,0,0,.21,.97,.22,'#74583e');b(x,.97,0,.22,.07,.24,'#c7ab7b')}for(const h of [.29,.69])b(0,h,0,2,.105,.10,i.color);for(let j=0;j<7;j++)b(-.72+j*.24,.18,0,.095,.65,.1,j%2?'#a18158':'#94734c')}")])
 edit('game.js',[
 ('let player={','const jumpMotion=window.AetheriaJump.create();let player={'),
 ("player.vy=0;player.angle=look;","player.vy=0;jumpMotion.clear();player.angle=look;"),
 ("active=false;keys.clear();","active=false;keys.clear();jumpMotion.clear();"),
 ("active=true;document.body.classList.add(\"playing\");","jumpMotion.clear();active=true;document.body.classList.add(\"playing\");"),
 ("e.preventDefault();keys.add(k);if(k==='f'","e.preventDefault();if(k===' '&&!e.repeat)jumpMotion.press();keys.add(k);if(k==='f'"),
 ("addEventListener('blur',()=>keys.clear());","addEventListener('blur',()=>{keys.clear();jumpMotion.clear()});"),
 ("keys.clear();last=performance.now()","keys.clear();jumpMotion.clear();last=performance.now()"),
 ("b.setPointerCapture(e.pointerId);keys.add(k)","b.setPointerCapture(e.pointerId);if(k===' ')jumpMotion.press();keys.add(k)"),
 ("window.AetheriaWorldBuilder.blocks(player.x,player.z,x,z)&&","window.AetheriaWorldBuilder.blocks(player.x,player.z,x,z,player.y)&&"),
 ("if(player.swimming){player.crouch=false;","const jumpHeld=playing&&(keys.has(' ')||control.jump);if(playing&&player.crouch&&(jumpMotion.queued()||jumpHeld))player.crouch=false;if(player.swimming){jumpMotion.suspend(jumpHeld);player.crouch=false;"),
 ("else if(player.climbing){player.vy=0;","else if(player.climbing){jumpMotion.suspend(jumpHeld);player.vy=0;"),
 ("else{if(!player.crouch&&(keys.has(' ')||control.jump)&&player.y<=ground+.09&&!player.jumpHeld){player.vy=5.5;tone(260,.16,.035,'triangle')}player.jumpHeld=keys.has(' ')||control.jump;player.vy-=dt*16;player.y+=player.vy*dt;if(player.y<ground){player.y=ground;player.vy=0}player.air=clamp((player.y-ground)/.7,0,1)}",
 "else{if(jumpMotion.step(player,ground,dt,{held:jumpHeld,enabled:playing,canJump:!player.crouch})){player.emote='';tone(260,.16,.035,'triangle')}player.air=clamp((player.y-ground)/.65,0,1)}")
 ])
