import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {REALMS,ITEMS,isCave,caveMouth} from './realms-data.mjs';
import {LOTS,EXTRAS,worldRect,validWorld,withinHouse,hit} from './world-lots.mjs';
import {Chronicle} from './chronicle-core.mjs';
const src=f=>fs.readFileSync('.aetheria-build/src/'+f,'utf8'),window={};
vm.runInNewContext(src('cavern-detail.js'),{window,Math});
const A=window.AetheriaCavern;
for(const r of REALMS.filter(isCave)){
 const exterior=[],interior=[],crystals=[],m=caveMouth(r);
 A.exterior(r,{caveMouth},(v,color,surface)=>exterior.push({v,color,surface}));
 A.interior(r,await import('./realms-data.mjs'),(v,color,surface)=>interior.push({v,color,surface}));
 A.crystal(r.x,r.y,r.z,.75,2.1,17,(v,color,surface)=>crystals.push({v,color,surface}));
 assert(exterior.length>500&&exterior.length<800);assert(interior.length>900&&interior.length<3500);
 assert(exterior.flatMap(f=>f.v).every(p=>p.every(Number.isFinite)));
 assert(interior.flatMap(f=>f.v).every(p=>p.every(Number.isFinite)));
 assert(exterior.some(f=>f.v.some(p=>p[1]<0)));assert(exterior.some(f=>f.v.some(p=>p[1]>10)));
 assert(crystals.length===72&&crystals.every(f=>f.surface==='glowCrystal'));
 const front=exterior.filter(f=>f.v.every(p=>Math.abs(p[0]-m.x)<1e-8));
 // No headwall polygon encloses the walkable centre of the passage.
 function pointIn(p,v){let a=false;for(let i=0,j=v.length-1;i<v.length;j=i++){let b=v[i],c=v[j];if((b[1]>p[1])!==(c[1]>p[1])&&p[2]<(c[2]-b[2])*(p[1]-b[1])/(c[1]-b[1])+b[2])a=!a}return a}
 assert(!front.some(f=>pointIn([m.x,r.entryY+1,r.z],f.v)));
}
let lot=LOTS[0],x=lot.x,z=lot.z,owner='BUILDER001';const id=k=>ITEMS.length+1+EXTRAS.findIndex(i=>i.kind===k),piece=(kind,dx,dz,rot=0)=>({item:id(kind),x:x+dx,z:z+dz,rot,owner});
const home={item:ITEMS.length,x,z,rot:0,owner};assert(!validWorld({...home,x:x+6},[home],ITEMS,owner),'Eaves overlap blocked');
let store=piece('shop',0,0),chair={item:7,x,z:z+3,rot:0,owner};assert(!validWorld(chair,[store],ITEMS,owner),'Awning overlap blocked');
let wall=[piece('wall',0,-2),piece('wall',0,2),piece('wall',-2,0,1),piece('wall',2,0,1)],roof=piece('roof',0,0);
assert(validWorld(roof,wall,ITEMS,owner));assert(!validWorld(roof,[...wall,piece('wall',0,0)],ITEMS,owner),'Unrelated wall must not be exempt');
assert(!withinHouse(piece('farm',0,-1),home,ITEMS));
const c=new Chronicle(),peer={account:{code:owner},baseInstance:'main',instance:'main'},pos={x:x-5,z:z+5},now=Date.now();
c.get(owner).materials=100;let a=c.update(peer,{id:'buildcheck001',type:'worldBuild',...home},pos,now);assert.equal(a.worldBuilds.length,1);
a=c.update(peer,{id:'buildcheck002',type:'worldBuild',...home},pos,now);assert.equal(a.worldBuilds.length,1,'Server rejects duplicate building');
assert(src('game.js').includes(".panel.show:not(#worldBuildPanel)"));assert(src('controls.js').includes(".panel.show:not(#worldBuildPanel)"));
assert(src('world-builder.js').includes('function aim()')&&src('world-builder.js').includes('AetheriaPlacement.valid'));
assert(src('engine.js').includes('caveExterior:')&&src('engine.js').includes('caveMouth:')&&src('pbr-detail.js').includes('emissiveIntensity=.75'));
console.log('PASS: buried cavern shells and open entrances, finite crystal geometry, synced building preview, roof/eave/awning overlap protection, server duplicate rejection');
