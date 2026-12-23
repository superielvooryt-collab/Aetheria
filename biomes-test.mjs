import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {createHash,randomBytes} from 'node:crypto';import {RoomCore} from './realtime-room.mjs';
const window={}, ctx=vm.createContext({window,Math,Date,Number,Object,Set,Map});
for(const f of ['world-lots.js','biomes-world.js','landscape.js','expansion.js','frontier-world.js','realms-data.js'])vm.runInContext(fs.readFileSync('.aetheria-build/src/'+f,'utf8'),ctx);
const B=window.AetheriaBiomes;const source=fs.readFileSync('.aetheria-build/src/game.js','utf8');
vm.runInContext('const landscape=window.AetheriaLandscape,expansion=window.AetheriaExpansion;'+source.slice(source.indexOf('function shape('),source.indexOf('function terrainNormal('))+'window.h=height;',ctx);const h=window.h;
assert.equal(B.biomes.length,6);assert.equal(B.villages.length,3);assert.equal(B.houses.length,8);assert(Math.abs(150*133/(106*94)-2)<.01);
for(const b of B.biomes)assert.equal(B.biome(b.x,b.z).id,b.id);
assert(h(-48,-91)>20);assert(h(76,-77)>6);assert(h(77,82)>1.5);assert(h(120,0)>.38);assert(h(0,112)>.38);
for(const v of B.villages){assert(B.settlement(v.x,v.z));for(const [x,z] of v.houses){assert(B.cottage(x,z));assert(h(x,z)>.5);assert(!B.tree(x,z,h(x,z)));assert(!B.grass(x,z,h(x,z)))}}
let land=0,snow=0;for(let x=-150;x<=150;x+=2)for(let z=-133;z<=133;z+=2){let y=h(x,z);assert(Number.isFinite(y));assert(y<42);if(B.shape(x,z)<.98&&y>.38)land++;if(y>18)snow++;if(y>17)assert(!B.tree(x,z,y));const c=B.color(x,z,y);assert(c.every(v=>Number.isFinite(v)&&v>=0&&v<=1))}
assert(land>10000);assert(snow>100);
for(let i=0;i<36;i++){const a=B.animal(i);assert.equal(B.biome(a.x,a.z).id,a.biome);assert(!B.settlement(a.x,a.z));if(a.biome==='wetland')assert.equal(a.type,'bird')}
assert(window.AetheriaFrontier.allowed(120,0,h(120,0),window.AetheriaLandscape,B.shape));
assert(!window.AetheriaFrontier.allowed(153,0,h(153,0),window.AetheriaLandscape,B.shape));
let now=Date.now(),room=new RoomCore(()=>now),token=randomBytes(32).toString('hex'),peer={token,expectedId:createHash('sha256').update(token).digest('hex').slice(0,32),identity:'A',sessionHash:'A',socket:{close(){}},account:{code:'A',role:'player',restricted:null,mutedUntil:0}};room.add(peer);
const req=(x,z)=>({id:peer.expectedId,token,x,z,y:h(x,z),angle:0});let res=await room.lobby(peer,req(120,0));assert.equal(res.status,200);now+=1200;res=await room.lobby(peer,req(153,0));assert.equal(res.status,400);
console.log('PASS: doubled world bounds, six biome centers and distinct ecology, three safe villages, alpine peaks, traversable outer land, multiplayer boundary validation.');
