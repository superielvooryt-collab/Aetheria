from pathlib import Path
import re
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 def rep(t,a,b):
  assert a in t,a[:130]
  return t.replace(a,b,1)
 (s/'adaptive-music.js').write_text(Path('adaptive-music.js').read_text())
 def html(t):
  t=rep(t,'<script src="soundscape.js"></script>','<script src="adaptive-music.js"></script><script src="soundscape.js"></script>')
  # Ensure the music catalog is available before settings are read.
  assert t.index('adaptive-music.js')<t.index('settings.js')
  start=t.index('<select id="musicTrack">');end=t.index('</select>',start)+len('</select>')
  t=t[:start]+'<select id="musicTrack"><option value="auto">Automatisch · gebied en tijd</option><option value="off">Uit</option></select><p id="musicNow" aria-live="polite">Soundtrack: automatisch</p>'+t[end:]
  t=rep(t,'<button id="chronicleHint"','<section id="npcDialog" class="panel" role="dialog" aria-modal="true" aria-labelledby="npcName"><header><div class="npc-avatar" id="npcAvatar" aria-hidden="true">M</div><div><h2 id="npcName">Inwoner</h2><p id="npcRole"></p></div><button id="npcClose" type="button" aria-label="Gesprek sluiten">×</button></header><div id="npcText" role="status"></div><footer><button id="npcJournal" type="button">Open Kroniek</button><button id="npcContinue" type="button">Verder</button></footer></section><button id="chronicleHint"')
  return rep(t,'</head>','''<style>
/* These panels are moved straight under body, outside the world labels' stacking context. */
#chroniclePanel,#npcDialog{position:fixed;z-index:80;pointer-events:auto;background:#10292e;color:#f0f3e7;border:1px solid #637f70;box-shadow:0 20px 70px #000b;border-radius:20px;animation:none;overflow:auto;overscroll-behavior:contain}
#chroniclePanel{top:82px;right:20px;width:min(460px,calc(100vw - 28px));max-height:calc(100dvh - 106px);padding:20px}
#chroniclePanel .chronicleSection{background:#1b3b3d;border:1px solid #70938066}
#chroniclePanel header{position:sticky;top:-20px;background:#10292e;z-index:1;padding:13px 0}
#chroniclePanel header h2{color:#f1f3df;margin:0;font-size:21px}
#chroniclePanel button,#npcDialog button{color:#f1f6e8;background:#2c5351;border:1px solid #7f9b84;border-radius:10px;padding:8px 13px;font:600 13px system-ui}
#chronicleHint{position:fixed;z-index:60}
#npcDialog{left:50%;right:auto;top:auto;bottom:max(28px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(660px,calc(100vw - 28px));max-height:calc(100dvh - 64px);padding:24px;box-shadow:0 0 0 100vmax #07151966,0 12px 45px #0009}
#npcDialog header{display:flex;align-items:center;gap:12px;margin-bottom:16px}
#npcDialog h2{margin:0;color:#f9e6b1;font-size:21px}
#npcDialog #npcRole{margin:3px 0;color:#a6c4b8;font-size:13px}
#npcDialog .npc-avatar{display:grid;place-items:center;width:52px;height:52px;flex-shrink:0;border-radius:50%;background:#345858;color:#d9ebbf;font-size:25px;font-weight:650;border:1px solid #8bb79a}
#npcClose{margin-left:auto;align-self:start}
#npcText{font:400 16px/1.65 system-ui;color:#f4f4e9;white-space:pre-wrap;min-height:64px;background:#203d40;border:1px solid #617f7255;border-radius:12px;padding:17px}
#npcDialog footer{display:flex;justify-content:space-between;margin-top:18px;gap:10px}
#npcContinue{background:#d1e4b7!important;color:#16312d!important}
body:not(.playing) #chroniclePanel,body:not(.playing) #npcDialog{display:none!important}
body:has(#chroniclePanel.show) #labels,body:has(#npcDialog.show) #labels{visibility:hidden}
#musicNow{font-size:12px;line-height:1.35;color:#a9d1c2;margin:5px 0 10px}
@media(max-width:850px){#chroniclePanel{top:116px;right:12px;max-height:calc(100dvh - 132px);padding:15px}#npcDialog{padding:16px;bottom:15px}#npcText{font-size:15px}}
</style></head>''')
 edit('index.html',html)
 def settings(t):
  return rep(t,"musicTrack:['auto','forest','dusk','night','rain','dawn','coast','off']","musicTrack:['auto',...Object.keys(window.AetheriaScore.tracks),'off']")
 edit('settings.js',settings)
 def sound(t):
  t=rep(t,'this.nextBird=0;','this.score=new window.AetheriaScore.Engine(ctx,this.music,this.reverb);this.cavern=this.layer(\'lowpass\',135,.8);this.highAir=this.layer(\'bandpass\',450,.65);this.nextBiome=0;this.nextBird=0;')
  start=t.index('musicPhrase(t,track){');end=t.index('\nstep(surface)',start)
  t=t[:start]+'''pause(){const t=this.ctx.currentTime;this.score.stop();this.music.gain.setTargetAtTime(0,t,.15);this.amb.gain.setTargetAtTime(0,t,.2);this.lastMode='off'}
'''+t[end:]
  t=rep(t,'mode,activity,rain=0})','mode,activity,rain=0,hour,season,eventKind})')
  t=rep(t,'let pond=clamp(1-Math.hypot(player.x-13,player.z-11)/13),shore=clamp((Math.hypot(player.x/102,player.z/90)-.55)*1.8),camp=','const realm=window.AetheriaRealmsData?.realmAt(player.x,player.z)?.id,inside=[\'home\',\'deep\'].includes(realm)||Math.hypot(player.x+40,player.z-8)<11,high=[\'sky\',\'ship\'].includes(realm),under=player.swimming||player.diving;let pond=realm?0:clamp(1-Math.hypot(player.x-13,player.z-11)/13),shore=realm?0:clamp((Math.hypot(player.x/102,player.z/90)-.55)*1.8),camp=')
  t=rep(t,'(wind?.12:.045)*(1-night*.55)','(wind?.12:.045)*(1-night*.55)*(inside||under?.12:1)')
  t=rep(t,'wind?.025*(1-night*.75):.005','inside||under||high?0:wind?.025*(1-night*.75):.005')
  t=rep(t,'(pond*.22+shore*.19)*(.65+.35*(1-night))','under?.20:(pond*.22+shore*.19)*(.65+.35*(1-night))')
  t=rep(t,'night*.08,t,.75','inside||under||high?0:night*.08,t,.75')
  t=rep(t,'rain*.085,t,.45','inside||under?0:rain*.085,t,.45')
  t=rep(t,'if(rain>.15&&t>this.nextDrop)','if(!inside&&!under&&rain>.15&&t>this.nextDrop)')
  t=rep(t,'if(night<.55&&rain<.5&&t>this.nextBird)','if(!inside&&!under&&!high&&night<.55&&rain<.5&&t>this.nextBird)')
  t=rep(t,'if(night>.2&&t>this.nextCricket)','if(!inside&&!under&&!high&&night>.2&&t>this.nextCricket)')
  t=rep(t,'if(night>.65&&t>this.nextNight)','if(!inside&&!under&&!high&&night>.65&&t>this.nextNight)')
  start=t.index("let track=mode==='auto'?");end=t.index('\n}',start)
  t=t[:start]+'''this.cavern.gain.gain.setTargetAtTime(inside&&realm!=='home'?.065:under?.07:0,t,.7);this.highAir.gain.gain.setTargetAtTime(high?.12:0,t,.7);
if(!muted&&t>this.nextBiome){this.nextBiome=t+rand(4,11);if(realm==='deep'||inside&&realm!=='home'){this.chirp(t,.25,480,620,.014,rand(-.85,.85));this.chirp(t+.42,.42,620,740,.009,rand(-.8,.8))}else if(realm==='ship'){this.burst(t,.28,.036,'bandpass',290,rand(-.6,.6),this.amb)}else if(under){for(let j=0;j<3;j++)this.chirp(t+j*.21,.13,rand(160,280),rand(280,450),.012,rand(-.7,.7))}else if(realm==='home'){this.burst(t,.12,.028,'bandpass',900,rand(-.8,.8),this.amb)}}
const track=window.AetheriaScore.choose({player,mode,hour,night,gold,rain,season,eventKind});let v=muted||track==='off'?0:musicVolume;this.music.gain.setTargetAtTime(clamp(v)*3.0,t,.32);
const requested=muted||v<=0?'off':track;this.score.update(requested,t,mode!=='auto');this.lastMode=this.score.current?.id||'off';
const label=document.getElementById('musicNow');let title=this.score.name||'Uit';if(label&&label.textContent!=='Speelt nu: '+title)label.textContent='Speelt nu: '+title;'''+t[end:]
  return t
 edit('soundscape.js',sound)
 def game(t):
  t=rep(t,'function applySettings(){','for(const [id,p] of Object.entries(window.AetheriaScore.tracks)){let o=document.createElement(\'option\');o.value=id;o.textContent=p.name;$(\'musicTrack\').insertBefore(o,$(\'musicTrack\').querySelector(\'option[value="off"]\'))}\nfunction applySettings(){')
  t=rep(t,'worldOverride=null;cameraRig.look(0);active=false;','worldOverride=null;cameraRig.look(0);soundscape?.pause();active=false;')
  return rep(t,'mode:ambientMode,rain});','mode:ambientMode,rain,hour:atmosphere.hour,season:window.AetheriaRealmsData.seasonAt(Date.now()),eventKind:atmosphere.eventKind});')
 edit('game.js',game)
