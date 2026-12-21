import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash} from 'node:crypto';
import worker from './.aetheria-build/dist/server/index.js';
const defs=JSON.parse(fs.readFileSync('admin-events.json','utf8'));
const db=new DatabaseSync(':memory:');
for(const n of fs.readdirSync('.aetheria-build/drizzle').filter(n=>n.endsWith('.sql')).sort())db.exec(fs.readFileSync('.aetheria-build/drizzle/'+n,'utf8'));
const DB={prepare(sql){return {bind(...args){const stmt=db.prepare(sql);return {first:async()=>stmt.get(...args)??null,all:async()=>({results:stmt.all(...args)}),run:async()=>({meta:stmt.run(...args)}),_run:()=>stmt.run(...args)}}}},async batch(stmts){db.exec('BEGIN');try{let r=stmts.map(s=>s._run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}};
const token=()=>{let token=randomBytes(32).toString('hex');return {token,id:createHash('sha256').update(token).digest('hex').slice(0,32)}};
const owner={id:'owner',s:token()}, player={id:'player',s:token()}, staff={id:'staff',s:token()};
async function api(path,user,body,status=200){const headers={'Content-Type':'application/json','aetheria-authenticated-id':user.id};if(user===owner)headers['aetheria-authenticated-owner']='1';const r=await worker.fetch(new Request('https://example.test/api/'+path,{method:'POST',headers,body:JSON.stringify(body)}),{DB});const d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d}
const lobby=u=>{db.prepare('UPDATE players SET last_seen=last_seen-600 WHERE id=?').run(u.s.id);return api('lobby',u,{...u.s,x:0,y:0,z:0,angle:0,moving:false})};
const event=(u,kind,status)=>api('economy',u,{session:u.s,wallet:token(),action:'admin',kind},status);
await lobby(owner);await lobby(player);const sa=(await lobby(staff)).account;
await api('staff',owner,{action:'promote',target:sa.code});
await event(player,'chaos',403);await event(owner,'__proto__',400);await event(owner,'fake',400);
for(const [kind,d] of Object.entries(defs)){
 db.prepare('UPDATE world_event SET started=started-10000').run();
 const r=await event(owner,kind,200);assert.equal(r.event.kind,kind);assert.equal(r.event.expires-r.event.started,d.seconds*1000);
 assert.equal((await lobby(player)).worldEvent.kind,kind);
 await event(owner,kind,429);
 await api('staff',owner,{action:'eventstop'});assert.equal((await lobby(player)).worldEvent,null);
}
db.prepare('UPDATE world_event SET started=started-10000').run();await event(staff,'stars',200);
assert.ok(db.prepare("SELECT COUNT(*) AS n FROM staff_audit WHERE action LIKE 'event:%'").get().n>=Object.keys(defs).length);
let painted=0,removed=0;
const ctx=new Proxy({}, {get(o,k){if(k==='setTransform')return (...args)=>assert.equal(args.length,6,'Canvas transform requires six arguments');if(k==='createRadialGradient')return ()=>({addColorStop(){}});return (...args)=>{if(['fill','stroke','fillRect'].includes(k))painted++}},set(){return true}});
const window={matchMedia:()=>({matches:false})};
const document={createElement:()=>({style:{},getContext:()=>ctx,remove(){removed++}}),body:{insertBefore(){}},getElementById:()=>null};
vm.runInNewContext(fs.readFileSync('.aetheria-build/src/admin-effects.js','utf8'),{window,document,Math});
const fx=window.AetheriaAdminFX, project=([x,y,z])=>[300+x*8,200-y*8,15],height=()=>1;
for(const kind of ['bloodmoon','eclipse','galaxy','fireworks','snow','void','crystals','rainbow','chaos']){
 let before=painted;fx.start(kind,0,45,0);fx.draw(800,600,1,5,project,height,1,{x:0,z:0});assert.ok(painted>before,kind);fx.draw(800,600,1,46,project,height,1,{x:0,z:0});
}
assert.equal(removed,9);
assert.equal(Object.keys(window.AetheriaAdminEvents).length,26);
console.log('PASS: 26 event kinds, server role gate, invalid command, 8-second cooldown, event shown to another user, expiry, stop, staff audit, 9 effect render paths');
