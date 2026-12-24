import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import {REALMS} from './realms-data.mjs';import {SITES} from './expedition-data.mjs';import {DATA} from './chronicle-data.mjs';import {LOTS,ALL_LOTS} from './world-lots.mjs';
const window={AetheriaChronicleData:DATA,AetheriaChronicle:{state:()=>({})}},context=vm.createContext({window,Math,Date,Number,Object,Map,Set,WeakMap,JSON,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},console});
const file=f=>fs.readFileSync('.aetheria-build/src/'+f,'utf8');
for(const f of ['performance.js','jump-motion.js','world-lots.js','expedition-data.js','biomes-world.js','landscape.js','expansion.js','celestial.js','artisan-world.js','cavern-detail.js','architecture.js','frontier-world.js','realms-data.js','placement.js','realm-scenery.js','realms-world.js','expedition-world.js','wild-nature.js'])vm.runInContext(file(f),context,{filename:f});
const src=file('game.js');let a=src.indexOf('const TAU='),b=src.indexOf('function tone(');
let prefix=src.slice(a,b).replace(/function resize\(\).*?resize\(\);\n/,'').replace(/const grassIndex=.*?;\n/,'').replace(/const scenery=window\.AetheriaScenery\.build.*?;/,'');
vm.runInContext('function limb(){};'+prefix+'\nwindow.w={height,shape,homes,landscape,canopy,expansion,decor,box,prism,crystal,face,limb,ellipsoid};',context,{filename:'game-layout'});
const W=window.w,R=window.AetheriaRealms,P=window.AetheriaPlacement,F=window.AetheriaFrontier,S=window.AetheriaRealmScenery;
R.build({...W,decor:[],box(){},prism(){},crystal(){},face(){},limb(){},ellipsoid(){}});
function flood(start,allowed,step=.5){let k=(x,z)=>Math.round(x/step)+','+Math.round(z/step),seen=new Set(),q=[[Math.round(start.x/step)*step,Math.round(start.z/step)*step]];seen.add(k(...q[0]));for(let i=0;i<q.length;i++){let [x,z]=q[i];for(let [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){let nx=x+dx,nz=z+dz,key=k(nx,nz);if(!seen.has(key)&&allowed(x,z,nx,nz)){seen.add(key);q.push([nx,nz])}}}return q}
const reaches=(q,x,z,r)=>q.some(([a,b])=>Math.hypot(a-x,b-z)<=r);
for(const realm of REALMS){const s=R.safePoint(realm,realm.x+realm.exit.x,realm.z+realm.exit.z);assert(s,realm.id+' safe entry');const q=flood(s,(x,z,nx,nz)=>{for(let i=1;i<=4;i++){const a=(i-1)/4,b=i/4;if(!R.regionMove({x:x+(nx-x)*a,z:z+(nz-z)*a},x+(nx-x)*b,z+(nz-z)*b))return false}return true});for(const site of S.discoveries(realm.id))assert(reaches(q,realm.x+site.x,realm.z+site.z,1.8),realm.id+' inaccessible '+site.name);assert(reaches(q,realm.x+realm.exit.x,realm.z+realm.exit.z,1.8));assert(q.length>1000,realm.id+' too little connected floor');console.log(realm.id,q.length,'reachable half-metre cells and all discoveries')}
const mainAllowed=(x,z,nx,nz)=>F.allowed(nx,nz,W.height(nx,nz),W.landscape,W.shape)&&(F.water(nx,nz,W.height(nx,nz),W.landscape)!==null||W.landscape.onDock(nx,nz)||W.height(nx,nz)>.24)&&!W.canopy.some(t=>Math.hypot(nx-t.x,nz-t.z)<t.s*.14+.22&&Math.hypot(nx-t.x,nz-t.z)<Math.hypot(x-t.x,z-t.z))&&!W.landscape.obstacles.some(r=>Math.hypot(nx-r.x,nz-r.z)<r.r+.24&&Math.hypot(nx-r.x,nz-r.z)<Math.hypot(x-r.x,z-r.z))&&!W.homes.some(h=>(h.solids||[h]).some(o=>P.blocks(o,x,z,nx,nz)));
const start=P.nearest(W,4,14,.7,.7,7);assert(start);const q=flood(start,mainAllowed,1);
for(const r of REALMS.filter(r=>r.id!=='ship'))assert(reaches(q,r.gate.x,r.gate.z,3),r.id+' gate unreachable');
for(const s of SITES)assert(reaches(q,s.x,s.z,3),s.id+' unreachable');
for(const b of window.AetheriaBiomes.biomes)assert(reaches(q,b.x,b.z,4),b.id+' unreachable');
for(const v of window.AetheriaBiomes.villages)assert(reaches(q,v.x,v.z,3),v.name+' unreachable');
for(const l of ALL_LOTS)assert(reaches(q,l.x,l.z,2),l.name+' unreachable');
for(const t of DATA.temples)assert(reaches(q,t.x,t.z,4),t.name+' unreachable');
for(const h of W.homes){assert(reaches(q,h.x,h.z+h.d/2+1,1.5),'house entrance unreachable '+h.x);const door=P.nearest(W,h.x,h.z+h.d/2+1,.7,.7,2);assert(door,'house outside position '+h.x);const interior=flood(door,(x,z,nx,nz)=>Math.abs(nx-h.x)<h.w/2+2&&Math.abs(nz-h.z)<h.d/2+2&&mainAllowed(x,z,nx,nz),.2);assert(reaches(interior,h.x,h.z,1.5),'house interior unreachable '+h.x)}
console.log('Mainland:',q.length,'reachable 1m cells, all gates, expedition sites, biomes, villages, lots, temples and house interiors');
