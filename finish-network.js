// One transport per play session. A bounded HTTPS fallback works on browsers without WebSockets.
(()=>{
 const original=window.fetch.bind(window);
 let socket=null,opening=null,pending=new Map(),seq=0,next=0,polling=false,lastLobby=null,epoch=0;
 const polls=new Set();
 const failure=()=>new Response(JSON.stringify({error:'Realtime verbinding tijdelijk onderbroken. Opnieuw verbinden…'}),{status:503,headers:{'Content-Type':'application/json'}});
 function fail(){for(const t of pending.values()){clearTimeout(t.timer);t.reject(Error('Verbinding onderbroken'))}pending.clear()}
 function closeSocket(){const old=socket;socket=null;try{old?.close()}catch{}fail()}
 function connect(){
  if(socket?.readyState===WebSocket.OPEN)return Promise.resolve(socket);
  if(opening)return opening;
  if(Date.now()<next)return Promise.reject(Error('Opnieuw verbinden'));
  const started=epoch;
  let task;
  task=new Promise((resolve,reject)=>{
   const u=new URL('/api/realtime',location.origin);u.protocol=u.protocol==='https:'?'wss:':'ws:';
   const ws=new WebSocket(u.href);socket=ws;
   const timeout=setTimeout(()=>{try{ws.close()}catch{}reject(Error('Lobby niet bereikbaar'))},4000);
   ws.onopen=()=>{clearTimeout(timeout);if(epoch!==started||socket!==ws){try{ws.close()}catch{}reject(Error('Sessie gewijzigd'));return}resolve(ws)};
   ws.onerror=()=>{clearTimeout(timeout);reject(Error('Lobby niet bereikbaar'))};
   ws.onclose=()=>{clearTimeout(timeout);if(socket===ws&&epoch===started){socket=null;next=Date.now()+1000;fail()}reject(Error('Lobby afgesloten'))};
   ws.onmessage=e=>{if(epoch!==started||socket!==ws)return;let m;try{m=JSON.parse(e.data)}catch{return}const t=pending.get(m.rid);if(!t)return;pending.delete(m.rid);clearTimeout(t.timer);try{t.resolve(new Response(JSON.stringify(m.body),{status:m.status,headers:{'Content-Type':'application/json'}}))}catch(err){t.reject(err)}};
  }).finally(()=>{if(opening===task)opening=null});
  opening=task;return task
 }
 async function poll(input,init,started){
  if(epoch!==started)return failure();
  const controller=new AbortController(),abort=()=>controller.abort(),external=init?.signal;
  polls.add(controller);if(external?.aborted)abort();else external?.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(abort,8000);
  try{const response=await original(input,{...init,signal:controller.signal});return epoch===started?response:failure()}
  catch{return failure()}finally{clearTimeout(timer);polls.delete(controller);external?.removeEventListener('abort',abort)}
 }
 window.fetch=async(input,init)=>{
  let u;try{u=new URL(typeof input==='string'?input:input.url,location.origin)}catch{return original(input,init)}
  if(u.origin!==location.origin||!['/api/lobby','/api/public-voice'].includes(u.pathname)||init?.method!=='POST'||typeof init.body!=='string')return original(input,init);
  let data;try{data=JSON.parse(init.body)}catch{return failure()}
  const started=epoch;if(u.pathname==='/api/lobby')lastLobby={id:data.id,token:data.token};
  if(polling)return poll(input,init,started);
  let ws;try{ws=await connect()}catch{if(epoch!==started)return failure();polling=true;closeSocket();return poll(input,init,started)}
  if(epoch!==started)return failure();
  try{return await new Promise((resolve,reject)=>{
   const rid=++seq,timer=setTimeout(()=>{pending.delete(rid);reject(Error('Lobby reageert niet'))},7000);pending.set(rid,{resolve,reject,timer});
   try{ws.send(JSON.stringify({rid,path:u.pathname,data}))}catch(e){clearTimeout(timer);pending.delete(rid);reject(e)}
  })}catch{if(epoch===started){polling=true;closeSocket()}return failure()}
 };
 window.AetheriaDisconnectLobby=(notify=true)=>{
  const last=lastLobby;lastLobby=null;epoch++;polling=false;opening=null;next=0;
  for(const p of polls)p.abort();polls.clear();closeSocket();
  if(last&&notify)original('/api/lobby',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...last,disconnect:true}),keepalive:true}).catch(()=>{});
 };
 addEventListener('pagehide',()=>window.AetheriaDisconnectLobby(false));
})();
