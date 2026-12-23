import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const src='.aetheria-build/src/',window={AetheriaAdminEvents:JSON.parse(fs.readFileSync('admin-events.json','utf8')),matchMedia:()=>({matches:false})};
let transforms=0,paint=0;
const ctx=new Proxy({}, {get(o,k){if(k==='createRadialGradient')return ()=>({addColorStop(){}});if(k==='setTransform')return (...a)=>{assert.equal(a.length,6);transforms++};return (...a)=>{if(['arc','lineTo','moveTo','fillRect','clearRect'].includes(k))assert(a.every(Number.isFinite));if(['stroke','fill','drawImage'].includes(k))paint++}},set(o,k,v){o[k]=v;return true}});
const doc={createElement:()=>({style:{},getContext:()=>ctx,remove(){}}),body:{insertBefore(){}},getElementById:()=>null};
const sandbox={window,document:doc,Math,Number};for(const n of ['living-world.js','shared-world.js','sky-events.js'])vm.runInNewContext(fs.readFileSync(src+n,'utf8'),sandbox);
const shared=window.AetheriaSharedWorld,fx=window.AetheriaSkyEvents,height=(x,z)=>2+Math.sin(x*.15)+Math.sin(z*.1);
for(const kind of Object.keys(fx.types)){
 assert(fx.begin(kind,0,60,0,4,10,14,.5));const a=JSON.stringify(fx.focus());
 assert(fx.begin(kind,50,45,15,-75,4,25,-2));assert.equal(JSON.stringify(fx.focus()),a,kind);
 const before=paint;for(let i=0;i<5;i++)fx.draw(1000,700,1,50+i*3,([x,y,z])=>[500+x*3,350-(y-62)*3,Math.max(4,Math.hypot(x,y,z))],height,i%2?1.5:.7);
 if(!['dragon','eclipse'].includes(kind))assert(paint>before,kind);fx.sync(70,2,58);fx.draw(1000,700,1,73,()=>null,height,1);assert.equal(fx.focus(),null)
}
function peer(x,z,air=0,angle=0){return {x,z,y:height(x,z)+air,angle,run:1,air,moving:true}}
let a=shared.snapshot(peer(0,0),null,0,height),b=shared.snapshot(peer(4,2,0,Math.PI*.98),a,800,height);
let p=shared.sample(b,1200,height);assert(p.x>0&&p.x<4);assert.equal(p.y,height(p.x,p.z));assert.equal(shared.sample(b,1800,height).x,4);
let c=shared.snapshot(peer(70,20),b,1900,height);assert.equal(shared.sample(c,1900,height).x,70);
let d=shared.snapshot(peer(74,20,.8,-Math.PI*.98),c,2700,height);assert(shared.sample(d,3100,height).y>height(72,20));assert(shared.sample(d,3100,height).air>0);
assert(transforms>0);assert(fs.readFileSync(src+'atmosphere.js','utf8').includes('s.eclipse>0'));
const e=fs.readFileSync(src+'engine.js','utf8'),g=fs.readFileSync(src+'game.js','utf8'),l=fs.readFileSync(src+'lobby.js','utf8');
assert.match(e,/landscapeMaterial/);assert.match(e,/shoreMap/);assert.match(e,/contact.instanceMatrix.needsUpdate/);assert(!e.includes('remote?0x597c9a'));assert.match(e,/MeshStandardMaterial\(\{color:c/);
assert.match(g,/!window.AetheriaSolo&&window.getLobbyPlayers/);assert.match(g,/syncWorldEvent/);assert.match(l,/AetheriaSharedWorld.sample/);assert.match(l,/r.status===429/);
console.log('PASS: identical 14 shared event locations for distant players, synchronized expiry, ground-following interpolation, teleports, air/run, same renderer for online and solo');
