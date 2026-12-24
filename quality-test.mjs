import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
import {Chronicle} from './chronicle-core.mjs';
import {ITEMS} from './realms-data.mjs';
import {LOTS,EXTRAS} from './world-lots.mjs';
import {RESOURCE_NODES} from './craft-data.mjs';
const c=new Chronicle(),l=LOTS[0],now=Date.now(),actor={account:{code:'AAAAAAAAAA',role:'owner'},baseInstance:'main',instance:'main'},visitor={account:{code:'BBBBBBBBBB'},position:{x:l.x,z:l.z},seen:now,instance:'main'},pos={x:l.x,z:l.z+6},house={item:ITEMS.length,x:l.x,z:l.z,rot:0};
let n=0;function act(type,extra={},where=pos,peers=[visitor]){return c.update(actor,{id:'quality_'+(++n),type,...extra},where,now,peers)}
c.get(actor.account.code).materials=80;
assert.equal(act('worldBuild',house).worldBuilds.length,0,'cannot build through another player');
visitor.instance='party:other:main';let v=act('worldBuild',house);assert.equal(v.worldBuilds.length,1,'separate worlds do not collide');const id=v.worldBuilds[0].id;
visitor.instance='main';assert.equal(act('worldRemove',{key:id}).worldBuilds.length,1,'cannot remove occupied house');assert.equal(act('worldMove',{key:id,x:l.x+5,z:l.z,rot:0}).worldBuilds[0].x,l.x,'cannot move occupied house');
visitor.seen=now-17000;assert.equal(act('worldRemove',{key:id}).worldBuilds.length,0,'stale visitors do not block');
const gate={item:ITEMS.length+1+EXTRAS.findIndex(v=>v.kind==='fenceGate'),x:l.x,z:l.z,rot:0};
assert(gate.item>ITEMS.length);v=act('worldBuild',gate);const g=v.worldBuilds[0];assert(g);
v=act('worldToggle',{key:g.id},{x:l.x,z:l.z+2});assert(v.worldBuilds[0].on);
visitor.seen=now;v=act('worldToggle',{key:g.id},{x:l.x,z:l.z+2});assert(v.worldBuilds[0].on,'cannot close through visitor');
v=act('worldToggle',{key:g.id},{x:l.x,z:l.z+2},[]);assert(!v.worldBuilds[0].on);
const generated=f=>fs.readFileSync('.aetheria-build/src/'+f,'utf8');
assert(generated('game.js').includes("function interact(){if(!active"));
assert(generated('game.js').includes("blocked:(x,z)=>window.AetheriaWorldBuilder.blocks(player.x,player.z,x,z)||homes.some"));
assert(generated('chronicle-ui.js').includes("==='g'&&$('worldBuildPanel')?.classList.contains('show'))return"));
const nodes=new Map(),classList={contains:()=>true};function element(){return {textContent:'',disabled:false,append(){},setAttribute(){},classList:{contains:()=>false,add(){},remove(){},toggle(){}}}}
const document={body:{classList},getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},querySelectorAll:()=>[],createElement:element};
const window={AetheriaSolo:true,AetheriaRealmsData:{realmAt:()=>null}};
let ctx=vm.createContext({window,document,Date,Math,localStorage:{getItem:()=>null},addEventListener(){}});
vm.runInContext(generated('craft-data.js'),ctx);vm.runInContext(generated('craft-game.js'),ctx);window.AetheriaCraft.init({notify(){}});let stone=RESOURCE_NODES.find(n=>n.type==='stone'&&!n.realm);window.AetheriaCraft.tick(stone,1);
let faces=[];const B=()=>{};B.face=(v,c,m)=>faces.push({v,c,m});window.AetheriaCraft.renderWorld(B,{height:()=>3});assert(faces.length>=50);assert(faces.every(f=>f.v.length===3&&f.v.every(p=>p.every(Number.isFinite)&&p[1]>=3)));
console.log('PASS player-safe construction, occupied gates, instance isolation, stale peers, input arbitration, camera obstacles and grounded finite resource meshes');
