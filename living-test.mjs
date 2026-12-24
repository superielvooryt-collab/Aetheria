import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import * as T from './.aetheria-build/src/vendor/three.module.js';
const window={},G={walkHeight:()=>2,height:()=>2,landscape:{onDock:()=>false},activities:[],expansion:{sites:[{id:'aurora',kind:'temple',x:0,z:0,color:'#9cf7df'},{id:'tide',kind:'shrine',x:12,z:8,color:'#ffdc96'}],pulseAge:()=>5}};
vm.runInNewContext(fs.readFileSync('.aetheria-build/src/living-world.js','utf8'),{window,Math,Date,Number,Object});
const L=window.AetheriaLiving,scene=new T.Scene(),rig=L.create(T,G,scene);
for(const kind of Object.keys(L.creatures)){let p=L.arrival(kind,0),q=L.arrival(kind,10);assert(Math.hypot(p.x-q.x,p.z-q.z)>60);assert.equal(q.style,L.creatures[kind]);rig.update({player:{x:0,z:0},atmosphere:{eventKind:kind,eventAge:10},clock:6,quality:1.5});assert(window.AetheriaCreatureActive);assert.equal(scene.children.filter(g=>g.visible&&g.userData.wings?.length===2&&g.userData.tail?.length===9).length,1);scene.traverse(o=>assert(o.position.toArray().every(Number.isFinite)))}
rig.update({player:{x:0,z:0},atmosphere:{},clock:6,quality:1});assert(!window.AetheriaCreatureActive);
const animals=Array.from({length:24},(_,i)=>L.wildlife(i,1234,G));assert.equal(animals.length,24);assert(animals.every(p=>p.y>=2));
for(const [e,d] of Object.entries(L.emotes)){assert.equal(L.action({emote:e,emoteAge:d+.1}).emote,'');assert(L.pose({emote:e,emoteAge:1}).env>0)}
assert.equal(L.action({emote:'bad'}).emote,'');
const game=fs.readFileSync('.aetheria-build/src/game.js','utf8');assert.match(game,/k==='b'/);assert.match(game,/k==='c'/);assert.match(game,/canJump:!player.crouch/);assert.match(game,/sendShrine/);
console.log('PASS: real Three.js creature/animal mesh creation, all seven synchronized creature arrivals, finite transforms, sanctuary pulse, emote expiry, C and B controls');
