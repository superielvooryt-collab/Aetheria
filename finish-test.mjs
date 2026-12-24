import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const generated=f=>fs.readFileSync('.aetheria-build/src/'+f,'utf8');
const states=[],calls=[],events={},timers=new Map();let seq=0,now=1000;
class Socket{
 static OPEN=1;
 constructor(){this.readyState=0;states.push(this)}
 close(){this.readyState=3}
 open(){this.readyState=1;this.onopen?.()}
 send(data){this.sent=JSON.parse(data)}
 answer(body,status=200){this.onmessage?.({data:JSON.stringify({rid:this.sent.rid,body,status})})}
}
const window={fetch:(url,opts)=>new Promise((resolve,reject)=>{let item={url,opts,resolve,reject};calls.push(item);opts?.signal?.addEventListener('abort',()=>reject(Error('aborted')),{once:true})})};
const ctx=vm.createContext({window,location:{origin:'https://test.example'},URL,Response,JSON,AbortController,WebSocket:Socket,Date:{now:()=>now},setTimeout(fn,ms){timers.set(++seq,{fn,at:now+ms});return seq},clearTimeout(i){timers.delete(i)},addEventListener(n,f){events[n]=f}});
vm.runInContext(fs.readFileSync('finish-network.js','utf8'),ctx);
const request=()=>window.fetch('/api/lobby',{method:'POST',body:JSON.stringify({id:'aa',token:'bb'})});
const drain=()=>new Promise(r=>setImmediate(r));
let a=request(),old=states[0];window.AetheriaDisconnectLobby(false);let b=request(),fresh=states[1];
old.open();await drain();assert.equal((await a).status,503,'late opening cannot revive prior session');
fresh.open();await drain();fresh.answer({ok:true});assert.equal((await b).status,200);
let c=request();await drain();fresh.answer({error:'wait'},429);assert.equal((await c).status,429);
let d=request();await drain();fresh.onclose();assert.equal((await d).status,503);
let e=request();await drain();assert.equal(calls.at(-1).url,'/api/lobby');let poll=calls.at(-1);assert(poll.opts.signal);
now+=8001;for(const [id,t] of [...timers])if(t.at<=now){timers.delete(id);t.fn()}assert.equal((await e).status,503);assert(poll.opts.signal.aborted,'poll has bounded lifetime');
let f=request();await drain();let pending=calls.at(-1);window.AetheriaDisconnectLobby(false);assert.equal((await f).status,503);assert(pending.opts.signal.aborted);
const world={AetheriaLiving:{action:()=>({crouch:false,emote:'',emoteAge:0})}};vm.runInNewContext(generated('shared-world.js'),{window:world,Math,Number});
const s=world.AetheriaSharedWorld,ground=(x,z)=>10+x*.2,peer=(x,y)=>({x,z:0,y,angle:0,run:0,air:0});
let first=s.snapshot(peer(0,14.4),null,0,ground),second=s.snapshot(peer(2,14.8),first,800,ground);assert.equal(s.sample(first,0,ground).y,14.4);assert.equal(s.sample(second,1800,ground).y,14.8);
let third=s.snapshot(peer(2,3),second,1800,ground);assert.equal(s.sample(third,1800,ground).y,3,'vertical teleport snaps to exact height');
let dive=s.snapshot({...peer(0,8),swimming:true,diving:true},null,0,ground);assert.equal(s.sample(dive,0,ground).y,8);
const game=generated('game.js'),lobby=generated('lobby.js');
assert(game.includes('if(!playing){keys.clear();moveX=moveZ=0;player.rolling=false;player.rollUntil=0;}'));assert(game.includes('targetYaw+=playing?'));assert(game.includes('player.rollUntil=0;if(window.AetheriaWorldQuests.active)'));assert(lobby.includes('if(r.status===429){if(message&&!pending)pending=message'));assert(lobby.includes('verzending niet bevestigd'));
assert(generated('engine.js').includes("dataset.engine='canvas';renderer.domElement.remove()"));
console.log('PASS stale WebSocket isolation, timeout fallback, in-flight poll cancellation, safe status 429, remote elevations, vertical travel, stopped motion and message feedback');
