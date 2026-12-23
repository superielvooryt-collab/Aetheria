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

const seller=await setup('seller-fixture'),buyer=await setup('buyer-fixture'),third=await setup('third-fixture');
const code=u=>u.peer.account.code,callMarket=(u,data,status=200)=>call(pages,'/api/market',u,{session:u.s,...data},status);
const walletId=u=>hash('aetheria-account:'+u.identity).slice(0,32);
await callMarket(seller,{action:'list'});await callMarket(buyer,{action:'list'});
db.prepare('UPDATE wallets SET balance=200 WHERE id=?').run(walletId(seller));
db.prepare('UPDATE wallets SET balance=200 WHERE id=?').run(walletId(buyer));
const purchase={action:'buy',sku:'lunarBed',req:'test-purchase-0001'};
let r=await callMarket(seller,purchase);assert.equal(r.wallet.balance,115);assert(r.licenses.includes('lunarBed'));
r=await callMarket(seller,purchase);assert.equal(r.wallet.balance,115);
await callMarket(seller,{...purchase,req:'test-purchase-0002'},409);
await callMarket(seller,{action:'offer',sku:'lunarBed',target:code(buyer),price:-20},400);
await callMarket(seller,{action:'offer',sku:'lunarBed',target:code(seller),price:80},400);
await callMarket(seller,{action:'offer',sku:'auroraLamp',target:code(buyer),price:80},409);
r=await callMarket(seller,{action:'offer',sku:'lunarBed',target:code(buyer),price:80});
const offer=r.offers[0].id;
buyer.peer.privateMode=true;await callMarket(buyer,{action:'accept',offer},403);buyer.peer.privateMode=false;
await callMarket(third,{action:'accept',offer},409);
await callMarket(seller,{action:'accept',offer},403);
r=await callMarket(buyer,{action:'accept',offer});assert.equal(r.wallet.balance,120);assert(r.licenses.includes('lunarBed'));
await callMarket(buyer,{action:'accept',offer},409);
r=await callMarket(seller,{action:'list'});assert.equal(r.wallet.balance,195);assert(!r.licenses.includes('lunarBed'));
db.prepare('UPDATE wallets SET owned=owned|4194304,equipped=? WHERE id=?').run('eclipseSilk',walletId(seller));
r=await callMarket(seller,{action:'offer',sku:'eclipseSilk',target:code(buyer),price:130});
await callMarket(buyer,{action:'accept',offer:r.offers[0].id},409);
await callMarket(seller,{action:'cancel',offer:r.offers[0].id});
r=await callMarket(seller,{action:'offer',sku:'eclipseSilk',target:code(buyer),price:50});
await callMarket(buyer,{action:'accept',offer:r.offers[0].id});
r=await callMarket(seller,{action:'list'});assert.equal(r.wallet.balance,245);assert.equal(r.wallet.equipped,'default');assert(!(r.wallet.owned&4194304));
r=await callMarket(buyer,{action:'list'});assert.equal(r.wallet.balance,70);assert(r.wallet.owned&4194304);
console.log('PASS market: account wallet, purchase replay, invalid price, self trade, absent ownership, unauthorized acceptance, duplicate acceptance, balance conservation, outfit transfer, insufficient funds, cancellation');
