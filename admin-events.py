import json
from pathlib import Path
def apply(root):
    src=root/'src';base=Path(__file__).parent
    defs=json.loads((base/'admin-events.json').read_text())
    def edit(name, pairs):
        p=src/name;s=p.read_text()
        for a,b in pairs:
            assert a in s,(name,a)
            s=s.replace(a,b,1)
        p.write_text(s)
    (src/'admin-effects.js').write_text('window.AetheriaAdminEvents='+json.dumps(defs,ensure_ascii=False,separators=(',',':'))+';\n'+(base/'admin-effects.js').read_text())
    durations={k:v['seconds']*1000 for k,v in defs.items()}
    edit('worker.mjs',[('const durations={stars:25000,lanterns:25000,rain:45000,bonus:120000,sun:30000};','const durations='+json.dumps(durations,separators=(',',':'))+';')])
    edit('index.html',[('<script src="celestial.js"></script>','<script src="celestial.js"></script><script src="admin-effects.js"></script>'),('<p id="staffOnline">','<details id="eventDirector" style="margin:12px 0"><summary style="cursor:pointer;color:#e5cc91;font-weight:bold">✦ Event Director · '+str(len(defs))+' events</summary><p>Start een event voor alle spelers. Eén event tegelijk.</p><div id="eventButtons" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px"></div><button id="eventStopNow" style="width:100%;margin-top:8px">Stop wereldevent</button><p id="eventDirectorStatus" role="status"></p></details><p id="staffOnline">')])
    edit('economy.js',[
      ('for(const i of items)',"for(const [kind,v] of Object.entries(window.AetheriaAdminEvents)){if(!cmds.some(([c])=>c==='/admin '+kind))cmds.push(['/admin '+kind,v.label]);cmds.push(['/event '+kind,v.label])}cmds.push(['/events','Event Director']);\nfor(const i of items)"),
      ("if(action==='admin'){feedback('Admin-event gestart.');privateMessage('Admin-event gestart.')}","if(action==='admin'){const label=window.AetheriaAdminEvents[extra.kind]?.label||extra.kind;feedback('Event gestart: '+label);privateMessage('Event gestart: '+label);$('eventDirectorStatus').textContent='Gestart: '+label;return true}"),
      ("catch(e){feedback(e.message);privateMessage(e.message)}finally","catch(e){feedback(e.message);privateMessage(e.message);if(action==='admin')$('eventDirectorStatus').textContent=e.message;return false}finally"),
      ("function receive(e,serverNow)","window.startAdminEvent=kind=>perform('admin',{kind});\nfunction receive(e,serverNow)"),
      ("(!c.startsWith('/admin')||isAdmin)","(!/^\\/(admin|event)/.test(c)||isAdmin||['staff','owner'].includes(window.AetheriaAccount?.account?.role))"),
      ("else if(cmd==='/admin'){if(!arg){try{await api('balance')}catch{}if(isAdmin){privateMessage('/admin stars · /admin lanterns · /admin rain · /admin sun · /admin bonus');feedback('Kies een admin-event.')}else{feedback('Staffrechten vereist om admin-events te starten.');displayShop()}}else if(['stars','lanterns','rain','sun','bonus'].includes(arg))await perform('admin',{kind:arg});else feedback('Onbekend admin-event.')}","else if(['/admin','/event','/events'].includes(cmd)){if(!arg||cmd==='/events'){window.handleStaffCommand?.('/staff');if(['staff','owner'].includes(window.AetheriaAccount?.account?.role))$('eventDirector').open=true}else if(arg==='stop'){window.handleStaffCommand?.('/eventstop')}else if(Object.hasOwn(window.AetheriaAdminEvents,arg))await perform('admin',{kind:arg});else feedback('Onbekend event. Typ /events voor het menu.')}")])
    edit('staff.js',[
      ("$('staffBtn').onclick=show;", "for(const [kind,d] of Object.entries(window.AetheriaAdminEvents)){const b=document.createElement('button');b.type='button';b.textContent=d.label+' · '+d.seconds+'s';b.title='/event '+kind;b.onclick=()=>{if(allowed())void window.startAdminEvent?.(kind)};$('eventButtons').append(b)}$('eventStopNow').onclick=()=>act('eventstop');$('staffBtn').onclick=show;"),
      ("say(d.notice);await refresh();","say(d.notice);if(action==='eventstop'){$('eventDirectorStatus').textContent=d.notice;window.receiveEconomyEvent?.(null,Date.now())}await refresh();")])
    p=src/'game.js';s=p.read_text()
    start=s.index('window.stopWorldEvent=');end=s.index('\nfunction background()',start)
    s=s[:start]+"""window.stopWorldEvent=()=>{worldOverride=null;window.AetheriaExperiences.stop?.();window.AetheriaCelestial.stop();window.AetheriaAdminFX.stop()};window.receiveWorldEvent=(kind,left,age)=>{if(!active)return;window.stopWorldEvent();const def=window.AetheriaAdminEvents[kind];if(!def)return;worldOverride={kind,end:clock+left};const effect=def.effect;if(effect==='lanterns')window.AetheriaExperiences.trigger('festival',clock-age,{x:player.x,z:player.z-3});else if(effect==='chaos'){window.AetheriaCelestial.trigger('stars',clock-age%24,player.x,player.z-3,age<2?tone:null)}else if(Object.hasOwn(window.AetheriaCelestial.themes,effect))window.AetheriaCelestial.trigger(effect,clock-age,player.x,player.z-3,age<2?tone:null);window.AetheriaAdminFX.start(kind,clock,left,age,age<2?tone:null);notify('✦ WORLD EVENT · '+def.label);chime()};"""+s[end:]
    s=s.replace("if(worldOverride&&clock>worldOverride.end)worldOverride=null;","if(worldOverride&&clock>worldOverride.end)window.stopWorldEvent();")
    s=s.replace("if(worldOverride?.kind==='sun')hour=17.65;else if(worldOverride?.kind==='stars'||worldOverride?.kind==='lanterns')hour=23.8;", "const eventDef=window.AetheriaAdminEvents[worldOverride?.kind];if(eventDef?.hour!==undefined)hour=eventDef.hour;")
    s=s.replace("worldOverride?.kind==='rain'?1:worldOverride?.kind==='sun'?0:", "eventDef?.rain!==undefined?eventDef.rain:")
    s=s.replace("window.AetheriaCelestial.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality);","window.AetheriaCelestial.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality);window.AetheriaAdminFX.draw(W,H,DPR,clock,window.aetheriaThree?window.aetheriaThree.project:project,height,quality,player);")
    s=s.replace("window.AetheriaCelestial.stop();active=false;","window.AetheriaCelestial.stop();window.AetheriaAdminFX.stop();worldOverride=null;active=false;")
    p.write_text(s)
