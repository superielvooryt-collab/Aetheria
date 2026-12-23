import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import worker,{AetheriaRoom} from './cloudflare-realtime-entry.mjs';
import gateway from './pages-aetheria/public/_worker.js';
const db=new DatabaseSync(':memory:');
for(const n of fs.readdirSync('.aetheria-build/drizzle').filter(n=>n.endsWith('.sql')).sort())db.exec(fs.readFileSync('.aetheria-build/drizzle/'+n,'utf8'));
db.exec(fs.readFileSync('native-schema.sql','utf8'));
const DB={prepare(sql){return {bind(...args){const stmt=db.prepare(sql);return {first:async()=>stmt.get(...args)??null,all:async()=>({results:stmt.all(...args)}),run:async()=>({meta:stmt.run(...args)}),_run:()=>stmt.run(...args)}}}},async batch(stmts){db.exec('BEGIN');try{let r=stmts.map(s=>s._run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}};
const pages='https://aetheria-emerald-reach.pages.dev',direct='https://aetheria.noir-bookkeeping.workers.dev',ownerEmail='owner@example.test';
const hash=x=>createHash('sha256').update(x).digest('hex');
const env={DB,PUBLIC_ORIGIN:direct,AETHERIA_OWNER_EMAIL:ownerEmail};
const room=new AetheriaRoom({},env);env.ROOM={idFromName:()=>1,get:()=>({fetch:r=>room.fetch(r)})};
const proxyEnv={GAME:{fetch:r=>worker.fetch(r,env)}};
const token=()=>{let token=randomBytes(32).toString('hex');return {token,id:hash(token).slice(0,32)}};
async function call(host,path,user,body,status=200,origin=host,extraHeaders={}){
 const req=new Request(host+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,Cookie:'__Host-aetheria_session='+user.cookie,'Content-Type':'application/json',...extraHeaders},body:body===undefined?undefined:JSON.stringify(body)});
 const r=await (host===pages?gateway.fetch(req,proxyEnv):worker.fetch(req,env));const d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d
}
async function setup(identity,owner=false){
 const u={identity,cookie:randomBytes(32).toString('base64url'),s:token(),wallet:token()};
 db.prepare('INSERT INTO auth_sessions VALUES(?,?,?,?)').run(hash(u.cookie),identity,hash(owner?ownerEmail:'player@example.test'),Date.now()+600000);
 const profile=await call(pages,'/api/profile',u);assert.equal(profile.account.role,owner?'owner':'player');
 const p={identity,sessionHash:hash(u.cookie),account:profile.account,socket:{close(){}}};assert(room.core.add(p));assert.equal((await room.core.lobby(p,{...u.s,x:0,y:0,z:0,angle:0})).status,200);u.peer=p;return u;
}
const owner=await setup('owner-fixture',true),player=await setup('player-fixture');
const balance={session:owner.s,wallet:owner.wallet,action:'balance'};
assert.equal((await call(pages,'/api/economy',owner,balance)).wallet.balance,60);
assert.equal((await call(pages,'/api/staff',owner,{action:'list'})).role,'owner');
const event={...balance,action:'admin',kind:'chaos'};
assert.equal((await call(pages,'/api/economy',owner,event)).event.kind,'chaos');
assert.equal(room.core.event.kind,'chaos');
player.peer.seen-=600;const snapshot=await room.core.lobby(player.peer,{...player.s,x:0,y:0,z:0,angle:0});assert.equal(snapshot.body.worldEvent.kind,'chaos');
owner.peer.seen-=800;const sharedSnapshot=await room.core.lobby(owner.peer,{...owner.s,x:20,y:3,z:-18,angle:1.5,run:2,air:.65,moving:true});
assert.equal(sharedSnapshot.body.worldEvent.started,snapshot.body.worldEvent.started);
player.peer.seen-=800;const remote=await room.core.lobby(player.peer,{...player.s,x:-20,y:2,z:5,angle:0});const visibleOwner=remote.body.players.find(p=>p.id===owner.s.id);
assert.equal(visibleOwner.x,20);assert.equal(visibleOwner.run,1);assert.equal(visibleOwner.air,.65);
assert.equal(remote.body.worldEvent.expires,sharedSnapshot.body.worldEvent.expires);
owner.peer.seen-=800;await room.core.lobby(owner.peer,{...owner.s,x:-48,y:3,z:-27,angle:0,crouch:true,emote:'wave',emoteAge:1.2,shrine:'aurora'});
player.peer.seen-=800;const action=await room.core.lobby(player.peer,{...player.s,x:0,y:2,z:5,angle:0,shrine:'sunspire',emote:'invalid'});const avatar=action.body.players.find(p=>p.id===owner.s.id),other=action.body.players.find(p=>p.id===player.s.id);
assert.equal(avatar.crouch,true);assert.equal(avatar.emote,'wave');assert.equal(avatar.emoteAge,1.2);assert.equal(avatar.shrine,'aurora');assert(avatar.shrine_at>0);assert.equal(other.shrine,'');assert.equal(other.emote,'');


await call(pages,'/api/economy',player,{session:player.s,wallet:player.wallet,action:'admin',kind:'chaos'},403,pages,{'aetheria-authenticated-owner':'1'});
await call(pages,'/api/staff',owner,{action:'eventstop'},403,'https://evil.example');
await call(pages,'/api/staff',owner,{action:'eventstop'});assert.equal(room.core.event,null);
assert.equal((await call(direct,'/api/economy',owner,balance)).wallet.balance,60);
assert.equal((await call(direct,'/api/staff',owner,{action:'list'})).role,'owner');
console.log('PASS: Pages and Worker origins through the actual gateway, session authentication, Room, economy, owner events, staff list/stop, second player synchronized, forged owner and cross-origin rejected');
const mobile={identity:'mobile-fixture',cookie:randomBytes(32).toString('base64url'),s:token()};
db.prepare('INSERT INTO auth_sessions VALUES(?,?,?,?)').run(hash(mobile.cookie),mobile.identity,hash('mobile@example.test'),Date.now()+600000);
await call(pages,'/api/profile',mobile);
const snap=await call(pages,'/api/lobby',mobile,{...mobile.s,x:0,y:2,z:5,angle:0,mode:'public'});
assert(snap.players.some(q=>q.id===mobile.s.id));assert(snap.players.some(q=>q.id===owner.s.id));assert.equal(snap.mode,'public');
await call(pages,'/api/lobby',mobile,{...mobile.s,x:0,y:2,z:5,angle:0},403,'https://evil.example');
await call(pages,'/api/lobby',mobile,{...mobile.s,disconnect:true});
assert(![...room.core.peers.values()].some(q=>q.identity===mobile.identity));
console.log('PASS: authenticated HTTPS mobile polling and disconnect use same room through Pages');
