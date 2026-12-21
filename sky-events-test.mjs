import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const defs=JSON.parse(fs.readFileSync('admin-events.json','utf8')),window={AetheriaAdminEvents:defs,matchMedia:()=>({matches:false})};
let calls=0,painted=0,removed=0,transforms=0,depth=0,canvases=0,warnings=0,visible=0;
const ctx=new Proxy({}, {get(o,k){if(k==='createRadialGradient')return (...args)=>{assert(args.every(Number.isFinite));return {addColorStop(){}}};if(k==='setTransform')return (...a)=>{assert.equal(a.length,6);assert(a.every(Number.isFinite));transforms++};return (...args)=>{calls++;if(['arc','lineTo','moveTo','fillRect','clearRect'].includes(k))assert(args.every(Number.isFinite),k);if(k==='drawImage')assert(args.slice(1).every(Number.isFinite));if(['fill','stroke','fillRect','drawImage'].includes(k))painted++;if(['arc','drawImage','lineTo'].includes(k))visible++;if(k==='save')depth++;if(k==='restore')depth--}},set(o,k,v){if(['globalAlpha','lineWidth'].includes(k))assert(Number.isFinite(v),k);o[k]=v;return true}});
const document={createElement:()=>{canvases++;return{style:{},getContext:()=>ctx,remove(){removed++}}},body:{insertBefore(){}},getElementById:()=>null};
const context={window,document,Math,Number,console:{warn(){warnings++}}};for(const f of ['sky-events.js','fx-guard.js','camera-polish.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),context);
const fx=window.AetheriaSkyEvents,project=([x,y,z])=>[500+x*6,350-(y-23)*6,Math.max(3,Math.hypot(x,y,z))],height=()=>1;
for(const kind of Object.keys(fx.types)){
 let before=painted;assert(fx.begin(kind,0,60,0,0,1,0,0));assert.equal(fx.focus().z,-27);
 for(let i=0;i<5;i++){fx.draw(1000,700,1.5,i*6+3,project,height,i%2?1:.7);assert.equal(depth,0)}
 assert(painted>before,kind);fx.draw(1000,700,1,61,project,height,1);assert.equal(fx.focus(),null)
}
assert(removed>=Object.keys(fx.types).length);assert(transforms>0);
const before=visible;fx.begin('chaos',0,60,0,0,1,0,0);fx.draw(1000,700,1,9,()=>null,height,1);assert.equal(visible,before);fx.stop();
const guard=window.AetheriaFXGuard;let cleaned=0,good=0;
assert.equal(guard.run('bad',()=>{throw Error('fixture')},()=>cleaned++),false);assert.equal(guard.run('bad',()=>{throw Error('must not retry')}),false);assert.equal(guard.run('good',()=>good++),true);assert.equal(good,1);assert.equal(cleaned,1);assert.equal(warnings,1);guard.reset('bad');assert.equal(guard.run('bad',()=>good++),true);
const rig=new window.AetheriaCamera(),state={dt:1/60,player:{x:0,y:1,z:0},yaw:0,height,blocked:()=>false};let view=rig.update({...state,reset:true});assert(view.pitch>0);rig.look(-1.1);view=rig.update(state);assert(view.pitch>-.8);for(let i=0;i<50;i++)view=rig.update(state);assert(view.pitch<-.8);rig.tilt(999);for(let i=0;i<60;i++)view=rig.update(state);assert(view.pitch<=.79);rig.look(0);for(let i=0;i<60;i++)view=rig.update(state);assert(Math.abs(view.pitch-.23)<.01);
const game=fs.readFileSync('.aetheria-build/src/game.js','utf8');assert.match(game,/function frame\(now\)\{requestAnimationFrame\(frame\)/);assert.match(game,/FXGuard.run\("admin"/);assert.match(game,/FXGuard.run\('sky'/);assert.match(game,/if\(!active\|\|!window.AetheriaSolo\)return;const kind/);
console.log('PASS: 14 world-space sky effects, native canvas signatures, finite geometry, camera pitch bounds and smoothing, error isolation, cleanup and solo preview restriction');
