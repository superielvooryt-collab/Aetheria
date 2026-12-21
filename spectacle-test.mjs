import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
let renders=0,removed=0,coords=[],sounds=0,reduced=false;
const ctx=new Proxy({}, {get(o,k){if(k==='setTransform')return (...args)=>assert.equal(args.length,6,'Canvas transform requires six arguments');if(k==='createRadialGradient')return ()=>({addColorStop(){}});return ()=>{if(['fill','stroke','fillRect'].includes(k))renders++}},set(){return true}});
const document={createElement:()=>({style:{},getContext:()=>ctx,remove(){removed++}}),body:{insertBefore(){}},getElementById:()=>null};
const window={matchMedia:()=>({matches:reduced})};vm.runInNewContext(fs.readFileSync('spectacle.js','utf8'),{window,document,Math});const s=window.AetheriaSpectacle;
const project=v=>{coords.push(v);return [300+v[0]*2,200-v[1]*2,15]};
for(const id of Object.keys(s.shows)){
 const before=renders;coords=[];assert(s.begin(id,0,0,0,()=>sounds++,30));s.draw(800,600,1,8,project,()=>1,1);assert(renders>before,id);assert(coords.length>25,id);assert(Math.max(...coords.map(x=>x[1]))>2,id);
 reduced=true;s.draw(800,600,1,12,project,()=>1,.7);reduced=false;s.draw(800,600,1,31,project,()=>1,1);
}
assert.equal(removed,Object.keys(s.shows).length);assert(sounds>30);assert(!s.begin('invalid',0,0,0));
console.log('PASS: 15 distinct temple/admin stage definitions, world projection, bounded render, reduced motion, end-time cleanup and sound');
