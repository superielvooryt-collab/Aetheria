import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import * as T from './.aetheria-build/src/vendor/three.core.js';
import * as D from './realms-data.mjs';
const window={},ctx=vm.createContext({window,Math,Number,Map,WeakMap,Float32Array,Uint8Array});
for(let f of ['artisan-world.js','pbr-detail.js'])vm.runInContext(fs.readFileSync('.aetheria-build/src/'+f,'utf8'),ctx);
const A=window.AetheriaArtisan,P=window.AetheriaPBR;
for(const r of D.REALMS.filter(D.isCave)){
 const faces=[];A.cave(r,D,(v,color,surface)=>faces.push({v,color,surface}));
 assert(faces.length>1000&&faces.length<4500);
 assert(faces.every(f=>f.v.every(p=>p.every(Number.isFinite))));
 const m=D.caveMouth(r),dir=Math.sign(r.x),at=(p)=>dir*(p[0]-m.x);
 const ramp=faces.filter(f=>f.v.every(p=>Math.abs(p[2]-r.z)<=2.48+.001&&Math.abs(p[1]-D.realmFloor(r,p[0],r.z)-.016)<.001));
 assert.equal(ramp.length,96);assert(ramp.some(f=>f.v.some(p=>at(p)===24&&p[1]<0)));
 for(let depth=0;depth<=24;depth+=2){const ring=faces.filter(f=>f.surface==='limestone').flatMap(f=>f.v).filter(p=>Math.abs(at(p)-depth)<.001);assert(Math.max(...ring.map(p=>p[1]))>D.realmFloor(r,m.x+dir*depth,r.z)+3.6)}
 const mesh=P.architecture(T,faces);assert(mesh.geometry.attributes.position.count>3000);assert(mesh.material.length===2);assert(mesh.geometry.attributes.normal.array.every(Number.isFinite));
}
for(let rot=0;rot<4;rot++){let f=[];A.roof({x:4,y:2,z:5,w:6,d:5,rot,emit:(v,color,surface)=>f.push({v,color,surface})});assert(f.length>100);assert(f.flatMap(q=>q.v).every(p=>p.every(Number.isFinite)));let y=f.flatMap(q=>q.v).map(p=>p[1]);assert(Math.max(...y)>6&&Math.min(...y)>4.5);assert(f.some(q=>new Set(q.v.map(p=>p[1])).size>1));}
let geo=A.rock(T,2,9),pos=geo.attributes.position;let lens=Array.from({length:pos.count},(_,i)=>Math.hypot(pos.getX(i),pos.getY(i),pos.getZ(i)));assert(Math.max(...lens)-Math.min(...lens)>.3);assert(geo.attributes.normal.array.every(Number.isFinite));
const html=fs.readFileSync('.aetheria-build/src/index.html','utf8');assert(html.indexOf('artisan-world.js')<html.indexOf('architecture.js'));assert(html.includes('id="soloStart"')&&html.includes('id="nativeAuthOpen"'));console.log('PASS: cave passage and underground ramp, bounded custom calcite mesh, real sloped roofing, asymmetric rock normals, textured material batching, homepage mode controls');
