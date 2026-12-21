import pathlib,zipfile,subprocess
root=pathlib.Path('.aetheria-build')
with zipfile.ZipFile('Aetheria-Independent-v1.5.zip') as archive: archive.extractall(root)
lobby=root/'src/lobby.js'
lobby.write_text("// Reuse existing lobby and voice UI while transporting transient updates over one secure socket.\n(()=>{const original=window.fetch.bind(window);let socket,opening,pending=new Map(),seq=0,next=0;\nconst fail=()=>{for(const t of pending.values()){clearTimeout(t.timer);t.reject(Error('Verbinding onderbroken'));}pending.clear();};\nfunction connect(){\n  if(socket?.readyState===WebSocket.OPEN)return Promise.resolve(socket);\n  if(opening)return opening;\n  if(Date.now()<next)return Promise.reject(Error('Opnieuw verbinden'));\n  opening=new Promise((resolve,reject)=>{\n    const u=new URL('/api/realtime',location.origin);u.protocol=u.protocol==='https:'?'wss:':'ws:';\n    const ws=new WebSocket(u.href);socket=ws;\n    const timeout=setTimeout(()=>{ws.close();reject(Error('Lobby niet bereikbaar'));},9000);\n    ws.onopen=()=>{clearTimeout(timeout);resolve(ws);};\n    ws.onerror=()=>{clearTimeout(timeout);reject(Error('Lobby niet bereikbaar'));};\n    ws.onclose=()=>{clearTimeout(timeout);if(socket===ws){socket=null;next=Date.now()+1000+Math.random()*1000;fail();}reject(Error('Lobby afgesloten'));};\n    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch{return;}const t=pending.get(m.rid);if(!t)return;pending.delete(m.rid);clearTimeout(t.timer);t.resolve(new Response(JSON.stringify(m.body),{status:m.status,headers:{'Content-Type':'application/json'}}));};\n  }).finally(()=>{opening=null;});return opening;\n}\nwindow.fetch=async (input,init)=>{\n  let u;try{u=new URL(typeof input==='string'?input:input.url,location.origin);}catch{return original(input,init);}\n  if(u.origin!==location.origin||!['/api/lobby','/api/public-voice'].includes(u.pathname)||init?.method!=='POST'||typeof init.body!=='string')return original(input,init);\n  try{const ws=await connect(),data=JSON.parse(init.body),rid=++seq;return await new Promise((resolve,reject)=>{\n    const timer=setTimeout(()=>{pending.delete(rid);reject(Error('Lobby reageert niet'));},7000);pending.set(rid,{resolve,reject,timer});\n    try{ws.send(JSON.stringify({rid,path:u.pathname,data}));}catch(e){clearTimeout(timer);pending.delete(rid);reject(e);}\n  });}catch{return new Response(JSON.stringify({error:'Realtime verbinding niet beschikbaar.'}),{status:503,headers:{'Content-Type':'application/json'}});}\n};\naddEventListener('pagehide',()=>{try{socket?.close();}catch{}});\n})();\n"+'\n'+lobby.read_text())
economy=root/'src/economy.js'
economy.write_text(economy.read_text().replace('refreshAt=Date.now()+15000','refreshAt=Date.now()+60000'))
import runpy
runpy.run_path('home-activities.py')['apply'](root)
runpy.run_path('native-ui.py')['apply'](root)
runpy.run_path('celestial-upgrade.py')['apply'](root)
runpy.run_path('admin-events.py')['apply'](root)
runpy.run_path('event-access-fix.py')['apply'](root)
runpy.run_path('world-quests-upgrade.py')['apply'](root)
runpy.run_path('spectacle-upgrade.py')['apply'](root)
runpy.run_path('interface-polish.py')['apply'](root)
runpy.run_path('recovery-ui.py')['apply'](root)
runpy.run_path('sky-upgrade.py')['apply'](root)
runpy.run_path('cinematic-upgrade.py')['apply'](root)
runpy.run_path('living-upgrade.py')['apply'](root)
runpy.run_path('frontier-upgrade.py')['apply'](root)
runpy.run_path('sunlight-upgrade.py')['apply'](root)
subprocess.run(['python3','build.py'],cwd=root,check=True)
with (root/'dist/server/index.js').open('a') as f:f.write('\nexport {validMessage, verified, profileData};\n')
